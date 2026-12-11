import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpenText, Eye, EyeOff, FileText, PencilRuler, Plus, Trash2, Video } from 'lucide-react';
import { PageHead, Modal, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { CoursePicker } from './Modules.jsx';

const TYPE = {
  video: { icon: Video, label: 'Video', color: '#5a4ff3' },
  pdf: { icon: FileText, label: 'PDF notes', color: '#e5484d' },
  practice: { icon: PencilRuler, label: 'Practice', color: '#16a34a' },
};
const blank = { title: '', type: 'video', duration: '', url: '' };

export default function Lessons() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { courses, course, update } = useTrainer();
  const [courseId, setCourseId] = useState(state?.courseId ?? courses[0]?.id);
  const [moduleFilter, setModuleFilter] = useState(state?.moduleId ?? 'all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [form, setForm] = useState(null); // { moduleId, ...lesson, editingId? }
  const [toast, setToast] = useState('');

  const c = course(courseId);
  if (!c) return <div className="card empty">No courses yet. Create one first.</div>;

  const setModules = (fn) => update('courses', c.id, (cur) => ({ modules: fn(cur.modules) }));
  const pickCourse = (id) => { setCourseId(id); setModuleFilter('all'); };

  const rows = c.modules
    .filter((m) => moduleFilter === 'all' || m.id === Number(moduleFilter))
    .flatMap((m) => m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title })))
    .filter((l) => typeFilter === 'all' || l.type === typeFilter);

  const save = (e) => {
    e.preventDefault();
    const { moduleId, editingId, ...lesson } = form;
    const original = editingId && rows.find((l) => l.id === editingId);
    setModules((ms) => ms.map((m) => {
      if (m.id !== Number(moduleId)) {
        return editingId ? { ...m, lessons: m.lessons.filter((l) => l.id !== editingId) } : m;
      }
      if (editingId && m.lessons.some((l) => l.id === editingId)) {
        return { ...m, lessons: m.lessons.map((l) => (l.id === editingId ? { ...l, ...lesson } : l)) };
      }
      const base = original ? { published: original.published } : { published: true };
      return { ...m, lessons: [...m.lessons, { ...base, ...lesson, id: editingId || `${m.id}.${Date.now()}` }] };
    }));
    setToast(editingId ? 'Lesson updated' : 'Lesson added');
    setForm(null);
  };
  const patchLesson = (l, patch) => setModules((ms) => ms.map((m) => (m.id !== l.moduleId ? m : { ...m, lessons: m.lessons.map((x) => (x.id === l.id ? { ...x, ...patch } : x)) })));
  const del = (l) => {
    if (!confirm(`Delete lesson “${l.title}”?`)) return;
    setModules((ms) => ms.map((m) => (m.id !== l.moduleId ? m : { ...m, lessons: m.lessons.filter((x) => x.id !== l.id) })));
    setToast('Lesson deleted');
  };

  return (
    <>
      <PageHead title="Lessons" subtitle="Upload videos, notes and practice exercises">
        <CoursePicker value={c.id} onChange={pickCourse} />
        <button className="btn primary" disabled={!c.modules.length}
          onClick={() => setForm({ ...blank, moduleId: moduleFilter !== 'all' ? moduleFilter : c.modules[0].id })}><Plus size={16} /> Add lesson</button>
      </PageHead>

      <div className="row wrap" style={{ marginBottom: 16 }}>
        <select className="input" style={{ width: 240 }} value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
          <option value="all">All modules</option>
          {c.modules.map((m, i) => <option key={m.id} value={m.id}>{i + 1}. {m.title}</option>)}
        </select>
        <div className="tabs">
          {['all', 'video', 'pdf', 'practice'].map((t) => <button key={t} className={typeFilter === t ? 'active' : ''} onClick={() => setTypeFilter(t)}>{t === 'all' ? 'All types' : TYPE[t].label}</button>)}
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Lesson</th><th>Module</th><th>Type</th><th>Duration</th><th>Visibility</th><th style={{ width: 150 }}></th></tr></thead>
          <tbody>
            {rows.map((l) => {
              const T = TYPE[l.type] || TYPE.video;
              return (
                <tr key={`${l.moduleId}-${l.id}`}>
                  <td><div className="row"><span className="icon-tile" style={{ width: 32, height: 32, background: `${T.color}18`, color: T.color }}><T.icon size={16} /></span><b className="small">{l.title}</b></div></td>
                  <td className="muted small">{l.moduleTitle}</td>
                  <td><span className="badge">{T.label}</span></td>
                  <td className="muted small">{l.duration || '—'}</td>
                  <td>{l.published !== false ? <span className="badge green">Visible</span> : <span className="badge">Hidden</span>}</td>
                  <td>
                    <div className="row">
                      <button className="btn sm" title={l.published !== false ? 'Hide' : 'Show'} onClick={() => patchLesson(l, { published: l.published === false })}>
                        {l.published !== false ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button className="btn sm" title="Theory, examples & practical tasks" onClick={() => navigate(`/trainer/lessons/${c.id}/${encodeURIComponent(l.id)}/content`)}><BookOpenText size={14} /> Content{l.content ? ` (${(l.content.theory?.length || 0) + (l.content.examples?.length || 0) + (l.content.tasks?.length || 0)})` : ''}</button>
                      <button className="btn sm" onClick={() => setForm({ title: l.title, type: l.type, duration: l.duration, url: l.url || '', moduleId: l.moduleId, editingId: l.id })}>Edit</button>
                      <button className="btn sm danger" onClick={() => del(l)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <div className="empty">No lessons here yet.</div>}
      </div>

      {form && (
        <Modal title={form.editingId ? 'Edit lesson' : 'Add lesson'} onClose={() => setForm(null)}>
          <form className="list" onSubmit={save}>
            <label className="field">Module
              <select className="input" value={form.moduleId} onChange={(e) => setForm({ ...form, moduleId: Number(e.target.value) })}>
                {c.modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
              </select>
            </label>
            <label className="field">Title<input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <div className="form-grid">
              <label className="field">Type
                <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="video">Video</option><option value="pdf">PDF notes</option><option value="practice">Practice exercise</option>
                </select>
              </label>
              <label className="field">Duration / length<input className="input" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="12:30 or 8 pages" /></label>
            </div>
            <label className="field">Content URL<input className="input" type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://…" /></label>
            <label className="field">Or upload file<input className="input" type="file" /></label>
            <button className="btn primary">{form.editingId ? 'Save changes' : 'Add lesson'}</button>
          </form>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
