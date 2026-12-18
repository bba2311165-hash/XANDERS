import { ShoppingBag, Menu, X } from 'lucide-react';
import { useState } from 'react';

export type AppView = 'storefront' | 'checkout' | 'confirmation' | 'track' | 'staff';

interface HeaderProps {
  activeView: AppView;
  cartCount: number;
  onNavigate: (view: AppView, anchor?: string) => void;
  onOpenCart: () => void;
}

export function Header({ activeView, cartCount, onNavigate, onOpenCart }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navClick = (view: AppView, anchor?: string) => {
    setMobileOpen(false);
    onNavigate(view, anchor);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD5C7] bg-[#FAF8F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => navClick('storefront')}
          className="font-display cursor-pointer text-[26px] font-semibold tracking-tight text-[#1B3B2B] whitespace-nowrap shrink-0"
        >
          Xanders Café
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525C56]"
        >
          <button
            type="button"
            onClick={() => navClick('storefront', 'signatures')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#1B3B2B] ${
              activeView === 'storefront' ? 'text-[#1A211D]' : ''
            }`}
          >
            Signatures
          </button>
          <button
            type="button"
            onClick={() => navClick('storefront', 'menu')}
            className="cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#1B3B2B]"
          >
            Full Menu
          </button>
          <button
            type="button"
            onClick={() => navClick('track')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#1B3B2B] ${
              activeView === 'track' ? 'text-[#1B3B2B] underline underline-offset-4' : ''
            }`}
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => navClick('staff')}
            className={`cursor-pointer whitespace-nowrap shrink-0 transition-colors hover:text-[#1B3B2B] ${
              activeView === 'staff' ? 'text-[#1B3B2B] underline underline-offset-4' : ''
            }`}
          >
            Staff Portal
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex cursor-pointer items-center gap-2 bg-[#1B3B2B] px-4 py-2 text-xs font-semibold tracking-wide text-[#FAF8F4] transition-colors hover:bg-[#142C20] whitespace-nowrap shrink-0 min-h-[40px]"
            aria-label={`Open shopping cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="font-mono tabular-nums text-[#E6DFD3]">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden cursor-pointer items-center justify-center p-2 text-[#1A211D] hover:bg-[#F2EDE4] min-h-[40px] min-w-[40px]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#DDD5C7] bg-[#FAF8F4] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E6DFD3]">
            <button
              type="button"
              onClick={() => navClick('storefront', 'signatures')}
              className="cursor-pointer py-3 text-left text-sm font-medium text-[#1A211D]"
            >
              Signatures
            </button>
            <button
              type="button"
              onClick={() => navClick('storefront', 'menu')}
              className="cursor-pointer py-3 text-left text-sm font-medium text-[#1A211D]"
            >
              Full Menu
            </button>
            <button
              type="button"
              onClick={() => navClick('track')}
              className="cursor-pointer py-3 text-left text-sm font-medium text-[#1A211D]"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => navClick('staff')}
              className="cursor-pointer py-3 text-left text-sm font-medium text-[#1A211D]"
            >
              Staff Portal
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
