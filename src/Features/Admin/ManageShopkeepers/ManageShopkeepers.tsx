import React, { useState } from 'react';
import { CheckCircle2, Eye, Mail, MapPin, PauseCircle, Phone, Store, Trash2, XCircle } from 'lucide-react';
import { villageMartApi, type ShopkeeperDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import {
  ConfirmDialog, FilterTabs, LoadError, PageHeader, SearchInput, shortDate,
  StatusPill, useDebounced, useLoad,
} from '@/Shared/Components/Panel';

const detailValue = (value: string | number | null | undefined) =>
  value === null || value === undefined || value === '' ? '—' : value;

const DetailSection: React.FC<{ title: string; items: Array<[string, React.ReactNode]> }> = ({
  title,
  items,
}) => (
  <section className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
    <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-lime-800">{title}</h3>
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
      {items.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</dt>
          <dd className="mt-0.5 break-words text-sm font-semibold text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export const ManageShopkeepers: React.FC = () => {
  const { showToast } = useNotifications();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [removing, setRemoving] = useState<ShopkeeperDto | null>(null);
  const [viewing, setViewing] = useState<ShopkeeperDto | null>(null);
  const [commissionDraft, setCommissionDraft] = useState('');
  const [updating, setUpdating] = useState(false);
  const term = useDebounced(search);

  const shops = useLoad(
    async () =>
      (await villageMartApi.getShopkeepers({
        approvalStatus: status || undefined,
        searchTerm: term || undefined,
        pageNumber: 1,
        pageSize: 50,
      }))?.data ?? [],
    [] as ShopkeeperDto[],
    [status, term],
  );

  const setApproval = async (id: string, approvalStatus: string, commissionPercent?: number) => {
    setUpdating(true);
    try {
      await villageMartApi.approveShopkeeper({ id, approvalStatus, commissionPercent });
      showToast({
        title: 'Shop updated',
        body: commissionPercent === undefined
          ? `Status set to ${approvalStatus}.`
          : `Commission updated to ${commissionPercent}%.`,
        variant: 'success',
      });
      setViewing((current) =>
        current?.id === id
          ? { ...current, approvalStatus, ...(commissionPercent === undefined ? {} : { commissionPercent }) }
          : current,
      );
      await shops.reload();
      return true;
    } catch (err) {
      showToast({ title: 'Action failed', body: getErrorMessage(err), variant: 'error' });
      return false;
    } finally {
      setUpdating(false);
    }
  };

  const updateCommission = async (shop: ShopkeeperDto) => {
    const rate = Number(commissionDraft);
    if (!commissionDraft.trim() || !Number.isFinite(rate) || rate < 0 || rate > 50) {
      showToast({ title: 'Invalid commission', body: 'Enter a number between 0 and 50.', variant: 'warning' });
      return;
    }
    await setApproval(shop.id, shop.approvalStatus || 'Approved', rate);
  };

  const remove = async () => {
    if (!removing) return;
    try {
      await villageMartApi.deleteShopkeeper(removing.id);
      showToast({ title: 'Shop removed', body: removing.shopName, variant: 'info' });
      await shops.reload();
    } catch (err) {
      showToast({ title: 'Delete failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const columns: Column<ShopkeeperDto>[] = [
    {
      header: 'Shop / Owner',
      cell: (shop) => (
        <div className="flex min-w-[190px] items-center gap-3 max-md:justify-end">
          {shop.logoUrl ? (
            <img src={shop.logoUrl} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime-100 text-xs font-black text-lime-800">
              {shop.shopName.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-extrabold text-slate-900">{shop.shopName}</p>
            <p className="truncate text-xs text-slate-500">{shop.companyName}</p>
            <p className="truncate text-[11px] text-slate-400">{shop.ownerName}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Contact',
      cell: (shop) => (
        <div className="min-w-[160px] space-y-1 text-xs text-slate-600">
          <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 shrink-0 text-lime-700" />{detailValue(shop.phone)}</p>
          <p className="flex items-center gap-1.5 break-all"><Mail className="h-3.5 w-3.5 shrink-0 text-lime-700" />{detailValue(shop.email)}</p>
        </div>
      ),
    },
    {
      header: 'Location & KYC',
      cell: (shop) => (
        <div className="min-w-[175px] space-y-1 text-xs text-slate-600">
          <p className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime-700" />
            <span>{[shop.cityName, shop.stateName, shop.pincode].filter(Boolean).join(', ') || detailValue(shop.address)}</span>
          </p>
          <p className="text-[11px] text-slate-500">GST: {detailValue(shop.gstNumber)}</p>
          <p className="text-[11px] text-slate-500">PAN: {detailValue(shop.panNumber)} · FSSAI: {detailValue(shop.fssaiLicense)}</p>
        </div>
      ),
    },
    {
      header: 'Performance',
      cell: (shop) => (
        <div className="min-w-[115px] space-y-1 text-xs">
          <p className="font-bold text-slate-800">{shop.totalProducts} products · {shop.totalOrders} orders</p>
          <p className="text-slate-500">{shop.commissionPercent ?? 10}% commission · {Number(shop.rating ?? 0).toFixed(1)} rating</p>
          <p className="text-slate-500">{shop.deliveryEtaMinutes} min delivery</p>
        </div>
      ),
    },
    { header: 'Status', cell: (shop) => <StatusPill status={shop.approvalStatus} /> },
    {
      header: 'Actions',
      align: 'right',
      cell: (shop) => (
        <div className="flex min-w-[190px] flex-wrap justify-end gap-1.5">
          <Button
            size="xs"
            variant="outline"
            leftIcon={<Eye className="h-3.5 w-3.5" />}
            onClick={() => {
              setCommissionDraft(String(shop.commissionPercent ?? 10));
              setViewing(shop);
            }}
          >
            View
          </Button>
          <Button size="xs" variant="ghost" aria-label={`Delete ${shop.shopName}`} onClick={() => setRemoving(shop)}>
            <Trash2 className="h-4 w-4 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-4">
      <PageHeader
        icon={<Store className="w-5 h-5" />}
        title="Shopkeepers & Vendors"
        subtitle="Review registrations, licences and approve stores."
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search shop, company, PIN" />}
      />
      <FilterTabs value={status} onChange={setStatus} options={['Pending', 'Approved', 'Rejected', 'Suspended']} />
      <LoadError message={shops.error} onRetry={() => void shops.reload()} />

      <DataTable columns={columns} rows={shops.data} rowKey={(shop) => shop.id} loading={shops.loading} emptyText="No shopkeepers found. Try another status or search." />

      <Modal
        isOpen={viewing !== null}
        onClose={() => setViewing(null)}
        title={viewing?.shopName}
        subtitle={viewing ? `${viewing.companyName} · ${viewing.ownerName}` : undefined}
        size="xl"
        footer={
          viewing ? (
            <div className="flex w-full flex-wrap justify-end gap-2">
              {viewing.approvalStatus !== 'Approved' && (
                <Button
                  size="sm"
                  isLoading={updating}
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => void setApproval(viewing.id, 'Approved')}
                >
                  Approve
                </Button>
              )}
              {viewing.approvalStatus === 'Pending' && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={updating}
                  leftIcon={<XCircle className="h-4 w-4" />}
                  onClick={() => void setApproval(viewing.id, 'Rejected')}
                >
                  Reject
                </Button>
              )}
              {viewing.approvalStatus === 'Approved' && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={updating}
                  leftIcon={<PauseCircle className="h-4 w-4" />}
                  onClick={() => void setApproval(viewing.id, 'Suspended')}
                >
                  Suspend
                </Button>
              )}
              <Button size="sm" variant="outline" disabled={updating} onClick={() => setViewing(null)}>
                Close
              </Button>
            </div>
          ) : undefined
        }
      >
        {viewing && (
          <div className="space-y-4">
            {(viewing.bannerUrl || viewing.logoUrl) && (
              <div className="relative h-36 overflow-hidden rounded-2xl bg-lime-50">
                {viewing.bannerUrl && <img src={viewing.bannerUrl} alt="" className="h-full w-full object-cover" />}
                {viewing.logoUrl && (
                  <img
                    src={viewing.logoUrl}
                    alt=""
                    className={`absolute bottom-3 left-3 h-16 w-16 rounded-2xl border-2 border-white bg-white object-cover shadow ${viewing.bannerUrl ? '' : 'static'}`}
                  />
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lime-100 bg-lime-50/70 p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-lime-800">Shop profile</p>
                <p className="mt-1 text-sm font-extrabold text-slate-900">{viewing.shopName}</p>
              </div>
              <StatusPill status={viewing.approvalStatus} />
            </div>
            <DetailSection
              title="Business & account"
              items={[
                ['Company name', detailValue(viewing.companyName)],
                ['Shop name', detailValue(viewing.shopName)],
                ['Shop URL slug', detailValue(viewing.slug)],
                ['Owner', detailValue(viewing.ownerName)],
                ['Account ID', viewing.userId],
                ['Shop ID', viewing.numericId],
              ]}
            />
            <DetailSection
              title="Contact & address"
              items={[
                ['Email', detailValue(viewing.email)],
                ['Phone', detailValue(viewing.phone)],
                ['Street address', detailValue(viewing.address)],
                ['City', detailValue(viewing.cityName)],
                ['State', detailValue(viewing.stateName)],
                ['Country', detailValue(viewing.countryName)],
                ['PIN code', detailValue(viewing.pincode)],
              ]}
            />
            <DetailSection
              title="Registration & compliance"
              items={[
                ['GST number', detailValue(viewing.gstNumber)],
                ['PAN number', detailValue(viewing.panNumber)],
                ['FSSAI license', detailValue(viewing.fssaiLicense)],
                ['Registered on', shortDate(viewing.createdAt)],
                ['Approved on', shortDate(viewing.approvedAt)],
                ['Rejection reason', detailValue(viewing.rejectionReason)],
              ]}
            />
            <DetailSection
              title="Payout & store performance"
              items={[
                ['Bank account name', detailValue(viewing.bankAccountName)],
                ['Bank account number', viewing.bankAccountNumber ? `**** ${viewing.bankAccountNumber.slice(-4)}` : '—'],
                ['IFSC code', detailValue(viewing.ifscCode)],
                ['Commission rate', `${viewing.commissionPercent ?? 10}%`],
                ['Rating', `${Number(viewing.rating ?? 0).toFixed(1)} / 5`],
                ['Delivery ETA', `${viewing.deliveryEtaMinutes} minutes`],
                ['Products', viewing.totalProducts],
                ['Orders', viewing.totalOrders],
              ]}
            />
            <section className="flex flex-col gap-3 rounded-2xl border border-lime-100 bg-lime-50/60 p-4 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor="shop-commission" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Commission rate (0–50%)
                </label>
                <input
                  id="shop-commission"
                  type="number"
                  min="0"
                  max="50"
                  step="0.1"
                  value={commissionDraft}
                  disabled={updating}
                  onChange={(event) => setCommissionDraft(event.target.value)}
                  className="eco-panel__control w-full px-3"
                />
              </div>
              <Button
                size="sm"
                isLoading={updating}
                onClick={() => void updateCommission(viewing)}
              >
                Save commission
              </Button>
            </section>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title="Delete shopkeeper?"
        message={`${removing?.shopName ?? ''} will be deactivated.`}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
    </div>
  );
};

export default ManageShopkeepers;
