/**
 * Badge component
 * @param {{ label: string, type?: string }} props
 */
export default function Badge({ label, type = 'user' }) {
  const colors = {
    admin: 'bg-purple-500 text-white',
    user: 'bg-blue-500 text-white',
    owner: 'bg-amber-500 text-slate-950',
    active: 'bg-emerald-500 text-slate-950',
  };
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${colors[type] || colors.user}`}>
      {label}
    </span>
  );
}
