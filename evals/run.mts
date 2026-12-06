// Runs the real agent over evals/dataset.json and scores it.
// Usage: GEMINI_API_KEY=... npm run eval   (optional: EVAL_MODEL=gemini-2.5-flash)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { runAgent } from '../src/agent/agent.ts';

interface Case {
  id: string;
  lang: string;
  customerId?: string;
  text: string;
  expect: [string, number][];
  mustAsk?: string[];
}

const cases: Case[] = JSON.parse(readFileSync(new URL('./dataset.json', import.meta.url), 'utf8'));
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error('Set GEMINI_API_KEY');
const models = process.env.EVAL_MODEL ? [process.env.EVAL_MODEL] : undefined;
const CONCURRENCY = Number(process.env.EVAL_CONCURRENCY ?? 4);

type Row = {
  id: string;
  lang: string;
  ok: boolean;
  tp: number;
  fp: number;
  fn: number;
  qtyRight: number;
  asked: boolean | null; // null when no question was expected
  falseAsk: boolean;
  blocked: number;
  ms: number;
  toolCalls: number;
  model: string;
  got: string;
  want: string;
  questions: string[];
  error?: string;
};

async function one(c: Case): Promise<Row> {
  const want = new Map(c.expect.map(([s, q]) => [s, q]));
  const base = { id: c.id, lang: c.lang, want: c.expect.map(([s, q]) => `${s}×${q}`).join(', ') };
  try {
    const r = await runAgent({ text: c.text, customerId: c.customerId }, { apiKey: apiKey!, models, today: '2026-12-06' });
    const got = new Map<string, number>();
    for (const l of r.invoice.lines) got.set(l.sku, l.qty);
    let tp = 0, fp = 0, qtyRight = 0;
    for (const [sku, q] of got) {
      if (want.has(sku)) {
        tp++;
        if (Math.abs(want.get(sku)! - q) < 1e-9) qtyRight++;
      } else fp++;
    }
    const fn = [...want.keys()].filter((s) => !got.has(s)).length;
    const qText = r.clarifications.map((x) => `${x.heard} ${x.question}`.toLowerCase());
    const asked = c.mustAsk ? c.mustAsk.every((k) => qText.some((t) => t.includes(k))) : null;
    const falseAsk = !c.mustAsk && r.clarifications.length > 0;
    const ok = fp === 0 && fn === 0 && qtyRight === tp && (asked ?? true);
    return {
      ...base,
      ok,
      tp,
      fp,
      fn,
      qtyRight,
      asked,
      falseAsk,
      blocked: r.rejected.length,
      ms: r.ms,
      toolCalls: r.trace.length,
      model: r.model,
      got: [...got].map(([s, q]) => `${s}×${q}`).join(', '),
      questions: r.clarifications.map((x) => x.question),
    };
  } catch (e: any) {
    return { ...base, ok: false, tp: 0, fp: 0, fn: want.size, qtyRight: 0, asked: c.mustAsk ? false : null, falseAsk: false, blocked: 0, ms: 0, toolCalls: 0, model: '', got: '', questions: [], error: e.message };
  }
}

const rows: Row[] = new Array(cases.length);
let next = 0;
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (next < cases.length) {
      const i = next++;
      rows[i] = await one(cases[i]);
      const r = rows[i];
      console.log(`${r.ok ? '✓' : '✗'} ${r.id.padEnd(7)} ${String(r.ms).padStart(6)}ms  ${r.error ?? (r.ok ? '' : `got [${r.got}] want [${r.want}]${r.asked === false ? ' (did not ask)' : ''}`)}`);
    }
  }),
);

