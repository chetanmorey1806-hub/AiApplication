// Browser-side data processing for the Data Analyzer.
// CSV → PapaParse, Excel (.xlsx/.xls) → SheetJS. Nothing is uploaded to a server.
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { profile } from './csv.js';

export const MAX_FILE_MB = 10;
export const ACCEPT = '.csv,.txt,.xlsx,.xls';

const isMissing = (v) => v === undefined || v === null || String(v).trim() === '' || ['na', 'n/a', 'null', 'nan', '-'].includes(String(v).trim().toLowerCase());

/** Normalise a 2-D array (first row = header) into { columns, rows }. */
export function fromMatrix(matrix) {
  const nonEmpty = matrix.filter((r) => Array.isArray(r) && r.some((c) => String(c ?? '').trim() !== ''));
  if (nonEmpty.length < 1) throw new Error('The file has no data.');
  const [header, ...body] = nonEmpty;
  const width = body.reduce((w, r) => Math.max(w, r.length), header.length);
  const seen = {};
  const columns = Array.from({ length: width }, (_, i) => {
    let name = String(header[i] ?? '').trim() || `Column ${i + 1}`;
    if (seen[name]) name = `${name} (${++seen[name]})`; else seen[name] = 1;
    return name;
  });
  const rows = body.map((r) => columns.map((_, i) => (r[i] === undefined || r[i] === null ? '' : String(r[i]))));
  if (!rows.length) throw new Error('The file only has a header row.');
  return { columns, rows };
}

export function parseCsvText(text) {
  const res = Papa.parse(text.trim(), { skipEmptyLines: 'greedy' });
  if (res.errors.length && !res.data.length) throw new Error(res.errors[0].message);
  return fromMatrix(res.data);
}

/** Parse an uploaded File. Resolves { columns, rows, sheets?, sheet? }. */
export async function parseFile(file, sheetName) {
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`File is larger than ${MAX_FILE_MB} MB.`);
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'csv' || ext === 'txt') {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        skipEmptyLines: 'greedy',
        complete: (res) => { try { resolve(fromMatrix(res.data)); } catch (e) { reject(e); } },
        error: (e) => reject(e),
      });
    });
  }
  if (ext === 'xlsx' || ext === 'xls') {
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: true });
    const sheets = wb.SheetNames;
    const sheet = sheetName && sheets.includes(sheetName) ? sheetName : sheets[0];
    const matrix = XLSX.utils.sheet_to_json(wb.Sheets[sheet], { header: 1, defval: '', raw: false, dateNF: 'yyyy-mm-dd' });
    return { ...fromMatrix(matrix), sheets, sheet };
  }
  throw new Error('Unsupported file type. Upload a .csv, .xlsx or .xls file.');
}

export { profile, isMissing };

export const num = (v) => {
  if (isMissing(v)) return null;
  const n = Number(String(v).replace(/[,₹$\s]/g, ''));
  return Number.isNaN(n) ? null : n;
};

export const FILTER_OPS = {
  contains: { label: 'contains', test: (v, x) => String(v).toLowerCase().includes(String(x).toLowerCase()) },
  equals: { label: '=', test: (v, x) => String(v).trim().toLowerCase() === String(x).trim().toLowerCase() },
  neq: { label: '≠', test: (v, x) => String(v).trim().toLowerCase() !== String(x).trim().toLowerCase() },
  gt: { label: '>', numeric: true, test: (v, x) => num(v) !== null && num(v) > Number(x) },
  gte: { label: '≥', numeric: true, test: (v, x) => num(v) !== null && num(v) >= Number(x) },
  lt: { label: '<', numeric: true, test: (v, x) => num(v) !== null && num(v) < Number(x) },
  lte: { label: '≤', numeric: true, test: (v, x) => num(v) !== null && num(v) <= Number(x) },
  empty: { label: 'is empty', noValue: true, test: (v) => isMissing(v) },
  notEmpty: { label: 'is not empty', noValue: true, test: (v) => !isMissing(v) },
};

export function applyView(rows, { search = '', filters = [], sort = null, columns }) {
  const term = search.trim().toLowerCase();
  let out = rows.filter((r) =>
    (!term || r.some((c) => String(c).toLowerCase().includes(term))) &&
    filters.every((f) => FILTER_OPS[f.op].test(r[columns.indexOf(f.column)], f.value)));
  if (sort) {
    const i = columns.indexOf(sort.column);
    out = [...out].sort((a, b) => {
      const x = num(a[i]); const y = num(b[i]);
      let cmp;
      if (x !== null && y !== null) cmp = x - y;
      else if (isMissing(a[i]) !== isMissing(b[i])) return isMissing(a[i]) ? 1 : -1; // blanks last
      else cmp = String(a[i]).localeCompare(String(b[i]), undefined, { numeric: true });
      return sort.dir === 'asc' ? cmp : -cmp;
    });
  }
  return out;
}

/** Running numbers such as order_id are numeric but meaningless in totals and correlations. */
export const isId = (s, n) => /(^|_|\s)(id|no|number)$/i.test(s.name) && s.unique > n * 0.9;

