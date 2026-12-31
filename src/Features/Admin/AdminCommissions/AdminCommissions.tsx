import React, { useState } from 'react';
import { IndianRupee, Percent, Save, Wallet } from 'lucide-react';
import {
  villageMartApi,
  type AdminCategoryCommissionDto,
  type AdminCommissionLedgerDto,
  type AdminDashboardDto,
  type CategoryDto,
  type CategorySectionDto,
} from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { DropdownSelect } from '@/Shared/Components/Forms';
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
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [commissionRate, setCommissionRate] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);
  const term = useDebounced(search);

  const dashboard = useLoad(
    async () => (await villageMartApi.getAdminDashboard()) ?? ZERO_DASH,
    ZERO_DASH,
  );
  const categoryCommissions = useLoad(
    async () => (await villageMartApi.getCategoryCommissions()) ?? [],
    [] as AdminCategoryCommissionDto[],
  );

  const categories = useLoad(
    async () => (await villageMartApi.getCategories()) ?? [],
    [] as CategoryDto[],
  );
  const sections = useLoad(
    async () => (await villageMartApi.getCategorySections({ pageSize: 100 }))?.data ?? [],
    [] as CategorySectionDto[],
  );

  const resolveCategoryId = (category: CategoryDto): number | undefined => {
    if (typeof category.numericId === 'number' && Number.isInteger(category.numericId) && category.numericId > 0) {
      return category.numericId;
    }

    const idAsNumber = Number(category.id);
    if (Number.isInteger(idAsNumber) && idAsNumber > 0) return idAsNumber;

    const normalizeName = (name?: string | null) => name?.trim().toLocaleLowerCase();
    const normalizedName = normalizeName(category.categoryName);
    const matchingSection = sections.data.find(
      (section) =>
        section.categoryPublicId === category.id ||
        (normalizedName && normalizeName(section.categoryName) === normalizedName),
    );
    if (matchingSection?.catId && matchingSection.catId > 0) return matchingSection.catId;

    const matchingRule = categoryCommissions.data.find(
      (rule) => normalizedName && normalizeName(rule.categoryName) === normalizedName,
    );
    return matchingRule?.categoryId && matchingRule.categoryId > 0 ? matchingRule.categoryId : undefined;
  };

  const selectedCategory = categories.data.find((category) => category.id === selectedCategoryId);
  const selectedNumericCategoryId = selectedCategory ? resolveCategoryId(selectedCategory) : undefined;
  const selectedRule = categoryCommissions.data.find(
    (rule) => rule.categoryId === selectedNumericCategoryId,
  );

  const selectCategory = (publicId: string) => {
    setSelectedCategoryId(publicId);
    const category = categories.data.find((item) => item.id === publicId);
    const numericId = category ? resolveCategoryId(category) : undefined;
    const existingRate = categoryCommissions.data.find((rule) => rule.categoryId === numericId)?.commissionRate;
    setCommissionRate(existingRate === undefined ? '' : String(existingRate));
  };

  const saveRate = async () => {
    if (!selectedCategory || !selectedNumericCategoryId) {
      showToast({
        title: 'Category ID unavailable',
        body: 'This category could not be matched to the admin category ID. Refresh the category data and try again.',
        variant: 'error',
      });
      return;
    }
    const val = Number(commissionRate);
    if (!commissionRate.trim() || !Number.isFinite(val) || val < 0 || val > 100) {
      showToast({ title: 'Invalid rate', body: 'Commission must be between 0% and 100%.', variant: 'error' });
      return;
    }
    setSavingCategory(true);
    try {
      await villageMartApi.saveCategoryCommission({ categoryId: selectedNumericCategoryId, commissionRate: val });
      showToast({
        title: 'Commission saved',
        body: `${selectedCategory.categoryName}: ${val}%`,
        variant: 'success',
      });
      await categoryCommissions.reload();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSavingCategory(false);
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
        message={ledger.error || dashboard.error || categories.error || sections.error || categoryCommissions.error}
        onRetry={() => {
          void dashboard.reload();
          void ledger.reload();
          void categories.reload();
          void sections.reload();
          void categoryCommissions.reload();
        }}
      />

      <div className="eco-panel__card space-y-4 p-4 sm:p-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">Set category commission</h2>
          <p className="text-xs text-slate-500">
            Choose a product category, enter its admin commission rate, and save the rule.
          </p>
        </div>
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-[minmax(0,1fr)_180px_auto]">
          <div className="space-y-1.5">
            <label htmlFor="admin-commission-category" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Product category
            </label>
            <DropdownSelect
              id="admin-commission-category"
              ariaLabel="Product category"
              value={selectedCategoryId}
              onValueChange={selectCategory}
              placeholder={
                categories.loading || sections.loading || categoryCommissions.loading
                  ? 'Loading categories…'
                  : 'Select a category'
              }
              disabled={
                categories.loading ||
                sections.loading ||
                categoryCommissions.loading ||
                categories.data.length === 0
              }
              options={categories.data.map((category) => {
                const numericId = resolveCategoryId(category);
                const rule = categoryCommissions.data.find((item) => item.categoryId === numericId);
                return {
                  label: rule
                    ? `${category.categoryName} · ${rule.commissionRate}% current`
                    : `${category.categoryName}${numericId ? '' : ' · ID unavailable'}`,
                  value: category.id,
                };
              })}
            />
            {selectedCategory && !selectedNumericCategoryId && (
              <p className="text-xs font-medium text-red-600">
                This category cannot be saved because its numeric API ID could not be matched.
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="category-commission-rate" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Commission rate
            </label>
            <div className="relative">
              <input
                id="category-commission-rate"
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={commissionRate}
                onChange={(event) => setCommissionRate(event.target.value)}
                placeholder="e.g. 15"
                disabled={!selectedCategory}
                className="eco-panel__control w-full px-3 pr-8"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-500">%</span>
            </div>
            {selectedCategory && (
              <p className="text-[11px] text-slate-500">
                Current rate: {selectedRule ? `${selectedRule.commissionRate}%` : 'No rule configured'}
              </p>
            )}
          </div>
          <div className="sm:pt-[1.375rem]">
            <Button
              size="md"
              leftIcon={<Save className="h-4 w-4" />}
              isLoading={savingCategory}
              disabled={!selectedCategory || !selectedNumericCategoryId || !commissionRate.trim()}
              onClick={() => void saveRate()}
            >
              Save commission
            </Button>
          </div>
        </div>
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
