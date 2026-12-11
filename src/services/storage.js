// Thin LocalStorage wrapper. Every persisted value in the app goes through here,
// so swapping LocalStorage for a backend API later only touches the services/ folder.
const PREFIX = 'dm_';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* storage full or disabled – the app keeps working in memory */
    }
  },
  remove(key) {
    localStorage.removeItem(PREFIX + key);
  },
};

/** Simulated network latency so loading states are visible in the demo. */
export const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));
