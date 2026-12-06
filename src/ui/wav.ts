// Decode any audio the browser can play (WhatsApp .opus/.ogg, .m4a, .mp3, recorded webm)
// and re-encode it as 16 kHz mono 16-bit WAV, the format Gemini's audio input accepts.

import { looksLikeSpeech } from '../domain/vad';

export const MAX_SECONDS = 90;

export async function toWav16k(blob: Blob): Promise<{ data: string; seconds: number }> {
  const buf = await blob.arrayBuffer();
  const Ctx = window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new Ctx();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(buf.slice(0));
  } finally {
    ctx.close();
  }
  const seconds = Math.min(decoded.duration, MAX_SECONDS);
  const rate = 16000;
  const frames = Math.ceil(seconds * rate);
  const off = new OfflineAudioContext(1, frames, rate);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  const pcm = out.getChannelData(0);
  // Reject silent clips before they reach the model (a muted mic sends near-zero samples).
  let sum = 0;
  for (let i = 0; i < pcm.length; i += 16) sum += pcm[i] * pcm[i];
  const rms = Math.sqrt(sum / Math.max(1, pcm.length / 16));
  if (rms < 0.003) throw new Error('silent');
  if (!looksLikeSpeech(pcm, rate).speech) throw new Error('nospeech');

  const bytes = new ArrayBuffer(44 + pcm.length * 2);
  const v = new DataView(bytes);
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVE');
  w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) {
    const x = Math.max(-1, Math.min(1, pcm[i]));
    v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7fff, true);
  }
  // base64 in chunks (avoid call-stack limits on long clips)
  const u8 = new Uint8Array(bytes);
  let bin = '';
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return { data: btoa(bin), seconds: decoded.duration };
}
