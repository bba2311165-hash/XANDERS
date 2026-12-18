export type MenuCategory =
  | 'Starters & Salads'
  | 'Handmade Pasta'
  | 'Wood-Fired Pizza'
  | 'Mains & Grills'
  | 'Desserts & Coffee';

export type FulfillmentType = 'delivery' | 'pickup';

export type OrderStatus = 'Pending' | 'Preparing' | 'Dispatched' | 'Delivered';

export const ORDER_STATUSES: readonly OrderStatus[] = [
  'Pending',
  'Preparing',
  'Dispatched',
  'Delivered',
];

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number;
  image?: string;
  featured?: boolean;
  dietary?: string;
  prepTime: string;
}

export interface DeliveryArea {
  name: string;
  fee: number;
  eta: string;
}

export interface CartEntry {
  itemId: string;
  quantity: number;
}

export interface PricedLineItem {
  itemId: string;
  name: string;
  category: MenuCategory;
  unitPrice: number;
  quantity: number;
  lineOriginalSubtotal: number;
  discountEligible: boolean;
  unitDiscount: number;
  lineDiscount: number;
  unitDiscountedPrice: number;
  lineDiscountedSubtotal: number;
}

export interface OrderPricingSummary {
  items: PricedLineItem[];
  totalItemCount: number;
  originalSubtotal: number;
  totalDiscount: number;
  discountedSubtotal: number;
  deliveryFee: number;
  finalTotal: number;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  email?: string;
  address: string;
  area: string;
  instructions?: string;
  fulfillmentType: FulfillmentType;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  customer: CustomerDetails;
  items: PricedLineItem[];
  originalSubtotal: number;
  totalDiscount: number;
  discountedSubtotal: number;
  deliveryFee: number;
  finalTotal: number;
  paymentMethod: 'Cash on Delivery' | 'Pay at Pickup';
}

export interface PublicOrderTracking {
  orderNumber: string;
  status: OrderStatus;
  fulfillmentType: FulfillmentType;
  area: string;
  customerFirstName: string;
  createdAt: string;
  updatedAt: string;
  items: PricedLineItem[];
  originalSubtotal: number;
  totalDiscount: number;
  discountedSubtotal: number;
  deliveryFee: number;
  finalTotal: number;
}

export interface StaffAnalytics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  totalDiscountsGiven: number;
  activeOrdersCount: number;
  statusCounts: Record<OrderStatus, number>;
  popularItems: Array<{
    itemId: string;
    name: string;
    category: MenuCategory;
    quantitySold: number;
    revenue: number;
  }>;
  salesByDay: Array<{
    date: string;
    label: string;
    revenue: number;
    orders: number;
  }>;
  categoryRevenue: Array<{
    category: string;
    revenue: number;
  }>;
}
