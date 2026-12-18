import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  DELIVERY_AREAS,
  HERO_IMAGE_PATH,
  MENU_CATEGORIES,
  MENU_ITEMS,
} from '../shared/catalog.ts';
import { calculateOrderPricing } from '../shared/pricing.ts';
import type {
  CartEntry,
  DeliveryArea,
  FulfillmentType,
  MenuCategory,
  MenuItem,
  OrderRecord,
} from '../shared/types.ts';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import { Header } from './components/Header.tsx';
import type { AppView } from './components/Header.tsx';
import { DishCard, MenuLedgerRow } from './components/MenuCards.tsx';
import { OrderConfirmationView } from './components/OrderConfirmationView.tsx';
import { StaffDashboard } from './components/StaffDashboard.tsx';
import { TrackOrderView } from './components/TrackOrderView.tsx';
import { fetchMenu } from './lib/api.ts';

const CART_STORAGE_KEY = 'xanders_temp_cart_v1';

interface StoredCartState {
  items: CartEntry[];
  fulfillmentType: FulfillmentType;
  selectedArea: string;
}

function loadTempCart(): StoredCartState {
  try {
    const raw = window.sessionStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return {
        items: [],
        fulfillmentType: 'delivery',
        selectedArea: DELIVERY_AREAS[0].name,
      };
    }
    const parsed = JSON.parse(raw) as Partial<StoredCartState>;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      fulfillmentType: parsed.fulfillmentType === 'pickup' ? 'pickup' : 'delivery',
      selectedArea:
        typeof parsed.selectedArea === 'string' && parsed.selectedArea
          ? parsed.selectedArea
          : DELIVERY_AREAS[0].name,
    };
  } catch {
    return {
      items: [],
      fulfillmentType: 'delivery',
      selectedArea: DELIVERY_AREAS[0].name,
    };
  }
}

