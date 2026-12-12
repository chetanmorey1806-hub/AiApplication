// "Ask your data": turns simple English questions into an aggregation. Keyword rules, not an AI model.
import { aggregate, fmt, num, profile } from './analyzer.js';
import { pearson, strength } from './quality.js';

const words = (s) => s.toLowerCase().replace(/[_-]+/g, ' ').replace(/[^\p{L}\p{N}\s%]/gu, ' ').replace(/\s+/g, ' ').trim();
const stem = (w) => w.replace(/(ies)$/, 'y').replace(/(?<=\w{3})s$/, '');

/** Columns mentioned in the question, in order of appearance. */
function mentioned(q, columns) {
  const text = ` ${words(q).split(' ').map(stem).join(' ')} `;
  const all = columns.map((c) => {
    const full = words(c).split(' ').map(stem).join(' ');
    let at = text.indexOf(` ${full} `); let score = full.length + 10;
    if (at < 0) { const part = full.split(' ').filter((w) => w.length > 3).find((w) => text.includes(` ${w} `)); if (part) { at = text.indexOf(` ${part} `); score = part.length; } }
    return { c, at, score };
  }).filter((x) => x.at >= 0).sort((a, b) => b.score - a.score);
  const used = []; // a word may stand for one column only
  all.forEach((x) => { if (!used.some((u) => u.at === x.at)) used.push(x); });
  return used.sort((a, b) => a.at - b.at).map((x) => x.c);
}

export function askData(question, columns, rows, stats = profile(columns, rows)) {
  const q = ` ${words(question)} `;
  const cols = mentioned(question, columns);
  const isNum = (c) => stats.find((s) => s.name === c)?.type === 'numeric';
  const numeric = cols.filter(isNum); const text = cols.filter((c) => !isNum(c));

  if (/ (missing|blank|empty|null) /.test(q)) {
    const m = stats.filter((s) => s.missing).sort((a, b) => b.missing - a.missing);
    return { answer: m.length ? `${m.length} column(s) have missing values: ${m.map((s) => `${s.name} (${s.missing})`).join(', ')}.` : 'No values are missing.' };
  }
  if (/ (correlat\w*|relationship|related|relation) /.test(q) && numeric.length >= 2) {
    const { r, n } = pearson(rows, columns.indexOf(numeric[0]), columns.indexOf(numeric[1]));
    return r === null ? { answer: 'These columns do not have enough varying numbers.' } : { answer: `${numeric[0]} and ${numeric[1]} have a ${strength(r)} ${r >= 0 ? 'positive' : 'negative'} correlation (r = ${r.toFixed(2)}, ${n} rows). This does not prove that one causes the other.` };
  }
  const agg = / (average|avg|mean) /.test(q) ? 'avg' : / (how many|count|number of) /.test(q) && !numeric.length ? 'count' : / (minimum|lowest value|smallest value) /.test(q) ? 'min' : / (maximum|highest value|largest value) /.test(q) ? 'max' : / (how many|count) /.test(q) ? 'count' : 'sum';
  const top = Number(q.match(/ (?:top|bottom|first) (\d+) /)?.[1] || 0);
  const lowFirst = / (lowest|least|worst|bottom|fewest|smallest) /.test(q);
  const pickOne = / (which|who|best|highest|most|lowest|least|worst|top|bottom) /.test(q);
  // "by region" names the group even when the column is numeric (e.g. by hour)
  const by = question.match(/\b(?:by|per|for each|in each)\s+(.+)$/i);
  const byCol = by && mentioned(by[1], columns)[0];
  // "top products by revenue": revenue is the value to rank, not the group
  const byIsGroup = byCol && (!isNum(byCol) || stats.find((s) => s.name === byCol).unique <= 31 && !text.length);
  const group = (byIsGroup && byCol) || text[0] || (agg === 'count' && cols[0]) || (numeric.length > 1 ? numeric[1] : null);
  const value = numeric.find((c) => c !== group) || (agg === 'count' ? group : null);

  if (!group && value) {
    const s = stats.find((x) => x.name === value);
    return { answer: `${{ sum: 'Total', avg: 'Average', min: 'Minimum', max: 'Maximum', count: 'Rows with' }[agg]} ${value}: ${fmt({ sum: s.sum, avg: s.mean, min: s.min, max: s.max, count: rows.length - s.missing }[agg])}.` };
  }
  if (!group && agg === 'count') return { answer: `The data has ${rows.length.toLocaleString('en-IN')} rows.` };
  if (!group || !value) return null;

  const res = aggregate(columns, rows, group, value, agg, Infinity);
  const ranked = [...res.data].filter((d) => d.name !== '(blank)').sort((a, b) => (lowFirst ? a.value - b.value : b.value - a.value));
  const time = ranked.every((d) => /^\d{4}-\d{2}/.test(d.name));
  const shown = pickOne || !time ? ranked.slice(0, top || 12) : [...ranked].sort((a, b) => a.name.localeCompare(b.name)).slice(0, 40);
  const label = agg === 'count' ? 'Number of rows' : `${{ sum: 'Total', avg: 'Average', min: 'Minimum', max: 'Maximum' }[agg]} ${value}`;
  if (!ranked.length) return { answer: 'No matching values were found.' };
  return { answer: `${label} by ${group}: ${ranked[0].name} is ${lowFirst ? 'lowest' : 'highest'} with ${fmt(ranked[0].value)}${ranked.length > 1 ? `, followed by ${ranked[1].name} with ${fmt(ranked[1].value)}` : ''}.`, data: shown, label, group, time: time && !pickOne };
}

export function suggestQuestions(stats, rowCount = Infinity) {
  const main = /sales|revenue|amount|salary|profit|spend|maths|marks|actual/i;
  const n = stats.filter((s) => s.type === 'numeric' && !/(^|_)id$/i.test(s.name)).map((s) => s.name).sort((a, b) => main.test(b) - main.test(a));
  const t = stats.filter((s) => s.type === 'text' && s.unique > 1 && s.unique <= Math.min(30, rowCount / 2)).map((s) => s.name);
  return [n[0] && t[0] && `Average ${n[0]} by ${t[0]}`, n[0] && t[1] && `Which ${t[1]} has the highest ${n[0]}?`, t[0] && `How many rows by ${t[0]}`, n[0] && n[1] && `Correlation between ${n[0]} and ${n[1]}`, 'Which columns have missing values?'].filter(Boolean);
}
