// Tiny speech check, run in code before the model sees any audio.
// Speech rises and falls in loudness syllable by syllable (and has pauses), so the
// loudness of 20 ms frames varies a lot. A beep, hum or steady noise stays flat.
// Returns the coefficient of variation of frame loudness: ~0 for a tone, high for speech.

export function loudnessVariation(pcm: ArrayLike<number>, sampleRate = 16000): number {
  const frame = Math.max(1, Math.round(sampleRate * 0.02));
  const rms: number[] = [];
  for (let i = 0; i + frame <= pcm.length; i += frame) {
    let s = 0;
    for (let j = i; j < i + frame; j++) s += pcm[j] * pcm[j];
    rms.push(Math.sqrt(s / frame));
  }
  if (rms.length < 10) return 0;
  const mean = rms.reduce((a, b) => a + b, 0) / rms.length;
  if (mean === 0) return 0;
  const sd = Math.sqrt(rms.reduce((a, b) => a + (b - mean) ** 2, 0) / rms.length);
  return sd / mean;
}

export const MIN_SPEECH_VARIATION = 0.3;

// Speech alternates voiced sounds (few zero crossings) with consonants like s/sh (many),
// so the zero-crossing rate of loud frames varies. A pure or warbling tone keeps one pitch.
export function zcrVariation(pcm: ArrayLike<number>, sampleRate = 16000): number {
  const frame = Math.max(1, Math.round(sampleRate * 0.02));
  const frames: { e: number; z: number }[] = [];
  for (let i = 0; i + frame <= pcm.length; i += frame) {
    let e = 0, z = 0;
    for (let j = i; j < i + frame; j++) {
      e += pcm[j] * pcm[j];
      if (j > i && (pcm[j] >= 0) !== (pcm[j - 1] >= 0)) z++;
    }
    frames.push({ e: Math.sqrt(e / frame), z });
  }
  if (frames.length < 10) return 0;
  const maxE = Math.max(...frames.map((f) => f.e));
  const loud = frames.filter((f) => f.e > maxE * 0.1).map((f) => f.z);
  if (loud.length < 5) return 0;
  const mean = loud.reduce((a, b) => a + b, 0) / loud.length;
  if (mean === 0) return 0;
  return Math.sqrt(loud.reduce((a, b) => a + (b - mean) ** 2, 0) / loud.length) / mean;
}

export const MIN_ZCR_VARIATION = 0.12;

export function looksLikeSpeech(pcm: ArrayLike<number>, sampleRate = 16000) {
  const variation = loudnessVariation(pcm, sampleRate);
  const zcr = zcrVariation(pcm, sampleRate);
  return { speech: variation >= MIN_SPEECH_VARIATION && zcr >= MIN_ZCR_VARIATION, variation, zcr };
}

/** Decode a 16-bit PCM WAV (base64) and decide whether it plausibly contains speech. */
export function wavLooksLikeSpeech(base64: string): { speech: boolean; variation: number; zcr: number } {
  const bin = typeof Buffer !== 'undefined' ? Buffer.from(base64, 'base64') : Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const view = new DataView(bin.buffer, bin.byteOffset, bin.byteLength);
  // Find the "data" chunk; fall back to the standard 44-byte header.
  let off = 12, dataStart = 44, dataLen = bin.byteLength - 44, rate = 16000;
  while (off + 8 <= bin.byteLength) {
    const id = String.fromCharCode(bin[off], bin[off + 1], bin[off + 2], bin[off + 3]);
    const len = view.getUint32(off + 4, true);
    if (id === 'fmt ') rate = view.getUint32(off + 12, true);
    if (id === 'data') { dataStart = off + 8; dataLen = Math.min(len, bin.byteLength - dataStart); break; }
    off += 8 + len + (len % 2);
  }
  const n = Math.floor(dataLen / 2);
  const pcm = new Float32Array(n);
  for (let i = 0; i < n; i++) pcm[i] = view.getInt16(dataStart + i * 2, true) / 32768;
  return looksLikeSpeech(pcm, rate);
}
