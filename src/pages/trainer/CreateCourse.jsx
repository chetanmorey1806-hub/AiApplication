import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';

const ICONS = ['📊', '🐍', '🗄️', '📗', '🧠', '🤖', '📈', '✨'];
const GRADIENTS = [
  'linear-gradient(135deg,#1e3a8a,#5b7cfa)', 'linear-gradient(135deg,#4c1d95,#7c5cff)', 'linear-gradient(135deg,#064e3b,#34d399)',
  'linear-gradient(135deg,#78350f,#fbbf24)', 'linear-gradient(135deg,#7f1d1d,#f87171)', 'linear-gradient(135deg,#164e63,#22d3ee)',
];
const emptyModule = () => ({ title: '', lessons: [{ title: '', type: 'video' }] });

export default function CreateCourse() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { add, update, course } = useTrainer();
  const editing = id ? course(id) : null;
  const [form, setForm] = useState(() => (editing
    ? { title: editing.title, topics: editing.topics ?? '', category: editing.category, level: editing.level, price: editing.price ?? 0, duration: editing.duration ?? '6 weeks', icon: editing.icon ?? ICONS[0], gradient: editing.gradient ?? GRADIENTS[0] }
    : { title: '', topics: '', category: 'Data Analytics', level: 'Beginner', price: 0, duration: '6 weeks', icon: ICONS[0], gradient: GRADIENTS[0] }));
  const [modules, setModules] = useState(() => (editing?.modules.length ? editing.modules.map((m) => ({ ...m, lessons: m.lessons.map((l) => ({ ...l })) })) : [emptyModule()]));
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const setField = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const updModule = (i, patch) => setModules(modules.map((m, j) => (j === i ? { ...m, ...patch } : m)));
  const updLesson = (i, li, patch) => updModule(i, { lessons: modules[i].lessons.map((l, k) => (k === li ? { ...l, ...patch } : l)) });

  const save = (status) => {
    if (form.title.trim().length < 3) { setError('Course title must be at least 3 characters.'); return; }
    if (Number.isNaN(Number(form.price)) || Number(form.price) < 0) { setError('Price must be 0 or more.'); return; }
    if (!modules.some((m) => m.title.trim())) { setError('Add at least one module with a title.'); return; }
    const used = new Set(modules.map((m) => m.id).filter(Boolean));
    let nextModId = Math.max(0, ...used) + 1;
    const mods = modules.filter((m) => m.title.trim()).map((m) => {
      const modId = m.id ?? nextModId++;
      return {
        ...m,
        id: modId,
        title: m.title.trim(),
        lessons: m.lessons.filter((l) => l.title.trim()).map((l, k) => ({
          duration: l.type === 'video' ? '10:00' : l.type === 'pdf' ? '5 pages' : '15 min', url: '', published: true,
          ...l, id: l.id ?? `${modId}.${Date.now().toString(36)}${k}`, title: l.title.trim(),
        })),
      };
    });
    const data = { ...form, title: form.title.trim(), price: Number(form.price) || 0, status, modules: mods };
    if (editing) update('courses', editing.id, data);
    else add('courses', { ...data, students: 0, rating: '—', completion: 0 });
    setToast(editing ? 'Course updated' : status === 'Published' ? 'Course published' : 'Draft saved');
    setTimeout(() => navigate('/trainer/my-courses'), 700);
  };

  return (
    <>
      <PageHead title={editing ? `Edit Course` : 'Create Course'} subtitle={editing ? `Editing “${editing.title}” – changes are saved to this browser` : 'Add course details and an outline. You can refine modules and lessons later.'}>
        <button className="btn" onClick={() => save('Draft')}>Save draft</button>
        <button className="btn primary" onClick={() => save('Published')}>Publish</button>
      </PageHead>
      {error && <div className="card small" style={{ borderColor: 'var(--danger)', color: 'var(--danger)', marginBottom: 16, padding: 12 }}>{error}</div>}

      <div className="grid g-main">
        <div className="stack">
          <div className="card">
            <div className="card-head"><h3>Course details</h3></div>
            <div className="form-grid">
              <label className="field" style={{ gridColumn: '1/-1' }}>Title
                <input className="input" value={form.title} onChange={(e) => { setError(''); setField('title')(e); }} placeholder="e.g. Power BI for Beginners" />
              </label>
              <label className="field" style={{ gridColumn: '1/-1' }}>Short description / topics
                <textarea className="input" rows={2} value={form.topics} onChange={setField('topics')} placeholder="Power Query, DAX, Reports, Dashboards" />
              </label>
              <label className="field">Category
                <select className="input" value={form.category} onChange={setField('category')}><option>Data Analytics</option><option>Artificial Intelligence</option></select>
              </label>
              <label className="field">Level
                <select className="input" value={form.level} onChange={setField('level')}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
              </label>
              <label className="field">Duration<input className="input" value={form.duration} onChange={setField('duration')} /></label>
              <label className="field">Price (₹, 0 = included in plan)<input className="input" type="number" min="0" value={form.price} onChange={setField('price')} /></label>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Outline</h3><button className="btn sm" onClick={() => setModules([...modules, emptyModule()])}><Plus size={14} /> Module</button></div>
            <div className="list">
              {modules.map((m, i) => (
                <div key={i} className="list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                  <div className="row">
                    <b className="small" style={{ width: 80, flexShrink: 0 }}>Module {i + 1}</b>
                    <input className="input" placeholder="Module title" value={m.title} onChange={(e) => updModule(i, { title: e.target.value })} />
                    <button className="btn sm danger" disabled={modules.length === 1} onClick={() => setModules(modules.filter((_, j) => j !== i))}><Trash2 size={14} /></button>
                  </div>
                  {m.lessons.map((l, li) => (
                    <div key={li} className="row" style={{ paddingLeft: 90 }}>
                      <input className="input" placeholder={`Lesson ${li + 1} title`} value={l.title} onChange={(e) => updLesson(i, li, { title: e.target.value })} />
                      <select className="input" style={{ width: 130 }} value={l.type} onChange={(e) => updLesson(i, li, { type: e.target.value })}>
                        <option value="video">Video</option><option value="pdf">PDF</option><option value="practice">Practice</option>
                      </select>
                    </div>
                  ))}
                  <button className="btn sm" style={{ marginLeft: 90, width: 'fit-content' }} onClick={() => updModule(i, { lessons: [...m.lessons, { title: '', type: 'video' }] })}><Plus size={14} /> Lesson</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card stack" style={{ alignSelf: 'start' }}>
          <h3>Appearance</h3>
          <div>
            <div className="muted small" style={{ marginBottom: 8 }}>Icon</div>
            <div className="row wrap">{ICONS.map((ic) => (
              <button key={ic} className="btn sm" style={{ borderColor: form.icon === ic ? 'var(--primary)' : undefined, fontSize: 18 }} onClick={() => setForm({ ...form, icon: ic })}>{ic}</button>
            ))}</div>
          </div>
          <div>
            <div className="muted small" style={{ marginBottom: 8 }}>Colour</div>
            <div className="row wrap">{GRADIENTS.map((g) => (
              <button key={g} aria-label="colour" onClick={() => setForm({ ...form, gradient: g })}
                style={{ width: 32, height: 32, borderRadius: 10, background: g, cursor: 'pointer', border: form.gradient === g ? '3px solid var(--text)' : '3px solid transparent' }} />
            ))}</div>
          </div>
          <div>
            <div className="muted small" style={{ marginBottom: 8 }}>Preview</div>
            <div className="mini-course">
              <div className="row">
                <span className="icon-tile" style={{ background: form.gradient }}>{form.icon}</span>
                <div><div className="muted" style={{ fontSize: 11 }}>{form.duration}</div><b className="small">{form.title || 'Untitled course'}</b></div>
              </div>
              <div className="muted small">{form.category} · {form.level} · {form.price > 0 ? `₹${form.price}` : 'Included'}</div>
            </div>
          </div>
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
