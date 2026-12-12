// XP, levels and badges are calculated from what the student has done, so they can't drift out of sync.
const c = (st, k) => st.counters?.[k] || 0;

export const xpRules = [
  ['Topics completed', 50, (s) => s.topicsDone.length],
  ['Lessons completed', 10, (s) => s.completed.length],
  ['Correct quiz answers', 5, (s) => Object.values(s.mastery).reduce((a, m) => a + m.c, 0)],
  ['Quizzes and tests taken', 20, (s) => s.quizAttempts.length],
  ['Labs passed', 15, (s) => s.labHistory.filter((h) => h.pass).length],
  ['Projects submitted', 100, (s) => s.projects.filter((p) => p.github).length],
  ['Daily challenges solved', 25, (s) => c(s, 'daily')],
  ['Analytics challenges solved', 30, (s) => c(s, 'dataChallenge')],
  ['Prompts saved', 10, (s) => c(s, 'prompt')],
  ['Prompt assignments passed', 40, (s) => c(s, 'promptTask')],
  ['Flashcards reviewed', 1, (s) => c(s, 'card')],
  ['Interview answers', 10, (s) => c(s, 'interview')],
];

export function xpOf(st) {
  const parts = xpRules.map(([label, each, count]) => ({ label, each, count: count(st), xp: each * count(st) }));
  const xp = parts.reduce((a, p) => a + p.xp, 0);
  // Level n starts at 100 * n * (n - 1) XP: 0, 200, 600, 1200, 2000 …
  const level = Math.floor((1 + Math.sqrt(1 + xp / 25)) / 2);
  const from = 100 * level * (level - 1); const to = 100 * level * (level + 1);
  return { xp, level, from, to, pct: Math.round(((xp - from) / (to - from)) * 100), parts };
}

const b = (id, icon, name, text, value, goal) => ({ id, icon, name, text, value, goal });
export const badges = [
  b('first-topic', '🌱', 'First Step', 'Complete your first topic', (s) => s.topicsDone.length, 1),
  b('ten-topics', '📚', 'Deep Reader', 'Complete 10 topics', (s) => s.topicsDone.length, 10),
  b('week', '🔥', 'Week Warrior', 'Learn 7 days in a row', (s) => s.streak, 7),
  b('month', '🏔️', 'Unstoppable', 'Learn 30 days in a row', (s) => s.streak, 30),
  b('assessed', '🧭', 'Know Yourself', 'Finish the skill assessment', (s) => c(s, 'assessment'), 1),
  b('quiz5', '🎯', 'Quiz Regular', 'Take 5 quizzes', (s) => s.quizAttempts.length, 5),
  b('perfect', '💯', 'Perfect Score', 'Get 100% in a quiz', (s) => s.quizAttempts.filter((a) => a.score === a.total).length, 1),
  b('daily5', '📅', 'Daily Habit', 'Solve 5 daily challenges', (s) => c(s, 'daily'), 5),
  b('prompt5', '✨', 'Prompt Crafter', 'Save 5 prompts', (s) => c(s, 'prompt'), 5),
  b('promptTask3', '🪄', 'Prompt Engineer', 'Pass 3 prompt assignments', (s) => c(s, 'promptTask'), 3),
  b('data3', '🔎', 'Data Detective', 'Solve 3 analytics challenges', (s) => c(s, 'dataChallenge'), 3),
  b('clean', '🧹', 'Clean Data', 'Apply 5 cleaning steps', (s) => c(s, 'clean'), 5),
  b('coder', '💻', 'Code Runner', 'Pass 5 coding labs', (s) => s.labHistory.filter((h) => h.pass).length, 5),
  b('cards', '🃏', 'Memory Master', 'Review 50 flashcards', (s) => c(s, 'card'), 50),
  b('builder', '🏗️', 'Builder', 'Submit 3 projects', (s) => s.projects.filter((p) => p.github).length, 3),
  b('interview', '🎤', 'Interview Ready', 'Answer 10 interview questions', (s) => c(s, 'interview'), 10),
];
export const badgeState = (st) => badges.map((x) => { const v = x.value(st); return { ...x, have: Math.min(v, x.goal), earned: v >= x.goal }; });
