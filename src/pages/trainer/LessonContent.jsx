import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Lightbulb, PencilRuler, Plus, Pencil, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { PageHead, Modal, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { validate, rules } from '../../utils/validation.js';

// Three content sections a trainer can add to any lesson.
const SECTIONS = {
  theory: {
    label: 'Theory', icon: BookOpen, add: 'Add theory', empty: 'Explain the concept in simple words, section by section.',
    fields: [
      { key: 'heading', label: 'Heading', placeholder: 'e.g. What is a pivot table?' },
      { key: 'body', label: 'Explanation', type: 'textarea', rows: 6, placeholder: 'Write the theory in clear, short paragraphs…' },
    ],
    rules: { heading: [rules.required('Heading'), rules.minLen(3, 'Heading')], body: [rules.required('Explanation'), rules.minLen(20, 'Explanation')] },
  },
  examples: {
    label: 'Examples', icon: Lightbulb, add: 'Add example', empty: 'Show a worked example – optionally with code or a formula.',
    fields: [
      { key: 'title', label: 'Example title', placeholder: 'e.g. Total sales by region' },
      { key: 'description', label: 'Description', type: 'textarea', rows: 3, placeholder: 'What does this example show?' },
      { key: 'code', label: 'Code / formula (optional)', type: 'textarea', rows: 5, mono: true, placeholder: '=SUMIFS(H:H, C:C, "West")' },
      { key: 'lang', label: 'Language', type: 'select', options: ['excel', 'sql', 'python', 'javascript', 'dax', 'text'] },
    ],
    rules: { title: [rules.required('Example title')], description: [rules.required('Description'), rules.minLen(10, 'Description')] },
  },
  tasks: {
    label: 'Practical tasks', icon: PencilRuler, add: 'Add practical task', empty: 'Give learners a hands-on task to practise the lesson.',
    fields: [
      { key: 'title', label: 'Task title', placeholder: 'e.g. Build a regional sales pivot' },
      { key: 'instructions', label: 'Instructions', type: 'textarea', rows: 4, placeholder: 'Step-by-step instructions…' },
      { key: 'difficulty', label: 'Difficulty', type: 'select', options: ['Easy', 'Medium', 'Hard'] },
      { key: 'minutes', label: 'Estimated minutes', type: 'number', placeholder: '20' },
      { key: 'expected', label: 'Expected result / answer key (optional)', type: 'textarea', rows: 2 },
    ],
    rules: { title: [rules.required('Task title')], instructions: [rules.required('Instructions'), rules.minLen(15, 'Instructions')], minutes: [rules.number(1, 600, 'Minutes')] },
  },
};
const blankFor = (kind) => Object.fromEntries(SECTIONS[kind].fields.map((f) => [f.key, f.type === 'select' ? f.options[0] : '']));

export default function LessonContent() {
  const { courseId, lessonId } = useParams();
  const { course, update } = useTrainer();
  const [tab, setTab] = useState('theory');
  const [form, setForm] = useState(null); // { kind, values, id? }
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState('');

  const c = course(courseId);
  const mod = c?.modules.find((m) => m.lessons.some((l) => String(l.id) === lessonId));
  const lesson = mod?.lessons.find((l) => String(l.id) === lessonId);
  if (!c || !lesson) {
    return <div className="card"><EmptyState title="Lesson not found" text="It may have been deleted." action={<Link className="btn sm" to="/trainer/lessons">Back to lessons</Link>} /></div>;
  }
  const content = { theory: [], examples: [], tasks: [], ...lesson.content };

  const saveContent = (next) => update('courses', c.id, (cur) => ({
    modules: cur.modules.map((m) => (m.id !== mod.id ? m : { ...m, lessons: m.lessons.map((l) => (String(l.id) === lessonId ? { ...l, content: next } : l)) })),
  }));

  const submit = (e) => {
    e.preventDefault();
    const def = SECTIONS[form.kind];
    const er = validate(form.values, def.rules);
    setErrors(er);
    if (Object.keys(er).length) return;
    const item = { ...form.values, ...(form.values.minutes !== undefined ? { minutes: Number(form.values.minutes) } : {}) };
    const list = content[form.kind];
    const next = form.id
      ? list.map((x) => (x.id === form.id ? { ...item, id: form.id } : x))
      : [...list, { ...item, id: Date.now() }];
    saveContent({ ...content, [form.kind]: next });
    setToast(form.id ? 'Changes saved' : `${def.label.replace(/s$/, '')} added`);
    setForm(null);
  };
  const remove = (kind, id) => {
    if (!confirm('Delete this item?')) return;
    saveContent({ ...content, [kind]: content[kind].filter((x) => x.id !== id) });
    setToast('Deleted');
  };
  const move = (kind, i, d) => {
    const list = [...content[kind]];
    [list[i], list[i + d]] = [list[i + d], list[i]];
    saveContent({ ...content, [kind]: list });
  };

  const def = SECTIONS[tab];
  const items = content[tab];

  return (
    <>
      <Link to="/trainer/lessons" state={{ courseId: c.id, moduleId: mod.id }} className="muted small row mb-3" style={{ gap: 6, width: 'fit-content' }}><ArrowLeft size={14} /> Lessons</Link>
      <PageHead title={lesson.title} subtitle={`${c.title} · ${mod.title} – add theory, worked examples and practical tasks`}>
        <button className="btn primary" onClick={() => { setErrors({}); setForm({ kind: tab, values: blankFor(tab) }); }}><Plus size={16} /> {def.add}</button>
      </PageHead>

      <div className="grid g-3 mb-4" style={{ marginBottom: 18 }}>
        {Object.entries(SECTIONS).map(([k, s]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className="card row text-left" style={{ cursor: 'pointer', borderColor: tab === k ? 'var(--primary)' : undefined }}>
            <span className="icon-tile" style={{ background: 'var(--card-2)', color: 'var(--primary)' }}><s.icon size={20} /></span>
            <div><b>{s.label}</b><div className="muted small">{content[k].length} item{content[k].length === 1 ? '' : 's'}</div></div>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card-head"><h3>{def.label}</h3><span className="muted small">Shown to students in this order</span></div>
        {items.length === 0 ? (
          <EmptyState icon={def.icon} title={`No ${def.label.toLowerCase()} yet`} text={def.empty}
            action={<button className="btn sm primary" onClick={() => { setErrors({}); setForm({ kind: tab, values: blankFor(tab) }); }}><Plus size={14} /> {def.add}</button>} />
        ) : (
          <div className="list">
            {items.map((it, i) => (
              <div key={it.id} className="list-item" style={{ display: 'block' }}>
                <div className="row between" style={{ alignItems: 'flex-start' }}>
                  <div className="min-w-0">
                    <b>{it.heading || it.title}</b>
                    {it.difficulty && <span className={`badge ml-2 ${{ Easy: 'green', Medium: 'yellow', Hard: 'red' }[it.difficulty]}`}>{it.difficulty}</span>}
                    {it.minutes ? <span className="muted small ml-2">{it.minutes} min</span> : null}
                  </div>
                  <div className="row shrink-0" style={{ gap: 6 }}>
                    <button className="btn sm" disabled={i === 0} onClick={() => move(tab, i, -1)} aria-label="Move up"><ArrowUp size={14} /></button>
                    <button className="btn sm" disabled={i === items.length - 1} onClick={() => move(tab, i, 1)} aria-label="Move down"><ArrowDown size={14} /></button>
                    <button className="btn sm" onClick={() => { setErrors({}); setForm({ kind: tab, id: it.id, values: { ...blankFor(tab), ...it } }); }} aria-label="Edit"><Pencil size={14} /></button>
                    <button className="btn sm danger" onClick={() => remove(tab, it.id)} aria-label="Delete"><Trash2 size={14} /></button>
                  </div>
                </div>
                <p className="muted small mt-2" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{it.body || it.description || it.instructions}</p>
                {it.code && <CodeBlock code={it.code} lang={it.lang} />}
                {it.expected && <p className="small mt-2"><b>Expected:</b> <span className="muted">{it.expected}</span></p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {form && (
        <Modal title={`${form.id ? 'Edit' : 'Add'} ${SECTIONS[form.kind].label.toLowerCase().replace(/s$/, '')}`} onClose={() => setForm(null)}>
          <form className="list" onSubmit={submit} noValidate>
            {SECTIONS[form.kind].fields.map((f) => (
              <label key={f.key} className="field">{f.label}
                {f.type === 'textarea' ? (
                  <textarea className="input" rows={f.rows} placeholder={f.placeholder} value={form.values[f.key] ?? ''} style={f.mono ? { fontFamily: 'ui-monospace, monospace' } : undefined}
                    onChange={(e) => setForm({ ...form, values: { ...form.values, [f.key]: e.target.value } })} />
                ) : f.type === 'select' ? (
                  <select className="input" value={form.values[f.key]} onChange={(e) => setForm({ ...form, values: { ...form.values, [f.key]: e.target.value } })}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
                ) : (
                  <input className="input" type={f.type || 'text'} placeholder={f.placeholder} value={form.values[f.key] ?? ''} onChange={(e) => setForm({ ...form, values: { ...form.values, [f.key]: e.target.value } })} />
                )}
                {errors[f.key] && <span className="field-error">{errors[f.key]}</span>}
              </label>
            ))}
            <button className="btn primary">{form.id ? 'Save changes' : 'Add'}</button>
          </form>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
