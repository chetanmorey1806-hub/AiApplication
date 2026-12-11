import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Paperclip } from 'lucide-react';
import { PageHead, StatusBadge, Modal, Toast } from '../../components/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { initials } from '../../utils/format.js';

export default function Submissions() {
  const { state } = useLocation();
  const { submissions, assignments, student, assignment, batch, update } = useTrainer();
  const [filter, setFilter] = useState('All');
  const [assignmentId, setAssignmentId] = useState(state?.assignmentId ?? 'all');
  const [review, setReview] = useState(null); // { id, score, feedback }
  const [toast, setToast] = useState('');

  const shown = submissions.filter((s) =>
    (filter === 'All' || s.status === filter) && (assignmentId === 'all' || s.assignmentId === Number(assignmentId)));
  const pendingCount = submissions.filter((s) => s.status === 'Pending').length;

  const open = (s) => {
    const max = assignment(s.assignmentId)?.marks ?? 100;
    setReview({ id: s.id, max, score: s.score ?? Math.round(max * 0.8), feedback: s.feedback ?? '' });
  };
  const save = (e) => {
    e.preventDefault();
    // TODO: POST /api/trainer/submissions/:id/review
    update('submissions', review.id, { status: 'Reviewed', score: Number(review.score), feedback: review.feedback });
    setReview(null);
    setToast('Feedback sent to student');
  };

  const current = review && submissions.find((s) => s.id === review.id);

  return (
    <>
      <PageHead title="Submissions" subtitle={`${pendingCount} waiting for review`}>
        <select className="input" style={{ width: 230 }} value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)}>
          <option value="all">All assignments</option>
          {assignments.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
        </select>
        <div className="tabs">{['All', 'Pending', 'Reviewed'].map((f) => <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div>
      </PageHead>

      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Student</th><th>Assignment</th><th>Batch</th><th>Submitted</th><th>File</th><th>Score</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shown.map((s) => {
              const st = student(s.studentId);
              const a = assignment(s.assignmentId);
              const late = a && s.submitted > a.due;
              return (
                <tr key={s.id}>
                  <td><div className="row"><div className="avatar sm">{initials(st?.name)}</div><b className="small">{st?.name ?? 'Unknown'}</b></div></td>
                  <td className="small">{a?.title ?? <span className="muted">Deleted assignment</span>}</td>
                  <td className="muted small">{batch(st?.batchId)?.name}</td>
                  <td className="small">{s.submitted} {late && <span className="badge red">Late</span>}</td>
                  <td><span className="row small" style={{ gap: 4, color: 'var(--primary)' }}><Paperclip size={14} /> {s.file}</span></td>
                  <td className="small">{s.score != null ? <b>{s.score}/{a?.marks ?? '—'}</b> : '—'}</td>
                  <td><StatusBadge status={s.status} /></td>
                  <td><button className={`btn sm${s.status === 'Pending' ? ' primary' : ''}`} onClick={() => open(s)}>{s.status === 'Reviewed' ? 'Edit' : 'Review'}</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!shown.length && <div className="empty">Nothing here.</div>}
      </div>

      {review && current && (
        <Modal title={`Review – ${assignment(current.assignmentId)?.title ?? 'Submission'}`} onClose={() => setReview(null)}>
          <form className="list" onSubmit={save}>
            <div className="list-item small"><b>{student(current.studentId)?.name}</b><span className="muted" style={{ marginLeft: 'auto' }}>{current.file}</span></div>
            <p className="muted small">{assignment(current.assignmentId)?.desc}</p>
            <label className="field">Score: <b style={{ color: 'var(--text)' }}>{review.score} / {review.max}</b>
              <input type="range" min="0" max={review.max} value={review.score} onChange={(e) => setReview({ ...review, score: e.target.value })} />
            </label>
            <label className="field">Feedback
              <textarea className="input" rows={4} required value={review.feedback} onChange={(e) => setReview({ ...review, feedback: e.target.value })} placeholder="What went well, what to improve…" />
            </label>
            <button className="btn primary">Submit review</button>
          </form>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
