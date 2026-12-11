import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock, Download, Layers, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { LevelBadge, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, FormModal, Filter, Search, Switch, exportCsv, money } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const STATUSES = ['Published', 'Pending Review', 'Draft'];
const GRADIENTS = ['linear-gradient(135deg,#1e3a8a,#5b7cfa)', 'linear-gradient(135deg,#4c1d95,#7c5cff)', 'linear-gradient(135deg,#064e3b,#34d399)', 'linear-gradient(135deg,#78350f,#fbbf24)'];

export default function Courses() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { courses, categories, users, category, user, enrollments, add, update, remove } = useAdmin();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [status, setStatus] = useState('all');
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');

  const trainers = users.filter((u) => u.role === 'trainer' && u.status === 'Active');
  const fields = [
    { key: 'title', label: 'Title', required: true, full: true },
    { key: 'topics', label: 'Short description / topics', type: 'textarea' },
    { key: 'categoryId', label: 'Category', type: 'select', options: categories.map((c) => ({ value: c.id, label: c.name })) },
    { key: 'trainerId', label: 'Trainer', type: 'select', options: trainers.map((t) => ({ value: t.id, label: t.name })) },
    { key: 'level', label: 'Level', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced'] },
    { key: 'price', label: 'Price (₹, 0 = plan)', type: 'number', min: 0 },
    { key: 'icon', label: 'Icon (emoji)' },
    { key: 'status', label: 'Status', type: 'select', options: STATUSES },
    { key: 'featured', label: 'Featured on homepage', type: 'checkbox' },
  ];

  const rows = useMemo(() => courses.filter((c) =>
    (cat === 'all' || c.categoryId === Number(cat)) && (status === 'all' || c.status === status) &&
    c.title.toLowerCase().includes(q.toLowerCase())), [courses, q, cat, status]);

  const save = (v) => {
    const data = { ...v, categoryId: Number(v.categoryId), trainerId: Number(v.trainerId) };
    if (form.id) { update('courses', form.id, data); setToast('Course updated'); }
    else {
      add('courses', { ...data, gradient: GRADIENTS[courses.length % GRADIENTS.length], modules: [], sales: 0, revenue: 0, students: 0, rating: '—', created: new Date().toISOString().slice(0, 10) });
      setToast('Course created');
    }
    setForm(null);
  };
  const del = (c) => {
    const n = enrollments.filter((e) => e.courseId === c.id && e.status === 'Active').length;
    if (!confirm(n ? `${c.title} has ${n} active enrollments. Delete anyway?` : `Delete ${c.title}?`)) return;
    remove('courses', c.id); setToast('Course deleted');
  };

  const columns = [
    {
      key: 'title', label: 'Course', sortable: true, render: (c) => (
        <div className="row" style={{ background: state?.focus === c.id ? 'var(--soft)' : undefined, borderRadius: 10 }}>
          <span className="thumb" style={{ background: c.gradient, width: 38, height: 38, fontSize: 17 }}>{c.icon}</span>
          <div><b className="small" style={{ fontWeight: 500 }}>{c.title}</b><div className="muted" style={{ fontSize: 12 }}>{c.modules.length} modules · {c.modules.reduce((s, m) => s + m.lessons.length, 0)} lessons</div></div>
        </div>
      ),
    },
    { key: 'cat', label: 'Category', sort: (c) => category(c.categoryId)?.name, render: (c) => <span className="small muted">{category(c.categoryId)?.name ?? '—'}</span> },
    { key: 'trainer', label: 'Trainer', sort: (c) => user(c.trainerId)?.name, render: (c) => <span className="small">{user(c.trainerId)?.name ?? '—'}</span> },
    { key: 'level', label: 'Level', sortable: true, render: (c) => <LevelBadge level={c.level} /> },
    { key: 'price', label: 'Price', sortable: true, render: (c) => <span className="small">{c.price ? money(c.price) : 'Plan'}</span> },
    { key: 'sales', label: 'Sales', sortable: true },
    { key: 'featured', label: 'Featured', render: (c) => <span onClick={(e) => e.stopPropagation()}><Switch checked={c.featured} onChange={(v) => update('courses', c.id, { featured: v })} label="Featured" /></span> },
    { key: 'status', label: 'Status', sortable: true, render: (c) => <StatusBadge status={c.status === 'Pending Review' ? 'Pending' : c.status} /> },
    {
      key: 'actions', label: '', width: 170, render: (c) => (
        <div className="row" onClick={(e) => e.stopPropagation()}>
          {c.status === 'Pending Review' && <button className="btn sm success" title="Approve & publish" onClick={() => { update('courses', c.id, { status: 'Published' }); setToast(`${c.title} published`); }}><CheckCircle2 size={14} /></button>}
          <button className="btn sm" title="Modules" onClick={() => navigate('/admin/modules', { state: { courseId: c.id } })}><Layers size={14} /></button>
          <button className="btn sm" title="Edit" onClick={() => setForm(c)}><Pencil size={14} /></button>
          <button className="btn sm danger" title="Delete" onClick={() => del(c)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={BookOpen} label="Courses" value={courses.length} foot={[['Published', courses.filter((c) => c.status === 'Published').length], ['Draft', courses.filter((c) => c.status === 'Draft').length]]} />
        <AStat icon={Clock} label="Pending review" value={courses.filter((c) => c.status === 'Pending Review').length} />
        <AStat icon={Star} label="Featured" value={courses.filter((c) => c.featured).length} />
        <AStat icon={Layers} label="Total sales" value={courses.reduce((s, c) => s + c.sales, 0)} foot={[['Revenue', money(courses.reduce((s, c) => s + c.revenue, 0))]]} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search courses…" />
        <Filter value={cat} onChange={setCat} options={categories.map((c) => ({ value: c.id, label: c.name }))} all="All categories" />
        <Filter value={status} onChange={setStatus} options={STATUSES} all="All statuses" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => exportCsv('courses.csv', ['Title', 'Category', 'Trainer', 'Level', 'Price', 'Sales', 'Revenue', 'Status'], rows.map((c) => [c.title, category(c.categoryId)?.name, user(c.trainerId)?.name, c.level, c.price, c.sales, c.revenue, c.status]))}><Download size={16} /> Export</button>
        <button className="btn primary" onClick={() => setForm({ categoryId: categories[0]?.id, trainerId: trainers[0]?.id, level: 'Beginner', price: 0, icon: '📘', status: 'Draft', featured: false })}><Plus size={16} /> Add course</button>
      </div>
      <DataTable columns={columns} rows={rows} />
      {form && <FormModal title={form.id ? 'Edit course' : 'Add course'} fields={fields} initial={form} onSubmit={save} onClose={() => setForm(null)} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
