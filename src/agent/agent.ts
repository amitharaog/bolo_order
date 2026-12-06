import { bySku } from '../domain/catalog.js';
import { CUSTOMERS, Customer, findCustomer } from '../domain/customers.js';
import { buildInvoice, Invoice, OrderLineInput } from '../domain/invoice.js';
import { searchCatalog } from '../domain/search.js';
import { composeReply } from './reply.js';
import { Lang, scriptLang } from '../domain/aliases.js';
import { wavLooksLikeSpeech } from '../domain/vad.js';
import { chat, DEFAULT_MODELS, Message, Tool, ContentPart } from './gemini.js';

export interface AgentInput {
  text?: string;
  audio?: { format: string; data: string }; // base64 audio, format 'wav' or 'mp3'
  customerId?: string; // who sent the voice note, if the shop knows (WhatsApp number)
}

export interface TraceStep {
  step: number;
  tool: string;
  args: Record<string, unknown>;
  result: string; // short human summary
  ms: number;
}

export interface Clarification {
  heard: string;
  question: string;
}

export interface AgentResult {
  transcript: string;
  language: string;
  customer?: { id: string; name: string; phone: string; address: string; language: string };
  lines: (OrderLineInput & { confidence: number })[];
  clarifications: Clarification[];
  rejected: { sku: string; heard?: string; why: string }[];
  invoice: Invoice;
  reply: string;
  replyNoteDropped: boolean;
  replyLang?: Lang; // language of the fixed reply text, detected from the transcript's script
  replyNote: string; // the model's greeting as given (checked again whenever the bill is re-rendered)
  deliveryNote?: string;
  trace: TraceStep[];
  model: string;
  ms: number;
}

const SYSTEM = `You are Bolo Order, the order desk of a kirana (grocery) store in Bengaluru, India.
Customers send WhatsApp voice notes or messages in any Indian language: Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, English, or a mix (Hinglish, Kanglish, Tanglish...), in native script or romanised.
Your job: turn the message into a clean order of catalogue items, using the tools.

How to work:
1. If the message has audio, first transcribe it faithfully in its original language and script (romanise only if spoken that way). Transcribe ONLY words you actually hear. If the audio is silence, music, a tone, noise or speech you cannot make out, set speech_detected to false, leave transcript empty, add no lines, and put one question in unresolved asking the customer to send the order again. Never invent an order.
2. For EVERY item the customer mentions, call search_catalog with the item words as heard, in the original script (the catalogue has names in all these languages). If that finds nothing, search again with the English name. Never invent a SKU: use only SKUs returned by search_catalog.
3. If they refer to a past order ("the usual", "same as last time", "wahi jo pichli baar"), or you know who is speaking, call get_customer.
4. Quantities: convert to the product's unit. Loose items (unit "kg") take kg: "aadha kilo" = 0.5, "paav kilo" = 0.25, "dedh kilo" = 1.5, "500 gram" = 0.5. Packs take whole numbers: "2 packet milk" = 2. Number words count too, in every language: Hindi do, teen, char, paanch; Kannada ondu, eradu, mooru, naalku, aidu; Telugu okati, rendu, moodu, naalugu, aidu; Tamil onnu, rendu, moonu, naalu, anju; Malayalam onnu, randu, moonnu, naalu, anchu; Marathi ek, don, teen, chaar, paach; Bengali ek, dui, tin, char, panch; Gujarati ek, be, tran, chaar, paanch; Punjabi ikk, do, tinn, chaar, panj; Odia eka, dui, tini, chari, pancha. Half = aadha/ardha/sagam/ara/adha/addha; quarter = paav/kaal/paav kilo. One "dozen" egg tray = 1.
5. If the customer says a size ("5 kilo atta") pick the pack of that size. If one pack size cannot hold the amount, use several packs (10 kg atta with only 5 kg bags = 2 bags) unless a larger pack exists.
6. If an item or quantity is genuinely ambiguous (no quantity and no history to go on, two very different products, item not in the catalogue), DO NOT guess: put it in "unresolved" with a short question for the customer. If the item is out of stock (stock 0), leave it out of lines and add an unresolved question offering the closest in-stock alternative from search results.
7. When every item is either in lines or in unresolved, call submit_order exactly once.

reply_note: one short friendly sentence to the customer in THEIR language and script style (e.g. Telugu script, romanised Tamil, Hinglish), thanking them and saying the bill is below. Do not include any numbers or prices in reply_note; the shop's system adds the bill.
Questions in unresolved must be in the customer's language too.`;

