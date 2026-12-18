import { Minus, Plus, UtensilsCrossed } from 'lucide-react';
import { useState } from 'react';
import { DISCOUNT_THRESHOLD_RS } from '../../shared/catalog.ts';
import { formatRs, getItemUnitDiscount } from '../../shared/pricing.ts';
import type { MenuItem } from '../../shared/types.ts';

interface DishCardProps {
  item: MenuItem;
  quantity: number;
  onAdd: (itemId: string) => void;
  onChangeQty: (itemId: string, delta: number) => void;
  large?: boolean;
}

export function DishCard({ item, quantity, onAdd, onChangeQty, large = false }: DishCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const discount = getItemUnitDiscount(item.price);
  const discountedPrice = item.price - discount;
  const hasDiscount = item.price > DISCOUNT_THRESHOLD_RS;

  return (
    <article className="group flex h-full flex-col border border-[#DDD5C7] bg-[#FFFFFF] transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2EDE4]">
        {item.image && !imgFailed ? (
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F2EDE4] to-[#E6DFD3] px-6 text-center text-[#58695F]">
            <UtensilsCrossed className="h-6 w-6 opacity-70" aria-hidden="true" />
            <span className="font-display text-lg text-[#1B3B2B]">{item.name}</span>
          </div>
        )}
      </div>

      <div className={`flex flex-1 flex-col ${large ? 'p-6' : 'p-5'}`}>
        <div className="flex items-center gap-2 text-xs text-[#58695F]">
          <span>{item.category}</span>
          <span aria-hidden="true">·</span>
          <span>{item.prepTime}</span>
          {item.dietary && (
            <>
              <span aria-hidden="true">·</span>
              <span>{item.dietary}</span>
            </>
          )}
        </div>

        <h3
          className={`mt-2 font-display font-semibold leading-tight text-[#1A211D] ${
            large ? 'text-[26px]' : 'text-[22px]'
          }`}
        >
          {item.name}
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-[#525C56]">
          {item.description}
        </p>

        <div className="mt-5 flex items-end justify-between gap-4 border-t border-[#E6DFD3] pt-4">
          <div className="min-w-0">
            {hasDiscount ? (
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-base font-medium tabular-nums text-[#1B3B2B]">
                    {formatRs(discountedPrice)}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#767F79] line-through">
                    {formatRs(item.price)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-[#1B3B2B]">
                  10% off ({formatRs(discount)} saved)
                </p>
              </div>
            ) : (
              <div>
                <span className="font-mono text-base font-medium tabular-nums text-[#1A211D]">
                  {formatRs(item.price)}
                </span>
                <p className="mt-0.5 text-[11px] text-[#767F79]">Standard price</p>
              </div>
            )}
          </div>

          {quantity > 0 ? (
            <div className="flex items-center border border-[#1B3B2B] bg-[#FAF8F4] shrink-0">
              <button
                type="button"
                onClick={() => onChangeQty(item.id, -1)}
                className="flex h-10 w-9 cursor-pointer items-center justify-center text-[#1B3B2B] transition-colors hover:bg-[#EFEAE0]"
                aria-label={`Decrease quantity of ${item.name}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-7 text-center font-mono text-xs font-medium tabular-nums text-[#1A211D]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onChangeQty(item.id, 1)}
                className="flex h-10 w-9 cursor-pointer items-center justify-center text-[#1B3B2B] transition-colors hover:bg-[#EFEAE0]"
                aria-label={`Increase quantity of ${item.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(item.id)}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#1B3B2B] px-4 text-xs font-semibold tracking-wide text-[#FAF8F4] transition-colors hover:bg-[#142C20] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

interface MenuLedgerRowProps {
  item: MenuItem;
  quantity: number;
  onAdd: (itemId: string) => void;
  onChangeQty: (itemId: string, delta: number) => void;
}

export function MenuLedgerRow({ item, quantity, onAdd, onChangeQty }: MenuLedgerRowProps) {
  const discount = getItemUnitDiscount(item.price);
  const discountedPrice = item.price - discount;
  const hasDiscount = item.price > DISCOUNT_THRESHOLD_RS;

  return (
    <div className="flex flex-col justify-between gap-4 py-5 border-b border-[#DDD5C7]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#58695F]">
            <span>{item.category}</span>
            <span aria-hidden="true">·</span>
            <span>{item.prepTime}</span>
            {item.dietary && (
              <>
                <span aria-hidden="true">·</span>
                <span>{item.dietary}</span>
              </>
            )}
          </div>
          <h3 className="mt-1 font-display text-[22px] font-semibold leading-snug text-[#1A211D]">
            {item.name}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#525C56] max-w-prose">
            {item.description}
          </p>
        </div>

        <div className="flex flex-col items-end gap-3 shrink-0">
          <div className="text-right">
            {hasDiscount ? (
              <>
                <div className="font-mono text-[15px] font-medium tabular-nums text-[#1B3B2B] whitespace-nowrap">
                  {formatRs(discountedPrice)}
                </div>
                <div className="font-mono text-xs tabular-nums text-[#767F79] line-through whitespace-nowrap">
                  {formatRs(item.price)}
                </div>
                <div className="text-[11px] font-medium text-[#1B3B2B] whitespace-nowrap">
                  10% off
                </div>
              </>
            ) : (
              <>
                <div className="font-mono text-[15px] font-medium tabular-nums text-[#1A211D] whitespace-nowrap">
                  {formatRs(item.price)}
                </div>
                <div className="text-[11px] text-[#767F79] whitespace-nowrap">
                  No discount
                </div>
              </>
            )}
          </div>

          {quantity > 0 ? (
            <div className="flex items-center border border-[#1B3B2B] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => onChangeQty(item.id, -1)}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-[#1B3B2B] hover:bg-[#F2EDE4]"
                aria-label={`Decrease quantity of ${item.name}`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center font-mono text-xs font-medium tabular-nums text-[#1A211D]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onChangeQty(item.id, 1)}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-[#1B3B2B] hover:bg-[#F2EDE4]"
                aria-label={`Increase quantity of ${item.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAdd(item.id)}
              className="inline-flex h-9 cursor-pointer items-center gap-1 border border-[#1B3B2B] px-3.5 text-xs font-semibold text-[#1B3B2B] transition-colors hover:bg-[#1B3B2B] hover:text-[#FAF8F4] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
