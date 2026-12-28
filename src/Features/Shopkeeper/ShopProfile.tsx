import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { villageMartApi, type ShopkeeperDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { FormInput, FormTextarea } from '@/Shared/Components/Forms';
import { Card, CardSkeletons, ImagePicker, LoadError, PageHeader, StatusPill, useLoad } from '@/Shared/Components/Panel';

// Keys are the form field names sent to /api/Shopkeeper/Save-Shopkeeper.
const SECTIONS = [
  {
    title: 'Business details',
    fields: [
      ['ShopName', 'Shop name', true],
      ['CompanyName', 'Company name', true],
      ['OwnerName', 'Owner name', true],
      ['Email', 'Email', true],
      ['Phone', 'Phone', true],
      ['Pincode', 'PIN code', true],
    ],
  },
  {
    title: 'KYC & licences',
    fields: [
      ['GstNumber', 'GST number', false],
      ['PanNumber', 'PAN number', false],
      ['FssaiLicense', 'FSSAI licence', false],
    ],
  },
  {
    title: 'Bank details for payouts',
    fields: [
      ['BankAccountName', 'Account holder', false],
      ['BankAccountNumber', 'Account number', false],
      ['IfscCode', 'IFSC code', false],
    ],
  },
] as const;

const PATTERNS: Record<string, [RegExp, string]> = {
  Email: [/^\S+@\S+\.\S+$/, 'Enter a valid email.'],
  Phone: [/^\+?[\d\s-]{10,15}$/, 'Enter a valid phone number.'],
  Pincode: [/^\d{6}$/, 'PIN code must be 6 digits.'],
  GstNumber: [/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/, 'Enter a valid 15-character GSTIN.'],
  PanNumber: [/^[A-Z]{5}\d{4}[A-Z]$/, 'PAN looks like ABCDE1234F.'],
  IfscCode: [/^[A-Z]{4}0[A-Z\d]{6}$/, 'IFSC looks like SBIN0001234.'],
};
const UPPERCASE = ['GstNumber', 'PanNumber', 'IfscCode'];

const ProfileForm: React.FC<{ shop: ShopkeeperDto | null; onSaved: () => Promise<void> }> = ({ shop, onSaved }) => {
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const [values, setValues] = useState<Record<string, string>>(() => ({
    ShopName: shop?.shopName ?? '',
    CompanyName: shop?.companyName ?? '',
    OwnerName: shop?.ownerName ?? user?.fullName ?? '',
    Email: shop?.email ?? user?.email ?? '',
    Phone: shop?.phone ?? user?.phoneNumber ?? '',
    Pincode: shop?.pincode ?? '',
    Address: shop?.address ?? '',
    GstNumber: shop?.gstNumber ?? '',
    PanNumber: shop?.panNumber ?? '',
    FssaiLicense: shop?.fssaiLicense ?? '',
    BankAccountName: shop?.bankAccountName ?? '',
    BankAccountNumber: shop?.bankAccountNumber ?? '',
    IfscCode: shop?.ifscCode ?? '',
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [logo, setLogo] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (key: string, value: string) =>
    setValues((v) => ({ ...v, [key]: UPPERCASE.includes(key) ? value.toUpperCase() : value }));

  const validate = () => {
    const next: Record<string, string> = {};
    SECTIONS.forEach((s) =>
      s.fields.forEach(([key, label, required]) => {
        const value = values[key].trim();
        if (required && !value) next[key] = `${label} is required.`;
        else if (value && PATTERNS[key] && !PATTERNS[key][0].test(value)) next[key] = PATTERNS[key][1];
      }),
    );
    if (!values.Address.trim()) next.Address = 'Address is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast({ title: 'Check the form', body: 'Some fields need attention.', variant: 'warning' });
      return;
    }
    const fd = new FormData();
    if (shop?.id) fd.append('Id', shop.id);
    Object.entries(values).forEach(([k, v]) => fd.append(k, v.trim()));
    if (logo) fd.append('logo', logo);
    if (banner) fd.append('banner', banner);
    setSaving(true);
    try {
      await villageMartApi.saveShopkeeper(fd);
      showToast({ title: 'Saved', body: 'Shop details updated.', variant: 'success' });
      await onSaved();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void save(e)} noValidate className="flex flex-col gap-4">
      {SECTIONS.map((section) => (
        <Card key={section.title} title={section.title}>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {section.fields.map(([key, label, required]) => (
              <FormInput
                key={key}
                name={key}
                label={label}
                requiredMark={required}
                value={values[key]}
                error={errors[key]}
                onChange={(e) => set(key, e.target.value)}
              />
            ))}
          </div>
          {section.title === 'Business details' && (
            <FormTextarea name="Address" label="Shop address" requiredMark rows={3} value={values.Address} error={errors.Address} onChange={(e) => set('Address', e.target.value)} />
          )}
        </Card>
      ))}
      <Card title="Branding">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ImagePicker label="Shop logo" file={logo} currentUrl={shop?.logoUrl} onChange={setLogo} />
          <ImagePicker label="Shop banner" file={banner} currentUrl={shop?.bannerUrl} onChange={setBanner} />
        </div>
      </Card>
      <div className="flex justify-end">
        <Button type="submit" isLoading={saving}>Save shop details</Button>
      </div>
    </form>
  );
};

const ShopProfile: React.FC = () => {
  const { user } = useAuth();
  // A new seller has no shop yet, so an empty form is only offered when the account has no shop id.
  const shop = useLoad(async () => (await villageMartApi.getMyShop()) ?? null, null as ShopkeeperDto | null);
  const canEdit = shop.data !== null || !user?.shopkeeperId;

  return (
    <>
      <PageHeader
        icon={<Building2 className="w-5 h-5" />}
        title="Company & Shop Info"
        subtitle="These details are reviewed by the admin before approval."
        actions={shop.data && <StatusPill status={shop.data.approvalStatus} />}
      />
      <LoadError message={shop.error} onRetry={() => void shop.reload()} />
      {shop.loading ? (
        <CardSkeletons />
      ) : canEdit ? (
        <ProfileForm key={shop.data?.id ?? 'new'} shop={shop.data} onSaved={shop.reload} />
      ) : null}
    </>
  );
};

export default ShopProfile;
