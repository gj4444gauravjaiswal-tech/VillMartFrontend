import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, PauseCircle, Phone, Store, Trash2, XCircle } from 'lucide-react';
import { villageMartApi, type ShopkeeperDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import {
  CardSkeletons, ConfirmDialog, Empty, FilterTabs, LoadError, PageHeader, SearchInput,
  StatusPill, useDebounced, useLoad,
} from '@/Shared/Components/Panel';

export const ManageShopkeepers: React.FC = () => {
  const { showToast } = useNotifications();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [removing, setRemoving] = useState<ShopkeeperDto | null>(null);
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
    try {
      await villageMartApi.approveShopkeeper({ id, approvalStatus, commissionPercent });
      showToast({ title: 'Shop updated', body: `Status set to ${approvalStatus}.`, variant: 'success' });
      await shops.reload();
    } catch (err) {
      showToast({ title: 'Action failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const updateCommission = async (shop: ShopkeeperDto) => {
    const raw = window.prompt(
      `Set Admin commission (%) for ${shop.shopName} (0 to 50):`,
      String(shop.commissionPercent ?? 10),
    );
    if (raw === null) return;
    const rate = Number(raw);
    if (Number.isNaN(rate) || rate < 0 || rate > 50) {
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

  return (
    <>
      <PageHeader
        icon={<Store className="w-5 h-5" />}
        title="Shopkeepers & Vendors"
        subtitle="Review registrations, licences and approve stores."
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search shop, company, PIN" />}
      />
      <FilterTabs value={status} onChange={setStatus} options={['Pending', 'Approved', 'Rejected', 'Suspended']} />
      <LoadError message={shops.error} onRetry={() => void shops.reload()} />

      {shops.loading ? (
        <CardSkeletons />
      ) : shops.data.length === 0 ? (
        <div className="eco-panel__card">
          <Empty title="No shopkeepers found" hint="Try another status or search." />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {shops.data.map((shop) => (
            <article key={shop.id} className="eco-panel__card p-5 flex flex-col gap-4">
              <div className="flex items-start gap-3">
                {shop.logoUrl ? (
                  <img src={shop.logoUrl} alt="" className="w-12 h-12 rounded-2xl object-cover shrink-0" />
                ) : (
                  <span className="w-12 h-12 rounded-2xl bg-lime-100 text-lime-800 font-black flex items-center justify-center shrink-0">
                    {shop.shopName.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="font-extrabold text-slate-900 truncate">{shop.shopName}</h2>
                  <p className="text-xs text-slate-500 truncate">
                    {shop.companyName} • {shop.ownerName}
                  </p>
                </div>
                <StatusPill status={shop.approvalStatus} />
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-lime-600" /> {shop.phone}</p>
                <p className="flex items-center gap-2 break-all"><Mail className="w-3.5 h-3.5 text-lime-600 shrink-0" /> {shop.email}</p>
                <p className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 text-lime-600 shrink-0 mt-0.5" /> {shop.address} - {shop.pincode}</p>
              </div>

              <dl className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                {[
                  ['GST', shop.gstNumber || '—'],
                  ['FSSAI', shop.fssaiLicense || '—'],
                  ['Commission', `${shop.commissionPercent ?? 10}%`],
                  ['Products', shop.totalProducts],
                  ['Orders', shop.totalOrders],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 p-2 min-w-0">
                    <dt className="text-[10px] font-bold uppercase text-slate-400">{k}</dt>
                    <dd className="text-xs font-extrabold text-slate-800 truncate" title={String(v)}>{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-auto flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                {shop.approvalStatus !== 'Approved' && (
                  <Button size="xs" leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />} onClick={() => void setApproval(shop.id, 'Approved')}>
                    Approve
                  </Button>
                )}
                {shop.approvalStatus === 'Pending' && (
                  <Button size="xs" variant="outline" leftIcon={<XCircle className="w-3.5 h-3.5" />} onClick={() => void setApproval(shop.id, 'Rejected')}>
                    Reject
                  </Button>
                )}
                {shop.approvalStatus === 'Approved' && (
                  <Button size="xs" variant="outline" leftIcon={<PauseCircle className="w-3.5 h-3.5" />} onClick={() => void setApproval(shop.id, 'Suspended')}>
                    Suspend
                  </Button>
                )}
                <Button size="xs" variant="outline" onClick={() => void updateCommission(shop)}>
                  Set Commission
                </Button>
                <Button size="xs" variant="ghost" className="ml-auto" leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-600" />} onClick={() => setRemoving(shop)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={removing !== null}
        title="Delete shopkeeper?"
        message={`${removing?.shopName ?? ''} will be deactivated.`}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
    </>
  );
};

export default ManageShopkeepers;
