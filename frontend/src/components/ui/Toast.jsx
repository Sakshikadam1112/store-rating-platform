export default function Toast({ message, type = 'info', onClose }) {
  const styleMap = {
    success: 'bg-emerald-500 text-white',
    error: 'bg-rose-500 text-white',
    warning: 'bg-amber-500 text-slate-950',
    info: 'bg-slate-800 text-white',
  };

  return (
    <div className={`flex w-full max-w-sm items-center justify-between gap-4 rounded-3xl px-4 py-3 shadow-lg ${styleMap[type]}`} role="status" aria-live="polite">
      <p className="text-sm font-medium">{message}</p>
      <button type="button" onClick={onClose} className="text-sm font-semibold opacity-80 transition hover:opacity-100">
        Close
      </button>
    </div>
  );
}
