import type {
  CartEntry,
  CustomerDetails,
  DeliveryArea,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PublicOrderTracking,
  StaffAnalytics,
} from '../../shared/types.ts';

const STAFF_TOKEN_KEY = 'xanders_staff_token';

export function getStoredStaffToken(): string | null {
  try {
    return window.sessionStorage.getItem(STAFF_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredStaffToken(token: string | null): void {
  try {
    if (token) {
      window.sessionStorage.setItem(STAFF_TOKEN_KEY, token);
    } else {
      window.sessionStorage.removeItem(STAFF_TOKEN_KEY);
    }
  } catch {
    // ignore storage quota errors
  }
}

function buildAuthHeaders(): Record<string, string> {
  const token = getStoredStaffToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function fetchMenu(): Promise<{
  items: MenuItem[];
  deliveryAreas: DeliveryArea[];
  discountThresholdRs: number;
  discountRate: number;
}> {
  const res = await fetch('/api/menu');
  return parseJson(res);
}

export async function submitOrder(payload: {
  fulfillmentType: 'delivery' | 'pickup';
  customer: Pick<CustomerDetails, 'name' | 'phone' | 'email' | 'area' | 'address' | 'instructions'>;
  items: CartEntry[];
}): Promise<OrderRecord> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ order: OrderRecord }>(res);
  return data.order;
}

export async function trackOrderByNumber(orderNumber: string): Promise<PublicOrderTracking> {
  const res = await fetch(`/api/orders/track/${encodeURIComponent(orderNumber.trim())}`);
  const data = await parseJson<{ order: PublicOrderTracking }>(res);
  return data.order;
}

export async function checkStaffSession(): Promise<boolean> {
  const res = await fetch('/api/staff/session', {
    headers: buildAuthHeaders(),
    credentials: 'include',
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { authenticated: boolean };
  return Boolean(data.authenticated);
}

export async function loginStaff(pin: string): Promise<boolean> {
  const res = await fetch('/api/staff/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ pin }),
  });
  const data = await parseJson<{ authenticated: boolean; token?: string }>(res);
  if (data.token) {
    setStoredStaffToken(data.token);
  }
  return Boolean(data.authenticated);
}

export async function logoutStaff(): Promise<void> {
  await fetch('/api/staff/logout', {
    method: 'POST',
    headers: buildAuthHeaders(),
    credentials: 'include',
  }).catch(() => {});
  setStoredStaffToken(null);
}

export async function fetchStaffOrders(): Promise<OrderRecord[]> {
  const res = await fetch('/api/staff/orders', {
    headers: buildAuthHeaders(),
    credentials: 'include',
  });
  const data = await parseJson<{ orders: OrderRecord[] }>(res);
  return data.orders;
}

export async function fetchStaffAnalytics(): Promise<StaffAnalytics> {
  const res = await fetch('/api/staff/analytics', {
    headers: buildAuthHeaders(),
    credentials: 'include',
  });
  const data = await parseJson<{ analytics: StaffAnalytics }>(res);
  return data.analytics;
}

export async function patchOrderStatus(orderId: string, status: OrderStatus): Promise<OrderRecord> {
  const res = await fetch(`/api/staff/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...buildAuthHeaders(),
    },
    credentials: 'include',
    body: JSON.stringify({ status }),
  });
  const data = await parseJson<{ order: OrderRecord }>(res);
  return data.order;
}
