import { useMemo, useState } from 'react';
import { Download, Mail } from 'lucide-react';
import { PageHead, Progress, StatusBadge, Modal, Kpi, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { useTrainerSubmissions } from '../../modules/submissions/useClasswork.js';
import { initials } from '../../utils/format.js';

const scoreColor = (s) => (s >= 75 ? 'green' : s >= 60 ? 'yellow' : 'red');

export default function Students() {
  const { students, batches, batch, update } = useTrainer();
  const { submissions } = useTrainerSubmissions();
  const [q, setQ] = useState('');
  const [batchId, setBatchId] = useState('all');
  const [sort, setSort] = useState('name');
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState('');

  const list = useMemo(() => students
    .filter((s) => (batchId === 'all' || s.batchId === Number(batchId)) && (s.name + s.email).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort])), [students, q, batchId, sort]);

  const avg = (k) => (list.length ? Math.round(list.reduce((s, x) => s + x[k], 0) / list.length) : 0);
  const atRisk = list.filter((s) => s.progress < 30 || s.avgScore < 60).length;

  const exportCsv = () => {
    const head = 'Name,Email,Batch,Progress,Avg score,Attendance,Last active,Status';
    const body = list.map((s) => [s.name, s.email, batch(s.batchId)?.name, s.progress, s.avgScore, s.attendance, s.lastActive, s.status].join(','));
    const url = URL.createObjectURL(new Blob([[head, ...body].join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'students.csv' }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHead title="Students" subtitle="Track progress, scores and attendance across your batches">
        <button className="btn" onClick={exportCsv}><Download size={16} /> Export CSV</button>
      </PageHead>

      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <Kpi dark title="Students" value={list.length} />
        <Kpi title="Avg. progress" value={`${avg('progress')}%`} />
        <Kpi title="Avg. score" value={`${avg('avgScore')}%`} />
        <Kpi title="At risk" value={atRisk} hint="Progress < 30% or score < 60%" />
      </div>

      <div className="row wrap" style={{ marginBottom: 16 }}>
        <input className="input" style={{ width: 240 }} placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" style={{ width: 220 }} value={batchId} onChange={(e) => setBatchId(e.target.value)}>
          <option value="all">All batches</option>
          {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select className="input" style={{ width: 180 }} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="name">Sort: Name</option><option value="progress">Sort: Progress</option><option value="avgScore">Sort: Score</option><option value="attendance">Sort: Attendance</option>
        </select>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Student</th><th>Batch</th><th style={{ width: 200 }}>Progress</th><th>Avg score</th><th>Attendance</th><th>Last active</th><th>Status</th></tr></thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id} style={{ cursor: 'pointer' }} onClick={() => setOpen(s)}>
                <td><div className="row"><div className="avatar sm">{initials(s.name)}</div><div><b className="small">{s.name}</b><div className="muted" style={{ fontSize: 12 }}>{s.email}</div></div></div></td>
                <td className="muted small">{batch(s.batchId)?.name}</td>
                <td><div className="row"><div style={{ flex: 1 }}><Progress value={s.progress} /></div><span className="small">{s.progress}%</span></div></td>
                <td><span className={`badge ${scoreColor(s.avgScore)}`}>{s.avgScore}%</span></td>
                <td className="small">{s.attendance}%</td>
                <td className="muted small">{s.lastActive}</td>
                <td><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <div className="empty">No students found.</div>}
      </div>

      {open && (() => {
        const s = students.find((x) => x.id === open.id);
        const subs = submissions.filter((x) => x.studentId === s.id);
        return (
          <Modal title={s.name} onClose={() => setOpen(null)}>
            <div className="stack">
              <div className="row"><div className="avatar">{initials(s.name)}</div><div><b>{s.email}</b><div className="muted small">{batch(s.batchId)?.name}</div></div></div>
              <div className="grid g-3">
                <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Progress</span><b>{s.progress}%</b></div>
                <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Avg score</span><b>{s.avgScore}%</b></div>
                <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Attendance</span><b>{s.attendance}%</b></div>
              </div>
              <div>
                <b className="small">Submissions</b>
                <div className="list" style={{ marginTop: 8 }}>
                  {subs.map((x) => (
                    <div key={x.id} className="list-item small"><span style={{ flex: 1 }}>{x.title ?? 'Deleted assignment'}</span><StatusBadge status={x.status} />{x.score != null && <b>{x.score}</b>}</div>
                  ))}
                  {!subs.length && <span className="muted small">No submissions yet.</span>}
                </div>
              </div>
              <label className="field">Move to batch
                <select className="input" value={s.batchId} onChange={(e) => { update('students', s.id, { batchId: Number(e.target.value) }); setToast('Batch updated'); }}>
                  {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </label>
              <div className="row">
                <a className="btn" href={`mailto:${s.email}`}><Mail size={16} /> Email</a>
                <button className={`btn ${s.status === 'Active' ? 'danger' : 'success'}`}
                  onClick={() => { update('students', s.id, { status: s.status === 'Active' ? 'Suspended' : 'Active' }); setToast('Status updated'); }}>
                  {s.status === 'Active' ? 'Suspend' : 'Reactivate'}
                </button>
              </div>
            </div>
          </Modal>
        );
      })()}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
