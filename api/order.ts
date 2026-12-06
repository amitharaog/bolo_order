import { runAgent } from '../src/agent/agent.js';

export const config = { maxDuration: 60 };

const MAX_AUDIO_BASE64 = 4_000_000; // ~3 MB of 16 kHz mono WAV (about 90 s), under Vercel's 4.5 MB body limit

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST only' });
    return;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'The server has no GEMINI_API_KEY set.' });
    return;
  }
  let body: any;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body ?? {};
  } catch {
    res.status(400).json({ error: 'Request body must be JSON.' });
    return;
  }
  const text = typeof body.text === 'string' ? body.text.slice(0, 4000) : undefined;
  let audio: { format: string; data: string } | undefined;
  if (body.audio?.data) {
    const format = String(body.audio.format || '').toLowerCase();
    if (format !== 'wav' && format !== 'mp3') {
      res.status(400).json({ error: `Unsupported audio format "${format}". The page converts voice notes to WAV before sending.` });
      return;
    }
    if (String(body.audio.data).length > MAX_AUDIO_BASE64) {
      res.status(413).json({ error: 'Voice note too long. Keep it under about 90 seconds.' });
      return;
    }
    audio = { format, data: String(body.audio.data) };
  }
  if (!audio && !text?.trim()) {
    res.status(400).json({ error: 'Send a voice note or type the order.' });
    return;
  }
  try {
    const models = process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-2.5-flash'] : undefined;
    const result = await runAgent({ text, audio, customerId: body.customerId || undefined }, { apiKey, models, today: istToday() });
    res.status(200).json(result);
  } catch (e: any) {
    console.error(e);
    res.status(502).json({ error: e?.message ?? 'The agent failed. Try again.' });
  }
}

function istToday() {
  return new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
}
