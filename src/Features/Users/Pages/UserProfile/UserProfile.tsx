import React, { useEffect, useState } from 'react';
import { MapPin, Pencil, Plus, Trash2, User } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useStore, type SavedAddress } from '@/Core/Context/StoreContext';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { authService } from '@/Core/Services/auth.service';
import { villageMartApi } from '@/Core/Services/villagemart.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { FormInput, FormSelect, useForm } from '@/Shared/Components/Forms';
import { FORM_SCHEMAS } from '@/Shared/Validation/formValidation';
import { Card, ConfirmDialog, Empty, PageHeader } from '@/Shared/Components/Panel';
import './UserProfile.scss';

const isServerAddressId = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

const AddressForm: React.FC<{ address: SavedAddress | null; onDone: () => void }> = ({ address, onDone }) => {
  const { user } = useAuth();
  const { addAddress, updateAddress, selectedHub } = useStore();
  const { showToast, verifiedPhone } = useNotifications();
  const [savingAddress, setSavingAddress] = useState(false);
  const form = useForm({
    initialValues: {
      label: address?.label ?? 'Home',
      recipientName: address?.recipientName ?? user?.fullName ?? '',
      phone: address?.phone ?? verifiedPhone ?? '',
      street: address?.street ?? '',
      landmark: address?.landmark ?? '',
      city: address?.city ?? selectedHub.city,
      pincode: address?.pincode ?? selectedHub.pincode,
    },
    schema: FORM_SCHEMAS.address,
  });

  const field = (name: keyof typeof form.values) => ({
    name,
    value: form.values[name],
    onChange: form.handleChange,
    onBlur: form.handleBlur,
    error: form.errors[name],
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.validateAll()) return;
    const values = Object.fromEntries(
      Object.entries(form.values).map(([k, v]) => [k, v.trim()]),
    ) as typeof form.values;
    setSavingAddress(true);
    try {
      const response = await villageMartApi.saveAddress({
        ...(address && isServerAddressId(address.id) ? { id: address.id } : {}),
        label: values.label,
        recipientName: values.recipientName,
        phone: values.phone,
        street: values.street,
        landmark: values.landmark,
        city: values.city,
        pincode: values.pincode,
      });
      if (!response.success) {
        throw new Error(response.message || 'The address could not be saved.');
      }
      if (address) updateAddress(address.id, values);
      else addAddress(values);
      showToast({ title: address ? 'Address updated' : 'Address added', body: values.street, variant: 'success' });
      onDone();
    } catch (error) {
      showToast({ title: 'Address could not be saved', body: getErrorMessage(error), variant: 'error' });
    } finally {
      setSavingAddress(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormSelect
          name="label"
          label="Label"
          requiredMark
          value={form.values.label}
          onChange={(value) => form.setFieldValue('label', value)}
          onBlur={() => form.handleFieldBlur('label')}
          error={form.errors.label}
          options={['Home', 'Work', 'Other'].map((v) => ({ label: v, value: v }))}
        />
        <FormInput {...field('recipientName')} label="Recipient name" requiredMark />
        <FormInput {...field('phone')} type="tel" label="Phone" requiredMark placeholder="+91 9876543210" />
        <FormInput {...field('pincode')} label="PIN code" requiredMark />
      </div>
      <FormInput {...field('street')} label="Street address" requiredMark placeholder="House no, street, locality" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormInput {...field('landmark')} label="Landmark" />
        <FormInput {...field('city')} label="City" requiredMark />
      </div>
      <Button type="submit" fullWidth isLoading={savingAddress} loadingText="Saving...">Save address</Button>
    </form>
  );
};

const UserProfile: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { addresses, removeAddress } = useStore();
  const { showToast, verifiedPhone } = useNotifications();
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<SavedAddress | 'new' | null>(null);
  const [removing, setRemoving] = useState<SavedAddress | null>(null);
  const [apiAddresses, setApiAddresses] = useState<SavedAddress[]>([]);
  const [apiAddressesLoaded, setApiAddressesLoaded] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    villageMartApi
      .getAddresses()
      .then((res) => {
        if (!active || !res?.data) return;
        setApiAddresses(
          res.data.map((a) => ({
            id: a.id,
            label: a.label,
            recipientName: a.recipientName,
            phone: a.phone,
            street: a.street,
            landmark: a.landmark || undefined,
            city: a.city,
            pincode: a.pincode,
          })),
        );
        setApiAddressesLoaded(true);
      })
      .catch((error: unknown) => {
        if (active) {
          showToast({
            title: 'Saved addresses could not be loaded',
            body: getErrorMessage(error),
            variant: 'error',
          });
        }
      });
    return () => {
      active = false;
    };
  }, [editing, isAuthenticated, showToast]);

  const profile = useForm({
    initialValues: {
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phoneNumber || verifiedPhone || '',
    },
    schema: FORM_SCHEMAS.profile,
  });

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.validateAll()) return;
    setSaving(true);
    try {
      await authService.updateProfile(profile.values.fullName.trim(), profile.values.phone.trim() || undefined);
      showToast({ title: 'Profile saved', body: 'Refresh the page to see it everywhere.', variant: 'success' });
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const displayAddresses = isAuthenticated && apiAddressesLoaded ? apiAddresses : addresses;

  const handleRemoveAddress = async () => {
    if (!removing) return;
    try {
      if (isServerAddressId(removing.id)) {
        const response = await villageMartApi.deleteAddress(removing.id);
        if (!response.success) {
          throw new Error(response.message || 'The address could not be deleted.');
        }
      }
      removeAddress(removing.id);
      setApiAddresses((prev) => prev.filter((address) => address.id !== removing.id));
      showToast({ title: 'Address deleted', body: removing.street, variant: 'success' });
      setRemoving(null);
    } catch (error) {
      showToast({ title: 'Address could not be deleted', body: getErrorMessage(error), variant: 'error' });
    }
  };

  const name = user?.fullName || 'Member';

  return (
    <>
      <PageHeader icon={<User className="w-5 h-5" />} title="Profile & Addresses" subtitle="Your details and delivery locations." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <Card>
          <div className="flex flex-col items-center text-center gap-2 pb-2">
            <span className="w-20 h-20 rounded-3xl bg-gradient-to-br from-lime-600 to-lime-800 text-white text-2xl font-black flex items-center justify-center">
              {name.slice(0, 2).toUpperCase()}
            </span>
            <p className="font-extrabold text-slate-900">{name}</p>
            <p className="text-xs text-slate-500 break-all">{user?.email}</p>
          </div>
          <form onSubmit={(e) => void saveProfile(e)} noValidate className="space-y-4">
            <FormInput name="fullName" label="Full name" requiredMark value={profile.values.fullName} onChange={profile.handleChange} onBlur={profile.handleBlur} error={profile.errors.fullName} />
            <FormInput name="email" type="email" label="Email" readOnly helperText="Email cannot be changed." value={profile.values.email} />
            <FormInput name="phone" type="tel" label="Mobile number" placeholder="+91 9876543210" value={profile.values.phone} onChange={profile.handleChange} onBlur={profile.handleBlur} error={profile.errors.phone} />
            <Button type="submit" fullWidth isLoading={saving}>Save profile</Button>
          </form>
        </Card>

        <Card
          className="lg:col-span-2"
          title="Saved addresses"
          actions={
            <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setEditing('new')}>
              Add address
            </Button>
          }
        >
          {displayAddresses.length === 0 ? (
            <Empty title="No saved addresses" hint="Add one for faster checkout." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {displayAddresses.map((a) => (
                <div key={a.id} className="p-4 rounded-2xl border border-slate-200 hover:border-lime-500 transition flex flex-col gap-2">
                  <span className="self-start inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-1 rounded-lg bg-lime-100 text-lime-800">
                    <MapPin className="w-3 h-3" /> {a.label}
                  </span>
                  <p className="text-sm font-bold text-slate-900">{a.recipientName}</p>
                  <p className="text-xs text-slate-600">
                    {a.street}
                    {a.landmark ? `, ${a.landmark}` : ''}, {a.city} - {a.pincode}
                  </p>
                  <p className="text-xs text-slate-500">{a.phone}</p>
                  <div className="flex gap-2 mt-auto pt-2">
                    <Button size="xs" variant="outline" leftIcon={<Pencil className="w-3.5 h-3.5" />} onClick={() => setEditing(a)}>Edit</Button>
                    <Button size="xs" variant="ghost" leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-600" />} onClick={() => setRemoving(a)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add address' : 'Edit address'}>
        {editing !== null && <AddressForm address={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />}
      </Modal>
      <ConfirmDialog
        open={removing !== null}
        title="Delete address?"
        message={removing?.street ?? ''}
        onCancel={() => setRemoving(null)}
        onConfirm={() => void handleRemoveAddress()}
      />
    </>
  );
};

export default UserProfile;
