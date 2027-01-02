import React, { useState } from 'react';
import { HeadphonesIcon } from 'lucide-react';
import { Alert, Button, FormField } from '@/components';
import { DropdownSelect } from '@/Shared/Components/Forms';
import { portalService } from '@/services/portal.service';

export const DeliverySupport: React.FC = () => {
  const [category, setCategory] = useState('Customer Unavailable');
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
      await portalService.createDeliverySupportTicket({
        category,
        subject: subject.trim(),
        description: description.trim(),
      });
      setAlert({ type: 'success', message: 'Support ticket submitted! Admin team will contact you shortly.' });
      setSubject('');
      setDescription('');
    } catch {
      setAlert({ type: 'error', message: 'Failed to create support ticket.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Help &amp; Support</h1>
        <p className="text-sm text-slate-500">Report customer unavailable, wrong address, damaged parcel, or payout questions.</p>
      </div>

      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}

      <form onSubmit={(e) => void handleSubmit(e)} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-lime-700 font-bold text-sm">
          <HeadphonesIcon className="w-5 h-5" />
          Raise a Delivery Ticket
        </div>

        <FormField label="Issue Type" required>
          <DropdownSelect
            value={category}
            onValueChange={setCategory}
            ariaLabel="Issue Type"
            options={[
              { label: 'Customer Unavailable', value: 'Customer Unavailable' },
              { label: 'Wrong Address', value: 'Wrong Address' },
              { label: 'Damaged Package', value: 'Damaged Package' },
              { label: 'OTP / App Issue', value: 'OTP / App Issue' },
              { label: 'Payout / Settlement Query', value: 'Payout Query' },
            ]}
          />
        </FormField>

        <FormField label="Subject / Order Number" required>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. VM-SO-102 — Customer not answering"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </FormField>

        <FormField label="Description" required>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain the issue briefly..."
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

export default DeliverySupport;
