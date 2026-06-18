import { ChevronDown, ChevronUp } from 'lucide-react';

/**
 * Table primitive
 * @param {{ columns: Array<{key:string,label:string,sortable?:boolean}>, data: Array<object>, sortKey?: string, sortOrder?: string, onSort?: (key:string)=>void, loading?: boolean, emptyMessage?: string, children?: React.ReactNode }} props
 */
export default function Table({ columns = [], data = [], sortKey, sortOrder = 'asc', onSort, loading = false, emptyMessage = 'No records found', children }) {
  const renderSort = (column) => {
    if (!column.sortable) return null;
    const active = sortKey === column.key;
    return (
      <span className="ml-2 inline-flex items-center gap-1 text-slate-400">
        {active && sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </span>
    );
  };

  return (
    <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <table className="min-w-full divide-y divide-slate-200 text-left dark:divide-slate-800">
        <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-300">
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" className="px-6 py-4 font-medium text-slate-700 dark:text-slate-200">
                {col.sortable ? (
                  <button type="button" onClick={() => onSort?.(col.key)} className="inline-flex items-center gap-1 text-left">
                    {col.label}
                    {renderSort(col)}
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index} className="animate-pulse">
                {columns.map((col) => (
                  <td key={col.key} className="px-6 py-5"><div className="h-4 w-full rounded-xl bg-slate-200 dark:bg-slate-800" /></td>
                ))}
              </tr>
            ))
          ) : data.length ? (
            data.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-slate-50 dark:hover:bg-slate-900">
                {columns.map((col) => (
                  <td key={col.key} className="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-slate-200">{row[col.key]}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                {children || emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
