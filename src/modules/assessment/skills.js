// Skill areas and everything derived from a student's answers: levels, weak topics, recommendations.
import { aiTopics } from '../ai-learning/topics.js';
import { analyticsTopics } from '../data-analytics/topics.js';

export const allTopics = [
  ...aiTopics.map((t) => ({ ...t, track: 'AI', path: `/student/ai-learning/${t.id}` })),
  ...analyticsTopics.map((t) => ({ ...t, track: 'Data Analytics', path: `/student/data-analytics/${t.id}` })),
];
export const topicById = (id) => allTopics.find((t) => t.id === id);

export const skills = [
  { id: 'ai-basics', short: 'AI basics', name: 'AI & ML Foundations', topics: ['intro-ai', 'machine-learning', 'deep-learning', 'nlp', 'computer-vision'] },
  { id: 'prompting', short: 'Prompting', name: 'LLMs & Prompting', topics: ['generative-ai', 'llm-fundamentals', 'prompt-engineering', 'context-engineering', 'rag'] },
  { id: 'ai-work', short: 'AI at work', name: 'AI at Work', topics: ['ai-tools', 'ai-content-creation', 'ai-image-generation', 'ai-automation', 'ai-agents'] },
  { id: 'responsible', short: 'Responsible AI', name: 'Responsible AI', topics: ['responsible-ai', 'ai-ethics-privacy', 'ai-research-verification'] },
  { id: 'excel', short: 'Excel & BI', name: 'Excel & BI', topics: ['advanced-excel', 'power-bi', 'business-intelligence'] },
  { id: 'sql', short: 'SQL', name: 'SQL & Databases', topics: ['sql', 'mysql'] },
  { id: 'stats', short: 'Statistics', name: 'Statistics & Analysis', topics: ['statistics', 'data-fundamentals', 'ai-data-analysis'] },
  { id: 'data-prep', short: 'Cleaning', name: 'Cleaning & Visualisation', topics: ['data-cleaning', 'data-visualization'] },
  { id: 'coding', short: 'Coding', name: 'Programming', topics: ['js-analysis', 'ai-coding'] },
];

const MIN_ANSWERS = 2; // fewer answers than this is not enough evidence
const sum = (ids, mastery) => ids.reduce((a, id) => ({ c: a.c + (mastery[id]?.c || 0), n: a.n + (mastery[id]?.n || 0) }), { c: 0, n: 0 });
export const levelOf = (pct, n) => (n < MIN_ANSWERS ? 'Not assessed' : pct >= 80 ? 'Strong' : pct >= 60 ? 'Developing' : 'Needs work');

export function skillMatrix(mastery) {
  return skills.map((s) => {
    const { c, n } = sum(s.topics, mastery);
    const pct = n ? Math.round((c / n) * 100) : 0;
    return { ...s, correct: c, answered: n, pct, level: levelOf(pct, n) };
  });
}

/** Topics answered at least twice with less than 60% correct, weakest first. */
export function weakTopics(mastery) {
  return Object.entries(mastery)
    .map(([id, m]) => ({ topic: topicById(id), pct: Math.round((m.c / m.n) * 100), ...m }))
    .filter((x) => x.topic && x.n >= MIN_ANSWERS && x.pct < 60)
    .sort((a, b) => a.pct - b.pct || b.n - a.n);
}

const careers = [
  { role: 'Data Analyst', needs: { sql: 3, excel: 3, stats: 2, 'data-prep': 3 }, about: 'Answers business questions with SQL, spreadsheets and dashboards.' },
  { role: 'BI Developer', needs: { excel: 3, sql: 3, 'data-prep': 2 }, about: 'Builds data models and interactive reports for decision makers.' },
  { role: 'Machine Learning Engineer', needs: { 'ai-basics': 3, coding: 3, stats: 2 }, about: 'Trains models and puts them into real products.' },
  { role: 'AI Application Developer', needs: { prompting: 3, coding: 3, 'ai-work': 2, responsible: 1 }, about: 'Builds assistants, RAG systems and agents on top of LLMs.' },
  { role: 'AI Automation Specialist', needs: { 'ai-work': 3, prompting: 3, responsible: 2 }, about: 'Redesigns everyday work using AI tools and workflows.' },
  { role: 'Responsible AI Analyst', needs: { responsible: 3, 'ai-basics': 2, stats: 1 }, about: 'Tests AI systems for fairness, privacy and safety.' },
];

/** Career fit = weighted average of the skills a role needs. Unassessed skills count as 0. */
export function careerMatches(mastery) {
  const m = Object.fromEntries(skillMatrix(mastery).map((s) => [s.id, s]));
  return careers.map((c) => {
    const w = Object.entries(c.needs);
    const total = w.reduce((a, [, v]) => a + v, 0);
    const fit = Math.round(w.reduce((a, [k, v]) => a + (m[k].answered >= MIN_ANSWERS ? m[k].pct : 0) * v, 0) / total);
    return { ...c, fit, gaps: w.map(([k]) => m[k]).filter((s) => s.level !== 'Strong') };
  }).sort((a, b) => b.fit - a.fit);
}
