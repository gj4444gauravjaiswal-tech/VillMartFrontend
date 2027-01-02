import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  HeadphonesIcon,
  IndianRupee,
  Layers,
  Mail,
  PackageCheck,
  Percent,
  ShoppingBag,
  Store,
  Truck,
  Users,
  XCircle,
} from 'lucide-react';
import { villageMartApi, type AdminDashboardDto, type ShopkeeperDto } from '@/Core/Services/villagemart.service';
import { portalService, type ReportRow, type SupportTicketRow, unwrapItems } from '@/services/portal.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { notificationService } from '@/Core/Services/notification.service';
import { Button } from '@/Shared/Components/Button';
import { Empty, LoadError, money, useLoad } from '@/Shared/Components/Panel';
import './AdminDashboard.scss';

const ZERO: AdminDashboardDto = {
  totalUsers: 0,
  totalShopkeepers: 0,
  pendingShopkeepers: 0,
  totalProducts: 0,
  totalOrders: 0,
  activeOrders: 0,
  grossRevenue: 0,
  totalAdminCommission: 0,
  totalShopkeeperEarnings: 0,
  totalDeliveryPartners: 0,
};

const QUICK_MODULES = [
  { to: '/admin/shops', label: 'Shops & KYC', icon: Store },
  { to: '/admin/orders', label: 'Orders', icon: PackageCheck },
  { to: '/admin/deliveries', label: 'Deliveries', icon: Truck },
  { to: '/admin/finance', label: 'Settlements', icon: IndianRupee },
  { to: '/admin/returns', label: 'Returns', icon: ShoppingBag },
  { to: '/admin/support', label: 'Support', icon: HeadphonesIcon },
  { to: '/admin/categories', label: 'Categories', icon: Layers },
  { to: '/admin/commissions', label: 'Commissions', icon: Percent },
];

