import React, { useState } from 'react';
import { Mail, Phone, Users } from 'lucide-react';
import { villageMartApi, type ShopkeeperCustomerDto } from '@/Core/Services/villagemart.service';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import { LoadError, PageHeader, SearchInput, money, shortDate, useDebounced, useLoad } from '@/Shared/Components/Panel';

const Customers: React.FC = () => {
  const [search, setSearch] = useState('');
  const term = useDebounced(search);
  const customers = useLoad(
    async () => (await villageMartApi.getShopkeeperCustomers({ searchTerm: term || undefined, pageSize: 100 }))?.data ?? [],
    [] as ShopkeeperCustomerDto[],
    [term],
  );

  const columns: Column<ShopkeeperCustomerDto>[] = [
    {
      header: 'Customer',
      cell: (c) => (
        <div className="flex items-center gap-3 max-md:justify-end">
          <span className="w-10 h-10 rounded-xl bg-lime-100 text-lime-800 font-black text-xs flex items-center justify-center shrink-0">
            {c.fullName.slice(0, 2).toUpperCase()}
          </span>
          <span className="font-bold text-slate-900">{c.fullName}</span>
        </div>
      ),
    },
    {
      header: 'Contact',
      cell: (c) => (
        <div className="text-xs space-y-1">
          <a href={`mailto:${c.email}`} className="flex items-center gap-1.5 max-md:justify-end hover:text-lime-700">
            <Mail className="w-3.5 h-3.5" /> {c.email}
          </a>
          {c.phoneNumber && (
            <a href={`tel:${c.phoneNumber}`} className="flex items-center gap-1.5 max-md:justify-end hover:text-lime-700">
              <Phone className="w-3.5 h-3.5" /> {c.phoneNumber}
            </a>
          )}
        </div>
      ),
    },
    { header: 'Orders', cell: (c) => <span className="font-bold">{c.orderCount}</span> },
    { header: 'Total spent', cell: (c) => <span className="font-extrabold">{money(c.totalSpent)}</span> },
    { header: 'Last order', align: 'right', cell: (c) => shortDate(c.lastOrderAt) },
  ];

  return (
    <>
      <PageHeader
        icon={<Users className="w-5 h-5" />}
        title="Customers"
        subtitle="People who have ordered from your shop."
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search customers" />}
      />
      <LoadError message={customers.error} onRetry={() => void customers.reload()} />
      <DataTable columns={columns} rows={customers.data} rowKey={(c) => c.userId} loading={customers.loading} emptyText="No customers yet." />
    </>
  );
};

export default Customers;
