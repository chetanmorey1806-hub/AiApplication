// Prompt building, scoring and improvement suggestions. All rule-based: no AI model is called.

export const parts = [
  { key: 'role', label: 'Role', hint: 'Who should the AI act as?', placeholder: 'an expert data analyst who teaches beginners', tips: ['an expert data analyst', 'a patient SQL teacher', 'a technical interviewer', 'a friendly career coach'] },
  { key: 'context', label: 'Context', hint: 'Background the AI cannot know', placeholder: 'I know basic Excel and I have an exam on Friday.', area: true },
  { key: 'task', label: 'Task', hint: 'One clear action', placeholder: 'Explain SQL joins.', area: true, required: true },
  { key: 'audience', label: 'Audience', hint: 'Who will read the answer?', placeholder: 'first-year commerce students', tips: ['complete beginners', 'college students', 'a busy manager', 'experienced developers'] },
  { key: 'format', label: 'Output format', hint: 'Shape of the answer', placeholder: 'numbered list, then one SQL example', area: true },
  { key: 'constraints', label: 'Constraints', hint: 'Limits and rules', placeholder: 'Maximum 200 words. No jargon. Say so if you are unsure.', area: true },
  { key: 'examples', label: 'Examples', hint: 'A sample of good output', placeholder: 'Input: 1250 → Output: ₹1,250', area: true },
];
export const emptyPrompt = Object.fromEntries(parts.map((p) => [p.key, '']));

const end = (s) => (/[.!?:]$/.test(s) ? s : `${s}.`);
export function buildPrompt(v) {
  const g = (k) => (v[k] || '').trim();
  const out = [];
  if (g('role')) out.push(end(`Act as ${g('role').replace(/^act as /i, '')}`));
  if (g('context')) out.push(`Context:\n${g('context')}`);
  if (g('task')) out.push(`Task:\n${end(g('task'))}`);
  if (g('audience')) out.push(end(`The audience is ${g('audience')}`));
  if (g('format')) out.push(`Output format:\n${end(g('format'))}`);
  if (g('constraints')) out.push(`Constraints:\n${g('constraints')}`);
  if (g('examples')) out.push(`Example:\n${g('examples')}`);
  return out.join('\n\n');
}

