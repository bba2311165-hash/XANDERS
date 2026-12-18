import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { calculateOrderPricing } from '../shared/pricing.ts';
import type {
  CartEntry,
  CustomerDetails,
  OrderRecord,
  OrderStatus,
  PublicOrderTracking,
  StaffAnalytics,
} from '../shared/types.ts';
import { ORDER_STATUSES } from '../shared/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

interface SeedOrderInput {
  orderNumber: string;
  daysAgo: number;
  hour: number;
  minute: number;
  status: OrderStatus;
  customer: CustomerDetails;
  items: CartEntry[];
}

function buildSeedOrders(): OrderRecord[] {
  const now = new Date();
  const seeds: SeedOrderInput[] = [
    {
      orderNumber: 'XND-1041',
      daysAgo: 5,
      hour: 13,
      minute: 20,
      status: 'Delivered',
      customer: {
        name: 'Ayesha Siddiqui',
        phone: '0300-2841920',
        address: 'House 14-B, Street 6, Clifton Block 4',
        area: 'Clifton (Blocks 1–9)',
        instructions: 'Please ring the gate bell once.',
        fulfillmentType: 'delivery',
      },
      items: [
        { itemId: 'truffle-mushroom-tagliatelle', quantity: 2 },
        { itemId: 'iced-spanish-latte', quantity: 2 },
      ],
    },
    {
      orderNumber: 'XND-1042',
      daysAgo: 4,
      hour: 19,
      minute: 45,
      status: 'Delivered',
      customer: {
        name: 'Omar Farooq',
        phone: '0321-8114029',
        address: 'Plot 29-C, Lane 4, Bukhari Commercial, DHA Phase 6',
        area: 'DHA (Phases 1–8)',
        instructions: 'Extra parmesan sachets if available.',
        fulfillmentType: 'delivery',
      },
      items: [
        { itemId: 'prime-ribeye-steak', quantity: 1 },
        { itemId: 'wood-fired-margherita', quantity: 1 },
        { itemId: 'salted-caramel-chocolate-tart', quantity: 2 },
      ],
    },
    {
      orderNumber: 'XND-1043',
      daysAgo: 3,
      hour: 14,
      minute: 10,
      status: 'Delivered',
      customer: {
        name: 'Zainab Habib',
        phone: '0333-4901287',
        address: 'Pickup at Clifton Branch',
        area: 'Clifton Branch (Pickup)',
        instructions: 'No ice in the cooler please.',
        fulfillmentType: 'pickup',
      },
      items: [
        { itemId: 'herb-chicken-harvest-bowl', quantity: 2 },
        { itemId: 'burrata-heirloom-tomato', quantity: 1 },
        { itemId: 'mint-cucumber-cooler', quantity: 2 },
      ],
    },
    {
      orderNumber: 'XND-1044',
      daysAgo: 2,
      hour: 20,
      minute: 15,
      status: 'Delivered',
      customer: {
        name: 'Hamza Tariq',
        phone: '0301-7723415',
        address: 'Flat 502, Al-Rehman Residency, PECHS Block 2',
        area: 'PECHS & Bahadurabad',
        instructions: 'Call upon arrival at lobby.',
        fulfillmentType: 'delivery',
      },
      items: [
        { itemId: 'pepperoni-hot-honey-pizza', quantity: 2 },
        { itemId: 'spicy-prawn-linguine', quantity: 1 },
        { itemId: 'san-sebastian-cheesecake', quantity: 1 },
      ],
    },
    {
      orderNumber: 'XND-1045',
      daysAgo: 1,
      hour: 18,
      minute: 30,
      status: 'Delivered',
      customer: {
        name: 'Sana Mahmood',
        phone: '0345-2219834',
        address: 'House 88, Khayaban-e-Hilal, DHA Phase 6',
        area: 'DHA (Phases 1–8)',
        instructions: 'Cut pizza into 8 slices.',
        fulfillmentType: 'delivery',
      },
      items: [
        { itemId: 'pan-seared-red-snapper', quantity: 1 },
        { itemId: 'truffle-mushroom-tagliatelle', quantity: 1 },
        { itemId: 'pistachio-tiramisu', quantity: 2 },
      ],
    },
    {
      orderNumber: 'XND-1046',
      daysAgo: 0,
      hour: 12,
      minute: 25,
      status: 'Dispatched',
      customer: {
        name: 'Bilal Raza',
        phone: '0312-6654109',
        address: 'Office 4B, 7th Zamzama Commercial Lane',
        area: 'Zamzama Commercial',
        instructions: 'Leave with reception desk.',
        fulfillmentType: 'delivery',
      },
      items: [
        { itemId: 'herb-chicken-harvest-bowl', quantity: 2 },
        { itemId: 'classic-xanders-club', quantity: 1 },
        { itemId: 'iced-spanish-latte', quantity: 3 },
      ],
    },
    {
      orderNumber: 'XND-1047',
      daysAgo: 0,
      hour: 13,
      minute: 5,
      status: 'Preparing',
      customer: {
        name: 'Mehwish Khan',
        phone: '0300-5190823',
        address: 'House 19, Street 2, Bath Island',
        area: 'Bath Island & Boat Basin',
        instructions: 'Dressing on the side for salad.',
        fulfillmentType: 'delivery',
      },
      items: [
        { itemId: 'wood-fired-margherita', quantity: 1 },
        { itemId: 'grilled-halloumi-flatbread', quantity: 1 },
        { itemId: 'salted-caramel-chocolate-tart', quantity: 1 },
      ],
    },
    {
      orderNumber: 'XND-1048',
      daysAgo: 0,
      hour: 13,
      minute: 40,
      status: 'Pending',
      customer: {
        name: 'Danish Qureshi',
        phone: '0331-9045231',
        address: 'Bungalow 72-A, Block 6, Gulshan-e-Iqbal',
        area: 'Gulshan-e-Iqbal',
        instructions: 'Medium well steak please.',
        fulfillmentType: 'delivery',
      },
      items: [
        { itemId: 'prime-ribeye-steak', quantity: 1 },
        { itemId: 'roasted-garlic-hummus-board', quantity: 1 },
        { itemId: 'roasted-red-pepper-penne', quantity: 1 },
      ],
    },
  ];

  return seeds.map((seed) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - seed.daysAgo);
    dt.setHours(seed.hour, seed.minute, 0, 0);
    const iso = dt.toISOString();
    const pricing = calculateOrderPricing(
      seed.items,
      seed.customer.fulfillmentType,
      seed.customer.area,
    );

    return {
      id: crypto.randomUUID(),
      orderNumber: seed.orderNumber,
      createdAt: iso,
      updatedAt: iso,
      status: seed.status,
      customer: seed.customer,
      items: pricing.items,
      originalSubtotal: pricing.originalSubtotal,
      totalDiscount: pricing.totalDiscount,
      discountedSubtotal: pricing.discountedSubtotal,
      deliveryFee: pricing.deliveryFee,
      finalTotal: pricing.finalTotal,
      paymentMethod:
        seed.customer.fulfillmentType === 'delivery' ? 'Cash on Delivery' : 'Pay at Pickup',
    };
  });
}

