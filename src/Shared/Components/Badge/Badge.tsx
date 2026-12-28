import React from 'react';
import './Badge.scss';

export type BadgeVariant = 'lime' | 'emerald' | 'red' | 'amber' | 'slate' | 'sky' | 'rose';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  lime: 'bg-lime-100 text-lime-800 border-lime-200',
  emerald: 'bg-emerald-600 text-white border-emerald-600',
  red: 'bg-red-500 text-white border-red-500',
  amber: 'bg-amber-100 text-amber-800 border-amber-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  sky: 'bg-sky-100 text-sky-800 border-sky-200',
  rose: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'lime',
  icon,
  className = '',
}) => (
  <span
    className={`eco-badge inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${BADGE_CLASSES[variant]} ${className}`}
  >
    {icon}
    <span>{children}</span>
  </span>
);
