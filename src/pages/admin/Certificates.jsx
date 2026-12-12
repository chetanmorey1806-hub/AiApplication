import { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { DataTable, Filter, FormModal, Person, Search, exportCsv } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const GRADES = ['A+', 'A', 'B+', 'B', 'C'];
const localToday = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const badPercent = (v) => v === '' || !(Number(v) >= 0 && Number(v) <= 100);

export default function AdminCertificates() {
  const { certificates, users, courses, settings, setSettings, add, update, remove, user, course } = useAdmin();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [issuing, setIssuing] = useState(false);
  const [toast, setToast] = useState('');
  const [rule, setRule] = useState({ lessons: settings.certLessons, quiz: settings.certQuiz, project: settings.certProject });
  const [error, setError] = useState('');

  const rows = certificates
    .map((c) => ({ ...c, student: user(c.studentId)?.name ?? '—', courseName: course(c.courseId)?.title ?? '—' }))
    .filter((c) => (status === 'all' || c.status === status) && `${c.number} ${c.student} ${c.courseName}`.toLowerCase().includes(q.toLowerCase()));

  const fields = [
    { key: 'studentId', label: 'Student', type: 'select', options: users.filter((u) => u.role === 'student' && u.status === 'Active').map((u) => ({ value: u.id, label: u.name })) },
    { key: 'courseId', label: 'Course', type: 'select', options: courses.map((c) => ({ value: c.id, label: c.title })) },
    { key: 'grade', label: 'Grade', type: 'select', options: GRADES },
    { key: 'issued', label: 'Issue date', type: 'date', required: true, max: localToday() },
  ];

  const issue = (v) => {
    const studentId = Number(v.studentId); const courseId = Number(v.courseId);
    if (certificates.some((c) => c.studentId === studentId && c.courseId === courseId && c.status === 'Active')) { alert('This student already has an active certificate for this course.'); return; }
    const code = (course(courseId)?.title ?? '').replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
    const serial = certificates.reduce((m, c) => Math.max(m, Number(c.number.split('-').pop()) || 0), 0) + 1;
    const number = `DMAI-${v.issued.slice(0, 4)}-${code}-${String(serial).padStart(5, '0')}`;
    add('certificates', { number, studentId, courseId, grade: v.grade, issued: v.issued, status: 'Active' });
    setIssuing(false); setToast(`Certificate ${number} issued`);
  };

  const saveRule = (e) => {
    e.preventDefault();
    if (badPercent(rule.lessons) || badPercent(rule.quiz)) { setError('Enter percentages between 0 and 100'); return; }
    setError('');
    setSettings({ certLessons: Number(rule.lessons), certQuiz: Number(rule.quiz), certProject: rule.project });
    setToast('Completion criteria saved');
  };

  const columns = [
    { key: 'number', label: 'Certificate No.', sortable: true, render: (c) => <code className="small">{c.number}</code> },
    { key: 'student', label: 'Student', sortable: true, render: (c) => <Person name={c.student} /> },
    { key: 'courseName', label: 'Course', sortable: true },
    { key: 'grade', label: 'Grade', sortable: true },
    { key: 'issued', label: 'Issued', sortable: true },
    { key: 'status', label: 'Status', sortable: true, render: (c) => <span className={`badge ${c.status === 'Active' ? 'green' : 'red'}`}>{c.status}</span> },
    { key: 'actions', label: '', render: (c) => (
      <div className="row">
        <button className="btn sm" onClick={() => { update('certificates', c.id, { status: c.status === 'Active' ? 'Revoked' : 'Active' }); setToast(c.status === 'Active' ? 'Certificate revoked' : 'Certificate restored'); }}>{c.status === 'Active' ? 'Revoke' : 'Restore'}</button>
        <button className="btn sm danger" aria-label={`Delete ${c.number}`} onClick={() => { if (confirm(`Delete certificate ${c.number}?`)) { remove('certificates', c.id); setToast('Certificate deleted'); } }}><Trash2 size={14} /></button>
      </div>
    ) },
  ];

  return (
    <>
      <PageHead title="Certificate Management" subtitle="Completion criteria and issued certificates">
        <button className="btn" onClick={() => exportCsv('certificates.csv', ['Number', 'Student', 'Course', 'Grade', 'Issued', 'Status'], rows.map((c) => [c.number, c.student, c.courseName, c.grade, c.issued, c.status]))}><Download size={16} /> Export CSV</button>
        <button className="btn primary" onClick={() => setIssuing(true)}><Plus size={16} /> Issue certificate</button>
      </PageHead>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search number, student or course…" />
        <Filter value={status} onChange={setStatus} options={['Active', 'Revoked']} all="All statuses" />
      </div>
      <DataTable columns={columns} rows={rows} empty="No certificates match your filters." />
      <form className="card list mt" style={{ maxWidth: 520 }} onSubmit={saveRule} noValidate>
        <h3>Completion criteria</h3>
        <label className="field">Lessons completed (%)<input className="input" type="number" min={0} max={100} value={rule.lessons} onChange={(e) => setRule({ ...rule, lessons: e.target.value })} /></label>
        <label className="field">Minimum quiz score (%)<input className="input" type="number" min={0} max={100} value={rule.quiz} onChange={(e) => setRule({ ...rule, quiz: e.target.value })} /></label>
        <label className="row small"><input type="checkbox" checked={rule.project} onChange={(e) => setRule({ ...rule, project: e.target.checked })} /> Project must be approved</label>
        {error && <span className="field-error">{error}</span>}
        <button className="btn primary">Save criteria</button>
      </form>
      {issuing && <FormModal title="Issue certificate" fields={fields} initial={{ issued: localToday() }} onSubmit={issue} onClose={() => setIssuing(false)} submitLabel="Issue" />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
