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
  unwrapPage,
  unwrapResponseData,
} from '@/services/portal.service';
import { AdminBarChart, AdminDonutChart, type AdminChartItem } from '@/Features/Admin/AdminCharts';

type FinanceTab = 'settlements' | 'payments' | 'returns' | 'refunds' | 'config';

const asNumber = (value: unknown): number | undefined => {
  if (value === null || value === undefined || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const normalizePlatformConfig = (input: unknown): PlatformFeeConfig | null => {
  const payload = unwrapResponseData(input);
  if (!payload || typeof payload !== 'object') return null;
  const value = payload as Record<string, unknown>;
  const freeDeliveryThreshold = asNumber(value.freeDeliveryThreshold);
  const defaultDeliveryFee = asNumber(value.defaultDeliveryFee);
  const handlingFee = asNumber(value.handlingFee);
  const defaultCommissionPercent = asNumber(value.defaultCommissionPercent);
  const taxPercent = asNumber(value.taxPercent);
  if (
    freeDeliveryThreshold === undefined ||
    defaultDeliveryFee === undefined ||
    handlingFee === undefined ||
    defaultCommissionPercent === undefined ||
    taxPercent === undefined ||
    typeof value.codEnabled !== 'boolean'
  ) {
    return null;
  }
  return {
    id: asNumber(value.id),
    freeDeliveryThreshold,
    defaultDeliveryFee,
    handlingFee,
    defaultCommissionPercent,
    taxPercent,
    codEnabled: value.codEnabled,
    codMaxOrderAmount: asNumber(value.codMaxOrderAmount),
  };
};

const countByStatus = (
  groups: Array<{ prefix: string; values: string[] }>,
): AdminChartItem[] => {
  const counts = new Map<string, number>();
  groups.forEach(({ prefix, values }) => {
    values.forEach((status) => {
      const label = `${prefix} · ${status || 'Unknown'}`;
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
  });
  return [...counts].map(([label, value]) => ({ label, value }));
};

const formatRupees = (value: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

export const ManageFinance: React.FC = () => {
  const [tab, setTab] = useState<FinanceTab>('settlements');
  const [settlements, setSettlements] = useState<SettlementRow[]>([]);
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [returnsList, setReturnsList] = useState<ReturnRequestRow[]>([]);
  const [refunds, setRefunds] = useState<AdminRefundRow[]>([]);
  const [recordTotals, setRecordTotals] = useState({ settlements: 0, payments: 0, returns: 0, refunds: 0 });
  const [config, setConfig] = useState<PlatformFeeConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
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
      const failures: string[] = [];
      if (setRes.status === 'fulfilled') {
        const page = unwrapPage<SettlementRow>(setRes.value.data);
        setSettlements(page.items);
        setRecordTotals((previous) => ({ ...previous, settlements: page.totalRecords }));
      } else failures.push('settlements');
      if (payRes.status === 'fulfilled') {
        const page = unwrapPage<AdminPaymentRow>(payRes.value.data);
        setPayments(page.items);
        setRecordTotals((previous) => ({ ...previous, payments: page.totalRecords }));
      } else failures.push('payments');
      if (retRes.status === 'fulfilled') {
        const page = unwrapPage<ReturnRequestRow>(retRes.value.data);
        setReturnsList(page.items);
        setRecordTotals((previous) => ({ ...previous, returns: page.totalRecords }));
      } else failures.push('returns');
      if (refRes.status === 'fulfilled') {
        const page = unwrapPage<AdminRefundRow>(refRes.value.data);
        setRefunds(page.items);
        setRecordTotals((previous) => ({ ...previous, refunds: page.totalRecords }));
      } else failures.push('refunds');
      if (cfgRes.status === 'fulfilled') {
        const nextConfig = normalizePlatformConfig(cfgRes.value.data);
        if (nextConfig) setConfig(nextConfig);
        else failures.push('platform configuration');
      } else failures.push('platform configuration');
      setLoadError(
        failures.length
          ? `Could not load ${failures.join(', ')}. Check the Admin API response and refresh.`
          : '',
      );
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
    if (!config) {
      setAlert({ type: 'error', message: 'Platform configuration is not loaded yet.' });
      return;
    }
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
          <Button size="sm" variant="success" onClick={() => { setReleaseModal(r); setTxRef(''); }}>Release</Button>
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
          <h1 className="text-2xl font-extrabold text-lime-950">Finance, Returns &amp; Settings</h1>
          <p className="text-sm text-slate-500">Manage settlements, payments, returns, refunds, and platform fee rules.</p>
        </div>
        <Button variant="success" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={() => void loadAll()}>
          Refresh
        </Button>
      </div>

      {loadError && <Alert type="error" message={loadError} onClose={() => setLoadError('')} />}
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Settlements" value={recordTotals.settlements} hint={`${settlements.length} loaded`} icon={<Wallet className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Payments" value={recordTotals.payments} hint={`${payments.length} loaded`} icon={<CreditCard className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Returns" value={recordTotals.returns} hint={`${returnsList.length} loaded`} icon={<RotateCcw className="h-5 w-5" />} accent="amber" />
        <StatCard label="Refunds" value={recordTotals.refunds} hint={`${refunds.length} loaded`} icon={<CheckCircle2 className="h-5 w-5" />} accent="rose" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminBarChart
          title="Settlement flow"
          subtitle={`Totals across ${settlements.length} loaded settlement records`}
          items={[
            { label: 'Gross sales', value: settlements.reduce((sum, row) => sum + (Number(row.grossAmount) || 0), 0) },
            { label: 'Commission deducted', value: settlements.reduce((sum, row) => sum + (Number(row.commissionDeducted) || 0), 0) },
            { label: 'Net payable', value: settlements.reduce((sum, row) => sum + (Number(row.netPayable) || 0), 0) },
          ]}
          formatValue={formatRupees}
          emptyMessage={loading ? 'Loading settlement data…' : 'No settlement totals available yet.'}
        />
        <AdminDonutChart
          title="Finance request status"
          subtitle="Payment, return, and refund statuses from loaded records"
          items={countByStatus([
            { prefix: 'Payment', values: payments.map((row) => row.paymentStatus || 'Pending') },
            { prefix: 'Return', values: returnsList.map((row) => row.returnStatus || row.status || 'Requested') },
            { prefix: 'Refund', values: refunds.map((row) => row.refundStatus || row.status || 'Pending') },
          ])}
          emptyMessage={loading ? 'Loading finance activity…' : 'No payment, return, or refund records available yet.'}
        />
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
          <Button key={id} variant={tab === id ? 'success' : 'secondary'} onClick={() => setTab(id)}>
            {id === 'config' && <Settings className="h-4 w-4 mr-1" />}
            {label}
          </Button>
        ))}
      </div>

      {tab === 'settlements' && (
        <DataTable data={settlements} columns={settlementCols} rowKey={(r) => r.id} loading={loading} searchPlaceholder="Search party or status..." />
      )}
      {tab === 'payments' && (
        <DataTable data={payments} columns={paymentCols} rowKey={(r) => String(r.id ?? r.paymentId ?? `${r.orderId ?? 'payment'}-${r.createdAt ?? ''}`)} loading={loading} searchPlaceholder="Search order #, customer, ref..." />
      )}
      {tab === 'returns' && (
        <DataTable data={returnsList} columns={returnCols} rowKey={(r) => String(r.id ?? r.returnRequestId ?? `${r.orderId ?? 'return'}-${r.createdAt ?? ''}`)} loading={loading} searchPlaceholder="Search returns..." />
      )}
      {tab === 'refunds' && (
        <DataTable data={refunds} columns={refundCols} rowKey={(r) => String(r.id ?? r.refundId ?? `${r.orderId ?? 'refund'}-${r.createdAt ?? ''}`)} loading={loading} searchPlaceholder="Search refunds..." />
      )}
      {tab === 'config' && (
        <form onSubmit={(e) => void handleSaveConfig(e)} className="max-w-2xl space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-lime-950">Delivery &amp; Commission Settings</h2>
          {!config && (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              Platform settings are unavailable until the configuration API returns valid data.
            </p>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Free Delivery Threshold (₹)" required>
              <input type="number" value={config?.freeDeliveryThreshold ?? ''} disabled={!config} onChange={(e) => setConfig((current) => current ? { ...current, freeDeliveryThreshold: Number(e.target.value) } : current)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Default Delivery Fee (₹)" required>
              <input type="number" value={config?.defaultDeliveryFee ?? ''} disabled={!config} onChange={(e) => setConfig((current) => current ? { ...current, defaultDeliveryFee: Number(e.target.value) } : current)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Handling Fee (₹)">
              <input type="number" value={config?.handlingFee ?? ''} disabled={!config} onChange={(e) => setConfig((current) => current ? { ...current, handlingFee: Number(e.target.value) } : current)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Default Commission (%)">
              <input type="number" value={config?.defaultCommissionPercent ?? ''} disabled={!config} onChange={(e) => setConfig((current) => current ? { ...current, defaultCommissionPercent: Number(e.target.value) } : current)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="Tax Percent (%)">
              <input type="number" value={config?.taxPercent ?? ''} disabled={!config} onChange={(e) => setConfig((current) => current ? { ...current, taxPercent: Number(e.target.value) } : current)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
            <FormField label="COD Max Order Amount (₹)">
              <input type="number" value={config?.codMaxOrderAmount ?? ''} disabled={!config} onChange={(e) => setConfig((current) => current ? { ...current, codMaxOrderAmount: Number(e.target.value) } : current)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={config?.codEnabled ?? false} disabled={!config} onChange={(e) => setConfig((current) => current ? { ...current, codEnabled: e.target.checked } : current)} className="w-4 h-4 accent-lime-600" />
            Enable Cash on Delivery (COD)
          </label>
          <Button type="submit" variant="success" disabled={!config}>Save Platform Config</Button>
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