const verbs = /\b(explain|write|create|list|compare|summari[sz]e|translate|generate|analy[sz]e|classify|extract|fix|review|rewrite|design|calculate|describe|suggest|convert|find|give|plan|draft|identify|act|teach|build|propose|evaluate|check|answer)\b/i;
const checks = [
  { id: 'role', label: 'Role', weight: 12, test: (t) => /\b(act as|you are|as an? (expert|teacher|analyst|senior|experienced|professional|coach|interviewer)|imagine you)/i.test(t), fix: 'Start with a role, for example “Act as a patient SQL teacher.”', add: 'role' },
  { id: 'task', label: 'Clear task', weight: 22, test: (t) => verbs.test(t) && t.trim().split(/\s+/).length >= 4, fix: 'Say exactly what to do, using a verb such as explain, compare, write or extract.' },
  { id: 'context', label: 'Context', weight: 18, test: (t) => /\b(context|background|i am|i'm|i have|i know|we are|we have|my |our |because|dataset|table|schema|columns?)\b/i.test(t) && t.length > 60, fix: 'Add background: your level, your data, or why you need this.', add: 'context' },
  { id: 'audience', label: 'Audience', weight: 12, test: (t) => /\b(audience|beginners?|students?|managers?|developers?|children|customers?|readers?|clients?|non-technical|freshers?|for an? \w+)/i.test(t), fix: 'Name the reader, for example “for college students”.', add: 'audience' },
  { id: 'format', label: 'Output format', weight: 18, test: (t) => /\b(format|table|list|bullets?|json|csv|steps?|headings?|paragraphs?|columns?|markdown|numbered|outline|only the sql|return only)\b/i.test(t) || /^\s*\d\.\s/m.test(t), fix: 'Describe the shape: table, numbered steps, JSON or word count.', add: 'format' },
  { id: 'constraints', label: 'Constraints', weight: 12, test: (t) => /\b(maximum|max|at most|at least|under|less than|no more than|avoid|do not|don't|must|only|without|limit|constraints?|\d+ (words|sentences|lines|points|questions|examples))\b/i.test(t), fix: 'Set limits: length, things to avoid, or what to do when unsure.', add: 'constraints' },
  { id: 'examples', label: 'Example', weight: 6, test: (t) => /\b(example|for instance|sample|e\.g\.|input:|→|->)/i.test(t), fix: 'Show one short example of good output.', add: 'examples' },
];
const vague = /\b(something|stuff|things|good|nice|best|better|some|etc|anything|everything|properly|asap)\b/gi;

export function scorePrompt(text) {
  const t = text.trim();
  const results = checks.map((c) => ({ ...c, ok: !!t && c.test(t) }));
  const vagueWords = [...new Set((t.match(vague) || []).map((w) => w.toLowerCase()))];
  const blanks = /\[[a-z][^\]\n]{2,70}\]/i.test(t); // unfilled [placeholders]
  const score = t ? Math.max(0, results.reduce((a, r) => a + (r.ok ? r.weight : 0), 0) - Math.min(10, vagueWords.length * 3) - (blanks ? 15 : 0)) : 0;
  const tips = results.filter((r) => !r.ok).map((r) => r.fix);
  if (blanks) tips.unshift('Replace the text in [brackets] with your own details.');
  if (vagueWords.length) tips.push(`Replace vague words: ${vagueWords.join(', ')}.`);
  if (t.length > 2500) tips.push('This is long. Remove anything that does not change the answer.');
  return { score, results, tips, vagueWords, words: t ? t.split(/\s+/).length : 0, tokens: Math.ceil(t.length / 4), label: score >= 80 ? 'Strong' : score >= 50 ? 'Good start' : 'Needs detail' };
}

const defaults = {
  role: 'Act as an expert teacher who explains things clearly.',
  context: 'Context:\nI am learning this topic and know only the basics. [Add your level, data or goal here]',
  audience: 'The audience is beginners.',
  format: 'Output format:\nUse a short definition, then a numbered list, then one example.',
  constraints: 'Constraints:\nUse at most 200 words. Do not guess: say so if you are unsure.',
  examples: 'Example:\n[Paste one short example of the output you want]',
};

/** Adds the missing parts around the student's own words. Placeholders in [brackets] must be filled in by the student. */
export function improvePrompt(text) {
  const { results } = scorePrompt(text);
  const missing = new Set(results.filter((r) => !r.ok && r.add).map((r) => r.add));
  const core = text.trim();
  const hasTask = /task:/i.test(core);
  const blocks = [];
  if (missing.has('role')) blocks.push(defaults.role);
  if (missing.has('context')) blocks.push(defaults.context);
  blocks.push(hasTask || missing.size === 0 ? core : `Task:\n${end(core)}`);
  ['audience', 'format', 'constraints', 'examples'].forEach((k) => missing.has(k) && blocks.push(defaults[k]));
  return { text: blocks.join('\n\n'), added: [...missing] };
}

/** Next-token probabilities after temperature and top-p. candidates: [[token, logit]] */
export function sampleDistribution(candidates, temperature, topP) {
  const t = Math.max(temperature, 0.01);
  const max = Math.max(...candidates.map(([, l]) => l));
  const raw = candidates.map(([token, l]) => ({ token, w: Math.exp((l - max) / t) }));
  const sum = raw.reduce((a, r) => a + r.w, 0);
  const sorted = raw.map((r) => ({ token: r.token, p: r.w / sum })).sort((a, b) => b.p - a.p);
  let acc = 0;
  const kept = sorted.map((r) => { const keep = acc < topP - 1e-9; acc += r.p; return { ...r, keep }; });
  const keptSum = kept.reduce((a, r) => a + (r.keep ? r.p : 0), 0);
  return kept.map((r) => ({ ...r, final: r.keep ? r.p / keptSum : 0 }));
}
