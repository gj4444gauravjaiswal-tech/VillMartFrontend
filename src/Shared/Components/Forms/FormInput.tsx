import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { getPasswordStrength } from '@/Shared/Validation/formValidation';
import './Forms.scss';

export interface FormInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  requiredMark?: boolean;
  leftIcon?: React.ReactNode;
  prefixText?: string;
  rightSlot?: React.ReactNode;
  showPasswordToggle?: boolean;
  showPasswordStrength?: boolean;
  labelAction?: React.ReactNode;
  containerClassName?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  helperText,
  requiredMark,
  leftIcon,
  prefixText,
  rightSlot,
  showPasswordToggle = false,
  showPasswordStrength = false,
  labelAction,
  type = 'text',
  id,
  value = '',
  className = '',
  containerClassName = '',
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [showPassword, setShowPassword] = useState(false);

  const isPasswordType = type === 'password';
  const resolvedType = isPasswordType && showPassword ? 'text' : type;
  const stringValue = typeof value === 'string' ? value : String(value ?? '');
  const strength = showPasswordStrength ? getPasswordStrength(stringValue) : null;

  const hasRightControls = isPasswordType || showPasswordToggle || Boolean(rightSlot);

  return (
    <div className={`eco-field w-full ${containerClassName}`}>
      {(label || labelAction) && (
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {label && (
            <label
              htmlFor={inputId}
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              {label}
              {requiredMark && <span className="text-red-500 ml-0.5">*</span>}
            </label>
          )}
          {labelAction}
        </div>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}

        {prefixText && (
          <span className="absolute left-3.5 text-xs font-bold text-slate-500 border-r border-slate-200 pr-2.5 select-none">
            {prefixText}
          </span>
        )}

        <input
          id={inputId}
          type={resolvedType}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`eco-field__control w-full py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 ${
            leftIcon ? 'pl-10' : prefixText ? 'pl-16' : 'pl-4'
          } ${hasRightControls ? 'pr-12' : 'pr-4'} ${
            error
              ? 'eco-field__control--error border-red-400 bg-red-50/30'
              : 'border-slate-200 bg-slate-50/60'
          } ${className}`}
          {...rest}
        />

        {(isPasswordType || showPasswordToggle) && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3.5 text-slate-500 hover:text-lime-700 transition cursor-pointer p-1"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        )}

        {!isPasswordType && !showPasswordToggle && rightSlot && (
          <div className="absolute right-3 flex items-center">{rightSlot}</div>
        )}
      </div>

      {showPasswordStrength && stringValue.length > 0 && strength && (
        <div className="mt-2">
          <div className="flex gap-1.5 h-1.5">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`flex-1 rounded-full transition-all ${
                  step <= strength.score ? strength.colorClass : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Strength: <span className="font-semibold text-slate-700">{strength.label}</span>
          </p>
        </div>
      )}

      {error ? (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="eco-field__error text-red-600 text-xs mt-1.5 font-medium"
        >
          {error}
        </p>
      ) : (
        helperText && <p className="text-slate-400 text-xs mt-1.5">{helperText}</p>
      )}
    </div>
  );
};
