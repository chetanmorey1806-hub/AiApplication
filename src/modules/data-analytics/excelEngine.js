// A small spreadsheet formula engine for the Excel Practice lab.
// Supports cell references (A1, $A$1), ranges (A1:B5), arithmetic, comparison, & (concat),
// and common Excel functions. Errors follow Excel conventions (#DIV/0!, #NAME?, #VALUE!, #N/A, #REF!, #CIRC!).

export const COLS = 'ABCDEFGHIJKL'.split('');

class XlError extends Error {
  constructor(code) { super(code); this.code = code; }
}
const err = (code) => { throw new XlError(code); };

// ---------- addressing ----------
export const colIndex = (letters) => letters.split('').reduce((n, c) => n * 26 + (c.charCodeAt(0) - 64), 0) - 1;
export const colName = (i) => { let s = ''; i += 1; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
export const addr = (c, r) => `${colName(c)}${r + 1}`;
export function parseAddr(ref) {
  const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(ref.toUpperCase());
  if (!m) return null;
  return { c: colIndex(m[1]), r: Number(m[2]) - 1 };
}

// ---------- tokenizer ----------
function tokenize(src) {
  const t = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '"') {
      let j = i + 1, s = '';
      while (j < src.length) { if (src[j] === '"' && src[j + 1] === '"') { s += '"'; j += 2; } else if (src[j] === '"') break; else s += src[j++]; }
      if (j >= src.length) err('#VALUE!');
      t.push({ type: 'str', v: s }); i = j + 1; continue;
    }
    const num = /^\d+(\.\d+)?%?/.exec(src.slice(i)) || /^\.\d+%?/.exec(src.slice(i));
    if (num) { const raw = num[0]; t.push({ type: 'num', v: raw.endsWith('%') ? parseFloat(raw) / 100 : parseFloat(raw) }); i += raw.length; continue; }
    const ref = /^\$?[A-Za-z]{1,2}\$?\d+(:\$?[A-Za-z]{1,2}\$?\d+)?/.exec(src.slice(i));
    const name = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(src.slice(i));
    if (ref && !(name && name[0].length > ref[0].length && src[i + name[0].length] === '(')) {
      t.push({ type: ref[1] ? 'range' : 'ref', v: ref[0].toUpperCase() }); i += ref[0].length; continue;
    }
    if (name) {
      const upper = name[0].toUpperCase();
      if (upper === 'TRUE' || upper === 'FALSE') t.push({ type: 'bool', v: upper === 'TRUE' });
      else t.push({ type: 'name', v: upper });
      i += name[0].length; continue;
    }
    const two = src.slice(i, i + 2);
    if (['<=', '>=', '<>'].includes(two)) { t.push({ type: 'op', v: two }); i += 2; continue; }
    if ('+-*/^&=<>(),:'.includes(ch)) { t.push({ type: 'op', v: ch }); i++; continue; }
    err('#NAME?');
  }
  return t;
}

