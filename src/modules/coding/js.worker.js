// Runs student JavaScript away from the page, so it can't touch the app and can be stopped when it loops forever.
const show = (v, depth = 0) => {
  if (typeof v === 'string') return depth ? JSON.stringify(v) : v;
  if (typeof v === 'function') return `[function ${v.name || 'anonymous'}]`;
  if (v instanceof Error) return String(v);
  if (v === null || typeof v !== 'object') return Object.is(v, -0) ? '-0' : String(v);
  if (depth > 3) return '…';
  if (v instanceof Map) return `Map(${v.size}) {${[...v].map(([k, x]) => `${show(k, depth + 1)} => ${show(x, depth + 1)}`).join(', ')}}`;
  if (v instanceof Set) return `Set(${v.size}) {${[...v].map((x) => show(x, depth + 1)).join(', ')}}`;
  if (Array.isArray(v)) return `[${v.map((x) => show(x, depth + 1)).join(', ')}]`;
  return `{ ${Object.entries(v).map(([k, x]) => `${k}: ${show(x, depth + 1)}`).join(', ')} }`;
};
const same = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9 || Object.is(a, b);
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a); const kb = Object.keys(b);
    return Array.isArray(a) === Array.isArray(b) && ka.length === kb.length && ka.every((k) => same(a[k], b[k]));
  }
  return Object.is(a, b);
};

self.onmessage = async ({ data: { code, tests } }) => {
  const logs = [];
  const log = (type) => (...args) => { if (logs.length < 500) logs.push({ type, text: args.map((a) => show(a)).join(' ') }); };
  const console = { log: log('log'), info: log('log'), warn: log('warn'), error: log('error'), table: log('log') };
  const t0 = performance.now();
  let error = null; let results = [];
  try {
    const run = new Function('console', `"use strict";\n${code}\n;return [${tests.map(([expr]) => `() => (${expr})`).join(',')}];`);
    const fns = run(console);
    results = tests.map(([expr, expected], i) => {
      try { const got = fns[i](); return { label: `${expr} → ${show(expected, 1)}`, pass: same(got, expected), msg: `Got ${show(got, 1)}` }; } catch (e) { return { label: `${expr} → ${show(expected, 1)}`, pass: false, msg: String(e) }; }
    });
    const ms = performance.now() - t0;
    await new Promise((r) => setTimeout(r, 150)); // let short timers and promises log their output
    postMessage({ logs, error, results, ms: Math.round(ms * 10) / 10 });
  } catch (e) {
    error = String(e);
    postMessage({ logs, error, results, ms: Math.round((performance.now() - t0) * 10) / 10 });
  }
};
