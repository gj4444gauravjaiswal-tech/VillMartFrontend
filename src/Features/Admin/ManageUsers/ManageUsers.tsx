import React, { useState } from 'react';
import { UserCheck, UserX, Users } from 'lucide-react';
import { villageMartApi, type AdminUserDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import { FilterTabs, LoadError, PageHeader, SearchInput, StatusPill, shortDate, useDebounced, useLoad } from '@/Shared/Components/Panel';

const ROLES = ['User', 'Shopkeeper', 'DeliveryPartner', 'Admin'];

const ManageUsers: React.FC = () => {
  const { showToast } = useNotifications();
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const term = useDebounced(search);

  const users = useLoad(
    async () =>
      (await villageMartApi.getAdminUsers({
        roleName: role || undefined,
        searchTerm: term || undefined,
        pageNumber: 1,
        pageSize: 100,
      }))?.data ?? [],
    [] as AdminUserDto[],
    [role, term],
  );

  const save = async (userId: number, patch: { roleName?: string; status?: boolean }, message: string) => {
    try {
      await villageMartApi.saveAdminUser({ userId, ...patch });
      showToast({ title: 'User updated', body: message, variant: 'success' });
      await users.reload();
    } catch (err) {
      showToast({ title: 'Update failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const columns: Column<AdminUserDto>[] = [
    {
      header: 'User',
      cell: (u) => (
        <div className="flex items-center gap-3 max-md:justify-end">
          <span className="w-10 h-10 rounded-xl bg-lime-100 text-lime-800 font-black text-xs flex items-center justify-center shrink-0">
            {u.fullName.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <p className="font-bold text-slate-900">{u.fullName}</p>
            <p className="text-xs text-slate-500">{u.email}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Role',
      cell: (u) => (
        <select
          aria-label={`Change role for ${u.fullName}`}
          value={u.roleName}
          onChange={(e) => void save(u.id, { roleName: e.target.value }, `${u.fullName} is now ${e.target.value}.`)}
          className="eco-panel__control px-2 font-bold"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      ),
    },
    { header: 'Shop', cell: (u) => (u.shopName ? `${u.shopName} (${u.shopApprovalStatus})` : '—') },
    { header: 'Orders', cell: (u) => <span className="font-bold">{u.totalOrders}</span> },
    { header: 'Joined', cell: (u) => shortDate(u.createdAt) },
    { header: 'Status', cell: (u) => <StatusPill status={u.status ? 'Active' : 'Blocked'} /> },
    {
      header: 'Actions',
      align: 'right',
      cell: (u) => (
        <Button
          size="xs"
          variant={u.status ? 'outline' : 'primary'}
          leftIcon={u.status ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
          onClick={() => void save(u.id, { status: !u.status }, `${u.fullName} is now ${u.status ? 'blocked' : 'active'}.`)}
        >
          {u.status ? 'Block' : 'Activate'}
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        icon={<Users className="w-5 h-5" />}
        title="Manage Users"
        subtitle="Customers, shopkeepers, riders and admins."
        actions={<SearchInput value={search} onChange={setSearch} placeholder="Search name or email" />}
      />
      <FilterTabs value={role} onChange={setRole} options={ROLES} allLabel="All roles" />
      <LoadError message={users.error} onRetry={() => void users.reload()} />
      <DataTable columns={columns} rows={users.data} rowKey={(u) => u.id} loading={users.loading} emptyText="No users found." />
    </>
  );
};

export default ManageUsers;
