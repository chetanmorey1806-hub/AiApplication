import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, Check, PlayCircle, Plus, Trash2, X, Pencil } from 'lucide-react';
import { Toast } from '../../components/common/ui.jsx';
import { CardTitle, Filter, Search } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';
import { Layers } from 'lucide-react';

export function AdminCoursePicker({ value, onChange, categoryFilter }) {
  const { courses } = useAdmin();
  const list = courses.filter((c) => !categoryFilter || categoryFilter === 'all' || c.categoryId === Number(categoryFilter));
  return (
    <select className="input sel-sm" style={{ minWidth: 240 }} value={value ?? ''} onChange={(e) => onChange(Number(e.target.value))}>
      {list.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.title}</option>)}
    </select>
  );
}

export default function Modules() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { courses, categories, course, user, update } = useAdmin();
  const [cat, setCat] = useState('all');
  const [courseId, setCourseId] = useState(state?.courseId ?? courses[0]?.id);
  const [q, setQ] = useState('');
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');

  const c = course(courseId);
  const setModules = (fn) => update('courses', c.id, (cur) => ({ modules: fn(cur.modules) }));
  const move = (i, d) => setModules((ms) => { const n = [...ms]; const j = i + d; if (j < 0 || j >= n.length) return ms; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const addModule = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setModules((ms) => [...ms, { id: ms.reduce((m, x) => Math.max(m, x.id), 0) + 1, title: title.trim(), lessons: [] }]);
    setTitle(''); setToast('Module added');
  };
  const pickCat = (v) => {
    setCat(v);
    const first = courses.find((x) => v === 'all' || x.categoryId === Number(v));
    if (first) setCourseId(first.id);
  };

  // Overview of every course's module count for the left column
  const overview = courses.filter((x) => (cat === 'all' || x.categoryId === Number(cat)) && x.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="toolbar">
        <Filter value={cat} onChange={pickCat} options={categories.map((x) => ({ value: x.id, label: x.name }))} all="All categories" />
        <Search value={q} onChange={setQ} placeholder="Filter course list…" />
      </div>
      <div className="grid" style={{ gridTemplateColumns: '320px minmax(0, 1fr)', alignItems: 'start' }}>
        <div className="card" style={{ padding: 10, maxHeight: '72vh', overflowY: 'auto' }}>
          {overview.map((x) => (
            <div key={x.id} className="hover-row" style={{ cursor: 'pointer', background: x.id === c?.id ? 'var(--soft)' : undefined }} onClick={() => setCourseId(x.id)}>
              <span className="thumb" style={{ background: x.gradient, width: 34, height: 34, fontSize: 16 }}>{x.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}><div className="small">{x.title}</div><div className="muted" style={{ fontSize: 12 }}>{user(x.trainerId)?.name}</div></div>
              <span className="pill">{x.modules.length}</span>
            </div>
          ))}
          {!overview.length && <div className="empty small">No courses.</div>}
        </div>

        {c ? (
          <div className="card">
            <CardTitle icon={Layers} title={`${c.title} · modules`} sub={<div className="muted small">Trainer: {user(c.trainerId)?.name ?? '—'}</div>}>
              <AdminCoursePicker value={c.id} onChange={setCourseId} categoryFilter={cat} />
            </CardTitle>
            {c.modules.map((m, i) => (
              <div key={m.id} className="drag-row">
                <span className="thumb" style={{ width: 34, height: 34, fontSize: 13, background: 'var(--soft)', color: 'var(--primary)', fontWeight: 600 }}>{i + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  {editing?.id === m.id ? (
                    <input className="input" autoFocus value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                      onKeyDown={(e) => { if (e.key === 'Enter') { setModules((ms) => ms.map((x) => (x.id === m.id ? { ...x, title: editing.title.trim() || x.title } : x))); setEditing(null); } if (e.key === 'Escape') setEditing(null); }} />
                  ) : (<><div className="small">{m.title}</div><div className="muted" style={{ fontSize: 12 }}>{m.lessons.length} lessons</div></>)}
                </div>
                {editing?.id === m.id ? (
                  <>
                    <button className="btn sm success" onClick={() => { setModules((ms) => ms.map((x) => (x.id === m.id ? { ...x, title: editing.title.trim() || x.title } : x))); setEditing(null); }}><Check size={14} /></button>
                    <button className="btn sm" onClick={() => setEditing(null)}><X size={14} /></button>
                  </>
                ) : (
                  <>
                    <button className="btn sm" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={14} /></button>
                    <button className="btn sm" disabled={i === c.modules.length - 1} onClick={() => move(i, 1)}><ArrowDown size={14} /></button>
                    <button className="btn sm" title="Rename" onClick={() => setEditing({ id: m.id, title: m.title })}><Pencil size={14} /></button>
                    <button className="btn sm" title="Lessons" onClick={() => navigate('/admin/lessons', { state: { courseId: c.id, moduleId: m.id } })}><PlayCircle size={14} /></button>
                    <button className="btn sm danger" onClick={() => { if (confirm(`Delete module “${m.title}” and its ${m.lessons.length} lessons?`)) { setModules((ms) => ms.filter((x) => x.id !== m.id)); setToast('Module deleted'); } }}><Trash2 size={14} /></button>
                  </>
                )}
              </div>
            ))}
            {!c.modules.length && <div className="empty">This course has no modules yet.</div>}
            <form className="row mt" onSubmit={addModule}>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New module title" />
              <button className="btn primary"><Plus size={16} /> Add</button>
            </form>
          </div>
        ) : <div className="card empty">Select a course.</div>}
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
