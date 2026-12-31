import React, { useEffect, useState } from 'react';
import { AlertTriangle, Boxes, History, RefreshCw } from 'lucide-react';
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
  type InventoryMovementRow,
  type SellerInventoryRow,
  unwrapItems,
} from '@/services/portal.service';
import { DropdownSelect } from '@/Shared/Components/Forms';

export const SellerInventory: React.FC = () => {
  const [tab, setTab] = useState<'stock' | 'movements'>('stock');
  const [inventory, setInventory] = useState<SellerInventoryRow[]>([]);
  const [movements, setMovements] = useState<InventoryMovementRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [selected, setSelected] = useState<SellerInventoryRow | null>(null);
  const [txType, setTxType] = useState('IN');
  const [qty, setQty] = useState('10');
  const [remarks, setRemarks] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [invRes, movRes] = await Promise.allSettled([
        portalService.getSellerInventory(0, 100),
        portalService.getInventoryMovements(),
      ]);
      if (invRes.status === 'fulfilled') setInventory(unwrapItems<SellerInventoryRow>(invRes.value.data?.data));
      if (movRes.status === 'fulfilled') setMovements(unwrapItems<InventoryMovementRow>(movRes.value.data?.data));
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

  const handleAdjust = async () => {
    if (!selected) return;
    const numericQty = Number(qty);
    if (!Number.isFinite(numericQty) || numericQty === 0) {
      setAlert({ type: 'error', message: 'Enter a non-zero quantity.' });
      return;
    }
    try {
      await portalService.adjustSellerInventory(selected.shopProductId, {
        transactionType: txType,
        quantity: numericQty,
        remarks: remarks.trim() || undefined,
      });
      setAlert({ type: 'success', message: `Stock updated for ${selected.productName}.` });
      setSelected(null);
      setRemarks('');
      await loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Failed to update stock.' });
    }
  };

  const stockCols: DataTableColumn<SellerInventoryRow>[] = [
    { key: 'name', header: 'Product', sortable: true, sortAccessor: (r) => r.productName, render: (r) => <span className="font-semibold text-slate-900">{r.productName}</span> },
    { key: 'price', header: 'Price / MRP', render: (r) => `₹${r.sellingPrice} / ₹${r.mrp}` },
    { key: 'avail', header: 'Available', sortable: true, sortAccessor: (r) => r.availableQuantity, render: (r) => <span className={r.availableQuantity <= r.lowStockThreshold ? 'font-bold text-rose-600' : 'font-bold text-emerald-700'}>{r.availableQuantity}</span> },
    { key: 'res', header: 'Reserved', render: (r) => r.reservedQuantity },
    { key: 'state', header: 'State', render: (r) => <Badge label={r.availableQuantity <= r.lowStockThreshold ? 'Low Stock' : 'In Stock'} tone={r.availableQuantity <= r.lowStockThreshold ? 'red' : 'green'} /> },
    { key: 'act', header: 'Adjust', render: (r) => <Button size="sm" variant="secondary" onClick={() => { setSelected(r); setQty('10'); setTxType('IN'); }}>Adjust Stock</Button> },
  ];

  const moveCols: DataTableColumn<InventoryMovementRow>[] = [
    { key: 'prod', header: 'Product', render: (r) => <span className="font-semibold">{r.productName || `#${r.shopProductId}`}</span> },
    { key: 'type', header: 'Type', render: (r) => <Badge label={r.transactionType} /> },
    { key: 'qty', header: 'Qty', render: (r) => r.quantity },
    { key: 'rem', header: 'Remarks', render: (r) => r.remarks || '—' },
    { key: 'date', header: 'Date', render: (r) => new Date(r.createdAt).toLocaleString() },
  ];

  const lowCount = inventory.filter((i) => i.availableQuantity <= i.lowStockThreshold).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Inventory &amp; Stock Ledger</h1>
          <p className="text-sm text-slate-500">Track real-time stock quantities, low-stock alerts, and movement history.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={() => void loadAll()}>
          Refresh
        </Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total Listings" value={inventory.length} icon={<Boxes className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Low Stock Items" value={lowCount} icon={<AlertTriangle className="h-5 w-5" />} accent="rose" />
        <StatCard label="Recent Movements" value={movements.length} icon={<History className="h-5 w-5" />} accent="emerald" />
      </div>

      <div className="flex gap-2">
        <Button variant={tab === 'stock' ? 'primary' : 'secondary'} onClick={() => setTab('stock')}>Current Stock</Button>
        <Button variant={tab === 'movements' ? 'primary' : 'secondary'} onClick={() => setTab('movements')}>Movement History</Button>
      </div>

      {tab === 'stock' ? (
        <DataTable data={inventory} columns={stockCols} rowKey={(r) => r.shopProductId} loading={loading} searchPlaceholder="Search product..." />
      ) : (
        <DataTable data={movements} columns={moveCols} rowKey={(r) => String(r.id ?? `${r.shopProductId}-${r.createdAt}`)} loading={loading} searchPlaceholder="Search movements..." />
      )}

      <Modal
        open={Boolean(selected)}
        title="Adjust Stock"
        subtitle={selected?.productName}
        onClose={() => setSelected(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
            <Button onClick={() => void handleAdjust()}>Save Adjustment</Button>
          </>
        }
      >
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
          <FormField label="Quantity" required>
            <input type="number" value={qty} onChange={(e) => setQty(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </FormField>
          <FormField label="Remarks">
            <input type="text" value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="e.g. Morning restock" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </FormField>
        </div>
      </Modal>
    </div>
  );
};

export default SellerInventory;
