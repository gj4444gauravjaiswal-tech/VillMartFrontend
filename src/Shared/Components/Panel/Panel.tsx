import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, RefreshCw, Search } from 'lucide-react';
import { Button } from '../Button';
import { Modal } from '../Modal';
import { Alert } from '../Alert';
import { humanize } from './format';
import './Panel.scss';

export type Tone = 'lime' | 'emerald' | 'amber' | 'sky' | 'rose' | 'violet' | 'slate';

const TONES: Record<Tone, string> = {
  lime: 'bg-lime-100 text-lime-700',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber: 'bg-amber-100 text-amber-700',
  sky: 'bg-sky-100 text-sky-700',
  rose: 'bg-rose-100 text-rose-700',
  violet: 'bg-violet-100 text-violet-700',
  slate: 'bg-slate-100 text-slate-600',
};

/* ------------------------------------------------------------ Headers */

export const PageHeader: React.FC<{
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ icon, title, subtitle, actions }) => (
  <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div className="flex items-center gap-3.5 min-w-0">
      <span className="eco-panel__header-icon">{icon}</span>
      <div className="min-w-0">
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </header>
);

export const HeroBanner: React.FC<{
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}> = ({ eyebrow, title, subtitle, actions }) => (
  <section className="eco-panel__hero">
    <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
      <div>
        <span className="inline-block text-[11px] font-bold uppercase tracking-widest bg-white/15 px-3 py-1 rounded-full">
          {eyebrow}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-3">{title}</h1>
        <p className="text-sm text-lime-50/90 mt-1.5 max-w-xl">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  </section>
);

/** Button-looking link for use on top of the hero banner. */
export const HeroLink: React.FC<{ to: string; children: React.ReactNode; ghost?: boolean }> = ({
  to,
  children,
  ghost,
}) => (
  <Link
    to={to}
    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
      ghost ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-amber-400 hover:bg-amber-300 text-slate-900'
    }`}
  >
    {children}
  </Link>
);

/* ------------------------------------------------------------ Cards */

export const StatCard: React.FC<{
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
  tone?: Tone;
  hint?: string;
  to?: string;
  loading?: boolean;
}> = ({ label, value, icon, tone = 'lime', hint, to, loading }) => {
  const body = (
    <>
      <span className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] sm:text-xs font-bold text-slate-500">{label}</p>
        {loading ? (
          <span className="eco-panel__skeleton block h-7 w-16 mt-1" />
        ) : (
          <p className="text-xl sm:text-2xl font-extrabold text-slate-900 break-words">{value}</p>
        )}
        {hint && <p className="text-[11px] text-slate-400 mt-0.5">{hint}</p>}
      </div>
    </>
  );
  const cls = 'eco-panel__card flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 sm:p-5';
  return to ? (
    <Link to={to} className={`${cls} eco-panel__card--hover`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
};

export const Card: React.FC<{
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, actions, className = '', children }) => (
  <section className={`eco-panel__card p-5 sm:p-6 space-y-4 ${className}`}>
    {(title || actions) && (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {title && <h2 className="text-base font-extrabold text-slate-900">{title}</h2>}
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {actions}
      </div>
    )}
    {children}
  </section>
);

export const Empty: React.FC<{ title: string; hint?: string; action?: React.ReactNode }> = ({
  title,
  hint,
  action,
}) => (
  <div className="py-10 px-4 text-center">
    <p className="text-sm font-extrabold text-slate-800">{title}</p>
    {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const CardSkeletons: React.FC<{ count?: number }> = ({ count = 4 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <span key={i} className="eco-panel__skeleton h-32" />
    ))}
  </div>
);

export const LoadError: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) =>
  message ? (
    <Alert
      variant="warning"
      title="Could not load data"
      action={
        <Button size="xs" variant="outline" leftIcon={<RefreshCw className="w-3.5 h-3.5" />} onClick={onRetry}>
          Retry
        </Button>
      }
    >
      {message}
    </Alert>
  ) : null;

/* ------------------------------------------------------------ Controls */

export const SearchInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}> = ({ value, onChange, placeholder }) => (
  <div className="relative w-full sm:w-64">
    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
    <input
      type="search"
      aria-label={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="eco-panel__control w-full pl-9 pr-3"
    />
  </div>
);

export const FilterTabs: React.FC<{
  value: string;
  onChange: (value: string) => void;
  options: string[];
  allLabel?: string;
}> = ({ value, onChange, options, allLabel = 'All' }) => (
  <div className="eco-panel__tabs">
    {['', ...options].map((opt) => (
      <button
        key={opt || 'all'}
        type="button"
        aria-pressed={value === opt}
        onClick={() => onChange(opt)}
        className={value === opt ? 'is-active' : ''}
      >
        {opt ? humanize(opt) : allLabel}
      </button>
    ))}
  </div>
);

const STATUS_TONES: Record<string, Tone> = {
  approved: 'emerald', active: 'emerald', paid: 'emerald', delivered: 'emerald', verified: 'emerald',
  pending: 'amber', placed: 'amber',
  confirmed: 'sky', packed: 'violet', outfordelivery: 'lime',
  rejected: 'rose', blocked: 'rose', cancelled: 'rose', failed: 'rose', suspended: 'rose',
};

export const StatusPill: React.FC<{ status: string; label?: string }> = ({ status, label }) => (
  <span
    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
      TONES[STATUS_TONES[status.toLowerCase().replace(/[_\s]/g, '')] ?? 'slate']
    }`}
  >
    <span className="w-1.5 h-1.5 rounded-full bg-current" />
    {label ?? humanize(status)}
  </span>
);

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}> = ({ open, title, message, confirmLabel = 'Delete', onCancel, onConfirm }) => {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
      onCancel();
    }
  };
  return (
    <Modal isOpen={open} onClose={onCancel} title={title} size="sm">
      <p className="text-sm text-slate-600">{message}</p>
      <div className="flex justify-end gap-2.5 mt-6">
        <Button size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" variant="danger" isLoading={busy} onClick={() => void run()}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

export const ImagePicker: React.FC<{
  label: string;
  file: File | null;
  currentUrl?: string | null;
  onChange: (file: File | null) => void;
}> = ({ label, file, currentUrl, onChange }) => {
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const src = preview ?? currentUrl;
  return (
    <label className="eco-panel__upload">
      {src ? (
        <img src={src} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0" />
      ) : (
        <span className="w-14 h-14 rounded-xl bg-lime-100 text-lime-700 flex items-center justify-center shrink-0">
          <ImagePlus className="w-5 h-5" />
        </span>
      )}
      <span className="min-w-0">
        <span className="block text-xs font-bold text-slate-800">{label}</span>
        <span className="block text-[11px] text-slate-500 truncate">{file?.name ?? 'Click to choose an image'}</span>
      </span>
      <input type="file" accept="image/*" className="sr-only" onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    </label>
  );
};
