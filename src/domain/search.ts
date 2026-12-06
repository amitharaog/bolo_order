import { CATALOG, Product } from './catalog.js';

// Deterministic catalogue search used by the agent's search_catalog tool.
// Scores exact alias hits highest, then token overlap, then prefix/edit-distance fuzz
// so speech-to-text spellings ("cheeni"/"chini", "maggie") still match.

export interface SearchHit {
  sku: string;
  name: string;
  size: string;
  unit: string;
  loose: boolean;
  price: number;
  stock: number;
  score: number;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

function tokenMatch(q: string, t: string): number {
  if (q === t) return 1;
  if (q.length >= 4 && (t.startsWith(q) || q.startsWith(t)) && Math.min(q.length, t.length) >= 4) return 0.8;
  if (q.length >= 4 && t.length >= 4 && editDistance(q, t) <= (q.length >= 7 ? 2 : 1)) return 0.7;
  return 0;
}

function scoreProduct(query: string, p: Product): number {
  const q = norm(query);
  if (!q) return 0;
  const names = [p.name, p.brand ?? '', ...p.aliases].map(norm).filter(Boolean);
  let best = 0;
  for (const n of names) {
    if (n === q) best = Math.max(best, 1);
    else if (n.includes(q) || q.includes(n)) best = Math.max(best, 0.85);
  }
  const qTokens = q.split(' ').filter((t) => t.length > 1 && !/^\d+$/.test(t));
  if (qTokens.length) {
    const tTokens = new Set(names.flatMap((n) => n.split(' ')));
    let sum = 0;
    for (const qt of qTokens) {
      let m = 0;
      for (const tt of tTokens) m = Math.max(m, tokenMatch(qt, tt));
      sum += m;
    }
    best = Math.max(best, 0.75 * (sum / qTokens.length));
  }
  // Size hints in the query ("5 kg", "10kg", "5 litre") favour the matching pack.
  const size = q.match(/(\d+(?:\.\d+)?)\s*(kg|kilo|litre|liter|l|ltr|g|gm|ml)\b/);
  if (size && best > 0) {
    const sz = norm(p.size);
    if (sz.startsWith(size[1] + ' ')) best += 0.05;
  }
  return Math.min(1, Math.round(best * 100) / 100);
}

export function searchCatalog(query: string, limit = 5): SearchHit[] {
  return CATALOG.map((p) => ({ p, score: scoreProduct(query, p) }))
    .filter((x) => x.score >= 0.5)
    .sort((a, b) => b.score - a.score || a.p.price - b.p.price)
    .slice(0, limit)
    .map(({ p, score }) => ({
      sku: p.sku,
      name: p.brand && !p.name.startsWith(p.brand) ? `${p.brand} ${p.name}` : p.name,
      size: p.size,
      unit: p.unit,
      loose: !!p.loose,
      price: p.price,
      stock: p.stock,
      score,
    }));
}
