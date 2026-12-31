import { useCallback, useState, type ChangeEvent, type FocusEvent } from 'react';
import {
  validateField,
  validateForm,
  type FormErrors,
  type FormSchema,
} from '@/Shared/Validation/formValidation';

export interface UseFormOptions<TValues extends Record<string, string>> {
  initialValues: TValues;
  schema: FormSchema<TValues>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export function useForm<TValues extends Record<string, string>>({
  initialValues,
  schema,
  validateOnChange = true,
  validateOnBlur = true,
}: UseFormOptions<TValues>) {
  const [values, setValues] = useState<TValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors<TValues>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof TValues, boolean>>>({});

  const validateSingle = useCallback(
    (name: keyof TValues, value: string, nextValues: TValues) => {
      const msg = validateField(value, schema[name], nextValues);
      setErrors((prev) => {
        if (prev[name] === msg) return prev;
        const copy = { ...prev };
        if (msg) copy[name] = msg;
        else delete copy[name];
        return copy;
      });
      return msg;
    },
    [schema],
  );

  const setFieldValue = useCallback(
    (name: keyof TValues, value: string) => {
      setValues((prev) => {
        const next = { ...prev, [name]: value };
        if (validateOnChange && (touched[name] || errors[name])) {
          validateSingle(name, value, next);
        }
        return next;
      });
    },
    [errors, touched, validateOnChange, validateSingle],
  );

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const name = e.target.name as keyof TValues;
      const value = e.target.value;
      setFieldValue(name, value);
    },
    [setFieldValue],
  );

  const handleFieldBlur = useCallback(
    (name: keyof TValues) => {
      setTouched((prev) => ({ ...prev, [name]: true }));
      if (validateOnBlur) {
        validateSingle(name, values[name] ?? '', values);
      }
    },
    [validateOnBlur, validateSingle, values],
  );

  const handleBlur = useCallback(
    (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      handleFieldBlur(e.target.name as keyof TValues);
    },
    [handleFieldBlur],
  );

  const validateAll = useCallback((): boolean => {
    const allTouched: Partial<Record<keyof TValues, boolean>> = {};
    (Object.keys(values) as Array<keyof TValues>).forEach((k) => {
      allTouched[k] = true;
    });
    setTouched(allTouched);

    const result = validateForm(values, schema);
    setErrors(result.errors);
    return result.isValid;
  }, [schema, values]);

  const resetForm = useCallback(
    (nextValues?: TValues) => {
      setValues(nextValues ?? initialValues);
      setErrors({});
      setTouched({});
    },
    [initialValues],
  );

  const setFieldError = useCallback((name: keyof TValues, message?: string) => {
    setErrors((prev) => {
      const copy = { ...prev };
      if (message) copy[name] = message;
      else delete copy[name];
      return copy;
    });
  }, []);

  return {
    values,
    errors,
    touched,
    setValues,
    setFieldValue,
    setFieldError,
    handleChange,
    handleBlur,
    handleFieldBlur,
    validateAll,
    resetForm,
  };
}
