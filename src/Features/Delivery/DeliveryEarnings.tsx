import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, IndianRupee, RefreshCw, Wallet } from 'lucide-react';
import { Badge, Button, DataTable, StatCard, type DataTableColumn } from '@/components';
import {
  portalService,
  type DeliveryDashboardSummary,
  type DeliveryJobRow,
  unwrapItems,
} from '@/services/portal.service';

export const DeliveryEarnings: React.FC = () => {
  const [summary, setSummary] = useState<DeliveryDashboardSummary | null>(null);
  const [history, setHistory] = useState<DeliveryJobRow[]>([]);
  const [loading, setLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, histRes] = await Promise.allSettled([
        portalService.getDeliveryDashboard(),
        portalService.getDeliveryHistory(undefined, 100),
      ]);
      if (dashRes.status === 'fulfilled' && dashRes.value.data?.data) {
        setSummary(dashRes.value.data.data);
      }
      if (histRes.status === 'fulfilled') {
        setHistory(unwrapItems<DeliveryJobRow>(histRes.value.data?.data));
      }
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

  const cols: DataTableColumn<DeliveryJobRow>[] = [
    { key: 'order', header: 'Order #', render: (r) => <span className="font-semibold text-slate-900">{r.sellerOrderNumber}</span> },
    { key: 'shop', header: 'Shop', render: (r) => r.shopName },
    { key: 'dist', header: 'Distance', render: (r) => `${r.distanceKm} km` },
    { key: 'fee', header: 'Payout', sortable: true, sortAccessor: (r) => r.deliveryFee, render: (r) => <span className="font-bold text-emerald-700">₹{Number(r.deliveryFee).toFixed(2)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.assignmentStatus} /> },
    { key: 'date', header: 'Date', render: (r) => new Date(r.assignedAt).toLocaleDateString() },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Earnings &amp; Wallet</h1>
          <p className="text-sm text-slate-500">Track daily, weekly, and monthly payouts from completed deliveries.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={() => void loadAll()}>
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's Earnings" value={`₹${Number(summary?.todayEarnings ?? 0).toFixed(2)}`} icon={<IndianRupee className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Weekly Earnings" value={`₹${Number(summary?.weeklyEarnings ?? 0).toFixed(2)}`} icon={<Calendar className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Monthly Earnings" value={`₹${Number(summary?.monthlyEarnings ?? 0).toFixed(2)}`} icon={<Wallet className="h-5 w-5" />} accent="amber" />
        <StatCard label="Completed Deliveries" value={summary?.completedDeliveries ?? history.length} icon={<CheckCircle2 className="h-5 w-5" />} accent="emerald" />
      </div>

      <DataTable
        data={history}
        columns={cols}
        rowKey={(r) => r.assignmentId}
        loading={loading}
        searchPlaceholder="Search order #, shop..."
      />
    </div>
  );
};

export default DeliveryEarnings;