// ---------- parser (precedence: comparison < & < +- < */ < ^ < unary) ----------
function parse(tokens) {
  let p = 0;
  const peek = () => tokens[p];
  const eat = (v) => { const tk = tokens[p]; if (!tk || (v && tk.v !== v)) err('#VALUE!'); p++; return tk; };
  const isOp = (...vs) => peek()?.type === 'op' && vs.includes(peek().v);

  const comparison = () => { let n = concat(); while (isOp('=', '<>', '<', '>', '<=', '>=')) { const op = eat().v; n = { k: 'bin', op, a: n, b: concat() }; } return n; };
  const concat = () => { let n = additive(); while (isOp('&')) { eat(); n = { k: 'bin', op: '&', a: n, b: additive() }; } return n; };
  const additive = () => { let n = term(); while (isOp('+', '-')) { const op = eat().v; n = { k: 'bin', op, a: n, b: term() }; } return n; };
  const term = () => { let n = power(); while (isOp('*', '/')) { const op = eat().v; n = { k: 'bin', op, a: n, b: power() }; } return n; };
  const power = () => { let n = unary(); while (isOp('^')) { eat(); n = { k: 'bin', op: '^', a: n, b: unary() }; } return n; };
  const unary = () => { if (isOp('-')) { eat(); return { k: 'neg', a: unary() }; } if (isOp('+')) { eat(); return unary(); } return primary(); };
  const primary = () => {
    const tk = peek();
    if (!tk) err('#VALUE!');
    if (tk.type === 'num' || tk.type === 'str' || tk.type === 'bool') { p++; return { k: 'lit', v: tk.v }; }
    if (tk.type === 'ref') { p++; return { k: 'ref', v: tk.v }; }
    if (tk.type === 'range') { p++; return { k: 'range', v: tk.v }; }
    if (tk.type === 'name') {
      p++;
      if (!isOp('(')) err('#NAME?');
      eat('(');
      const args = [];
      if (!isOp(')')) { args.push(comparison()); while (isOp(',')) { eat(); args.push(comparison()); } }
      eat(')');
      return { k: 'fn', name: tk.v, args };
    }
    if (isOp('(')) { eat('('); const n = comparison(); eat(')'); return n; }
    return err('#VALUE!');
  };
  const node = comparison();
  if (p < tokens.length) err('#VALUE!');
  return node;
}

// ---------- helpers ----------
const isBlank = (v) => v === '' || v === null || v === undefined;
const toNum = (v) => {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (isBlank(v)) return 0;
  const n = Number(String(v).replace(/,/g, ''));
  return Number.isNaN(n) ? err('#VALUE!') : n;
};
const toStr = (v) => (typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : isBlank(v) ? '' : String(v));
const flat = (args) => args.flat(Infinity);
const numsOf = (args) => flat(args).filter((v) => typeof v === 'number');

function matcher(criteria) {
  if (typeof criteria === 'number') return (v) => typeof v === 'number' && v === criteria;
  const s = toStr(criteria);
  const m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(s);
  const op = m[1] || '=';
  const rhs = m[2];
  const rn = rhs !== '' && !Number.isNaN(Number(rhs)) ? Number(rhs) : null;
  return (v) => {
    if (rn !== null && typeof v === 'number') {
      return { '=': v === rn, '<>': v !== rn, '<': v < rn, '>': v > rn, '<=': v <= rn, '>=': v >= rn }[op];
    }
    const a = toStr(v).toLowerCase(); const b = rhs.toLowerCase();
    if (op === '=') return a === b;
    if (op === '<>') return a !== b;
    return false;
  };
}

