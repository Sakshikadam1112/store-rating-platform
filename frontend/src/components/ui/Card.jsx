/**
 * Card component
 * @param {{ title?: string, description?: string, children: React.ReactNode, footer?: React.ReactNode, className?: string }} props
 */
export default function Card({ title, description, children, footer, className = '' }) {
  return (
    <div className={`rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950 ${className}`}>
      {title || description ? (
        <div className="mb-5">
          {title ? <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{title}</h3> : null}
          {description ? <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{description}</p> : null}
        </div>
      ) : null}
      <div>{children}</div>
      {footer ? <div className="mt-6 border-t border-slate-100 pt-4 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">{footer}</div> : null}
    </div>
  );
}
