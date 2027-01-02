import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/Core/Context/useAuth';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { dashboardPathFor } from '@/Core/Utils/role.util';
import { Alert, Button, FORM_SCHEMAS, FormInput, useForm } from '@/Shared';
import './LoginPage.scss';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { values, errors, handleChange, handleBlur, validateAll } = useForm({
    initialValues: { email: '', password: '' },
    schema: FORM_SCHEMAS.login,
  });

  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError('');
    if (!validateAll()) return;

    setIsSubmitting(true);
    try {
      const user = await login({
        email: values.email.trim(),
        password: values.password,
      });
      const from = (location.state as { from?: { pathname: string } } | null)?.from
        ?.pathname;
      const dashboardPath = dashboardPathFor(user.role);
      const roleBasePath = dashboardPath.slice(0, dashboardPath.lastIndexOf('/'));
      const destination =
        from && (from === roleBasePath || from.startsWith(`${roleBasePath}/`))
          ? from
          : dashboardPath;
      navigate(destination, { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  }

  return (
    <div className="eco-login min-h-[calc(100vh-4rem)] w-full grid grid-cols-1 lg:grid-cols-12 bg-white">
      <div className="eco-login__brand lg:col-span-5 p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-bold text-lime-800 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-lime-600" />
            VILLAGEMART QUICK COMMERCE
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-6 leading-tight">
            Welcome Back to <br />
            <span className="text-lime-700">VillageMart</span> Express
          </h2>

          <p className="text-slate-700 text-sm sm:text-base mt-4 leading-relaxed max-w-md">
            Sign in as a Customer, Shopkeeper, Delivery Partner, or Admin to manage orders,
            products, and 10-minute doorstep deliveries.
          </p>
        </div>

        <div className="space-y-3 mt-10">
          {[
            'Free delivery above ₹149 (₹20 delivery below ₹149)',
            'Razorpay instant UPI/Card payments & live tracking',
            'Multi-vendor shopkeeper dashboard & order notifications',
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-3 bg-white/75 backdrop-blur-sm px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 shadow-sm"
            >
              <span className="w-5 h-5 rounded-full bg-lime-600 text-white flex items-center justify-center text-xs shrink-0">
                ✓
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 lg:p-16 bg-white">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Sign In to VillageMart
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              Enter your email and password to access your portal.
            </p>
          </div>

          {apiError && (
            <Alert variant="error" className="mb-6" onDismiss={() => setApiError('')}>
              {apiError}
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
              placeholder="you@example.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.email}
            />

            <FormInput
              id="password"
              name="password"
              type="password"
              label="Password"
              requiredMark
              showPasswordToggle
              autoComplete="current-password"
              placeholder="Enter your password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.password}
              labelAction={
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-lime-700 hover:text-lime-800 hover:underline transition"
                >
                  Forgot password?
                </Link>
              }
            />

            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isSubmitting}
              loadingText="Signing in..."
            >
              Sign In
            </Button>

            <p className="text-center text-sm text-slate-600 pt-2">
              New to VillageMart?{' '}
              <Link
                to="/register"
                className="font-bold text-lime-700 hover:text-lime-800 hover:underline transition"
              >
                Create account
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
