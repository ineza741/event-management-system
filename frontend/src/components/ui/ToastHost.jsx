import { CheckCircle2, X, XCircle } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';

export default function ToastHost() {
  const { toasts, removeToast } = useAppData();
  return (
    <div className="toast-host">
      {toasts.map((toast) => {
        const Icon = toast.type === 'error' ? XCircle : CheckCircle2;
        return (
          <div className={`toast toast-${toast.type}`} key={toast.id}>
            <Icon size={18} />
            <span>{toast.message}</span>
            <button onClick={() => removeToast(toast.id)} aria-label="Dismiss notification">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
