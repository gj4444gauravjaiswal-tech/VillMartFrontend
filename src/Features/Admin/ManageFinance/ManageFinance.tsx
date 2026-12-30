import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, RefreshCw, RotateCcw, Settings, Wallet } from 'lucide-react';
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
  portalService,
  type AdminPaymentRow,
  type AdminRefundRow,
  type PlatformFeeConfig,
  type ReturnRequestRow,
  type SettlementRow,
  unwrapItems,
} from '@/services/portal.service';

type FinanceTab = 'settlements' | 'payments' | 'returns' | 'refunds' | 'config';

export const ManageFinance: React.FC = () => {
  const [tab, setTab] = useState<FinanceTab>('settlements');
  const [settlements, setSettlements] = useState<SettlementRow[]>([]);
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [returnsList, setReturnsList] = useState<ReturnRequestRow[]>([]);
  const [refunds, setRefunds] = useState<AdminRefundRow[]>([]);
  const [config, setConfig] = useState<PlatformFeeConfig>({
    freeDeliveryThreshold: 149,
    defaultDeliveryFee: 20,
    handlingFee: 0,
    defaultCommissionPercent: 10,
    taxPercent: 0,
    codEnabled: true,
    codMaxOrderAmount: 5000,
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [releaseModal, setReleaseModal] = useState<SettlementRow | null>(null);
  const [txRef, setTxRef] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [setRes, payRes, retRes, refRes, cfgRes] = await Promise.allSettled([
        portalService.getAdminSettlements(100),
        portalService.getAdminPayments(100),
        portalService.getAdminReturns(100),
        portalService.getAdminRefunds(100),
        portalService.getPlatformConfig(),
      ]);
      if (setRes.status === 'fulfilled') setSettlements(unwrapItems<SettlementRow>(setRes.value.data?.data));
      if (payRes.status === 'fulfilled') setPayments(unwrapItems<AdminPaymentRow>(payRes.value.data?.data));
      if (retRes.status === 'fulfilled') setReturnsList(unwrapItems<ReturnRequestRow>(retRes.value.data?.data));
      if (refRes.status === 'fulfilled') setRefunds(unwrapItems<AdminRefundRow>(refRes.value.data?.data));
      if (cfgRes.status === 'fulfilled' && cfgRes.value.data?.data) setConfig(cfgRes.value.data.data);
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

  const handleRelease = async () => {
    if (!releaseModal || !txRef.trim()) return;
    try {
      await portalService.releaseSettlement(releaseModal.id, releaseModal.partyType, txRef.trim());
      setAlert({ type: 'success', message: `Settlement released for ${releaseModal.partyName}.` });
      setReleaseModal(null);
      setTxRef('');
      await loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Could not release settlement.' });
    }
  };

  const handleReturnDecision = async (id: number, status: 'Approved' | 'Rejected') => {
    try {
      await portalService.updateAdminReturnStatus(id, status, `${status} by Admin`);
      setAlert({ type: 'success', message: `Return request #${id} ${status.toLowerCase()}.` });
      await loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Could not update return status.' });
    }
  };

  const handleApproveRefund = async (id: number) => {
    try {
      await portalService.approveRefund(id);
      setAlert({ type: 'success', message: `Refund #${id} approved.` });
      await loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Could not approve refund.' });
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await portalService.savePlatformConfig(config);
      setAlert({ type: 'success', message: 'Platform fee & delivery config saved!' });
    } catch {
      setAlert({ type: 'error', message: 'Failed to save platform config.' });
    }
  };

  const settlementCols: DataTableColumn<SettlementRow>[] = [
    { key: 'party', header: 'Party', render: (r) => <div><p className="font-semibold text-slate-900">{r.partyName}</p><p className="text-xs text-slate-500">{r.partyType}</p></div> },
    { key: 'gross', header: 'Gross', render: (r) => `₹${Number(r.grossAmount).toFixed(2)}` },
    { key: 'comm', header: 'Commission', render: (r) => `₹${Number(r.commissionDeducted).toFixed(2)}` },
    { key: 'net', header: 'Net Payable', render: (r) => <span className="font-bold text-emerald-700">₹{Number(r.netPayable).toFixed(2)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.settlementStatus} /> },
    {
      key: 'act',
      header: 'Action',
      render: (r) =>
        r.settlementStatus !== 'Paid' ? (
          <Button size="sm" onClick={() => { setReleaseModal(r); setTxRef(''); }}>Release</Button>
        ) : <span className="text-xs text-slate-400">Paid</span>,
    },
  ];

  const paymentCols: DataTableColumn<AdminPaymentRow>[] = [
    { key: 'order', header: 'Order #', render: (r) => <span className="font-semibold">{r.orderNumber ?? `#${r.orderId}`}</span> },
    { key: 'cust', header: 'Customer', render: (r) => r.customerName || '—' },
    { key: 'amt', header: 'Amount', render: (r) => `₹${Number(r.amount).toFixed(2)}` },
    { key: 'method', header: 'Method', render: (r) => r.paymentMethod || '—' },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.paymentStatus ?? 'Pending'} /> },
    { key: 'ref', header: 'Gateway Ref', render: (r) => <span className="text-xs font-mono">{r.razorpayPaymentId || '—'}</span> },
  ];

  const returnCols: DataTableColumn<ReturnRequestRow>[] = [
    { key: 'order', header: 'Order #', render: (r) => <span className="font-semibold">{r.orderNumber ?? `#${r.orderId}`}</span> },
    { key: 'reason', header: 'Reason', render: (r) => r.reason || '—' },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.returnStatus ?? r.status ?? 'Requested'} /> },
    {
      key: 'act',
      header: 'Action',
      render: (r) => {
        const id = r.id ?? r.returnRequestId ?? 0;
        const st = r.returnStatus ?? r.status ?? '';
        if (st === 'Approved' || st === 'Rejected') return <span className="text-xs text-slate-400">{st}</span>;
        return (
          <div className="flex gap-1.5">
            <Button size="sm" variant="success" onClick={() => void handleReturnDecision(id, 'Approved')}>Approve</Button>
            <Button size="sm" variant="danger" onClick={() => void handleReturnDecision(id, 'Rejected')}>Reject</Button>
          </div>
        );
      },
    },
  ];

  const refundCols: DataTableColumn<AdminRefundRow>[] = [
    { key: 'order', header: 'Order #', render: (r) => <span className="font-semibold">{r.orderNumber ?? `#${r.orderId}`}</span> },
    { key: 'amt', header: 'Refund Amount', render: (r) => `₹${Number(r.amount).toFixed(2)}` },
    { key: 'reason', header: 'Reason', render: (r) => r.reason || '—' },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.refundStatus ?? r.status ?? 'Pending'} /> },
    {
      key: 'act',
      header: 'Action',
      render: (r) => {
        const id = r.id ?? r.refundId ?? 0;
        const st = r.refundStatus ?? r.status ?? '';
        return st !== 'Approved' && st !== 'Processed' ? (
          <Button size="sm" variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />} onClick={() => void handleApproveRefund(id)}>
            Approve
          </Button>
        ) : <span className="text-xs text-slate-400">{st}</span>;
      },
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Finance, Returns &amp; Settings</h1>
          <p className="text-sm text-slate-500">Manage settlements, payments, returns, refunds, and platform fee rules.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={() => void loadAll()}>
          Refresh
        </Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Settlements" value={settlements.length} icon={<Wallet className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Payments" value={payments.length} icon={<CreditCard className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Returns" value={returnsList.length} icon={<RotateCcw className="h-5 w-5" />} accent="amber" />
        <StatCard label="Refunds" value={refunds.length} icon={<CheckCircle2 className="h-5 w-5" />} accent="rose" />
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['settlements', 'Settlements'],
            ['payments', 'Payments'],
            ['returns', 'Returns'],
            ['refunds', 'Refunds'],
            ['config', 'Platform Config'],
          ] as [FinanceTab, string][]
        ).map(([id, label]) => (
          <Button key={id} variant={tab === id ? 'primary' : 'secondary'} onClick={() => setTab(id)}>
            {id === 'config' && <Settings className="h-4 w-4 mr-1" />}
            {label}
          </Button>
        ))}
      </div>

      {tab === 'settlements' && (
        <DataTable data={settlements} columns={settlementCols} rowKey={(r) => r.id} loading={loading} searchPlaceholder="Search party or status..." />
      )}
      {tab === 'payments' && (
        <DataTable data={payments} columns={paymentCols} rowKey={(r) => String(r.id ?? r.paymentId ?? Math.random())} loading={loading} searchPlaceholder="Search order #, customer, ref..." />
      )}
      {tab === 'returns' && (
        <DataTable data={returnsList} columns={returnCols} rowKey={(r) => String(r.id ?? r.returnRequestId ?? Math.random())} loading={loading} searchPlaceholder="Search returns..." />
      )}
      {tab === 'refunds' && (
        <DataTable data={refunds} columns={refundCols} rowKey={(r) => String(r.id ?? r.refundId ?? Math.random())} loading={loading} searchPlaceholder="Search refunds..." />
      )}
      {tab === 'config' && (
        <form onSubmit={(e) => void handleSaveConfig(e)} className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs max-w-2xl space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">Delivery &amp; Commission Settings</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Free Delivery Threshold (₹)" required>
              <input type="number" value={config.freeDeliveryThreshold} onChange={(e) => setConfig({ ...config, freeDeliveryThreshold: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Default Delivery Fee (₹)" required>
              <input type="number" value={config.defaultDeliveryFee} onChange={(e) => setConfig({ ...config, defaultDeliveryFee: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Handling Fee (₹)">
              <input type="number" value={config.handlingFee} onChange={(e) => setConfig({ ...config, handlingFee: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Default Commission (%)">
              <input type="number" value={config.defaultCommissionPercent} onChange={(e) => setConfig({ ...config, defaultCommissionPercent: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Tax Percent (%)">
              <input type="number" value={config.taxPercent} onChange={(e) => setConfig({ ...config, taxPercent: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="COD Max Order Amount (₹)">
              <input type="number" value={config.codMaxOrderAmount ?? 5000} onChange={(e) => setConfig({ ...config, codMaxOrderAmount: Number(e.target.value) })} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={config.codEnabled} onChange={(e) => setConfig({ ...config, codEnabled: e.target.checked })} className="w-4 h-4 accent-indigo-600" />
            Enable Cash on Delivery (COD)
          </label>
          <Button type="submit">Save Platform Config</Button>
        </form>
      )}

      <Modal
        open={Boolean(releaseModal)}
        title="Release Settlement"
        subtitle={releaseModal ? `${releaseModal.partyName} — ₹${Number(releaseModal.netPayable).toFixed(2)}` : ''}
        onClose={() => setReleaseModal(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setReleaseModal(null)}>Cancel</Button>
            <Button variant="success" onClick={() => void handleRelease()}>Confirm Paid</Button>
          </>
        }
      >
        <FormField label="Bank / UPI Reference (UTR)" required>
          <input
            type="text"
            value={txRef}
            onChange={(e) => setTxRef(e.target.value)}
            placeholder="e.g. UTR1234567890"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>
      </Modal>
    </div>
  );
};

export default ManageFinance;