export default function App() {
  const initialCart = useMemo(() => loadTempCart(), []);

  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [menuItems, setMenuItems] = useState<readonly MenuItem[]>(MENU_ITEMS);
  const [deliveryAreas, setDeliveryAreas] = useState<readonly DeliveryArea[]>(DELIVERY_AREAS);

  const [cart, setCart] = useState<CartEntry[]>(initialCart.items);
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>(
    initialCart.fulfillmentType,
  );
  const [selectedArea, setSelectedArea] = useState<string>(initialCart.selectedArea);
  const [cartOpen, setCartOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [trackOrderNumber, setTrackOrderNumber] = useState('');

  // Sync menu with live backend catalog on mount
  useEffect(() => {
    fetchMenu()
      .then((data) => {
        if (data.items?.length) setMenuItems(data.items);
        if (data.deliveryAreas?.length) setDeliveryAreas(data.deliveryAreas);
      })
      .catch(() => {
        // Fallback to bundled catalog if offline
      });
  }, []);

  // Temporary shopping cart persistence during browsing session
  useEffect(() => {
    try {
      const payload: StoredCartState = { items: cart, fulfillmentType, selectedArea };
      window.sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [cart, fulfillmentType, selectedArea]);

  const pricing = useMemo(
    () => calculateOrderPricing(cart, fulfillmentType, selectedArea),
    [cart, fulfillmentType, selectedArea],
  );

  const qtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) {
      map.set(entry.itemId, entry.quantity);
    }
    return map;
  }, [cart]);

  const signatureItems = useMemo(
    () => menuItems.filter((item) => item.featured),
    [menuItems],
  );

  const filteredMenuItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [menuItems, searchQuery, selectedCategory]);

  const handleAddItem = (itemId: string) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.itemId === itemId);
      if (existing) {
        return prev.map((e) =>
          e.itemId === itemId ? { ...e, quantity: Math.min(e.quantity + 1, 50) } : e,
        );
      }
      return [...prev, { itemId, quantity: 1 }];
    });
  };

  const handleChangeQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) =>
          e.itemId === itemId ? { ...e, quantity: Math.min(e.quantity + delta, 50) } : e,
        )
        .filter((e) => e.quantity > 0),
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCart((prev) => prev.filter((e) => e.itemId !== itemId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleNavigate = (view: AppView, anchor?: string) => {
    setActiveView(view);
    if (view === 'storefront' && anchor) {
      window.setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOrderConfirmed = (order: OrderRecord) => {
    setConfirmedOrder(order);
    setCart([]);
    setCartOpen(false);
    setActiveView('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTrackOrder = (orderNumber: string) => {
    setTrackOrderNumber(orderNumber);
    setActiveView('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#1A211D]">
      <Header
        activeView={activeView}
        cartCount={pricing.totalItemCount}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'storefront' && (
          <>
            {/* Section 1: Editorial Split Hero */}
            <section className="border-b border-[#DDD5C7] bg-[#FAF8F4]">
              <div className="mx-auto grid max-w-[1200px] items-stretch lg:grid-cols-12">
                <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:col-span-6 lg:py-20 lg:pr-12 lg:pl-8">
                  <p className="text-xs font-medium text-[#58695F]">
                    Clifton Block 4, Karachi · Delivery & Pickup
                  </p>
                  <h1 className="mt-4 max-w-xl font-display text-[clamp(2.5rem,4.4vw,4rem)] font-semibold leading-[1.06] tracking-tight text-[#1A211D] [text-wrap:balance]">
                    Seasonal Plates, Prepared to Order.
                  </h1>
                  <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-[#525C56]">
                    Handmade pasta, 48-hour sourdough pizza, prime grills, and fresh patisserie crafted daily. Every individual dish priced strictly above{' '}
                    <span className="font-mono font-medium text-[#1B3B2B]">Rs. 1,500</span>{' '}
                    automatically receives a 10% discount at checkout.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleNavigate('storefront', 'menu')}
                      className="inline-flex cursor-pointer items-center gap-2 bg-[#1B3B2B] px-6 py-3 text-sm font-semibold text-[#FAF8F4] transition-colors hover:bg-[#142C20]"
                    >
                      <span>Order From Menu</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigate('track')}
                      className="cursor-pointer border-b border-[#1A211D]/40 py-2 text-sm font-medium text-[#1A211D] transition-colors hover:border-[#1B3B2B] hover:text-[#1B3B2B]"
                    >
                      Track an Order
                    </button>
                  </div>
                </div>

                <div className="relative min-h-[300px] bg-[#F2EDE4] lg:col-span-6 lg:min-h-[480px]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Xanders Café Karachi dining table with sourdough pizza, truffle pasta, and iced latte"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#EFEAE0] px-8 text-center">
                      <span className="font-display text-3xl text-[#1B3B2B]">
                        Xanders Café Karachi
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Full-width 4-column info strip */}
              <div className="border-t border-[#DDD5C7] bg-[#F2EDE4]/70">
                <div className="mx-auto grid max-w-[1200px] grid-cols-2 divide-y divide-[#DDD5C7] sm:grid-cols-4 sm:divide-y-0 sm:divide-x">
                  <div className="px-4 py-4 sm:px-6 lg:px-8">
                    <p className="text-[11px] font-medium text-[#58695F]">Daily Hours</p>
                    <p className="mt-1 text-sm font-medium text-[#1A211D]">8:00 AM – 11:30 PM</p>
                  </div>
                  <div className="border-l border-[#DDD5C7] px-4 py-4 sm:border-l-0 sm:px-6 lg:px-8">
                    <p className="text-[11px] font-medium text-[#58695F]">Automatic Savings</p>
                    <p className="mt-1 text-sm font-medium text-[#1B3B2B]">
                      10% off items &gt; Rs. 1,500
                    </p>
                  </div>
                  <div className="px-4 py-4 sm:px-6 lg:px-8">
                    <p className="text-[11px] font-medium text-[#58695F]">Delivery Zones</p>
                    <p className="mt-1 text-sm font-medium text-[#1A211D]">
                      Clifton, DHA, PECHS & more
                    </p>
                  </div>
                  <div className="border-l border-[#DDD5C7] px-4 py-4 sm:border-l-0 sm:px-6 lg:px-8">
                    <p className="text-[11px] font-medium text-[#58695F]">Payment Options</p>
                    <p className="mt-1 text-sm font-medium text-[#1A211D]">
                      Cash on Delivery & Pickup
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Signature Plates Gallery (2 large + 3 equal balanced grid) */}
            <section id="signatures" className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
              <div className="flex flex-col justify-between gap-3 border-b border-[#DDD5C7] pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs text-[#58695F]">Kitchen Highlights</p>
                  <h2 className="mt-1 font-display text-3xl font-semibold text-[#1A211D] sm:text-4xl">
                    Signature Plates
                  </h2>
                </div>
                <p className="text-xs text-[#525C56]">
                  All prices shown in Pakistani Rupees (Rs.) with applicable discounts applied live.
                </p>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {signatureItems.slice(0, 2).map((item) => (
                  <DishCard
                    key={item.id}
                    item={item}
                    quantity={qtyMap.get(item.id) ?? 0}
                    onAdd={handleAddItem}
                    onChangeQty={handleChangeQty}
                    large
                  />
                ))}
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {signatureItems.slice(2, 5).map((item) => (
                  <DishCard
                    key={item.id}
                    item={item}
                    quantity={qtyMap.get(item.id) ?? 0}
                    onAdd={handleAddItem}
                    onChangeQty={handleChangeQty}
                  />
                ))}
              </div>
            </section>

            {/* Section 3: Full Kitchen & Café Menu */}
            <section id="menu" className="border-t border-[#DDD5C7] bg-[#F2EDE4]/55">
              <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div>
                    <p className="text-xs text-[#58695F]">Complete Ordering Menu</p>
                    <h2 className="mt-1 font-display text-3xl font-semibold text-[#1A211D] sm:text-4xl">
                      All Kitchen & Café Dishes
                    </h2>
                  </div>

                  {/* Live Search */}
                  <div className="relative w-full lg:w-[320px]">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#58695F]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pasta, pizza, salad, coffee..."
                      aria-label="Search menu items"
                      className="w-full border border-[#D4CBB9] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#1A211D] placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Category Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter menu by category"
                  className="mt-6 flex flex-wrap items-center gap-1.5 border-b border-[#DDD5C7] pb-5"
                >
                  {(['All', ...MENU_CATEGORIES] as const).map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(category)}
                        className={`cursor-pointer px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                            : 'bg-[#FFFFFF] text-[#525C56] border border-[#DDD5C7] hover:border-[#1B3B2B] hover:text-[#1B3B2B]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {/* 2-Column Editorial Menu Ledger */}
                {filteredMenuItems.length === 0 ? (
                  <div className="py-16 text-center">
                    <p className="font-display text-2xl text-[#1A211D]">No dishes found</p>
                    <p className="mt-1 text-sm text-[#525C56]">
                      Try another search term or view all menu categories.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                      }}
                      className="mt-4 cursor-pointer border border-[#1B3B2B] px-4 py-2 text-xs font-semibold text-[#1B3B2B] hover:bg-[#1B3B2B] hover:text-[#FAF8F4]"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <div className="mt-2 grid gap-x-12 md:grid-cols-2">
                    {filteredMenuItems.map((item) => (
                      <MenuLedgerRow
                        key={item.id}
                        item={item}
                        quantity={qtyMap.get(item.id) ?? 0}
                        onAdd={handleAddItem}
                        onChangeQty={handleChangeQty}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {activeView === 'checkout' && (
          <CheckoutView
            cart={cart}
            pricing={pricing}
            fulfillmentType={fulfillmentType}
            selectedArea={selectedArea}
            deliveryAreas={deliveryAreas}
            onFulfillmentChange={setFulfillmentType}
            onAreaChange={setSelectedArea}
            onChangeQty={handleChangeQty}
            onBackToMenu={() => handleNavigate('storefront', 'menu')}
            onOrderConfirmed={handleOrderConfirmed}
          />
        )}

        {activeView === 'confirmation' && confirmedOrder && (
          <OrderConfirmationView
            order={confirmedOrder}
            onTrackOrder={handleTrackOrder}
            onBackToMenu={() => handleNavigate('storefront', 'menu')}
          />
        )}

        {activeView === 'track' && <TrackOrderView initialOrderNumber={trackOrderNumber} />}

        {activeView === 'staff' && <StaffDashboard />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#DDD5C7] bg-[#1B3B2B] text-[#E6DFD3]">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-8 px-4 py-10 sm:px-6 md:flex-row lg:px-8">
          <div>
            <p className="font-display text-2xl font-semibold text-[#FAF8F4]">Xanders Café</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#C9D1CB]">
              Plot C-32, E Street, Clifton Block 4, Karachi · Open daily 8:00 AM to 11:30 PM · Telephone: 021-35861234
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#E6DFD3]">
            <button
              type="button"
              onClick={() => handleNavigate('storefront', 'menu')}
              className="cursor-pointer hover:text-[#FFFFFF]"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('track')}
              className="cursor-pointer hover:text-[#FFFFFF]"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('staff')}
              className="cursor-pointer hover:text-[#FFFFFF]"
            >
              Staff Portal
            </button>
          </div>
        </div>
        <div className="border-t border-[#2B533F] px-4 py-4 text-center text-[11px] text-[#B8C4BC]">
          © {new Date().getFullYear()} Xanders Café Karachi. All prices in Pakistani Rupees (Rs.).
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        pricing={pricing}
        fulfillmentType={fulfillmentType}
        selectedArea={selectedArea}
        deliveryAreas={deliveryAreas}
        onClose={() => setCartOpen(false)}
        onChangeQty={handleChangeQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onFulfillmentChange={setFulfillmentType}
        onAreaChange={setSelectedArea}
        onProceedCheckout={() => {
          setCartOpen(false);
          handleNavigate('checkout');
        }}
      />
    </div>
  );
}
