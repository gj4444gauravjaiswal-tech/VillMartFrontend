export type BadgeTone = 'green' | 'amber' | 'red' | 'blue' | 'indigo' | 'slate';

export function statusTone(status: string): BadgeTone {
  const s = (status ?? '').toLowerCase();
  if (['paid', 'approved', 'delivered', 'completed', 'resolved', 'accepted', 'active', 'open'].includes(s)) return 'green';
  if (['pending', 'inprogress', 'waitingcustomer', 'readyforpickup', 'pickedup', 'medium'].includes(s)) return 'amber';
  if (['rejected', 'cancelled', 'failed', 'suspended', 'urgent', 'high'].includes(s)) return 'red';
  if (['seller', 'platform', 'assigned'].includes(s)) return 'indigo';
  return 'slate';
}
