import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Badge, Button, DataTable, type DataTableColumn } from '@/components';
import {
  deliveryModeLabel,
  portalService,
  type DeliveryJobRow,
  unwrapItems,
} from '@/services/portal.service';

export const DeliveryHistory: React.FC = () => {
  const [rows, setRows] = useState<DeliveryJobRow[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await portalService.getDeliveryAssignments(undefined, 100);
      const all = unwrapItems<DeliveryJobRow>(res.data?.data);
      setRows(all.filter((r) => ['Delivered', 'Failed', 'Cancelled'].includes(r.assignmentStatus)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadHistory();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadHistory]);

  const cols: DataTableColumn<DeliveryJobRow>[] = [
    { key: 'order', header: 'Order #', sortable: true, sortAccessor: (r) => r.sellerOrderNumber, render: (r) => <span className="font-semibold text-slate-900">{r.sellerOrderNumber}</span> },
    { key: 'shop', header: 'Shop', render: (r) => r.shopName },
    { key: 'mode', header: 'Mode', render: (r) => <Badge label={deliveryModeLabel(r.deliveryMode)} tone="green" /> },
    { key: 'dist', header: 'Distance', render: (r) => `${r.distanceKm} km` },
    { key: 'fee', header: 'Earned', render: (r) => `₹${Number(r.deliveryFee).toFixed(2)}` },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.assignmentStatus} /> },
    { key: 'date', header: 'Date', render: (r) => new Date(r.assignedAt).toLocaleString() },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Delivery History</h1>
          <p className="text-sm text-slate-500">All completed, failed, and cancelled deliveries.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={() => void loadHistory()}>
          Refresh
        </Button>
      </div>

      <DataTable
        data={rows}
        columns={cols}
        rowKey={(r) => r.assignmentId}
        loading={loading}
        searchPlaceholder="Search history..."
      />
    </div>
  );
};

export default DeliveryHistory;
