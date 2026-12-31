import React, { useId } from 'react';
import { DropdownSelect, type DropdownOption } from './DropdownSelect';
import './Forms.scss';

export type SelectOption = DropdownOption;

export interface FormSelectProps {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  helperText?: string;
  requiredMark?: boolean;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  options,
  placeholder,
  error,
  helperText,
  requiredMark,
  id,
  name,
  value,
  defaultValue,
  disabled,
  className = '',
  containerClassName = '',
  onChange,
  onBlur,
}) => {
  const generatedId = useId();
  const selectId = id || generatedId;
  const labelId = `${selectId}-label`;

  return (
    <div className={`eco-field w-full ${containerClassName}`}>
      {label && (
        <label
          id={labelId}
          htmlFor={selectId}
          className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
        >
          {label}
          {requiredMark && <span className="text-red-500 ml-0.5">*</span>}
        </label>
      )}

      <DropdownSelect
        id={selectId}
        name={name}
        value={value}
        defaultValue={defaultValue}
        options={options}
        onValueChange={(nextValue) => onChange?.(nextValue)}
        onBlur={onBlur}
        placeholder={placeholder ?? options.find((option) => option.value === '')?.label}
        ariaLabel={label ? undefined : name ?? 'Select an option'}
        ariaLabelledBy={label ? labelId : undefined}
        disabled={disabled}
        invalid={Boolean(error)}
        className={`eco-field__control ${className}`}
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
