import StarRating from './StarRating';

/**
 * RecentRatings component
 * @param {{ ratings: Array<{ id: string|number, title: string, author: string, rating: number, summary: string, date: string }> }} props
 */
export default function RecentRatings({ ratings = [] }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Recent Ratings</h3>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">{ratings.length}</span>
      </div>
      <div className="space-y-5">
        {ratings.length ? (
          ratings.map((rating) => (
            <article key={rating.id} className="space-y-2 rounded-3xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{rating.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">by {rating.author}</p>
                </div>
                <StarRating size={18} value={rating.rating} />
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{rating.summary}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(rating.date).toLocaleDateString()}</p>
            </article>
          ))
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">No recent ratings yet.</p>
        )}
      </div>
    </div>
  );
}
