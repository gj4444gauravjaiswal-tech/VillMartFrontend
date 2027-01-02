import { useEffect, useState } from 'react';
import { Boxes, CheckCircle2, ClipboardList, PackageCheck, RefreshCw, Truck, XCircle } from 'lucide-react';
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
  type SellerInventoryRow,
  type SellerOrderRow,
} from '@/services/portal.service';
import { DropdownSelect } from '@/Shared/Components/Forms';

export function SellerPortalPage() {
  const [tab, setTab] = useState<'orders' | 'inventory'>('orders');
  const [orders, setOrders] = useState<SellerOrderRow[]>([]);
  const [inventory, setInventory] = useState<SellerInventoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Stock adjustment modal
  const [stockItem, setStockItem] = useState<SellerInventoryRow | null>(null);
  const [txType, setTxType] = useState('IN');
  const [qty, setQty] = useState('10');
  const [remarks, setRemarks] = useState('');
  const [formError, setFormError] = useState('');

  // Reject / own-delivery modals
  const [rejectOrder, setRejectOrder] = useState<SellerOrderRow | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [ownDeliveryOrder, setOwnDeliveryOrder] = useState<SellerOrderRow | null>(null);
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordRes, invRes] = await Promise.all([
        portalService.getSellerOrders(0),
        portalService.getSellerInventory(0),
      ]);
      setOrders(ordRes.data?.data?.items ?? []);
      setInventory(invRes.data?.data?.items ?? []);
    } catch {
      setAlert({ type: 'error', message: 'Failed to load seller portal data. Sign in as Shopkeeper or Admin.' });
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
      await portalService.acceptSellerOrder(id);
      setAlert({ type: 'success', message: 'Sub-order accepted.' });
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Could not accept order.' });
    }
  };

  const handleReady = async (id: number) => {
    try {
      await portalService.markReadyForPickup(id);
      setAlert({ type: 'success', message: 'Sub-order marked Ready for Pickup.' });
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Could not update order status.' });
    }
  };

  const handleReject = async () => {
    if (!rejectOrder) return;
    if (!rejectReason.trim()) {
      setFormError('Rejection reason is required.');
      return;
    }
    try {
      await portalService.rejectSellerOrder(rejectOrder.sellerOrderId, rejectReason.trim());
      setAlert({ type: 'success', message: `Order ${rejectOrder.sellerOrderNumber} rejected.` });
      setRejectOrder(null);
      setRejectReason('');
      setFormError('');
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Could not reject order.' });
    }
  };

  const handleAssignOwnDelivery = async () => {
    if (!ownDeliveryOrder) return;
    if (!staffName.trim()) {
      setFormError('Delivery staff name is required.');
      return;
    }
    try {
      await portalService.assignOwnDelivery(ownDeliveryOrder.sellerOrderId, staffName.trim(), staffPhone.trim());
      setAlert({ type: 'success', message: `Assigned ${staffName} for seller delivery.` });
      setOwnDeliveryOrder(null);
      setStaffName('');
      setStaffPhone('');
      setFormError('');
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Failed to assign seller delivery.' });
    }
  };

  const handleAdjustStock = async () => {
    if (!stockItem) return;
    const numericQty = Number(qty);
    if (!Number.isFinite(numericQty) || numericQty === 0) {
      setFormError('Enter a non-zero quantity.');
      return;
    }
    try {
      await portalService.adjustSellerInventory(stockItem.shopProductId, {
        transactionType: txType,
        quantity: numericQty,
        remarks: remarks.trim() || undefined,
      });
      setAlert({ type: 'success', message: `Inventory updated for ${stockItem.productName}.` });
      setStockItem(null);
      setRemarks('');
      setFormError('');
      void loadData();
    } catch {
      setAlert({ type: 'error', message: 'Failed to adjust inventory.' });
    }
  };

  const orderColumns: DataTableColumn<SellerOrderRow>[] = [
    { key: 'num', header: 'Order #', sortable: true, sortAccessor: (r) => r.sellerOrderNumber, render: (r) => <span className="font-semibold text-slate-900">{r.sellerOrderNumber}</span> },
    { key: 'mode', header: 'Delivery Mode', render: (r) => <Badge label={deliveryModeLabel(r.deliveryMode)} tone="indigo" /> },
    { key: 'amount', header: 'Amount', sortable: true, sortAccessor: (r) => r.totalAmount, render: (r) => `₹${Number(r.totalAmount).toFixed(2)}` },
    { key: 'status', header: 'Status', sortable: true, sortAccessor: (r) => r.orderStatus, render: (r) => <Badge label={r.orderStatus} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          {r.orderStatus === 'Pending' && (
            <>
              <Button size="sm" variant="success" icon={<CheckCircle2 className="h-3.5 w-3.5" />} onClick={() => handleAccept(r.sellerOrderId)}>Accept</Button>
              <Button size="sm" variant="danger" icon={<XCircle className="h-3.5 w-3.5" />} onClick={() => { setRejectOrder(r); setFormError(''); }}>Reject</Button>
            </>
          )}
          {r.orderStatus === 'Accepted' && (
            <Button size="sm" icon={<PackageCheck className="h-3.5 w-3.5" />} onClick={() => handleReady(r.sellerOrderId)}>Ready for Pickup</Button>
          )}
          {(r.orderStatus === 'Accepted' || r.orderStatus === 'ReadyForPickup') && (
            <Button size="sm" variant="secondary" icon={<Truck className="h-3.5 w-3.5" />} onClick={() => { setOwnDeliveryOrder(r); setFormError(''); }}>Own Delivery</Button>
          )}
        </div>
      ),
    },
  ];

  const invColumns: DataTableColumn<SellerInventoryRow>[] = [
    { key: 'name', header: 'Product', sortable: true, sortAccessor: (r) => r.productName, render: (r) => <span className="font-semibold text-slate-900">{r.productName}</span> },
    { key: 'price', header: 'Selling / MRP', sortable: true, sortAccessor: (r) => r.sellingPrice, render: (r) => `₹${r.sellingPrice} / ₹${r.mrp}` },
    { key: 'avail', header: 'Available', sortable: true, sortAccessor: (r) => r.availableQuantity, render: (r) => <span className={r.availableQuantity <= r.lowStockThreshold ? 'font-semibold text-rose-600' : 'text-emerald-700 font-semibold'}>{r.availableQuantity}</span> },
    { key: 'res', header: 'Reserved', sortable: true, sortAccessor: (r) => r.reservedQuantity, render: (r) => r.reservedQuantity },
    { key: 'status', header: 'State', render: (r) => <Badge label={r.availableQuantity <= r.lowStockThreshold ? 'Low Stock' : 'In Stock'} tone={r.availableQuantity <= r.lowStockThreshold ? 'red' : 'green'} /> },
    {
      key: 'actions',
      header: 'Adjust',
      render: (r) => <Button size="sm" variant="secondary" onClick={() => { setStockItem(r); setQty('10'); setTxType('IN'); setFormError(''); }}>Adjust Stock</Button>,
    },
  ];

  const lowStockCount = inventory.filter((i) => i.availableQuantity <= i.lowStockThreshold).length;

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl space-y-6 px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Seller / Shopkeeper Console</h1>
          <p className="text-sm text-slate-500">Manage sub-orders, Platform &amp; Seller delivery assignment, and atomic stock ledger.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={loadData}>Refresh</Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Sub-Orders" value={orders.length} icon={<ClipboardList className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Catalog Offers" value={inventory.length} icon={<Boxes className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Low Stock Alerts" value={lowStockCount} icon={<Truck className="h-5 w-5" />} accent="rose" />
      </div>

      <div className="flex gap-2">
        <Button variant={tab === 'orders' ? 'primary' : 'secondary'} onClick={() => setTab('orders')}>Seller Sub-Orders</Button>
        <Button variant={tab === 'inventory' ? 'primary' : 'secondary'} onClick={() => setTab('inventory')}>Shop Inventory</Button>
      </div>

      {tab === 'orders' ? (
        <DataTable data={orders} columns={orderColumns} rowKey={(r) => r.sellerOrderId} loading={loading} searchPlaceholder="Search sub-order #, status..." />
      ) : (
        <DataTable data={inventory} columns={invColumns} rowKey={(r) => r.shopProductId} loading={loading} searchPlaceholder="Search product name..." />
      )}

      <Modal open={Boolean(stockItem)} title="Adjust Shop Inventory" subtitle={stockItem?.productName} onClose={() => setStockItem(null)} footer={<><Button variant="secondary" onClick={() => setStockItem(null)}>Cancel</Button><Button onClick={handleAdjustStock}>Save Adjustment</Button></>}>
        <div className="space-y-4">
          <FormField label="Transaction Type" required>
            <DropdownSelect
              ariaLabel="Transaction Type"
              value={txType}
              onValueChange={setTxType}
              options={[
                { label: 'Stock IN (+)', value: 'IN' },
                { label: 'Stock OUT (-)', value: 'OUT' },
                { label: 'Manual Adjust', value: 'ADJUST' },
                { label: 'Customer Return (+)', value: 'RETURN' },
              ]}
            />
          </FormField>
          <FormField label="Quantity" required error={formError}>
            <input type="number" value={qty} onChange={(e) => { setQty(e.target.value); setFormError(''); }} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </FormField>
          <FormField label="Remarks">
            <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="e.g. Morning restock" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </FormField>
        </div>
      </Modal>

      <Modal open={Boolean(rejectOrder)} title={`Reject ${rejectOrder?.sellerOrderNumber ?? ''}`} onClose={() => setRejectOrder(null)} footer={<><Button variant="secondary" onClick={() => setRejectOrder(null)}>Cancel</Button><Button variant="danger" onClick={handleReject}>Confirm Rejection</Button></>}>
        <FormField label="Reason for Rejection" required error={formError}>
          <textarea rows={3} value={rejectReason} onChange={(e) => { setRejectReason(e.target.value); setFormError(''); }} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="e.g. Item out of stock" />
        </FormField>
      </Modal>

      <Modal open={Boolean(ownDeliveryOrder)} title="Assign Seller Delivery Staff" subtitle={ownDeliveryOrder?.sellerOrderNumber} onClose={() => setOwnDeliveryOrder(null)} footer={<><Button variant="secondary" onClick={() => setOwnDeliveryOrder(null)}>Cancel</Button><Button onClick={handleAssignOwnDelivery}>Assign Staff</Button></>}>
        <div className="space-y-4">
          <FormField label="Staff Name" required error={formError}>
            <input type="text" value={staffName} onChange={(e) => { setStaffName(e.target.value); setFormError(''); }} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="e.g. Ramesh Kumar" />
          </FormField>
          <FormField label="Staff Phone">
            <input type="tel" value={staffPhone} onChange={(e) => setStaffPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="e.g. 9876543210" />
          </FormField>
        </div>
      </Modal>
    </div>
  );
}

export default SellerPortalPage;
