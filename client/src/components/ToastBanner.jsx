import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className={`toast-banner ${isError ? 'toast-banner--error' : 'toast-banner--success'}`} role="status">
      <div className="toast-banner__content">
        {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
        <span>{toast.message}</span>
      </div>
      <button
        type="button"
        className="toast-banner__close"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  );
}
