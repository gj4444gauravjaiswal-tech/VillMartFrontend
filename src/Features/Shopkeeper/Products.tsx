import React, { useState } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import { villageMartApi, type ApiProductDto, type CategorySectionDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { FormCheckbox, FormInput, FormSelect, FormTextarea } from '@/Shared/Components/Forms';
import { ConfirmDialog, FilterTabs, ImagePicker, LoadError, PageHeader, SearchInput, useLoad } from '@/Shared/Components/Panel';
import { ProductTable } from '@/Features/Common/ProductTable';
import { useShopId } from './useShopId';

const toForm = (p?: ApiProductDto) => ({
  id: p?.id ?? '',
  title: p?.productTitle ?? '',
  brand: p?.brand ?? '',
  unit: p?.unit ?? '',
  price: p ? String(p.price) : '',
  oldPrice: p?.oldPrice ? String(p.oldPrice) : '',
  stock: p ? String(p.stockQuantity) : '',
  sectionId: p?.categorySectionPublicId ?? '',
  desc: p?.productDesc ?? '',
  organic: p?.isOrganic ?? false,
  image: p?.productImage ?? null,
});

const Products: React.FC = () => {
  const { showToast } = useNotifications();
  const { shopId, loading: shopLoading, missing } = useShopId();
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [form, setForm] = useState<ReturnType<typeof toForm> | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<ApiProductDto | null>(null);

  const products = useLoad(
    async () => (shopId ? ((await villageMartApi.getProducts({ shopkeeperId: shopId, pageSize: 100 }))?.data ?? []) : []),
    [] as ApiProductDto[],
    [shopId],
  );
  const sections = useLoad(
    async () => (await villageMartApi.getCategorySections({ pageSize: 100 }))?.data ?? [],
    [] as CategorySectionDto[],
  );

  const rows = products.data.filter(
    (p) =>
      p.productTitle.toLowerCase().includes(search.trim().toLowerCase()) &&
      (!stockFilter || (stockFilter === 'LowStock' ? p.stockQuantity > 0 && p.stockQuantity <= 5 : p.stockQuantity === 0)),
  );

  const open = (p?: ApiProductDto) => { setPhoto(null); setForm(toForm(p)); };
  const set = (patch: Partial<ReturnType<typeof toForm>>) => setForm((f) => (f ? { ...f, ...patch } : f));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !shopId) return;
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (!form.title.trim() || !form.sectionId || !(price > 0) || form.stock === '' || !Number.isInteger(stock) || stock < 0) {
      showToast({ title: 'Check the form', body: 'Name, section, price and stock are required.', variant: 'warning' });
      return;
    }
    const fd = new FormData();
    if (form.id) fd.append('Id', form.id);
    fd.append('ShopkeeperId', String(shopId));
    fd.append('ProductTitle', form.title.trim());
    fd.append('ProductName', form.title.trim());
    fd.append('Brand', form.brand.trim());
    fd.append('Unit', form.unit.trim());
    fd.append('Price', String(price));
    if (form.oldPrice) fd.append('OldPrice', form.oldPrice);
    fd.append('StockQuantity', String(stock));
    fd.append('CategorySectionPublicId', form.sectionId);
    const section = sections.data.find((s) => s.id === form.sectionId);
    if (section) fd.append('ProductCatSec', String(section.idNumeric));
    fd.append('ProductDesc', form.desc.trim());
    fd.append('IsOrganic', String(form.organic));
    if (photo) fd.append('photo', photo);

    setSaving(true);
    try {
      await villageMartApi.saveProduct(fd);
      showToast({ title: 'Saved', body: `${form.title} has been saved.`, variant: 'success' });
      setForm(null);
      await products.reload();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!removing) return;
    try {
      await villageMartApi.deleteProduct(removing.id);
      await products.reload();
    } catch (err) {
      showToast({ title: 'Delete failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  return (
    <>
      <PageHeader
        icon={<ShoppingBag className="w-5 h-5" />}
        title="My Products"
        subtitle="Add items, update prices and keep stock accurate."
        actions={
          <>
            <SearchInput value={search} onChange={setSearch} placeholder="Search my products" />
            <Button size="sm" disabled={!shopId} leftIcon={<Plus className="w-4 h-4" />} onClick={() => open()}>
              Add product
            </Button>
          </>
        }
      />
      <FilterTabs value={stockFilter} onChange={setStockFilter} options={['LowStock', 'OutOfStock']} allLabel="All products" />
      <LoadError
        message={missing ? 'No shop is linked to this account yet. Fill in Company & Shop Info first.' : products.error}
        onRetry={() => void products.reload()}
      />
      <ProductTable rows={rows} loading={shopLoading || products.loading} onEdit={open} onDelete={setRemoving} />

      <Modal isOpen={form !== null} onClose={() => setForm(null)} title={form?.id ? 'Edit product' : 'Add product'} size="lg">
        {form && (
          <form onSubmit={(e) => void save(e)} noValidate className="space-y-4">
            <FormInput name="title" label="Product name" requiredMark value={form.title} onChange={(e) => set({ title: e.target.value })} />
            <FormSelect
              name="sectionId"
              label="Category section"
              requiredMark
              value={form.sectionId}
              onChange={(e) => set({ sectionId: e.target.value })}
              options={[
                { label: 'Select section', value: '' },
                ...sections.data.map((s) => ({ label: `${s.categoryName ?? ''} / ${s.catSectionTitle}`, value: s.id })),
              ]}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput name="brand" label="Brand" value={form.brand} onChange={(e) => set({ brand: e.target.value })} />
              <FormInput name="unit" label="Unit" placeholder="500 g" value={form.unit} onChange={(e) => set({ unit: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <FormInput name="price" label="Price (₹)" type="number" min="0" requiredMark value={form.price} onChange={(e) => set({ price: e.target.value })} />
              <FormInput name="oldPrice" label="MRP (₹)" type="number" min="0" value={form.oldPrice} onChange={(e) => set({ oldPrice: e.target.value })} />
              <FormInput name="stock" label="Stock" type="number" min="0" requiredMark value={form.stock} onChange={(e) => set({ stock: e.target.value })} />
            </div>
            <FormTextarea name="desc" label="Description" rows={3} value={form.desc} onChange={(e) => set({ desc: e.target.value })} />
            <ImagePicker label="Product image" file={photo} currentUrl={form.image} onChange={setPhoto} />
            <FormCheckbox variant="switch" label="Organic product" checked={form.organic} onChange={(e) => set({ organic: e.target.checked })} />
            <Button type="submit" fullWidth isLoading={saving}>Save product</Button>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title="Delete product?"
        message={`${removing?.productTitle ?? ''} will be removed from your store.`}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
    </>
  );
};

export default Products;
