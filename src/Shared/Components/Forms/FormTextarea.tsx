import React, { useId } from 'react';
import './Forms.scss';

export interface FormTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  requiredMark?: boolean;
  maxCount?: number;
  containerClassName?: string;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  error,
  helperText,
  requiredMark,
  maxCount,
  id,
  value = '',
  rows = 4,
  className = '',
  containerClassName = '',
  ...rest
}) => {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const charCount = typeof value === 'string' ? value.length : String(value ?? '').length;

  return (
    <div className={`eco-field w-full ${containerClassName}`}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            {label}
            {requiredMark && <span className="text-red-500 ml-0.5">*</span>}
          </label>
        )}
        {maxCount !== undefined && (
          <span className="text-[11px] font-medium text-slate-400">
            {charCount}/{maxCount}
          </span>
        )}
      </div>

      <textarea
        id={textareaId}
        rows={rows}
        value={value}
        aria-invalid={Boolean(error)}
        className={`eco-field__control w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 resize-y ${
          error
            ? 'eco-field__control--error border-red-400 bg-red-50/30'
            : 'border-slate-200 bg-slate-50/60'
        } ${className}`}
        {...rest}
      />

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