const DECLS = [
  {
    name: 'search_catalog',
    description: 'Search the store catalogue by item name in any language (English, Hindi, Kannada, romanised or script). Returns up to 5 products with SKU, size, unit, price per unit and stock.',
    parameters: { type: 'OBJECT', properties: { query: { type: 'STRING', description: 'Item words as heard, e.g. "togari bele", "cheeni", "5 kilo atta"' } }, required: ['query'] },
  },
  {
    name: 'get_customer',
    description: 'Look up a regular customer by name, phone or id. Returns their language, address and recent orders (for "the usual").',
    parameters: { type: 'OBJECT', properties: { query: { type: 'STRING' } }, required: ['query'] },
  },
  {
    name: 'submit_order',
    description: 'Submit the final structured order. Call once, at the end.',
    parameters: {
      type: 'OBJECT',
      properties: {
        speech_detected: { type: 'BOOLEAN', description: 'For audio: true only if you clearly heard human speech placing an order. Always true for text messages.' },
        transcript: { type: 'STRING', description: 'What the customer said, verbatim (transcribe audio). Empty if no speech.' },
        language: { type: 'STRING', description: 'Language of the message, e.g. Kannada, Hindi, Hinglish, English, Kanglish, Tamil.' },
        customer_id: { type: 'STRING', description: 'Customer id if known, else empty.' },
        lines: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              sku: { type: 'STRING' },
              qty: { type: 'NUMBER' },
              heard: { type: 'STRING', description: 'The exact words this line came from' },
              confidence: { type: 'NUMBER', description: '0 to 1' },
            },
            required: ['sku', 'qty', 'heard', 'confidence'],
          },
        },
        unresolved: {
          type: 'ARRAY',
          items: { type: 'OBJECT', properties: { heard: { type: 'STRING' }, question: { type: 'STRING' } }, required: ['heard', 'question'] },
        },
        delivery_note: { type: 'STRING', description: 'Any delivery time or instruction mentioned, else empty.' },
        reply_note: { type: 'STRING' },
      },
      required: ['speech_detected', 'transcript', 'language', 'lines', 'unresolved', 'reply_note'],
    },
  },
];

const lower = (v: any): any =>
  Array.isArray(v) ? v.map(lower) : v && typeof v === 'object'
    ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'type' && typeof x === 'string' ? x.toLowerCase() : lower(x)]))
    : v;
const TOOLS: Tool[] = DECLS.map((d) => ({ type: 'function', function: { ...d, parameters: lower(d.parameters) } }));

function customerView(c: Customer) {
  return {
    id: c.id,
    name: c.name,
    language: c.language,
    address: c.address,
    notes: c.notes ?? '',
    recent_orders: c.history.map((h) => ({
      date: h.date,
      lines: h.lines.map((l) => {
        const p = bySku.get(l.sku)!;
        return { sku: l.sku, item: `${p.name} (${p.size})`, qty: l.qty, unit: p.unit };
      }),
    })),
  };
}