/** Group rows by xCol and aggregate yCol. agg: sum | avg | count | min | max */
export function aggregate(columns, rows, xCol, yCol, agg, limit = 15) {
  const xi = columns.indexOf(xCol); const yi = columns.indexOf(yCol);
  const groups = new Map();
  rows.forEach((r) => {
    const key = isMissing(r[xi]) ? '(blank)' : String(r[xi]);
    if (!groups.has(key)) groups.set(key, []);
    if (agg === 'count') groups.get(key).push(1);
    else { const v = num(r[yi]); if (v !== null) groups.get(key).push(v); }
  });
  const reduce = {
    sum: (a) => a.reduce((s, x) => s + x, 0),
    avg: (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0),
    count: (a) => a.length,
    min: (a) => a.reduce((m, x) => Math.min(m, x), a[0] ?? 0),
    max: (a) => a.reduce((m, x) => Math.max(m, x), a[0] ?? 0),
  }[agg];
  let data = [...groups.entries()].map(([name, vals]) => ({ name, value: Math.round(reduce(vals) * 100) / 100 }));
  const numericX = data.every((d) => d.name === '(blank)' || num(d.name) !== null);
  const dates = data.length <= limit && data.every((d) => d.name === '(blank)' || /^\d{4}-\d{2}(-\d{2})?$/.test(d.name));
  data = dates ? data.sort((a, b) => a.name.localeCompare(b.name)) : numericX ? data.sort((a, b) => num(a.name) - num(b.name)) : data.sort((a, b) => b.value - a.value);
  return { data: data.slice(0, limit), truncated: data.length > limit, groups: data.length };
}

export function exportCsv(filename, columns, rows) {
  download(filename, Papa.unparse([columns, ...rows]), 'text/csv;charset=utf-8');
}

export function exportExcel(filename, columns, rows, stats) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([columns, ...rows.map((r) => r.map((v) => (num(v) !== null && String(v).trim() !== '' ? num(v) : v)))]), 'Data');
  if (stats) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(statsMatrix(stats, rows.length)), 'Summary');
  XLSX.writeFile(wb, filename);
}

export function statsMatrix(stats, rowCount) {
  const f = (v) => (v === undefined ? '' : Math.round(v * 100) / 100);
  return [
    ['Column', 'Type', 'Missing', 'Missing %', 'Unique', 'Total', 'Average', 'Median', 'Min', 'Max', 'Std dev'],
    ...stats.map((s) => [s.name, s.type, s.missing, rowCount ? `${Math.round((s.missing / rowCount) * 1000) / 10}%` : '0%', s.unique, f(s.sum), f(s.mean), f(s.median), f(s.min), f(s.max), f(s.std)]),
  ];
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Self-contained HTML report (opens in any browser, printable to PDF). */
export function exportHtmlReport({ name, columns, rows, stats, insights }) {
  const m = statsMatrix(stats, rows.length);
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Data report – ${esc(name)}</title>
<style>body{font-family:Inter,Segoe UI,Arial,sans-serif;margin:32px;color:#1d1538;max-width:1100px}h1{margin:0 0 4px}p.sub{color:#6c6493;margin:0 0 24px}
.kpis{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px}.kpi{border:1px solid #e3dcfb;border-radius:12px;padding:12px 16px;min-width:140px}.kpi b{font-size:22px;display:block}
table{border-collapse:collapse;width:100%;font-size:13px;margin-bottom:24px}th,td{border:1px solid #e3dcfb;padding:6px 8px;text-align:left}th{background:#f3effe}ul{line-height:1.7}
@media print{body{margin:12mm}}</style></head><body>
<h1>Data report: ${esc(name)}</h1><p class="sub">Generated ${new Date().toLocaleString('en-IN')} by DataMind AI Data Analyzer</p>
<div class="kpis"><div class="kpi">Rows<b>${rows.length}</b></div><div class="kpi">Columns<b>${columns.length}</b></div>
<div class="kpi">Missing cells<b>${stats.reduce((s, c) => s + c.missing, 0)}</b></div><div class="kpi">Numeric columns<b>${stats.filter((s) => s.type === 'numeric').length}</b></div></div>
<h2>Key observations</h2><ul>${insights.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
<h2>Column summary</h2><table><thead><tr>${m[0].map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${m.slice(1).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<h2>Data preview (first 20 rows)</h2><table><thead><tr>${columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, 20).map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
</body></html>`;
  download(`${name.replace(/\.[^.]+$/, '')}_report.html`, html, 'text/html;charset=utf-8');
}

/** Plain-language observations computed from the profile (rule-based, not AI). */
export function insightsFor(stats, rowCount) {
  const out = [];
  const missing = stats.filter((s) => s.missing > 0).sort((a, b) => b.missing - a.missing);
  out.push(missing.length
    ? `${missing.length} column(s) have missing values; the most is "${missing[0].name}" with ${missing[0].missing} of ${rowCount} rows (${Math.round((missing[0].missing / rowCount) * 100)}%).`
    : 'No missing values were found.');
  stats.filter((s) => s.type === 'numeric' && !isId(s, rowCount)).slice(0, 4).forEach((s) => {
    const skew = s.mean > s.median * 1.25 ? ' The mean is well above the median, so a few large values pull the average up.' : '';
    out.push(`"${s.name}" ranges from ${fmt(s.min)} to ${fmt(s.max)} with an average of ${fmt(s.mean)} (total ${fmt(s.sum)}).${skew}`);
  });
  stats.filter((s) => s.type === 'text' && s.top?.length).slice(0, 2).forEach((s) => {
    out.push(`Most common "${s.name}" value is "${s.top[0][0]}" (${s.top[0][1]} rows) out of ${s.unique} distinct values.`);
  });
  return out;
}

export const fmt = (v) => (v === undefined || v === null ? '—' : Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-IN') : (Math.round(v * 100) / 100).toLocaleString('en-IN'));

function download(filename, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  Object.assign(document.createElement('a'), { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
