import { useEffect, useState } from 'react';
import { ArrowUpRight, Download, Users, Home, Star } from 'lucide-react';
import { getDashboardStats } from '../../api/endpoints';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import StatCard from '../../components/ui/StatCard';
import RatingDistributionBar from '../../components/ui/RatingDistributionBar';
import SkeletonLoader from '../../components/ui/SkeletonLoader';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';
import exportCSV from '../../utils/exportCSV';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { toasts, add, remove } = useToast();

  useEffect(() => {
    async function loadStats() {
      setLoading(true);
      setError('');
      try {
        const response = await getDashboardStats();
        const payload = response.data || response;
        setStats(payload);
      } catch (err) {
        const message = err?.response?.data?.message || err.message || 'Unable to load admin analytics.';
        setError(message);
        add(message, 'error');
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const distribution = stats?.rating_distribution || stats?.distribution || {};
  const topStores = stats?.top_stores || stats?.topStores || [];
  const recentRatings = stats?.recent_ratings || stats?.recentRatings || [];

  const handleExport = () => {
    const rows = [
      { Metric: 'Total Users', Value: stats?.total_users ?? stats?.totalUsers ?? 0 },
      { Metric: 'Total Stores', Value: stats?.total_stores ?? stats?.totalStores ?? 0 },
      { Metric: 'Total Ratings', Value: stats?.total_ratings ?? stats?.totalRatings ?? 0 },
      { Metric: 'Avg Rating', Value: stats?.avg_rating ?? stats?.avgRating ?? 0 },
    ];
    exportCSV(rows, 'admin-stats.csv');
    add('Export started successfully.', 'success');
  };

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">Analytics</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900 dark:text-slate-100">Overview</h1>
          </div>
          <Button onClick={handleExport} variant="secondary">
            <Download className="mr-2 h-4 w-4" /> Export stats
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total Users" value={stats ? stats.total_users ?? stats.totalUsers ?? 0 : <span className="inline-block h-6 w-12 rounded-xl bg-slate-200 dark:bg-slate-700" />} icon={<Users size={24} />} />
          <StatCard label="Total Stores" value={stats ? stats.total_stores ?? stats.totalStores ?? 0 : <span className="inline-block h-6 w-12 rounded-xl bg-slate-200 dark:bg-slate-700" />} icon={<Home size={24} />} />
          <StatCard label="Total Ratings" value={stats ? stats.total_ratings ?? stats.totalRatings ?? 0 : <span className="inline-block h-6 w-12 rounded-xl bg-slate-200 dark:bg-slate-700" />} icon={<Star size={24} />} />
          <StatCard label="Average Rating" value={stats ? Number(stats.avg_rating ?? stats.avgRating ?? 0).toFixed(1) : <span className="inline-block h-6 w-12 rounded-xl bg-slate-200 dark:bg-slate-700" />} icon={<ArrowUpRight size={24} />} />
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Rating distribution</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">How store feedback is spread across star ratings.</p>
            </div>
          </div>
          {loading ? <SkeletonLoader height="320px" /> : <RatingDistributionBar distribution={distribution} total={Object.values(distribution).reduce((sum, value) => sum + Number(value), 0)} />}
        </section>

        <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Top stores</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Stores with the best rating performance.</p>
              </div>
            </div>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => <SkeletonLoader key={index} height="64px" />)
            ) : (
              <div className="space-y-4">
                {topStores.length ? topStores.map((store) => (
                  <div key={store.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{store.name}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{store.owner_name || store.owner || 'Store owner'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-brand-600 dark:text-brand-300">{Number(store.avg_rating ?? store.rating ?? 0).toFixed(1)}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{store.rating_count ?? store.reviews ?? 0} reviews</p>
                      </div>
                    </div>
                  </div>
                )) : <p className="text-sm text-slate-500 dark:text-slate-400">No store performance data available.</p>}
              </div>
            )}
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-6">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recent ratings</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Latest customer feedback across your portfolio.</p>
            </div>
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => <SkeletonLoader key={index} height="72px" />)
            ) : (
              <div className="space-y-4">
                {recentRatings.length ? recentRatings.map((review) => (
                  <div key={review.id} className="rounded-3xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{review.user_name || review.user || 'Anonymous reviewer'}</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{review.store_name || review.store || 'Store'}</p>
                      </div>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{Number(review.rating ?? 0).toFixed(1)}★</span>
                    </div>
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{review.comment || 'No comment provided.'}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{new Date(review.created_at || review.date || review.createdAt || Date.now()).toLocaleDateString()}</p>
                  </div>
                )) : <p className="text-sm text-slate-500 dark:text-slate-400">No recent ratings have been captured yet.</p>}
              </div>
            )}
          </section>
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
