import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { DELIVERY_AREAS, DISCOUNT_RATE, DISCOUNT_THRESHOLD_RS, MENU_ITEMS } from './shared/catalog.ts';
import type { OrderStatus } from './shared/types.ts';
import { createOrderSchema, staffLoginSchema, updateOrderStatusSchema } from './shared/validation.ts';
import {
  computeStaffAnalytics,
  createOrder,
  getPublicOrderTracking,
  readOrders,
  updateOrderStatus,
} from './server/store.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const STAFF_PIN = process.env.STAFF_PIN || 'XANDERS2026';
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE_NAME = 'xanders_staff_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function createSessionToken(): string {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expiresStr, nonce, sig] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) {
    return false;
  }
  const payload = `${expiresStr}.${nonce}`;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return safeEqualString(sig, expectedSig);
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

function extractSessionToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME];
}

function requireStaff(req: Request, res: Response, next: NextFunction): void {
  const token = extractSessionToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Staff authentication required.' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  // Basic security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public menu catalog & business rules
  app.get('/api/menu', (_req, res) => {
    res.json({
      items: MENU_ITEMS,
      deliveryAreas: DELIVERY_AREAS,
      discountThresholdRs: DISCOUNT_THRESHOLD_RS,
      discountRate: DISCOUNT_RATE,
    });
  });

  // Public customer order submission (server recomputes all totals & discounts)
  app.post('/api/orders', (req, res) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid order details.',
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
      return;
    }

    try {
      const order = createOrder(
        {
          name: parsed.data.customer.name,
          phone: parsed.data.customer.phone,
          email: parsed.data.customer.email || '',
          address: parsed.data.customer.address,
          area: parsed.data.customer.area,
          instructions: parsed.data.customer.instructions || '',
          fulfillmentType: parsed.data.fulfillmentType,
        },
        parsed.data.items,
      );
      res.status(201).json({ order });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to save order.';
      res.status(400).json({ error: message });
    }
  });

  // Public non-PII order status tracking by order number
  app.get('/api/orders/track/:orderNumber', (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim();
    if (!/^XND-\d{3,10}$/i.test(orderNumber)) {
      res.status(400).json({ error: 'Enter a valid order number (e.g. XND-1048).' });
      return;
    }
    const tracking = getPublicOrderTracking(orderNumber);
    if (!tracking) {
      res.status(404).json({ error: `No order found matching ${orderNumber.toUpperCase()}.` });
      return;
    }
    res.json({ order: tracking });
  });

  // Staff Authentication
  app.post('/api/staff/login', (req, res) => {
    const parsed = staffLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter the staff passcode.' });
      return;
    }
    if (!safeEqualString(parsed.data.pin, STAFF_PIN)) {
      res.status(401).json({ error: 'Incorrect staff passcode.' });
      return;
    }

    const token = createSessionToken();
    const isSecure = req.secure || req.headers['x-forwarded-proto'] === 'https';
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isSecure,
      maxAge: SESSION_TTL_MS,
      path: '/',
    });
    res.json({ authenticated: true, token });
  });

  app.post('/api/staff/logout', (_req, res) => {
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ authenticated: false });
  });

  app.get('/api/staff/session', (req, res) => {
    const authenticated = verifySessionToken(extractSessionToken(req));
    res.json({ authenticated });
  });

  // Protected Staff Order Management Endpoints
  app.get('/api/staff/orders', requireStaff, (_req, res) => {
    const orders = readOrders().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    res.json({ orders });
  });

  app.get('/api/staff/analytics', requireStaff, (_req, res) => {
    const orders = readOrders();
    res.json({ analytics: computeStaffAnalytics(orders) });
  });

  app.patch('/api/staff/orders/:id/status', requireStaff, (req, res) => {
    const orderId = String(req.params.id || '').trim();
    if (!orderId || orderId.length > 80) {
      res.status(400).json({ error: 'Invalid order ID.' });
      return;
    }
    const parsed = updateOrderStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const updated = updateOrderStatus(orderId, parsed.data.status as OrderStatus);
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ order: updated });
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Serve Vite dev middleware in development, static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Xanders Café Karachi server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
