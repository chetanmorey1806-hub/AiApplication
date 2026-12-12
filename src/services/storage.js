// Thin LocalStorage wrapper. Every persisted value in the app goes through here,
// so swapping LocalStorage for a backend API later only touches the services/ folder.
const PREFIX = 'dm_';

// Keys used by more than one role or account. Every other key belongs to the signed-in student.
const GLOBAL = new Set(['accounts_v1', 'session_v1', 'password_resets_v1', 'admin_store_v1', 'trainer_store_v1', 'shared_content_v1', 'usage_v1', 'theme_v1', 'scoped_v1']);
const isGlobal = (key) => GLOBAL.has(key) || key.startsWith('notifications_') || key.startsWith('sidebar_collapsed_');

// The demo student (id 1) keeps the plain keys; other students get their own copy of each key.
const DEMO_STUDENT = 1;
const suffix = (id) => (id === DEMO_STUDENT ? '' : `__u${id}`);
const parse = (raw, fallback) => { try { return raw === null ? fallback : JSON.parse(raw); } catch { return fallback; } };
const raw = (name) => { try { return localStorage.getItem(PREFIX + name); } catch { return null; } };

// Kept in memory so a sign-in in another tab cannot redirect this tab's saves.
let owner = null;
export const setStorageOwner = (user) => { owner = user?.role === 'student' ? user.id : null; };
export const storageOwner = () => owner ?? DEMO_STUDENT;
const nameOf = (key) => (owner === null || isGlobal(key) ? key : key + suffix(owner));

export const storage = {
  get: (key, fallback = null) => parse(raw(nameOf(key)), fallback),
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + nameOf(key), JSON.stringify(value));
    } catch {
      /* storage full or disabled – the app keeps working in memory */
    }
  },
  remove(key) {
    localStorage.removeItem(PREFIX + nameOf(key));
  },
  /** One student's saved value, for trainer and admin pages. */
  getFor: (studentId, key, fallback = null) => parse(raw(key + suffix(studentId)), fallback),
};

// Accounts used to share one record. Give each existing account its own copy once, so nobody loses work.
(function splitSharedRecord() {
  try {
    if (raw('scoped_v1')) return;
    const students = parse(raw('accounts_v1'), []).filter((a) => a.role === 'student' && a.id !== DEMO_STUDENT);
    const keys = Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).map((k) => k.slice(PREFIX.length)).filter((k) => !isGlobal(k) && !k.includes('__u'));
    students.forEach((a) => keys.forEach((k) => localStorage.setItem(PREFIX + k + suffix(a.id), raw(k))));
    localStorage.setItem(`${PREFIX}scoped_v1`, 'true');
  } catch { /* storage blocked or full: tried again on the next visit */ }
})();
setStorageOwner(storage.get('session_v1'));

/** Simulated network latency so loading states are visible in the demo. */
export const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));
