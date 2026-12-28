import React from 'react';
import { Bell, CheckCircle2, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';
import { useNotifications } from '@/Core/Context/NotificationContext';
import './NotificationCenter.scss';

const TOAST_STYLES = {
  success: {
    box: 'border-emerald-200 bg-white text-slate-900',
    badge: 'bg-emerald-100 text-emerald-700',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600" />,
  },
  info: {
    box: 'border-lime-200 bg-white text-slate-900',
    badge: 'bg-lime-100 text-lime-700',
    icon: <Info className="w-4 h-4 text-lime-600" />,
  },
  warning: {
    box: 'border-amber-200 bg-white text-slate-900',
    badge: 'bg-amber-100 text-amber-700',
    icon: <AlertTriangle className="w-4 h-4 text-amber-600" />,
  },
  error: {
    box: 'border-red-200 bg-white text-slate-900',
    badge: 'bg-red-100 text-red-700',
    icon: <AlertCircle className="w-4 h-4 text-red-600" />,
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="eco-toast-stack fixed top-20 right-4 z-[60] flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.variant];
        return (
          <div
            key={toast.id}
            className={`eco-toast-stack__item rounded-2xl border shadow-xl p-3.5 flex items-start gap-3 ${style.box}`}
          >
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${style.badge}`}>
              {toast.channel ? <Bell className="w-4 h-4" /> : style.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-extrabold truncate">{toast.title}</p>
                {toast.channel && (
                  <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                    {toast.channel}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-snug">{toast.body}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
