import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, IndianRupee, Package, ShoppingBag, Tag } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { villageMartApi, type ApiOrderDto, type ShopkeeperDashboardDto } from '@/Core/Services/villagemart.service';
import { Card, Empty, HeroBanner, HeroLink, LoadError, StatCard, StatusPill, money, shortDate, useLoad } from '@/Shared/Components/Panel';

const ZERO: ShopkeeperDashboardDto = {
  totalProducts: 0, lowStockProducts: 0, totalOrders: 0, pendingOrders: 0, grossSales: 0, adminCommissionDeducted: 0, totalRevenue: 0, activeCoupons: 0,
};

const ShopkeeperDashboard: React.FC = () => {
  const { user } = useAuth();
  const stats = useLoad(async () => (await villageMartApi.getShopkeeperDashboard()) ?? ZERO, ZERO);
  const orders = useLoad(async () => (await villageMartApi.getOrders({ pageSize: 6 }))?.data ?? [], [] as ApiOrderDto[]);
  const s = stats.data;

  return (
    <>
      <HeroBanner
        eyebrow="Seller Hub"
        title={`Namaste, ${user?.fullName || 'Seller'}!`}
        subtitle="Keep stock fresh, pack orders quickly and grow your local store."
        actions={
          <>
            <HeroLink to="/shopkeeper/products">Manage products</HeroLink>
            <HeroLink to="/shopkeeper/orders" ghost>View orders</HeroLink>
          </>
        }
      />
      <LoadError message={stats.error} onRetry={() => { void stats.reload(); void orders.reload(); }} />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Net earnings"
          value={money(s.totalRevenue)}
          hint={`Gross ${money(s.grossSales ?? s.totalRevenue)} • Fee ${money(s.adminCommissionDeducted ?? 0)}`}
          loading={stats.loading}
          icon={<IndianRupee className="w-5 h-5" />}
        />
        <StatCard label="Total orders" value={s.totalOrders} tone="emerald" to="/shopkeeper/orders" loading={stats.loading} icon={<Package className="w-5 h-5" />} />
        <StatCard label="Pending orders" value={s.pendingOrders} tone="amber" to="/shopkeeper/orders" loading={stats.loading} icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Products" value={s.totalProducts} tone="violet" to="/shopkeeper/products" loading={stats.loading} icon={<ShoppingBag className="w-5 h-5" />} />
        <StatCard label="Low stock" value={s.lowStockProducts} tone="rose" to="/shopkeeper/products" loading={stats.loading} icon={<AlertTriangle className="w-5 h-5" />} />
        <StatCard label="Active coupons" value={s.activeCoupons} tone="sky" to="/shopkeeper/coupons" loading={stats.loading} icon={<Tag className="w-5 h-5" />} />
      </div>

      <Card title="Recent orders" actions={<Link to="/shopkeeper/orders" className="text-xs font-bold text-lime-700 hover:underline">View all →</Link>}>
        {orders.data.length === 0 ? (
          <Empty title={orders.loading ? 'Loading…' : 'No orders yet'} hint="Orders from customers will show up here." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {orders.data.map((o) => (
              <li key={o.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{o.orderNumber}</p>
                  <p className="text-xs text-slate-500">{o.shippingName} • {shortDate(o.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill status={o.orderStatus} />
                  <span className="text-sm font-extrabold">{money(o.totalAmount)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
};

export default ShopkeeperDashboard;
