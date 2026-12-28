import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock3,
  IndianRupee,
  ShieldCheck,
  Store,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useNotifications } from '@/Core/Context/NotificationContext';
import { authService } from '@/Core/Services/auth.service';
import { villageMartApi } from '@/Core/Services/villagemart.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { FormInput } from '@/Shared/Components/Forms';

const HIGHLIGHTS = [
  {
    icon: <Clock3 className="w-5 h-5 text-lime-700" />,
    title: '10-Minute Hyperlocal Reach',
    text: 'List your store once and reach thousands of nearby VillageMart shoppers instantly.',
  },
  {
    icon: <IndianRupee className="w-5 h-5 text-lime-700" />,
    title: 'Transparent Payouts & Commission',
    text: 'Clear per-order breakdown of gross sales, platform commission, and net store payout.',
  },
  {
    icon: <Truck className="w-5 h-5 text-lime-700" />,
    title: 'Integrated Delivery Partners',
    text: 'Real-time order tracking from packing to doorstep delivery with instant notifications.',
  },
  {
    icon: <TrendingUp className="w-5 h-5 text-lime-700" />,
    title: 'Promos, Coupons & Analytics',
    text: 'Run store coupons, manage low-stock SKUs, and inspect loyal customer order history.',
  },
];

export const BecomeSellerPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useNotifications();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState(user?.phoneNumber || '');
  const [companyName, setCompanyName] = useState('');
  const [shopName, setShopName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [fssaiLicense, setFssaiLicense] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [bankAccountName, setBankAccountName] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

    const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !shopName.trim() || !address.trim() || !pincode.trim() || !phone.trim()) {
      showToast({
        title: 'Incomplete seller form',
        body: 'Please fill company name, shop name, phone, address, and PIN code.',
        variant: 'warning',
      });
      return;
    }

    if (!isAuthenticated && (!fullName.trim() || !email.trim() || password.length < 6)) {
      showToast({
        title: 'Account details required',
        body: 'Enter owner name, email, and a password of at least 6 characters.',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    try {
      if (!isAuthenticated) {
        await authService.register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          confirmPassword: password,
          phoneNumber: phone.trim(),
          roleName: 'Shopkeeper',
        });
      }

      const form = new FormData();
      if (user?.id) form.append('userId', String(user.id));
      form.append('companyName', companyName.trim());
      form.append('shopName', shopName.trim());
      form.append('ownerName', (fullName || user?.fullName || shopName).trim());
      form.append('email', (email || user?.email || '').trim());
      form.append('phone', phone.trim());
      if (gstNumber.trim()) form.append('gstNumber', gstNumber.trim());
      if (fssaiLicense.trim()) form.append('fssaiLicense', fssaiLicense.trim());
      if (bankAccountName.trim()) form.append('bankAccountName', bankAccountName.trim());
      if (ifscCode.trim()) form.append('ifscCode', ifscCode.trim());
      form.append('address', address.trim());
      form.append('pincode', pincode.trim());
      form.append('deliveryEtaMinutes', '15');

      await villageMartApi.saveShopkeeper(form);

      showToast({
        title: 'Seller application submitted!',
        body: 'Your store is registered and ready for Admin review & product setup.',
        variant: 'success',
      });
      navigate('/shopkeeper/dashboard');
    } catch (err) {
      showToast({ title: 'Registration failed', body: getErrorMessage(err), variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Value Proposition */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-lime-900 text-white p-7 shadow-xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-400/20 text-lime-300 text-xs font-extrabold uppercase tracking-wider">
              <Store className="w-3.5 h-3.5" /> VillageMart Seller Partner
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-tight leading-tight">
              Launch your online store &amp; deliver in minutes
            </h1>
            <p className="mt-3 text-sm text-emerald-100/85 leading-relaxed">
              Register your company, upload GST &amp; FSSAI details, add your catalog, and start
              accepting hyperlocal orders just like Blinkit, Zepto, and Instamart.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold text-lime-200">
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl">
                <CheckCircle2 className="w-4 h-4 text-lime-400" /> Zero Setup Fee
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-lime-400" /> Verified Razorpay Settlements
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-start gap-3 shadow-xs"
              >
                <span className="w-10 h-10 rounded-xl bg-lime-100 flex items-center justify-center shrink-0">
                  {item.icon}
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">{item.title}</h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Onboarding Form */}
        <form
          onSubmit={submit}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-lime-600 text-white flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-xl font-black text-slate-900">Company &amp; Store Registration</h2>
                <p className="text-xs text-slate-500">
                  {isAuthenticated
                    ? `Submitting as ${user?.fullName} (${user?.email})`
                    : 'Create your Shopkeeper account & store in one step.'}
                </p>
              </div>
            </div>
            {isAuthenticated && user?.role === 'Shopkeeper' && (
              <Link to="/shopkeeper/dashboard" className="text-xs font-bold text-lime-700 hover:underline">
                Go to Seller Hub →
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {!isAuthenticated && (
              <>
                <FormInput
                  label="Owner Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ramesh Kumar"
                  required
                />
                <FormInput
                  label="Owner Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="store@company.in"
                  required
                />
                <FormInput
                  label="Account Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                />
              </>
            )}
            <FormInput
              label="Contact Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
              required
            />
            <FormInput
              label="Registered Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="FreshHarvest Retail Pvt Ltd"
              required
            />
            <FormInput
              label="Display Shop Name"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder="FreshHarvest Mart - Koramangala"
              required
            />
            <FormInput
              label="GSTIN (Optional)"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
              placeholder="29ABCDE1234F1Z5"
            />
            <FormInput
              label="FSSAI License (Optional)"
              value={fssaiLicense}
              onChange={(e) => setFssaiLicense(e.target.value)}
              placeholder="11223344556677"
            />
            <FormInput
              label="Bank Account Holder"
              value={bankAccountName}
              onChange={(e) => setBankAccountName(e.target.value)}
              placeholder="FreshHarvest Retail Pvt Ltd"
            />
            <FormInput
              label="Bank IFSC Code"
              value={ifscCode}
              onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
              placeholder="HDFC0001234"
            />
            <FormInput
              label="Service PIN Code"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="560034"
              required
            />
            <div className="sm:col-span-2">
              <FormInput
                label="Store / Warehouse Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Shop 12, 80 Feet Road, Koramangala Block 4"
                required
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4 text-lime-600" /> Admin approves stores &amp; sets commission rate.
            </p>
            <Button type="submit" disabled={submitting} size="lg">
              {submitting ? 'Submitting application...' : 'Submit Seller Application'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BecomeSellerPage;
