import { useEffect, useState } from 'react';
import { HelpCircle, MessageSquarePlus, Ticket } from 'lucide-react';
import {
  marketplaceService,
  type FaqDto,
  type SupportTicketDto,
} from '@/Core/Services/marketplace.service';
import { DropdownSelect } from '@/Shared/Components/Forms';

export function SupportCenter() {
  const [faqs, setFaqs] = useState<FaqDto[]>([]);
  const [tickets, setTickets] = useState<SupportTicketDto[]>([]);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Order');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('Medium');
  const [description, setDescription] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void marketplaceService
      .getFaqs()
      .then((res) => setFaqs(res.data?.data ?? []))
      .catch(() => setFaqs([]));

    void marketplaceService
      .getMySupportTickets()
      .then((res) => setTickets(res.data?.data ?? []))
      .catch(() => setTickets([]));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await marketplaceService.createSupportTicket({
        category,
        subject,
        description,
        priority,
      });
      const created = res.data?.data;
      if (created) {
        setTickets((prev) => [created, ...prev]);
        setSubject('');
        setDescription('');
        setStatusMsg(`Ticket ${created.ticketNumber} created successfully.`);
      }
    } catch {
      setStatusMsg('Please sign in to submit a support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <HelpCircle className="h-6 w-6 text-emerald-600" />
          Help &amp; Support Center
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Quick answers for delivery, multi-seller orders, returns, and refunds — or raise a ticket anytime.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Frequently Asked Questions</h2>
          {faqs.length === 0 ? (
            <p className="text-sm text-slate-500">FAQs will appear here once the V3 SQL seed data is applied.</p>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.id}
                  className="rounded-xl border border-slate-200 p-4 open:bg-slate-50"
                >
                  <summary className="cursor-pointer text-sm font-medium text-slate-900">
                    <span className="mr-2 rounded bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
                      {faq.category}
                    </span>
                    {faq.question}
                  </summary>
                  <p className="mt-2 text-sm text-slate-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <MessageSquarePlus className="h-5 w-5 text-indigo-600" />
            Raise a Support Ticket
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <DropdownSelect
                value={category}
                onValueChange={setCategory}
                options={[
                  { label: 'Order Issue', value: 'Order' },
                  { label: 'Delivery Issue', value: 'Delivery' },
                  { label: 'Payment Issue', value: 'Payment' },
                  { label: 'Return / Refund', value: 'Return' },
                  { label: 'Product Quality', value: 'Product' },
                  { label: 'General', value: 'General' },
                ]}
                ariaLabel="Ticket category"
              />
              <DropdownSelect
                value={priority}
                onValueChange={(value) => setPriority(value as 'Low' | 'Medium' | 'High' | 'Urgent')}
                options={[
                  { label: 'Low Priority', value: 'Low' },
                  { label: 'Medium Priority', value: 'Medium' },
                  { label: 'High Priority', value: 'High' },
                  { label: 'Urgent', value: 'Urgent' },
                ]}
                ariaLabel="Ticket priority"
              />
            </div>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            />
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your issue..."
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Ticket'}
            </button>
            {statusMsg && <p className="text-sm font-medium text-emerald-700">{statusMsg}</p>}
          </form>

          {tickets.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <Ticket className="h-4 w-4 text-slate-500" />
                My Recent Tickets
              </h3>
              <div className="space-y-2">
                {tickets.map((t) => (
                  <div key={t.publicId} className="rounded-xl border border-slate-200 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{t.ticketNumber}</span>
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
                        {t.ticketStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">{t.subject}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default SupportCenter;
