import { CheckCircle2, Printer, Search } from 'lucide-react';
import { formatRs } from '../../shared/pricing.ts';
import type { OrderRecord } from '../../shared/types.ts';

interface OrderConfirmationViewProps {
  order: OrderRecord;
  onTrackOrder: (orderNumber: string) => void;
  onBackToMenu: () => void;
}

export function OrderConfirmationView({
  order,
  onTrackOrder,
  onBackToMenu,
}: OrderConfirmationViewProps) {
  const placedAt = new Date(order.createdAt).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <section className="mx-auto max-w-[820px] px-4 py-12 sm:px-6 lg:py-16">
      <div className="border border-[#DDD5C7] bg-[#FFFFFF] p-6 sm:p-10">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E6DFD3] pb-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 text-[#1B3B2B] shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-display text-3xl font-semibold text-[#1A211D] sm:text-4xl">
                Order Confirmed
              </h1>
              <p className="mt-1 text-sm text-[#525C56]">
                Thank you, {order.customer.name}. Our kitchen has received your order and saved it to our order desk.
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-[#58695F]">Order Number</p>
            <p className="font-mono text-2xl font-medium tabular-nums text-[#1B3B2B]">
              {order.orderNumber}
            </p>
          </div>
        </div>

        {/* Fulfillment Details */}
        <div className="grid gap-6 border-b border-[#E6DFD3] py-6 sm:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold text-[#58695F]">Customer & Contact</h2>
            <p className="mt-1.5 text-sm font-medium text-[#1A211D]">{order.customer.name}</p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#525C56]">
              {order.customer.phone}
            </p>
            {order.customer.email && (
              <p className="mt-0.5 text-xs text-[#525C56]">{order.customer.email}</p>
            )}
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[#58695F]">
              {order.customer.fulfillmentType === 'delivery' ? 'Delivery Details' : 'Pickup Details'}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#1A211D]">{order.customer.area}</p>
            <p className="mt-0.5 text-xs text-[#525C56]">{order.customer.address}</p>
            <p className="mt-1.5 text-xs text-[#58695F]">
              Placed {placedAt} · Status: <span className="font-semibold text-[#1B3B2B]">{order.status}</span>
            </p>
          </div>
        </div>

        {order.customer.instructions && (
          <div className="border-b border-[#E6DFD3] py-4">
            <p className="text-xs font-semibold text-[#58695F]">Special Instructions</p>
            <p className="mt-1 text-sm text-[#1A211D]">{order.customer.instructions}</p>
          </div>
        )}

        {/* Itemized Bill Table */}
        <div className="py-6">
          <h2 className="font-display text-2xl font-semibold text-[#1A211D]">Order Summary</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#DDD5C7] text-xs font-semibold text-[#58695F]">
                  <th className="py-2.5 pr-4">Dish</th>
                  <th className="py-2.5 px-2 text-right">Qty</th>
                  <th className="py-2.5 px-2 text-right">Original</th>
                  <th className="py-2.5 px-2 text-right">Discount</th>
                  <th className="py-2.5 pl-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3]">
                {order.items.map((item) => (
                  <tr key={item.itemId}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#1A211D]">{item.name}</p>
                      <p className="text-xs text-[#58695F] font-mono tabular-nums">
                        {formatRs(item.unitPrice)} each
                        {item.discountEligible ? ` → ${formatRs(item.unitDiscountedPrice)} (10% off)` : ''}
                      </p>
                    </td>
                    <td className="py-3 px-2 text-right font-mono tabular-nums text-[#1A211D]">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-2 text-right font-mono tabular-nums text-[#525C56]">
                      {formatRs(item.lineOriginalSubtotal)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono tabular-nums text-[#1B3B2B]">
                      {item.lineDiscount > 0 ? `-${formatRs(item.lineDiscount)}` : 'Rs. 0'}
                    </td>
                    <td className="py-3 pl-2 text-right font-mono font-medium tabular-nums text-[#1A211D]">
                      {formatRs(item.lineDiscountedSubtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="mt-5 ml-auto max-w-[340px] space-y-2 border-t border-[#DDD5C7] pt-4 text-xs">
            <div className="flex justify-between text-[#525C56]">
              <dt>Original Subtotal</dt>
              <dd className="font-mono tabular-nums text-[#1A211D]">
                {formatRs(order.originalSubtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-[#1B3B2B]">
              <dt>10% Discount (items &gt; Rs. 1,500)</dt>
              <dd className="font-mono font-medium tabular-nums">
                -{formatRs(order.totalDiscount)}
              </dd>
            </div>
            <div className="flex justify-between text-[#525C56]">
              <dt>Discounted Subtotal</dt>
              <dd className="font-mono tabular-nums text-[#1A211D]">
                {formatRs(order.discountedSubtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-[#525C56]">
              <dt>Delivery Charge</dt>
              <dd className="font-mono tabular-nums text-[#1A211D]">
                {formatRs(order.deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-[#E6DFD3] pt-3 text-base font-semibold text-[#1A211D]">
              <dt>Final Payable ({order.paymentMethod})</dt>
              <dd className="font-mono tabular-nums text-[#1B3B2B]">
                {formatRs(order.finalTotal)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[#E6DFD3] pt-6 print:hidden">
          <button
            type="button"
            onClick={() => onTrackOrder(order.orderNumber)}
            className="inline-flex cursor-pointer items-center gap-2 bg-[#1B3B2B] px-5 py-2.5 text-xs font-semibold text-[#FAF8F4] hover:bg-[#142C20]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Track Order Status
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-2 border border-[#D4CBB9] px-5 py-2.5 text-xs font-semibold text-[#1A211D] hover:bg-[#F2EDE4]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print Receipt
          </button>
          <button
            type="button"
            onClick={onBackToMenu}
            className="cursor-pointer px-4 py-2.5 text-xs font-semibold text-[#525C56] hover:text-[#1B3B2B]"
          >
            Order More Dishes
          </button>
        </div>
      </div>
    </section>
  );
}
