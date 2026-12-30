import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Clock,
  IndianRupee,
  Package,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { villageMartApi, type ApiOrderDto, type ShopkeeperDashboardDto } from '@/Core/Services/villagemart.service';
import {
  portalService,
  type SellerInventoryRow,
  type SellerReviewRow,
  unwrapItems,
} from '@/services/portal.service';
import { Empty, LoadError, StatusPill, money, shortDate, useLoad } from '@/Shared/Components/Panel';

const ZERO: ShopkeeperDashboardDto = {
  totalProducts: 0,
  lowStockProducts: 0,
  totalOrders: 0,
  pendingOrders: 0,
  grossSales: 0,
  adminCommissionDeducted: 0,
  totalRevenue: 0,
  activeCoupons: 0,
};

const ShopkeeperDashboard: React.FC = () => {
  const { user } = useAuth();
  const stats = useLoad(async () => (await villageMartApi.getShopkeeperDashboard()) ?? ZERO, ZERO);
  const orders = useLoad(async () => (await villageMartApi.getOrders({ pageSize: 6 }))?.data ?? [], [] as ApiOrderDto[]);
  const inventory = useLoad(
    async () => unwrapItems<SellerInventoryRow>((await portalService.getSellerInventory(0, 50)).data?.data),
    [] as SellerInventoryRow[],
  );
  const reviews = useLoad(
    async () => unwrapItems<SellerReviewRow>((await portalService.getSellerReviews()).data?.data),
    [] as SellerReviewRow[],
  );

  const s = stats.data;
  const lowStockItems = inventory.data.filter((i) => i.availableQuantity <= i.lowStockThreshold);
  const commissionPct = s.grossSales ? Math.round(((s.adminCommissionDeducted ?? 0) / s.grossSales) * 100) : 0;
  const netPct = Math.max(0, 100 - commissionPct);

  return (
    <div className="space-y-5">
      {/* Warm Merchant Header (distinct from Admin & Delivery) */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-50 via-orange-50 to-white border border-amber-200/70 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-orange-700 bg-orange-100 px-3 py-1 rounded-full">
            Seller Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            Namaste, {user?.fullName || 'Shopkeeper'}!
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track today&apos;s store sales, restock low items, and dispatch sub-orders on time.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/shopkeeper/products"
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Manage Products
          </Link>
          <Link
            to="/shopkeeper/inventory"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-orange-50 border border-orange-200 px-4 py-2.5 text-xs font-extrabold text-orange-700 transition"
          >
            <Boxes className="w-4 h-4" />
            Inventory Ledger
          </Link>
        </div>
      </div>

      <LoadError
        message={stats.error}
        onRetry={() => {
          void stats.reload();
          void orders.reload();
          void inventory.reload();
        }}
      />

      {/* Merchant KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-2xl p-5 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-orange-100">
              Net Earnings
            </span>
            <IndianRupee className="w-5 h-5 text-white/90" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold mt-2">
            {stats.loading ? '…' : money(s.totalRevenue)}
          </p>
          <p className="text-[11px] text-orange-100 mt-1">
            Gross {money(s.grossSales ?? s.totalRevenue)}
          </p>
        </div>

        <Link
          to="/shopkeeper/orders"
          className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Pending Orders
            </span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {stats.loading ? '…' : s.pendingOrders}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">of {s.totalOrders} total orders</p>
        </Link>

        <Link
          to="/shopkeeper/inventory"
          className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Low Stock Alerts
            </span>
            <AlertTriangle className="w-5 h-5 text-rose-500" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-600 mt-2">
            {stats.loading ? '…' : Math.max(s.lowStockProducts, lowStockItems.length)}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">out of {s.totalProducts} products</p>
        </Link>

        <Link
          to="/shopkeeper/coupons"
          className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs hover:shadow-md transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Active Offers
            </span>
            <Tag className="w-5 h-5 text-teal-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
            {stats.loading ? '…' : s.activeCoupons}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Running store coupons</p>
        </Link>
      </div>

      {/* Middle Row: Earnings Split + Low Stock Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Earnings Breakdown</h2>
              <p className="text-xs text-slate-500">Gross sales vs platform commission vs net payout</p>
            </div>
            <Link to="/shopkeeper/earnings" className="text-xs font-bold text-orange-600 hover:underline">
              Settlements →
            </Link>
          </div>
          <div className="space-y-3">
            <div className="h-5 rounded-full bg-slate-100 overflow-hidden flex">
              <div
                className="h-full bg-teal-500 transition-all"
                style={{ width: `${netPct}%` }}
                title={`Net Earnings ${netPct}%`}
              />
              <div
                className="h-full bg-orange-400 transition-all"
                style={{ width: `${commissionPct}%` }}
                title={`Platform Fee ${commissionPct}%`}
              />
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-slate-500 font-semibold">Gross Sales</p>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {money(s.grossSales ?? s.totalRevenue)}
                </p>
              </div>
              <div className="rounded-xl bg-orange-50 p-3">
                <p className="text-orange-700 font-semibold">Commission ({commissionPct}%)</p>
                <p className="text-base font-extrabold text-orange-700 mt-0.5">
                  {money(s.adminCommissionDeducted ?? 0)}
                </p>
              </div>
              <div className="rounded-xl bg-teal-50 p-3">
                <p className="text-teal-700 font-semibold">Net Payable ({netPct}%)</p>
                <p className="text-base font-extrabold text-teal-700 mt-0.5">
                  {money(s.totalRevenue)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Restock Soon</h2>
            <Link to="/shopkeeper/inventory" className="text-xs font-bold text-orange-600 hover:underline">
              Adjust →
            </Link>
          </div>
          {lowStockItems.length === 0 ? (
            <Empty title={inventory.loading ? 'Checking stock…' : 'All products are well stocked'} />
          ) : (
            <ul className="space-y-2">
              {lowStockItems.slice(0, 5).map((item) => (
                <li
                  key={item.shopProductId}
                  className="flex items-center justify-between gap-2 rounded-xl bg-rose-50/70 border border-rose-100 px-3 py-2.5 text-xs"
                >
                  <span className="font-bold text-slate-900 truncate">{item.productName}</span>
                  <span className="shrink-0 font-extrabold text-rose-600">
                    {item.availableQuantity} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom Row: Recent Orders + Latest Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Package className="w-4 h-4 text-orange-500" />
              Recent Store Orders
            </h2>
            <Link
              to="/shopkeeper/orders"
              className="text-xs font-bold text-orange-600 hover:underline inline-flex items-center gap-1"
            >
              Manage all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {orders.data.length === 0 ? (
            <Empty title={orders.loading ? 'Loading…' : 'No orders yet'} />
          ) : (
            <ul className="divide-y divide-slate-100">
              {orders.data.map((o) => (
                <li key={o.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{o.orderNumber}</p>
                    <p className="text-xs text-slate-500">
                      {o.shippingName} • {shortDate(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusPill status={o.orderStatus} />
                    <span className="text-sm font-extrabold text-slate-900">
                      {money(o.totalAmount)}
                    </span>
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
          {reviews.data.length === 0 ? (
            <Empty title={reviews.loading ? 'Loading…' : 'No reviews yet'} />
          ) : (
            <ul className="space-y-2.5">
              {reviews.data.slice(0, 4).map((r) => (
                <li key={r.id} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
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
