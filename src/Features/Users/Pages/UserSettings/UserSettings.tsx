import React, { useState } from "react";
import {
  BellRing,
  CheckCircle2,
  Globe,
  Settings,
  KeyRound,
  Phone,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useNotifications } from "@/Core/Context/NotificationContext";
import { type PhoneOtpSession } from "@/Core/Services/notification.service";
import { authService } from "@/Core/Services/auth.service";
import { useAuth } from "@/Core/Context/useAuth";
import { getErrorMessage } from "@/Core/Utils/error.util";
import {
  Alert,
  Badge,
  Button,
  FORM_SCHEMAS,
  FormCheckbox,
  FormInput,
  useForm,
} from "@/Shared";
import { FilterTabs, PageHeader } from "@/Shared/Components/Panel";
import "./UserSettings.scss";

const UserSettings: React.FC = () => {
  const {
    permissionStatus,
    fcmToken,
    isFirebaseLive,
    verifiedPhone,
    channels,
    topics,
    enableWebPush,
    updateChannels,
    updateTopics,
    sendPhoneOtp,
    confirmPhoneOtp,
    unlinkPhone,
    simulateChannelNotification,
    showToast,
  } = useNotifications();
  const { user } = useAuth();

  const [tab, setTab] = useState("");
  const [otpSession, setOtpSession] = useState<PhoneOtpSession | null>(null);
  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpRequested, setEmailOtpRequested] = useState(false);
  const [emailOtpVerified, setEmailOtpVerified] = useState(false);
  const [emailOtpMessage, setEmailOtpMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);
  const [phoneOtpError, setPhoneOtpError] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null,
  );
  const [changingPwd, setChangingPwd] = useState(false);

  const phoneForm = useForm({
    initialValues: { phone: verifiedPhone || "" },
    schema: FORM_SCHEMAS.phoneNotification,
  });

  const otpForm = useForm({
    initialValues: { otp: "" },
    schema: FORM_SCHEMAS.otpCode,
  });

  const passwordForm = useForm({
    initialValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    schema: FORM_SCHEMAS.changePassword,
  });

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneForm.validateAll()) return;
    setSendingOtp(true);
    setPhoneOtpError(null);
    try {
      const session = await sendPhoneOtp(
        phoneForm.values.phone,
        "firebase-recaptcha-container",
      );
      setOtpSession(session);
    } catch (err) {
      setPhoneOtpError(err instanceof Error ? err.message : getErrorMessage(err));
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSession || !otpForm.validateAll()) return;
    setVerifyingOtp(true);
    try {
      const ok = await confirmPhoneOtp(otpSession, otpForm.values.otp);
      if (ok) {
        setOtpSession(null);
        otpForm.resetForm();
      }
    } catch (err) {
      setPhoneOtpError(getErrorMessage(err));
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSendEmailOtp = async () => {
    if (!user?.email) return;
    setSendingEmailOtp(true);
    setEmailOtpMessage(null);
    try {
      await authService.sendEmailOtp(user.email);
      setEmailOtpRequested(true);
      setEmailOtpMessage({ type: "success", text: "If your account email is valid, a verification code has been sent." });
    } catch (err) {
      setEmailOtpMessage({ type: "error", text: getErrorMessage(err) });
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const handleVerifyEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !emailOtpRequested) return;
    setVerifyingEmailOtp(true);
    setEmailOtpMessage(null);
    try {
      const verified = await authService.verifyEmailOtp(user.email, emailOtp);
      setEmailOtpVerified(verified);
      setEmailOtpMessage(verified
        ? { type: "success", text: "Email verification code accepted." }
        : { type: "error", text: "The verification code is invalid or expired." });
    } catch (err) {
      setEmailOtpMessage({ type: "error", text: getErrorMessage(err) });
    } finally {
      setVerifyingEmailOtp(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    if (!passwordForm.validateAll()) return;
    setChangingPwd(true);
    try {
      const msg = await authService.changePassword({
        currentPassword: passwordForm.values.currentPassword,
        newPassword: passwordForm.values.newPassword,
        confirmPassword: passwordForm.values.confirmPassword,
      });
      setPwdMsg({ type: "success", text: msg || "Password changed successfully." });
      passwordForm.resetForm();
      showToast({
        title: "Password Updated",
        body: "Your account password has been changed.",
        variant: "success",
      });
    } catch (err) {
      setPwdMsg({ type: "error", text: getErrorMessage(err) });
    } finally {
      setChangingPwd(false);
    }
  };

  return (
    <div className="user-settings flex flex-col gap-5">
      <PageHeader
        icon={<Settings className="w-5 h-5" />}
        title="Alerts & Password"
        subtitle="Choose how we reach you and keep your account secure."
      />
      <FilterTabs value={tab} onChange={setTab} options={["security"]} allLabel="Notifications" />

      {/* 1. Firebase Multi-Channel Notification Hub */}
      <section hidden={tab !== ""} className="eco-panel__card p-5 sm:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <BellRing className="w-5 h-5 text-lime-600" />
              <h2 className="text-lg font-extrabold text-slate-900">
                Notification channels
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Receive notifications by email and Firebase. SMS and WhatsApp alerts are disabled until a provider is configured.
            </p>
          </div>
          <Badge variant={isFirebaseLive ? "emerald" : "amber"}>
            {isFirebaseLive ? "Firebase Live Keys Active" : "Local Preview Mode"}
          </Badge>
        </div>

        {!isFirebaseLive && (
          <Alert variant="info" title="Firebase Configuration Ready">
            Add your <code>VITE_FIREBASE_*</code> and <code>VITE_FIREBASE_VAPID_KEY</code>{" "}
            values in <code>.env.development</code> for Firebase Cloud Messaging and
            phone verification. Email alerts are sent through the API email configuration.
          </Alert>
        )}

        {/* 3 Channel Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Web Push Card */}
          <div className="rounded-2xl border border-slate-200 p-5 space-y-4 bg-slate-50/40">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Globe className="w-4 h-4 text-sky-600" />
                Web Browser Push
              </span>
              <Badge variant={permissionStatus === "granted" ? "emerald" : "slate"}>
                {permissionStatus}
              </Badge>
            </div>

            <FormCheckbox
              variant="switch"
              label="Enable Web Push"
              description="Browser alerts even when tab is minimized"
              checked={channels.webPush}
              onChange={(e) => {
                if (e.target.checked && permissionStatus !== "granted") {
                  void enableWebPush();
                } else {
                  updateChannels({ webPush: e.target.checked });
                }
              }}
            />

            <div className="flex gap-2">
              <Button size="xs" onClick={() => void enableWebPush()}>
                Request / Refresh Token
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => simulateChannelNotification("web")}
              >
                Test Web
              </Button>
            </div>
          </div>

          {/* App / PWA Push Card */}
          <div className="rounded-2xl border border-slate-200 p-5 space-y-4 bg-slate-50/40">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Smartphone className="w-4 h-4 text-lime-600" />
                Mobile & PWA App
              </span>
              <Badge variant={fcmToken ? "lime" : "slate"}>
                {fcmToken ? "FCM Ready" : "Pending"}
              </Badge>
            </div>

            <FormCheckbox
              variant="switch"
              label="Enable App Push (FCM)"
              description="Android / iOS / Installed PWA alerts"
              checked={channels.appPush}
              onChange={(e) => updateChannels({ appPush: e.target.checked })}
            />

            <div className="space-y-2">
              {fcmToken && (
                <p className="text-[11px] font-mono bg-white border border-slate-200 rounded-lg p-2 truncate text-slate-500">
                  {fcmToken}
                </p>
              )}
              <Button
                size="xs"
                variant="outline"
                onClick={() => simulateChannelNotification("app")}
              >
                Test App Push
              </Button>
            </div>
          </div>

          {/* SMS / WhatsApp are intentionally unavailable without a messaging gateway. */}
          <div className="rounded-2xl border border-slate-200 p-5 space-y-4 bg-slate-50/40">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <Phone className="w-4 h-4 text-slate-400" />
                SMS & WhatsApp
              </span>
              <Badge variant={verifiedPhone ? "emerald" : "slate"}>
                {verifiedPhone ? "Verified" : "Unlinked"}
              </Badge>
            </div>

            <p className="text-sm text-slate-600">
              SMS and WhatsApp sending are currently disabled. Order updates are sent by email and Firebase.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5 space-y-4">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-lime-600" />
              Verify account email
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Email verification is separate from verifying ownership of a phone number.
            </p>
          </div>
          {emailOtpMessage && (
            <Alert variant={emailOtpMessage.type}>{emailOtpMessage.text}</Alert>
          )}
          <div className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-lg">
            <FormInput name="accountEmail" type="email" label="Account email" value={user?.email || ""} disabled />
            <Button type="button" isLoading={sendingEmailOtp} onClick={() => void handleSendEmailOtp()}>
              Send email code
            </Button>
          </div>
          {emailOtpRequested && !emailOtpVerified && (
            <form onSubmit={handleVerifyEmailOtp} className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-lg">
              <FormInput
                name="emailOtp"
                label="6-digit email code"
                value={emailOtp}
                onChange={(event) => setEmailOtp(event.target.value)}
                maxLength={6}
              />
              <Button type="submit" isLoading={verifyingEmailOtp} disabled={emailOtp.length !== 6}>
                Verify email
              </Button>
            </form>
          )}
          {emailOtpVerified && <Badge variant="emerald">Email verified</Badge>}
        </div>

        {/* Firebase Phone Verification Form */}
        <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-lime-600" />
                Verify Mobile Number via Firebase Phone Auth
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify phone ownership through Firebase Phone Auth. This does not verify your account email.
              </p>
            </div>
            {verifiedPhone && (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {verifiedPhone}
                </span>
                <Button size="xs" variant="ghost" onClick={unlinkPhone}>
                  Unlink
                </Button>
              </div>
            )}
          </div>

          <div id="firebase-recaptcha-container" />
          {phoneOtpError && <Alert variant="error">{phoneOtpError}</Alert>}

          {!otpSession ? (
            <form
              onSubmit={handleSendOtp}
              noValidate
              className="flex flex-col sm:flex-row sm:items-start gap-3 max-w-lg"
            >
              <FormInput
                name="phone"
                type="tel"
                label="Mobile Number"
                placeholder="+91 9876543210"
                value={phoneForm.values.phone}
                onChange={phoneForm.handleChange}
                onBlur={phoneForm.handleBlur}
                error={phoneForm.errors.phone}
              />
              <Button
                type="submit"
                size="md"
                isLoading={sendingOtp}
                className="sm:mt-6 shrink-0"
              >
                Send OTP
              </Button>
            </form>
          ) : (
            <form
              onSubmit={handleVerifyOtp}
              noValidate
              className="flex flex-col sm:flex-row sm:items-start gap-3 max-w-lg"
            >
              <FormInput
                name="otp"
                label={`Enter 6-Digit OTP (${otpSession.phoneNumber})`}
                placeholder="6-digit code"
                value={otpForm.values.otp}
                onChange={otpForm.handleChange}
                onBlur={otpForm.handleBlur}
                error={otpForm.errors.otp}
              />
              <div className="flex gap-2 sm:mt-6 shrink-0">
                <Button type="submit" size="md" isLoading={verifyingOtp}>
                  Verify
                </Button>
                <Button
                  type="button"
                  size="md"
                  variant="outline"
                  onClick={() => setOtpSession(null)}
                >
                  Back
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* Topic Subscriptions */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900">
            Topic Subscriptions (FCM Topics)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormCheckbox
              variant="switch"
              label="Live Order & Rider Tracking"
              description="Packed, out for delivery, and doorstep arrival"
              checked={topics.orders}
              onChange={(e) => updateTopics({ orders: e.target.checked })}
            />
            <FormCheckbox
              variant="switch"
              label="10-Min Flash Deals"
              description="Instant discounts & fresh harvest drops"
              checked={topics.flashDeals}
              onChange={(e) => updateTopics({ flashDeals: e.target.checked })}
            />
            <FormCheckbox
              variant="switch"
              label="Wishlist Price Drops"
              description="Get notified when saved items go on sale"
              checked={topics.priceDrops}
              onChange={(e) => updateTopics({ priceDrops: e.target.checked })}
            />
            <FormCheckbox
              variant="switch"
              label="Back-in-Stock Alerts"
              description="Instant ping when seasonal organics restock"
              checked={topics.restockAlerts}
              onChange={(e) => updateTopics({ restockAlerts: e.target.checked })}
            />
          </div>
        </div>
      </section>

      {/* 2. Change Account Password (Single-file validation) */}
      <section hidden={tab !== "security"} className="eco-panel__card p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-lime-600" />
          <h2 className="text-lg font-extrabold text-slate-900">Change Password</h2>
        </div>

        {pwdMsg && (
          <Alert variant={pwdMsg.type} onDismiss={() => setPwdMsg(null)}>
            {pwdMsg.text}
          </Alert>
        )}

        <form
          onSubmit={handleChangePassword}
          noValidate
          className="space-y-4 max-w-md"
        >
          <FormInput
            name="currentPassword"
            type="password"
            label="Current Password"
            requiredMark
            showPasswordToggle
            value={passwordForm.values.currentPassword}
            onChange={passwordForm.handleChange}
            onBlur={passwordForm.handleBlur}
            error={passwordForm.errors.currentPassword}
          />
          <FormInput
            name="newPassword"
            type="password"
            label="New Password"
            requiredMark
            showPasswordToggle
            showPasswordStrength
            value={passwordForm.values.newPassword}
            onChange={passwordForm.handleChange}
            onBlur={passwordForm.handleBlur}
            error={passwordForm.errors.newPassword}
          />
          <FormInput
            name="confirmPassword"
            type="password"
            label="Confirm New Password"
            requiredMark
            showPasswordToggle
            value={passwordForm.values.confirmPassword}
            onChange={passwordForm.handleChange}
            onBlur={passwordForm.handleBlur}
            error={passwordForm.errors.confirmPassword}
          />

          <Button type="submit" isLoading={changingPwd} loadingText="Updating...">
            Update Password
          </Button>
        </form>
      </section>
    </div>
  );
};

export default UserSettings;
