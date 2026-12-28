import React, { useEffect, useMemo, useState } from 'react';
import { Clock, CreditCard, IndianRupee, Receipt } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
import { useStore, type PaymentRecord } from '@/Core/Context/StoreContext';
import { villageMartApi } from '@/Core/Services/villagemart.service';
import { DataTable, type Column } from '@/Shared/Components/Tables';
import { FilterTabs, PageHeader, StatCard, StatusPill, money, shortDate } from '@/Shared/Components/Panel';

const METHODS: Record<PaymentRecord['paymentMethod'], string> = {
  razorpay: 'Razorpay', upi: 'UPI', card: 'Card', cod: 'Cash on delivery',
};

const UserPayments: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { payments, orders } = useStore();
  const [status, setStatus] = useState('');
  const [apiPayments, setApiPayments] = useState<PaymentRecord[]>([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    villageMartApi
      .getPayments({ pageNumber: 1, pageSize: 50 })
      .then((res) => {
        if (!active || !res?.data) return;
        setApiPayments(
          res.data.map((p) => ({
            id: p.id,
            orderId: p.orderNumber || String(p.orderId),
            amount: p.amount,
            currency: 'INR',
            paymentMethod: p.paymentMethod?.toLowerCase() === 'cod' ? 'cod' : 'razorpay',
            status: (p.paymentStatus as PaymentRecord['status']) || 'Pending',
            razorpayOrderId: p.razorpayOrderId || undefined,
            razorpayPaymentId: p.razorpayPaymentId || undefined,
            createdAt: p.createdAt,
          })),
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const all = useMemo(() => {
    const localSynced = payments.map((p) => ({
      ...p,
      status: orders.find((o) => o.id === p.orderId)?.paymentStatus ?? p.status,
    }));
    const apiOrderIds = new Set(apiPayments.map((p) => p.orderId));
    return [...apiPayments, ...localSynced.filter((p) => !apiOrderIds.has(p.orderId))];
  }, [apiPayments, orders, payments]);
  const rows = all.filter((p) => !status || p.status === status);
  const total = (s: PaymentRecord['status']) => all.filter((p) => p.status === s).reduce((sum, p) => sum + p.amount, 0);

  const columns: Column<PaymentRecord>[] = [
    { header: 'Order', cell: (p) => <span className="font-bold text-slate-900">{p.orderId}</span> },
    { header: 'Date', cell: (p) => shortDate(p.createdAt) },
    { header: 'Method', cell: (p) => METHODS[p.paymentMethod] },
    { header: 'Reference', cell: (p) => <span className="font-mono text-xs text-slate-500">{p.razorpayPaymentId || '—'}</span> },
    { header: 'Status', cell: (p) => <StatusPill status={p.status} /> },
    { header: 'Amount', align: 'right', cell: (p) => <span className="font-extrabold">{money(p.amount)}</span> },
  ];

  return (
    <>
      <PageHeader icon={<CreditCard className="w-5 h-5" />} title="Payment History" subtitle="Every payment for your orders." />
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Total paid" value={money(total('Paid'))} icon={<IndianRupee className="w-5 h-5" />} />
        <StatCard label="Pending" value={money(total('Pending'))} tone="amber" icon={<Clock className="w-5 h-5" />} />
        <StatCard label="Transactions" value={all.length} tone="sky" icon={<Receipt className="w-5 h-5" />} />
      </div>
      <FilterTabs value={status} onChange={setStatus} options={['Paid', 'Pending', 'Failed']} />
      <DataTable columns={columns} rows={rows} rowKey={(p) => p.id} emptyText="No payments yet." />
    </>
  );
};

export default UserPayments;