function ensureStoreInitialized(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(ORDERS_FILE)) {
    const initialOrders = buildSeedOrders();
    writeOrdersAtomic(initialOrders);
  }
}

function writeOrdersAtomic(orders: OrderRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${ORDERS_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(orders, null, 2), 'utf-8');
  fs.renameSync(tmpFile, ORDERS_FILE);
}

export function readOrders(): OrderRecord[] {
  ensureStoreInitialized();
  try {
    const raw = fs.readFileSync(ORDERS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as OrderRecord[];
  } catch (err) {
    console.error('Failed to read orders store:', err);
    return [];
  }
}

function generateOrderNumber(existing: OrderRecord[]): string {
  let maxNum = 1048;
  for (const order of existing) {
    const match = /^XND-(\d+)$/.exec(order.orderNumber);
    if (match) {
      const n = Number(match[1]);
      if (Number.isFinite(n) && n > maxNum) {
        maxNum = n;
      }
    }
  }
  return `XND-${maxNum + 1}`;
}

export function createOrder(
  customer: CustomerDetails,
  cartItems: CartEntry[],
): OrderRecord {
  const existing = readOrders();
  const pricing = calculateOrderPricing(
    cartItems,
    customer.fulfillmentType,
    customer.area,
  );
  if (pricing.items.length === 0) {
    throw new Error('Cannot create an order with no valid items.');
  }

  const now = new Date().toISOString();
  const order: OrderRecord = {
    id: crypto.randomUUID(),
    orderNumber: generateOrderNumber(existing),
    createdAt: now,
    updatedAt: now,
    status: 'Pending',
    customer: {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      email: customer.email?.trim() || '',
      address:
        customer.fulfillmentType === 'pickup'
          ? 'Pickup at Xanders Café, Clifton Block 4'
          : customer.address.trim(),
      area:
        customer.fulfillmentType === 'pickup'
          ? 'Clifton Branch (Pickup)'
          : customer.area.trim(),
      instructions: customer.instructions?.trim() || '',
      fulfillmentType: customer.fulfillmentType,
    },
    items: pricing.items,
    originalSubtotal: pricing.originalSubtotal,
    totalDiscount: pricing.totalDiscount,
    discountedSubtotal: pricing.discountedSubtotal,
    deliveryFee: pricing.deliveryFee,
    finalTotal: pricing.finalTotal,
    paymentMethod:
      customer.fulfillmentType === 'delivery' ? 'Cash on Delivery' : 'Pay at Pickup',
  };

  existing.unshift(order);
  writeOrdersAtomic(existing);
  return order;
}

export function updateOrderStatus(orderId: string, status: OrderStatus): OrderRecord | null {
  const orders = readOrders();
  const idx = orders.findIndex((o) => o.id === orderId);
  if (idx === -1) {
    return null;
  }
  const updated: OrderRecord = {
    ...orders[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  orders[idx] = updated;
  writeOrdersAtomic(orders);
  return updated;
}

export function getPublicOrderTracking(orderNumber: string): PublicOrderTracking | null {
  const normalized = orderNumber.trim().toUpperCase();
  const order = readOrders().find((o) => o.orderNumber.toUpperCase() === normalized);
  if (!order) {
    return null;
  }
  const firstName = order.customer.name.split(/\s+/)[0] || 'Guest';
  return {
    orderNumber: order.orderNumber,
    status: order.status,
    fulfillmentType: order.customer.fulfillmentType,
    area: order.customer.area,
    customerFirstName: firstName,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items,
    originalSubtotal: order.originalSubtotal,
    totalDiscount: order.totalDiscount,
    discountedSubtotal: order.discountedSubtotal,
    deliveryFee: order.deliveryFee,
    finalTotal: order.finalTotal,
  };
}

export function computeStaffAnalytics(orders: OrderRecord[]): StaffAnalytics {
  const statusCounts: Record<OrderStatus, number> = {
    Pending: 0,
    Preparing: 0,
    Dispatched: 0,
    Delivered: 0,
  };

  let totalRevenue = 0;
  let totalDiscountsGiven = 0;
  const itemStats = new Map<
    string,
    { itemId: string; name: string; category: OrderRecord['items'][number]['category']; quantitySold: number; revenue: number }
  >();
  const categoryStats = new Map<string, number>();

  for (const order of orders) {
    if (ORDER_STATUSES.includes(order.status)) {
      statusCounts[order.status] += 1;
    }
    totalRevenue += order.finalTotal;
    totalDiscountsGiven += order.totalDiscount;

    for (const item of order.items) {
      const current = itemStats.get(item.itemId);
      if (current) {
        current.quantitySold += item.quantity;
        current.revenue += item.lineDiscountedSubtotal;
      } else {
        itemStats.set(item.itemId, {
          itemId: item.itemId,
          name: item.name,
          category: item.category,
          quantitySold: item.quantity,
          revenue: item.lineDiscountedSubtotal,
        });
      }
      categoryStats.set(
        item.category,
        (categoryStats.get(item.category) ?? 0) + item.lineDiscountedSubtotal,
      );
    }
  }

  // Last 7 calendar days sales series
  const salesByDayMap = new Map<string, { date: string; label: string; revenue: number; orders: number }>();
  const today = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
    salesByDayMap.set(key, { date: key, label, revenue: 0, orders: 0 });
  }

  for (const order of orders) {
    const key = order.createdAt.slice(0, 10);
    const bucket = salesByDayMap.get(key);
    if (bucket) {
      bucket.revenue += order.finalTotal;
      bucket.orders += 1;
    }
  }

  const popularItems = Array.from(itemStats.values())
    .sort((a, b) => b.quantitySold - a.quantitySold || b.revenue - a.revenue)
    .slice(0, 6);

  const categoryRevenue = Array.from(categoryStats.entries())
    .map(([category, revenue]) => ({ category, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  const totalOrders = orders.length;
  const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;
  const activeOrdersCount =
    statusCounts.Pending + statusCounts.Preparing + statusCounts.Dispatched;

  return {
    totalRevenue,
    totalOrders,
    averageOrderValue,
    totalDiscountsGiven,
    activeOrdersCount,
    statusCounts,
    popularItems,
    salesByDay: Array.from(salesByDayMap.values()),
    categoryRevenue,
  };
}
