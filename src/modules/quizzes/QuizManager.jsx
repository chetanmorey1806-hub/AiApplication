import { useState } from 'react';
import { Clock, Copy, Eye, EyeOff, HelpCircle, Pencil, Plus, Trash2, X } from 'lucide-react';
import { PageHead, Modal, StatusBadge, Kpi, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';

const blankQ = () => ({ q: '', options: ['', '', '', ''], answer: 0, explain: '' });
const blankQuiz = (course) => ({ title: '', course, type: 'Topic Test', duration: 10, passMark: 60, status: 'Draft', questions: [blankQ()] });

/**
 * Quiz CRUD shared by the trainer and admin panels.
 * store: { quizzes, add(coll, item), update(coll, id, patch), remove(coll, id) }; courseTitles: string[]
 */
export default function QuizManager({ store, courseTitles, subtitle = 'Build topic tests and timed exams' }) {
  const { quizzes, add, update, remove } = store;
  const courses = courseTitles.map((title) => ({ title }));
  const [q, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const list = quizzes.filter((x) => (status === 'all' || x.status === status) && `${x.title} ${x.course}`.toLowerCase().includes(q.trim().toLowerCase()));
  const [form, setForm] = useState(null);
  const [preview, setPreview] = useState(null);
  const [toast, setToast] = useState('');
  const [err, setErr] = useState('');

  const setQ = (i, patch) => setForm({ ...form, questions: form.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });

  const save = (e) => {
    e.preventDefault();
    const questions = form.questions
      .map((q) => ({ ...q, options: q.options.filter((o) => o.trim()) }))
      .filter((q) => q.q.trim());
    if (!questions.length) { setErr('Add at least one question.'); return; }
    if (questions.some((q) => q.options.length < 2 || q.answer >= q.options.length)) { setErr('Each question needs 2+ options and a correct answer that is filled in.'); return; }
    const data = { ...form, questions, duration: Number(form.duration), passMark: Number(form.passMark) };
    if (form.id) { update('quizzes', form.id, data); setToast('Quiz updated'); }
    else { add('quizzes', { ...data, attempts: 0, avgScore: 0 }); setToast('Quiz created'); }
    setForm(null); setErr('');
  };

  const published = quizzes.filter((q) => q.status === 'Published');
  const attempts = quizzes.reduce((s, q) => s + (q.attempts || 0), 0);
  const avg = published.length ? Math.round(published.reduce((s, q) => s + (q.avgScore || 0), 0) / published.length) : 0;

  return (
    <>
      <PageHead title="Quiz Management" subtitle={subtitle}>
        <button className="btn primary" onClick={() => setForm(blankQuiz(courses[0]?.title ?? ''))}><Plus size={16} /> New quiz</button>
      </PageHead>

      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <Kpi dark title="Quizzes" value={quizzes.length} />
        <Kpi title="Published" value={published.length} />
        <Kpi title="Total attempts" value={attempts} />
        <Kpi title="Avg. score" value={`${avg}%`} />
      </div>

      <div className="toolbar">
        <input className="input" style={{ width: 260 }} placeholder="Search quizzes…" value={q} onChange={(e) => setSearch(e.target.value)} aria-label="Search quizzes" />
        <select className="input sel-sm" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="all">All statuses</option><option>Published</option><option>Draft</option></select>
      </div>
      {list.length === 0 && <div className="card"><EmptyState title="No quizzes found" text="Create a quiz or change the filters." /></div>}
      <div className="grid g-3">
        {list.map((q) => (
          <div key={q.id} className="card stack" style={{ gap: 12 }}>
            <div className="row between" style={{ alignItems: 'flex-start' }}>
              <div><h3 style={{ fontSize: 16 }}>{q.title}</h3><div className="muted small">{q.course}</div></div>
              <StatusBadge status={q.status} />
            </div>
            <div className="row wrap muted small" style={{ gap: 14 }}>
              <span className="badge blue">{q.type}</span>
              <span className="row" style={{ gap: 4 }}><HelpCircle size={14} /> {q.questions.length} Qs</span>
              <span className="row" style={{ gap: 4 }}><Clock size={14} /> {q.duration} min</span>
            </div>
            <div className="row between small"><span className="muted">{q.attempts || 0} attempts</span><span>Avg <b>{q.avgScore || 0}%</b></span></div>
            <div className="row wrap">
              <button className="btn sm" onClick={() => setPreview(q)}>Preview</button>
              <button className="btn sm" onClick={() => setForm({ passMark: 60, ...q, questions: q.questions.map((x) => ({ explain: '', ...x, options: [...x.options, '', '', '', ''].slice(0, Math.max(4, x.options.length)) })) })}><Pencil size={14} /></button>
              <button className="btn sm" title="Duplicate" onClick={() => { add('quizzes', { ...q, id: undefined, title: `${q.title} (copy)`, status: 'Draft', attempts: 0, avgScore: 0 }); setToast('Quiz duplicated'); }}><Copy size={14} /></button>
              <button className="btn sm" onClick={() => update('quizzes', q.id, { status: q.status === 'Published' ? 'Draft' : 'Published' })}>
                {q.status === 'Published' ? <><EyeOff size={14} /> Unpublish</> : <><Eye size={14} /> Publish</>}
              </button>
              <button className="btn sm danger" onClick={() => { if (confirm(`Delete ${q.title}?`)) remove('quizzes', q.id); }}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      {form && (
        <Modal title={form.id ? 'Edit quiz' : 'New quiz'} onClose={() => { setForm(null); setErr(''); }}>
          <form className="list" onSubmit={save}>
            <label className="field">Title<input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <div className="form-grid">
              <label className="field">Course
                <select className="input" value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                  {[...new Set([form.course, ...courses.map((c) => c.title)])].filter(Boolean).map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="field">Type
                <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option>Topic Test</option><option>Timed Exam</option><option>Practice</option></select>
              </label>
              <label className="field">Duration (min)<input className="input" type="number" min="1" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></label>
              <label className="field">Pass mark (%)<input className="input" type="number" min="0" max="100" value={form.passMark} onChange={(e) => setForm({ ...form, passMark: e.target.value })} /></label>
            </div>

            {form.questions.map((q, i) => (
              <div key={i} className="list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                <div className="row between"><b className="small">Question {i + 1}</b>
                  {form.questions.length > 1 && <button type="button" className="btn sm" onClick={() => setForm({ ...form, questions: form.questions.filter((_, j) => j !== i) })}><X size={14} /></button>}
                </div>
                <textarea className="input" rows={2} placeholder="Question text" value={q.q} onChange={(e) => setQ(i, { q: e.target.value })} />
                {q.options.map((o, oi) => (
                  <label key={oi} className="row small">
                    <input type="radio" name={`ans-${i}`} checked={q.answer === oi} onChange={() => setQ(i, { answer: oi })} />
                    <input className="input" placeholder={`Option ${oi + 1}`} value={o} onChange={(e) => setQ(i, { options: q.options.map((x, k) => (k === oi ? e.target.value : x)) })} />
                  </label>
                ))}
                <input className="input" placeholder="Explanation shown after answering (optional)" value={q.explain} onChange={(e) => setQ(i, { explain: e.target.value })} />
              </div>
            ))}
            <button type="button" className="btn sm" style={{ width: 'fit-content' }} onClick={() => setForm({ ...form, questions: [...form.questions, blankQ()] })}><Plus size={14} /> Add question</button>
            <p className="muted small">Pick the radio button next to the correct option. Empty options are dropped.</p>
            {err && <p className="small" style={{ color: 'var(--danger)' }}>{err}</p>}
            <label className="field">Status
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Draft</option><option>Published</option></select>
            </label>
            <button className="btn primary">{form.id ? 'Save quiz' : 'Create quiz'}</button>
          </form>
        </Modal>
      )}

      {preview && (
        <Modal title={`Preview – ${preview.title}`} onClose={() => setPreview(null)}>
          <div className="stack">
            {preview.questions.map((q, i) => (
              <div key={i}>
                <b className="small">{i + 1}. {q.q}</b>
                <div className="list" style={{ marginTop: 8, gap: 6 }}>
                  {q.options.map((o, oi) => <div key={oi} className={`option${oi === q.answer ? ' correct' : ''}`} style={{ padding: '8px 12px', fontSize: 13 }}>{o}</div>)}
                </div>
                {q.explain && <p className="muted small" style={{ marginTop: 6 }}>💡 {q.explain}</p>}
              </div>
            ))}
          </div>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
