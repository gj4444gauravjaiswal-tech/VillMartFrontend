import React, { useState } from 'react';
import { IndianRupee, Percent, Wallet } from 'lucide-react';
import {
  villageMartApi,
  type AdminCommissionLedgerDto,
  type AdminDashboardDto,
} from '@/Core/Services/villagemart.service';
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
  const [search, setSearch] = useState('');
  const term = useDebounced(search);

  const dashboard = useLoad(
    async () => (await villageMartApi.getAdminDashboard()) ?? ZERO_DASH,
    ZERO_DASH,
  );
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
