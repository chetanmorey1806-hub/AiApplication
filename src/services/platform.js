// Admin settings and account records that change what students and trainers can use.
import { storage } from './storage.js';

const admin = () => storage.get('admin_store_v1', {}) ?? {};
export const platform = () => ({ registrations: true, aiTutor: true, aiAnalyzer: true, maintenance: false, aiDailyLimitFree: 20, aiDailyLimitPro: 200, ...admin().settings });

// Demo logins that appear under another email in the admin's sample user list.
const aliases = { 'aarav@datamind.ai': 'aarav.patil@datamind.ai', 'rahul@datamind.ai': 'rahul.deshmukh@datamind.ai' };
export const isRecordOf = (row, account) => (row.accountId ? row.accountId === account.id : [account.email, aliases[account.email]].includes(row.email));
/** The admin's row for a login account, or undefined before the admin panel was first opened. */
export const adminRecord = (account) => admin().users?.find((u) => isRecordOf(u, account));

/** Reason why this account may not be used, or null. */
export function accountBlock(account) {
  const { syncedAccounts = [] } = admin();
  const row = adminRecord(account);
  if (row?.status === 'Suspended') return 'Your account is suspended. Please contact the admin.';
  if (!row && syncedAccounts.includes(account.id)) return 'This account was removed by the admin.';
  return null;
}

export const planOf = (account) => adminRecord(account)?.plan ?? (account.id === 1 ? 'Pro' : 'Free');

/** Tutor messages per day for this plan. Premium has no limit. */
export function tutorLimit(account) {
  const s = platform(); const plan = planOf(account);
  return { plan, limit: plan === 'Premium' ? Infinity : plan === 'Pro' ? s.aiDailyLimitPro : s.aiDailyLimitFree };
}

/** Certificates the admin issued to this student. */
export function issuedCertificates(account) {
  const { certificates = [], courses = [] } = admin();
  const row = adminRecord(account);
  return row ? certificates.filter((c) => c.studentId === row.id && c.status === 'Active').map((c) => ({ id: c.number, course: courses.find((x) => x.id === c.courseId)?.title ?? 'Course', issued: c.issued, grade: c.grade })) : [];
}
