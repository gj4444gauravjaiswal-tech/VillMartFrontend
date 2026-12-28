import React, { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { villageMartApi, type ApiProductDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { ConfirmDialog, LoadError, PageHeader, SearchInput, useDebounced, useLoad } from '@/Shared/Components/Panel';
import { ProductTable } from '@/Features/Common/ProductTable';

export const ManageProducts: React.FC = () => {
  const { showToast } = useNotifications();
  const [search, setSearch] = useState('');
  const [removing, setRemoving] = useState<ApiProductDto | null>(null);
  const term = useDebounced(search);

  const products = useLoad(
    async () => (await villageMartApi.getProducts({ searchTerm: term || undefined, pageSize: 100 }))?.data ?? [],
    [] as ApiProductDto[],
    [term],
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

  return (
    <>
      <PageHeader
        icon={<ShoppingBag className="w-5 h-5" />}
        title="All Products"
        subtitle="Every product listed by registered shopkeepers."
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search products" />}
      />
      <LoadError message={products.error} onRetry={() => void products.reload()} />
      <ProductTable rows={products.data} loading={products.loading} showShop onDelete={setRemoving} />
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
