import Button from './Button';

/**
 * Pagination component
 * @param {{ page: number, total: number, limit: number, onPageChange: (page:number)=>void }} props
 */
export default function Pagination({ page = 1, total = 0, limit = 10, onPageChange }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 sm:flex-row sm:items-center sm:justify-between">
      <p>Showing {start}-{end} of {total} results</p>
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
        {Array.from({ length: pages }).map((_, index) => {
          const current = index + 1;
          return (
            <button
              key={current}
              type="button"
              onClick={() => onPageChange(current)}
              className={`rounded-xl border px-3 py-2 text-sm transition ${current === page ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'}`}
            >
              {current}
            </button>
          );
        })}
        <Button variant="secondary" size="sm" disabled={page >= pages} onClick={() => onPageChange(page + 1)}>Next</Button>
      </div>
    </div>
  );
}
