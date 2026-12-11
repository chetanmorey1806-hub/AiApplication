import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  seedUsers, seedCategories, seedCourses, seedBatches, seedEnrollments, seedAssignments, seedProjects,
  seedCertificates, seedPlans, seedPayments, seedSettings,
} from '../data/adminMock.js';
import { seedQuizzes } from '../data/trainerMock.js';

// Client-side store for the admin panel, persisted to localStorage.
// To add a backend later, replace these mutations with service calls.
const KEY = 'dm_admin_store_v1';
const seed = {
  users: seedUsers, categories: seedCategories, courses: seedCourses, batches: seedBatches, enrollments: seedEnrollments,
  assignments: seedAssignments, projects: seedProjects, certificates: seedCertificates, plans: seedPlans, payments: seedPayments,
  settings: seedSettings, quizzes: seedQuizzes,
};

const Ctx = createContext(null);
const nextId = (list) => list.reduce((m, x) => Math.max(m, typeof x.id === 'number' ? x.id : 0), 0) + 1;

export function AdminStoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try { return { ...seed, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return seed; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  const add = useCallback((coll, item) => {
    const created = { ...item, id: nextId(state[coll]) };
    setState((s) => ({ ...s, [coll]: [created, ...s[coll]] }));
    return created;
  }, [state]);
  const update = useCallback((coll, id, patch) => {
    setState((s) => ({ ...s, [coll]: s[coll].map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)) }));
  }, []);
  const remove = useCallback((coll, id) => setState((s) => ({ ...s, [coll]: s[coll].filter((x) => x.id !== id) })), []);
  const setSettings = useCallback((p) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } })), []);
  const reset = useCallback(() => setState(seed), []);

  const lookup = useMemo(() => {
    const byId = (coll) => { const m = new Map(state[coll].map((x) => [x.id, x])); return (id) => m.get(Number(id)); };
    return {
      user: byId('users'), course: byId('courses'), category: byId('categories'), batch: byId('batches'), plan: byId('plans'),
    };
  }, [state]);

  return (
    <Ctx.Provider value={{ ...state, add, update, remove, setSettings, reset, ...lookup }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAdmin = () => useContext(Ctx);
