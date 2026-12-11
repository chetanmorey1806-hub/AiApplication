import { useState } from 'react';
import { PageHead, StatusBadge } from '../../components/common/ui.jsx';

const seed = [
  { id: 'DMAI-2026-EX-00421', student: 'Aarav Patil', course: 'Advanced Excel', issued: '2026-10-02', status: 'Active' },
  { id: 'DMAI-2026-SQ-00988', student: 'Aarav Patil', course: 'Matplotlib', issued: '2026-11-18', status: 'Active' },
  { id: 'DMAI-2026-PB-01022', student: 'Omkar Shinde', course: 'Power BI', issued: '2026-11-30', status: 'Active' },
];

export default function AdminCertificates() {
  const [list, setList] = useState(seed);
  const [rule, setRule] = useState({ lessons: 100, quiz: 60, project: true });
  return (
    <>
      <PageHead title="Certificate Management" subtitle="Completion criteria and issued certificates" />
      <div className="grid g-main">
        <div className="card table-wrap">
          <table className="table">
            <thead><tr><th>Certificate No.</th><th>Student</th><th>Course</th><th>Issued</th><th>Status</th><th></th></tr></thead>
            <tbody>{list.map((c) => (
              <tr key={c.id}><td className="muted">{c.id}</td><td>{c.student}</td><td>{c.course}</td><td>{c.issued}</td><td><StatusBadge status={c.status === 'Active' ? 'Active' : 'Rejected'} /></td>
                <td><button className="btn sm danger" onClick={() => setList(list.map((x) => (x.id === c.id ? { ...x, status: x.status === 'Active' ? 'Revoked' : 'Active' } : x)))}>{c.status === 'Active' ? 'Revoke' : 'Restore'}</button></td></tr>
            ))}</tbody>
          </table>
        </div>
        <div className="card list" style={{ alignSelf: 'start' }}>
          <h3>Completion criteria</h3>
          <label className="field">Lessons completed (%)<input className="input" type="number" value={rule.lessons} onChange={(e) => setRule({ ...rule, lessons: e.target.value })} /></label>
          <label className="field">Minimum quiz score (%)<input className="input" type="number" value={rule.quiz} onChange={(e) => setRule({ ...rule, quiz: e.target.value })} /></label>
          <label className="row small"><input type="checkbox" checked={rule.project} onChange={(e) => setRule({ ...rule, project: e.target.checked })} /> Project must be approved</label>
          <button className="btn primary">Save criteria</button>
        </div>
      </div>
    </>
  );
}
