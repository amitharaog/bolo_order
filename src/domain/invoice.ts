import { bySku, Product, STORE } from './catalog.js';

// Everything with money in it is computed here, in code. The model never sets a price.

export interface OrderLineInput {
  sku: string;
  qty: number;
  heard?: string; // the words in the voice note this line came from
}

export interface InvoiceLine {
  sku: string;
  name: string;
  size: string;
  unit: string;
  qty: number;
  price: number;
  amount: number;
  gst: number;
  taxable: number;
  tax: number;
  heard?: string;
  stockOk: boolean;
  stock: number;
}

export interface LineProblem {
  sku: string;
  heard?: string;
  problem: 'unknown_sku' | 'bad_quantity' | 'out_of_stock' | 'short_stock';
  detail: string;
}

export interface Invoice {
  number: string;
  date: string;
  store: typeof STORE;
  lines: InvoiceLine[];
  problems: LineProblem[];
  subtotal: number; // taxable value
  taxByRate: { rate: number; taxable: number; cgst: number; sgst: number }[];
  total: number; // GST-inclusive, rounded to the rupee
  roundOff: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

function validQty(p: Product, qty: number): boolean {
  if (!Number.isFinite(qty) || qty <= 0 || qty > 500) return false;
  if (p.loose) return Math.round(qty * 4) === qty * 4; // quarter-kg steps
  return Number.isInteger(qty);
}

export function buildInvoice(input: OrderLineInput[], opts: { number?: string; date?: string } = {}): Invoice {
  const lines: InvoiceLine[] = [];
  const problems: LineProblem[] = [];

  // Merge repeated SKUs ("2 milk ... aur 2 milk") into one line.
  const merged = new Map<string, OrderLineInput>();
  for (const l of input) {
    const prev = merged.get(l.sku);
    if (prev) merged.set(l.sku, { ...prev, qty: prev.qty + l.qty, heard: [prev.heard, l.heard].filter(Boolean).join(' + ') });
    else merged.set(l.sku, { ...l });
  }

  for (const l of merged.values()) {
    const p = bySku.get(l.sku);
    if (!p) {
      problems.push({ sku: l.sku, heard: l.heard, problem: 'unknown_sku', detail: `"${l.sku}" is not in the catalogue` });
      continue;
    }
    if (!validQty(p, l.qty)) {
      problems.push({ sku: l.sku, heard: l.heard, problem: 'bad_quantity', detail: `${l.qty} is not a valid quantity for ${p.name} (${p.loose ? 'quarter-kg steps' : 'whole units'})` });
      continue;
    }
    const amount = r2(p.price * l.qty);
    const taxable = r2(amount / (1 + p.gst / 100));
    const stockOk = p.stock >= l.qty;
    if (p.stock === 0) problems.push({ sku: l.sku, heard: l.heard, problem: 'out_of_stock', detail: `${p.name} is out of stock` });
    else if (!stockOk) problems.push({ sku: l.sku, heard: l.heard, problem: 'short_stock', detail: `Only ${p.stock} ${p.unit} of ${p.name} in stock` });
    lines.push({
      sku: p.sku,
      name: p.name,
      size: p.size,
      unit: p.unit,
      qty: l.qty,
      price: p.price,
      amount,
      gst: p.gst,
      taxable,
      tax: r2(amount - taxable),
      heard: l.heard,
      stockOk,
      stock: p.stock,
    });
  }

  const billable = lines.filter((l) => l.stockOk);
  const rates = [...new Set(billable.map((l) => l.gst))].sort((a, b) => a - b);
  const taxByRate = rates.map((rate) => {
    const ls = billable.filter((l) => l.gst === rate);
    const taxable = r2(ls.reduce((s, l) => s + l.taxable, 0));
    const tax = r2(ls.reduce((s, l) => s + l.tax, 0));
    return { rate, taxable, cgst: r2(tax / 2), sgst: r2(tax - r2(tax / 2)) };
  });
  const exact = r2(billable.reduce((s, l) => s + l.amount, 0));
  const total = Math.round(exact);

  const date = opts.date ?? new Date().toISOString().slice(0, 10);
  return {
    number: opts.number ?? `SLP-${date.replace(/-/g, '').slice(2)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    date,
    store: STORE,
    lines,
    problems,
    subtotal: r2(billable.reduce((s, l) => s + l.taxable, 0)),
    taxByRate,
    total,
    roundOff: r2(total - exact),
  };
}

export const rupees = (n: number) =>
  '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export function qtyLabel(qty: number, unit: string): string {
  if (unit === 'kg') return `${qty} kg`;
  if (unit === 'dozen') return `${qty} dozen`;
  return `${qty}`;
}
