import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock3,
  IndianRupee,
  MapPin,
  Navigation,
  PackageCheck,
  Power,
  RefreshCw,
  Star,
  TrendingUp,
  Truck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useNotifications } from '@/Core/Context/NotificationContext';
import {
  deliveryModeLabel,
  portalService,
  type DeliveryDashboardSummary,
  type DeliveryJobRow,
  unwrapItems,
} from '@/services/portal.service';
import { getErrorMessage } from '@/Core/Utils/error.util';
import { Button } from '@/Shared/Components/Button';
import { FormField, Modal } from '@/components';
import { Empty, LoadError, money } from '@/Shared/Components/Panel';

type OrderTab =
  | 'Pending'
  | 'Accepted'
  | 'PickedUp'
  | 'OutForDelivery'
  | 'Delivered'
  | 'Failed'
  | 'Cancelled';

const TABS: { id: OrderTab; label: string }[] = [
  { id: 'Pending', label: 'New' },
  { id: 'Accepted', label: 'Accepted' },
  { id: 'PickedUp', label: 'Picked Up' },
  { id: 'OutForDelivery', label: 'Out for Delivery' },
  { id: 'Delivered', label: 'Delivered' },
  { id: 'Failed', label: 'Failed' },
  { id: 'Cancelled', label: 'Cancelled' },
];

