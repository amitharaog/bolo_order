# Bolo Order 🛒 · voice-note order desk for kirana stores

**Live app:** https://bolo-order-eight.vercel.app · **Evaluation results:** [`evals/RESULTS.md`](evals/RESULTS.md)

> *Bolo* means "say it". A customer says the order the way they'd say it at the counter. Bolo Order turns it into a priced, GST-correct bill and a WhatsApp reply the shopkeeper can send.

## Languages

Works in **Hindi, Kannada, Telugu, Tamil, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia and English**, in native script, romanised, or mixed (Hinglish, Kanglish…).

- **Catalogue:** every product has names in all eleven languages (`src/domain/catalog.ts`, `src/domain/aliases.ts`), so the agent's search finds "బియ్యం", "அரிசி" or "চাল" directly.
- **Quantities:** the agent is given number words and "half / quarter" in each language.
- **Reply:** the greeting and questions come from the model in the customer's language. The fixed text (Total, "Reply OK to confirm", the UPI line) and each item's local name are added **by code**, picked from the script of the message, so no figure depends on the model.

## The problem

India's ~1.3 crore kirana stores take a growing share of orders on WhatsApp, and many of those arrive as **voice notes in Hindi, Kannada, Telugu, Tamil, Bengali, Marathi or a mix of languages**: *"Anna eradu kg akki, ondu kg togari bele, naalku packet haalu kalsi"*. The shopkeeper listens, often more than once, works out which product and pack size is meant, looks up prices, adds up the bill and types a reply. That takes 3–5 minutes per order at the busiest time of day, and mistakes in quantity or price come back as disputes.

Ordering apps exist (JioMart Partner, Khatabook, Dukaan), but they expect the **customer** to change behaviour and order from a catalogue. Customers won't: they want to speak. Bolo Order changes nothing for the customer and does the work on the shop's side.

## What it does

1. **Takes a voice note** (record in the page, or upload a WhatsApp `.opus`/`.ogg`/`.m4a`/`.mp3`), or a pasted text message.
2. **An agent works out the order.** Gemini transcribes the audio, then calls tools in a loop: it searches the catalogue for every item it heard (in any language or script), looks up the customer's past orders when they say *"the usual"* / *"wahi jo pichli baar"*, and converts spoken quantities (*aadha kilo* → 0.5 kg, *paav kilo* → 0.25 kg, *eradu* → 2).
3. **Asks instead of guessing.** If an item is ambiguous ("send dal": which dal?), not sold ("Dettol handwash"), out of stock ("Colgate": offers Closeup instead) or has no quantity, it becomes a question for the customer, not a guess on the bill.
4. **Code builds the bill.** Prices, GST split (CGST/SGST at 0/5/18%), stock checks, round-off and totals are plain TypeScript. The model never writes a rupee figure.
5. **Drafts the WhatsApp reply** in the customer's own language, with the itemised bill and any questions. The shopkeeper reviews it and sends it with one tap ("Open in WhatsApp").

## Architecture

```mermaid
flowchart LR
  A[🎤 Voice note / WhatsApp text] --> B[Browser: decode + resample<br/>to 16 kHz mono WAV]
  B --> C[/api/order<br/>Vercel function/]
  C --> D{{Gemini agent loop<br/>max 8 turns}}
  D -- search_catalog --> E[(Catalogue<br/>multilingual aliases<br/>fuzzy match)]
  D -- get_customer --> F[(Customers +<br/>order history)]
  D -- submit_order --> G[Guardrails in code]
  G -->|SKU never returned by a search? → blocked| G
  G --> H[Invoice engine<br/>prices · GST · stock · totals]
  H --> I[Reply composer<br/>model greeting + code-built bill]
  I --> J[👤 Shopkeeper reviews → WhatsApp]
```

**Who decides what:**

| Step | Decided by | Why |
|---|---|---|
| Transcription, language, which product was meant, spoken quantity → unit | **Gemini** (tool-calling agent) | Needs language understanding across Kannada, Hindi, Tamil, English and mixes |
| Which SKUs exist, their price, stock | **Catalogue tools** (code) | The model can only pick SKUs a search actually returned; anything else is blocked and shown |
| Price, GST, totals, round-off, stock shortfalls | **Invoice engine** (code) | Money must be exact and auditable |
| Greeting text | Gemini, **checked by code** | Any greeting with a number in it is replaced, so it can't contradict the bill |
| Sending the reply | **The shopkeeper** | Nothing goes to a customer automatically |

The agent's tool calls are shown in the UI ("Agent steps"), with the exact words each bill line came from (the "Heard" column), so the shopkeeper can see why every item is on the bill.

## Evaluation

`npm run eval` runs the real agent on [41 labelled test orders](evals/dataset.json): 8 Kannada/Kanglish, 11 Hindi/Hinglish, 5 English and Tamil-English, one each in Telugu (plus one romanised), Tamil, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia script, and 8 that **should** produce a question (ambiguous item, unsold item, out of stock, missing quantity). Each case is scored on items, quantities and questions.

