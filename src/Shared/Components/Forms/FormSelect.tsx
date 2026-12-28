import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import './Forms.scss';

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface FormSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  helperText?: string;
  requiredMark?: boolean;
  containerClassName?: string;
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  options,
  placeholder,
  error,
  helperText,
  requiredMark,
  id,
  className = '',
  containerClassName = '',
  ...rest
}) => {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={`eco-field w-full ${containerClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
        >
          {label}
          {requiredMark && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          id={selectId}
          aria-invalid={Boolean(error)}
          className={`eco-field__control w-full appearance-none pl-4 pr-10 py-3 rounded-xl border text-sm text-slate-900 cursor-pointer ${
            error
              ? 'eco-field__control--error border-red-400 bg-red-50/30'
              : 'border-slate-200 bg-slate-50/60'
          } ${className}`}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>
              {opt.label}
            </option>
          ))}
        </select>

        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>

      {error ? (
        <p role="alert" className="eco-field__error text-red-600 text-xs mt-1.5 font-medium">
          {error}
        </p>
      ) : (
        helperText && <p className="text-slate-400 text-xs mt-1.5">{helperText}</p>
      )}
    </div>
  );
};
