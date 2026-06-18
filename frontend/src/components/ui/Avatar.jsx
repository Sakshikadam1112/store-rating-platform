/**
 * Avatar component
 * @param {{ src?: string, name?: string, size?: number, className?: string }} props
 */
export default function Avatar({ src, name = 'User', size = 40, className = '' }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((segment) => segment[0]?.toUpperCase())
    .join('');

  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-semibold text-slate-700 ${className} dark:bg-slate-800 dark:text-slate-100`}
      style={{ height: size, width: size }}
      aria-label={name}
    >
      {src ? <img src={src} alt={name} className="h-full w-full object-cover" /> : initials}
    </div>
  );
}
