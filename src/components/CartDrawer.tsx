import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatRs } from '../../shared/pricing.ts';
import type { DeliveryArea, FulfillmentType, OrderPricingSummary } from '../../shared/types.ts';

interface CartDrawerProps {
  open: boolean;
  pricing: OrderPricingSummary;
  fulfillmentType: FulfillmentType;
  selectedArea: string;
  deliveryAreas: readonly DeliveryArea[];
  onClose: () => void;
  onChangeQty: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onFulfillmentChange: (type: FulfillmentType) => void;
  onAreaChange: (area: string) => void;
  onProceedCheckout: () => void;
}

export function CartDrawer({
  open,
  pricing,
  fulfillmentType,
  selectedArea,
  deliveryAreas,
  onClose,
  onChangeQty,
  onRemoveItem,
  onClearCart,
  onFulfillmentChange,
  onAreaChange,
  onProceedCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-[#1A211D]/45 backdrop-blur-[1px]"
        aria-label="Close cart"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col border-l border-[#DDD5C7] bg-[#FAF8F4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DDD5C7] px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#1A211D]">Your Order</h2>
            <p className="text-xs text-[#58695F] tabular-nums">
              {pricing.totalItemCount} {pricing.totalItemCount === 1 ? 'item' : 'items'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 cursor-pointer items-center justify-center text-[#525C56] transition-colors hover:bg-[#F2EDE4] hover:text-[#1A211D]"
            aria-label="Close cart drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Fulfillment Toggle */}
        <div className="border-b border-[#E6DFD3] px-6 py-4 bg-[#F2EDE4]/60">
          <div className="grid grid-cols-2 border border-[#D4CBB9] bg-[#FAF8F4] p-0.5">
            <button
              type="button"
              onClick={() => onFulfillmentChange('delivery')}
              className={`cursor-pointer py-2 text-xs font-semibold transition-colors ${
                fulfillmentType === 'delivery'
                  ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                  : 'text-[#525C56] hover:text-[#1A211D]'
              }`}
            >
              Delivery
            </button>
            <button
              type="button"
              onClick={() => onFulfillmentChange('pickup')}
              className={`cursor-pointer py-2 text-xs font-semibold transition-colors ${
                fulfillmentType === 'pickup'
                  ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                  : 'text-[#525C56] hover:text-[#1A211D]'
              }`}
            >
              Pickup (Free)
            </button>
          </div>

          {fulfillmentType === 'delivery' ? (
            <div className="mt-3">
              <label htmlFor="cart-area" className="block text-xs font-medium text-[#525C56]">
                Karachi delivery area
              </label>
              <select
                id="cart-area"
                value={selectedArea}
                onChange={(e) => onAreaChange(e.target.value)}
                className="mt-1 w-full border border-[#D4CBB9] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1A211D] focus:border-[#1B3B2B] focus:outline-none"
              >
                {deliveryAreas.map((area) => (
                  <option key={area.name} value={area.name}>
                    {area.name} — {formatRs(area.fee)} ({area.eta})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-[#525C56]">
              Collect from Xanders Café, Clifton Block 4 · Ready in 20–30 minutes.
            </p>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {pricing.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <ShoppingBag className="h-9 w-9 text-[#58695F]/50" aria-hidden="true" />
              <p className="mt-4 font-display text-2xl font-medium text-[#1A211D]">
                Your bag is empty
              </p>
              <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-[#525C56]">
                Add dishes from our kitchen menu. Items priced strictly above Rs. 1,500 automatically receive 10% off.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 cursor-pointer border border-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-[#1B3B2B] transition-colors hover:bg-[#1B3B2B] hover:text-[#FAF8F4]"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E6DFD3]">
              {pricing.items.map((line) => (
                <div key={line.itemId} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-[#1A211D]">{line.name}</h3>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#58695F]">
                        {formatRs(line.unitPrice)} × {line.quantity} = {formatRs(line.lineOriginalSubtotal)}
                      </p>
                      {line.discountEligible ? (
                        <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#1B3B2B]">
                          10% discount: -{formatRs(line.lineDiscount)} ({formatRs(line.unitDiscountedPrice)} each)
                        </p>
                      ) : (
                        <p className="mt-0.5 text-[11px] text-[#767F79]">
                          No discount (Rs. 1,500 or below)
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-medium tabular-nums text-[#1A211D]">
                        {formatRs(line.lineDiscountedSubtotal)}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(line.itemId)}
                        className="mt-1 inline-flex cursor-pointer items-center gap-1 text-[11px] text-[#767F79] hover:text-[#9A2E26]"
                        aria-label={`Remove ${line.name}`}
                      >
                        <Trash2 className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border border-[#D4CBB9] bg-[#FFFFFF]">
                      <button
                        type="button"
                        onClick={() => onChangeQty(line.itemId, -1)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#1A211D] hover:bg-[#F2EDE4]"
                        aria-label={`Decrease quantity of ${line.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center font-mono text-xs font-medium tabular-nums text-[#1A211D]">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangeQty(line.itemId, 1)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#1A211D] hover:bg-[#F2EDE4]"
                        aria-label={`Increase quantity of ${line.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Footer */}
        {pricing.items.length > 0 && (
          <div className="border-t border-[#DDD5C7] bg-[#FFFFFF] px-6 py-5">
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#525C56]">
                <dt>Original Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#1A211D]">
                  {formatRs(pricing.originalSubtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#1B3B2B]">
                <dt>10% Discount (items &gt; Rs. 1,500)</dt>
                <dd className="font-mono tabular-nums font-medium">
                  -{formatRs(pricing.totalDiscount)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#525C56]">
                <dt>Discounted Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#1A211D]">
                  {formatRs(pricing.discountedSubtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between text-[#525C56]">
                <dt>
                  {fulfillmentType === 'pickup' ? 'Delivery Charge (Pickup)' : 'Delivery Charge'}
                </dt>
                <dd className="font-mono tabular-nums text-[#1A211D]">
                  {formatRs(pricing.deliveryFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-[#E6DFD3] pt-3 text-sm font-semibold text-[#1A211D]">
                <dt>Final Payable Amount</dt>
                <dd className="font-mono text-base tabular-nums text-[#1B3B2B]">
                  {formatRs(pricing.finalTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 bg-[#1B3B2B] px-5 py-3 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#142C20]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onClearCart}
              className="mt-2.5 w-full cursor-pointer py-1.5 text-center text-xs text-[#767F79] transition-colors hover:text-[#1A211D]"
            >
              Clear Cart
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
