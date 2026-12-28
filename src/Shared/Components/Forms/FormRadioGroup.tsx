import React from 'react';
import './Forms.scss';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  icon?: React.ReactNode;
}

export interface FormRadioGroupProps {
  label?: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  error?: string;
  columns?: 1 | 2 | 3;
  className?: string;
}

export const FormRadioGroup: React.FC<FormRadioGroupProps> = ({
  label,
  name,
  value,
  onChange,
  options,
  error,
  columns = 2,
  className = '',
}) => {
  const gridCols =
    columns === 1
      ? 'grid-cols-1'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div className={`eco-field w-full ${className}`}>
      {label && (
        <p className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
          {label}
        </p>
      )}

      <div className={`grid ${gridCols} gap-3`}>
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <label
              key={opt.value}
              className={`eco-field__radio-card flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${
                active
                  ? 'eco-field__radio-card--active border-lime-600'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name={name}
                value={opt.value}
                checked={active}
                onChange={() => onChange(opt.value)}
                className="mt-0.5 accent-lime-600 cursor-pointer"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    {opt.icon}
                    {opt.label}
                  </span>
                  {opt.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-100 text-lime-800 shrink-0">
                      {opt.badge}
                    </span>
                  )}
                </div>
                {opt.description && (
                  <p className="text-xs text-slate-500 mt-0.5">{opt.description}</p>
                )}
              </div>
            </label>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="eco-field__error text-red-600 text-xs mt-1.5 font-medium">
          {error}
        </p>
      )}
    </div>
  );
};
