import React, { useCallback, useEffect, useState } from 'react';
import { IndianRupee, MessageSquare, RefreshCw, Star, Wallet } from 'lucide-react';
import { useAuth } from '@/Core/Context/useAuth';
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
  const { user } = useAuth();
  const shopkeeperId = user?.shopkeeperId ?? 0;
  const [tab, setTab] = useState<'earnings' | 'reviews'>('earnings');
  const [earnings, setEarnings] = useState<SellerEarningsSummary | null>(null);
  const [settlements, setSettlements] = useState<SettlementRow[]>([]);
  const [reviews, setReviews] = useState<SellerReviewRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [replyTarget, setReplyTarget] = useState<SellerReviewRow | null>(null);
  const [replyText, setReplyText] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [earnRes, setRes, revRes] = await Promise.allSettled([
        portalService.getSellerEarnings(shopkeeperId),
        portalService.getSellerSettlements(100),
        portalService.getSellerReviews(),
      ]);
      const failures: string[] = [];

      if (earnRes.status === 'fulfilled' && earnRes.value.data?.data) {
        setEarnings(earnRes.value.data.data);
      } else {
        failures.push('earnings');
      }

      if (setRes.status === 'fulfilled') {
        setSettlements(unwrapItems<SettlementRow>(setRes.value.data));
      } else {
        failures.push('settlements');
      }

      if (revRes.status === 'fulfilled') {
        setReviews(revRes.value);
      } else {
        failures.push('customer reviews');
      }

      if (failures.length > 0) {
        setAlert({ type: 'error', message: `Could not load ${failures.join(', ')} from the API.` });
      } else {
        setAlert((current) => current?.type === 'error' ? null : current);
      }
    } finally {
      setLoading(false);
    }
  }, [shopkeeperId]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadAll();
    }, 0);
    return () => window.clearTimeout(id);
  }, [loadAll]);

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

  const settlementTotals = settlements.reduce(
    (totals, row) => ({
      grossSales: totals.grossSales + (Number(row.grossAmount) || 0),
      commissionDeducted: totals.commissionDeducted + (Number(row.commissionDeducted) || 0),
      netEarnings: totals.netEarnings + (Number(row.netPayable) || 0),
    }),
    { grossSales: 0, commissionDeducted: 0, netEarnings: 0 },
  );
  const displayedEarnings = {
    grossSales: Number(earnings?.grossSales) || settlementTotals.grossSales,
    commissionDeducted: Number(earnings?.commissionDeducted) || settlementTotals.commissionDeducted,
    netEarnings: Number(earnings?.netEarnings) || settlementTotals.netEarnings,
  };

  const settlementCols: DataTableColumn<SettlementRow>[] = [
    { key: 'date', header: 'Date', render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { key: 'gross', header: 'Gross', render: (r) => `₹${Number(r.grossAmount).toFixed(2)}` },
    { key: 'comm', header: 'Commission', render: (r) => `₹${Number(r.commissionDeducted).toFixed(2)}` },
    { key: 'net', header: 'Net Payout', render: (r) => <span className="font-bold text-emerald-700">₹{Number(r.netPayable).toFixed(2)}</span> },
    { key: 'status', header: 'Status', render: (r) => <Badge label={r.settlementStatus} /> },
  ];

  const reviewCols: DataTableColumn<SellerReviewRow>[] = [
    { key: 'prod', header: 'Product', render: (r) => <span className="font-semibold">{r.productName?.trim() || (r.productId != null ? `Product #${r.productId}` : '—')}</span> },
    { key: 'cust', header: 'Customer', render: (r) => r.customerName?.trim() || (r.userId != null ? `Customer #${r.userId}` : '—') },
    { key: 'rate', header: 'Rating', render: (r) => <span className="font-bold text-amber-600">{r.rating ?? '—'}{r.rating != null ? ' ★' : ''}</span> },
    {
      key: 'comment',
      header: 'Review',
      render: (r) => (
        <div className="max-w-xs space-y-1 text-xs text-slate-700">
          {r.title?.trim() && <p className="font-semibold">{r.title}</p>}
          <p>{r.comment?.trim() || '—'}</p>
        </div>
      ),
    },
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
        <StatCard label="Gross Sales" value={`₹${displayedEarnings.grossSales.toFixed(2)}`} icon={<IndianRupee className="h-5 w-5" />} accent="indigo" />
        <StatCard label="Commission" value={`₹${displayedEarnings.commissionDeducted.toFixed(2)}`} icon={<Wallet className="h-5 w-5" />} accent="amber" />
        <StatCard label="Net Earnings" value={`₹${displayedEarnings.netEarnings.toFixed(2)}`} icon={<IndianRupee className="h-5 w-5" />} accent="emerald" />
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
        subtitle={replyTarget?.productName ?? (replyTarget?.productId != null ? `Product #${replyTarget.productId}` : undefined)}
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
