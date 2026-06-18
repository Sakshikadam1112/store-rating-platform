import StarRating from './StarRating';

/**
 * TopStoreCard component
 * @param {{ name: string, category: string, rating: number, reviewCount: number, onView: ()=>void }} props
 */
export default function TopStoreCard({ name, category, rating, reviewCount, onView }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Top Store</p>
          <h3 className="mt-3 text-xl font-semibold text-slate-900 dark:text-slate-100">{name}</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{category}</p>
        </div>
        <div className="rounded-3xl bg-slate-100 px-4 py-3 text-center dark:bg-slate-900">
          <p className="text-xl font-semibold text-slate-900 dark:text-slate-100">{rating.toFixed(1)}</p>
          <span className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">rating</span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <StarRating size={18} value={rating} />
        <p className="text-sm text-slate-500 dark:text-slate-400">{reviewCount} reviews</p>
      </div>
      <button type="button" onClick={onView} className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
        View Store
      </button>
    </div>
  );
}
