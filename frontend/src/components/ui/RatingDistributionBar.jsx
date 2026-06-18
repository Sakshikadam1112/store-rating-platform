/**
 * RatingDistributionBar component
 * @param {{ distribution: Record<number,string>, total: number }} props
 */
export default function RatingDistributionBar({ distribution = {}, total = 0 }) {
  return (
    <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
      {Object.entries(distribution).map(([rating, count]) => {
        const percent = total ? Math.round((Number(count) / total) * 100) : 0;
        return (
          <div key={rating} className="grid gap-3 sm:grid-cols-[auto_1fr_auto] items-center">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{rating}★</span>
            <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-full rounded-full bg-brand-600" style={{ width: `${percent}%` }} />
            </div>
            <span className="text-sm text-slate-500 dark:text-slate-400">{percent}%</span>
          </div>
        );
      })}
    </div>
  );
}