export const DeliveryDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useNotifications();
  const [summary, setSummary] = useState<DeliveryDashboardSummary | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [assignments, setAssignments] = useState<DeliveryJobRow[]>([]);
  const [activeTab, setActiveTab] = useState<OrderTab>('Pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Workflow Modals
  const [otpJob, setOtpJob] = useState<DeliveryJobRow | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [receivedBy, setReceivedBy] = useState('');
  const [failJob, setFailJob] = useState<DeliveryJobRow | null>(null);
  const [failReason, setFailReason] = useState('');
  const [rejectJob, setRejectJob] = useState<DeliveryJobRow | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [formError, setFormError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, assignRes] = await Promise.allSettled([
        portalService.getDeliveryDashboard(),
        portalService.getDeliveryAssignments(undefined, 100),
      ]);

      if (dashRes.status === 'fulfilled' && dashRes.value.data?.data) {
        setSummary(dashRes.value.data.data);
        setIsOnline(Boolean(dashRes.value.data.data.isAvailable));
      }
      if (assignRes.status === 'fulfilled') {
        setAssignments(unwrapItems<DeliveryJobRow>(assignRes.value.data?.data));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadAll]);

  const tabCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    TABS.forEach((t) => {
      counts[t.id] = 0;
    });
    assignments.forEach((a) => {
      counts[a.assignmentStatus] = (counts[a.assignmentStatus] ?? 0) + 1;
    });
    return counts;
  }, [assignments]);

  const filtered = useMemo(
    () => assignments.filter((a) => a.assignmentStatus === activeTab),
    [assignments, activeTab],
  );

  const toggleAvailability = async () => {
    const next = !isOnline;
    try {
      await portalService.setDeliveryAvailability(next);
      setIsOnline(next);
      showToast({
        title: next ? 'You are now Online' : 'You are now Offline',
        body: next ? 'Ready to receive new delivery assignments.' : 'New assignments paused.',
        variant: next ? 'success' : 'info',
      });
    } catch (err) {
      showToast({ title: 'Could not update status', body: getErrorMessage(err), variant: 'error' });
    }
  };

  const runAction = async (fn: () => Promise<unknown>, successMsg: string) => {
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
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setFormError('Enter the 6-digit customer OTP sent by email or Firebase.');
      return;
    }
    try {
      await portalService.verifyDeliveryOtp(
        otpJob.assignmentId,
        otpCode.trim(),
        receivedBy.trim() || undefined,
      );
      showToast({
        title: 'Delivered!',
        body: `Order ${otpJob.sellerOrderNumber} verified and completed.`,
        variant: 'success',
      });
      setOtpJob(null);
      setOtpCode('');
      setReceivedBy('');
      setFormError('');
      await loadAll();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const submitReject = async () => {
    if (!rejectJob || !rejectReason.trim()) {
      setFormError('Please provide a rejection reason.');
      return;
    }
    try {
      await portalService.rejectDeliveryJob(rejectJob.assignmentId, rejectReason.trim());
      showToast({ title: 'Rejected', body: 'Assignment returned to dispatch queue.', variant: 'info' });
      setRejectJob(null);
      setRejectReason('');
      setFormError('');
      await loadAll();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const submitFail = async () => {
    if (!failJob || !failReason.trim()) {
      setFormError('Please provide a delivery issue reason.');
      return;
    }
    try {
      await portalService.failDelivery(failJob.assignmentId, failReason.trim());
      showToast({ title: 'Exception recorded', body: 'Admin support notified.', variant: 'warning' });
      setFailJob(null);
      setFailReason('');
      setFormError('');
      await loadAll();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      {/* Header with Live Online/Offline Toggle */}
      <div className="rounded-3xl bg-gradient-to-r from-lime-700 via-emerald-700 to-green-700 text-white p-5 sm:p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider bg-white/15 px-3 py-1 rounded-full">
            <Truck className="w-3.5 h-3.5" /> VillMart Delivery Partner
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            {summary?.fullName || user?.fullName || 'Delivery Partner'}
          </h1>
          <p className="text-xs sm:text-sm text-lime-100 mt-1">
            {summary?.vehicleType || 'Two-Wheeler'}
            {summary?.vehicleNumber ? ` • ${summary.vehicleNumber}` : ''} •{' '}
            {summary?.isVerified ? 'Verified Partner ✓' : 'Verification Pending'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
            {isOnline ? 'ONLINE • Go Offline' : 'OFFLINE • Go Online'}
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

      <LoadError message={error} onRetry={() => void loadAll()} />

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Assigned Orders</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {loading ? '…' : summary?.totalAssigned ?? assignments.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {summary?.newAssignments ?? tabCounts.Pending ?? 0} new waiting
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">Completed</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {loading ? '…' : summary?.completedDeliveries ?? tabCounts.Delivered ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {summary?.todayCompleted ?? 0} delivered today
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs">
          <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700">Active / Pending</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            {loading ? '…' : summary?.activeDeliveries ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">In pickup or transit</p>
        </div>

        <div className="bg-gradient-to-br from-lime-600 to-emerald-600 text-white rounded-2xl p-4 shadow-md">
          <p className="text-[11px] font-bold uppercase tracking-wide text-lime-100">Today&apos;s Earnings</p>
          <p className="text-2xl font-extrabold mt-1">
            {loading ? '…' : money(summary?.todayEarnings ?? 0)}
          </p>
          <p className="text-[11px] text-lime-100 mt-0.5">
            Weekly {money(summary?.weeklyEarnings ?? 0)}
          </p>
        </div>
      </div>

      {/* Performance Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Success Rate</p>
            <p className="text-base font-extrabold text-slate-900">{summary?.successRate ?? 100}%</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center">
            <Star className="w-5 h-5 fill-amber-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Customer Rating</p>
            <p className="text-base font-extrabold text-slate-900">
              {Number(summary?.rating ?? 5).toFixed(1)} / 5.0
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 px-4 py-3 flex items-center gap-3 shadow-2xs">
          <div className="w-10 h-10 rounded-xl bg-lime-50 text-lime-600 flex items-center justify-center">
            <IndianRupee className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">Monthly Earnings</p>
            <p className="text-base font-extrabold text-slate-900">
              {money(summary?.monthlyEarnings ?? 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabbed Order Management */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-100">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
                activeTab === t.id
                  ? 'bg-lime-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label} ({tabCounts[t.id] ?? 0})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <Empty
            title={`No ${activeTab.toLowerCase()} deliveries`}
            hint="Orders in this stage will appear here automatically."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((job) => (
              <div
                key={job.assignmentId}
                className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-lime-200 transition"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      {job.sellerOrderNumber}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-lime-100 text-lime-700">
                      {job.assignmentStatus}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {deliveryModeLabel(job.deliveryMode)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-lime-600 shrink-0" />
                    <span>
                      Pickup: <strong>{job.shopName}</strong> • {job.distanceKm} km
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-extrabold text-emerald-700">
                      Payout: {money(job.deliveryFee)}
                    </span>
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock3 className="w-3.5 h-3.5" />
                      Assigned {new Date(job.assignedAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Strict OTP-gated workflow actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.shopName)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-lime-400 hover:text-lime-700 transition"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Navigate
                  </a>

                  {job.assignmentStatus === 'Pending' && (
                    <>
                      <Button
                        size="xs"
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        onClick={() =>
                          void runAction(
                            () => portalService.acceptDeliveryJob(job.assignmentId),
                            `Accepted ${job.sellerOrderNumber}`,
                          )
                        }
                      >
                        Accept
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        leftIcon={<XCircle className="w-3.5 h-3.5" />}
                        onClick={() => {
                          setRejectJob(job);
                          setFormError('');
                        }}
                      >
                        Reject
                      </Button>
                    </>
                  )}

                  {job.assignmentStatus === 'Accepted' && (
                    <Button
                      size="xs"
                      leftIcon={<PackageCheck className="w-3.5 h-3.5" />}
                      onClick={() =>
                        void runAction(
                          () => portalService.pickupDelivery(job.assignmentId),
                          `Picked up ${job.sellerOrderNumber}`,
                        )
                      }
                    >
                      Confirm Pickup
                    </Button>
                  )}

                  {job.assignmentStatus === 'PickedUp' && (
                    <>
                      <Button
                        size="xs"
                        leftIcon={<Truck className="w-3.5 h-3.5" />}
                        onClick={() =>
                          void runAction(
                            () => portalService.startDelivery(job.assignmentId),
                            `${job.sellerOrderNumber} is now Out for Delivery`,
                          )
                        }
                      >
                        Out for Delivery
                      </Button>
                    </>
                  )}

                  {job.assignmentStatus === 'OutForDelivery' && (
                    <>
                      <Button
                        size="xs"
                        leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        onClick={() => {
                          setOtpJob(job);
                          setFormError('');
                        }}
                      >
                        Verify Delivery OTP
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

      {/* OTP Verification Modal (Mandatory before Delivered) */}
      <Modal
        open={Boolean(otpJob)}
        title="Verify Customer Delivery OTP"
        subtitle={otpJob ? `${otpJob.sellerOrderNumber} — OTP required to mark Delivered` : ''}
        onClose={() => setOtpJob(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setOtpJob(null)}>Cancel</Button>
            <Button onClick={() => void submitOtp()}>Confirm Delivered</Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Customer OTP" required error={formError}>
            <input
              type="text"
              value={otpCode}
              onChange={(e) => { setOtpCode(e.target.value); setFormError(''); }}
              placeholder="Enter 6-digit OTP"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tracking-widest font-bold"
            />
          </FormField>
          <FormField label="Received By Name (Optional)">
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

      {/* Reject Modal */}
      <Modal
        open={Boolean(rejectJob)}
        title="Reject Assignment"
        subtitle={rejectJob?.sellerOrderNumber}
        onClose={() => setRejectJob(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setRejectJob(null)}>Cancel</Button>
            <Button onClick={() => void submitReject()}>Confirm Reject</Button>
          </>
        }
      >
        <FormField label="Reason" required error={formError}>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => { setRejectReason(e.target.value); setFormError(''); }}
            placeholder="e.g. Too far / vehicle issue"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>
      </Modal>

      {/* Delivery Issue Modal */}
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
        <FormField label="Failure Reason" required error={formError}>
          <textarea
            rows={3}
            value={failReason}
            onChange={(e) => { setFailReason(e.target.value); setFormError(''); }}
            placeholder="e.g. Customer unavailable / wrong address"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>
      </Modal>
    </div>
  );
};

export default DeliveryDashboard;
