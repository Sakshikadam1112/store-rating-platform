import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { getStores, createStore, updateStore, deleteStore, getUsers } from '../../api/endpoints';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import SearchBar from '../../components/ui/SearchBar';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';
import usePagination from '../../hooks/usePagination';
import StarRating from '../../components/ui/StarRating';

export default function StoreManagement() {
  const { toasts, add, remove } = useToast();
  const { page, limit, total, setFromServer, setPage } = usePagination({ page: 1, limit: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [activeStore, setActiveStore] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const form = useForm({ defaultValues: { name: '', email: '', address: '', owner_id: '' } });

  const columns = useMemo(() => [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'owner', label: 'Owner', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'rating', label: 'Avg Rating', sortable: true },
    { key: 'count', label: 'Rating Count', sortable: true },
    { key: 'actions', label: 'Actions' },
  ], []);

  useEffect(() => {
    async function loadOwners() {
      try {
        const response = await getUsers({ role: 'owner', limit: 100 });
        const payload = response.data || response;
        setOwners(payload.data || payload.users || []);
      } catch (err) {
        add('Unable to load owners.', 'error');
      }
    }
    loadOwners();
  }, []);

  useEffect(() => {
    async function loadStores() {
      setLoading(true);
      setError('');
      try {
        const response = await getStores({ search: search || undefined, page, limit });
        const payload = response.data || response;
        const records = payload.data || payload.stores || payload;
        setStores(records || []);
        const meta = payload.meta || { page, limit, total: payload.total ?? records?.length ?? 0 };
        setFromServer({ ...meta, page: meta.page || page, limit: meta.limit || limit, total: meta.total ?? (records?.length || 0) });
      } catch (err) {
        const message = err?.response?.data?.message || err.message || 'Unable to load stores.';
        setError(message);
        add(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    loadStores();
  }, [search, page, limit]);

  const openAddModal = () => {
    setActiveStore(null);
    form.reset({ name: '', email: '', address: '', owner_id: owners[0]?.id || '' });
    setIsModalOpen(true);
  };

  const openEditModal = (store) => {
    setActiveStore(store);
    form.reset({ name: store.name, email: store.email, address: store.address, owner_id: store.owner_id ?? store.ownerId ?? store.owner?.id ?? '' });
    setIsModalOpen(true);
  };

  const submitStore = async (values) => {
    setSaving(true);
    try {
      if (activeStore) {
        await updateStore(activeStore.id, values);
        setStores((current) => current.map((store) => (store.id === activeStore.id ? { ...store, ...values } : store)));
        add('Store updated successfully.', 'success');
      } else {
        const response = await createStore(values);
        const payload = response.data || response;
        setStores((current) => [payload, ...current]);
        add('Store created successfully.', 'success');
      }
      setIsModalOpen(false);
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to save store details.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteStore(confirmDelete.id);
      setStores((current) => current.filter((store) => store.id !== confirmDelete.id));
      add('Store deleted successfully.', 'success');
      setConfirmDelete(null);
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to delete store.', 'error');
    }
  };

  const tableData = useMemo(
    () => stores.map((store) => ({
      name: store.name,
      owner: store.owner_name || store.owner?.name || store.owner || '-',
      email: store.email,
      rating: <StarRating value={store.avg_rating ?? store.rating ?? 0} />,
      count: store.rating_count ?? store.reviews ?? 0,
      actions: (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => openEditModal(store)}>Edit</Button>
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(store)}>Delete</Button>
        </div>
      ),
    })),
    [stores]
  );

  return (
    <DashboardLayout title="Store management">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar value={search} onChange={setSearch} placeholder="Search stores" onClear={() => setSearch('')} />
          <Button onClick={openAddModal}>Add Store</Button>
        </div>

        <Table columns={columns} data={tableData} loading={loading}>
          {error ? <div className="text-slate-500 dark:text-slate-400">{error}</div> : 'No stores matched your search.'}
        </Table>

        <Pagination page={page} total={total} limit={limit} onPageChange={setPage} />
      </div>

      <Modal title={activeStore ? 'Edit store' : 'Add new store'} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <form onSubmit={form.handleSubmit(submitStore)} className="space-y-4">
          <Input label="Store name" name="name" placeholder="Example Store" error={form.formState.errors.name?.message} register={form.register('name', { required: 'Store name is required' })} />
          <Input label="Email" name="email" type="email" placeholder="store@example.com" error={form.formState.errors.email?.message} register={form.register('email', { required: 'Email is required' })} />
          <Input label="Address" name="address" placeholder="Store address" register={form.register('address')} />
          <div className="space-y-2">
            <label htmlFor="owner_id" className="text-sm font-medium text-slate-700 dark:text-slate-200">Owner</label>
            <select id="owner_id" {...form.register('owner_id', { required: 'Owner is required' })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
              <option value="">Select owner</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>{owner.name || owner.email}</option>
              ))}
            </select>
            {form.formState.errors.owner_id ? <p className="text-sm text-rose-500">{form.formState.errors.owner_id.message}</p> : null}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{activeStore ? 'Save changes' : 'Create store'}</Button>
          </div>
        </form>
      </Modal>

      <Modal title="Delete store" isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
        <p className="text-sm text-slate-600 dark:text-slate-300">Deleting this store will remove it from the dashboard and revoke reviews tied to the listing.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
