import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Paperclip } from 'lucide-react';
import { PageHead, StatusBadge, Modal, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { useTrainerSubmissions } from '../../modules/submissions/useClasswork.js';
import { initials } from '../../utils/format.js';

export default function Submissions() {
  const { state } = useLocation();
  const { assignments, student, batch } = useTrainer();
  const { submissions, review: saveReview } = useTrainerSubmissions();
  const [filter, setFilter] = useState('All');
  const [assignmentId, setAssignmentId] = useState(state?.assignmentId ?? 'all');
  const [review, setReview] = useState(null); // { id, score, feedback }
  const [toast, setToast] = useState('');

  const shown = submissions.filter((s) =>
    (filter === 'All' || s.status === filter) && (assignmentId === 'all' || s.assignmentId === Number(assignmentId)));
  const pendingCount = submissions.filter((s) => s.status === 'Pending').length;

  const open = (s) => {
    const max = s.marks ?? 100;
    setReview({ id: s.id, max, score: s.score ?? Math.round(max * 0.8), feedback: s.feedback ?? '' });
  };
  const save = (e) => {
    e.preventDefault();
    saveReview(current, { score: Number(review.score), feedback: review.feedback.trim() });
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
              const late = s.due && s.submitted > s.due;
              return (
                <tr key={s.id}>
                  <td><div className="row"><div className="avatar sm">{initials(s.studentName)}</div><b className="small">{s.studentName ?? 'Unknown'}</b></div></td>
                  <td className="small">{s.title ?? <span className="muted">Deleted assignment</span>}</td>
                  <td className="muted small">{batch(st?.batchId)?.name ?? '—'}</td>
                  <td className="small">{s.submitted} {late && <span className="badge red">Late</span>}</td>
                  <td>{s.file ? <span className="row small" style={{ gap: 4, color: 'var(--primary)', overflowWrap: 'anywhere' }}><Paperclip size={14} style={{ flexShrink: 0 }} /> {s.file}</span> : <span className="muted small">Written answer</span>}</td>
                  <td className="small">{s.score != null ? <b>{s.score}/{s.marks ?? '—'}</b> : '—'}</td>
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
        <Modal title={`Review – ${current.title ?? 'Submission'}`} onClose={() => setReview(null)}>
          <form className="list" onSubmit={save}>
            <div className="list-item small"><b>{current.studentName}</b><span className="muted" style={{ marginLeft: 'auto' }}>{current.file}</span></div>
            <p className="muted small">{current.brief}</p>
            {current.answer && <div className="list-item small" style={{ display: 'block', maxHeight: 240, overflowY: 'auto' }}><b>Student’s answer</b><p style={{ marginTop: 4, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{current.answer}</p></div>}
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
