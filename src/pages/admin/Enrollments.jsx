import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Download, Plus, TrendingUp, XCircle } from 'lucide-react';
import { Modal, Progress, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, Filter, FormModal, Person, Search, exportCsv, money } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

export default function Enrollments() {
  const { enrollments, users, courses, batches, user, course, batch, add, update } = useAdmin();
  const [q, setQ] = useState('');
  const [courseF, setCourseF] = useState('all');
  const [status, setStatus] = useState('all');
  const [open, setOpen] = useState(null);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState('');

  const rows = useMemo(() => enrollments
    .map((e) => ({ ...e, studentName: user(e.studentId)?.name ?? '—', studentEmail: user(e.studentId)?.email ?? '', courseTitle: course(e.courseId)?.title ?? '—' }))
    .filter((e) => (courseF === 'all' || e.courseId === Number(courseF)) && (status === 'all' || e.status === status) &&
      (e.studentName + e.studentEmail + e.courseTitle).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)), [enrollments, user, course, courseF, status, q]);

  const active = enrollments.filter((e) => e.status === 'Active');
  const completed = enrollments.filter((e) => e.status === 'Completed');
  const avg = active.length ? Math.round(active.reduce((t, e) => t + e.progress, 0) / active.length) : 0;

  const columns = [
    { key: 'studentName', label: 'Student', sortable: true, render: (e) => <Person name={e.studentName} sub={e.studentEmail} /> },
    { key: 'courseTitle', label: 'Course', sortable: true, render: (e) => <span>{course(e.courseId)?.icon} {e.courseTitle}</span> },
    { key: 'batch', label: 'Batch', render: (e) => <span className="small muted">{batch(e.batchId)?.name ?? 'Self-paced'}</span> },
    { key: 'progress', label: 'Progress', sortable: true, width: 170, render: (e) => <div className="row"><div style={{ flex: 1 }}><Progress value={e.progress} /></div><span className="small">{e.progress}%</span></div> },
    { key: 'amount', label: 'Paid', sortable: true, render: (e) => <span className="small">{e.amount ? money(e.amount) : 'Free'}</span> },
    { key: 'date', label: 'Enrolled', sortable: true, render: (e) => <span className="small muted">{e.date}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (e) => <StatusBadge status={e.status} /> },
  ];

  const sel = open && rows.find((e) => e.id === open);
  const students = users.filter((u) => u.role === 'student' && u.status === 'Active');

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={BookOpen} label="Enrollments" value={enrollments.length} foot={[['Active', active.length], ['This month', enrollments.filter((e) => e.date.startsWith('2026-12')).length]]} />
        <AStat icon={CheckCircle2} label="Completed" value={completed.length} foot={[['Rate', `${Math.round((completed.length / (enrollments.length || 1)) * 100)}%`]]} />
        <AStat icon={TrendingUp} label="Avg. progress (active)" value={`${avg}%`} />
        <AStat icon={XCircle} label="Cancelled" value={enrollments.filter((e) => e.status === 'Cancelled').length} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search student or course…" />
        <Filter value={courseF} onChange={setCourseF} options={courses.map((c) => ({ value: String(c.id), label: c.title }))} all="All courses" />
        <Filter value={status} onChange={setStatus} options={['Active', 'Completed', 'Cancelled']} all="All statuses" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => exportCsv('enrollments.csv', ['Student', 'Email', 'Course', 'Batch', 'Progress', 'Paid', 'Enrolled', 'Status'],
          rows.map((e) => [e.studentName, e.studentEmail, e.courseTitle, batch(e.batchId)?.name ?? 'Self-paced', e.progress, e.amount, e.date, e.status]))}><Download size={16} /> Export</button>
        <button className="btn primary" onClick={() => setCreating(true)}><Plus size={16} /> Enroll student</button>
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(e) => setOpen(e.id)} />

      {sel && (
        <Modal title="Enrollment" onClose={() => setOpen(null)}>
          <div className="stack">
            <div className="row between"><Person name={sel.studentName} sub={sel.studentEmail} /><StatusBadge status={sel.status} /></div>
            <div className="list-item small"><span style={{ flex: 1 }}>{course(sel.courseId)?.icon} {sel.courseTitle}</span><span className="muted">{batch(sel.batchId)?.name ?? 'Self-paced'}</span></div>
            <div className="row"><div style={{ flex: 1 }}><Progress value={sel.progress} /></div><b className="small">{sel.progress}%</b></div>
            <label className="field">Batch
              <select className="input" value={sel.batchId ?? ''} onChange={(ev) => { update('enrollments', sel.id, { batchId: ev.target.value ? Number(ev.target.value) : null }); setToast('Batch updated'); }}>
                <option value="">Self-paced</option>
                {batches.filter((b) => b.courseId === sel.courseId).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <div className="row">
              {sel.status !== 'Completed' && <button className="btn success" onClick={() => { update('enrollments', sel.id, { status: 'Completed', progress: 100 }); setToast('Marked completed'); }}>Mark completed</button>}
              {sel.status === 'Cancelled'
                ? <button className="btn" onClick={() => { update('enrollments', sel.id, { status: 'Active' }); setToast('Enrollment restored'); }}>Restore</button>
                : <button className="btn danger" onClick={() => { update('enrollments', sel.id, { status: 'Cancelled' }); setToast('Enrollment cancelled'); }}>Cancel enrollment</button>}
            </div>
          </div>
        </Modal>
      )}

      {creating && (
        <FormModal
          title="Enroll a student"
          submitLabel="Enroll"
          fields={[
            { key: 'studentId', label: 'Student', type: 'select', full: true, options: students.map((s) => ({ value: s.id, label: `${s.name} · ${s.email}` })) },
            { key: 'courseId', label: 'Course', type: 'select', full: true, options: courses.map((c) => ({ value: c.id, label: c.title })) },
          ]}
          onClose={() => setCreating(false)}
          onSubmit={(v) => {
            const studentId = Number(v.studentId); const courseId = Number(v.courseId);
            if (enrollments.some((e) => e.studentId === studentId && e.courseId === courseId && e.status !== 'Cancelled')) { setToast('Already enrolled in this course'); return; }
            add('enrollments', { studentId, courseId, batchId: null, date: new Date().toISOString().slice(0, 10), progress: 0, status: 'Active', amount: course(courseId)?.price ?? 0 });
            setCreating(false); setToast('Student enrolled');
          }}
        />
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
