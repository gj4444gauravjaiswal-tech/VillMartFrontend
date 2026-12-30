import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CheckCircle2,
  HeadphonesIcon,
  IndianRupee,
  Layers,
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
import { Button } from '@/Shared/Components/Button';
import { Empty, LoadError, money, useLoad } from '@/Shared/Components/Panel';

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

  return (
    <div className="space-y-5">
      {/* Executive Dark Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-7 text-white shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">
            VillMart Admin Command Center
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Marketplace Operations &amp; Analytics
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Real-time overview of revenue, commissions, sellers, deliveries, and customer support.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/shopkeepers"
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 py-2.5 text-xs font-bold text-white transition"
          >
            Review KYC ({s.pendingShopkeepers})
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2.5 text-xs font-bold text-white border border-white/15 transition"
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

      {/* Top Executive KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          {
            label: 'Gross Revenue',
            value: money(s.grossRevenue),
            sub: `Seller payout ${money(s.totalShopkeeperEarnings ?? 0)}`,
            accent: 'border-l-4 border-l-emerald-500',
            iconBg: 'bg-emerald-50 text-emerald-600',
            icon: <IndianRupee className="w-5 h-5" />,
            to: '/admin/finance',
          },
          {
            label: 'Platform Commission',
            value: money(s.totalAdminCommission ?? 0),
            sub: 'Live commission ledger',
            accent: 'border-l-4 border-l-indigo-500',
            iconBg: 'bg-indigo-50 text-indigo-600',
            icon: <Percent className="w-5 h-5" />,
            to: '/admin/commissions',
          },
          {
            label: 'Total Orders',
            value: s.totalOrders,
            sub: `${s.activeOrders} active (${activeShare}%)`,
            accent: 'border-l-4 border-l-sky-500',
            iconBg: 'bg-sky-50 text-sky-600',
            icon: <PackageCheck className="w-5 h-5" />,
            to: '/admin/orders',
          },
          {
            label: 'Customers & Users',
            value: s.totalUsers,
            sub: `${s.totalDeliveryPartners} delivery partners`,
            accent: 'border-l-4 border-l-amber-500',
            iconBg: 'bg-amber-50 text-amber-600',
            icon: <Users className="w-5 h-5" />,
            to: '/admin/users',
          },
        ].map((card) => (
          <Link
            key={card.label}
            to={card.to}
            className={`bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-2xs hover:shadow-md transition ${card.accent}`}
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
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}>
                {card.icon}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Analytics Chart + Quick Module Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Revenue &amp; Sales by Seller
              </h2>
              <p className="text-xs text-slate-500">Live data from /api/v1/admin/reports/sales</p>
            </div>
            <Link to="/admin/reports" className="text-xs font-bold text-indigo-600 hover:underline">
              Full Report →
            </Link>
          </div>

          {salesReport.data.length === 0 ? (
            <Empty
              title={salesReport.loading ? 'Loading sales analytics…' : 'No sales report entries yet'}
              hint="Completed orders will appear in this chart automatically."
            />
          ) : (
            <div className="space-y-3 pt-2">
              {salesReport.data.slice(0, 8).map((row) => {
                const pct = Math.max(4, Math.round((Number(row.grossSales || 0) / maxSales) * 100));
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 truncate pr-2">{row.label}</span>
                      <span className="font-extrabold text-slate-900 shrink-0">
                        {money(row.grossSales)} · {row.orderCount} orders
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-sky-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-4">
          <h2 className="text-base font-extrabold text-slate-900">Admin Modules</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {QUICK_MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.to}
                  to={m.to}
                  className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 text-xs font-bold text-slate-800 hover:text-indigo-700 transition"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </Link>
              );
            })}
          </div>
          <div className="rounded-xl bg-slate-900 text-white p-4 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Platform Snapshot
            </p>
            <p className="text-sm font-bold">
              {s.totalShopkeepers} Shops · {s.totalProducts} SKUs · {s.pendingShopkeepers} Pending KYC
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Split: Pending KYC + Open Support Tickets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Pending Shop Approvals</h2>
            <Link to="/admin/shopkeepers" className="text-xs font-bold text-indigo-600 hover:underline">
              View all →
            </Link>
          </div>
          {pending.data.length === 0 ? (
            <Empty title={pending.loading ? 'Loading…' : 'All caught up — no pending KYC requests'} />
          ) : (
            <ul className="space-y-2.5">
              {pending.data.map((shop) => (
                <li
                  key={shop.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Recent Support Tickets</h2>
            <Link to="/admin/support" className="text-xs font-bold text-indigo-600 hover:underline">
              Manage queue →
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
                  <span className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    {t.ticketStatus}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
