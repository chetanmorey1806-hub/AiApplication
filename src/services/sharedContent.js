// Content shared between the three panels on this device (LocalStorage):
// trainers create it, admins approve it, students see the approved items.
// Replace read/write with API calls when a backend is added.
import { useSyncExternalStore } from 'react';
import { storage } from './storage.js';

const KEY = 'shared_content_v1';
const day = (offset) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);

const seed = () => ({
  modules: [
    {
      id: 'tm-1', title: 'AI for Small Shops', icon: '🏪', level: 'Beginner', minutes: 25, author: 'Rahul Deshmukh', status: 'Approved', updated: day(-6),
      summary: 'Three low-cost ways a local shop can use AI for stock, customer messages and offers.',
      sections: [
        { heading: 'Start with one problem', body: 'Pick the task that wastes the most time: counting stock, answering the same questions, or planning offers. One solved problem is worth more than five half-tried tools.' },
        { heading: 'Draft, then check', body: 'Let AI draft WhatsApp replies and offer texts. Read each one before sending, and never paste customer phone numbers into a public tool.' },
      ],
      terms: [['Draft mode', 'AI prepares, a person approves'], ['Reorder level', 'Stock quantity at which you buy again']],
      questions: [{ q: 'What should a shop owner automate first?', options: ['Everything at once', 'The most time-consuming repeated task', 'Only social media', 'Nothing'], answer: 1, explain: 'Start where the time saving is largest.' }],
    },
    {
      id: 'tm-2', title: 'SQL Interview Warm-up', icon: '🎤', level: 'Intermediate', minutes: 30, author: 'Priya Kulkarni', status: 'Pending', updated: day(-1),
      summary: 'The five SQL question types that appear most often in analyst interviews.',
      sections: [{ heading: 'Think out loud', body: 'State the table grain, the join key and the filter before you write the query. Interviewers score your reasoning as well as the syntax.' }],
      terms: [['Grain', 'What one row represents']],
      questions: [{ q: 'Which clause filters after aggregation?', options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], answer: 1, explain: 'HAVING works on groups.' }],
    },
  ],
  roadmaps: [
    {
      id: 'tr-1', title: 'Freshers: Data Analyst in 8 Weeks', level: 'Beginner', author: 'Rahul Deshmukh', status: 'Approved', updated: day(-10), goal: 'Become ready for a junior data analyst interview',
      steps: ['advanced-excel', 'data-fundamentals', 'sql', 'statistics', 'data-cleaning', 'data-visualization', 'power-bi', 'ai-data-analysis'],
    },
  ],
  challenges: [
    { id: 'tc-1', title: 'Find the weakest month', brief: 'Open the "Company sales" dataset in the Data Analytics Lab. Find the month with the lowest revenue and suggest two possible reasons.', topicId: 'data-visualization', points: 60, start: day(-2), end: day(5), author: 'Rahul Deshmukh', status: 'Approved', updated: day(-3) },
    { id: 'tc-2', title: 'Prompt makeover', brief: 'Take one weak prompt you used this week, rewrite it in the Prompt Playground until it scores 80 or more, and paste both versions.', topicId: 'prompt-engineering', points: 40, start: day(-2), end: day(5), author: 'Priya Kulkarni', status: 'Approved', updated: day(-3) },
  ],
  quizzes: [],
  inbox: [], // student work waiting for a trainer
  reviews: {}, // inbox id -> { status, rubric, score, feedback, at }
});

let cache = null;
const listeners = new Set();
const read = () => {
  if (!cache) {
    cache = { ...seed(), ...storage.get(KEY, {}) };
    storage.set(KEY, cache);
  }
  return cache;
};
const write = (next) => { cache = next; storage.set(KEY, next); listeners.forEach((fn) => fn()); };
// Another tab (e.g. trainer in one, student in the other) changed the content.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === `dm_${KEY}`) { cache = null; listeners.forEach((fn) => fn()); } });

const today = () => new Date().toISOString().slice(0, 10);

export const shared = {
  get: read,
  subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  save(coll, item) {
    const s = read();
    const row = { ...item, updated: today() };
    if (row.id) write({ ...s, [coll]: s[coll].map((x) => (x.id === row.id ? { ...x, ...row } : x)) });
    else write({ ...s, [coll]: [{ ...row, id: `${coll[0]}-${Date.now()}` }, ...s[coll]] });
  },
  remove: (coll, id) => { const s = read(); write({ ...s, [coll]: s[coll].filter((x) => x.id !== id) }); },
  submitWork(item) { // replaces an earlier version and clears its review
    const s = read();
    const { [item.id]: _old, ...reviews } = s.reviews;
    write({ ...s, reviews, inbox: [{ ...item, submitted: item.submitted ?? today() }, ...s.inbox.filter((x) => x.id !== item.id)] });
  },
  review: (id, review) => { const s = read(); write({ ...s, reviews: { ...s.reviews, [id]: { ...review, at: today() } } }); },
};

export const useShared = () => useSyncExternalStore(shared.subscribe, shared.get);
