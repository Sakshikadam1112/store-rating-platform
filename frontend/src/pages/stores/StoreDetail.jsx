import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getStoreById, submitRating } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import StarRating from '../../components/ui/StarRating';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';
import SkeletonLoader from '../../components/ui/SkeletonLoader';

export default function StoreDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toasts, add, remove } = useToast();
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState('');
  const [ratingSuccess, setRatingSuccess] = useState(false);

  useEffect(() => {
    async function loadStore() {
      setLoading(true);
      try {
        const response = await getStoreById(id);
        const payload = response.data || response;
        setStore(payload.data || payload);
        setSelectedRating(payload.data?.user_rating || payload.user_rating || payload.rating || 0);
      } catch (err) {
        add(err?.response?.data?.message || err.message || 'Unable to load store details.', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadStore();
  }, [id]);

  const handleRatingSubmit = async () => {
    if (!selectedRating) {
      return add('Please select a rating before submitting.', 'warning');
    }
    setSubmitLoading(true);
    try {
      await submitRating({ store_id: Number(id), rating: selectedRating, comment });
      setRatingSuccess(true);
      add('Rating saved successfully.', 'success');
      setStore((current) => ({
        ...current,
        user_rating: selectedRating,
        avg_rating: ((current?.avg_rating || 0) + selectedRating) / 2,
      }));
    } catch (err) {
      add(err?.response?.data?.message || err.message || 'Unable to submit rating.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <DashboardLayout title={store?.name || 'Store detail'}>
      {loading ? (
        <div className="space-y-6">
          <SkeletonLoader height="220px" />
          <SkeletonLoader height="180px" />
          <SkeletonLoader height="260px" />
        </div>
      ) : (
        <div className="space-y-8">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-brand-600">{store.category || 'Store detail'}</p>
                <h1 className="mt-3 text-4xl font-semibold text-slate-900 dark:text-slate-100">{store.name}</h1>
                <p className="mt-3 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{store.description || 'Detailed customer feedback and rating activity are surfaced on this page.'}</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <div className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Address</p>
                    <p className="mt-2 font-medium text-slate-900 dark:text-slate-100">{store.address || 'Unknown address'}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Contact</p>
                    <p className="mt-2 font-medium text-slate-900 dark:text-slate-100">{store.email || 'No email on file'}</p>
                  </div>
                  <div className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-900">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Rating</p>
                    <div className="mt-2 flex items-center gap-2">
                      <StarRating value={store.avg_rating || store.rating || 0} />
                      <span className="text-sm text-slate-500 dark:text-slate-400">{Number(store.avg_rating || store.rating || 0).toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500 dark:text-slate-400">Aggregate</p>
                <p className="mt-4 text-3xl font-semibold">{store.rating_count ?? store.ratings_count ?? 0}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Total reviews</p>
              </div>
            </div>
          </section>

          {user?.role === 'user' ? (
            <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-950">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Your rating</p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Submit or update your review for this store.</p>
                </div>
                {store.user_rating ? <span className="rounded-full bg-emerald-100 px-4 py-2 text-sm font-semibold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">Update Rating</span> : null}
              </div>

              <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-4">
                  <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Star rating</p>
                    <div className="mt-4">
                      <StarRating value={selectedRating || store.user_rating || 0} interactive onChange={setSelectedRating} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="review" className="text-sm font-medium text-slate-700 dark:text-slate-200">Comment (optional)</label>
                    <textarea id="review" rows="4" value={comment} onChange={(event) => setComment(event.target.value)} className="w-full rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-brand-400" placeholder="Share what you liked or what can improve..." />
                  </div>
                </div>
                <div className="rounded-3xl bg-slate-50 p-6 dark:bg-slate-900">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Quick summary</p>
                  <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Your current score for this store is shown below. Update it anytime to keep your feedback fresh.</p>
                  <div className="mt-6 space-y-3 text-sm">
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span>Current rating</span>
                      <strong>{store.user_rating ? `${store.user_rating} stars` : 'Not rated yet'}</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                      <span>Store reviews</span>
                      <strong>{store.rating_count ?? store.ratings_count ?? 0}</strong>
                    </div>
                  </div>
                  <Button loading={submitLoading} onClick={handleRatingSubmit} className="mt-6 w-full">Save rating</Button>
                </div>
              </div>
            </section>
          ) : null}

          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Customer reviews</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">All reviewer feedback recorded for this store.</p>
              </div>
            </div>
            <div className="space-y-6">
              {(store.ratings || store.reviews || []).length ? (store.ratings || store.reviews).map((review) => (
                <div key={review.id || `${review.user_id}-${review.updated_at}`} className="rounded-3xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{review.user_name || review.user?.name || 'Anonymous'}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{new Date(review.created_at || review.createdAt || Date.now()).toLocaleDateString()}</p>
                    </div>
                    <StarRating value={review.rating || 0} />
                  </div>
                  <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">{review.comment || 'No review text provided.'}</p>
                </div>
              )) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">No reviews have been submitted for this store yet.</p>
              )}
            </div>
          </section>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