export async function runAgent(input: AgentInput, env: { apiKey: string; models?: string[]; today?: string }): Promise<AgentResult> {
  const t0 = Date.now();
  if (!input.text?.trim() && !input.audio) throw new Error('Send a voice note or a message.');
  const known = input.customerId ? CUSTOMERS.find((c) => c.id === input.customerId) : undefined;

  // Code-level speech check before the model hears anything: models will "hear" an order in a beep.
  if (input.audio && input.audio.format === 'wav') {
    const vad = wavLooksLikeSpeech(input.audio.data);
    if (!vad.speech) {
      const invoice = buildInvoice([], { date: env.today });
      const clarifications = [{ heard: '', question: "Sorry, we couldn't hear anyone speaking in this voice note. Please send your order again." }];
      const cust = known;
      return {
        transcript: '',
        language: cust?.language ?? '',
        customer: cust ? { id: cust.id, name: cust.name, phone: cust.phone, address: cust.address, language: cust.language } : undefined,
        lines: [],
        clarifications,
        rejected: [],
        invoice,
        reply: composeReply({ note: '', invoice, clarifications, customerName: cust?.name }).text,
        replyNoteDropped: false,
        replyNote: '',
        trace: [{ step: 1, tool: 'speech_check', args: { loudness_variation: Math.round(vad.variation * 1000) / 1000 }, result: 'no speech detected: model not called', ms: Date.now() - t0 }],
        model: 'none',
        ms: Date.now() - t0,
      };
    }
  }

  const intro =
    (known ? `Message from regular customer ${known.name} (id ${known.id}).\n` : 'Sender is not a saved customer.\n') +
    (input.audio ? 'The order is in the attached voice note.' : `Customer message:\n"""${input.text!.trim()}"""`);
  const userContent: string | ContentPart[] = input.audio
    ? [{ type: 'text', text: intro }, { type: 'input_audio', input_audio: { data: input.audio.data, format: input.audio.format } }]
    : intro;

  const messages: Message[] = [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: userContent },
  ];
  const trace: TraceStep[] = [];
  const models = env.models?.length ? env.models : DEFAULT_MODELS;
  let modelUsed = models[0];
  let submitted: Record<string, any> | undefined;
  const offeredSkus = new Set<string>();
  const MAX_TURNS = 8;

  for (let turn = 0; turn < MAX_TURNS && !submitted; turn++) {
    const last = turn === MAX_TURNS - 1;
    const res = await chat({
      apiKey: env.apiKey,
      models: [modelUsed, ...models.filter((m) => m !== modelUsed)],
      messages,
      tools: TOOLS,
      toolChoice: last ? { type: 'function', function: { name: 'submit_order' } } : 'required',
    });
    modelUsed = res.model;
    const calls = res.message.tool_calls ?? [];
    messages.push(res.message);
    if (!calls.length) {
      messages.push({ role: 'user', content: 'Use the tools. Finish with submit_order.' });
      continue;
    }
    for (const call of calls) {
      const name = call.function?.name;
      let args: Record<string, any> = {};
      try {
        args = JSON.parse(call.function?.arguments || '{}');
      } catch {
        args = {};
      }
      const ts = Date.now();
      let response: Record<string, unknown>;
      let summary: string;
      if (name === 'search_catalog') {
        const hits = searchCatalog(String(args.query ?? ''));
        hits.forEach((h) => offeredSkus.add(h.sku));
        response = { results: hits };
        summary = hits.length ? hits.slice(0, 3).map((h) => `${h.sku} (${h.score})`).join(', ') : 'no match';
      } else if (name === 'get_customer') {
        const c = findCustomer(String(args.query ?? ''));
        if (c) c.history.forEach((h) => h.lines.forEach((l) => offeredSkus.add(l.sku)));
        response = c ? { customer: customerView(c) } : { customer: null, note: 'No saved customer matches.' };
        summary = c ? `${c.name}: ${c.history.length} past orders` : 'not found';
      } else if (name === 'submit_order') {
        submitted = args;
        response = { ok: true };
        summary = `${(args.lines ?? []).length} lines, ${(args.unresolved ?? []).length} questions`;
      } else {
        response = { error: `Unknown tool ${name}` };
        summary = 'unknown tool';
      }
      trace.push({ step: trace.length + 1, tool: name, args, result: summary, ms: Date.now() - ts });
      messages.push({ role: 'tool', tool_call_id: call.id, name, content: JSON.stringify(response) });
    }
  }
  if (!submitted) throw new Error('The agent did not finish the order. Try again or type the order.');

  // ---- Guardrails: everything the model returns is checked in code. ----
  const rejected: AgentResult['rejected'] = [];
  const lines: AgentResult['lines'] = [];
  const noSpeech = !!input.audio && (submitted.speech_detected === false || !String(submitted.transcript ?? '').trim());
  if (noSpeech) {
    for (const l of (submitted.lines ?? []) as any[]) rejected.push({ sku: String(l.sku ?? ''), heard: l.heard, why: 'No clear speech in the voice note' });
    submitted.lines = [];
  }
  for (const l of (submitted.lines ?? []) as any[]) {
    const sku = String(l.sku ?? '').trim();
    const qty = Number(l.qty);
    if (!bySku.has(sku)) {
      rejected.push({ sku, heard: l.heard, why: 'SKU not in catalogue (model invented it)' });
      continue;
    }
    if (!offeredSkus.has(sku)) {
      rejected.push({ sku, heard: l.heard, why: 'SKU was never returned by a catalogue search' });
      continue;
    }
    lines.push({ sku, qty, heard: String(l.heard ?? ''), confidence: Math.max(0, Math.min(1, Number(l.confidence ?? 0.5))) });
  }
  const clarifications: Clarification[] = ((submitted.unresolved ?? []) as any[])
    .filter((u) => u && (u.question || u.heard))
    .map((u) => ({ heard: String(u.heard ?? ''), question: String(u.question ?? '') }));

  const invoice = buildInvoice(lines, { date: env.today });
  const customerId = String(submitted.customer_id ?? '') || known?.id;
  const cust = customerId ? CUSTOMERS.find((c) => c.id === customerId) : undefined;
  const replyLang = scriptLang(String(submitted.transcript ?? input.text ?? ''), String(submitted.language ?? ''));
  const { text: reply, noteDropped } = composeReply({
    lang: replyLang,
    note: String(submitted.reply_note ?? ''),
    invoice,
    clarifications,
    customerName: cust?.name,
    language: String(submitted.language ?? cust?.language ?? ''),
  });

  return {
    transcript: String(submitted.transcript ?? input.text ?? ''),
    language: String(submitted.language ?? ''),
    customer: cust ? { id: cust.id, name: cust.name, phone: cust.phone, address: cust.address, language: cust.language } : undefined,
    lines,
    clarifications,
    rejected,
    invoice,
    reply,
    replyNoteDropped: noteDropped,
    replyNote: String(submitted.reply_note ?? ''),
    replyLang,
    deliveryNote: String(submitted.delivery_note ?? '') || undefined,
    trace,
    model: modelUsed,
    ms: Date.now() - t0,
  };
}
