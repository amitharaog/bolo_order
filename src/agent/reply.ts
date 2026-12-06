import { Invoice, qtyLabel, rupees } from '../domain/invoice.js';

// The WhatsApp reply. The model only writes the greeting and the questions; every
// item, quantity and rupee figure comes from the invoice built in code.

const MONEY = /₹|\brs\.?\s*\d|\brupee|\brupay|\bINR\b/i;

export function composeReply(o: {
  note: string;
  invoice: Invoice;
  clarifications: { heard: string; question: string }[];
  customerName?: string;
  language?: string;
}): { text: string; noteDropped: boolean } {
  let note = o.note.trim();
  let noteDropped = false;
  // A greeting must not carry numbers: they could contradict the bill.
  if (!note || /\d/.test(note) || MONEY.test(note) || note.length > 220) {
    noteDropped = !!note;
    note = o.customerName ? `Namaskara ${o.customerName.split(' ')[0]}! Your order is below 🙏` : 'Namaskara! Your order is below 🙏';
  }

  const out: string[] = [note, ''];
  const ok = o.invoice.lines.filter((l) => l.stockOk);
  if (ok.length) {
    out.push(`*${o.invoice.store.name}*  ·  Bill ${o.invoice.number}`);
    for (const l of ok) out.push(`• ${l.name} (${l.size}) × ${qtyLabel(l.qty, l.unit)} = ${rupees(l.amount)}`);
    out.push(`*Total: ${rupees(o.invoice.total)}* (incl. GST)`);
  }
  const notAvailable = o.invoice.lines.filter((l) => !l.stockOk);
  for (const l of notAvailable) out.push(l.stock === 0 ? `✗ ${l.name}: out of stock` : `✗ ${l.name}: only ${l.stock} available`);

  const qs = o.clarifications.filter((c) => c.question && !MONEY.test(c.question));
  if (qs.length) {
    out.push('', qs.length === 1 ? 'One question:' : 'A few questions:');
    qs.forEach((c, i) => out.push(`${i + 1}. ${c.question}`));
  }
  if (ok.length) out.push('', `Reply *OK* to confirm. Pay ${rupees(o.invoice.total)} by UPI to *${o.invoice.store.upi}* or cash on delivery.`);
  return { text: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(), noteDropped };
}
