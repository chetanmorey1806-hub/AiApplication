// Data-quality checks, correlation and cleaning operations. Pure functions, usable on the page or in a worker.
import { isMissing, num, profile, isId } from './analyzer.js';

export const quantile = (sorted, p) => {
  if (!sorted.length) return null;
  const i = (sorted.length - 1) * p; const lo = Math.floor(i);
  return sorted[lo] + ((sorted[lo + 1] ?? sorted[lo]) - sorted[lo]) * (i - lo);
};

export function duplicateRows(rows) {
  const seen = new Map(); const dup = [];
  rows.forEach((r, i) => { const k = JSON.stringify(r.map((v) => String(v).trim())); if (seen.has(k)) dup.push({ row: i, first: seen.get(k) }); else seen.set(k, i); });
  return dup;
}

/** Values outside Q1 − 1.5·IQR … Q3 + 1.5·IQR */
export function outliersOf(rows, ci) {
  const vals = rows.map((r, i) => ({ i, v: num(r[ci]) })).filter((x) => x.v !== null);
  const s = vals.map((x) => x.v).sort((a, b) => a - b);
  const q1 = quantile(s, 0.25); const q3 = quantile(s, 0.75); const iqr = q3 - q1;
  if (s.length < 8 || iqr === 0) return { q1, q3, low: null, high: null, list: [] };
  const low = q1 - 1.5 * iqr; const high = q3 + 1.5 * iqr;
  return { q1, q3, low, high, list: vals.filter((x) => x.v < low || x.v > high) };
}

/** Pearson correlation of two columns, using rows where both have a number. */
export function pearson(rows, a, b) {
  let n = 0; let sx = 0; let sy = 0; let sxx = 0; let syy = 0; let sxy = 0;
  for (const r of rows) {
    const x = num(r[a]); const y = num(r[b]);
    if (x === null || y === null) continue;
    n++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
  }
  const d = Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy));
  return { r: n > 2 && d > 0 ? Math.max(-1, Math.min(1, (n * sxy - sx * sy) / d)) : null, n };
}
export function correlationMatrix(columns, rows, stats = profile(columns, rows)) {
  const cols = stats.filter((s) => s.type === 'numeric' && s.unique > 1 && !isId(s, rows.length)).map((s) => s.name).slice(0, 12);
  const idx = cols.map((c) => columns.indexOf(c));
  const m = cols.map((_, i) => cols.map((__, j) => (i === j ? 1 : null)));
  for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) m[i][j] = m[j][i] = pearson(rows, idx[i], idx[j]).r;
  return { cols, matrix: m };
}

export const strength = (r) => { const a = Math.abs(r); return a >= 0.7 ? 'strong' : a >= 0.4 ? 'moderate' : a >= 0.2 ? 'weak' : 'very weak'; };

const distinctCase = (rows, ci) => {
  const g = new Map();
  rows.forEach((r) => { if (isMissing(r[ci])) return; const k = String(r[ci]).trim().toLowerCase(); (g.get(k) ?? g.set(k, new Set()).get(k)).add(String(r[ci])); });
  return [...g.values()].filter((s) => s.size > 1).map((s) => [...s]);
};

/** Everything the Quality tab needs, plus a 0–100 score. */
export function qualityReport(columns, rows) {
  const stats = profile(columns, rows);
  const cells = Math.max(1, rows.length * columns.length);
  const missing = stats.reduce((a, s) => a + s.missing, 0);
  const dups = duplicateRows(rows);
  const cols = stats.map((s, ci) => ({
    name: s.name, type: s.type, missing: s.missing,
    outliers: s.type === 'numeric' && !isId(s, rows.length) ? outliersOf(rows, ci).list.length : 0,
    variants: s.type === 'text' && s.unique <= 500 ? distinctCase(rows, ci) : [],
  }));
  const inconsistent = cols.reduce((a, c) => a + c.variants.length, 0);
  const parts = [
    { label: 'Completeness', value: 100 - (missing / cells) * 100 },
    { label: 'Uniqueness', value: 100 - (dups.length / Math.max(1, rows.length)) * 100 },
    { label: 'Consistency', value: 100 - (cols.filter((c) => c.variants.length).length / Math.max(1, columns.length)) * 100 },
  ].map((p) => ({ ...p, value: Math.max(0, Math.round(p.value * 10) / 10) }));
  const mean = Math.floor(parts.reduce((a, p) => a + p.value, 0) / parts.length);
  const clean = !missing && !dups.length && !inconsistent;
  return { score: clean ? 100 : Math.min(99, mean), parts, missing, dups, cols, inconsistent };
}

