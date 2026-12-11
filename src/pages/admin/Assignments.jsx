import { useState } from 'react';
import { ClipboardList, Clock, Inbox, Plus, Download } from 'lucide-react';
import { Progress, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, Filter, FormModal, Search, exportCsv } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const TODAY = new Date().toISOString().slice(0, 10);

export default function Assignments() {
  const { assignments, courses, batches, course, batch, add, update } = useAdmin();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState(null); // null | 'new' | assignment
  const [toast, setToast] = useState('');

  const rows = assignments.filter((a) => (status === 'all' || a.status === status) &&
    (a.title + (course(a.courseId)?.title ?? '')).toLowerCase().includes(q.toLowerCase()));
  const pendingReview = assignments.reduce((t, a) => t + Math.max(0, a.submissions - a.reviewed), 0);

  const columns = [
    { key: 'title', label: 'Assignment', sortable: true, render: (a) => <b>{a.title}</b> },
    { key: 'course', label: 'Course', sort: (a) => course(a.courseId)?.title ?? '', sortable: true, render: (a) => <span>{course(a.courseId)?.icon} {course(a.courseId)?.title}</span> },
    { key: 'batch', label: 'Batch', render: (a) => <span className="small muted">{batch(a.batchId)?.name ?? 'All students'}</span> },
    { key: 'due', label: 'Due', sortable: true, render: (a) => <span className={`small ${a.status === 'Published' && a.due < TODAY ? 'badge red' : 'muted'}`}>{a.due}</span> },
    { key: 'marks', label: 'Marks', sortable: true },
    { key: 'reviewed', label: 'Reviewed', width: 170, sort: (a) => (a.submissions ? a.reviewed / a.submissions : 0), sortable: true,
      render: (a) => <div className="row"><div style={{ flex: 1 }}><Progress value={a.submissions ? (a.reviewed / a.submissions) * 100 : 0} /></div><span className="small">{a.reviewed}/{a.submissions}</span></div> },
    { key: 'status', label: 'Status', sortable: true, render: (a) => <StatusBadge status={a.status} /> },
  ];

  const fields = [
    { key: 'title', label: 'Title', full: true },
    { key: 'courseId', label: 'Course', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })) },
    { key: 'batchId', label: 'Batch', type: 'select', options: [{ value: '', label: 'All students' }, ...batches.map((b) => ({ value: b.id, label: b.name }))] },
    { key: 'due', label: 'Due date', type: 'date' },
    { key: 'marks', label: 'Total marks', type: 'number' },
    { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Published', 'Closed'] },
  ];

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={ClipboardList} label="Assignments" value={assignments.length} foot={[['Published', assignments.filter((a) => a.status === 'Published').length], ['Draft', assignments.filter((a) => a.status === 'Draft').length]]} />
        <AStat icon={Inbox} label="Submissions" value={assignments.reduce((t, a) => t + a.submissions, 0)} />
        <AStat icon={Clock} label="Waiting for review" value={pendingReview} />
        <AStat icon={Clock} label="Due this week" value={assignments.filter((a) => a.status === 'Published' && a.due >= TODAY && a.due <= new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10)).length} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search assignments…" />
        <Filter value={status} onChange={setStatus} options={['Draft', 'Published', 'Closed']} all="All statuses" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => exportCsv('assignments.csv', ['Title', 'Course', 'Batch', 'Due', 'Marks', 'Submissions', 'Reviewed', 'Status'],
          rows.map((a) => [a.title, course(a.courseId)?.title, batch(a.batchId)?.name ?? 'All students', a.due, a.marks, a.submissions, a.reviewed, a.status]))}><Download size={16} /> Export</button>
        <button className="btn primary" onClick={() => setEditing('new')}><Plus size={16} /> New assignment</button>
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(a) => setEditing(a)} />

      {editing && (
        <FormModal
          title={editing === 'new' ? 'New assignment' : 'Edit assignment'}
          fields={fields}
          initial={editing === 'new' ? { marks: 20, status: 'Draft' } : { ...editing, batchId: editing.batchId ?? '' }}
          submitLabel={editing === 'new' ? 'Create' : 'Save'}
          onClose={() => setEditing(null)}
          onSubmit={(v) => {
            const data = { ...v, courseId: Number(v.courseId), batchId: v.batchId ? Number(v.batchId) : null };
            if (!data.title?.trim()) { setToast('Title is required'); return; }
            if (editing === 'new') add('assignments', { ...data, submissions: 0, reviewed: 0 });
            else update('assignments', editing.id, data);
            setEditing(null); setToast(editing === 'new' ? 'Assignment created' : 'Assignment saved');
          }}
        />
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