const FN = {
  SUM: (...a) => numsOf(a).reduce((s, x) => s + x, 0),
  AVERAGE: (...a) => { const n = numsOf(a); return n.length ? n.reduce((s, x) => s + x, 0) / n.length : err('#DIV/0!'); },
  MIN: (...a) => { const n = numsOf(a); return n.length ? Math.min(...n) : 0; },
  MAX: (...a) => { const n = numsOf(a); return n.length ? Math.max(...n) : 0; },
  MEDIAN: (...a) => { const n = numsOf(a).sort((x, y) => x - y); if (!n.length) err('#NUM!'); const m = Math.floor(n.length / 2); return n.length % 2 ? n[m] : (n[m - 1] + n[m]) / 2; },
  COUNT: (...a) => numsOf(a).length,
  COUNTA: (...a) => flat(a).filter((v) => !isBlank(v)).length,
  COUNTBLANK: (...a) => flat(a).filter(isBlank).length,
  ROUND: (x, d = 0) => { const f = 10 ** toNum(d); return Math.round(toNum(x) * f) / f; },
  ABS: (x) => Math.abs(toNum(x)),
  SQRT: (x) => (toNum(x) < 0 ? err('#NUM!') : Math.sqrt(toNum(x))),
  POWER: (x, y) => toNum(x) ** toNum(y),
  MOD: (x, y) => (toNum(y) === 0 ? err('#DIV/0!') : toNum(x) % toNum(y)),
  IF: (c, a = true, b = false) => (toNum(c) ? a : b),
  AND: (...a) => flat(a).every((v) => toNum(v)),
  OR: (...a) => flat(a).some((v) => toNum(v)),
  NOT: (v) => !toNum(v),
  SUMIF: (range, crit, sumRange) => { const t = matcher(crit); const s = sumRange ?? range; return range.reduce((acc, v, i) => acc + (t(v) && typeof s[i] === 'number' ? s[i] : 0), 0); },
  COUNTIF: (range, crit) => { const t = matcher(crit); return range.filter((v) => t(v)).length; },
  AVERAGEIF: (range, crit, avgRange) => { const t = matcher(crit); const s = avgRange ?? range; const n = range.map((v, i) => (t(v) && typeof s[i] === 'number' ? s[i] : null)).filter((x) => x !== null); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : err('#DIV/0!'); },
  SUMIFS: (sumRange, ...pairs) => sumRange.reduce((acc, v, i) => acc + (pairsMatch(pairs, i) && typeof v === 'number' ? v : 0), 0),
  COUNTIFS: (...pairs) => pairs[0].filter((_, i) => pairsMatch(pairs, i)).length,
  AVERAGEIFS: (avgRange, ...pairs) => { const n = avgRange.filter((v, i) => pairsMatch(pairs, i) && typeof v === 'number'); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : err('#DIV/0!'); },
  VLOOKUP: (key, table, col, approx = false) => {
    if (toNum(approx)) err('#N/A');
    const row = table.rows.find((r) => toStr(r[0]).toLowerCase() === toStr(key).toLowerCase());
    if (!row) err('#N/A');
    const c = toNum(col) - 1;
    if (c < 0 || c >= row.length) err('#REF!');
    return row[c];
  },
  XLOOKUP: (key, look, ret, notFound) => {
    const i = look.findIndex((v) => toStr(v).toLowerCase() === toStr(key).toLowerCase());
    if (i < 0) return notFound === undefined ? err('#N/A') : notFound;
    return ret[i];
  },
  IFERROR: () => null, // handled lazily in evaluate()
  CONCAT: (...a) => flat(a).map(toStr).join(''),
  CONCATENATE: (...a) => flat(a).map(toStr).join(''),
  UPPER: (s) => toStr(s).toUpperCase(),
  LOWER: (s) => toStr(s).toLowerCase(),
  PROPER: (s) => toStr(s).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
  TRIM: (s) => toStr(s).trim().replace(/\s+/g, ' '),
  LEN: (s) => toStr(s).length,
  LEFT: (s, n = 1) => toStr(s).slice(0, toNum(n)),
  RIGHT: (s, n = 1) => { const str = toStr(s); return str.slice(Math.max(0, str.length - toNum(n))); },
  ISBLANK: (v) => isBlank(v),
  ISNUMBER: (v) => typeof v === 'number',
};
function pairsMatch(pairs, i) {
  for (let k = 0; k < pairs.length; k += 2) if (!matcher(pairs[k + 1])(pairs[k][i])) return false;
  return true;
}

export const supportedFunctions = Object.keys(FN).sort();

// ---------- evaluation ----------
export function literal(raw) {
  if (isBlank(raw)) return '';
  const s = String(raw).trim();
  if (s !== '' && !Number.isNaN(Number(s.replace(/,/g, '')))) return Number(s.replace(/,/g, ''));
  if (/^true$/i.test(s)) return true;
  if (/^false$/i.test(s)) return false;
  return String(raw);
}

/**
 * Evaluate every cell. cells: { A1: '=SUM(B1:B3)', B1: '10', ... }
 * Returns { A1: value | { error: '#DIV/0!' } }
 */
