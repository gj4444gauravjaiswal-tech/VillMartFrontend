import { useEffect, useState } from 'react';
import { CheckCircle2, IndianRupee, PackageCheck, RefreshCw, Truck, XCircle } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  DataTable,
  FormField,
  Modal,
  StatCard,
  type DataTableColumn,
} from '@/components';
import {
  deliveryModeLabel,
  portalService,
  type DeliveryEarnings,
  type DeliveryJobRow,
} from '@/services/portal.service';

export function DeliveryPortalPage() {
  const [jobs, setJobs] = useState<DeliveryJobRow[]>([]);
  const [earnings, setEarnings] = useState<DeliveryEarnings | null>(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [otpModalJob, setOtpModalJob] = useState<DeliveryJobRow | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [receivedBy, setReceivedBy] = useState('');
  const [failModalJob, setFailModalJob] = useState<DeliveryJobRow | null>(null);
  const [failReason, setFailReason] = useState('');
  const [formError, setFormError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [jobRes, earnRes] = await Promise.all([
        portalService.getDeliveryAssignments(),
        portalService.getDeliveryEarnings(),
      ]);
      setJobs(jobRes.data?.data?.items ?? []);
      setEarnings(earnRes.data?.data ?? null);
    } catch {
      setAlert({ type: 'error', message: 'Failed to load delivery assignments. Sign in as DeliveryPartner or Admin.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadData();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const handleAccept = async (id: number) => {
    try {
      await portalService.acceptDeliveryJob(id);
      setAlert({ type: 'success', message: 'Delivery job accepted.' });
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Could not accept job.' });
    }
  };

  const handlePickup = async (id: number) => {
    try {
      await portalService.pickupDelivery(id);
      setAlert({ type: 'success', message: 'Pickup confirmed.' });
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Could not mark picked up.' });
    }
  };

  const handleStartDelivery = async (id: number) => {
    try {
      await portalService.startDelivery(id);
      setAlert({ type: 'success', message: 'Delivery started. The customer verification code was sent by email and Firebase.' });
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Could not start delivery or send the customer verification code.' });
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpModalJob) return;
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setFormError('Enter the 6-digit delivery code sent by email or Firebase.');
      return;
    }
    try {
      await portalService.verifyDeliveryOtp(otpModalJob.assignmentId, otpCode.trim(), receivedBy.trim() || undefined);
      setAlert({ type: 'success', message: `Delivery ${otpModalJob.sellerOrderNumber} completed with OTP verification!` });
      setOtpModalJob(null);
      setOtpCode('');
      setReceivedBy('');
      setFormError('');
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'OTP verification failed.' });
    }
  };

  const handleFail = async () => {
    if (!failModalJob) return;
    if (!failReason.trim()) {
      setFormError('Please provide a reason.');
      return;
    }
    try {
      await portalService.failDelivery(failModalJob.assignmentId, failReason.trim());
      setAlert({ type: 'success', message: 'Delivery exception recorded.' });
      setFailModalJob(null);
      setFailReason('');
      setFormError('');
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Could not record delivery exception.' });
    }
  };

  const columns: DataTableColumn<DeliveryJobRow>[] = [
    { key: 'order', header: 'Order #', sortable: true, sortAccessor: (r) => r.sellerOrderNumber, render: (r) => <span className="font-semibold text-slate-900">{r.sellerOrderNumber}</span> },
    { key: 'shop', header: 'Pickup Shop', sortable: true, sortAccessor: (r) => r.shopName, render: (r) => r.shopName },
    { key: 'mode', header: 'Mode', render: (r) => <Badge label={deliveryModeLabel(r.deliveryMode)} tone="green" /> },
    { key: 'dist', header: 'Distance', sortable: true, sortAccessor: (r) => r.distanceKm, render: (r) => `${r.distanceKm} km` },
    { key: 'fee', header: 'Payout', sortable: true, sortAccessor: (r) => r.deliveryFee, render: (r) => <span className="font-semibold text-emerald-700">₹{Number(r.deliveryFee).toFixed(2)}</span> },
    { key: 'status', header: 'Status', sortable: true, sortAccessor: (r) => r.assignmentStatus, render: (r) => <Badge label={r.assignmentStatus} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          {r.assignmentStatus === 'Pending' && (
            <Button size="sm" variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />} onClick={() => handleAccept(r.assignmentId)}>Accept</Button>
          )}
          {r.assignmentStatus === 'Accepted' && (
            <Button size="sm" icon={<PackageCheck className="h-3.5 w-3.5" />} onClick={() => handlePickup(r.assignmentId)}>Confirm Pickup</Button>
          )}
          {r.assignmentStatus === 'PickedUp' && (
            <>
              <Button size="sm" variant="success" onClick={() => void handleStartDelivery(r.assignmentId)}>Start Delivery</Button>
              <Button size="sm" variant="danger" icon={<XCircle className="h-3.5 w-3.5" />} onClick={() => { setFailModalJob(r); setFormError(''); }}>Report Issue</Button>
            </>
          )}
          {r.assignmentStatus === 'OutForDelivery' && (
            <Button size="sm" variant="success" onClick={() => { setOtpModalJob(r); setFormError(''); }}>Verify OTP</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Delivery Partner Console</h1>
          <p className="text-sm text-slate-500">Manage delivery jobs, pickup confirmations, OTP delivery proof, and payouts.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={loadData}>Refresh</Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active Deliveries" value={earnings?.activeDeliveries ?? 0} icon={<Truck className="h-5 w-5" />} accent="amber" />
        <StatCard label="Completed Deliveries" value={earnings?.completedDeliveries ?? 0} icon={<CheckCircle2 className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Total Earnings" value={`₹${Number(earnings?.totalEarnings ?? 0).toFixed(2)}`} icon={<IndianRupee className="h-5 w-5" />} accent="emerald" />
      </div>

      <DataTable data={jobs} columns={columns} rowKey={(r) => r.assignmentId} loading={loading} searchPlaceholder="Search order #, shop, status..." />

      <Modal open={Boolean(otpModalJob)} title="Verify Customer OTP & Complete Delivery" subtitle={otpModalJob?.sellerOrderNumber} onClose={() => setOtpModalJob(null)} footer={<><Button variant="secondary" onClick={() => setOtpModalJob(null)}>Cancel</Button><Button variant="success" onClick={handleVerifyOtp}>Complete Delivery</Button></>}>
        <div className="space-y-4">
          <FormField label="Customer OTP" required error={formError}>
            <input type="text" inputMode="numeric" maxLength={6} value={otpCode} onChange={(e) => { setOtpCode(e.target.value); setFormError(''); }} placeholder="Enter 6-digit OTP" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tracking-widest" />
          </FormField>
          <FormField label="Received By Name">
            <input type="text" value={receivedBy} onChange={(e) => setReceivedBy(e.target.value)} placeholder="Optional recipient name" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </FormField>
        </div>
      </Modal>

      <Modal open={Boolean(failModalJob)} title="Report Delivery Exception" subtitle={failModalJob?.sellerOrderNumber} onClose={() => setFailModalJob(null)} footer={<><Button variant="secondary" onClick={() => setFailModalJob(null)}>Cancel</Button><Button variant="danger" onClick={handleFail}>Submit Exception</Button></>}>
        <FormField label="Failure Reason" required error={formError}>
          <textarea rows={3} value={failReason} onChange={(e) => { setFailReason(e.target.value); setFormError(''); }} placeholder="e.g. Customer unavailable / wrong address" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        </FormField>
      </Modal>
    </div>
  );
}

export default DeliveryPortalPage;
