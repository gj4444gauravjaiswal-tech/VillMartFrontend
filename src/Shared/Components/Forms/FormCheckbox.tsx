import React, { useId } from 'react';
import './Forms.scss';

export interface FormCheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  error?: string;
  variant?: 'checkbox' | 'switch';
  containerClassName?: string;
}

export const FormCheckbox: React.FC<FormCheckboxProps> = ({
  label,
  description,
  error,
  variant = 'checkbox',
  checked = false,
  id,
  className = '',
  containerClassName = '',
  ...rest
}) => {
  const generatedId = useId();
  const checkboxId = id || generatedId;

  if (variant === 'switch') {
    return (
      <div className={`eco-field ${containerClassName}`}>
        <label
          htmlFor={checkboxId}
          className="flex items-center justify-between gap-4 cursor-pointer select-none"
        >
          <div>
            <span className="block text-sm font-semibold text-slate-800">{label}</span>
            {description && (
              <span className="block text-xs text-slate-500 mt-0.5">{description}</span>
            )}
          </div>
          <div className="relative inline-flex items-center shrink-0">
            <input
              id={checkboxId}
              type="checkbox"
              checked={checked}
              className="sr-only peer"
              {...rest}
            />
            <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-lime-600 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:after:translate-x-5" />
          </div>
        </label>
        {error && (
          <p role="alert" className="eco-field__error text-red-600 text-xs mt-1 font-medium">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`eco-field ${containerClassName}`}>
      <label
        htmlFor={checkboxId}
        className={`flex items-start gap-2.5 cursor-pointer select-none ${className}`}
      >
        <input
          id={checkboxId}
          type="checkbox"
          checked={checked}
          className="mt-0.5 w-4 h-4 rounded border-slate-300 text-lime-600 focus:ring-lime-500 accent-lime-600 cursor-pointer"
          {...rest}
        />
        <div>
          <span className="block text-sm font-medium text-slate-700">{label}</span>
          {description && (
            <span className="block text-xs text-slate-500 mt-0.5">{description}</span>
          )}
        </div>
      </label>
      {error && (
        <p role="alert" className="eco-field__error text-red-600 text-xs mt-1 font-medium">
          {error}
        </p>
      )}
    </div>
  );
};
