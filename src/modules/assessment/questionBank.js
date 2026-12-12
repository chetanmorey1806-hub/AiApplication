// Question bank built from every topic, plus generated key-term questions.
import { allTopics, skills, topicById } from './skills.js';

/** Small deterministic random generator: the same seed always gives the same sequence. */
export function rng(seed) {
  let a = typeof seed === 'number' ? seed : [...String(seed)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261);
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const shuffle = (list, random = Math.random) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const tag = (t) => ({ topicId: t.id, topicTitle: t.title, level: t.level });
export const bank = allTopics.flatMap((t) => t.practice.map((q) => ({ ...q, ...tag(t) })));

const allTerms = allTopics.flatMap((t) => t.keyTerms.map(([term, def]) => ({ term, def, topicId: t.id })));

/** "What does X mean?" questions. Wrong options are real definitions of other terms. */
export function termQuestions(topic, random = Math.random) {
  return topic.keyTerms.map(([term, def]) => {
    const others = shuffle(allTerms.filter((x) => x.term !== term && x.def !== def && !topic.keyTerms.some(([k]) => k === x.term)), random).slice(0, 3).map((x) => x.def);
    const options = shuffle([def, ...others], random);
    return { q: `What does “${term}” mean?`, options, answer: options.indexOf(def), explain: `${term}: ${def}.`, ...tag(topic) };
  });
}

/** Build a quiz from chosen topics. kinds: bank | terms | both */
export function generateQuiz({ topicIds, count = 10, kinds = 'both', level = 'All', seed }) {
  const random = seed === undefined ? Math.random : rng(seed);
  const topics = topicIds.map(topicById).filter((t) => t && (level === 'All' || t.level === level));
  const pool = topics.flatMap((t) => [
    ...(kinds !== 'terms' ? bank.filter((q) => q.topicId === t.id) : []),
    ...(kinds !== 'bank' ? termQuestions(t, random) : []),
  ]);
  return shuffle(pool, random).slice(0, count);
}

/** Initial assessment: two questions from every skill area, easiest topics first. */
export function assessmentQuestions(seed) {
  const random = rng(seed);
  const rank = { Beginner: 0, Intermediate: 1, Advanced: 2 };
  return skills.flatMap((s) => shuffle(bank.filter((q) => s.topics.includes(q.topicId)), random).slice(0, 2).sort((a, b) => rank[a.level] - rank[b.level]));
}
