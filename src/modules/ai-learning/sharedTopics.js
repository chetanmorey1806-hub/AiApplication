// Turns an approved trainer module into the same shape as the built-in topics.
export const toTopic = (m) => ({
  id: m.id, title: m.title, icon: m.icon || '📘', level: m.level, minutes: Number(m.minutes), summary: m.summary, author: m.author, custom: true,
  objectives: m.sections.map((s) => `Understand: ${s.heading}`),
  theory: m.sections, examples: [], keyTerms: m.terms ?? [],
  practice: (m.questions ?? []).map((q) => ({ ...q, topicId: m.id })),
});
