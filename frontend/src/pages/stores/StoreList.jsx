import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStores } from '../../api/endpoints';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import FilterBar from '../../components/ui/FilterBar';
import Pagination from '../../components/ui/Pagination';
import StarRating from '../../components/ui/StarRating';
import EmptyState from '../../components/ui/EmptyState';
import ToastContainer from '../../components/ui/ToastContainer';
import useToast from '../../hooks/useToast';
import usePagination from '../../hooks/usePagination';

export default function StoreList() {
  const { toasts, add, remove } = useToast();
  const { page, limit, total, setFromServer, setPage } = usePagination({ page: 1, limit: 9, total: 0 });
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ sortBy: 'name', sortOrder: 'asc', minRating: '0' });
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStores() {
      setLoading(true);
      setError('');
      try {
        const response = await getStores({
          search: search || undefined,
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
          minRating: filters.minRating !== '0' ? Number(filters.minRating) : undefined,
          page,
          limit,
        });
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
  }, [search, filters, page, limit]);

  const cardNodes = useMemo(
    () => stores.map((store) => (
      <Card key={store.id} className="hover:-translate-y-1 transition">
        <div className="flex flex-col justify-between gap-4 p-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">{store.category || 'Retail'}</p>
            <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-slate-100">{store.name}</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{store.address || 'Address not available'}</p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div>
              <StarRating value={store.avg_rating ?? store.rating ?? 0} />
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{store.rating_count ?? store.reviews ?? 0} reviews</p>
            </div>
            <Button as={Link} to={`/stores/${store.id}`} variant="secondary">View</Button>
          </div>
        </div>
      </Card>
    )),
    [stores]
  );

  return (
    <DashboardLayout title="Browse stores">
      <div className="space-y-6">
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
          <SearchBar value={search} onChange={setSearch} placeholder="Search stores by name or location" onClear={() => setSearch('')} />
          <FilterBar sortBy={filters.sortBy} sortOrder={filters.sortOrder} minRating={filters.minRating} onChange={(next) => setFilters((current) => ({ ...current, ...next }))} onApply={() => setPage(1)} />
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{
            Array.from({ length: limit }).map((_, index) => <div key={index} className="rounded-3xl border border-slate-200 bg-slate-100 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"><div className="h-6 w-3/4 rounded-full bg-slate-200 dark:bg-slate-800 mb-4" /><div className="h-4 w-full rounded-full bg-slate-200 dark:bg-slate-800 mb-2" /><div className="h-4 w-2/3 rounded-full bg-slate-200 dark:bg-slate-800" /></div>)}
          </div>
        ) : stores.length ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{cardNodes}</div>
        ) : (
          <EmptyState
            heading="No stores found"
            description="Try adjusting your search or filter settings to find stores that match your criteria."
            action={<Button as={Link} to="/register">Add a new store</Button>}
          />
        )}

        <Pagination page={page} total={total} limit={limit} onPageChange={setPage} />
      </div>

      <ToastContainer toasts={toasts} onDismiss={remove} />
    </DashboardLayout>
  );
}
