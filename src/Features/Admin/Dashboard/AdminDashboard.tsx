import React from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, Layers, PackageCheck, Percent, ShoppingBag, Store, Users } from 'lucide-react';
import { villageMartApi, type AdminDashboardDto, type ShopkeeperDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Card, Empty, HeroBanner, HeroLink, LoadError, StatCard, money, useLoad } from '@/Shared/Components/Panel';

const ZERO: AdminDashboardDto = {
  totalUsers: 0, totalShopkeepers: 0, pendingShopkeepers: 0, totalProducts: 0,
  totalOrders: 0, activeOrders: 0, grossRevenue: 0, totalAdminCommission: 0, totalShopkeeperEarnings: 0, totalDeliveryPartners: 0,
};

const SHORTCUTS = [
  { to: '/admin/commissions', label: 'Commissions', icon: <Percent className="w-5 h-5" /> },
  { to: '/admin/categories', label: 'Categories', icon: <Layers className="w-5 h-5" /> },
  { to: '/admin/orders', label: 'Orders', icon: <PackageCheck className="w-5 h-5" /> },
  { to: '/admin/users', label: 'Users', icon: <Users className="w-5 h-5" /> },
];

const AdminDashboard: React.FC = () => {
  const { showToast } = useNotifications();
  const stats = useLoad(async () => (await villageMartApi.getAdminDashboard()) ?? ZERO, ZERO);
  const pending = useLoad(
    async () => (await villageMartApi.getShopkeepers({ approvalStatus: 'Pending', pageSize: 5 }))?.data ?? [],
    [] as ShopkeeperDto[],
  );
  const s = stats.data;

  const decide = async (id: string, approvalStatus: 'Approved' | 'Rejected') => {
    try {
      await villageMartApi.approveShopkeeper({ id, approvalStatus });
      showToast({ title: 'Done', body: `Shop ${approvalStatus.toLowerCase()}.`, variant: 'success' });
      await Promise.all([pending.reload(), stats.reload()]);
    } catch (err) {
      showToast({ title: 'Action failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const activeShare = s.totalOrders ? Math.round((s.activeOrders / s.totalOrders) * 100) : 0;

  return (
    <>
      <HeroBanner
        eyebrow="Admin Console"
        title="Marketplace Control Center"
        subtitle="Approve shops, manage the catalogue and keep every order moving."
        actions={
          <>
            <HeroLink to="/admin/shopkeepers">Review shopkeepers</HeroLink>
            <HeroLink to="/admin/categories" ghost>Manage categories</HeroLink>
          </>
        }
      />
      <LoadError message={stats.error} onRetry={() => { void stats.reload(); void pending.reload(); }} />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Gross revenue" value={money(s.grossRevenue)} hint={`Shop payout ${money(s.totalShopkeeperEarnings ?? 0)}`} tone="lime" loading={stats.loading} to="/admin/orders" icon={<IndianRupee className="w-5 h-5" />} />
        <StatCard label="Admin commission" value={money(s.totalAdminCommission ?? 0)} hint="Earned on vendor sales" tone="emerald" loading={stats.loading} to="/admin/commissions" icon={<Percent className="w-5 h-5" />} />
        <StatCard label="Total orders" value={s.totalOrders} hint={`${s.activeOrders} active`} tone="sky" loading={stats.loading} to="/admin/orders" icon={<PackageCheck className="w-5 h-5" />} />
        <StatCard label="Total users" value={s.totalUsers} tone="amber" loading={stats.loading} to="/admin/users" icon={<Users className="w-5 h-5" />} />
        <StatCard label="Shopkeepers" value={s.totalShopkeepers} hint={`${s.pendingShopkeepers} pending`} tone="violet" loading={stats.loading} to="/admin/shopkeepers" icon={<Store className="w-5 h-5" />} />
        <StatCard label="Products & Riders" value={`${s.totalProducts} / ${s.totalDeliveryPartners}`} hint="Active SKUs / Delivery partners" tone="rose" loading={stats.loading} to="/admin/products" icon={<ShoppingBag className="w-5 h-5" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card
          className="lg:col-span-2"
          title="Pending shop approvals"
          actions={<Link to="/admin/shopkeepers" className="text-xs font-bold text-lime-700 hover:underline">View all →</Link>}
        >
          {pending.data.length === 0 ? (
            <Empty title={pending.loading ? 'Loading…' : 'Nothing waiting for approval'} />
          ) : (
            <ul className="space-y-3">
              {pending.data.map((shop) => (
                <li key={shop.id} className="p-4 rounded-2xl bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{shop.shopName}</p>
                    <p className="text-xs text-slate-500">{shop.ownerName} • {shop.phone} • PIN {shop.pincode}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="xs" onClick={() => void decide(shop.id, 'Approved')}>Approve</Button>
                    <Button size="xs" variant="outline" onClick={() => void decide(shop.id, 'Rejected')}>Reject</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-4">
          <Card title="Order load" subtitle="Share of orders still in progress">
            <p className="text-3xl font-extrabold text-slate-900">{activeShare}%</p>
            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden" role="progressbar" aria-valuenow={activeShare} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-lime-600" style={{ width: `${activeShare}%` }} />
            </div>
          </Card>
          <Card title="Shortcuts">
            <div className="grid grid-cols-2 gap-3">
              {SHORTCUTS.map((q) => (
                <Link key={q.to} to={q.to} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-lime-50 text-lime-800 text-xs font-bold hover:bg-lime-100 transition">
                  {q.icon}
                  {q.label}
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