| Metric | `gemini-flash-latest` (deployed, 41 cases) | `gemini-flash-lite-latest` (first 31 cases) |
|---|---|---|
| Item precision (items on the bill that were asked for) | **100%** (107/107) | 98.8% (79/80) |
| Item recall (items asked for that made the bill) | **100%** (107/107) | 100% |
| Quantity accuracy (*aadha kilo* → 0.5 kg etc.) | **100%** | 100% |
| Whole order exactly right | **41/41 (100%)** | 30/31 (97%) · 27/30 on an earlier run |
| **Asks when it should** (instead of guessing) | **8/8 (100%)** | 6/7 (86%) · 5/7 on an earlier run |
| Asks when it shouldn't | **0%** | 4.2% |
| Invented SKUs reaching the bill | **0** (code blocks any SKU not returned by a search) | 0 |
| Price / GST errors | **0 by design** (computed in code, unit-tested) | 0 |
| Latency p50 / p95 | 8.3 s / 15.5 s | **1.8 s / 2.5 s** |

**Why the slower model is deployed:** Flash-Lite is about 5× faster, but when it goes wrong it **guesses instead of asking**. Across two runs it put 1 kg of sugar on the bill for "some sugar" (both runs), a 5 kg atta bag for "atta bhej do" with no size given, and dropped the biscuits from a "the usual" order. The deployed model asked about every one of these, on both runs. For a shop, a wrong item on a bill costs more (a return trip, an argument) than a few seconds of waiting, and the shopkeeper isn't watching a spinner: they're serving the next customer. Results for each model: [`RESULTS.md`](evals/RESULTS.md), [`RESULTS-flash-lite.md`](evals/RESULTS-flash-lite.md).

Full per-case output: [`evals/RESULTS.md`](evals/RESULTS.md).

**Honest limits of this eval:** the test set is small and was written by the builder, using the demo catalogue. It shows the design works (tool use, language coverage, asking instead of guessing, code-owned pricing), not production accuracy. The next step would be 200+ real, consented voice notes from a partner store, with word error rate (WER) measured on the transcription step.

Unit tests (`npm test`) cover the deterministic parts: multilingual search, GST maths, merging repeated items, blocking invented SKUs and invalid quantities, and dropping greetings that contain numbers.

## Run it

```bash
npm install
GEMINI_API_KEY=your-key npm run dev     # http://localhost:5173
npm test                                 # unit tests
GEMINI_API_KEY=your-key npm run eval     # agent evaluation → evals/RESULTS.md
```

Deploy: import the repo in Vercel and set `GEMINI_API_KEY` (optional: `GEMINI_MODEL`, default `gemini-flash-latest` with fallback to `gemini-2.5-flash`).

## Project map

```
api/order.ts            Vercel function: validates input, runs the agent
src/agent/agent.ts      agent loop, tool definitions, guardrails
src/agent/gemini.ts     Gemini client (OpenAI-compatible endpoint, model fallback, retries)
src/agent/reply.ts      WhatsApp reply: model greeting + code-built bill
src/domain/catalog.ts   demo store catalogue: 36 SKUs with English/Hindi/Kannada aliases, GST rates, stock
src/domain/customers.ts regular customers and order history ("the usual")
src/domain/search.ts    deterministic multilingual fuzzy search
src/domain/invoice.ts   prices, GST split, stock checks, totals
src/ui/                 React UI, in-browser recording and WAV conversion
evals/                  dataset, runner, results
tests/                  unit tests
```

## Won't invent orders from noise

Speech models will "hear" an order in a beep. In testing, a pure tone came back as a Hindi order for potatoes and oil three times out of three. So before the model hears any audio, **code checks that it looks like speech** (`src/domain/vad.ts`):

- **Loudness variation:** speech rises and falls syllable by syllable and has pauses. A beep, hum or steady noise stays flat.
- **Zero-crossing variation:** speech alternates voiced sounds with hissy consonants (s, sh). A pure or warbling tone keeps one pitch.

If either check fails, the model is never called, the bill stays empty, and the customer is asked to resend. The check runs in the browser (instant feedback) and again on the server (so the API can't be bypassed). Beyond that, the agent must report `speech_detected`, and code drops any items when it's false.

## Shopkeeper features

- **Edit before sending:** change quantities with − / +, remove lines, or add an item by searching in any language. Totals, GST and the reply are rebuilt in code on every change, and edited lines are marked.
- **Dismiss a question** once the shopkeeper has resolved it, and it drops out of the reply.
- **Today at the counter:** orders (draft or sent), revenue, average bill, minutes saved, questions asked instead of guesses, low stock after today's sales, and the language mix. Stored in the browser only.
- **UPI line** in every reply, with the amount computed in code.
- **Low-stock warnings** on bill lines that would leave 5 units or fewer.

## What's next

- WhatsApp Business API webhook, so voice notes arrive without uploading (the agent is already behind one HTTP endpoint).
- Upload a store's own catalogue from a CSV or the billing software they already use.
- Learn store-specific slang automatically: when the shopkeeper corrects a line, save the alias.
- Hand confirmed orders to Khatabook or UPI collection.



---

Built by Sai Amitha Gurre · Gemini · TypeScript · React · Vercel
