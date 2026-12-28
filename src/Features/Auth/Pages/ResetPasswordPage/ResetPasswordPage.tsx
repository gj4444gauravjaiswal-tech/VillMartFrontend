import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '@/Core/Services/auth.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Alert, Button, FORM_SCHEMAS, FormInput, useForm } from '@/Shared';
import './ResetPasswordPage.scss';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlToken = searchParams.get('token') || '';

  const { values, errors, setFieldValue, handleChange, handleBlur, validateAll } = useForm({
    initialValues: {
      token: urlToken,
      newPassword: '',
      confirmPassword: '',
    },
    schema: FORM_SCHEMAS.resetPassword,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (urlToken) setFieldValue('token', urlToken);
  }, [setFieldValue, urlToken]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError('');
    setSuccessMessage('');

    if (!validateAll()) return;

    setIsSubmitting(true);
    try {
      const msg = await authService.resetPassword({
        token: values.token.trim(),
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });

      setSuccessMessage(
        msg || 'Your password has been reset successfully! Redirecting to Sign In...',
      );
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 2000);
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="eco-reset min-h-[calc(100vh-4rem)] w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      <div className="eco-reset__brand lg:col-span-5 p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-bold text-lime-800 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-lime-600" />
            ACCOUNT SECURITY
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-6 leading-tight">
            Create a New <br />
            <span className="text-lime-700">Strong Password</span>
          </h2>

          <p className="text-slate-700 text-sm sm:text-base mt-4 leading-relaxed max-w-md">
            Choose a strong, unique password to keep your Ecolife organic orders, saved
            addresses, and account details protected.
          </p>
        </div>

        <div className="space-y-3 mt-10">
          {[
            'Use at least 8 characters with uppercase & lowercase letters',
            'Include at least one number and special symbol (@, #, $)',
            'Avoid reusing passwords from other websites',
          ].map((tip) => (
            <div
              key={tip}
              className="flex items-center gap-3 bg-white/75 backdrop-blur-sm px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 shadow-sm"
            >
              <span className="w-5 h-5 rounded-full bg-lime-600 text-white flex items-center justify-center text-xs shrink-0">
                ✓
              </span>
              <span>{tip}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-7">
            <div className="w-12 h-12 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center mb-4">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Set New Password
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              Enter your reset token and choose a new password for your account.
            </p>
          </div>

          {!urlToken && !apiError && !successMessage && (
            <Alert
              variant="warning"
              className="mb-5"
              action={
                <Link to="/forgot-password" className="text-xs font-bold underline">
                  Request a new reset link →
                </Link>
              }
            >
              Opened without an email link? Paste your token below or request a new one.
            </Alert>
          )}

          {apiError && (
            <Alert variant="error" className="mb-5" onDismiss={() => setApiError('')}>
              {apiError}
            </Alert>
          )}

          {successMessage && (
            <Alert variant="success" className="mb-5">
              {successMessage}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormInput
              id="token"
              name="token"
              label="Reset Token"
              requiredMark
              placeholder="Paste your password reset token"
              value={values.token}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.token}
              className="font-mono"
            />

            <FormInput
              id="newPassword"
              name="newPassword"
              type="password"
              label="New Password"
              requiredMark
              showPasswordToggle
              showPasswordStrength
              autoComplete="new-password"
              placeholder="Enter new password"
              value={values.newPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.newPassword}
            />

            <FormInput
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              label="Confirm New Password"
              requiredMark
              showPasswordToggle
              autoComplete="new-password"
              placeholder="Re-enter new password"
              value={values.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.confirmPassword}
            />

            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isSubmitting}
              loadingText="Updating Password..."
              className="mt-2"
            >
              Reset Password
            </Button>

            <div className="flex items-center justify-between text-sm text-slate-600 pt-2">
              <Link
                to="/login"
                className="font-semibold text-slate-600 hover:text-lime-700 transition flex items-center gap-1"
              >
                <span>←</span> Back to Sign In
              </Link>
              <Link
                to="/forgot-password"
                className="font-bold text-lime-700 hover:text-lime-800 hover:underline transition"
              >
                Resend token
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
