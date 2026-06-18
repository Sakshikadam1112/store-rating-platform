import Toast from './Toast';

/**
 * ToastContainer component
 * @param {{ toasts: Array<{ id: string|number, message: string, type?: string }>, onDismiss: (id:string|number)=>void }} props
 */
export default function ToastContainer({ toasts = [], onDismiss }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => (
        <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => onDismiss(toast.id)} />
      ))}
    </div>
  );
}
