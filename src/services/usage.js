// Counts page visits in this browser only. Nothing is sent anywhere.
import { storage } from './storage.js';

const KEY = 'usage_v1'; // { '2026-12-12': { student: { dashboard: 3 }, trainer: {…} } }
const iso = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
let last = ''; // React StrictMode runs effects twice in development

export function logVisit(pathname) {
  const [, role, page] = pathname.split('/');
  const now = Date.now();
  const stamp = `${pathname}:${Math.floor(now / 1000)}`;
  if (!page || stamp === last) return;
  last = stamp;
  const all = storage.get(KEY, {});
  const day = iso(new Date());
  all[day] ??= {}; all[day][role] ??= {};
  all[day][role][page] = (all[day][role][page] || 0) + 1;
  storage.set(KEY, Object.fromEntries(Object.entries(all).sort().slice(-90)));
}

/** { days: [{ date, student, trainer, admin }], pages: [{ role, page, visits }], total } */
export function usageSummary(days = 14) {
  const all = storage.get(KEY, {});
  const dates = Array.from({ length: days }, (_, i) => iso(new Date(Date.now() - (days - 1 - i) * 864e5)));
  const sum = (o) => Object.values(o ?? {}).reduce((a, n) => a + n, 0);
  const rows = dates.map((date) => ({ date, student: sum(all[date]?.student), trainer: sum(all[date]?.trainer), admin: sum(all[date]?.admin) }));
  const pages = {};
  dates.forEach((d) => Object.entries(all[d] ?? {}).forEach(([role, p]) => Object.entries(p).forEach(([page, n]) => { const k = `${role}/${page}`; pages[k] ??= { id: k, role, page, visits: 0 }; pages[k].visits += n; })));
  return { days: rows, pages: Object.values(pages).sort((a, b) => b.visits - a.visits), total: rows.reduce((a, r) => a + r.student + r.trainer + r.admin, 0) };
}
export const clearUsage = () => storage.remove(KEY);
