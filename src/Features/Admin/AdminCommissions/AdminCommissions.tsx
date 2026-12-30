import React, { useState } from 'react';
import { IndianRupee, Percent, Save, Wallet } from 'lucide-react';
import {
  villageMartApi,
  type AdminCommissionLedgerDto,
  type AdminDashboardDto,
} from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import {
  LoadError,
  PageHeader,
  SearchInput,
  StatCard,
  StatusPill,
  money,
  shortDate,
  useDebounced,
  useLoad,
} from '@/Shared/Components/Panel';

const ZERO_DASH: AdminDashboardDto = {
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

export const AdminCommissions: React.FC = () => {
  const { showToast } = useNotifications();
  const [search, setSearch] = useState('');
  const [draftRates, setDraftRates] = useState<Record<number, string>>({});
  const [savingCatId, setSavingCatId] = useState<number | null>(null);
  const term = useDebounced(search);

  const dashboard = useLoad(
    async () => (await villageMartApi.getAdminDashboard()) ?? ZERO_DASH,
    ZERO_DASH,
  );
  const categoryCommissions = useLoad(
    async () => (await villageMartApi.getCategoryCommissions()) ?? [],
    [] as Array<{ categoryId: number; categoryName: string; commissionRate: number; isActive: boolean }>,
  );

  const saveRate = async (categoryId: number, currentRate: number) => {
    const val = Number(draftRates[categoryId] ?? currentRate);
    if (!Number.isFinite(val) || val < 0 || val > 100) {
      showToast({ title: 'Invalid rate', body: 'Commission must be between 0% and 100%.', variant: 'error' });
      return;
    }
    setSavingCatId(categoryId);
    try {
      await villageMartApi.saveCategoryCommission({ categoryId, commissionRate: val });
      showToast({ title: 'Commission saved', body: `Updated to ${val}%`, variant: 'success' });
      await categoryCommissions.reload();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSavingCatId(null);
    }
  };
  const ledger = useLoad(
    async () =>
      (await villageMartApi.getAdminCommissionLedger({
        searchTerm: term || undefined,
        pageNumber: 1,
        pageSize: 50,
      }))?.data ?? [],
    [] as AdminCommissionLedgerDto[],
    [term],
  );

  const d = dashboard.data;

  const columns: Column<AdminCommissionLedgerDto>[] = [
    {
      header: 'Order / Date',
      cell: (r) => (
        <div>
          <p className="font-extrabold text-slate-900 text-xs">{r.orderNumber}</p>
          <p className="text-[11px] text-slate-500">{shortDate(r.orderCreatedAt)}</p>
        </div>
      ),
    },
    {
      header: 'Product',
      cell: (r) => (
        <div>
          <p className="font-bold text-slate-900 text-xs">{r.productTitle}</p>
          <p className="text-[11px] text-slate-500">
            {r.quantity} × {money(r.unitPrice)}
          </p>
        </div>
      ),
    },
    {
      header: 'Shopkeeper',
      cell: (r) => (
        <div>
          <p className="font-bold text-slate-800 text-xs">{r.shopName}</p>
          <p className="text-[11px] text-slate-500">{r.companyName}</p>
        </div>
      ),
    },
    {
      header: 'Gross Sale',
      cell: (r) => <span className="font-bold text-slate-900">{money(r.lineTotal)}</span>,
    },
    {
      header: 'Admin Commission',
      cell: (r) => (
        <div>
          <span className="font-extrabold text-lime-700">{money(r.adminCommissionAmount)}</span>
          <span className="ml-1 text-[11px] text-slate-500">({r.commissionPercent}%)</span>
        </div>
      ),
    },
    {
      header: 'Shopkeeper Net',
      cell: (r) => <span className="font-bold text-emerald-700">{money(r.shopkeeperNetAmount)}</span>,
    },
    {
      header: 'Status',
      cell: (r) => <StatusPill status={r.orderStatus} />,
    },
  ];

  return (
    <>
      <PageHeader
        icon={<Percent className="w-5 h-5" />}
        title="Admin Commissions Ledger"
        subtitle="Platform commission earned on every shopkeeper product sale."
        actions={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search order, product, or shop"
          />
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Gross marketplace sales"
          value={money(d.grossRevenue)}
          tone="sky"
          loading={dashboard.loading}
          icon={<IndianRupee className="w-5 h-5" />}
        />
        <StatCard
          label="Admin commission earned"
          value={money(d.totalAdminCommission ?? 0)}
          tone="lime"
          loading={dashboard.loading}
          icon={<Percent className="w-5 h-5" />}
        />
        <StatCard
          label="Shopkeeper net payout"
          value={money(d.totalShopkeeperEarnings ?? 0)}
          tone="emerald"
          loading={dashboard.loading}
          icon={<Wallet className="w-5 h-5" />}
        />
      </div>

      <LoadError
        message={ledger.error || dashboard.error}
        onRetry={() => {
          void dashboard.reload();
          void ledger.reload();
        }}
      />

      <div className="eco-panel__card p-4 space-y-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Category-Wise Commission Rules</h2>
          <p className="text-xs text-slate-500">Set a custom admin commission percentage (%) for each product category.</p>
        </div>
        {categoryCommissions.data.length === 0 ? (
          <p className="text-xs text-slate-500">No categories found yet. Add categories first to configure commissions.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {categoryCommissions.data.map((c) => (
              <div key={c.categoryId} className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{c.categoryName}</p>
                  <p className="text-[11px] text-slate-500">Current: {c.commissionRate}%</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={draftRates[c.categoryId] ?? String(c.commissionRate)}
                    onChange={(e) => setDraftRates((p) => ({ ...p, [c.categoryId]: e.target.value }))}
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900"
                  />
                  <span className="text-xs font-semibold text-slate-500">%</span>
                  <Button
                    size="sm"
                    disabled={savingCatId === c.categoryId}
                    onClick={() => void saveRate(c.categoryId, c.commissionRate)}
                  >
                    <Save className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="eco-panel__card p-2 sm:p-4">
        <DataTable
          columns={columns}
          rows={ledger.data}
          loading={ledger.loading}
          emptyText="No commission transactions yet. Commission entries are recorded automatically whenever a customer orders a shopkeeper product."
          rowKey={(r) => r.orderItemId}
        />
      </div>
    </>
  );
};

export default AdminCommissions;