const AdminDashboard: React.FC = () => {
  const { showToast } = useNotifications();

  const stats = useLoad(async () => (await villageMartApi.getAdminDashboard()) ?? ZERO, ZERO);
  const pending = useLoad(
    async () => (await villageMartApi.getShopkeepers({ approvalStatus: 'Pending', pageSize: 5 }))?.data ?? [],
    [] as ShopkeeperDto[],
  );
  const salesReport = useLoad(
    async () => unwrapItems<ReportRow>((await portalService.getSalesReport()).data?.data),
    [] as ReportRow[],
  );
  const tickets = useLoad(
    async () => unwrapItems<SupportTicketRow>((await portalService.getAdminTickets(5)).data?.data),
    [] as SupportTicketRow[],
  );
  const gateways = useLoad(
    () => notificationService.getGatewayStatus(),
    {
      email: { configured: false },
      pushFirebase: { configured: false, mode: '' },
      sms: { configured: false, provider: 'Disabled', note: 'SMS delivery is disabled.' },
    },
  );

  const s = stats.data;
  const maxSales = useMemo(
    () => Math.max(1, ...salesReport.data.map((r) => Number(r.grossSales || 0))),
    [salesReport.data],
  );

  const decide = async (id: string, approvalStatus: 'Approved' | 'Rejected') => {
    try {
      await villageMartApi.approveShopkeeper({ id, approvalStatus });
      showToast({
        title: 'Updated',
        body: `Shop ${approvalStatus.toLowerCase()} successfully.`,
        variant: 'success',
      });
      await Promise.all([pending.reload(), stats.reload()]);
    } catch (err) {
      showToast({ title: 'Action failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const activeShare = s.totalOrders ? Math.round((s.activeOrders / s.totalOrders) * 100) : 0;
  const activeOrderCount = Math.min(s.activeOrders, s.totalOrders);
  const otherOrderCount = Math.max(0, s.totalOrders - activeOrderCount);
  const orderChartStyle = {
    background: s.totalOrders
      ? `conic-gradient(#65a30d 0 ${activeShare}%, #e2e8f0 ${activeShare}% 100%)`
      : 'conic-gradient(#e2e8f0 0 100%)',
  };

  return (
    <div className="eco-admin-dashboard space-y-5">
      <div className="eco-admin-dashboard__hero flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <p className="eco-admin-dashboard__eyebrow">
            <Activity className="w-3.5 h-3.5" />
            VillageMart · Admin analytics
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            Marketplace overview
          </h1>
          <p className="text-sm text-lime-50/90 mt-1.5 max-w-2xl">
            Track platform performance, seller activity, orders, and customer support in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/shopkeepers"
            className="eco-admin-dashboard__hero-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition"
          >
            Review KYC ({s.pendingShopkeepers})
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/admin/reports"
            className="eco-admin-dashboard__hero-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition"
          >
            View Reports
          </Link>
        </div>
      </div>

      <LoadError
        message={stats.error}
        onRetry={() => {
          void stats.reload();
          void pending.reload();
          void salesReport.reload();
          void tickets.reload();
        }}
      />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {[
          {
            label: 'Gross Revenue',
            value: money(s.grossRevenue),
            sub: `Seller payout ${money(s.totalShopkeeperEarnings ?? 0)}`,
            accent: 'revenue',
            icon: <IndianRupee className="w-5 h-5" />,
            to: '/admin/finance',
          },
          {
            label: 'Platform Commission',
            value: money(s.totalAdminCommission ?? 0),
            sub: 'Total earned',
            accent: 'commission',
            icon: <Percent className="w-5 h-5" />,
            to: '/admin/commissions',
          },
          {
            label: 'Total Orders',
            value: s.totalOrders,
            sub: `${s.activeOrders} active (${activeShare}%)`,
            accent: 'orders',
            icon: <PackageCheck className="w-5 h-5" />,
            to: '/admin/orders',
          },
          {
            label: 'Customers',
            value: s.totalUsers,
            sub: 'Registered users',
            accent: 'customers',
            icon: <Users className="w-5 h-5" />,
            to: '/admin/users',
          },
          {
            label: 'Sellers',
            value: s.totalShopkeepers,
            sub: `${s.pendingShopkeepers} pending KYC`,
            accent: 'sellers',
            icon: <Store className="w-5 h-5" />,
            to: '/admin/shopkeepers',
          },
          {
            label: 'Products',
            value: s.totalProducts,
            sub: `${s.totalDeliveryPartners} delivery partners`,
            accent: 'products',
            icon: <Boxes className="w-5 h-5" />,
            to: '/admin/products',
          },
        ].map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className={`eco-admin-dashboard__metric ${card.accent}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                  {stats.loading ? '…' : card.value}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">{card.sub}</p>
              </div>
              <div className="eco-admin-dashboard__metric-icon">
                {card.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      <section className="eco-admin-dashboard__panel">
        <div className="flex items-center gap-2 mb-3">
          <Mail className="w-4 h-4 text-lime-700" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Notification gateways</h2>
            <p className="text-xs text-slate-500">Email and Firebase status for OTPs and app alerts</p>
          </div>
        </div>
        {gateways.error ? (
          <p className="text-sm text-rose-700">{gateways.error}</p>
        ) : (
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="rounded-xl bg-slate-50 px-3 py-2">
              Email: <strong>{gateways.loading ? 'Checking…' : gateways.data.email.configured ? 'Ready' : 'Not configured'}</strong>
            </span>
            <span className="rounded-xl bg-slate-50 px-3 py-2">
              Firebase: <strong>{gateways.loading ? 'Checking…' : gateways.data.pushFirebase.configured ? 'Ready' : 'Not configured'}</strong>
            </span>
            <span className="rounded-xl bg-slate-50 px-3 py-2">
              SMS: <strong>Disabled</strong>
            </span>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="eco-admin-dashboard__panel lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Revenue by seller
              </h2>
              <p className="text-xs text-slate-500">Gross sales and orders from the sales report</p>
            </div>
            <Link to="/admin/reports" className="eco-admin-dashboard__text-link">
              Full report <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {salesReport.data.length === 0 ? (
            <Empty
              title={salesReport.loading ? 'Loading sales analytics…' : 'No sales report entries yet'}
              hint="Completed orders will appear in this chart automatically."
            />
          ) : (
            <div className="eco-admin-dashboard__sales-list">
              {salesReport.data.slice(0, 7).map((row) => {
                const pct = Math.max(4, Math.round((Number(row.grossSales || 0) / maxSales) * 100));
                return (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 truncate pr-2">{row.label}</span>
                      <span className="font-extrabold text-slate-900 shrink-0">
                        {money(row.grossSales)} · {row.orderCount} orders
                      </span>
                    </div>
                    <div className="eco-admin-dashboard__bar-track">
                      <div
                        className="eco-admin-dashboard__bar-fill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="eco-admin-dashboard__panel lg:col-span-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="eco-admin-dashboard__section-icon"><Activity className="w-4 h-4" /></span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Order activity</h2>
              <p className="text-xs text-slate-500">Current order status mix</p>
            </div>
          </div>
          <div className="eco-admin-dashboard__activity">
            <div className="eco-admin-dashboard__donut" style={orderChartStyle}>
              <div className="eco-admin-dashboard__donut-center">
                <span>{stats.loading ? '…' : s.totalOrders}</span>
                <small>Total orders</small>
              </div>
            </div>
            <div className="eco-admin-dashboard__legend">
              <div>
                <span className="eco-admin-dashboard__legend-dot is-active" />
                <span>Active orders</span>
                <strong>{stats.loading ? '…' : activeOrderCount}</strong>
              </div>
              <div>
                <span className="eco-admin-dashboard__legend-dot" />
                <span>Other orders</span>
                <strong>{stats.loading ? '…' : otherOrderCount}</strong>
              </div>
              <div className="eco-admin-dashboard__delivery-count">
                <Truck className="w-4 h-4" />
                <span>Delivery partners</span>
                <strong>{stats.loading ? '…' : s.totalDeliveryPartners}</strong>
              </div>
            </div>
          </div>
          <div className="eco-admin-dashboard__module-heading">Quick access</div>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.to}
                  to={m.to}
                  className="eco-admin-dashboard__module"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="eco-admin-dashboard__panel">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Pending Shop Approvals</h2>
            <Link to="/admin/shopkeepers" className="eco-admin-dashboard__text-link">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {pending.data.length === 0 ? (
            <Empty title={pending.loading ? 'Loading…' : 'All caught up — no pending KYC requests'} />
          ) : (
            <ul className="space-y-2.5">
              {pending.data.map((shop) => (
                <li
                  key={shop.id}
                  className="eco-admin-dashboard__approval flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">{shop.shopName}</p>
                    <p className="text-xs text-slate-500">
                      {shop.ownerName} • {shop.phone} • PIN {shop.pincode}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="xs"
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      onClick={() => void decide(shop.id, 'Approved')}
                    >
                      Approve
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      leftIcon={<XCircle className="w-3.5 h-3.5" />}
                      onClick={() => void decide(shop.id, 'Rejected')}
                    >
                      Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="eco-admin-dashboard__panel">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Recent Support Tickets</h2>
          <Link to="/admin/support" className="eco-admin-dashboard__text-link">
            Manage queue <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {tickets.data.length === 0 ? (
            <Empty title={tickets.loading ? 'Loading…' : 'No open support tickets'} />
          ) : (
            <ul className="divide-y divide-slate-100">
              {tickets.data.slice(0, 5).map((t) => (
                <li key={t.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 truncate">
                      {t.ticketNumber} — {t.subject}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {t.category} • Priority: {t.priority}
                    </p>
                  </div>
                  <span className="eco-admin-dashboard__ticket-status shrink-0">
                    {t.ticketStatus}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
