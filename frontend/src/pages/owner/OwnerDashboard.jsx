import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getStores, updateStore } from '../../api/endpoints';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import RatingDistributionBar from '../../components/ui/RatingDistributionBar';
import StarRating from '../../components/ui/StarRating';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';
import { useForm } from 'react-hook-form';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const { toasts, add, remove } = useToast();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const form = useForm({ defaultValues: { name: '', email: '', address: '' } });

  useEffect(() => {
    async function loadStore() {
      setLoading(true);
      setError('');
      try {
        const response = await getStores({ owner_id: user?.id, ownerId: user?.id, limit: 1 });
        const payload = response.data || response;
        const records = payload.data || payload.stores || payload;
        const primary = Array.isArray(records) ? records[0] : records;
        setStore(primary || null);
        if (primary) {
          form.reset({ name: primary.name || '', email: primary.email || '', address: primary.address || '' });
        }
      } catch (err) {
        const message = err?.response?.data?.message || err.message || 'Unable to load your store.';
        setError(message);
        add(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    if (user?.id) loadStore();
  }, [user]);

  const ratings = store?.ratings || store?.reviews || [];
  const distribution = store?.rating_distribution || store?.distribution || {};

  const handleOpenEdit = () => {
    if (!store) return;
    form.reset({ name: store.name, email: store.email, address: store.address });
    setModalOpen(true);
  };

  const handleSave = async (values) => {
    if (!store) return;
    setSaving(true);
    try {
      await updateStore(store.id, values);
      setStore((current) => ({ ...current, ...values }));
      add('Store information updated.', 'success');
      setModalOpen(false);
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to update store.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Owner dashboard">
      <div className="space-y-8">
        <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
          <Card>
            <div className="space-y-6 p-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">My store</p>
                  <h2 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-100">{store?.name || 'No store assigned yet'}</h2>
                </div>
                <Button onClick={handleOpenEdit}>Edit store info</Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Address</p>
                  <p className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">{store?.address || 'Not available'}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Email</p>
                  <p className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">{store?.email || 'Not available'}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Average rating</p>
                  <p className="mt-2 text-base font-semibold text-slate-900 dark:text-slate-100">{Number(store?.avg_rating || store?.rating || 0).toFixed(1)} ★</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-5 p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-900 dark:text-slate-100">Summary</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Review counts and rating distribution for your store.</p>
                </div>
                <div className="rounded-3xl bg-slate-100 px-4 py-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">{ratings.length} reviews</div>
              </div>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                <RatingDistributionBar distribution={distribution} total={Object.values(distribution).reduce((sum, value) => sum + Number(value), 0)} />
              </div>
            </div>
          </Card>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recent reviews</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Feedback from customers who rated your store.</p>
            </div>
            <span className="text-sm text-slate-500 dark:text-slate-400">{ratings.length} ratings</span>
          </div>
          {error ? <p className="text-sm text-rose-500">{error}</p> : ratings.length ? (
            <div className="space-y-4">
              {ratings.map((review) => (
                <div key={review.id || `${review.user_id}-${review.created_at}`} className="rounded-3xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{review.user_name || review.user?.name || 'Anonymous'}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{new Date(review.created_at || review.createdAt || Date.now()).toLocaleDateString()}</p>
                    </div>
                    <StarRating value={review.rating || 0} />
                  </div>
                  <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{review.comment || 'No review text available.'}</p>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-500 dark:text-slate-400">No customer ratings have been received yet.</p>}
        </section>
      </div>

      <Modal title="Edit store details" isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
          <Input label="Store name" name="name" error={form.formState.errors.name?.message} register={form.register('name', { required: 'Store name is required' })} />
          <Input label="Email" name="email" type="email" error={form.formState.errors.email?.message} register={form.register('email', { required: 'Email is required' })} />
          <Input label="Address" name="address" error={form.formState.errors.address?.message} register={form.register('address')} />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>Save changes</Button>
          </div>
        </form>
      </Modal>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
