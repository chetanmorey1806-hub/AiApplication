// Editors and checks for shared content. Each editor gets { value, set }.
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { allTopics, topicById } from '../assessment/skills.js';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const iso = (n = 0) => { const d = new Date(Date.now() + n * 864e5); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const Text = ({ label, k, value, set, area, rows = 3, ...rest }) => (
  <label className="field">{label}{area
    ? <textarea className="input" rows={rows} maxLength={4000} value={value[k] ?? ''} onChange={(e) => set({ [k]: e.target.value })} {...rest} />
    : <input className="input" maxLength={120} value={value[k] ?? ''} onChange={(e) => set({ [k]: e.target.value })} {...rest} />}</label>
);
const Level = ({ value, set }) => <label className="field">Level<select className="input" value={value.level} onChange={(e) => set({ level: e.target.value })}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>;
export const TopicOptions = () => ['AI', 'Data Analytics'].map((g) => <optgroup key={g} label={g}>{allTopics.filter((t) => t.track === g).map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>);

/** Multiple-choice questions editor, also used by the question generator. */
export function QuestionsEditor({ questions, onChange }) {
  const up = (i, patch) => onChange(questions.map((q, j) => (j === i ? { ...q, ...patch } : q)));
  return (
    <div className="list">
      {questions.map((q, i) => (
        <fieldset key={i} className="list-item block m-0">
          <div className="row between mb-2"><b className="small">Question {i + 1}</b><button type="button" className="btn sm danger" aria-label={`Remove question ${i + 1}`} onClick={() => onChange(questions.filter((_, j) => j !== i))}><Trash2 size={14} /></button></div>
          <textarea className="input" rows={2} aria-label={`Question ${i + 1}`} value={q.q} onChange={(e) => up(i, { q: e.target.value })} />
          <div className="mt-2 grid gap-2 sm:grid-cols-2">{q.options.map((o, k) => (
            <label key={k} className="row small" style={{ gap: 6 }}><input type="radio" aria-label={`Option ${k + 1} is correct`} name={`correct-${i}`} checked={q.answer === k} onChange={() => up(i, { answer: k })} /><input className="input" aria-label={`Option ${k + 1}`} placeholder={`Option ${k + 1}`} value={o} onChange={(e) => up(i, { options: q.options.map((x, n) => (n === k ? e.target.value : x)) })} /></label>))}</div>
          <input className="input mt-2" aria-label="Explanation" placeholder="Explanation shown after answering" value={q.explain} onChange={(e) => up(i, { explain: e.target.value })} />
        </fieldset>))}
      <button type="button" className="btn sm w-fit" onClick={() => onChange([...questions, { q: '', options: ['', '', '', ''], answer: 0, explain: '' }])}><Plus size={14} /> Add question</button>
    </div>
  );
}
export const questionsError = (list) => (list.some((q) => !q.q.trim() || q.options.some((o) => !o.trim()) || new Set(q.options.map((o) => o.trim())).size !== q.options.length) ? 'Every question needs a text and different, filled options.' : '');

function ModuleEditor({ value, set }) {
  const rows = (k, list, blank, render, add) => <div className="list">{list.map((x, i) => <div key={i} className="list-item block">{render(x, (v) => set({ [k]: list.map((y, j) => (j === i ? v : y)) }))}<button type="button" className="link-btn mt-2 text-[13px]" onClick={() => set({ [k]: list.filter((_, j) => j !== i) })}>Remove</button></div>)}<button type="button" className="btn sm w-fit" onClick={() => set({ [k]: [...list, blank] })}><Plus size={14} /> {add}</button></div>;
  return (
    <>
      <div className="form-grid"><Text label="Title" k="title" value={value} set={set} /><Text label="Icon (emoji)" k="icon" maxLength={4} value={value} set={set} /><Level value={value} set={set} /><Text label="Minutes" k="minutes" type="number" min="5" max="300" value={value} set={set} /></div>
      <Text label="Summary" k="summary" area rows={2} value={value} set={set} />
      <b className="small">Theory sections</b>
      {rows('sections', value.sections, { heading: '', body: '' }, (s, up) => <><input className="input mb-2" aria-label="Section heading" placeholder="Heading" value={s.heading} onChange={(e) => up({ ...s, heading: e.target.value })} /><textarea className="input" rows={4} aria-label="Section text" placeholder="Explain the idea in simple words" value={s.body} onChange={(e) => up({ ...s, body: e.target.value })} /></>, 'Add section')}
      <b className="small">Key terms</b>
      {rows('terms', value.terms, ['', ''], (t, up) => <div className="grid gap-2 sm:grid-cols-2"><input className="input" aria-label="Term" placeholder="Term" value={t[0]} onChange={(e) => up([e.target.value, t[1]])} /><input className="input" aria-label="Meaning" placeholder="Meaning" value={t[1]} onChange={(e) => up([t[0], e.target.value])} /></div>, 'Add term')}
      <b className="small">Quiz questions</b>
      <QuestionsEditor questions={value.questions} onChange={(questions) => set({ questions })} />
    </>
  );
}

function RoadmapEditor({ value, set }) {
  const { steps } = value;
  const move = (i, d) => { const s = [...steps]; [s[i], s[i + d]] = [s[i + d], s[i]]; set({ steps: s }); };
  const rest = allTopics.filter((t) => !steps.includes(t.id));
  return (
    <>
      <div className="form-grid"><Text label="Title" k="title" value={value} set={set} /><Level value={value} set={set} /></div>
      <Text label="Goal" k="goal" value={value} set={set} />
      <b className="small">Steps in order</b>
      <div className="list">{steps.map((id, i) => <div key={id} className="list-item small between"><span>{i + 1}. {topicById(id)?.title ?? id}</span><span className="row" style={{ gap: 4 }}><button type="button" className="btn sm" disabled={!i} aria-label="Move up" onClick={() => move(i, -1)}><ArrowUp size={13} /></button><button type="button" className="btn sm" disabled={i === steps.length - 1} aria-label="Move down" onClick={() => move(i, 1)}><ArrowDown size={13} /></button><button type="button" className="btn sm danger" aria-label="Remove step" onClick={() => set({ steps: steps.filter((x) => x !== id) })}><Trash2 size={13} /></button></span></div>)}</div>
      <label className="field">Add a topic<select className="input" value="" onChange={(e) => e.target.value && set({ steps: [...steps, e.target.value] })}><option value="">Choose a topic…</option>{rest.map((t) => <option key={t.id} value={t.id}>{t.title} · {t.track}</option>)}</select></label>
    </>
  );
}

function ChallengeEditor({ value, set }) {
  return (
    <><Text label="Title" k="title" value={value} set={set} /><Text label="What should students do?" k="brief" area rows={5} value={value} set={set} />
      <div className="form-grid"><label className="field">Topic<select className="input" value={value.topicId} onChange={(e) => set({ topicId: e.target.value })}><TopicOptions /></select></label><Text label="Points" k="points" type="number" min="10" max="500" value={value} set={set} /><Text label="Start" k="start" type="date" value={value} set={set} /><Text label="End" k="end" type="date" value={value} set={set} /></div></>
  );
}

const need = (v, n = 3) => String(v ?? '').trim().length >= n;
export const kinds = {
  modules: {
    one: 'AI module', Editor: ModuleEditor, width: 860,
    blank: () => ({ title: '', icon: '📘', level: 'Beginner', minutes: 20, summary: '', sections: [{ heading: '', body: '' }], terms: [], questions: [] }),
    check: (v) => (!need(v.title) ? 'Enter a title.' : !need(v.summary, 10) ? 'Write a short summary.' : !(v.minutes >= 5 && v.minutes <= 300) ? 'Minutes must be between 5 and 300.' : !v.sections.length || v.sections.some((s) => !need(s.heading) || !need(s.body, 20)) ? 'Add at least one section. Each needs a heading and 20 or more characters of text.' : v.terms.some(([a, b]) => !a.trim() || !b.trim()) ? 'Fill in or remove empty key terms.' : questionsError(v.questions)),
    info: (v) => `${v.level} · ${v.minutes} min · ${v.sections.length} section${v.sections.length === 1 ? '' : 's'} · ${v.questions.length} question${v.questions.length === 1 ? '' : 's'}`, text: (v) => v.summary,
    Preview: ({ v }) => <><p className="muted">{v.summary}</p>{v.sections.map((s) => <section key={s.heading}><h4 className="mb-1">{s.heading}</h4><p className="small whitespace-pre-line" style={{ lineHeight: 1.65 }}>{s.body}</p></section>)}{v.terms.length > 0 && <div className="small">{v.terms.map(([a, b]) => <div key={a}><b>{a}:</b> {b}</div>)}</div>}<QuestionsPreview questions={v.questions} /></>,
  },
  roadmaps: {
    one: 'roadmap', Editor: RoadmapEditor, blank: () => ({ title: '', level: 'Beginner', goal: '', steps: [] }),
    check: (v) => (!need(v.title) ? 'Enter a title.' : !need(v.goal, 5) ? 'Describe the goal.' : v.steps.length < 2 ? 'Add at least two steps.' : ''),
    info: (v) => `${v.level} · ${v.steps.length} steps`, text: (v) => v.goal,
    Preview: ({ v }) => <><p>{v.goal}</p><ol className="small m-0 space-y-1 pl-5">{v.steps.map((id) => <li key={id}>{topicById(id)?.title ?? id}</li>)}</ol></>,
  },
  challenges: {
    one: 'challenge', Editor: ChallengeEditor, blank: () => ({ title: '', brief: '', topicId: 'prompt-engineering', points: 50, start: iso(), end: iso(7) }),
    check: (v) => (!need(v.title) ? 'Enter a title.' : !need(v.brief, 20) ? 'Explain the task in at least 20 characters.' : !(v.points >= 10 && v.points <= 500) ? 'Points must be between 10 and 500.' : !v.start || !v.end || v.end < v.start ? 'The end date must be on or after the start date.' : ''),
    info: (v) => `${topicById(v.topicId)?.title ?? ''} · ${v.points} points · ${v.start} to ${v.end}`, text: (v) => v.brief,
    Preview: ({ v }) => <p className="whitespace-pre-line" style={{ lineHeight: 1.65 }}>{v.brief}</p>,
  },
  quizzes: {
    one: 'quiz', blank: null, info: (v) => `${v.questions.length} questions · ${v.duration} min`, text: (v) => v.course,
    Preview: ({ v }) => <QuestionsPreview questions={v.questions} />,
  },
};
export function QuestionsPreview({ questions }) {
  return questions.map((q, i) => <div key={i} className="small"><b>{i + 1}. {q.q}</b><ul className="m-0 mt-1 pl-5">{q.options.map((o, k) => <li key={k}>{o}{k === q.answer && <b> ✓ correct</b>}</li>)}</ul>{q.explain && <p className="muted">{q.explain}</p>}</div>);
}
