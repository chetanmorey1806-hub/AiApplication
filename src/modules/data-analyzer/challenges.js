// Practical analytics tasks. The expected answer is calculated from the dataset, never typed in by hand.
import { aggregate, num, parseCsvText } from './analyzer.js';
import { duplicateRows, outliersOf, pearson } from './quality.js';
import { datasetById } from '../data-analytics/datasets.js';

const col = (d, c) => d.columns.indexOf(c);
const vals = (d, c) => d.rows.map((r) => num(r[col(d, c)])).filter((v) => v !== null);
const top = (d, g, v, agg, low) => { const x = aggregate(d.columns, d.rows, g, v, agg, Infinity).data.sort((a, b) => (low ? a.value - b.value : b.value - a.value)); return x[0].name; };
const where = (d, c, v) => ({ ...d, rows: d.rows.filter((r) => r[col(d, c)] === v) });

const ch = (id, dataset, topicId, level, title, question, hint, solve, tolerance) => ({ id, dataset, topicId, level, title, question, hint, solve, tolerance });
export const dataChallenges = [
  ch('d1', 'students1000', 'statistics', 'Beginner', 'Average study time', 'What is the average of study_hours? Round to 1 decimal.', 'Statistics tab, study_hours card.', (d) => { const v = vals(d, 'study_hours'); return v.reduce((a, b) => a + b, 0) / v.length; }, 0.06),
  ch('d2', 'students1000', 'data-cleaning', 'Beginner', 'Missing attendance', 'How many students have no attendance value?', 'Look at the Quality tab.', (d) => d.rows.length - vals(d, 'attendance_pct').length, 0),
  ch('d3', 'students1000', 'statistics', 'Intermediate', 'Do study hours matter?', 'What is the correlation between study_hours and maths? Round to 2 decimals.', 'Open the Correlation tab.', (d) => pearson(d.rows, col(d, 'study_hours'), col(d, 'maths')).r, 0.006),
  ch('d4', 'companySales', 'data-visualization', 'Beginner', 'Best month', 'Which month has the highest total revenue? Write it like 2025-01.', 'Chart revenue by month with Sum.', (d) => top(d, 'month', 'revenue', 'sum')),
  ch('d5', 'companySales', 'data-fundamentals', 'Beginner', 'Top product', 'Which product brings in the most revenue?', 'Group by product, sum of revenue.', (d) => top(d, 'product', 'revenue', 'sum')),
  ch('d6', 'companySales', 'business-intelligence', 'Intermediate', 'West electronics', 'What is the total revenue of Electronics in the West region?', 'Add two filters on the Preview tab, then chart the total or read the Excel export.', (d) => vals(where(where(d, 'region', 'West'), 'category', 'Electronics'), 'revenue').reduce((a, b) => a + b, 0), 1),
  ch('d7', 'purchases', 'data-fundamentals', 'Intermediate', 'Big spenders', 'Which segment has the highest average amount per purchase?', 'Group by segment and choose Average.', (d) => top(d, 'segment', 'amount', 'avg')),
  ch('d8', 'purchases', 'data-visualization', 'Beginner', 'Favourite payment', 'Which payment method is used most often?', 'Group by payment and count the rows.', (d) => top(d, 'payment', 'amount', 'count')),
  ch('d9', 'hr500', 'statistics', 'Intermediate', 'Who leaves?', 'What percentage of employees left the company? Round to 1 decimal.', 'Count the rows by left_company and divide Yes by 500.', (d) => (where(d, 'left_company', 'Yes').rows.length / d.rows.length) * 100, 0.06),
  ch('d10', 'hr500', 'business-intelligence', 'Advanced', 'Overtime and leaving', 'What is the average overtime_hours of employees who left? Round to 1 decimal.', 'Group by left_company, average of overtime_hours.', (d) => { const v = vals(where(d, 'left_company', 'Yes'), 'overtime_hours'); return v.reduce((a, b) => a + b, 0) / v.length; }, 0.06),
  ch('d11', 'expenses', 'data-cleaning', 'Beginner', 'Repeated rows', 'How many duplicate rows are in the file?', 'The Quality tab counts them.', (d) => duplicateRows(d.rows).length, 0),
  ch('d12', 'expenses', 'statistics', 'Advanced', 'The strange bill', 'One Travel expense is far above all others. What is its expense_id?', 'Filter category = Travel and sort by actual.', (d) => { const t = where(d, 'category', 'Travel'); const o = outliersOf(t.rows, col(d, 'actual')).list.sort((a, b) => b.v - a.v)[0]; return t.rows[o.i][col(d, 'expense_id')]; }),
];

const cache = new Map();
export function answerOf(c) {
  if (!cache.has(c.id)) cache.set(c.id, c.solve(parseCsvText(datasetById(c.dataset).csv)));
  return cache.get(c.id);
}
export function checkChallenge(c, input) {
  const want = answerOf(c);
  if (typeof want === 'number') { const n = num(String(input).replace('%', '')); return n !== null && Math.abs(n - want) <= c.tolerance + 1e-9; }
  return String(input).trim().toLowerCase() === String(want).toLowerCase();
}
