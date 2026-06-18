/**
 * EmptyState component
 * @param {{ icon?: React.ReactNode, heading: string, description: string, action?: React.ReactNode }} props
 */
export default function EmptyState({ icon, heading, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-8 py-16 text-center text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
      {icon ? <div className="mb-4 text-brand-500">{icon}</div> : null}
      <h3 className="mb-2 text-xl font-semibold">{heading}</h3>
      <p className="mb-6 max-w-xl text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
