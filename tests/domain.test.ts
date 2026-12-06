import { describe, expect, it } from 'vitest';
import { composeReply } from '../src/agent/reply';
import { buildInvoice } from '../src/domain/invoice';
import { searchCatalog } from '../src/domain/search';

describe('searchCatalog', () => {
  const top = (q: string) => searchCatalog(q)[0]?.sku;
  it('finds items by Kannada, Hindi and English names', () => {
    expect(top('togari bele')).toBe('DAL-TOOR-1');
    expect(top('ತೊಗರಿ ಬೇಳೆ')).toBe('DAL-TOOR-1');
    expect(top('cheeni')).toBe('SUGAR-1');
    expect(top('चीनी')).toBe('SUGAR-1');
    expect(top('haalu')).toBe('MILK-NAND-500');
    expect(top('eerulli')).toBe('VEG-ONION');
  });
  it('tolerates speech-to-text spellings', () => {
    expect(top('maggie')).toBe('MAGGI-4');
    expect(top('chini')).toBe('SUGAR-1');
    expect(top('pyaz')).toBe('VEG-ONION');
  });
  it('prefers the pack size that was said', () => {
    expect(top("10 kg atta")).toBe("ATTA-AASH-10");
    expect(top('5 kg atta')).toBe('ATTA-AASH-5');
  });
  it('returns nothing for items the store does not sell', () => {
    expect(searchCatalog('chicken')).toEqual([]);
  });
});

describe('buildInvoice', () => {
  it('prices from the catalogue and splits GST-inclusive MRP', () => {
    const inv = buildInvoice([
      { sku: 'ATTA-AASH-5', qty: 1 }, // 285 @ 5%
      { sku: 'VEG-ONION', qty: 0.5 }, // 21 @ 0%
      { sku: 'DET-SURF-1', qty: 1 }, // 140 @ 18%
    ], { number: 'T1', date: '2026-12-06' });
    expect(inv.total).toBe(446);
    const r5 = inv.taxByRate.find((t) => t.rate === 5)!;
    expect(r5.taxable).toBeCloseTo(271.43, 2);
    expect(r5.cgst + r5.sgst).toBeCloseTo(13.57, 2);
    const r18 = inv.taxByRate.find((t) => t.rate === 18)!;
    expect(r18.cgst + r18.sgst).toBeCloseTo(21.36, 2);
  });
  it('merges repeated items', () => {
    const inv = buildInvoice([{ sku: 'MILK-NAND-500', qty: 2 }, { sku: 'MILK-NAND-500', qty: 2 }]);
    expect(inv.lines).toHaveLength(1);
    expect(inv.lines[0].qty).toBe(4);
  });
  it('blocks unknown SKUs and impossible quantities', () => {
    const inv = buildInvoice([{ sku: 'FAKE-1', qty: 1 }, { sku: 'MILK-NAND-500', qty: 1.5 }, { sku: 'SUGAR-1', qty: -2 }]);
    expect(inv.lines).toHaveLength(0);
    expect(inv.problems.map((p) => p.problem)).toEqual(['unknown_sku', 'bad_quantity', 'bad_quantity']);
    expect(inv.total).toBe(0);
  });
  it('keeps out-of-stock items off the total', () => {
    const inv = buildInvoice([{ sku: 'TOOTH-COL-200', qty: 1 }, { sku: 'BREAD-MOD', qty: 1 }]);
    expect(inv.total).toBe(45);
    expect(inv.problems[0].problem).toBe('out_of_stock');
  });
});

describe('composeReply', () => {
  const inv = buildInvoice([{ sku: 'BREAD-MOD', qty: 1 }], { number: 'T2' });
  it('uses the model greeting when it has no numbers', () => {
    const r = composeReply({ note: 'Dhanyavaada! Bill kelagide.', invoice: inv, clarifications: [] });
    expect(r.noteDropped).toBe(false);
    expect(r.text.startsWith('Dhanyavaada!')).toBe(true);
    expect(r.text).toContain('Total: ₹45');
  });
  it('drops a greeting that contains a figure, so it cannot contradict the bill', () => {
    const r = composeReply({ note: 'Your total is ₹40 only!', invoice: inv, clarifications: [] });
    expect(r.noteDropped).toBe(true);
    expect(r.text).not.toContain('₹40');
  });
});

