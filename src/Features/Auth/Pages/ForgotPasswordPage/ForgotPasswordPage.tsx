import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '@/Core/Services/auth.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Alert, Button, FORM_SCHEMAS, FormInput, useForm } from '@/Shared';
import './ForgotPasswordPage.scss';

export function ForgotPasswordPage() {
  const { values, errors, handleChange, handleBlur, validateAll, resetForm } = useForm({
    initialValues: { email: '' },
    schema: FORM_SCHEMAS.forgotPassword,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError('');
    setSuccessMessage('');

    if (!validateAll()) return;

    setIsSubmitting(true);
    try {
      const msg = await authService.forgotPassword({ email: values.email.trim() });
      setSuccessMessage(
        msg || 'Password reset instructions have been sent to your email address.',
      );
      resetForm();
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="eco-forgot min-h-[calc(100vh-4rem)] w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      <div className="eco-forgot__brand lg:col-span-5 p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-bold text-lime-800 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-lime-600" />
            ACCOUNT RECOVERY
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-6 leading-tight">
            Forgot Your <br />
            <span className="text-lime-700">Account Password?</span>
          </h2>

          <p className="text-slate-700 text-sm sm:text-base mt-4 leading-relaxed max-w-md">
            Enter the email address linked to your Ecolife account and we&apos;ll send you
            a secure password reset link or token.
          </p>
        </div>

        <div className="space-y-3 mt-10">
          {[
            'Enter your registered Ecolife email address',
            'Check your inbox (and spam folder) for reset instructions',
            'Set a new password and get back to shopping fresh',
          ].map((step, index) => (
            <div
              key={step}
              className="flex items-center gap-3 bg-white/75 backdrop-blur-sm px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 shadow-sm"
            >
              <span className="w-6 h-6 rounded-full bg-lime-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {index + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <div className="w-12 h-12 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Reset Password
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              Enter your email address below to receive a password reset link.
            </p>
          </div>

          {apiError && (
            <Alert variant="error" className="mb-6" onDismiss={() => setApiError('')}>
              {apiError}
            </Alert>
          )}

          {successMessage && (
            <Alert
              variant="success"
              className="mb-6"
              action={
                <Link
                  to="/reset-password"
                  className="text-xs font-bold text-emerald-800 underline"
                >
                  Already have a reset token? Reset password now →
                </Link>
              }
            >
              {successMessage}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <FormInput
              id="email"
              name="email"
              type="email"
              label="Email Address"
              requiredMark
              autoComplete="email"
              placeholder="user@example.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
            />

            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isSubmitting}
              loadingText="Sending Reset Link..."
            >
              Send Reset Link
            </Button>

            <div className="flex items-center justify-between text-sm text-slate-600 pt-2">
              <Link
                to="/login"
                className="font-semibold text-slate-600 hover:text-lime-700 transition flex items-center gap-1"
              >
                <span>←</span> Back to Sign In
              </Link>
              <Link
                to="/reset-password"
                className="font-bold text-lime-700 hover:text-lime-800 hover:underline transition"
              >
                Have a token?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
