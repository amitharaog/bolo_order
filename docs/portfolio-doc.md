# Bolo Order: voice-note order desk for kirana stores

**Builder:** Sai Amitha Gurre (Mesa School of Business)
**Live app:** https://bolo-order-eight.vercel.app
**GitHub:** https://github.com/amitharaog/bolo_order
**Demo video:** [add Loom link]
**Evaluation results:** https://github.com/amitharaog/bolo_order/blob/main/evals/RESULTS.md

## Overview

Bolo Order is an AI agent for neighbourhood grocery (kirana) stores. It turns customers' WhatsApp voice notes, spoken in Kannada, Hindi, Tamil, English or a mix, into a priced, GST-correct bill and a WhatsApp reply in the customer's language. The shopkeeper checks it and sends it with one tap.

## Problem statement

Kirana stores take more and more orders on WhatsApp, and many arrive as voice notes like *"Anna eradu kg akki, ondu kg togari bele, naalku packet haalu kalsi"*. For each one, the shopkeeper has to:

- listen, often more than once, in the middle of serving walk-in customers
- work out the exact product and pack size ("atta" could be the 5 kg or the 10 kg bag)
- convert spoken quantities ("aadha kilo", "paav kilo", "dedh kilo")
- look up prices, add up the bill and type a reply

That's 3–5 minutes per order at the busiest time of day, and mistakes on quantity or price lead to returns and disputes. Existing tools (JioMart Partner, Dukaan, Khatabook) ask the customer to switch to ordering from a catalogue. Most customers won't: they want to just speak.

## Solution

A tool-calling AI agent, with code guardrails around everything that involves money:

1. **Input:** record in the browser or upload a WhatsApp voice note. The browser converts any format to 16 kHz WAV. A pasted text message also works.
2. **Agent loop (Gemini):** transcribes the note, then calls tools until the order is settled:
   - `search_catalog`: multilingual fuzzy search, so "togari bele", "ತೊಗರಿ ಬೇಳೆ" and "toor dal" all find the same product
   - `get_customer`: past orders, so "the usual" or "wahi jo pichli baar" resolves
   - `submit_order`: the structured order, plus questions for anything unclear
3. **Asks instead of guessing:** unclear item ("dal"), item the store doesn't sell ("Dettol"), out of stock ("Colgate", so it offers Closeup), or a missing quantity each become a question in the customer's language.
4. **Code owns the money:** prices, GST split (CGST/SGST at 0/5/18%), stock checks and totals are computed in TypeScript. Any SKU the model didn't get from a catalogue search is blocked. A greeting that contains a number is replaced, so the text can never contradict the bill.
5. **Human in the loop:** the shopkeeper reviews the bill and taps "Open in WhatsApp". Nothing is sent automatically.

**Architecture:** voice note → browser WAV conversion → Vercel function → Gemini agent loop (search_catalog / get_customer / submit_order) → guardrails → invoice engine → reply composer → shopkeeper → WhatsApp. (Mermaid diagram in the README.)

**Evaluation:** 31 labelled test orders (Kannada, Kanglish, Hindi, Hinglish, English, Tamil-English), including 7 that should trigger a question.

| Metric | gemini-flash-latest (deployed) | gemini-flash-lite-latest |
|---|---|---|
| Item precision / recall | 100% / 100% (79 items) | 98.8% / 100% |
| Quantity accuracy | 100% | 100% |
| Whole order exactly right | 31/31 | 30/31 (27/30 on an earlier run) |
| Asks when it should (instead of guessing) | 7/7 | 6/7 (5/7 on an earlier run) |
| Invented SKUs reaching the bill | 0 (blocked by code) | 0 |
| Latency p50 | 8.8 s | 1.8 s |

I deployed the slower model on purpose. Flash-Lite is about 5× faster, but it guessed where it should have asked, for example billing 1 kg of sugar for "some sugar" on both runs. For a shop, a wrong item on the bill costs more than ten seconds of waiting. Limits: the test set is small and I wrote it myself. The next step is 200+ real, consented voice notes from a partner store, with word error rate measured on transcription.

**Stack:** Gemini (tool calling, audio input), TypeScript, React, Vite, Vercel serverless, Vitest.

## My contribution

[Edit this so it's accurate. Example:] I chose the problem and the market gap, defined the product scope and the trust boundary (the AI understands language; code owns prices, GST and stock; the shopkeeper sends the reply), designed the multilingual catalogue and evaluation set, ran the model benchmark and made the deployment choice. I built it with Claude Code as my AI pair-programmer, then reviewed, tested and deployed it.
