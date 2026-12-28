import React from 'react';
import { Package, Pencil, Trash2 } from 'lucide-react';
import type { ApiProductDto } from '@/Core/Services/villagemart.service';
import { Button } from '@/Shared/Components/Button';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import { StatusPill, money } from '@/Shared/Components/Panel';

export const ProductTable: React.FC<{
  rows: ApiProductDto[];
  loading: boolean;
  showShop?: boolean;
  onEdit?: (p: ApiProductDto) => void;
  onDelete: (p: ApiProductDto) => void;
}> = ({ rows, loading, showShop, onEdit, onDelete }) => {
  const columns: Column<ApiProductDto>[] = [
    {
      header: 'Product',
      cell: (p) => (
        <div className="flex items-center gap-3 max-md:justify-end">
          {p.productImage ? (
            <img src={p.productImage} alt="" className="w-11 h-11 rounded-xl object-cover shrink-0" />
          ) : (
            <span className="w-11 h-11 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </span>
          )}
          <div>
            <p className="font-bold text-slate-900">{p.productTitle}</p>
            <p className="text-[11px] text-slate-500">{[p.brand, p.unit].filter(Boolean).join(' • ')}</p>
          </div>
        </div>
      ),
    },
    ...(showShop ? [{ header: 'Shop', cell: (p: ApiProductDto) => p.shopName || 'VillageMart' }] : []),
    { header: 'Category', cell: (p) => [p.categoryName, p.catSectionTitle].filter(Boolean).join(' / ') || '—' },
    {
      header: 'Price',
      cell: (p) => (
        <>
          <span className="font-extrabold">{money(p.price)}</span>
          {p.oldPrice && p.oldPrice > p.price ? <s className="ml-1.5 text-xs text-slate-400">{money(p.oldPrice)}</s> : null}
        </>
      ),
    },
    {
      header: 'Stock',
      cell: (p) => (
        <StatusPill
          status={p.stockQuantity === 0 ? 'Rejected' : p.stockQuantity <= 5 ? 'Pending' : 'Approved'}
          label={p.stockQuantity === 0 ? 'Out of stock' : `${p.stockQuantity} left`}
        />
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (p) => (
        <div className="flex justify-end gap-1.5">
          {onEdit && (
            <Button size="xs" variant="outline" aria-label={`Edit ${p.productTitle}`} onClick={() => onEdit(p)}>
              <Pencil className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button size="xs" variant="ghost" aria-label={`Delete ${p.productTitle}`} onClick={() => onDelete(p)}>
            <Trash2 className="w-4 h-4 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return <DataTable columns={columns} rows={rows} rowKey={(p) => p.id} loading={loading} emptyText="No products found." />;
};
