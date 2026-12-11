import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, GripVertical, Pencil, PlayCircle, Plus, Trash2, X } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';

export function CoursePicker({ value, onChange }) {
  const { courses } = useTrainer();
  return (
    <select className="input" style={{ width: 260 }} value={value ?? ''} onChange={(e) => onChange(Number(e.target.value))}>
      {courses.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.title}</option>)}
    </select>
  );
}

export default function Modules() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { courses, update, course } = useTrainer();
  const [courseId, setCourseId] = useState(state?.courseId ?? courses[0]?.id);
  const [newTitle, setNewTitle] = useState('');
  const [editing, setEditing] = useState(null); // { id, title }
  const [toast, setToast] = useState('');

  const c = course(courseId);
  if (!c) return <div className="card empty">No courses yet. Create one first.</div>;

  const setModules = (fn) => update('courses', c.id, (cur) => ({ modules: fn(cur.modules) }));

  const addModule = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setModules((ms) => [...ms, { id: ms.reduce((m, x) => Math.max(m, x.id), 0) + 1, title: newTitle.trim(), lessons: [] }]);
    setNewTitle('');
    setToast('Module added');
  };
  const move = (i, dir) => setModules((ms) => {
    const next = [...ms]; const j = i + dir;
    if (j < 0 || j >= next.length) return ms;
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });
  const saveEdit = () => {
    setModules((ms) => ms.map((m) => (m.id === editing.id ? { ...m, title: editing.title.trim() || m.title } : m)));
    setEditing(null);
  };
  const del = (m) => {
    if (!confirm(`Delete module “${m.title}” and its ${m.lessons.length} lessons?`)) return;
    setModules((ms) => ms.filter((x) => x.id !== m.id));
    setToast('Module deleted');
  };

  return (
    <>
      <PageHead title="Modules" subtitle="Organise each course into ordered modules">
        <CoursePicker value={c.id} onChange={setCourseId} />
      </PageHead>

      <div className="grid g-main">
        <div className="card">
          <div className="card-head">
            <h3>{c.icon} {c.title}</h3>
            <span className="muted small">{c.modules.length} modules</span>
          </div>
          {c.modules.map((m, i) => (
            <div key={m.id} className="drag-row">
              <GripVertical size={16} className="muted" />
              <span className="icon-tile" style={{ width: 32, height: 32, fontSize: 13, background: '#ecebfd', color: 'var(--primary)', fontWeight: 600 }}>{i + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                {editing?.id === m.id ? (
                  <input className="input" autoFocus value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditing(null); }} />
                ) : (
                  <>
                    <b className="small">{m.title}</b>
                    <div className="muted small">{m.lessons.length} lessons</div>
                  </>
                )}
              </div>
              {editing?.id === m.id ? (
                <>
                  <button className="btn sm success" onClick={saveEdit}><Check size={14} /></button>
                  <button className="btn sm" onClick={() => setEditing(null)}><X size={14} /></button>
                </>
              ) : (
                <>
                  <button className="btn sm" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={14} /></button>
                  <button className="btn sm" title="Move down" disabled={i === c.modules.length - 1} onClick={() => move(i, 1)}><ArrowDown size={14} /></button>
                  <button className="btn sm" title="Rename" onClick={() => setEditing({ id: m.id, title: m.title })}><Pencil size={14} /></button>
                  <button className="btn sm" title="Lessons" onClick={() => navigate('/trainer/lessons', { state: { courseId: c.id, moduleId: m.id } })}><PlayCircle size={14} /></button>
                  <button className="btn sm danger" title="Delete" onClick={() => del(m)}><Trash2 size={14} /></button>
                </>
              )}
            </div>
          ))}
          {!c.modules.length && <div className="empty">No modules yet. Add the first one →</div>}
        </div>

        <form className="card stack" style={{ alignSelf: 'start' }} onSubmit={addModule}>
          <h3>Add module</h3>
          <label className="field">Module title<input className="input" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Lookup functions" /></label>
          <button className="btn primary"><Plus size={16} /> Add module</button>
          <p className="muted small">Use the arrows to reorder. Students see modules in this order.</p>
        </form>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
