/**
 * StatCard component
 * @param {{ label: string, value: string | number, description?: string, icon?: React.ReactNode }} props
 */
export default function StatCard({ label, value, description, icon }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900 dark:text-slate-100">{value}</p>
        </div>
        {icon ? <div className="h-12 w-12 rounded-3xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300 flex items-center justify-center">{icon}</div> : null}
      </div>
      {description ? <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
    </div>
  );
}
