import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import './Alert.scss';

export type AlertVariant = 'success' | 'error' | 'warning' | 'info';

export interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
  action?: React.ReactNode;
  className?: string;
}

const ALERT_STYLES: Record<AlertVariant, { wrapper: string; icon: React.ReactNode }> = {
  success: {
    wrapper: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />,
  },
  error: {
    wrapper: 'bg-red-50 border-red-200 text-red-800',
    icon: <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />,
  },
  warning: {
    wrapper: 'bg-amber-50 border-amber-200 text-amber-900',
    icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />,
  },
  info: {
    wrapper: 'bg-sky-50 border-sky-200 text-sky-900',
    icon: <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />,
  },
};

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  onDismiss,
  action,
  className = '',
}) => {
  const style = ALERT_STYLES[variant];

  return (
    <div
      role="alert"
      className={`eco-alert rounded-xl border px-4 py-3 text-xs sm:text-sm flex items-start justify-between gap-3 ${style.wrapper} ${className}`}
    >
      <div className="flex items-start gap-2.5 flex-1 min-w-0">
        {style.icon}
        <div className="space-y-0.5 flex-1 min-w-0">
          {title && <p className="font-bold">{title}</p>}
          <div className="font-medium leading-relaxed">{children}</div>
          {action && <div className="pt-1">{action}</div>}
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="opacity-65 hover:opacity-100 cursor-pointer p-0.5 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
