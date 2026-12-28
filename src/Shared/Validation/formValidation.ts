/**
 * Single-file centralized form validation engine & schema registry.
 * All form fields across the entire application (Auth, Checkout, Address,
 * Contact, Profile, Phone/Firebase Notifications, Newsletter) validate here.
 */

export interface ValidationRule<TValues extends Record<string, string> = Record<string, string>> {
  required?: boolean | string;
  minLength?: { value: number; message?: string };
  maxLength?: { value: number; message?: string };
  email?: boolean | string;
  phone?: boolean | string;
  pincode?: boolean | string;
  password?: boolean | string;
  strongPassword?: boolean | string;
  matchField?: { field: keyof TValues & string; message?: string };
  cardNumber?: boolean | string;
  cardExpiry?: boolean | string;
  cvv?: boolean | string;
  upiId?: boolean | string;
  numeric?: boolean | string;
  min?: { value: number; message?: string };
  max?: { value: number; message?: string };
  pattern?: { value: RegExp; message: string };
  custom?: (value: string, allValues: TValues) => string | undefined;
}

export type FormSchema<TValues extends Record<string, string>> = {
  [K in keyof TValues]?: ValidationRule<TValues>;
};

export type FormErrors<TValues extends Record<string, string>> = Partial<
  Record<keyof TValues, string>
>;

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: '' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  colorClass: string;
}

// --- Shared Regex Patterns ---
export const VALIDATION_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^(?:\+?\d{1,3}[\s-]?)?\d{10}$/,
  pincode: /^\d{5,6}$/,
  upiId: /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/,
  cardExpiry: /^(0[1-9]|1[0-2])\/(\d{2})$/,
  cvv: /^\d{3,4}$/,
  otp: /^\d{6}$/,
} as const;

/**
 * Computes password strength for strength meters in Register, ResetPassword & Settings.
 */
export function getPasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { score: 0, label: '', colorClass: 'bg-slate-200' };
  }

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', colorClass: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Fair', colorClass: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', colorClass: 'bg-lime-500' };
  return { score: 4, label: 'Strong', colorClass: 'bg-emerald-600' };
}

/**
 * Validates a single field value against its rule definition.
 */
export function validateField<TValues extends Record<string, string>>(
  rawValue: string,
  rules?: ValidationRule<TValues>,
  allValues?: TValues,
): string | undefined {
  if (!rules) return undefined;

  const value = rawValue ?? '';
  const trimmed = value.trim();

  if (rules.required) {
    if (!trimmed) {
      return typeof rules.required === 'string'
        ? rules.required
        : 'This field is required.';
    }
  }

  // Skip format checks if optional and empty
  if (!trimmed) {
    return undefined;
  }

  if (rules.minLength && trimmed.length < rules.minLength.value) {
    return (
      rules.minLength.message ??
      `Must be at least ${rules.minLength.value} characters.`
    );
  }

  if (rules.maxLength && trimmed.length > rules.maxLength.value) {
    return (
      rules.maxLength.message ??
      `Must be at most ${rules.maxLength.value} characters.`
    );
  }

  if (rules.email && !VALIDATION_PATTERNS.email.test(trimmed)) {
    return typeof rules.email === 'string'
      ? rules.email
      : 'Please enter a valid email address.';
  }

  if (rules.phone) {
    const normalizedPhone = trimmed.replace(/[\s()-]/g, '');
    if (!VALIDATION_PATTERNS.phone.test(normalizedPhone)) {
      return typeof rules.phone === 'string'
        ? rules.phone
        : 'Enter a valid 10-digit mobile number (e.g. +91 9876543210).';
    }
  }

  if (rules.pincode && !VALIDATION_PATTERNS.pincode.test(trimmed)) {
    return typeof rules.pincode === 'string'
      ? rules.pincode
      : 'Enter a valid 5 or 6 digit postal / PIN code.';
  }

  if (rules.password && value.length < 6) {
    return typeof rules.password === 'string'
      ? rules.password
      : 'Password must be at least 6 characters long.';
  }

  if (rules.strongPassword) {
    const hasLength = value.length >= 8;
    const hasUpperLower = /[A-Z]/.test(value) && /[a-z]/.test(value);
    const hasNumber = /\d/.test(value);
    if (!hasLength || !hasUpperLower || !hasNumber) {
      return typeof rules.strongPassword === 'string'
        ? rules.strongPassword
        : 'Use 8+ chars with uppercase, lowercase, and at least one number.';
    }
  }

  if (rules.matchField && allValues) {
    const targetVal = allValues[rules.matchField.field] ?? '';
    if (value !== targetVal) {
      return rules.matchField.message ?? 'Fields do not match.';
    }
  }

  if (rules.cardNumber) {
    const digits = trimmed.replace(/\s+/g, '');
    if (!/^\d{13,19}$/.test(digits)) {
      return typeof rules.cardNumber === 'string'
        ? rules.cardNumber
        : 'Enter a valid 13–19 digit card number.';
    }
  }

  if (rules.cardExpiry) {
    const match = VALIDATION_PATTERNS.cardExpiry.exec(trimmed);
    if (!match) {
      return typeof rules.cardExpiry === 'string'
        ? rules.cardExpiry
        : 'Use MM/YY format (e.g. 08/29).';
    }
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const now = new Date();
    const expiryDate = new Date(year, month, 0, 23, 59, 59);
    if (expiryDate < now) {
      return 'Card has expired.';
    }
  }

  if (rules.cvv && !VALIDATION_PATTERNS.cvv.test(trimmed)) {
    return typeof rules.cvv === 'string'
      ? rules.cvv
      : 'Enter a valid 3 or 4 digit CVV.';
  }

  if (rules.upiId && !VALIDATION_PATTERNS.upiId.test(trimmed)) {
    return typeof rules.upiId === 'string'
      ? rules.upiId
      : 'Enter a valid UPI ID (e.g. name@okaxis).';
  }

  if (rules.numeric && Number.isNaN(Number(trimmed))) {
    return typeof rules.numeric === 'string'
      ? rules.numeric
      : 'Please enter a valid number.';
  }

  if (rules.min !== undefined && Number(trimmed) < rules.min.value) {
    return rules.min.message ?? `Minimum value is ${rules.min.value}.`;
  }

  if (rules.max !== undefined && Number(trimmed) > rules.max.value) {
    return rules.max.message ?? `Maximum value is ${rules.max.value}.`;
  }

  if (rules.pattern && !rules.pattern.value.test(trimmed)) {
    return rules.pattern.message;
  }

  if (rules.custom && allValues) {
    return rules.custom(value, allValues);
  }

  return undefined;
}

