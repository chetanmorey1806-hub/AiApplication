import { useCallback, useState } from 'react';
import { storage } from '../services/storage.js';

/** useState that is saved to LocalStorage on every change. */
export default function usePersisted(key, initial) {
  const [value, setValue] = useState(() => storage.get(key) ?? (typeof initial === 'function' ? initial() : initial));
  const update = useCallback((next) => setValue((prev) => {
    const v = typeof next === 'function' ? next(prev) : next;
    storage.set(key, v);
    return v;
  }), [key]);
  return [value, update];
}