const title = (s) => s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());
const round = (n) => String(Math.round(n * 100) / 100);

/** Cleaning steps. run(data, options) → { columns, rows, changed } */
export const cleaningOps = {
  trim: { label: 'Remove extra spaces', scope: 'optional', run: (d, { column }) => mapCells(d, column, (v) => v.trim().replace(/\s+/g, ' ')) },
  case: { label: 'Make capitals consistent', scope: 'column', param: { key: 'mode', label: 'Style', options: [['title', 'Title Case'], ['upper', 'UPPER CASE'], ['lower', 'lower case']] }, run: (d, { column, mode }) => mapCells(d, column, (v) => ({ title: title(v), upper: v.toUpperCase(), lower: v.toLowerCase() }[mode])) },
  dedupe: { label: 'Remove duplicate rows', scope: 'none', run: (d) => { const drop = new Set(duplicateRows(d.rows).map((x) => x.row)); return { ...d, rows: d.rows.filter((_, i) => !drop.has(i)), changed: drop.size }; } },
  fill: {
    label: 'Fill missing values', scope: 'column', param: { key: 'method', label: 'Fill with', options: [['mean', 'Average'], ['median', 'Median'], ['mode', 'Most common value'], ['value', 'A fixed value']] }, value: (o) => o.method === 'value',
    run: (d, { column, method, value }) => {
      const ci = d.columns.indexOf(column); const s = profile([column], d.rows.map((r) => [r[ci]]))[0];
      let fill = value;
      if (method === 'mean' || method === 'median') { if (s.type !== 'numeric') throw new Error('Average and median need a numeric column. Use the most common value.'); fill = round(s[method]); }
      if (method === 'mode') { const c = {}; d.rows.forEach((r) => { if (!isMissing(r[ci])) c[r[ci]] = (c[r[ci]] || 0) + 1; }); fill = Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0]; }
      if (fill === undefined || String(fill).trim() === '') throw new Error('Enter a value to fill in.');
      return mapCells(d, column, () => String(fill), isMissing);
    },
  },
  dropMissing: { label: 'Delete rows with missing values', scope: 'optional', run: (d, { column }) => { const idx = column ? [d.columns.indexOf(column)] : d.columns.map((_, i) => i); const rows = d.rows.filter((r) => !idx.some((i) => isMissing(r[i]))); return { ...d, rows, changed: d.rows.length - rows.length }; } },
  dropOutliers: { label: 'Delete rows with outliers', scope: 'column', run: (d, { column }) => { const ci = d.columns.indexOf(column); if (d.rows.filter((r) => num(r[ci]) !== null).length < 8) throw new Error('Outliers need a column with at least 8 numbers.'); const drop = new Set(outliersOf(d.rows, ci).list.map((x) => x.i)); return { ...d, rows: d.rows.filter((_, i) => !drop.has(i)), changed: drop.size }; } },
  number: { label: 'Turn text into numbers', scope: 'column', run: (d, { column }) => mapCells(d, column, (v) => (num(v) === null ? v : String(num(v)))) },
  replace: { label: 'Find and replace', scope: 'optional', find: true, value: () => true, run: (d, { column, find, value }) => { if (!find) throw new Error('Enter the text to find.'); return mapCells(d, column, (v) => (v.trim().toLowerCase() === find.trim().toLowerCase() ? value ?? '' : v)); } },
  rename: { label: 'Rename a column', scope: 'column', value: () => true, run: (d, { column, value }) => { const v = (value || '').trim(); if (!v) throw new Error('Enter the new name.'); if (v !== column && d.columns.includes(v)) throw new Error('Another column already has this name.'); return { ...d, columns: d.columns.map((c) => (c === column ? v : c)), changed: v === column ? 0 : 1 }; } },
  dropColumn: { label: 'Delete a column', scope: 'column', run: (d, { column }) => { if (d.columns.length < 2) throw new Error('At least one column must stay.'); const ci = d.columns.indexOf(column); return { columns: d.columns.filter((c) => c !== column), rows: d.rows.map((r) => r.filter((_, i) => i !== ci)), changed: 1 }; } },
};

function mapCells(d, column, fn, test = (v) => !isMissing(v)) {
  const idx = column ? [d.columns.indexOf(column)] : d.columns.map((_, i) => i);
  let changed = 0;
  const rows = d.rows.map((r) => {
    let out = r;
    idx.forEach((i) => { if (!test(r[i])) return; const v = fn(String(r[i] ?? '')); if (v !== r[i]) { if (out === r) out = [...r]; out[i] = v; changed++; } });
    return out;
  });
  return { ...d, rows, changed };
}
