import React from 'react';
import './EmptyState.scss';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => (
  <div
    className={`eco-empty rounded-3xl border border-slate-100 p-8 sm:p-12 text-center flex flex-col items-center justify-center gap-3 ${className}`}
  >
    <div className="w-16 h-16 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center mb-1">
      {icon}
    </div>
    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{title}</h3>
    <p className="text-xs sm:text-sm text-slate-500 max-w-md leading-relaxed">
      {description}
    </p>
    {action && <div className="pt-2">{action}</div>}
  </div>
);
