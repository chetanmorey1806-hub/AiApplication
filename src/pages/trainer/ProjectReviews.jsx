import { useState } from 'react';
import { ExternalLink, GitBranch } from 'lucide-react';
import { PageHead, Modal, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { initials } from '../../utils/format.js';
import { RUBRIC } from '../../modules/projects/projectDetails.js';
import { shared, useShared } from '../../services/sharedContent.js';

const KINDS = { project: 'Project', topic: 'Topic assignment', challenge: 'Weekly challenge' };

const total = (r) => (r ? RUBRIC.reduce((s, x) => s + Number(r[x.key] || 0), 0) : null);

export default function ProjectReviews() {
  const { projects: own, student, batch, update } = useTrainer();
  const { inbox, reviews } = useShared();
  // Work sent by the student account on this device comes first, then the sample projects.
  const projects = [
    ...inbox.filter((x) => x.kind !== 'assignment').map((x) => ({ status: 'Pending', ...x, ...reviews[x.id], inbox: true })),
    ...own.map((x) => ({ ...x, kind: 'project', studentName: student(x.studentId)?.name, batchName: batch(student(x.studentId)?.batchId)?.name })),
  ];
  const [tab, setTab] = useState('Pending');
  const [review, setReview] = useState(null);
  const [toast, setToast] = useState('');

  const shown = projects.filter((p) => tab === 'All' || p.status === tab);
  const counts = (s) => projects.filter((p) => p.status === s).length;

  const open = (p) => setReview({ id: p.id, rubric: p.rubric ?? { code: 20, insight: 28, presentation: 20 }, feedback: p.feedback ?? '' });
  const decide = (status) => {
    const data = { status, rubric: review.rubric, feedback: review.feedback.trim(), score: total(review.rubric) };
    if (p.inbox) shared.review(review.id, data); else update('projects', review.id, data);
    setToast(status === 'Approved' ? 'Work approved' : 'Changes requested from student');
    setReview(null);
  };
  const p = review && projects.find((x) => x.id === review.id);

  return (
    <>
      <PageHead title="Project Evaluation" subtitle="Score projects, topic assignments and weekly challenges">
        <div className="tabs">
          {['Pending', 'Changes Requested', 'Approved', 'All'].map((t) => (
            <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}{t !== 'All' && <span className="muted"> · {counts(t)}</span>}</button>
          ))}
        </div>
      </PageHead>

      <div className="grid g-2">
        {shown.map((pr) => {
          const t = total(pr.rubric);
          return (
            <div key={pr.id} className="card stack" style={{ gap: 12 }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div className="row">
                  <div className="avatar">{initials(pr.studentName)}</div>
                  <div><h3 style={{ fontSize: 16 }}>{pr.title}</h3><div className="muted small">{pr.studentName} · {pr.batchName ?? KINDS[pr.kind]}</div></div>
                </div>
                <StatusBadge status={pr.status} />
              </div>
              <div className="row wrap">{pr.tools.map((x) => <span key={x} className="badge blue">{x}</span>)}</div>
              <div className="row between small">
                {pr.github ? <a href={pr.github} target="_blank" rel="noreferrer" className="row" style={{ gap: 6, color: 'var(--primary)' }}><GitBranch size={14} /> Repository <ExternalLink size={12} /></a> : <span className="muted">Written answer</span>}
                <span className="muted">Submitted {pr.submitted}</span>
              </div>
              {pr.feedback && <p className="small" style={{ background: 'var(--card-2)', padding: 10, borderRadius: 10 }}>“{pr.feedback}”</p>}
              <div className="row between">
                <span className="small">{t != null ? <>Score <b>{t}/100</b></> : <span className="muted">Not scored yet</span>}</span>
                <button className={`btn sm${pr.status === 'Pending' ? ' primary' : ''}`} onClick={() => open(pr)}>{pr.status === 'Pending' ? 'Start review' : 'Re-review'}</button>
              </div>
            </div>
          );
        })}
      </div>
      {!shown.length && <div className="card empty">Nothing to show here.</div>}

      {review && p && (
        <Modal title={`Review – ${p.title}`} onClose={() => setReview(null)}>
          <div className="list">
            <div className="list-item small"><b>{p.studentName}</b>
              {p.github && <a href={p.github} target="_blank" rel="noreferrer" style={{ marginLeft: 'auto', color: 'var(--primary)' }} className="row"><GitBranch size={14} /> Open repo</a>}
            </div>
            {p.notes && <div className="list-item small block" style={{ maxHeight: 260, overflowY: 'auto' }}><b>Student’s answer</b><p className="mt-1 whitespace-pre-line" style={{ overflowWrap: 'anywhere', lineHeight: 1.6 }}>{p.notes}</p></div>}
            {RUBRIC.map((r) => (
              <div key={r.key} className="rubric">
                <label className="field">{r.label}
                  <input type="range" min="0" max={r.max} value={review.rubric[r.key]} onChange={(e) => setReview({ ...review, rubric: { ...review.rubric, [r.key]: Number(e.target.value) } })} />
                </label>
                <b className="small" style={{ textAlign: 'right' }}>{review.rubric[r.key]} / {r.max}</b>
              </div>
            ))}
            <div className="row between" style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}><b>Total</b><b>{total(review.rubric)} / 100</b></div>
            <label className="field">Feedback for the student
              <textarea className="input" rows={4} value={review.feedback} onChange={(e) => setReview({ ...review, feedback: e.target.value })} placeholder="Strengths, gaps, next steps…" />
            </label>
            <div className="row">
              <button className="btn danger" disabled={!review.feedback.trim()} onClick={() => decide('Changes Requested')}>Request changes</button>
              <button className="btn primary" style={{ flex: 1 }} onClick={() => decide('Approved')}>Approve</button>
            </div>
            {!review.feedback.trim() && <p className="muted small">Feedback is required to request changes.</p>}
          </div>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
