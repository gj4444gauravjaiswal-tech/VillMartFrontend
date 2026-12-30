import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  IndianRupee,
  MapPin,
  PackageCheck,
  Power,
  RefreshCw,
  Truck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useNotifications } from '@/Core/Context/NotificationContext';
import {
  deliveryModeLabel,
  portalService,
  type DeliveryEarnings,
  type DeliveryJobRow,
  type DeliveryProfile,
  unwrapItems,
} from '@/services/portal.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { FormField, Modal } from '@/components';
import { Empty, LoadError, money } from '@/Shared/Components/Panel';

export const DeliveryDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const [profile, setProfile] = useState<DeliveryProfile | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [availableJobs, setAvailableJobs] = useState<DeliveryJobRow[]>([]);
  const [assignments, setAssignments] = useState<DeliveryJobRow[]>([]);
  const [earnings, setEarnings] = useState<DeliveryEarnings | null>(null);
  const [activeTab, setActiveTab] = useState<'available' | 'active'>('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [otpJob, setOtpJob] = useState<DeliveryJobRow | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [receivedBy, setReceivedBy] = useState('');
  const [failJob, setFailJob] = useState<DeliveryJobRow | null>(null);
  const [failReason, setFailReason] = useState('');
  const [formError, setFormError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [profRes, availRes, assignRes, earnRes] = await Promise.allSettled([
        portalService.getDeliveryProfile(),
        portalService.getAvailableDeliveryJobs(50),
        portalService.getDeliveryAssignments(undefined, 50),
        portalService.getDeliveryEarnings(),
      ]);

      if (profRes.status === 'fulfilled' && profRes.value.data?.data) {
        setProfile(profRes.value.data.data);
        setIsOnline(Boolean(profRes.value.data.data.isAvailable ?? true));
      }
      if (availRes.status === 'fulfilled') {
        setAvailableJobs(unwrapItems<DeliveryJobRow>(availRes.value.data?.data));
      }
      if (assignRes.status === 'fulfilled') {
        setAssignments(unwrapItems<DeliveryJobRow>(assignRes.value.data?.data));
      }
      if (earnRes.status === 'fulfilled' && earnRes.value.data?.data) {
        setEarnings(earnRes.value.data.data);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const toggleAvailability = async () => {
    const next = !isOnline;
    try {
      await portalService.setDeliveryAvailability(next);
      setIsOnline(next);
      showToast({
        title: next ? 'You are now Online' : 'You are now Offline',
        body: next ? 'You can accept new nearby delivery requests.' : 'New assignments paused.',
        variant: next ? 'success' : 'info',
      });
    } catch (err) {
      showToast({ title: 'Could not update status', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const handleAction = async (fn: () => Promise<unknown>, successMsg: string) => {
    try {
      await fn();
      showToast({ title: 'Updated', body: successMsg, variant: 'success' });
      await loadAll();
    } catch (err) {
      showToast({ title: 'Action failed', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const submitOtp = async () => {
    if (!otpJob) return;
    if (otpCode.trim().length < 4) {
      setFormError('Enter a valid 4+ digit customer OTP.');
      return;
    }
    try {
      await portalService.verifyDeliveryOtp(otpJob.assignmentId, otpCode.trim(), receivedBy.trim() || undefined);
      showToast({ title: 'Delivered!', body: `Order ${otpJob.sellerOrderNumber} completed.`, variant: 'success' });
      setOtpJob(null);
      setOtpCode('');
      setReceivedBy('');
      setFormError('');
      await loadAll();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const submitFail = async () => {
    if (!failJob) return;
    if (!failReason.trim()) {
      setFormError('Please provide a failure reason.');
      return;
    }
    try {
      await portalService.failDelivery(failJob.assignmentId, failReason.trim());
      showToast({ title: 'Exception recorded', body: 'Admin notified.', variant: 'warning' });
      setFailJob(null);
      setFailReason('');
      setFormError('');
      await loadAll();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const list = activeTab === 'available' ? availableJobs : assignments;

  return (
    <div className="space-y-5">
      {/* Purple Dispatch Header (MultiDelivery-inspired) */}
      <div className="rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-700 text-white p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
            <Truck className="w-3.5 h-3.5" /> MultiDelivery Partner Hub
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            {profile?.fullName || user?.fullName || 'Delivery Partner'}
          </h1>
          <p className="text-sm text-purple-100 mt-1">
            {profile?.vehicleType ? `${profile.vehicleType} • ` : ''}
            {profile?.vehicleNumber || 'Accept jobs, verify OTP, and track earnings live.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void toggleAvailability()}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold cursor-pointer transition shadow-sm ${
              isOnline
                ? 'bg-emerald-400 text-slate-900 hover:bg-emerald-300'
                : 'bg-white/20 text-white hover:bg-white/30'
            }`}
          >
            <Power className="w-4 h-4" />
            {isOnline ? 'Online • Go Offline' : 'Offline • Go Online'}
          </button>
          <Button
            size="sm"
            variant="secondary"
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => void loadAll()}
          >
            Refresh
          </Button>
        </div>
      </div>

      <LoadError message={error ?? ''} onRetry={() => void loadAll()} />

      {/* Main Split: Job Cards + Dispatch Zone Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                activeTab === 'active'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              My Assignments ({assignments.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('available')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                activeTab === 'available'
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Available Jobs ({availableJobs.length})
            </button>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <Empty
              title={activeTab === 'available' ? 'No new jobs available' : 'No active assignments'}
              hint="New nearby deliveries will appear here as soon as sellers pack orders."
            />
          ) : (
            <div className="space-y-3">
              {list.map((job) => (
                <div
                  key={job.assignmentId}
                  className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-violet-200 transition"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        {job.sellerOrderNumber}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">
                        {job.assignmentStatus}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                      {job.shopName} • {job.distanceKm} km • {deliveryModeLabel(job.deliveryMode)}
                    </p>
                    <p className="text-xs font-extrabold text-emerald-700">
                      Payout: {money(job.deliveryFee)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 shrink-0">
                    {job.assignmentStatus === 'Pending' && (
                      <Button
                        size="xs"
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        onClick={() =>
                          void handleAction(
                            () => portalService.acceptDeliveryJob(job.assignmentId),
                            `Accepted ${job.sellerOrderNumber}`,
                          )
                        }
                      >
                        Accept
                      </Button>
                    )}
                    {job.assignmentStatus === 'Accepted' && (
                      <Button
                        size="xs"
                        leftIcon={<PackageCheck className="w-3.5 h-3.5" />}
                        onClick={() =>
                          void handleAction(
                            () => portalService.pickupDelivery(job.assignmentId),
                            `Pickup confirmed for ${job.sellerOrderNumber}`,
                          )
                        }
                      >
                        Pick Up
                      </Button>
                    )}
                    {job.assignmentStatus === 'PickedUp' && (
                      <>
                        <Button
                          size="xs"
                          onClick={() => {
                            setOtpJob(job);
                            setFormError('');
                          }}
                        >
                          Verify OTP
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          leftIcon={<XCircle className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setFailJob(job);
                            setFormError('');
                          }}
                        >
                          Issue
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Dispatch Summary Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">Dispatch Status</h2>
            <div className="rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-100 p-5 text-center space-y-2">
              <div className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center ${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                <Truck className="w-6 h-6" />
              </div>
              <p className="text-sm font-extrabold text-slate-900">
                {isOnline ? 'Active & Receiving Orders' : 'Paused — Offline'}
              </p>
              <p className="text-xs text-slate-600">
                {availableJobs.length} available jobs nearby • {assignments.length} assigned to you
              </p>
            </div>
          </div>

          {/* Bottom KPI Strip matching reference */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-violet-50 p-3 text-center">
              <Clock3 className="w-4 h-4 mx-auto text-violet-600" />
              <p className="text-lg font-extrabold text-slate-900 mt-1">
                {earnings?.activeDeliveries ?? 0}
              </p>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Active</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-3 text-center">
              <CheckCircle2 className="w-4 h-4 mx-auto text-emerald-600" />
              <p className="text-lg font-extrabold text-slate-900 mt-1">
                {earnings?.completedDeliveries ?? 0}
              </p>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Done</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-3 text-center">
              <IndianRupee className="w-4 h-4 mx-auto text-amber-600" />
              <p className="text-lg font-extrabold text-slate-900 mt-1">
                {money(earnings?.totalEarnings ?? 0)}
              </p>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Earned</p>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(otpJob)}
        title="Verify Delivery OTP"
        subtitle={otpJob?.sellerOrderNumber}
        onClose={() => setOtpJob(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOtpJob(null)}>Cancel</Button>
            <Button onClick={() => void submitOtp()}>Complete Delivery</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Customer OTP" required error={formError}>
            <input
              type="text"
              value={otpCode}
              onChange={(e) => { setOtpCode(e.target.value); setFormError(''); }}
              placeholder="Enter 4-6 digit OTP"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tracking-widest"
            />
          </FormField>
          <FormField label="Received By (Optional)">
            <input
              type="text"
              value={receivedBy}
              onChange={(e) => setReceivedBy(e.target.value)}
              placeholder="Recipient name"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </FormField>
        </div>
      </Modal>

      <Modal
        open={Boolean(failJob)}
        title="Report Delivery Issue"
        subtitle={failJob?.sellerOrderNumber}
        onClose={() => setFailJob(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setFailJob(null)}>Cancel</Button>
            <Button onClick={() => void submitFail()}>Submit Issue</Button>
          </>
        }
      >
        <FormField label="Reason" required error={formError}>
          <textarea
            rows={3}
            value={failReason}
            onChange={(e) => { setFailReason(e.target.value); setFormError(''); }}
            placeholder="e.g. Customer unavailable / address unreachable"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>
      </Modal>
    </div>
  );
};

export default DeliveryDashboard;
