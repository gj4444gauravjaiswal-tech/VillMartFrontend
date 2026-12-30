import { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  HeadphonesIcon,
  RefreshCw,
  ShoppingBag,
  Store,
  Truck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  FormField,
  Modal,
  StatCard,
  type DataTableColumn,
} from '@/components';
import {
  deliveryModeLabel,
  portalService,
  type AdminDashboardSummary,
  type AdminShopRow,
  type ReportRow,
  type SellerOrderRow,
  type SettlementRow,
  type SupportTicketRow,
} from '@/services/portal.service';

type AdminTab = 'overview' | 'shops' | 'orders' | 'settlements' | 'tickets' | 'reports';

export function AdminPortalPage() {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [shops, setShops] = useState<AdminShopRow[]>([]);
  const [orders, setOrders] = useState<SellerOrderRow[]>([]);
  const [settlements, setSettlements] = useState<SettlementRow[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  // Modals
  const [selectedShop, setSelectedShop] = useState<AdminShopRow | null>(null);
  const [shopAction, setShopAction] = useState<'approve' | 'reject' | null>(null);
  const [releaseModal, setReleaseModal] = useState<SettlementRow | null>(null);
  const [txRef, setTxRef] = useState('');
  const [txError, setTxError] = useState('');
  const [ticketModal, setTicketModal] = useState<SupportTicketRow | null>(null);
  const [ticketStatus, setTicketStatus] = useState('InProgress');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sumRes, shopRes, ordRes, setRes, tktRes, repRes] = await Promise.all([
        portalService.getAdminDashboard(),
        portalService.getAdminShops(),
        portalService.getAdminOrders(),
        portalService.getAdminSettlements(),
        portalService.getAdminTickets(),
        portalService.getSalesReport(),
      ]);
      setSummary(sumRes.data?.data ?? null);
      setShops(shopRes.data?.data?.items ?? []);
      setOrders(ordRes.data?.data?.items ?? []);
      setSettlements(setRes.data?.data?.items ?? []);
      setTickets(tktRes.data?.data?.items ?? []);
      setReports(repRes.data?.data ?? []);
    } catch {
      setAlert({ type: 'error', message: 'Failed to load some Admin Portal data. Ensure API is running and you are signed in as Admin.' });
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

  const handleConfirmShopAction = async () => {
    if (!selectedShop || !shopAction) return;
    try {
      await portalService.updateShopStatus(selectedShop.shopkeeperId, {
        isApproved: shopAction === 'approve',
        isOpen: shopAction === 'approve',
        deliveryMode: selectedShop.deliveryMode,
        reason: shopAction === 'approve' ? 'Approved by Admin' : 'Rejected by Admin',
      });
      setAlert({
        type: 'success',
        message: `${selectedShop.shopName} ${shopAction === 'approve' ? 'approved' : 'rejected'}.`,
      });
      setSelectedShop(null);
      setShopAction(null);
      void loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Could not update shop status.' });
    }
  };

  const handleReleaseSettlement = async () => {
    if (!releaseModal) return;
    if (!txRef.trim()) {
      setTxError('Transaction reference is required.');
      return;
    }
    try {
      await portalService.releaseSettlement(releaseModal.id, releaseModal.partyType, txRef.trim());
      setAlert({ type: 'success', message: `Settlement released for ${releaseModal.partyName}.` });
      setReleaseModal(null);
      setTxRef('');
      setTxError('');
      void loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Failed to release settlement.' });
    }
  };

  const handleUpdateTicket = async () => {
    if (!ticketModal) return;
    try {
      await portalService.updateAdminTicket(ticketModal.id, { ticketStatus });
      setAlert({ type: 'success', message: `Ticket ${ticketModal.ticketNumber} updated to ${ticketStatus}.` });
      setTicketModal(null);
      void loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Failed to update ticket status.' });
    }
  };

  const shopCols: DataTableColumn<AdminShopRow>[] = [
    { key: 'shopName', header: 'Shop', sortable: true, sortAccessor: (r) => r.shopName, render: (r) => <div><p className="font-semibold text-slate-900">{r.shopName}</p><p className="text-xs text-slate-500">{r.ownerName}</p></div> },
    { key: 'contact', header: 'Contact', render: (r) => <div className="text-xs"><p>{r.email || '—'}</p><p className="text-slate-500">{r.phone || '—'}</p></div> },
    { key: 'delivery', header: 'Delivery Mode', sortable: true, sortAccessor: (r) => r.deliveryMode, render: (r) => <Badge label={deliveryModeLabel(r.deliveryMode)} tone="indigo" /> },
    { key: 'radius', header: 'Radius', sortable: true, sortAccessor: (r) => r.deliveryRadiusKm, render: (r) => `${r.deliveryRadiusKm} km` },
    { key: 'status', header: 'Status', sortable: true, sortAccessor: (r) => r.isApproved ? 1 : 0, render: (r) => <Badge label={r.isApproved ? 'Approved' : 'Pending'} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          {!r.isApproved && (
            <Button size="sm" variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />} onClick={() => { setSelectedShop(r); setShopAction('approve'); }}>
              Approve
            </Button>
          )}
          <Button size="sm" variant="danger" icon={<XCircle className="h-3.5 w-3.5" />} onClick={() => { setSelectedShop(r); setShopAction('reject'); }}>
            {r.isApproved ? 'Suspend' : 'Reject'}
          </Button>
        </div>
      ),
    },
  ];

  const orderCols: DataTableColumn<SellerOrderRow>[] = [
    { key: 'num', header: 'Sub-Order #', sortable: true, sortAccessor: (r) => r.sellerOrderNumber, render: (r) => <span className="font-semibold text-slate-900">{r.sellerOrderNumber}</span> },
    { key: 'parent', header: 'Parent #', sortable: true, sortAccessor: (r) => r.parentOrderId, render: (r) => `#${r.parentOrderId}` },
    { key: 'shop', header: 'Shop', sortable: true, sortAccessor: (r) => r.shopName, render: (r) => r.shopName },
    { key: 'mode', header: 'Fulfilment', render: (r) => <Badge label={deliveryModeLabel(r.deliveryMode)} tone="indigo" /> },
    { key: 'amount', header: 'Amount', sortable: true, sortAccessor: (r) => r.totalAmount, render: (r) => `₹${Number(r.totalAmount).toFixed(2)}` },
    { key: 'status', header: 'Status', sortable: true, sortAccessor: (r) => r.orderStatus, render: (r) => <Badge label={r.orderStatus} /> },
    { key: 'date', header: 'Created', sortable: true, sortAccessor: (r) => r.createdAt, render: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  const settlementCols: DataTableColumn<SettlementRow>[] = [
    { key: 'party', header: 'Party', sortable: true, sortAccessor: (r) => r.partyName, render: (r) => <div><p className="font-semibold text-slate-900">{r.partyName}</p><p className="text-xs text-slate-500">{r.partyType}</p></div> },
    { key: 'gross', header: 'Gross Sales', sortable: true, sortAccessor: (r) => r.grossAmount, render: (r) => `₹${Number(r.grossAmount).toFixed(2)}` },
    { key: 'comm', header: 'Commission', sortable: true, sortAccessor: (r) => r.commissionDeducted, render: (r) => `₹${Number(r.commissionDeducted).toFixed(2)}` },
    { key: 'net', header: 'Net Payable', sortable: true, sortAccessor: (r) => r.netPayable, render: (r) => <span className="font-semibold text-emerald-700">₹{Number(r.netPayable).toFixed(2)}</span> },
    { key: 'status', header: 'Status', sortable: true, sortAccessor: (r) => r.settlementStatus, render: (r) => <Badge label={r.settlementStatus} /> },
    {
      key: 'actions',
      header: 'Action',
      render: (r) =>
        r.settlementStatus !== 'Paid' ? (
          <Button size="sm" onClick={() => { setReleaseModal(r); setTxRef(''); setTxError(''); }}>Release</Button>
        ) : <span className="text-xs text-slate-400">Settled</span>,
    },
  ];

  const ticketCols: DataTableColumn<SupportTicketRow>[] = [
    { key: 'num', header: 'Ticket #', sortable: true, sortAccessor: (r) => r.ticketNumber, render: (r) => <span className="font-semibold">{r.ticketNumber}</span> },
    { key: 'cat', header: 'Category', sortable: true, sortAccessor: (r) => r.category, render: (r) => r.category },
    { key: 'subj', header: 'Subject', render: (r) => r.subject },
    { key: 'prio', header: 'Priority', sortable: true, sortAccessor: (r) => r.priority, render: (r) => <Badge label={r.priority} /> },
    { key: 'status', header: 'Status', sortable: true, sortAccessor: (r) => r.ticketStatus, render: (r) => <Badge label={r.ticketStatus} /> },
    {
      key: 'actions',
      header: 'Action',
      render: (r) => (
        <Button size="sm" variant="secondary" onClick={() => { setTicketModal(r); setTicketStatus(r.ticketStatus); }}>
          Update
        </Button>
      ),
    },
  ];

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'shops', label: 'Shops & KYC', icon: <Store className="h-4 w-4" /> },
    { id: 'orders', label: 'Sub-Orders', icon: <ClipboardList className="h-4 w-4" /> },
    { id: 'settlements', label: 'Settlements', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'tickets', label: 'Support Queue', icon: <HeadphonesIcon className="h-4 w-4" /> },
    { id: 'reports', label: 'Sales Reports', icon: <BarChart3 className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">VillMart Admin Console</h1>
          <p className="text-sm text-slate-500">Unified control for shops, sub-orders, delivery, settlements, and support.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={loadAll}>
          Refresh Data
        </Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
              tab === t.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Customers" value={summary?.totalCustomers ?? 0} icon={<Users className="h-5 w-5" />} accent="indigo" />
          <StatCard label="Active Shops" value={summary?.totalShops ?? 0} hint={`${summary?.pendingApprovals ?? 0} pending KYC`} icon={<Store className="h-5 w-5" />} accent="emerald" />
          <StatCard label="Delivery Partners" value={summary?.totalDeliveryPartners ?? 0} icon={<Truck className="h-5 w-5" />} accent="amber" />
          <StatCard label="Total Orders" value={summary?.totalOrders ?? 0} hint={`${summary?.pendingOrders ?? 0} pending`} icon={<ShoppingBag className="h-5 w-5" />} accent="indigo" />
          <StatCard label="Total Revenue" value={`₹${Number(summary?.totalRevenue ?? 0).toFixed(2)}`} accent="emerald" />
          <StatCard label="Platform Commissions" value={`₹${Number(summary?.totalCommissions ?? 0).toFixed(2)}`} accent="indigo" />
          <StatCard label="Catalog Products" value={summary?.totalProducts ?? 0} accent="slate" />
          <StatCard label="Open Support Tickets" value={summary?.openTickets ?? 0} accent="rose" />
        </div>
      )}

      {tab === 'shops' && <DataTable data={shops} columns={shopCols} rowKey={(r) => r.shopkeeperId} loading={loading} searchPlaceholder="Search shops, owners, email..." />}
      {tab === 'orders' && <DataTable data={orders} columns={orderCols} rowKey={(r) => r.sellerOrderId} loading={loading} searchPlaceholder="Search sub-order #, shop, status..." />}
      {tab === 'settlements' && <DataTable data={settlements} columns={settlementCols} rowKey={(r) => r.id} loading={loading} searchPlaceholder="Search seller or status..." />}
      {tab === 'tickets' && <DataTable data={tickets} columns={ticketCols} rowKey={(r) => r.id} loading={loading} searchPlaceholder="Search ticket #, category, subject..." />}
      {tab === 'reports' && (
        <DataTable
          data={reports}
          rowKey={(r) => r.label}
          loading={loading}
          searchPlaceholder="Filter report rows..."
          columns={[
            { key: 'label', header: 'Seller / Shop', sortable: true, sortAccessor: (r) => r.label, render: (r) => <span className="font-semibold">{r.label}</span> },
            { key: 'count', header: 'Orders', sortable: true, sortAccessor: (r) => r.orderCount, render: (r) => r.orderCount },
            { key: 'gross', header: 'Gross Sales', sortable: true, sortAccessor: (r) => r.grossSales, render: (r) => `₹${Number(r.grossSales).toFixed(2)}` },
            { key: 'net', header: 'Est. Seller Net', sortable: true, sortAccessor: (r) => r.netAmount, render: (r) => <span className="text-emerald-700 font-semibold">₹{Number(r.netAmount).toFixed(2)}</span> },
          ]}
        />
      )}

      <ConfirmDialog
        open={Boolean(selectedShop && shopAction)}
        title={shopAction === 'approve' ? 'Approve Shop' : 'Suspend / Reject Shop'}
        message={`Are you sure you want to ${shopAction} "${selectedShop?.shopName}"? This action will be recorded in the audit log.`}
        confirmText={shopAction === 'approve' ? 'Approve' : 'Confirm'}
        danger={shopAction === 'reject'}
        onConfirm={handleConfirmShopAction}
        onCancel={() => { setSelectedShop(null); setShopAction(null); }}
      />

      <Modal
        open={Boolean(releaseModal)}
        title="Release Settlement"
        subtitle={releaseModal ? `${releaseModal.partyName} — Net Payable ₹${Number(releaseModal.netPayable).toFixed(2)}` : ''}
        onClose={() => setReleaseModal(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setReleaseModal(null)}>Cancel</Button>
            <Button variant="success" onClick={handleReleaseSettlement}>Mark Paid</Button>
          </>
        }
      >
        <FormField label="Bank / UPI Transaction Reference" required error={txError}>
          <input
            type="text"
            value={txRef}
            onChange={(e) => { setTxRef(e.target.value); setTxError(''); }}
            placeholder="e.g. UTR1234567890"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
        </FormField>
      </Modal>

      <Modal
        open={Boolean(ticketModal)}
        title={`Update Ticket ${ticketModal?.ticketNumber ?? ''}`}
        onClose={() => setTicketModal(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setTicketModal(null)}>Cancel</Button>
            <Button onClick={handleUpdateTicket}>Save Status</Button>
          </>
        }
      >
        <FormField label="Ticket Status" required>
          <select
            value={ticketStatus}
            onChange={(e) => setTicketStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="Open">Open</option>
            <option value="InProgress">In Progress</option>
            <option value="WaitingCustomer">Waiting Customer</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </FormField>
      </Modal>
    </div>
  );
}

export default AdminPortalPage;
