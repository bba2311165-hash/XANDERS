import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { formatRs } from '../../shared/pricing.ts';
import type { PublicOrderTracking } from '../../shared/types.ts';
import { ORDER_STATUSES } from '../../shared/types.ts';
import { trackOrderByNumber } from '../lib/api.ts';

interface TrackOrderViewProps {
  initialOrderNumber?: string;
}

export function TrackOrderView({ initialOrderNumber = '' }: TrackOrderViewProps) {
  const [query, setQuery] = useState(initialOrderNumber);
  const [order, setOrder] = useState<PublicOrderTracking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runLookup = async (orderNumber: string) => {
    const trimmed = orderNumber.trim();
    if (!trimmed) {
      setError('Please enter your Xanders Café order number (e.g. XND-1048).');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await trackOrderByNumber(trimmed);
      setOrder(result);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Unable to locate that order.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNumber) {
      setQuery(initialOrderNumber);
      void runLookup(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runLookup(query);
  };

  const currentStepIdx = order ? ORDER_STATUSES.indexOf(order.status) : -1;

  return (
    <section className="mx-auto max-w-[820px] px-4 py-12 sm:px-6 lg:py-16">
      <div className="border-b border-[#DDD5C7] pb-6">
        <h1 className="font-display text-4xl font-semibold text-[#1A211D] sm:text-5xl">
          Track Your Order
        </h1>
        <p className="mt-2 text-sm text-[#525C56]">
          Enter your unique order number to check live kitchen and delivery progress. Customer contact details are kept private.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="track-order-input" className="sr-only">
          Order number
        </label>
        <input
          id="track-order-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value.toUpperCase())}
          placeholder="e.g. XND-1048"
          className="flex-1 border border-[#D4CBB9] bg-[#FFFFFF] px-4 py-3 font-mono text-sm uppercase text-[#1A211D] placeholder:font-sans placeholder:normal-case placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#142C20] disabled:opacity-60 whitespace-nowrap"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          {loading ? 'Checking...' : 'Check Status'}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 border border-[#C97B74] bg-[#FBF2F1] px-4 py-3 text-sm text-[#86231C]"
        >
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 border border-[#DDD5C7] bg-[#FFFFFF] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6DFD3] pb-5">
            <div>
              <p className="text-xs text-[#58695F]">Order Number</p>
              <p className="font-mono text-2xl font-medium tabular-nums text-[#1B3B2B]">
                {order.orderNumber}
              </p>
              <p className="mt-1 text-xs text-[#525C56]">
                {order.customerFirstName} · {order.fulfillmentType === 'delivery' ? 'Delivery' : 'Pickup'} · {order.area}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-[#58695F]">Current Status</p>
              <p className="mt-0.5 text-lg font-semibold text-[#1B3B2B]">{order.status}</p>
              <p className="mt-0.5 text-xs text-[#767F79]">
                Updated{' '}
                {new Date(order.updatedAt).toLocaleTimeString('en-PK', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>

          {/* 4-Step Progress Bar */}
          <div className="py-6">
            <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {ORDER_STATUSES.map((step, index) => {
                const completed = index <= currentStepIdx;
                return (
                  <li key={step} className="flex flex-col gap-2">
                    <div
                      className={`h-1.5 w-full transition-colors ${
                        completed ? 'bg-[#1B3B2B]' : 'bg-[#E6DFD3]'
                      }`}
                    />
                    <span
                      className={`text-xs ${
                        index === currentStepIdx
                          ? 'font-semibold text-[#1B3B2B]'
                          : completed
                            ? 'font-medium text-[#1A211D]'
                            : 'text-[#8E9690]'
                      }`}
                    >
                      {index + 1}. {step}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Items Summary */}
          <div className="border-t border-[#E6DFD3] pt-5">
            <h2 className="font-display text-xl font-semibold text-[#1A211D]">Items in Order</h2>
            <ul className="mt-3 divide-y divide-[#E6DFD3] text-sm">
              {order.items.map((item) => (
                <li key={item.itemId} className="flex items-center justify-between gap-4 py-2.5">
                  <span className="text-[#1A211D]">
                    <span className="font-mono text-xs tabular-nums text-[#58695F]">
                      {item.quantity}×
                    </span>{' '}
                    {item.name}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#1A211D]">
                    {formatRs(item.lineDiscountedSubtotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1.5 border-t border-[#E6DFD3] pt-4 text-xs">
              <div className="flex justify-between text-[#525C56]">
                <dt>Original Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatRs(order.originalSubtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#1B3B2B]">
                <dt>Discount (10% on items &gt; Rs. 1,500)</dt>
                <dd className="font-mono tabular-nums">-{formatRs(order.totalDiscount)}</dd>
              </div>
              <div className="flex justify-between text-[#525C56]">
                <dt>Delivery Charge</dt>
                <dd className="font-mono tabular-nums">{formatRs(order.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#E6DFD3] pt-2.5 text-sm font-semibold text-[#1A211D]">
                <dt>Total Payable</dt>
                <dd className="font-mono tabular-nums text-[#1B3B2B]">
                  {formatRs(order.finalTotal)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </section>
  );
}
