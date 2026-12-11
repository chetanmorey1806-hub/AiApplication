// Reusable form validation helpers.
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
export const isPhone = (v) => /^[+\d][\d\s-]{9,14}$/.test(String(v).trim());
export const isUrl = (v) => { try { const u = new URL(v); return ['http:', 'https:'].includes(u.protocol); } catch { return false; } };

/** 0–4: length 8+, mixed case, digit, symbol. */
export function passwordScore(pw = '') {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
export const strongPasswordError = 'Use 8+ characters with upper & lower case letters and a number';

/**
 * validate(values, rules) → { field: message }
 * rules: { field: [(value, values) => message | null, ...] }
 */
export function validate(values, rules) {
  const errors = {};
  for (const [field, checks] of Object.entries(rules)) {
    for (const check of checks) {
      const msg = check(values[field], values);
      if (msg) { errors[field] = msg; break; }
    }
  }
  return errors;
}

export const rules = {
  required: (label = 'This field') => (v) => (String(v ?? '').trim() ? null : `${label} is required`),
  minLen: (n, label = 'This field') => (v) => (String(v ?? '').trim().length >= n ? null : `${label} must be at least ${n} characters`),
  email: () => (v) => (isEmail(v) ? null : 'Enter a valid email address'),
  phone: () => (v) => (!v || isPhone(v) ? null : 'Enter a valid phone number'),
  url: () => (v) => (!v || isUrl(v) ? null : 'Enter a valid URL starting with https://'),
  number: (min, max, label = 'Value') => (v) => {
    const n = Number(v);
    if (v === '' || Number.isNaN(n)) return `${label} must be a number`;
    if (min !== undefined && n < min) return `${label} must be at least ${min}`;
    if (max !== undefined && n > max) return `${label} must be at most ${max}`;
    return null;
  },
};
