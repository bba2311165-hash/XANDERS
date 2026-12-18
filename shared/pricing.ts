import {
  DELIVERY_AREA_MAP,
  DISCOUNT_RATE,
  DISCOUNT_THRESHOLD_RS,
  MENU_ITEM_MAP,
} from './catalog.ts';
import type {
  CartEntry,
  FulfillmentType,
  OrderPricingSummary,
  PricedLineItem,
} from './types.ts';

/**
 * Formats an integer PKR amount using the Rs. convention specified for Xanders Café.
 */
export function formatRs(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString('en-PK')}`;
}

/**
 * Discount rule: 10% discount applies ONLY to individual items priced strictly above Rs. 1,500.
 * Items priced at Rs. 1,500 or below receive zero discount.
 */
export function getItemUnitDiscount(unitPrice: number): number {
  if (unitPrice > DISCOUNT_THRESHOLD_RS) {
    return Math.round(unitPrice * DISCOUNT_RATE);
  }
  return 0;
}

export function getDeliveryFee(fulfillmentType: FulfillmentType, areaName: string): number {
  if (fulfillmentType === 'pickup') {
    return 0;
  }
  const area = DELIVERY_AREA_MAP.get(areaName);
  return area ? area.fee : 0;
}

export function calculateOrderPricing(
  entries: readonly CartEntry[],
  fulfillmentType: FulfillmentType,
  areaName: string,
): OrderPricingSummary {
  const items: PricedLineItem[] = [];
  let totalItemCount = 0;
  let originalSubtotal = 0;
  let totalDiscount = 0;

  for (const entry of entries) {
    const menuItem = MENU_ITEM_MAP.get(entry.itemId);
    if (!menuItem || entry.quantity <= 0) {
      continue;
    }

    const quantity = Math.min(Math.floor(entry.quantity), 50);
    const unitPrice = menuItem.price;
    const discountEligible = unitPrice > DISCOUNT_THRESHOLD_RS;
    const unitDiscount = getItemUnitDiscount(unitPrice);
    const unitDiscountedPrice = unitPrice - unitDiscount;

    const lineOriginalSubtotal = unitPrice * quantity;
    const lineDiscount = unitDiscount * quantity;
    const lineDiscountedSubtotal = unitDiscountedPrice * quantity;

    items.push({
      itemId: menuItem.id,
      name: menuItem.name,
      category: menuItem.category,
      unitPrice,
      quantity,
      lineOriginalSubtotal,
      discountEligible,
      unitDiscount,
      lineDiscount,
      unitDiscountedPrice,
      lineDiscountedSubtotal,
    });

    totalItemCount += quantity;
    originalSubtotal += lineOriginalSubtotal;
    totalDiscount += lineDiscount;
  }

  const discountedSubtotal = originalSubtotal - totalDiscount;
  const deliveryFee = items.length > 0 ? getDeliveryFee(fulfillmentType, areaName) : 0;
  const finalTotal = discountedSubtotal + deliveryFee;

  return {
    items,
    totalItemCount,
    originalSubtotal,
    totalDiscount,
    discountedSubtotal,
    deliveryFee,
    finalTotal,
  };
}
