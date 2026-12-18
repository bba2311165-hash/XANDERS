import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { formatRs } from '../../shared/pricing.ts';
import type {
  CartEntry,
  DeliveryArea,
  FulfillmentType,
  OrderPricingSummary,
  OrderRecord,
} from '../../shared/types.ts';
import { createOrderSchema } from '../../shared/validation.ts';
import { submitOrder } from '../lib/api.ts';

interface CheckoutViewProps {
  cart: CartEntry[];
  pricing: OrderPricingSummary;
  fulfillmentType: FulfillmentType;
  selectedArea: string;
  deliveryAreas: readonly DeliveryArea[];
  onFulfillmentChange: (type: FulfillmentType) => void;
  onAreaChange: (area: string) => void;
  onChangeQty: (itemId: string, delta: number) => void;
  onBackToMenu: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

export function CheckoutView({
  cart,
  pricing,
  fulfillmentType,
  selectedArea,
  deliveryAreas,
  onFulfillmentChange,
  onAreaChange,
  onChangeQty,
  onBackToMenu,
  onOrderConfirmed,
}: CheckoutViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError(null);

    const payload = {
      fulfillmentType,
      customer: {
        name,
        phone,
        email,
        area: fulfillmentType === 'pickup' ? 'Clifton Branch (Pickup)' : selectedArea,
        address: fulfillmentType === 'pickup' ? 'Pickup at Xanders Café, Clifton Block 4' : address,
        instructions,
      },
      items: cart,
    };

    const parsed = createOrderSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      setSubmitError(parsed.error.issues[0]?.message || 'Please review the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await submitOrder({
        fulfillmentType: parsed.data.fulfillmentType,
        customer: {
          name: parsed.data.customer.name,
          phone: parsed.data.customer.phone,
          email: parsed.data.customer.email || '',
          area: parsed.data.customer.area,
          address: parsed.data.customer.address,
          instructions: parsed.data.customer.instructions || '',
        },
        items: parsed.data.items,
      });
      onOrderConfirmed(order);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to place your order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (pricing.items.length === 0) {
    return (
      <section className="mx-auto max-w-[720px] px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-4xl font-semibold text-[#1A211D]">Your Cart is Empty</h1>
        <p className="mt-3 text-sm text-[#525C56]">
          Add items from the Xanders Café menu before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onBackToMenu}
          className="mt-6 cursor-pointer bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#142C20]"
        >
          Return to Menu
        </button>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <button
        type="button"
        onClick={onBackToMenu}
        className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#525C56] transition-colors hover:text-[#1B3B2B]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Menu
      </button>

      <div className="mt-4 border-b border-[#DDD5C7] pb-6">
        <h1 className="font-display text-4xl font-semibold text-[#1A211D] sm:text-5xl">
          Checkout
        </h1>
        <p className="mt-2 text-sm text-[#525C56]">
          Confirm your {fulfillmentType === 'delivery' ? 'Karachi delivery' : 'Clifton pickup'} details. Totals and the 10% discount on items above Rs. 1,500 are verified automatically on submission.
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Customer Details Form */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7" noValidate>
          {/* Fulfillment Mode */}
          <div>
            <span className="block text-xs font-semibold text-[#1A211D]">Order Option</span>
            <div className="mt-2 grid grid-cols-2 border border-[#D4CBB9] bg-[#FFFFFF] p-1">
              <button
                type="button"
                onClick={() => onFulfillmentChange('delivery')}
                className={`cursor-pointer py-2.5 text-sm font-semibold transition-colors ${
                  fulfillmentType === 'delivery'
                    ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                    : 'text-[#525C56] hover:text-[#1A211D]'
                }`}
              >
                Home Delivery
              </button>
              <button
                type="button"
                onClick={() => onFulfillmentChange('pickup')}
                className={`cursor-pointer py-2.5 text-sm font-semibold transition-colors ${
                  fulfillmentType === 'pickup'
                    ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                    : 'text-[#525C56] hover:text-[#1A211D]'
                }`}
              >
                Pickup · Free
              </button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="customer-name" className="block text-xs font-semibold text-[#1A211D]">
                Full Name *
              </label>
              <input
                id="customer-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ayesha Siddiqui"
                className="mt-1.5 w-full border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1A211D] placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
              />
              {fieldErrors['customer.name'] && (
                <p className="mt-1 text-xs text-[#9A2E26]">{fieldErrors['customer.name']}</p>
              )}
            </div>

            <div>
              <label htmlFor="customer-phone" className="block text-xs font-semibold text-[#1A211D]">
                Phone Number (Karachi / PK) *
              </label>
              <input
                id="customer-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0300-1234567"
                className="mt-1.5 w-full border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-sm text-[#1A211D] placeholder:font-sans placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
              />
              {fieldErrors['customer.phone'] && (
                <p className="mt-1 text-xs text-[#9A2E26]">{fieldErrors['customer.phone']}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="customer-email" className="block text-xs font-semibold text-[#1A211D]">
              Email Address <span className="font-normal text-[#767F79]">(Optional)</span>
            </label>
            <input
              id="customer-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 w-full border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1A211D] placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
            />
            {fieldErrors['customer.email'] && (
              <p className="mt-1 text-xs text-[#9A2E26]">{fieldErrors['customer.email']}</p>
            )}
          </div>

          {fulfillmentType === 'delivery' ? (
            <>
              <div>
                <label htmlFor="customer-area" className="block text-xs font-semibold text-[#1A211D]">
                  Delivery Area *
                </label>
                <select
                  id="customer-area"
                  value={selectedArea}
                  onChange={(e) => onAreaChange(e.target.value)}
                  className="mt-1.5 w-full border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1A211D] focus:border-[#1B3B2B] focus:outline-none"
                >
                  {deliveryAreas.map((area) => (
                    <option key={area.name} value={area.name}>
                      {area.name} — {formatRs(area.fee)} ({area.eta})
                    </option>
                  ))}
                </select>
                {fieldErrors['customer.area'] && (
                  <p className="mt-1 text-xs text-[#9A2E26]">{fieldErrors['customer.area']}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="customer-address"
                  className="block text-xs font-semibold text-[#1A211D]"
                >
                  Complete Delivery Address *
                </label>
                <textarea
                  id="customer-address"
                  rows={2}
                  autoComplete="street-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Apartment number, Street, Block / Phase, Nearest Landmark"
                  className="mt-1.5 w-full border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1A211D] placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
                />
                {fieldErrors['customer.address'] && (
                  <p className="mt-1 text-xs text-[#9A2E26]">{fieldErrors['customer.address']}</p>
                )}
              </div>
            </>
          ) : (
            <div className="border border-[#DDD5C7] bg-[#F2EDE4] p-4">
              <p className="text-xs font-semibold text-[#1B3B2B]">Pickup Location</p>
              <p className="mt-1 text-sm text-[#1A211D]">
                Xanders Café — Plot C-32, E Street, Clifton Block 4, Karachi
              </p>
              <p className="mt-0.5 text-xs text-[#525C56]">
                Estimated preparation time: 20–30 minutes. Pay at the café counter upon collection.
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="customer-instructions"
              className="block text-xs font-semibold text-[#1A211D]"
            >
              Special Instructions <span className="font-normal text-[#767F79]">(Optional)</span>
            </label>
            <textarea
              id="customer-instructions"
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Allergies, cooking preferences, cutlery request, or gate notes..."
              className="mt-1.5 w-full border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1A211D] placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>

          <div className="border border-[#DDD5C7] bg-[#FFFFFF] p-4">
            <p className="text-xs font-semibold text-[#1A211D]">Payment Method</p>
            <p className="mt-1 text-sm text-[#525C56]">
              {fulfillmentType === 'delivery'
                ? 'Cash on Delivery — Pay the rider upon arrival.'
                : 'Pay at Pickup — Cash or card accepted at our Clifton counter.'}
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              className="border border-[#C97B74] bg-[#FBF2F1] px-4 py-3 text-sm text-[#86231C]"
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer bg-[#1B3B2B] px-6 py-3.5 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#142C20] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? 'Placing Your Order...'
              : `Confirm Order · ${formatRs(pricing.finalTotal)}`}
          </button>
        </form>

        {/* Order Summary Column */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 border border-[#DDD5C7] bg-[#FFFFFF] p-6">
            <h2 className="font-display text-2xl font-semibold text-[#1A211D]">Order Summary</h2>
            <p className="mt-0.5 text-xs text-[#58695F] tabular-nums">
              {pricing.totalItemCount} {pricing.totalItemCount === 1 ? 'item' : 'items'}
            </p>

            <div className="mt-5 divide-y divide-[#E6DFD3]">
              {pricing.items.map((line) => (
                <div key={line.itemId} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#1A211D]">{line.name}</p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#58695F]">
                        {formatRs(line.unitPrice)} × {line.quantity} ={' '}
                        {formatRs(line.lineOriginalSubtotal)}
                      </p>
                      {line.discountEligible ? (
                        <p className="font-mono text-[11px] tabular-nums text-[#1B3B2B]">
                          10% off: -{formatRs(line.lineDiscount)}
                        </p>
                      ) : (
                        <p className="text-[11px] text-[#767F79]">No discount (≤ Rs. 1,500)</p>
                      )}
                    </div>
                    <p className="font-mono text-sm font-medium tabular-nums text-[#1A211D]">
                      {formatRs(line.lineDiscountedSubtotal)}
                    </p>
                  </div>

                  <div className="mt-2 inline-flex items-center border border-[#D4CBB9] bg-[#FAF8F4]">
                    <button
                      type="button"
                      onClick={() => onChangeQty(line.itemId, -1)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#1A211D] hover:bg-[#EFEAE0]"
                      aria-label={`Decrease quantity of ${line.name}`}
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs tabular-nums text-[#1A211D]">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangeQty(line.itemId, 1)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#1A211D] hover:bg-[#EFEAE0]"
                      aria-label={`Increase quantity of ${line.name}`}
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-2 border-t border-[#DDD5C7] pt-4 text-xs">
              <div className="flex justify-between text-[#525C56]">
                <dt>Original Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#1A211D]">
                  {formatRs(pricing.originalSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#1B3B2B]">
                <dt>Discount (10% on items &gt; Rs. 1,500)</dt>
                <dd className="font-mono font-medium tabular-nums">
                  -{formatRs(pricing.totalDiscount)}
                </dd>
              </div>
              <div className="flex justify-between text-[#525C56]">
                <dt>Discounted Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#1A211D]">
                  {formatRs(pricing.discountedSubtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#525C56]">
                <dt>
                  Delivery Charge{' '}
                  {fulfillmentType === 'pickup' ? '(Pickup)' : `(${selectedArea})`}
                </dt>
                <dd className="font-mono tabular-nums text-[#1A211D]">
                  {formatRs(pricing.deliveryFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-[#E6DFD3] pt-3 text-base font-semibold text-[#1A211D]">
                <dt>Final Payable Amount</dt>
                <dd className="font-mono tabular-nums text-[#1B3B2B]">
                  {formatRs(pricing.finalTotal)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
}
