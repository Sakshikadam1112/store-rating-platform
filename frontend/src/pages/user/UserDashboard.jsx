import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyRatings } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import StarRating from '../../components/ui/StarRating';
import SkeletonLoader from '../../components/ui/SkeletonLoader';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';

export default function UserDashboard() {
  const { user } = useAuth();
  const [ratings, setRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { toasts, add, remove } = useToast();

  useEffect(() => {
    async function loadRatings() {
      setLoading(true);
      setError('');
      try {
        const response = await getMyRatings();
        const payload = response.data || response;
        setRatings(payload.data || payload.ratings || payload || []);
      } catch (err) {
        const message = err?.response?.data?.message || err.message || 'Unable to load your ratings.';
        setError(message);
        add(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    loadRatings();
  }, []);

  return (
    <DashboardLayout title="My dashboard">
      <div className="space-y-8">
        <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <Card className="bg-gradient-to-br from-brand-600 via-purple-700 to-slate-900 text-white shadow-xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-brand-200/80">Welcome back</p>
                  <h2 className="mt-3 text-3xl font-semibold">{user?.name || 'Reviewer'}</h2>
                </div>
                <div className="rounded-3xl bg-white/10 px-4 py-3 text-sm text-white">Member since {new Date(user?.created_at || user?.createdAt || Date.now()).toLocaleDateString()}</div>
              </div>
              <p className="max-w-2xl text-sm text-brand-100/90">Your review history and recommendations are all in one place. Update ratings, browse stores, or refresh your profile from the quick links.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Button as={Link} to="/stores">Browse stores</Button>
                <Button variant="secondary" as={Link} to="/profile">Edit profile</Button>
              </div>
            </div>
          </Card>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-900 dark:text-slate-100">Your summary</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                <p className="text-sm text-slate-500 dark:text-slate-400">Total reviews</p>
                <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">{ratings.length}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-5 dark:bg-slate-900">
                <p className="text-sm text-slate-500 dark:text-slate-400">Latest rating</p>
                <p className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">{ratings[0]?.rating ?? '-'}</p>
              </div>
            </div>
          </section>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">My ratings</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Review cards for the stores you have rated.</p>
            </div>
            <Button variant="secondary" as={Link} to="/stores">Browse more stores</Button>
          </div>

          {loading ? (
            <div className="space-y-4">
              <SkeletonLoader height="120px" />
              <SkeletonLoader height="120px" />
            </div>
          ) : ratings.length ? (
            <div className="grid gap-4">
              {ratings.map((rating) => (
                <div key={rating.id} className="rounded-3xl border border-slate-100 p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{rating.store_name || rating.store?.name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{rating.store_address || rating.store?.address || 'Store address not available'}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <StarRating value={rating.rating || 0} />
                      <span className="text-sm text-slate-500 dark:text-slate-400">{new Date(rating.created_at || rating.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
                    <p className="text-sm text-slate-600 dark:text-slate-300">{rating.comment || 'No review text provided.'}</p>
                    <Button variant="secondary" as={Link} to={`/stores/${rating.store_id || rating.store?.id}`}>Update rating</Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">You haven’t rated any stores yet. Start browsing and share feedback on your favorite locations.</p>
          )}
        </section>
      </div>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
