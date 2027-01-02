import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  Power,
  RefreshCw,
  ShoppingBag,
  Star,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useNotifications } from '@/Core/Context/NotificationContext';
import {
  portalService,
  type SellerDashboardSummary,
  type SellerInventoryRow,
  type SellerOrderRow,
  type SellerReviewRow,
  type SettlementRow,
  unwrapItems,
} from '@/services/portal.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Empty, LoadError, StatusPill, money, shortDate } from '@/Shared/Components/Panel';

const ShopkeeperDashboard: React.FC = () => {
  const { user } = useAuth();
  const shopkeeperId = user?.shopkeeperId ?? 0;
  const { showToast } = useNotifications();

  const [dash, setDash] = useState<SellerDashboardSummary | null>(null);
  const [orders, setOrders] = useState<SellerOrderRow[]>([]);
  const [inventory, setInventory] = useState<SellerInventoryRow[]>([]);
  const [reviews, setReviews] = useState<SellerReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dRes, oRes, iRes, rRes, eRes, sRes] = await Promise.allSettled([
        portalService.getSellerDashboard(shopkeeperId),
        portalService.getSellerOrders(0, 8),
        portalService.getSellerInventory(0, 50),
        portalService.getSellerReviews(),
        portalService.getSellerEarnings(shopkeeperId),
        portalService.getSellerSettlements(100),
      ]);
      if (dRes.status === 'fulfilled' && dRes.value.data?.data) {
        const summary = dRes.value.data.data;
        const earnings = eRes.status === 'fulfilled' ? eRes.value.data?.data : undefined;
        const settlements =
          sRes.status === 'fulfilled' ? unwrapItems<SettlementRow>(sRes.value.data) : [];
        const settlementTotals = settlements.reduce(
          (totals, row) => ({
            grossSales: totals.grossSales + (Number(row.grossAmount) || 0),
            commissionDeducted: totals.commissionDeducted + (Number(row.commissionDeducted) || 0),
            netEarnings: totals.netEarnings + (Number(row.netPayable) || 0),
          }),
          { grossSales: 0, commissionDeducted: 0, netEarnings: 0 },
        );
        const monthlySales = Array.isArray(summary.monthlySales) ? summary.monthlySales : [];
        const monthlyGross = monthlySales.reduce(
          (total, month) => total + (Number(month.sales) || 0),
          0,
        );
        const grossSales =
          Number(summary.grossSales) ||
          Number(earnings?.grossSales) ||
          settlementTotals.grossSales ||
          monthlyGross;
        const commissionDeducted =
          Number(summary.commissionDeducted) ||
          Number(earnings?.commissionDeducted) ||
          settlementTotals.commissionDeducted ||
          (grossSales * (Number(summary.commissionPercent) || 10)) / 100;
        const netEarnings =
          Number(summary.netEarnings) ||
          Number(earnings?.netEarnings) ||
          settlementTotals.netEarnings ||
          Math.max(0, grossSales - commissionDeducted);

        setDash({ ...summary, grossSales, commissionDeducted, netEarnings });
      }
      if (oRes.status === 'fulfilled') setOrders(unwrapItems<SellerOrderRow>(oRes.value.data?.data));
      if (iRes.status === 'fulfilled') setInventory(unwrapItems<SellerInventoryRow>(iRes.value.data?.data));
      if (rRes.status === 'fulfilled') setReviews(rRes.value);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [shopkeeperId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadAll]);

  const toggleShopOpen = async () => {
    if (!dash?.shopkeeperId) return;
    const next = !dash.isOpen;
    try {
      await portalService.setSellerShopOpenStatus(dash.shopkeeperId, next);
      setDash((prev) => (prev ? { ...prev, isOpen: next } : prev));
      showToast({
        title: next ? 'Store is now OPEN' : 'Store is now CLOSED',
        body: next
          ? 'Customers can now browse and order from your shop.'
          : 'Your shop is temporarily unavailable on the customer storefront.',
        variant: next ? 'success' : 'warning',
      });
    } catch (err) {
      showToast({ title: 'Update failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const lowStockItems = useMemo(
    () => inventory.filter((i) => i.availableQuantity <= i.lowStockThreshold),
    [inventory],
  );

  const monthlySeries = useMemo(() => dash?.monthlySales ?? [], [dash]);
  const maxMonthlySales = useMemo(
    () => Math.max(1, ...monthlySeries.map((m) => Number(m.sales || 0))),
    [monthlySeries],
  );

  const netPct = dash?.grossSales
    ? Math.max(0, Math.round((dash.netEarnings / dash.grossSales) * 100))
    : 90;
  const commPct = Math.max(0, 100 - netPct);

  return (
    <div className="space-y-5">
      {/* Seller Header with Live Open/Closed Toggle */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-white border border-amber-200/70 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-orange-700 bg-orange-100 px-3 py-1 rounded-full">
              <Store className="w-3.5 h-3.5" /> {dash?.shopName || 'Seller Workspace'}
            </span>
            {dash?.approvalStatus && (
              <span
                className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                  dash.approvalStatus === 'Approved'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                KYC: {dash.approvalStatus}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Namaste, {user?.fullName || 'Shopkeeper'}!
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage daily orders, live inventory, offers, settlements, and shop availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {dash?.shopkeeperId ? (
            <button
              type="button"
              onClick={() => void toggleShopOpen()}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition shadow-sm ${
                dash.isOpen
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
            >
              <Power className="w-4 h-4" />
              {dash.isOpen ? 'Shop OPEN • Close Now' : 'Shop CLOSED • Open Now'}
            </button>
          ) : null}
          <Button
            size="sm"
            variant="outline"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => void loadAll()}
          >
            Refresh
          </Button>
        </div>
      </div>

      <LoadError message={error} onRetry={() => void loadAll()} />

      {/* Top Financial KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-2xl p-5 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-orange-100">
              Today&apos;s Sales
            </span>
            <IndianRupee className="w-5 h-5 text-white/90" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {loading ? '…' : money(dash?.todaySales ?? 0)}
          </p>
          <p className="text-[11px] text-orange-100 mt-1">
            Net Earned {money(dash?.netEarnings ?? 0)}
          </p>
        </div>

        <Link to="/shopkeeper/earnings" className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Pending Settlement
            </span>
            <IndianRupee className="w-5 h-5 text-teal-600" />
          </div>
          <p className="text-2xl font-extrabold text-teal-700 mt-2">
            {loading ? '…' : money(dash?.pendingSettlements ?? 0)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Commission {dash?.commissionPercent ?? 10}%
          </p>
        </Link>

        <Link to="/shopkeeper/products" className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Total Products
            </span>
            <ShoppingBag className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-2">
            {loading ? '…' : dash?.totalProducts ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Rating {Number(dash?.rating ?? 4.8).toFixed(1)} ★
          </p>
        </Link>

        <Link to="/shopkeeper/inventory" className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Low / Out of Stock
            </span>
            <AlertTriangle className="w-5 h-5 text-rose-500" />
          </div>
          <p className="text-2xl font-extrabold text-rose-600 mt-2">
            {loading ? '…' : `${dash?.lowStockProducts ?? 0} / ${dash?.outOfStockProducts ?? 0}`}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Low stock / Out of stock</p>
        </Link>
      </div>

      {/* Order Pipeline Counts (Live) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Orders', value: dash?.totalOrders ?? 0, icon: Package, tone: 'text-slate-900 bg-slate-50' },
          { label: 'Pending', value: dash?.pendingOrders ?? 0, icon: Clock, tone: 'text-amber-700 bg-amber-50' },
          { label: 'Processing', value: dash?.processingOrders ?? 0, icon: Boxes, tone: 'text-sky-700 bg-sky-50' },
          { label: 'Ready Pickup', value: dash?.readyForPickup ?? 0, icon: Truck, tone: 'text-indigo-700 bg-indigo-50' },
          { label: 'Completed', value: dash?.completedOrders ?? 0, icon: CheckCircle2, tone: 'text-emerald-700 bg-emerald-50' },
          { label: 'Cancelled', value: dash?.cancelledOrders ?? 0, icon: XCircle, tone: 'text-rose-700 bg-rose-50' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to="/shopkeeper/portal"
              className="bg-white rounded-2xl border border-slate-100 p-3.5 shadow-2xs hover:shadow-sm transition flex items-center gap-3"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-slate-900 leading-none">
                  {loading ? '…' : item.value}
                </p>
                <p className="text-[10px] font-bold text-slate-500 mt-1">{item.label}</p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Middle Row: Monthly Sales Graph + Earnings Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Monthly Sales Graph</h2>
              <p className="text-xs text-slate-500">Live 6-month revenue from /api/v1/seller/dashboard</p>
            </div>
            <Link to="/shopkeeper/earnings" className="text-xs font-bold text-orange-600 hover:underline">
              Full Earnings →
            </Link>
          </div>
          {monthlySeries.length === 0 ? (
            <Empty
              title={loading ? 'Loading sales chart…' : 'No monthly sales recorded yet'}
              hint="Completed and active seller sub-orders will plot here."
            />
          ) : (
            <div className="space-y-3 pt-1">
              {monthlySeries.map((m) => {
                const pct = Math.max(5, Math.round((Number(m.sales || 0) / maxMonthlySales) * 100));
                return (
                  <div key={m.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-700">{m.label}</span>
                      <span className="font-extrabold text-slate-900">
                        {money(m.sales)} · {m.orderCount} orders
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Revenue Split</h2>
          <div className="h-5 rounded-full bg-slate-100 overflow-hidden flex">
            <div className="h-full bg-teal-500" style={{ width: `${netPct}%` }} />
            <div className="h-full bg-orange-400" style={{ width: `${commPct}%` }} />
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-slate-500 font-semibold">Gross</p>
              <p className="text-sm font-extrabold text-slate-900 mt-0.5">{money(dash?.grossSales ?? 0)}</p>
            </div>
            <div className="rounded-xl bg-orange-50 p-3">
              <p className="text-orange-700 font-semibold">Fee ({commPct}%)</p>
              <p className="text-sm font-extrabold text-orange-700 mt-0.5">{money(dash?.commissionDeducted ?? 0)}</p>
            </div>
            <div className="rounded-xl bg-teal-50 p-3">
              <p className="text-teal-700 font-semibold">Net ({netPct}%)</p>
              <p className="text-sm font-extrabold text-teal-700 mt-0.5">{money(dash?.netEarnings ?? 0)}</p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-xs font-extrabold text-slate-800">Low Stock Alerts</p>
              <Link to="/shopkeeper/inventory" className="text-[11px] font-bold text-orange-600 hover:underline">
                Restock →
              </Link>
            </div>
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-slate-500">All products are sufficiently stocked.</p>
            ) : (
              <ul className="space-y-1.5">
                {lowStockItems.slice(0, 4).map((item) => (
                  <li key={item.shopProductId} className="flex justify-between text-xs bg-rose-50/70 rounded-xl px-3 py-2">
                    <span className="font-bold text-slate-800 truncate">{item.productName}</span>
                    <span className="font-extrabold text-rose-600 shrink-0">{item.availableQuantity} left</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Seller Sub-Orders + Customer Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-slate-900">Recent Sub-Orders</h2>
            <Link to="/shopkeeper/portal" className="text-xs font-bold text-orange-600 hover:underline inline-flex items-center gap-1">
              Manage all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {orders.length === 0 ? (
            <Empty title={loading ? 'Loading…' : 'No orders yet'} />
          ) : (
            <ul className="divide-y divide-slate-100">
              {orders.map((o) => (
                <li key={o.sellerOrderId} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{o.sellerOrderNumber}</p>
                    <p className="text-xs text-slate-500">{o.shopName} • {shortDate(o.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={o.orderStatus} />
                    <span className="text-sm font-extrabold text-slate-900">{money(o.totalAmount)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              Customer Reviews
            </h2>
            <Link to="/shopkeeper/reviews" className="text-xs font-bold text-orange-600 hover:underline">
              Reply →
            </Link>
          </div>
          {reviews.length === 0 ? (
            <Empty title={loading ? 'Loading…' : 'No reviews yet'} />
          ) : (
            <ul className="space-y-2.5">
              {reviews.slice(0, 4).map((r) => (
                <li key={r.id} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-900 truncate">{r.productName || 'Product'}</span>
                    <span className="font-extrabold text-amber-600">{r.rating} ★</span>
                  </div>
                  <p className="text-slate-600 line-clamp-2">{r.comment}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopkeeperDashboard;
