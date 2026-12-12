import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHead, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { DataTable, FormModal, Filter, Search, Person } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

export default function Batches() {
  const { batches, courses, users, enrollments, add, update, remove, course, user } = useAdmin();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');

  const trainers = users.filter((u) => u.role === 'trainer' && u.status === 'Active');
  const fields = [
    { key: 'name', label: 'Batch name', required: true, placeholder: 'DA-Morning-Jan27' },
    { key: 'courseId', label: 'Course', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })) },
    { key: 'trainerId', label: 'Trainer', type: 'select', options: trainers.map((t) => ({ value: t.id, label: t.name })) },
    { key: 'capacity', label: 'Capacity', type: 'number', min: 1, max: 500, required: true },
    { key: 'start', label: 'Start date', type: 'date', required: true },
    { key: 'end', label: 'End date', type: 'date', required: true },
    { key: 'status', label: 'Status', type: 'select', options: ['Upcoming', 'Active', 'Completed'] },
  ];

  const enrolledIn = (id) => enrollments.filter((e) => e.batchId === id && e.status !== 'Cancelled').length;
  const rows = useMemo(() => batches.filter((b) => (status === 'all' || b.status === status)
    && `${b.name} ${course(b.courseId)?.title ?? ''} ${user(b.trainerId)?.name ?? ''}`.toLowerCase().includes(q.toLowerCase())), [batches, status, q, course, user]);

  const save = (v) => {
    if (v.end < v.start) { alert('End date must be after the start date.'); return; }
    if (batches.some((b) => b.name.toLowerCase() === v.name.trim().toLowerCase() && b.id !== form.id)) { alert('A batch with this name already exists.'); return; }
    const data = { ...v, name: v.name.trim(), courseId: Number(v.courseId), trainerId: Number(v.trainerId) };
    if (form.id) { update('batches', form.id, data); setToast('Batch updated'); } else { add('batches', data); setToast('Batch created'); }
    setForm(null);
  };
  const del = (b) => {
    const n = enrolledIn(b.id);
    if (n) { alert(`${n} student(s) are enrolled in ${b.name}. Move them before deleting.`); return; }
    if (confirm(`Delete batch ${b.name}?`)) { remove('batches', b.id); setToast('Batch deleted'); }
  };

  const columns = [
    { key: 'name', label: 'Batch', sortable: true, render: (b) => <b>{b.name}</b> },
    { key: 'course', label: 'Course', render: (b) => course(b.courseId)?.title ?? '—', sort: (b) => course(b.courseId)?.title ?? '' },
    { key: 'trainer', label: 'Trainer', render: (b) => <Person name={user(b.trainerId)?.name ?? '—'} />, sort: (b) => user(b.trainerId)?.name ?? '' },
    { key: 'seats', label: 'Seats', render: (b) => `${enrolledIn(b.id)}/${b.capacity}`, sort: (b) => enrolledIn(b.id) },
    { key: 'start', label: 'Start', sortable: true },
    { key: 'end', label: 'End', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (b) => <StatusBadge status={b.status} /> },
    { key: 'actions', label: '', render: (b) => (
      <div className="row">
        <button className="btn sm" aria-label="Edit" onClick={() => setForm(b)}><Pencil size={14} /></button>
        <button className="btn sm danger" aria-label="Delete" onClick={() => del(b)}><Trash2 size={14} /></button>
      </div>
    ) },
  ];

  return (
    <>
      <PageHead title="Batch Management" subtitle="Create batches, assign trainers and track seats">
        <button className="btn primary" onClick={() => setForm({ courseId: courses[0]?.id, trainerId: trainers[0]?.id, capacity: 30, status: 'Upcoming' })}><Plus size={16} /> New batch</button>
      </PageHead>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search batch, course or trainer…" />
        <Filter value={status} onChange={setStatus} options={['Upcoming', 'Active', 'Completed']} all="All statuses" />
      </div>
      <DataTable columns={columns} rows={rows} empty="No batches match your filters." />
      {form && <FormModal title={form.id ? 'Edit batch' : 'New batch'} fields={fields} initial={form} onSubmit={save} onClose={() => setForm(null)} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
