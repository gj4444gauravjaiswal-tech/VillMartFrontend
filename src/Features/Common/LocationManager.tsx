import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { http } from '@/Core/Http/http.client';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { FormInput, FormSelect } from '@/Shared/Components/Forms';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import { ConfirmDialog, LoadError, PageHeader, SearchInput, useLoad } from '@/Shared/Components/Panel';

/** API shape of one location level. Change names here if your backend differs. */
export interface LocationConfig {
  entity: 'Country' | 'State' | 'City';
  plural: string;
  nameKey: string;
  /** Action name of the "get all" endpoint. */
  listAction: string;
  /** DeleteCity reads a JSON body; the other controllers read ?id= */
  deleteInBody?: boolean;
  parent?: { entity: 'Country' | 'State'; idKey: string; nameKey: string };
}

type Row = Record<string, unknown> & { id: number };

/** `path` is "Controller/Action". The API answers 404 when a list is empty. */
async function fetchAll(path: string): Promise<Row[]> {
  try {
    const { data } = await http.get(`/api/${path}`);
    return Array.isArray(data) ? data : (data?.data ?? []);
  } catch (err) {
    if (isAxiosError(err) && err.response?.status === 404 && err.response.data?.success === false) return [];
    throw err;
  }
}

const LIST_PATHS: Record<LocationConfig['entity'], string> = {
  Country: 'Country/Get-All-Country',
  State: 'State/Get-All-State',
  City: 'City/GetAllCity',
};

export const LocationManager: React.FC<{ config: LocationConfig; icon: React.ReactNode }> = ({ config, icon }) => {
  const { entity, plural, nameKey, parent, listAction, deleteInBody } = config;
  const { showToast } = useNotifications();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<{ id: number | null; name: string; parentId: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<Row | null>(null);

  const list = useLoad(() => fetchAll(`${entity}/${listAction}`), [] as Row[], [entity]);
  const parents = useLoad(async () => (parent ? fetchAll(LIST_PATHS[parent.entity]) : []), [] as Row[], [parent?.entity]);

  const parentName = (row: Row) => {
  if (!parent) return '—';

  return String(
    row[parent.nameKey] ??
    parents.data.find((p) => String(p.id) === String(row[parent.idKey]))?.[parent.nameKey] ??
    '—'
  );
};
  const rows = list.data.filter((r) => String(r[nameKey] ?? '').toLowerCase().includes(search.trim().toLowerCase()));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const name = form.name.trim();
    if (!name || (parent && !form.parentId)) {
      showToast({ title: 'Check the form', body: 'Please fill all required fields.', variant: 'warning' });
      return;
    }
    const payload = {
      ...(form.id !== null && { id: form.id }),
      [nameKey]: name,
      ...(parent && { [parent.idKey]: Number(form.parentId) }),
    };
    setSaving(true);
    try {
      if (form.id !== null) await http.put(`/api/${entity}/Update-${entity}`, payload, { params: { id: form.id } });
      else await http.post(`/api/${entity}/Create-${entity}`, payload);
      showToast({ title: 'Saved', body: `${name} has been saved.`, variant: 'success' });
      setForm(null);
      await list.reload();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!removing) return;
    try {
      await http.delete(
        `/api/${entity}/Delete-${entity}`,
        entity === 'City'
          ? { data: { ids: [removing.id] } }
          : deleteInBody
            ? { data: { id: removing.id } }
            : { params: { id: removing.id } },
      );
      await list.reload();
    } catch (err) {
      showToast({ title: 'Delete failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const columns: Column<Row>[] = [
    { header: 'ID', cell: (r) => <span className="font-mono text-xs font-bold bg-slate-100 rounded-lg px-2 py-1">#{r.id}</span> },
    { header: entity, cell: (r) => <span className="font-bold text-slate-900">{String(r[nameKey] ?? '')}</span> },
    ...(parent ? [{ header: parent.entity, cell: parentName }] : []),
    {
      header: 'Actions',
      align: 'right',
      cell: (r) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="xs"
            variant="outline"
            aria-label={`Edit ${String(r[nameKey])}`}
            onClick={() => setForm({ id: r.id, name: String(r[nameKey] ?? ''), parentId: parent ? String(r[parent.idKey] ?? '') : '' })}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button size="xs" variant="ghost" aria-label={`Delete ${String(r[nameKey])}`} onClick={() => setRemoving(r)}>
            <Trash2 className="w-4 h-4 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        icon={icon}
        title={`Manage ${plural}`}
        subtitle="Delivery locations supported by your store."
        actions={
          <>
            <SearchInput value={search} onChange={setSearch} placeholder={`Search ${plural.toLowerCase()}`} />
            <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setForm({ id: null, name: '', parentId: '' })}>
              Add {entity.toLowerCase()}
            </Button>
          </>
        }
      />
      <LoadError message={list.error} onRetry={() => { void list.reload(); void parents.reload(); }} />
      <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={list.loading} emptyText={`No ${plural.toLowerCase()} found.`} />

      <Modal isOpen={form !== null} onClose={() => setForm(null)} title={form?.id != null ? `Edit ${entity.toLowerCase()}` : `Add ${entity.toLowerCase()}`} size="sm">
        {form && (
          <form onSubmit={(e) => void save(e)} className="space-y-4">
            {parent && (
              <FormSelect
                name="parentId"
                label={parent.entity}
                requiredMark
                value={form.parentId}
                onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                options={[
                  { label: `Select ${parent.entity.toLowerCase()}`, value: '' },
                  ...parents.data.map((p) => ({
                    label: String(p[parent.nameKey] ?? ''),
                    value: String(p.id)
                  })),
                ]}
              />
            )}
            <FormInput name="locationName" label={`${entity} name`} requiredMark value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Button type="submit" fullWidth isLoading={saving}>Save</Button>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title={`Delete ${entity.toLowerCase()}?`}
        message={`${String(removing?.[nameKey] ?? '')} will be permanently removed.`}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
    </>
  );
};