describe('all Indian languages', () => {
  const top = (q: string) => searchCatalog(q)[0]?.sku;
  it('finds staples in every supported script', () => {
    expect(top('బియ్యం')).toBe('RICE-SONA-1'); // Telugu
    expect(top('அரிசி')).toBe('RICE-SONA-1'); // Tamil
    expect(top('അരി')).toBe('RICE-SONA-1'); // Malayalam
    expect(top('तांदूळ')).toBe('RICE-SONA-1'); // Marathi
    expect(top('চাল')).toBe('RICE-SONA-1'); // Bengali
    expect(top('ચોખા')).toBe('RICE-SONA-1'); // Gujarati
    expect(top('ਚੌਲ')).toBe('RICE-SONA-1'); // Punjabi
    expect(top('ଚାଉଳ')).toBe('RICE-SONA-1'); // Odia
    expect(top('పాలు')).toBe('MILK-NAND-500');
    expect(top('চিনি')).toBe('SUGAR-1');
    expect(top('साखर')).toBe('SUGAR-1');
    expect(top('துவரம் பருப்பு')).toBe('DAL-TOOR-1');
  });
  it('finds romanised names too', () => {
    expect(top('kandi pappu')).toBe('DAL-TOOR-1');
    expect(top('vengayam')).toBe('VEG-ONION');
    expect(top('peyaj')).toBe('VEG-ONION');
  });
  it('writes the reply chrome and local item names in the customer language', async () => {
    const { scriptLang } = await import('../src/domain/aliases');
    const inv = buildInvoice([{ sku: 'RICE-SONA-1', qty: 2 }], { number: 'T3' });
    const lang = scriptLang('రెండు కిలోల బియ్యం పంపండి');
    expect(lang).toBe('te');
    const r = composeReply({ note: '', invoice: inv, clarifications: [], lang });
    expect(r.text).toContain('Sona Masoori Rice · బియ్యం');
    expect(r.text).toContain('మొత్తం: ₹136');
    expect(scriptLang('Bhaiya do kilo cheeni')).toBeUndefined();
    expect(scriptLang('दोन किलो साखर', 'Marathi')).toBe('mr');
  });
});

describe('speech check', () => {
  it('rejects a steady tone and accepts syllable-like loudness changes', async () => {
    const { loudnessVariation, MIN_SPEECH_VARIATION } = await import('../src/domain/vad');
    const rate = 16000, n = rate * 3;
    const tone = Float32Array.from({ length: n }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 300 * i) / rate));
    const syll = Float32Array.from({ length: n }, (_, i) => (i % 6400 < 3500 ? 0.5 : 0.02) * Math.sin((2 * Math.PI * 180 * i) / rate));
    expect(loudnessVariation(tone)).toBeLessThan(MIN_SPEECH_VARIATION);
    expect(loudnessVariation(syll)).toBeGreaterThan(MIN_SPEECH_VARIATION);
    const { looksLikeSpeech } = await import('../src/domain/vad');
    const warble = Float32Array.from({ length: n }, (_, i) => (0.5 + 0.5 * Math.sin((2 * Math.PI * 4 * i) / rate)) * 0.5 * Math.sin((2 * Math.PI * 220 * i) / rate));
    expect(looksLikeSpeech(warble).speech).toBe(false);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    const speechy = Float32Array.from({ length: n }, (_, i) => {
      const t = (i % 8000) / rate;
      return t < 0.25 ? 0.5 * Math.sin((2 * Math.PI * 140 * i) / rate) : t < 0.37 && t > 0.27 ? 0.2 * rnd() : 0;
    });
    expect(looksLikeSpeech(speechy).speech).toBe(true);
  });
});
