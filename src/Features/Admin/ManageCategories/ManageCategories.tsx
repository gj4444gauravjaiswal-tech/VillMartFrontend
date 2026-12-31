import React, { useState } from 'react';
import { Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { villageMartApi, type CategoryDto, type CategorySectionDto } from '@/Core/Services/villagemart.service';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { Modal } from '@/Shared/Components/Modal';
import { FormInput, FormSelect } from '@/Shared/Components/Forms';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import { ConfirmDialog, FilterTabs, ImagePicker, LoadError, PageHeader, useLoad } from '@/Shared/Components/Panel';

interface CategoryForm { id: string; name: string; image?: string | null }
interface SectionForm { id: string; title: string; label: string; categoryId: string; image?: string | null }

export const ManageCategories: React.FC = () => {
  const { showToast } = useNotifications();
  const [tab, setTab] = useState('');
  const [catForm, setCatForm] = useState<CategoryForm | null>(null);
  const [secForm, setSecForm] = useState<SectionForm | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<{ name: string; run: () => Promise<unknown> } | null>(null);

  const cats = useLoad(async () => (await villageMartApi.getCategories()) ?? [], [] as CategoryDto[]);
  const secs = useLoad(
    async () => (await villageMartApi.getCategorySections({ pageSize: 100 }))?.data ?? [],
    [] as CategorySectionDto[],
  );
  const showSections = tab === 'sections';
  const reloadAll = () => Promise.all([cats.reload(), secs.reload()]);

  const openCategory = (form: CategoryForm) => { setPhoto(null); setCatForm(form); };
  const openSection = (form: SectionForm) => { setPhoto(null); setSecForm(form); };
  const addNew = () =>
    showSections
      ? openSection({ id: '', title: '', label: '', categoryId: '' })
      : openCategory({ id: '', name: '' });

  const submit = async (send: () => Promise<unknown>, done: () => void) => {
    setSaving(true);
    try {
      await send();
      showToast({ title: 'Saved', body: 'Your changes are saved.', variant: 'success' });
      done();
      await reloadAll();
    } catch (err) {
      showToast({ title: 'Save failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm?.name.trim()) {
      showToast({ title: 'Check the form', body: 'Category name is required.', variant: 'warning' });
      return;
    }
    const fd = new FormData();
    if (catForm.id) fd.append('Id', catForm.id);
    fd.append('CategoryName', catForm.name.trim());
    if (photo) fd.append('photo', photo);
    void submit(() => villageMartApi.saveCategory(fd), () => setCatForm(null));
  };

  const saveSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!secForm?.title.trim() || (!secForm.id && !secForm.categoryId)) {
      showToast({ title: 'Check the form', body: 'Section title and parent category are required.', variant: 'warning' });
      return;
    }
    const fd = new FormData();
    if (secForm.id) fd.append('Id', secForm.id);
    fd.append('CatSectionTitle', secForm.title.trim());
    if (secForm.label.trim()) fd.append('CatSectionName', secForm.label.trim());
    if (secForm.categoryId) fd.append('CategoryPublicId', secForm.categoryId);
    if (photo) fd.append('photo', photo);
    void submit(() => villageMartApi.saveCategorySection(fd), () => setSecForm(null));
  };

  const remove = async () => {
    if (!removing) return;
    try {
      await removing.run();
      await reloadAll();
    } catch (err) {
      showToast({ title: 'Delete failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const sectionsForCategory = (category: CategoryDto) =>
    secs.data.filter(
      (section) =>
        section.categoryPublicId === category.id ||
        (!section.categoryPublicId && section.categoryName === category.categoryName),
    );

  const sectionColumns: Column<CategorySectionDto>[] = [
    {
      header: 'Section',
      cell: (s) => (
        <div className="flex items-center gap-3 max-md:justify-end">
          {s.catSectionImage && <img src={s.catSectionImage} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />}
          <div>
            <p className="font-bold text-slate-900">{s.catSectionTitle}</p>
            <p className="text-xs text-slate-500">{s.catSectionName}</p>
          </div>
        </div>
      ),
    },
    { header: 'Category', cell: (s) => s.categoryName || '—' },
    { header: 'Products', cell: (s) => <span className="font-bold">{s.productCount}</span> },
    {
      header: 'Actions',
      align: 'right',
      cell: (s) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="xs"
            variant="outline"
            aria-label={`Edit ${s.catSectionTitle}`}
            onClick={() => openSection({ id: s.id, title: s.catSectionTitle, label: s.catSectionName || '', categoryId: s.categoryPublicId || '', image: s.catSectionImage })}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button size="xs" variant="ghost" aria-label={`Delete ${s.catSectionTitle}`} onClick={() => setRemoving({ name: s.catSectionTitle, run: () => villageMartApi.deleteCategorySection(s.id) })}>
            <Trash2 className="w-4 h-4 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  const categoryColumns: Column<CategoryDto>[] = [
    {
      header: 'Category',
      cell: (c) => (
        <div className="flex items-center gap-3 max-md:justify-end">
          {c.categoryImage ? (
            <img src={c.categoryImage} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0" />
          ) : (
            <span className="w-10 h-10 rounded-xl bg-lime-50 text-lime-600 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </span>
          )}
          <p className="font-bold text-slate-900">{c.categoryName}</p>
        </div>
      ),
    },
    {
      header: 'Sections',
      cell: (c) => <span className="font-bold">{sectionsForCategory(c).length}</span>,
    },
    {
      header: 'Products',
      cell: (c) => (
        <span className="font-bold">
          {sectionsForCategory(c).reduce((total, section) => total + section.productCount, 0)}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (c) => (
        <div className="flex justify-end gap-1.5">
          <Button
            size="xs"
            variant="outline"
            aria-label={`Edit ${c.categoryName}`}
            onClick={() => openCategory({ id: c.id, name: c.categoryName, image: c.categoryImage })}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="xs"
            variant="ghost"
            aria-label={`Delete ${c.categoryName}`}
            onClick={() => setRemoving({ name: c.categoryName, run: () => villageMartApi.deleteCategory(c.id) })}
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        icon={<Layers className="w-5 h-5" />}
        title="Categories & Sections"
        subtitle="Organise the catalogue used by store filters and seller products."
        actions={
          <Button size="sm" leftIcon={<Plus className="w-4 h-4" />} onClick={addNew}>
            {showSections ? 'New section' : 'New category'}
          </Button>
        }
      />
      <FilterTabs value={tab} onChange={setTab} options={['sections']} allLabel="Categories" />
      <LoadError message={cats.error || secs.error} onRetry={() => void reloadAll()} />

      {showSections ? (
        <DataTable columns={sectionColumns} rows={secs.data} rowKey={(s) => s.id} loading={secs.loading} emptyText="No sections yet." />
      ) : (
        <DataTable
          columns={categoryColumns}
          rows={cats.data}
          rowKey={(c) => c.id}
          loading={cats.loading}
          emptyText="No categories yet."
        />
      )}

      <Modal isOpen={catForm !== null} onClose={() => setCatForm(null)} title={catForm?.id ? 'Edit category' : 'New category'}>
        {catForm && (
          <form onSubmit={saveCategory} className="space-y-4">
            <FormInput name="catName" label="Category name" requiredMark placeholder="Fruits & Vegetables" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
            <ImagePicker label="Category image" file={photo} currentUrl={catForm.image} onChange={setPhoto} />
            <Button type="submit" fullWidth isLoading={saving}>Save category</Button>
          </form>
        )}
      </Modal>

      <Modal isOpen={secForm !== null} onClose={() => setSecForm(null)} title={secForm?.id ? 'Edit section' : 'New section'}>
        {secForm && (
          <form onSubmit={saveSection} className="space-y-4">
            <FormSelect
              name="secCategory"
              label="Parent category"
              requiredMark
              value={secForm.categoryId}
              onChange={(value) => setSecForm({ ...secForm, categoryId: value })}
              options={[{ label: 'Select category', value: '' }, ...cats.data.map((c) => ({ label: c.categoryName, value: c.id }))]}
            />
            <FormInput name="secTitle" label="Section title" requiredMark placeholder="Fresh Fruits" value={secForm.title} onChange={(e) => setSecForm({ ...secForm, title: e.target.value })} />
            <FormInput name="secLabel" label="Sub-label (optional)" placeholder="Seasonal & organic" value={secForm.label} onChange={(e) => setSecForm({ ...secForm, label: e.target.value })} />
            <ImagePicker label="Section image" file={photo} currentUrl={secForm.image} onChange={setPhoto} />
            <Button type="submit" fullWidth isLoading={saving}>Save section</Button>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={removing !== null}
        title="Delete this item?"
        message={`${removing?.name ?? ''} will be permanently removed.`}
        onCancel={() => setRemoving(null)}
        onConfirm={remove}
      />
    </>
  );
};

export default ManageCategories;
