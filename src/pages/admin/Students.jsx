import { useMemo, useState } from 'react';
import { Download, GraduationCap, Mail, UserCheck, UserX, Crown } from 'lucide-react';
import { Modal, Progress, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, Filter, Person, Search, exportCsv, money } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

export default function Students() {
  const { users, enrollments, payments, certificates, course, update } = useAdmin();
  const [q, setQ] = useState('');
  const [plan, setPlan] = useState('all');
  const [status, setStatus] = useState('all');
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState('');

  const students = useMemo(() => users.filter((u) => u.role === 'student').map((s) => {
    const en = enrollments.filter((e) => e.studentId === s.id && e.status !== 'Cancelled');
    const spent = payments.filter((p) => p.userId === s.id && p.status === 'Completed').reduce((t, p) => t + p.amount, 0);
    return { ...s, courses: en.length, avgProgress: en.length ? Math.round(en.reduce((t, e) => t + e.progress, 0) / en.length) : 0, spent };
  }), [users, enrollments, payments]);

  const rows = students.filter((s) => (plan === 'all' || s.plan === plan) && (status === 'all' || s.status === status) &&
    (s.name + s.email + s.city).toLowerCase().includes(q.toLowerCase()));

  const columns = [
    { key: 'name', label: 'Student', sortable: true, render: (s) => <Person name={s.name} sub={s.email} /> },
    { key: 'plan', label: 'Plan', sortable: true, render: (s) => <span className={`badge ${s.plan === 'Premium' ? 'purple' : s.plan === 'Pro' ? 'blue' : ''}`}>{s.plan}</span> },
    { key: 'courses', label: 'Courses', sortable: true },
    { key: 'avgProgress', label: 'Avg progress', sortable: true, width: 180, render: (s) => <div className="row"><div style={{ flex: 1 }}><Progress value={s.avgProgress} /></div><span className="small">{s.avgProgress}%</span></div> },
    { key: 'spent', label: 'Spent', sortable: true, render: (s) => <span className="small">{money(s.spent)}</span> },
    { key: 'joined', label: 'Joined', sortable: true, render: (s) => <span className="small muted">{s.joined}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (s) => <StatusBadge status={s.status} /> },
  ];

  const sel = open && students.find((s) => s.id === open);
  const selEnrollments = sel ? enrollments.filter((e) => e.studentId === sel.id) : [];
  const selCerts = sel ? certificates.filter((c) => c.studentId === sel.id) : [];

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={GraduationCap} label="Students" value={students.length} foot={[['Active', students.filter((s) => s.status === 'Active').length], ['New (Dec)', students.filter((s) => s.joined.startsWith('2026-12')).length]]} />
        <AStat icon={Crown} label="Paid plans" value={students.filter((s) => s.plan !== 'Free').length} foot={[['Pro', students.filter((s) => s.plan === 'Pro').length], ['Premium', students.filter((s) => s.plan === 'Premium').length]]} />
        <AStat icon={UserCheck} label="Avg. progress" value={`${Math.round(students.reduce((t, s) => t + s.avgProgress, 0) / (students.length || 1))}%`} />
        <AStat icon={UserX} label="Suspended" value={students.filter((s) => s.status === 'Suspended').length} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search students…" />
        <Filter value={plan} onChange={setPlan} options={['Free', 'Pro', 'Premium']} all="All plans" />
        <Filter value={status} onChange={setStatus} options={['Active', 'Suspended']} all="All statuses" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => exportCsv('students.csv', ['Name', 'Email', 'Plan', 'Courses', 'Avg progress', 'Spent', 'Joined', 'Status'], rows.map((s) => [s.name, s.email, s.plan, s.courses, s.avgProgress, s.spent, s.joined, s.status]))}><Download size={16} /> Export</button>
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(s) => setOpen(s.id)} />

      {sel && (
        <Modal title={sel.name} onClose={() => setOpen(null)}>
          <div className="stack">
            <div className="row between"><Person name={sel.name} sub={`${sel.email} · ${sel.city}`} /><StatusBadge status={sel.status} /></div>
            <div className="grid g-3">
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Courses</span><b>{sel.courses}</b></div>
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Spent</span><b>{money(sel.spent)}</b></div>
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Certificates</span><b>{selCerts.length}</b></div>
            </div>
            <div>
              <b className="small">Enrollments</b>
              <div className="list" style={{ marginTop: 8 }}>
                {selEnrollments.map((e) => (
                  <div key={e.id} className="list-item small">
                    <span style={{ flex: 1 }}>{course(e.courseId)?.icon} {course(e.courseId)?.title}</span>
                    <span style={{ width: 90 }}><Progress value={e.progress} /></span><span style={{ width: 36 }}>{e.progress}%</span><StatusBadge status={e.status} />
                  </div>
                ))}
                {!selEnrollments.length && <span className="muted small">Not enrolled in any course.</span>}
              </div>
            </div>
            <label className="field">Plan
              <select className="input" value={sel.plan} onChange={(e) => { update('users', sel.id, { plan: e.target.value }); setToast('Plan changed'); }}>
                <option>Free</option><option>Pro</option><option>Premium</option>
              </select>
            </label>
            <div className="row">
              <a className="btn" href={`mailto:${sel.email}`}><Mail size={16} /> Email</a>
              <button className={`btn ${sel.status === 'Active' ? 'danger' : 'success'}`} onClick={() => { update('users', sel.id, { status: sel.status === 'Active' ? 'Suspended' : 'Active' }); setToast('Status updated'); }}>
                {sel.status === 'Active' ? 'Suspend' : 'Reactivate'}
              </button>
            </div>
          </div>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