export function evaluateSheet(cells) {
  const cache = {};
  const visiting = new Set();

  const cellValue = (ref) => {
    const key = ref.replace(/\$/g, '');
    if (key in cache) { const v = cache[key]; if (v && v.error) throw new XlError(v.error); return v; }
    if (visiting.has(key)) err('#CIRC!');
    const raw = cells[key];
    let v;
    if (typeof raw === 'string' && raw.startsWith('=')) {
      visiting.add(key);
      try { v = evalNode(parse(tokenize(raw.slice(1)))); if (Array.isArray(v)) v = v[0] ?? ''; }
      catch (e) { visiting.delete(key); cache[key] = { error: e instanceof XlError ? e.code : '#VALUE!' }; throw e instanceof XlError ? e : new XlError('#VALUE!'); }
      visiting.delete(key);
    } else v = literal(raw);
    cache[key] = v;
    return v;
  };

  const rangeValues = (range) => {
    const [a, b] = range.split(':').map(parseAddr);
    if (!a || !b) err('#REF!');
    const rows = [];
    for (let r = Math.min(a.r, b.r); r <= Math.max(a.r, b.r); r++) {
      const row = [];
      for (let c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) row.push(cellValue(addr(c, r)));
      rows.push(row);
    }
    const list = rows.flat();
    list.rows = rows; // keep 2-D shape for VLOOKUP
    return list;
  };

  function evalNode(n) {
    switch (n.k) {
      case 'lit': return n.v;
      case 'ref': return cellValue(n.v);
      case 'range': return rangeValues(n.v);
      case 'neg': return -toNum(evalNode(n.a));
      case 'fn': {
        if (n.name === 'IFERROR') {
          try { const v = evalNode(n.args[0]); return Array.isArray(v) ? v[0] : v; } catch (e) { if (e instanceof XlError) return n.args[1] ? evalNode(n.args[1]) : ''; throw e; }
        }
        if (n.name === 'IF') {
          const c = evalNode(n.args[0]);
          return toNum(Array.isArray(c) ? c[0] : c) ? (n.args[1] ? evalNode(n.args[1]) : true) : (n.args[2] ? evalNode(n.args[2]) : false);
        }
        const f = FN[n.name];
        if (!f) err('#NAME?');
        const args = n.args.map(evalNode);
        if (n.name === 'VLOOKUP') { const t = args[1]; args[1] = { rows: t.rows ?? [[t]] }; }
        return f(...args);
      }
      case 'bin': {
        let a = evalNode(n.a); let b = evalNode(n.b);
        if (Array.isArray(a)) a = a[0]; if (Array.isArray(b)) b = b[0];
        switch (n.op) {
          case '+': return toNum(a) + toNum(b);
          case '-': return toNum(a) - toNum(b);
          case '*': return toNum(a) * toNum(b);
          case '/': return toNum(b) === 0 ? err('#DIV/0!') : toNum(a) / toNum(b);
          case '^': return toNum(a) ** toNum(b);
          case '&': return toStr(a) + toStr(b);
          default: {
            const cmp = typeof a === 'number' && typeof b === 'number' ? a - b : toStr(a).localeCompare(toStr(b), undefined, { sensitivity: 'base' });
            return { '=': cmp === 0, '<>': cmp !== 0, '<': cmp < 0, '>': cmp > 0, '<=': cmp <= 0, '>=': cmp >= 0 }[n.op];
          }
        }
      }
      default: return err('#VALUE!');
    }
  }

  const out = {};
  for (const key of Object.keys(cells)) {
    try { out[key] = cellValue(key); } catch (e) { out[key] = { error: e instanceof XlError ? e.code : '#VALUE!' }; }
  }
  return out;
}

export function display(v) {
  if (v && typeof v === 'object' && v.error) return v.error;
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return Number.isInteger(v) ? v.toLocaleString('en-IN') : v.toLocaleString('en-IN', { maximumFractionDigits: 4 });
  return v ?? '';
}
