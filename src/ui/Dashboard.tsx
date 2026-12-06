import { useState } from 'react';
import { CATALOG } from '../domain/catalog';
import { rupees } from '../domain/invoice';

export interface SavedOrder {
  id: string;
  at: number;
  customer: string;
  language: string;
  items: number;
  total: number;
  questions: number;
  status: 'draft' | 'sent';
  lines: { sku: string; qty: number }[];
}

const KEY = 'bolo-orders-v1';
const MINUTES_SAVED_PER_ORDER = 3; // typing up a voice-note order by hand takes ~3–5 min

export function loadOrders(): SavedOrder[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}
export function saveOrders(o: SavedOrder[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(o.slice(0, 200)));
  } catch {
    /* storage full or blocked: dashboard just won't persist */
  }
}

export default function Dashboard({ orders, onClear }: { orders: SavedOrder[]; onClear: () => void }) {
  const [open, setOpen] = useState(true);
  const [showCat, setShowCat] = useState(false);
  const [q, setQ] = useState('');
  const today = new Date().toDateString();
  const todays = orders.filter((o) => new Date(o.at).toDateString() === today);
  const sent = todays.filter((o) => o.status === 'sent');
  const revenue = sent.reduce((s, o) => s + o.total, 0);
  const avg = sent.length ? Math.round(revenue / sent.length) : 0;
  const questions = todays.reduce((s, o) => s + o.questions, 0);

  // Stock left = catalogue stock minus what today's sent orders took.
  const used = new Map<string, number>();
  for (const o of sent) for (const l of o.lines) used.set(l.sku, (used.get(l.sku) ?? 0) + l.qty);
  const low = CATALOG.map((p) => ({ p, left: p.stock - (used.get(p.sku) ?? 0) }))
    .filter((x) => x.left <= 10)
    .sort((a, b) => a.left - b.left)
    .slice(0, 6);
  const langs = new Map<string, number>();
  for (const o of todays) {
    const L = o.language;
    const k = /kann|kangl/i.test(L) ? 'Kannada' : /telug/i.test(L) ? 'Telugu' : /tamil|tangl/i.test(L) ? 'Tamil' : /malay/i.test(L) ? 'Malayalam' : /marat/i.test(L) ? 'Marathi' : /beng|bang/i.test(L) ? 'Bengali' : /gujar/i.test(L) ? 'Gujarati' : /punj/i.test(L) ? 'Punjabi' : /odia|oriya/i.test(L) ? 'Odia' : /hin/i.test(L) ? 'Hindi' : 'English';
    langs.set(k, (langs.get(k) ?? 0) + 1);
  }

  return (
    <section className="dash">
      <div className="dash-head">
        <h2>Today at the counter</h2>
        <span className="dash-actions">
          <button className={`pill ${showCat ? 'on' : ''}`} onClick={() => setShowCat(!showCat)}>
            Catalogue · {CATALOG.length} SKUs
          </button>
          <button className="link" onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button>
        </span>
      </div>
      <div className="kpis">
        <div className="kpi"><span>Orders taken</span><b>{todays.length}</b><i>{sent.length} sent · {todays.length - sent.length} draft</i></div>
        <div className="kpi"><span>Revenue (sent)</span><b>{rupees(revenue)}</b><i>avg bill {rupees(avg)}</i></div>
        <div className="kpi"><span>Time saved</span><b>{todays.length * MINUTES_SAVED_PER_ORDER} min</b><i>~{MINUTES_SAVED_PER_ORDER} min per order not typed by hand</i></div>
        <div className="kpi"><span>Asked, didn't guess</span><b>{questions}</b><i>questions sent to customers</i></div>
      </div>
      {showCat && (
        <div className="cat">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search SKU, item or any-language name (akki, चीनी, haalu)…" />
          <div className="cat-scroll">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Item</th>
                  <th>Pack</th>
                  <th className="num">Price</th>
                  <th className="num">GST</th>
                  <th className="num">Stock left</th>
                </tr>
              </thead>
              <tbody>
                {CATALOG.filter((p) => {
                  const t = q.trim().toLowerCase();
                  return !t || [p.sku, p.name, p.brand ?? '', ...p.aliases].some((x) => x.toLowerCase().includes(t));
                }).map((p) => {
                  const left = p.stock - (used.get(p.sku) ?? 0);
                  return (
                    <tr key={p.sku} className={left <= 0 ? 'out' : left <= 10 ? 'lowrow' : ''}>
                      <td><code>{p.sku}</code></td>
                      <td>
                        {p.name}
                        <div className="alias">{p.aliases.slice(0, 5).join(' · ')}</div>
                      </td>
                      <td>{p.size}{p.loose ? ' (loose)' : ''}</td>
                      <td className="num">{rupees(p.price)}</td>
                      <td className="num">{p.gst}%</td>
                      <td className="num"><b>{left <= 0 ? 'Out' : `${left} ${p.unit === 'pack' ? '' : p.unit}`}</b></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {open && (
        <div className="dash-body">
          <div className="dash-col">
            <h3>Orders</h3>
            {!todays.length && <p className="muted">Orders you take appear here.</p>}
            <ul className="olist">
              {todays.slice(0, 8).map((o) => (
                <li key={o.id}>
                  <span className={`st ${o.status}`}>{o.status === 'sent' ? 'Sent' : 'Draft'}</span>
                  <span className="who">{o.customer}</span>
                  <span className="muted">{new Date(o.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })} · {o.items} items{o.questions ? ` · ${o.questions}?` : ''}</span>
                  <b>{rupees(o.total)}</b>
                </li>
              ))}
            </ul>
            {todays.length > 0 && <button className="link small" onClick={onClear}>Clear demo data</button>}
          </div>
          <div className="dash-col">
            <h3>Low stock</h3>
            <ul className="stock">
              {low.map(({ p, left }) => (
                <li key={p.sku} className={left <= 0 ? 'out' : ''}>
                  <span>{p.name} <span className="muted">· {p.size} · {p.sku}</span></span>
                  <b>{left <= 0 ? 'Out' : `${left} ${p.unit === 'pack' ? 'left' : p.unit}`}</b>
                </li>
              ))}
            </ul>
          </div>
          <div className="dash-col">
            <h3>Languages today</h3>
            {!langs.size && <p className="muted">—</p>}
            {[...langs].sort((a, b) => b[1] - a[1]).map(([k, n]) => (
              <div key={k} className="lbar">
                <span>{k}</span>
                <i style={{ width: `${(n / todays.length) * 100}%` }} />
                <b>{n}</b>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}


