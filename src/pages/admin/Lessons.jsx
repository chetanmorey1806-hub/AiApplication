import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { FileText, PencilRuler, Plus, Trash2, Video, Eye, EyeOff, PlayCircle } from 'lucide-react';
import { Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, FormModal, Filter, Search, Switch } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const TYPE = {
  video: { icon: Video, label: 'Video', color: '#1463ff' },
  pdf: { icon: FileText, label: 'PDF notes', color: '#e5484d' },
  practice: { icon: PencilRuler, label: 'Practice', color: '#12a150' },
};

export default function Lessons() {
  const { state } = useLocation();
  const { courses, course, update } = useAdmin();
  const [courseId, setCourseId] = useState(state?.courseId ? String(state.courseId) : 'all');
  const [moduleId, setModuleId] = useState(state?.moduleId ? String(state.moduleId) : 'all');
  const [type, setType] = useState('all');
  const [vis, setVis] = useState('all');
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');

  const all = useMemo(() => courses.flatMap((c) => c.modules.flatMap((m) => m.lessons.map((l) => ({
    ...l, id: `${c.id}|${m.id}|${l.id}`, lessonId: l.id, courseId: c.id, moduleId: m.id, courseTitle: c.title, moduleTitle: m.title, icon: c.icon,
  })))), [courses]);

  const rows = all.filter((l) =>
    (courseId === 'all' || l.courseId === Number(courseId)) && (moduleId === 'all' || l.moduleId === Number(moduleId)) &&
    (type === 'all' || l.type === type) && (vis === 'all' || (vis === 'visible') === (l.published !== false)) &&
    (l.title + l.courseTitle).toLowerCase().includes(q.toLowerCase()));

  const patch = (l, fn) => update('courses', l.courseId, (c) => ({
    modules: c.modules.map((m) => (m.id !== l.moduleId ? m : { ...m, lessons: fn(m.lessons) })),
  }));
  const setVisible = (l, v) => patch(l, (ls) => ls.map((x) => (x.id === l.lessonId ? { ...x, published: v } : x)));
  const del = (l) => { if (confirm(`Delete lesson “${l.title}”?`)) { patch(l, (ls) => ls.filter((x) => x.id !== l.lessonId)); setToast('Lesson deleted'); } };

  const selCourse = courseId !== 'all' ? course(courseId) : null;
  const formCourse = form && course(form.courseId);
  const fields = form ? [
    { key: 'courseId', label: 'Course', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })), full: true },
    { key: 'moduleId', label: 'Module', type: 'select', options: (formCourse?.modules ?? []).map((m) => ({ value: m.id, label: m.title })), full: true },
    { key: 'title', label: 'Lesson title', required: true, full: true },
    { key: 'type', label: 'Type', type: 'select', options: Object.entries(TYPE).map(([value, t]) => ({ value, label: t.label })) },
    { key: 'duration', label: 'Duration / length', placeholder: '12:30 or 8 pages' },
    { key: 'url', label: 'Content URL', type: 'url', full: true },
  ] : [];

  const save = (v) => {
    const c = course(v.courseId);
    const mId = Number(v.moduleId) || c?.modules[0]?.id;
    if (!c || !mId) { alert('That course has no modules yet. Add a module first.'); return; }
    update('courses', c.id, (cur) => ({
      modules: cur.modules.map((m) => (m.id !== mId ? m : { ...m, lessons: [...m.lessons, { id: `${m.id}.${Date.now()}`, title: v.title, type: v.type, duration: v.duration, url: v.url, published: true }] })),
    }));
    setForm(null); setToast('Lesson added');
  };

  const columns = [
    {
      key: 'title', label: 'Lesson', sortable: true, render: (l) => {
        const T = TYPE[l.type] || TYPE.video;
        return <div className="row"><span className="thumb" style={{ width: 34, height: 34, background: `${T.color}15`, color: T.color }}><T.icon size={16} /></span><span className="small">{l.title}</span></div>;
      },
    },
    { key: 'courseTitle', label: 'Course', sortable: true, render: (l) => <span className="small">{l.icon} {l.courseTitle}</span> },
    { key: 'moduleTitle', label: 'Module', sortable: true, render: (l) => <span className="small muted">{l.moduleTitle}</span> },
    { key: 'type', label: 'Type', sortable: true, render: (l) => <span className="badge">{TYPE[l.type]?.label}</span> },
    { key: 'duration', label: 'Length', render: (l) => <span className="small muted">{l.duration || '—'}</span> },
    { key: 'published', label: 'Visible', render: (l) => <Switch checked={l.published !== false} onChange={(v) => setVisible(l, v)} label="Visible" /> },
    { key: 'actions', label: '', width: 60, render: (l) => <button className="btn sm danger" onClick={() => del(l)}><Trash2 size={14} /></button> },
  ];

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={PlayCircle} label="Lessons" value={all.length} foot={[['Visible', all.filter((l) => l.published !== false).length], ['Hidden', all.filter((l) => l.published === false).length]]} />
        <AStat icon={Video} label="Videos" value={all.filter((l) => l.type === 'video').length} />
        <AStat icon={FileText} label="PDF notes" value={all.filter((l) => l.type === 'pdf').length} />
        <AStat icon={PencilRuler} label="Practice" value={all.filter((l) => l.type === 'practice').length} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search lessons…" />
        <Filter value={courseId} onChange={(v) => { setCourseId(v); setModuleId('all'); }} options={courses.map((c) => ({ value: String(c.id), label: c.title }))} all="All courses" />
        {selCourse && <Filter value={moduleId} onChange={setModuleId} options={selCourse.modules.map((m) => ({ value: String(m.id), label: m.title }))} all="All modules" />}
        <Filter value={type} onChange={setType} options={Object.entries(TYPE).map(([value, t]) => ({ value, label: t.label }))} all="All types" />
        <Filter value={vis} onChange={setVis} options={[{ value: 'visible', label: 'Visible' }, { value: 'hidden', label: 'Hidden' }]} all="Any visibility" />
        <div style={{ flex: 1 }} />
        {rows.length > 0 && (
          <>
            <button className="btn sm" title="Show all in view" onClick={() => { rows.forEach((l) => setVisible(l, true)); setToast(`${rows.length} lessons visible`); }}><Eye size={14} /></button>
            <button className="btn sm" title="Hide all in view" onClick={() => { if (confirm(`Hide ${rows.length} lessons from students?`)) { rows.forEach((l) => setVisible(l, false)); setToast(`${rows.length} lessons hidden`); } }}><EyeOff size={14} /></button>
          </>
        )}
        <button className="btn primary" onClick={() => { const c = selCourse ?? courses[0]; setForm({ courseId: c.id, moduleId: moduleId !== 'all' ? Number(moduleId) : c.modules[0]?.id, type: 'video' }); }}><Plus size={16} /> Add lesson</button>
      </div>
      <DataTable columns={columns} rows={rows} pageSize={12} />
      {form && (
        <FormModal key={form.courseId} title="Add lesson" fields={fields} initial={form} submitLabel="Add lesson" onClose={() => setForm(null)}
          onSubmit={(v) => (Number(v.courseId) !== Number(form.courseId) ? setForm({ ...v, courseId: Number(v.courseId), moduleId: course(v.courseId)?.modules[0]?.id }) : save(v))} />
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
