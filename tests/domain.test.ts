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
    expect(top('10 kg atta')).toBe('ATTA-AASH-10');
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