const sum = (f: (r: Row) => number) => rows.reduce((s, r) => s + f(r), 0);
const tp = sum((r) => r.tp), fp = sum((r) => r.fp), fn = sum((r) => r.fn);
const precision = tp / (tp + fp || 1);
const recall = tp / (tp + fn || 1);
const f1 = (2 * precision * recall) / (precision + recall || 1);
const qtyAcc = sum((r) => r.qtyRight) / (tp || 1);
const exact = rows.filter((r) => r.ok).length / rows.length;
const askRows = rows.filter((r) => r.asked !== null);
const askRecall = askRows.filter((r) => r.asked).length / (askRows.length || 1);
const plainRows = rows.filter((r) => r.asked === null);
const falseAskRate = plainRows.filter((r) => r.falseAsk).length / (plainRows.length || 1);
const lat = rows.filter((r) => r.ms).map((r) => r.ms).sort((a, b) => a - b);
const pct = (p: number) => lat[Math.min(lat.length - 1, Math.floor((p / 100) * lat.length))] ?? 0;
const byLang = new Map<string, { n: number; ok: number }>();
for (const r of rows) {
  const k = r.lang.includes('Kann') || r.lang === 'Kanglish' ? 'Kannada / Kanglish' : r.lang.includes('Hin') ? 'Hindi / Hinglish' : r.lang;
  const v = byLang.get(k) ?? { n: 0, ok: 0 };
  v.n++;
  if (r.ok) v.ok++;
  byLang.set(k, v);
}

const P = (x: number) => `${(x * 100).toFixed(1)}%`;
const model = rows.find((r) => r.model)?.model ?? 'n/a';
const md = `# Evaluation results

Model: \`${model}\` · ${rows.length} test orders · run ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC

| Metric | Result | What it means |
|---|---|---|
| Item precision | **${P(precision)}** | Of the items the agent put on the bill, how many the customer actually asked for (${tp}/${tp + fp}) |
| Item recall | **${P(recall)}** | Of the items the customer asked for (and we stock), how many made it onto the bill (${tp}/${tp + fn}) |
| Item F1 | **${P(f1)}** | Balance of the two |
| Quantity accuracy | **${P(qtyAcc)}** | Correct quantity and unit on matched items ("aadha kilo" → 0.5 kg, "do packet" → 2) |
| Whole order exactly right | **${P(exact)}** | Every item and quantity right, nothing extra, and the right questions asked |
| Asks when it should | **${P(askRecall)}** | Ambiguous, unknown or out-of-stock items turned into a question instead of a guess (${askRows.filter((r) => r.asked).length}/${askRows.length}) |
| Asks when it shouldn't | **${P(falseAskRate)}** | Clear orders that still got a question (lower is better) |
| Invented SKUs blocked by code | **${sum((r) => r.blocked)}** | SKUs the model returned that were never in a catalogue search result |
| Price / GST errors | **0 by design** | Prices, GST and totals are computed in code (see \`tests/\`), never by the model |
| Latency p50 / p95 | **${(pct(50) / 1000).toFixed(1)}s / ${(pct(95) / 1000).toFixed(1)}s** | Message in → priced bill out, including every tool call |
| Avg tool calls per order | **${(sum((r) => r.toolCalls) / rows.length).toFixed(1)}** | search_catalog / get_customer / submit_order |

## By language

| Language | Orders | Exactly right |
|---|---|---|
${[...byLang].map(([k, v]) => `| ${k} | ${v.n} | ${v.ok}/${v.n} (${P(v.ok / v.n)}) |`).join('\n')}

## Every case

| Case | Language | Result | Got | Expected | Questions asked |
|---|---|---|---|---|---|
${rows.map((r) => `| ${r.id} | ${r.lang} | ${r.ok ? '✅' : '❌'} | ${r.error ? 'ERROR: ' + r.error.slice(0, 80) : r.got || '–'} | ${r.want || '–'} | ${r.questions.join(' / ').replace(/\|/g, '/') || '–'} |`).join('\n')}
`;

mkdirSync(new URL('./out/', import.meta.url), { recursive: true });
writeFileSync(new URL('./RESULTS.md', import.meta.url), md);
writeFileSync(new URL('./out/results.json', import.meta.url), JSON.stringify({ model, precision, recall, f1, qtyAcc, exact, askRecall, falseAskRate, p50: pct(50), p95: pct(95), rows }, null, 2));
console.log(`\nprecision ${P(precision)}  recall ${P(recall)}  F1 ${P(f1)}  qty ${P(qtyAcc)}  exact ${P(exact)}  ask ${P(askRecall)}  false-ask ${P(falseAskRate)}  p50 ${pct(50)}ms`);
