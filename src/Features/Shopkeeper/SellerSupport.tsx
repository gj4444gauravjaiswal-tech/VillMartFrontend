import React, { useState } from 'react';
import { HeadphonesIcon } from 'lucide-react';
import { Alert, Button, FormField } from '@/components';
import { portalService } from '@/services/portal.service';

export const SellerSupport: React.FC = () => {
  const [category, setCategory] = useState('Order Issue');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      setAlert({ type: 'error', message: 'Subject and description are required.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await portalService.createSellerSupportTicket({
        category,
        subject: subject.trim(),
        description: description.trim(),
      });
      const ticketNo = res.data?.data?.ticketNumber;
      setAlert({
        type: 'success',
        message: ticketNo
          ? `Support ticket ${ticketNo} created successfully.`
          : 'Support ticket submitted successfully.',
      });
      setSubject('');
      setDescription('');
    } catch {
      setAlert({ type: 'error', message: 'Failed to submit support ticket.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Seller Help &amp; Support</h1>
        <p className="text-sm text-slate-500">
          Raise a ticket for order disputes, payouts, KYC approval, or product listing issues.
        </p>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="bg-white rounded-3xl border border-slate-100 p-6 shadow-2xs space-y-4"
      >
        <div className="flex items-center gap-2 text-orange-600 font-bold text-sm">
          <HeadphonesIcon className="w-5 h-5" />
          Contact VillMart Admin
        </div>

        <FormField label="Category" required>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="Order Issue">Order Issue</option>
            <option value="Payment / Settlement">Payment / Settlement</option>
            <option value="Product Approval">Product Approval</option>
            <option value="KYC & Account">KYC &amp; Account</option>
            <option value="Delivery Partner">Delivery Partner Issue</option>
          </select>
        </FormField>

        <FormField label="Subject" required>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Settlement pending for VM-SO-101"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField label="Description" required>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your issue..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <Button type="submit" loading={submitting}>
          Submit Support Ticket
        </Button>
      </form>
    </div>
  );
};

export default SellerSupport;
