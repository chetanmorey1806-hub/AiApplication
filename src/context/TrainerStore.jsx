import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  seedCourses, seedBatches, seedStudents, seedAssignments, seedSubmissions, seedQuizzes, seedProjects,
} from '../data/trainerMock.js';

// Client-side store for the trainer panel, persisted to localStorage.
// To add a backend later, replace these setters with service calls.
const KEY = 'dm_trainer_store_v1';
const seed = {
  courses: seedCourses, batches: seedBatches, students: seedStudents, assignments: seedAssignments,
  submissions: seedSubmissions, quizzes: seedQuizzes, projects: seedProjects,
  announcements: [{ id: 1, title: 'Live doubt session on Saturday', body: 'Join at 11 AM for SQL Joins Q&A.', to: 'DA-Morning-Dec26', at: '2026-12-09' }],
  profile: {
    phone: '+91 98220 11223', city: 'Pune', bio: 'Data analyst turned educator. 8+ years with Excel, SQL and Python.',
    expertise: ['Excel', 'SQL', 'Python', 'Power BI'], linkedin: 'https://linkedin.com/in/rahul-deshmukh',
  },
};

const Ctx = createContext(null);
const nextId = (list) => list.reduce((m, x) => Math.max(m, typeof x.id === 'number' ? x.id : 0), 0) + 1;

export function TrainerStoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try { return { ...seed, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return seed; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);

  const add = useCallback((coll, item) => {
    const created = { ...item, id: nextId(state[coll]), key: Date.now() };
    setState((s) => ({ ...s, [coll]: [created, ...s[coll]] }));
    return created;
  }, [state]);
  const update = useCallback((coll, id, patch) => {
    setState((s) => ({ ...s, [coll]: s[coll].map((x) => (x.id === id ? { ...x, ...(typeof patch === 'function' ? patch(x) : patch) } : x)) }));
  }, []);
  const remove = useCallback((coll, id) => {
    setState((s) => ({ ...s, [coll]: s[coll].filter((x) => x.id !== id) }));
  }, []);
  const setProfile = useCallback((p) => setState((s) => ({ ...s, profile: { ...s.profile, ...p } })), []);
  const reset = useCallback(() => setState(seed), []);

  const lookup = useMemo(() => ({
    course: (id) => state.courses.find((c) => c.id === Number(id)),
    batch: (id) => state.batches.find((b) => b.id === Number(id)),
    student: (id) => state.students.find((s) => s.id === Number(id)),
    assignment: (id) => state.assignments.find((a) => a.id === Number(id)),
  }), [state]);

  return (
    <Ctx.Provider value={{ ...state, add, update, remove, setProfile, reset, ...lookup }}>
      {children}
    </Ctx.Provider>
  );
}

export const useTrainer = () => useContext(Ctx);
