// Frontend-only authentication simulation backed by LocalStorage.
// Passwords are stored as SHA-256 hashes (never plain text). Replace these
// functions with real API calls when a backend is added – the UI won't change.
import { storage, delay, setStorageOwner } from './storage.js';
import { accountBlock } from './platform.js';

const ACCOUNTS = 'accounts_v1';
const SESSION = 'session_v1';
const RESETS = 'password_resets_v1';

export const demoAccounts = [
  { id: 1, name: 'Aarav Patil', email: 'aarav@datamind.ai', role: 'student', password: 'Student@123' },
  { id: 3, name: 'Rahul Deshmukh', email: 'rahul@datamind.ai', role: 'trainer', password: 'Trainer@123' },
  { id: 8, name: 'Admin User', email: 'admin@datamind.ai', role: 'admin', password: 'Admin@123' },
];

export async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function accounts() {
  let list = storage.get(ACCOUNTS);
  if (!list) {
    list = await Promise.all(demoAccounts.map(async ({ password, ...a }) => ({ ...a, passwordHash: await hash(password), createdAt: '2026-01-01' })));
    storage.set(ACCOUNTS, list);
  }
  return list;
}

const publicUser = ({ passwordHash, ...u }) => u; // eslint-disable-line no-unused-vars
const normEmail = (e) => String(e || '').trim().toLowerCase();

export function currentSession() {
  return storage.get(SESSION);
}

export async function login(email, password) {
  await delay();
  const list = await accounts();
  const acc = list.find((a) => a.email === normEmail(email));
  if (!acc || acc.passwordHash !== (await hash(password))) throw new Error('Incorrect email or password.');
  const block = accountBlock(acc);
  if (block) throw new Error(block);
  const user = publicUser(acc);
  storage.set(SESSION, user);
  setStorageOwner(user);
  return user;
}

export async function register({ name, email, password, phone = '', interest = '', language = 'en' }) {
  await delay();
  const list = await accounts();
  if (list.some((a) => a.email === normEmail(email))) throw new Error('An account with this email already exists.');
  const acc = {
    id: Date.now(), name: name.trim(), email: normEmail(email), role: 'student', phone, interest, language,
    passwordHash: await hash(password), createdAt: new Date().toISOString().slice(0, 10),
  };
  storage.set(ACCOUNTS, [...list, acc]);
  const user = publicUser(acc);
  storage.set(SESSION, user);
  setStorageOwner(user);
  return user;
}

export function logout() {
  storage.remove(SESSION);
  setStorageOwner(null);
}

/** Simulated "email": returns a 6-digit code the UI shows, valid for 10 minutes. */
export async function requestPasswordReset(email) {
  await delay();
  const list = await accounts();
  const acc = list.find((a) => a.email === normEmail(email));
  if (!acc) return null; // don't reveal whether the account exists
  const code = String(Math.floor(100000 + Math.random() * 900000));
  storage.set(RESETS, { ...storage.get(RESETS, {}), [acc.email]: { code, expires: Date.now() + 10 * 60000 } });
  return code;
}

export async function resetPassword(email, code, newPassword) {
  await delay();
  const resets = storage.get(RESETS, {});
  const entry = resets[normEmail(email)];
  if (!entry || entry.code !== String(code).trim() || entry.expires < Date.now()) throw new Error('The code is invalid or has expired.');
  const list = await accounts();
  const passwordHash = await hash(newPassword);
  storage.set(ACCOUNTS, list.map((a) => (a.email === normEmail(email) ? { ...a, passwordHash } : a)));
  delete resets[normEmail(email)];
  storage.set(RESETS, resets);
}

export async function changePassword(email, current, next) {
  await delay();
  const list = await accounts();
  const acc = list.find((a) => a.email === normEmail(email));
  if (!acc || acc.passwordHash !== (await hash(current))) throw new Error('Current password is incorrect.');
  const passwordHash = await hash(next);
  storage.set(ACCOUNTS, list.map((a) => (a.id === acc.id ? { ...a, passwordHash } : a)));
}

export function updateSessionUser(patch) {
  const user = { ...currentSession(), ...patch };
  storage.set(SESSION, user);
  accounts().then((list) => storage.set(ACCOUNTS, list.map((a) => (a.id === user.id ? { ...a, ...patch } : a))));
  return user;
}
