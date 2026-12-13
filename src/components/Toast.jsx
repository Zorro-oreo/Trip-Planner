import { useEffect } from 'react';
import { useTrip } from '../context/tripContext.js';

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const color = toast.type === 'error' ? 'bg-red-700' : 'bg-slate-800';

  return (
    <div
      className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-white shadow-lg ${color}`}
    >
      <span>{toast.message}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="ml-auto rounded px-1 hover:bg-white/20"
      >
        <span aria-hidden="true">✕</span>
      </button>
    </div>
  );
}

export default function Toast() {
  const { toasts, dismissToast } = useTrip();

  return (
    <div aria-live="polite" className="fixed right-4 bottom-4 z-50 flex w-80 flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
