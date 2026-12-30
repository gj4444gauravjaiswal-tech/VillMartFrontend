import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "@/Core/Services/auth.service";
import { getErrorMessage } from "@/Core/Utils/error.util";
import { Alert, Button, FORM_SCHEMAS, FormInput, FormSelect, useForm } from "@/Shared";
import "./RegisterPage.scss";

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [accountRole, setAccountRole] = useState<"Customer" | "Shopkeeper" | "DeliveryPartner" | "Service">("Customer");
  const [phoneNumber, setPhoneNumber] = useState("");

  const { values, errors, handleChange, handleBlur, validateAll, resetForm } = useForm({
    initialValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    schema: FORM_SCHEMAS.register,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [apiSuccess, setApiSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError("");
    setApiSuccess("");

    if (!validateAll()) return;

    setIsLoading(true);
    try {
      const msg = await authService.register({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        phoneNumber: phoneNumber.trim() || undefined,
        roleName: accountRole,
      });

      setApiSuccess(msg || "Account created successfully! Redirecting to login...");
      resetForm();

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err: unknown) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="eco-register w-full flex-1 grid grid-cols-1 lg:grid-cols-2 m-0 p-0">
      <div className="eco-register__brand relative overflow-hidden p-8 sm:p-12 lg:p-16 xl:p-20 flex flex-col justify-between">
        <div className="eco-register__circle eco-register__circle--top" />
        <div className="eco-register__circle eco-register__circle--bottom" />

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 bg-white/85 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-lime-800 shadow-xs mb-6">
            <span>⚡</span>
            <span>VillageMart Marketplace</span>
          </div>

          <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold text-slate-900 leading-tight">
            Shop, Sell or Deliver in 10 Minutes
          </h1>

          <p className="text-slate-700 text-base sm:text-lg mt-4 leading-relaxed">
            Join VillageMart as a Customer, register your Company & Shop to sell products,
            or join our Express Delivery Partner fleet.
          </p>
        </div>

        <div className="relative z-10 space-y-3 mt-10 max-w-lg">
          {[
            "Free delivery on orders above ₹149 (₹20 below ₹149)",
            "Shopkeepers manage products, orders, customers & coupons",
            "Live Web & Mobile notifications on every order update",
          ].map((benefit) => (
            <div
              key={benefit}
              className="flex items-center gap-3.5 bg-white/75 backdrop-blur-sm px-5 py-3.5 rounded-xl text-sm font-semibold text-slate-800 shadow-xs"
            >
              <span className="w-6 h-6 rounded-full bg-lime-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                ✓
              </span>
              <span>{benefit}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full bg-white flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <div className="w-full max-w-md">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Create a VillageMart Account
            </h2>
            <p className="text-slate-500 text-sm mt-1.5">
              Choose your role and fill in your details below.
            </p>
          </div>

          {apiError && (
            <Alert variant="error" className="mb-5" onDismiss={() => setApiError("")}>
              {apiError}
            </Alert>
          )}

          {apiSuccess && (
            <Alert variant="success" className="mb-5">
              {apiSuccess}
            </Alert>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormSelect
              name="accountRole"
              label="Register As"
              value={accountRole}
              onChange={(e) =>
                setAccountRole(e.target.value as "Customer" | "Shopkeeper" | "DeliveryPartner" | "Service")
              }
              options={[
                { label: "Customer (Buy Products)", value: "Customer" },
                { label: "Shopkeeper / Seller (Register Company & Sell)", value: "Shopkeeper" },
                { label: "Delivery Partner (Deliver Orders)", value: "DeliveryPartner" },
                { label: "Help and Support Service", value: "Service" },
              ]}
            />

            <FormInput
              id="fullName"
              name="fullName"
              label="Full Name"
              requiredMark
              autoComplete="name"
              placeholder="Enter your full name"
              value={values.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.fullName}
            />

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

            <FormInput
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              label="Mobile Number (Optional)"
              placeholder="+91 9876543210"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />

            <FormInput
              id="password"
              name="password"
              type="password"
              label="Password"
              requiredMark
              showPasswordToggle
              showPasswordStrength
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.password}
            />

            <FormInput
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              label="Confirm Password"
              requiredMark
              showPasswordToggle
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={values.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.confirmPassword}
            />

            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isLoading}
              loadingText="Creating Account..."
              className="mt-2"
            >
              Create Account
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{" "}
            <Link to="/login" className="font-bold text-lime-600 hover:text-lime-700 transition">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
