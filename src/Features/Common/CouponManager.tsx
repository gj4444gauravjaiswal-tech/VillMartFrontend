import React, { useState } from 'react';
import { Pencil, Plus, Tag, Trash2 } from 'lucide-react';
import { villageMartApi, type CouponDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { FormCheckbox, FormInput, FormSelect } from '@/Shared/Components/Forms';
import {
  CardSkeletons, ConfirmDialog, Empty, LoadError, PageHeader, StatusPill, money, useLoad,
} from '@/Shared/Components/Panel';

const BLANK = {
  id: '', code: '', title: '', discountType: 'Percent' as 'Percent' | 'Flat',
  discountValue: '15', minOrderAmount: '149', maxDiscountAmount: '80', isActive: true,
};

export const CouponManager: React.FC<{
  title: string;
  subtitle: string;
  /** Set for a shopkeeper so only their coupons are listed and saved. */
  shopkeeperId?: number | null;
  disabled?: boolean;
}> = ({ title, subtitle, shopkeeperId, disabled }) => {
  const { showToast } = useNotifications();
  const [form, setForm] = useState<typeof BLANK | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<CouponDto | null>(null);

  const coupons = useLoad(
    async () => {
      if (disabled) return [];
      const res = await villageMartApi.getCoupons({ shopkeeperId: shopkeeperId ?? undefined, pageSize: 50 });
      return res?.data ?? [];
    },
    [] as CouponDto[],
    [shopkeeperId, disabled],
  );

  const set = (patch: Partial<typeof BLANK>) => setForm((f) => (f ? { ...f, ...patch } : f));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const value = Number(form.discountValue);
    if (!form.code.trim() || !form.title.trim() || !(value > 0) || (form.discountType === 'Percent' && value > 100)) {
      showToast({ title: 'Check the form', body: 'Enter a code, a title and a valid discount value.', variant: 'warning' });
      return;
    }
    setSaving(true);
    try {
      await villageMartApi.saveCoupon({
        id: form.id || undefined,
        shopkeeperId: shopkeeperId ?? undefined,
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        discountType: form.discountType,
        discountValue: value,
        minOrderAmount: Number(form.minOrderAmount || 0),
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : undefined,
        isActive: form.isActive,
      });
      showToast({ title: 'Coupon saved', body: `${form.code.toUpperCase()} has been saved.`, variant: 'success' });
      setForm(null);
      await coupons.reload();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!removing) return;
    try {
      await villageMartApi.deleteCoupon(removing.id);
      await coupons.reload();
    } catch (err) {
      showToast({ title: 'Delete failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const newButton = (
    <Button size="sm" disabled={disabled} leftIcon={<Plus className="w-4 h-4" />} onClick={() => setForm({ ...BLANK })}>
      New coupon
    </Button>
  );

  return (
    <>
      <PageHeader icon={<Tag className="w-5 h-5" />} title={title} subtitle={subtitle} actions={newButton} />
      <LoadError message={coupons.error} onRetry={() => void coupons.reload()} />

      {coupons.loading ? (
        <CardSkeletons />
      ) : coupons.data.length === 0 ? (
        <div className="eco-panel__card">
          <Empty title="No coupons yet" hint="Publish an offer to bring customers back." action={newButton} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {coupons.data.map((c) => (
            <article key={c.id} className="eco-panel__card eco-panel__card--hover overflow-hidden flex flex-col">
              <div className="bg-gradient-to-br from-lime-600 to-lime-800 text-white p-5">
                <p className="text-3xl font-black">
                  {c.discountType === 'Percent' ? `${c.discountValue}%` : money(c.discountValue)} <span className="text-base">OFF</span>
                </p>
                <p className="text-xs text-lime-100 mt-1">{c.title}</p>
              </div>
              <div className="p-5 border-t-2 border-dashed border-lime-200 space-y-3 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <code className="font-black text-sm px-3 py-1 rounded-lg bg-amber-100 text-amber-900">{c.code}</code>
                  <StatusPill status={c.isActive ? 'Active' : 'Suspended'} label={c.isActive ? 'Active' : 'Paused'} />
                </div>
                <p className="text-xs text-slate-500">
                  Min order {money(c.minOrderAmount)}
                  {c.maxDiscountAmount ? ` • Up to ${money(c.maxDiscountAmount)}` : ''} • Used {c.usedCount ?? 0} times
                </p>
                <div className="flex gap-2">
                  <Button
                    size="xs"
                    variant="outline"
                    leftIcon={<Pencil className="w-3.5 h-3.5" />}
                    onClick={() =>
                      setForm({
                        id: c.id,
                        code: c.code,
                        title: c.title,
                        discountType: c.discountType,
                        discountValue: String(c.discountValue),
                        minOrderAmount: String(c.minOrderAmount),
                        maxDiscountAmount: c.maxDiscountAmount ? String(c.maxDiscountAmount) : '',
                        isActive: c.isActive,
                      })
                    }
                  >
                    Edit
                  </Button>
                  <Button size="xs" variant="ghost" leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-600" />} onClick={() => setRemoving(c)}>
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal isOpen={form !== null} onClose={() => setForm(null)} title={form?.id ? 'Edit coupon' : 'New coupon'}>
        {form && (
          <form onSubmit={(e) => void save(e)} className="space-y-4">
            <FormInput name="code" label="Coupon code" requiredMark placeholder="FESTIVE25" value={form.code} onChange={(e) => set({ code: e.target.value.toUpperCase() })} />
            <FormInput name="title" label="Offer title" requiredMark placeholder="25% off above ₹149" value={form.title} onChange={(e) => set({ title: e.target.value })} />
            <FormSelect
              name="discountType"
              label="Discount type"
              value={form.discountType}
              onChange={(e) => set({ discountType: e.target.value as 'Percent' | 'Flat' })}
              options={[
                { label: 'Percentage (%)', value: 'Percent' },
                { label: 'Flat amount (₹)', value: 'Flat' },
              ]}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <FormInput name="discountValue" label="Value" type="number" min="1" value={form.discountValue} onChange={(e) => set({ discountValue: e.target.value })} />
              <FormInput name="minOrderAmount" label="Min order" type="number" min="0" value={form.minOrderAmount} onChange={(e) => set({ minOrderAmount: e.target.value })} />
              <FormInput name="maxDiscountAmount" label="Max cap" type="number" min="0" value={form.maxDiscountAmount} onChange={(e) => set({ maxDiscountAmount: e.target.value })} />
            </div>
            <FormCheckbox variant="switch" label="Coupon is active" checked={form.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            <Button type="submit" fullWidth isLoading={saving}>
              Save coupon
            </Button>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title="Delete coupon?"
        message={`${removing?.code ?? ''} will stop working for customers.`}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
    </>
  );
};
