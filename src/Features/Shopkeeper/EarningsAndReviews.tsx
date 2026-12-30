import React, { useEffect, useState } from 'react';
import { IndianRupee, MessageSquare, RefreshCw, Star, Wallet } from 'lucide-react';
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
  type SellerEarningsSummary,
  type SellerReviewRow,
  type SettlementRow,
  unwrapItems,
} from '@/services/portal.service';

export const SellerEarningsAndReviews: React.FC = () => {
  const [tab, setTab] = useState<'earnings' | 'reviews'>('earnings');
  const [earnings, setEarnings] = useState<SellerEarningsSummary | null>(null);
  const [settlements, setSettlements] = useState<SettlementRow[]>([]);
  const [reviews, setReviews] = useState<SellerReviewRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [replyTarget, setReplyTarget] = useState<SellerReviewRow | null>(null);
  const [replyText, setReplyText] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [earnRes, setRes, revRes] = await Promise.allSettled([
        portalService.getSellerEarnings(0),
        portalService.getSellerSettlements(100),
        portalService.getSellerReviews(),
      ]);
      if (earnRes.status === 'fulfilled' && earnRes.value.data?.data) setEarnings(earnRes.value.data.data);
      if (setRes.status === 'fulfilled') setSettlements(unwrapItems<SettlementRow>(setRes.value.data?.data));
      if (revRes.status === 'fulfilled') setReviews(unwrapItems<SellerReviewRow>(revRes.value.data?.data));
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

  const submitReply = async () => {
    if (!replyTarget || !replyText.trim()) return;
    try {
      await portalService.respondToReview(replyTarget.id, replyText.trim());
      setAlert({ type: 'success', message: 'Reply posted to customer review.' });
      setReplyTarget(null);
      setReplyText('');
      await loadAll();
    } catch {
      setAlert({ type: 'error', message: 'Could not post review response.' });
    }
  };

  const settlementCols: DataTableColumn<SettlementRow>[] = [
    { key: 'date', header: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { key: 'gross', header: 'Gross', render: (r) => `₹${Number(r.grossAmount).toFixed(2)}` },
    { key: 'comm', header: 'Commission', render: (r) => `₹${Number(r.commissionDeducted).toFixed(2)}` },
    { key: 'net', header: 'Net Payout', render: (r) => <span className="font-bold text-emerald-700">₹{Number(r.netPayable).toFixed(2)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.settlementStatus} /> },
  ];

  const reviewCols: DataTableColumn<SellerReviewRow>[] = [
    { key: 'prod', header: 'Product', render: (r) => <span className="font-semibold">{r.productName || 'Product'}</span> },
    { key: 'cust', header: 'Customer', render: (r) => r.customerName || 'Customer' },
    { key: 'rate', header: 'Rating', render: (r) => <span className="font-bold text-amber-600">{r.rating} ★</span> },
    { key: 'comment', header: 'Comment', render: (r) => <p className="max-w-xs text-xs text-slate-700">{r.comment}</p> },
    {
      key: 'act',
      header: 'Response',
      render: (r) =>
        r.sellerResponse ? (
          <span className="text-xs text-emerald-700 font-medium">{r.sellerResponse}</span>
        ) : (
          <Button size="sm" variant="secondary" icon={<MessageSquare className="h-3.5 w-3.5" />} onClick={() => { setReplyTarget(r); setReplyText(''); }}>
            Reply
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Earnings, Settlements &amp; Reviews</h1>
          <p className="text-sm text-slate-500">Monitor your store payouts, commission deductions, and customer feedback.</p>
        </div>
        <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} loading={loading} onClick={() => void loadAll()}>
          Refresh
        </Button>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Gross Sales" value={`₹${Number(earnings?.grossSales ?? 0).toFixed(2)}`} icon={<IndianRupee className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Commission" value={`₹${Number(earnings?.commissionDeducted ?? 0).toFixed(2)}`} icon={<Wallet className="h-5 w-5" />} accent="amber" />
        <StatCard label="Net Earnings" value={`₹${Number(earnings?.netEarnings ?? 0).toFixed(2)}`} icon={<IndianRupee className="h-5 w-5" />} accent="emerald" />
        <StatCard label="Reviews" value={reviews.length} icon={<Star className="h-5 w-5" />} accent="rose" />
      </div>

      <div className="flex gap-2">
        <Button variant={tab === 'earnings' ? 'primary' : 'secondary'} onClick={() => setTab('earnings')}>Settlement History</Button>
        <Button variant={tab === 'reviews' ? 'primary' : 'secondary'} onClick={() => setTab('reviews')}>Customer Reviews</Button>
      </div>

      {tab === 'earnings' ? (
        <DataTable data={settlements} columns={settlementCols} rowKey={(r) => r.id} loading={loading} searchPlaceholder="Search settlement status..." />
      ) : (
        <DataTable data={reviews} columns={reviewCols} rowKey={(r) => r.id} loading={loading} searchPlaceholder="Search reviews..." />
      )}

      <Modal
        open={Boolean(replyTarget)}
        title="Reply to Customer Review"
        subtitle={replyTarget?.productName}
        onClose={() => setReplyTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setReplyTarget(null)}>Cancel</Button>
            <Button onClick={() => void submitReply()}>Post Reply</Button>
          </>
        }
      >
        <FormField label="Your Response" required>
          <textarea
            rows={3}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Thank you for your feedback!"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>
      </Modal>
    </div>
  );
};

export default SellerEarningsAndReviews;
