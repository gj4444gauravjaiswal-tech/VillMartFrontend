import React, { useState } from 'react';
import { Plus, ShoppingBag } from 'lucide-react';
import { villageMartApi, type ApiProductDto, type CategoryDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { FormInput, FormSelect } from '@/Shared/Components/Forms';
import { ConfirmDialog, LoadError, PageHeader, SearchInput, useDebounced, useLoad } from '@/Shared/Components/Panel';
import { ProductTable } from '@/Features/Common/ProductTable';

export const ManageProducts: React.FC = () => {
  const { showToast } = useNotifications();
  const [search, setSearch] = useState('');
  const [removing, setRemoving] = useState<ApiProductDto | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [oldPrice, setOldPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [unit, setUnit] = useState('1 kg');
  const [catId, setCatId] = useState('');
  const [desc, setDesc] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const term = useDebounced(search);

  const products = useLoad(
    async () => (await villageMartApi.getProducts({ searchTerm: term || undefined, pageSize: 100 }))?.data ?? [],
    [] as ApiProductDto[],
    [term],
  );
  const categories = useLoad(
    async () => (await villageMartApi.getCategories()) ?? [],
    [] as CategoryDto[],
  );

  const remove = async () => {
    if (!removing) return;
    try {
      await villageMartApi.deleteProduct(removing.id);
      showToast({ title: 'Product removed', body: removing.productTitle, variant: 'success' });
      await products.reload();
    } catch (err) {
      showToast({ title: 'Delete failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const resetForm = () => {
    setProductName('');
    setPrice('');
    setOldPrice('');
    setStock('10');
    setUnit('1 kg');
    setCatId('');
    setDesc('');
    setImage(null);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || !price) {
      showToast({ title: 'Validation', body: 'Product name and price are required.', variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('ProductTitle', productName.trim());
      fd.append('ProductName', productName.trim());
      fd.append('Price', price);
      if (oldPrice) fd.append('OldPrice', oldPrice);
      fd.append('StockQuantity', stock || '0');
      fd.append('Unit', unit || '1 unit');
      if (catId) fd.append('CategoryId', catId);
      if (desc) fd.append('ProductDesc', desc);
      if (image) fd.append('photo', image);
      await villageMartApi.saveProduct(fd);
      showToast({ title: 'Product added', body: productName.trim(), variant: 'success' });
      setShowAdd(false);
      resetForm();
      await products.reload();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        icon={<ShoppingBag className="w-5 h-5" />}
        title="All Products"
        subtitle="Every product listed by registered shopkeepers or Admin."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search products" />
            <Button onClick={() => { resetForm(); setShowAdd(true); }}>
              <Plus className="w-4 h-4 mr-1" /> Add Product
            </Button>
          </div>
        }
      />
      <LoadError message={products.error} onRetry={() => void products.reload()} />
      <ProductTable rows={products.data} loading={products.loading} showShop onDelete={setRemoving} />

      <Modal isOpen={showAdd} title="Add New Product" onClose={() => setShowAdd(false)}>
        <form onSubmit={saveProduct} className="space-y-4">
          <FormInput label="Product Name *" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. Fresh Amul Milk 1L" required />
          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Selling Price (₹) *" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
            <FormInput label="MRP / Old Price (₹)" type="number" step="0.01" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormInput label="Stock Quantity" type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
            <FormInput label="Unit / Pack" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="1 kg / 500 ml" />
          </div>
          <FormSelect
            label="Category"
            value={catId}
            onChange={(e) => setCatId(e.target.value)}
            options={[
              { value: '', label: 'Select category' },
              ...categories.data.map((c) => ({ value: String(c.id), label: c.categoryName })),
            ]}
          />
          <FormInput label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Short product description" />
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Product Image</label>
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] ?? null)} className="text-xs" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title="Delete product?"
        message={`${removing?.productTitle ?? ''} will be removed from the store.`}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
    </>
  );
};

export default ManageProducts;
