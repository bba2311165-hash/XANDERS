import { Download, Lock, LogOut, RefreshCw, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatRs } from '../../shared/pricing.ts';
import type { OrderRecord, OrderStatus, StaffAnalytics } from '../../shared/types.ts';
import { ORDER_STATUSES } from '../../shared/types.ts';
import {
  checkStaffSession,
  fetchStaffAnalytics,
  fetchStaffOrders,
  loginStaff,
  logoutStaff,
  patchOrderStatus,
} from '../lib/api.ts';

function statusTextClass(status: OrderStatus): string {
  switch (status) {
    case 'Pending':
      return 'text-[#8C5A16]';
    case 'Preparing':
      return 'text-[#1B3B2B]';
    case 'Dispatched':
      return 'text-[#1D4E68]';
    case 'Delivered':
      return 'text-[#525C56]';
  }
}

export function StaffDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [analytics, setAnalytics] = useState<StaffAnalytics | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [fetchedOrders, fetchedAnalytics] = await Promise.all([
        fetchStaffOrders(),
        fetchStaffAnalytics(),
      ]);
      setOrders(fetchedOrders);
      setAnalytics(fetchedAnalytics);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load orders.';
      if (message.toLowerCase().includes('authentication')) {
        setAuthenticated(false);
      } else {
        setDataError(message);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    checkStaffSession()
      .then((ok) => {
        if (!active) return;
        setAuthenticated(ok);
        setAuthChecked(true);
        if (ok) {
          void loadDashboard();
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const ok = await loginStaff(pin);
      if (ok) {
        setAuthenticated(true);
        setPin('');
        await loadDashboard();
      } else {
        setLoginError('Invalid staff passcode.');
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutStaff();
    setAuthenticated(false);
    setOrders([]);
    setAnalytics(null);
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    setDataError(null);
    try {
      const updated = await patchOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      const refreshedAnalytics = await fetchStaffAnalytics();
      setAnalytics(refreshedAnalytics);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customer.name.toLowerCase().includes(q) ||
        order.customer.phone.toLowerCase().includes(q) ||
        order.customer.area.toLowerCase().includes(q) ||
        order.items.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [orders, statusFilter, searchTerm]);

  const handleExportCsv = () => {
    const headers = [
      'Order Number',
      'Date',
      'Status',
      'Fulfillment',
      'Customer Name',
      'Phone',
      'Area',
      'Address',
      'Items',
      'Original Subtotal (Rs.)',
      'Discount (Rs.)',
      'Delivery Fee (Rs.)',
      'Final Total (Rs.)',
    ];
    const escape = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      o.createdAt,
      o.status,
      o.customer.fulfillmentType,
      o.customer.name,
      o.customer.phone,
      o.customer.area,
      o.customer.address,
      o.items.map((i) => `${i.quantity}x ${i.name}`).join('; '),
      o.originalSubtotal,
      o.totalDiscount,
      o.deliveryFee,
      o.finalTotal,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `xanders-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!authChecked) {
    return (
      <section className="mx-auto max-w-[1200px] px-4 py-20 text-center text-sm text-[#525C56]">
        Checking staff session...
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-[460px] px-4 py-16 sm:px-6 lg:py-24">
        <div className="border border-[#DDD5C7] bg-[#FFFFFF] p-8">
          <Lock className="h-5 w-5 text-[#1B3B2B]" aria-hidden="true" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-[#1A211D]">
            Staff Order Portal
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525C56]">
            Sign in to view customer contact details, update order statuses, and review café sales performance.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="staff-pin" className="block text-xs font-semibold text-[#1A211D]">
                Staff Access Passcode
              </label>
              <input
                id="staff-pin"
                type="password"
                autoComplete="current-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter staff passcode"
                className="mt-1.5 w-full border border-[#D4CBB9] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#1A211D] focus:border-[#1B3B2B] focus:outline-none"
              />
            </div>

            {loginError && (
              <p role="alert" className="text-xs text-[#86231C]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full cursor-pointer bg-[#1B3B2B] px-5 py-3 text-sm font-semibold text-[#FAF8F4] hover:bg-[#142C20] disabled:opacity-60"
            >
              {loggingIn ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <p className="mt-5 border-t border-[#E6DFD3] pt-4 text-xs text-[#767F79]">
            Configured on the server via <span className="font-mono text-[#525C56]">STAFF_PIN</span>{' '}
            (demo default: <span className="font-mono font-medium text-[#1B3B2B]">XANDERS2026</span>).
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD5C7] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-[#58695F]">Xanders Café Karachi · Operations</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-[#1A211D]">
            Order Management Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            disabled={loadingData}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1A211D] hover:bg-[#F2EDE4] disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredOrders.length === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[#D4CBB9] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#1A211D] hover:bg-[#F2EDE4] disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex cursor-pointer items-center gap-1.5 bg-[#1B3B2B] px-3.5 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#142C20] whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {dataError && (
        <div
          role="alert"
          className="mt-6 border border-[#C97B74] bg-[#FBF2F1] px-4 py-3 text-sm text-[#86231C]"
        >
          {dataError}
        </div>
      )}

      {/* 4-Column KPI Summary Strip */}
      <div className="mt-6 grid grid-cols-2 border border-[#DDD5C7] bg-[#FFFFFF] lg:grid-cols-4 divide-y divide-[#E6DFD3] lg:divide-y-0 lg:divide-x">
        <div className="p-5">
          <p className="text-xs text-[#58695F]">Total Sales</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#1B3B2B]">
            {analytics ? formatRs(analytics.totalRevenue) : '—'}
          </p>
          <p className="mt-1 text-xs text-[#767F79] tabular-nums">
            Avg. {analytics ? formatRs(analytics.averageOrderValue) : 'Rs. 0'} per order
          </p>
        </div>

        <div className="p-5 border-l border-[#E6DFD3] lg:border-l-0">
          <p className="text-xs text-[#58695F]">Total Orders</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#1A211D]">
            {analytics ? analytics.totalOrders : '—'}
          </p>
          <p className="mt-1 text-xs text-[#767F79] tabular-nums">
            {analytics ? analytics.statusCounts.Delivered : 0} delivered
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs text-[#58695F]">Active Queue</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#1A211D]">
            {analytics ? analytics.activeOrdersCount : '—'}
          </p>
          <p className="mt-1 text-xs text-[#767F79] tabular-nums">
            {analytics
              ? `${analytics.statusCounts.Pending} pending · ${analytics.statusCounts.Preparing} preparing`
              : '—'}
          </p>
        </div>

        <div className="p-5 border-l border-[#E6DFD3] lg:border-l-0">
          <p className="text-xs text-[#58695F]">10% Discounts Applied</p>
          <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#1B3B2B]">
            {analytics ? formatRs(analytics.totalDiscountsGiven) : '—'}
          </p>
          <p className="mt-1 text-xs text-[#767F79]">Items priced above Rs. 1,500</p>
        </div>
      </div>

      {/* Charts Section */}
      {analytics && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Sales Performance Chart */}
          <div className="border border-[#DDD5C7] bg-[#FFFFFF] p-6">
            <div className="mb-4">
              <h2 className="font-display text-2xl font-semibold text-[#1A211D]">
                Sales Performance
              </h2>
              <p className="text-xs text-[#58695F]">Daily final payable revenue over the last 7 days (Rs.)</p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.salesByDay} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#E6DFD3" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: '#525C56', fontSize: 11 }}
                    axisLine={{ stroke: '#DDD5C7' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#525C56', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    cursor={{ fill: '#F2EDE4' }}
                    contentStyle={{
                      backgroundColor: '#FAF8F4',
                      border: '1px solid #DDD5C7',
                      borderRadius: 0,
                      fontSize: 12,
                    }}
                    formatter={(value) => [formatRs(Number(value)), 'Revenue']}
                  />
                  <Bar dataKey="revenue" fill="#1B3B2B" maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Popular Food Items Chart */}
          <div className="border border-[#DDD5C7] bg-[#FFFFFF] p-6">
            <div className="mb-4">
              <h2 className="font-display text-2xl font-semibold text-[#1A211D]">
                Popular Food Items
              </h2>
              <p className="text-xs text-[#58695F]">Top-selling dishes ranked by total units ordered</p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.popularItems}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 8, bottom: 0 }}
                >
                  <CartesianGrid stroke="#E6DFD3" strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#525C56', fontSize: 11 }}
                    axisLine={{ stroke: '#DDD5C7' }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={145}
                    tick={{ fill: '#1A211D', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#F2EDE4' }}
                    contentStyle={{
                      backgroundColor: '#FAF8F4',
                      border: '1px solid #DDD5C7',
                      borderRadius: 0,
                      fontSize: 12,
                    }}
                    formatter={(value) => [`${value} units`, 'Sold']}
                  />
                  <Bar dataKey="quantitySold" fill="#3B624E" maxBarSize={26} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Orders Table Section */}
      <div className="mt-8 border border-[#DDD5C7] bg-[#FFFFFF]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DDD5C7] p-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1 bg-[#F2EDE4] p-1">
            {(['All', ...ORDER_STATUSES] as const).map((status) => {
              const count =
                status === 'All'
                  ? orders.length
                  : orders.filter((o) => o.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`cursor-pointer px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    statusFilter === status
                      ? 'bg-[#1B3B2B] text-[#FAF8F4]'
                      : 'text-[#525C56] hover:text-[#1A211D]'
                  }`}
                >
                  {status} <span className="font-mono tabular-nums opacity-80">({count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-[280px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#767F79]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search order #, guest, area..."
              aria-label="Search orders"
              className="w-full border border-[#D4CBB9] bg-[#FAF8F4] py-2 pl-9 pr-3 text-xs text-[#1A211D] placeholder:text-[#8E9690] focus:border-[#1B3B2B] focus:outline-none"
            />
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-2xl text-[#1A211D]">No matching orders</p>
            <p className="mt-1 text-xs text-[#525C56]">
              Adjust the status filter or search term to view customer orders.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#DDD5C7] bg-[#FAF8F4] font-semibold text-[#58695F]">
                  <th className="py-3 pl-5 pr-3">Order</th>
                  <th className="py-3 px-3">Customer Contact</th>
                  <th className="py-3 px-3">Delivery / Pickup</th>
                  <th className="py-3 px-3">Items & Quantities</th>
                  <th className="py-3 px-3 text-right">Totals</th>
                  <th className="py-3 pl-3 pr-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3] align-top">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="transition-colors hover:bg-[#FAF8F4]/70">
                    <td className="py-4 pl-5 pr-3 whitespace-nowrap">
                      <p className="font-mono text-sm font-medium tabular-nums text-[#1B3B2B]">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-[11px] text-[#767F79]">
                        {new Date(order.createdAt).toLocaleDateString('en-PK', {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        ·{' '}
                        {new Date(order.createdAt).toLocaleTimeString('en-PK', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#58695F]">
                        {order.customer.fulfillmentType === 'delivery' ? 'Delivery' : 'Pickup'}
                      </p>
                    </td>

                    <td className="py-4 px-3 max-w-[180px]">
                      <p className="font-semibold text-[#1A211D]">{order.customer.name}</p>
                      <p className="mt-0.5 font-mono tabular-nums text-[#525C56]">
                        {order.customer.phone}
                      </p>
                      {order.customer.email && (
                        <p className="mt-0.5 truncate text-[11px] text-[#767F79]">
                          {order.customer.email}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-3 max-w-[230px]">
                      <p className="font-medium text-[#1A211D]">{order.customer.area}</p>
                      <p className="mt-0.5 leading-relaxed text-[#525C56]">
                        {order.customer.address}
                      </p>
                      {order.customer.instructions && (
                        <p className="mt-1 text-[11px] italic text-[#58695F]">
                          Note: {order.customer.instructions}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-3 max-w-[260px]">
                      <ul className="space-y-1">
                        {order.items.map((item) => (
                          <li key={item.itemId} className="text-[#1A211D]">
                            <span className="font-mono tabular-nums text-[#58695F]">
                              {item.quantity}×
                            </span>{' '}
                            {item.name}
                          </li>
                        ))}
                      </ul>
                    </td>

                    <td className="py-4 px-3 text-right whitespace-nowrap">
                      <p className="font-mono text-sm font-medium tabular-nums text-[#1B3B2B]">
                        {formatRs(order.finalTotal)}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#525C56]">
                        Orig: {formatRs(order.originalSubtotal)}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#1B3B2B]">
                        Disc: -{formatRs(order.totalDiscount)}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-[#767F79]">
                        Fee: {formatRs(order.deliveryFee)}
                      </p>
                    </td>

                    <td className="py-4 pl-3 pr-5 text-right whitespace-nowrap">
                      <select
                        aria-label={`Update status for order ${order.orderNumber}`}
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(e) =>
                          void handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className={`border border-[#D4CBB9] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-semibold focus:border-[#1B3B2B] focus:outline-none disabled:opacity-50 ${statusTextClass(
                          order.status,
                        )}`}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status} className="text-[#1A211D]">
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