/**
 * Validates an entire form object against a FormSchema.
 */
export function validateForm<TValues extends Record<string, string>>(
  values: TValues,
  schema: FormSchema<TValues>,
): { isValid: boolean; errors: FormErrors<TValues> } {
  const errors: FormErrors<TValues> = {};
  let isValid = true;

  (Object.keys(schema) as Array<keyof TValues>).forEach((field) => {
    const error = validateField(values[field] ?? '', schema[field], values);
    if (error) {
      errors[field] = error;
      isValid = false;
    }
  });

  return { isValid, errors };
}

// ============================================================================
// Centralized Form Schemas (Single Source of Truth)
// ============================================================================

export const FORM_SCHEMAS = {
  login: {
    email: {
      required: 'Email address is required.',
      email: 'Please enter a valid email address.',
    },
    password: {
      required: 'Password is required.',
    },
  } satisfies FormSchema<{ email: string; password: string }>,

  register: {
    fullName: {
      required: 'Full name is required.',
      minLength: { value: 2, message: 'Full name must be at least 2 characters.' },
      maxLength: { value: 80, message: 'Full name cannot exceed 80 characters.' },
    },
    email: {
      required: 'Email address is required.',
      email: 'Please enter a valid email address.',
    },
    password: {
      required: 'Password is required.',
      password: 'Password must be at least 6 characters.',
    },
    confirmPassword: {
      required: 'Please confirm your password.',
      matchField: { field: 'password', message: 'Passwords do not match.' },
    },
  } satisfies FormSchema<{
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }>,

  forgotPassword: {
    email: {
      required: 'Please enter your registered email address.',
      email: 'Please enter a valid email address.',
    },
  } satisfies FormSchema<{ email: string }>,

  resetPassword: {
    token: {
      required: 'Reset token is required.',
      minLength: { value: 6, message: 'Reset token appears too short.' },
    },
    newPassword: {
      required: 'New password is required.',
      password: 'New password must be at least 6 characters long.',
    },
    confirmPassword: {
      required: 'Please confirm your new password.',
      matchField: { field: 'newPassword', message: 'New password and confirm password do not match.' },
    },
  } satisfies FormSchema<{
    token: string;
    newPassword: string;
    confirmPassword: string;
  }>,

  contact: {
    fullName: {
      required: 'Your name is required.',
      minLength: { value: 2, message: 'Name must be at least 2 characters.' },
    },
    email: {
      required: 'Email address is required.',
      email: 'Please enter a valid email address.',
    },
    subject: {
      required: 'Subject is required.',
      minLength: { value: 3, message: 'Subject must be at least 3 characters.' },
    },
    message: {
      required: 'Message is required.',
      minLength: { value: 10, message: 'Please write at least 10 characters.' },
      maxLength: { value: 1000, message: 'Message cannot exceed 1000 characters.' },
    },
  } satisfies FormSchema<{
    fullName: string;
    email: string;
    subject: string;
    message: string;
  }>,

  address: {
    label: {
      required: 'Address label is required (e.g. Home, Work).',
    },
    recipientName: {
      required: 'Recipient full name is required.',
      minLength: { value: 2, message: 'Name must be at least 2 characters.' },
    },
    phone: {
      required: 'Mobile number is required for 10-min delivery updates.',
      phone: 'Enter a valid 10-digit mobile number.',
    },
    street: {
      required: 'House / Flat / Street address is required.',
      minLength: { value: 5, message: 'Please enter complete street details.' },
    },
    landmark: {
      maxLength: { value: 80, message: 'Landmark cannot exceed 80 characters.' },
    },
    city: {
      required: 'City is required.',
      minLength: { value: 2, message: 'Enter a valid city name.' },
    },
    pincode: {
      required: 'PIN / Postal code is required.',
      pincode: 'Enter a valid 5 or 6 digit PIN code.',
    },
  } satisfies FormSchema<{
    label: string;
    recipientName: string;
    phone: string;
    street: string;
    landmark: string;
    city: string;
    pincode: string;
  }>,

  cardPayment: {
    cardHolder: {
      required: 'Cardholder name is required.',
      minLength: { value: 2, message: 'Enter the full name on the card.' },
    },
    cardNumber: {
      required: 'Card number is required.',
      cardNumber: 'Enter a valid 13–19 digit card number.',
    },
    expiry: {
      required: 'Expiry date is required.',
      cardExpiry: 'Use MM/YY format.',
    },
    cvv: {
      required: 'CVV is required.',
      cvv: 'Enter 3 or 4 digit CVV.',
    },
  } satisfies FormSchema<{
    cardHolder: string;
    cardNumber: string;
    expiry: string;
    cvv: string;
  }>,

  upiPayment: {
    upiId: {
      required: 'UPI ID is required.',
      upiId: 'Enter a valid UPI ID (e.g. yourname@okicici).',
    },
  } satisfies FormSchema<{ upiId: string }>,

  phoneNotification: {
    phone: {
      required: 'Phone number is required to receive SMS & WhatsApp alerts.',
      phone: 'Include country code or 10 digits (e.g. +91 9876543210).',
    },
  } satisfies FormSchema<{ phone: string }>,

  otpCode: {
    otp: {
      required: 'Enter the 6-digit OTP code.',
      pattern: { value: VALIDATION_PATTERNS.otp, message: 'OTP must be exactly 6 digits.' },
    },
  } satisfies FormSchema<{ otp: string }>,

  profile: {
    fullName: {
      required: 'Full name is required.',
      minLength: { value: 2, message: 'Full name must be at least 2 characters.' },
    },
    email: {
      required: 'Email address is required.',
      email: 'Please enter a valid email address.',
    },
    phone: {
      phone: 'Enter a valid 10-digit mobile number.',
    },
  } satisfies FormSchema<{
    fullName: string;
    email: string;
    phone: string;
  }>,

  changePassword: {
    currentPassword: {
      required: 'Current password is required.',
    },
    newPassword: {
      required: 'New password is required.',
      strongPassword: 'Use 8+ chars with uppercase, lowercase, and a number.',
    },
    confirmPassword: {
      required: 'Please confirm your new password.',
      matchField: { field: 'newPassword', message: 'Passwords do not match.' },
    },
  } satisfies FormSchema<{
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }>,

  newsletter: {
    email: {
      required: 'Please enter your email address.',
      email: 'Please enter a valid email address.',
    },
  } satisfies FormSchema<{ email: string }>,

  pincodeLookup: {
    pincode: {
      required: 'Enter your area PIN code.',
      pincode: 'Enter a valid 5 or 6 digit PIN code.',
    },
  } satisfies FormSchema<{ pincode: string }>,
};
