import { useState } from 'react';
import { ExternalLink, GitBranch } from 'lucide-react';
import { PageHead, Modal, StatusBadge, Toast } from '../../components/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { initials } from '../../utils/format.js';

const RUBRIC = [
  { key: 'code', label: 'Code / workbook quality', max: 30 },
  { key: 'insight', label: 'Analysis & insights', max: 40 },
  { key: 'presentation', label: 'Presentation & storytelling', max: 30 },
];
const total = (r) => (r ? RUBRIC.reduce((s, x) => s + Number(r[x.key] || 0), 0) : null);

export default function ProjectReviews() {
  const { projects, student, batch, update } = useTrainer();
  const [tab, setTab] = useState('Pending');
  const [review, setReview] = useState(null);
  const [toast, setToast] = useState('');

  const shown = projects.filter((p) => tab === 'All' || p.status === tab);
  const counts = (s) => projects.filter((p) => p.status === s).length;

  const open = (p) => setReview({ id: p.id, rubric: p.rubric ?? { code: 20, insight: 28, presentation: 20 }, feedback: p.feedback ?? '' });
  const decide = (status) => {
    // TODO: POST /api/trainer/projects/:id/review
    update('projects', review.id, { status, rubric: review.rubric, feedback: review.feedback });
    setToast(status === 'Approved' ? 'Project approved' : 'Changes requested from student');
    setReview(null);
  };
  const p = review && projects.find((x) => x.id === review.id);

  return (
    <>
      <PageHead title="Project Reviews" subtitle="Score capstone projects with a rubric and send feedback">
        <div className="tabs">
          {['Pending', 'Changes Requested', 'Approved', 'All'].map((t) => (
            <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}{t !== 'All' && <span className="muted"> · {counts(t)}</span>}</button>
          ))}
        </div>
      </PageHead>

      <div className="grid g-2">
        {shown.map((pr) => {
          const st = student(pr.studentId);
          const t = total(pr.rubric);
          return (
            <div key={pr.id} className="card stack" style={{ gap: 12 }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div className="row">
                  <div className="avatar">{initials(st?.name)}</div>
                  <div><h3 style={{ fontSize: 16 }}>{pr.title}</h3><div className="muted small">{st?.name} · {batch(st?.batchId)?.name}</div></div>
                </div>
                <StatusBadge status={pr.status} />
              </div>
              <div className="row wrap">{pr.tools.map((x) => <span key={x} className="badge blue">{x}</span>)}</div>
              <div className="row between small">
                <a href={pr.github} target="_blank" rel="noreferrer" className="row" style={{ gap: 6, color: 'var(--primary)' }}><GitBranch size={14} /> Repository <ExternalLink size={12} /></a>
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
      {!shown.length && <div className="card empty">No projects in this view. 🎉</div>}

      {review && p && (
        <Modal title={`Review – ${p.title}`} onClose={() => setReview(null)}>
          <div className="list">
            <div className="list-item small"><b>{student(p.studentId)?.name}</b>
              <a href={p.github} target="_blank" rel="noreferrer" style={{ marginLeft: 'auto', color: 'var(--primary)' }} className="row"><GitBranch size={14} /> Open repo</a>
            </div>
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
              <button className="btn primary" style={{ flex: 1 }} onClick={() => decide('Approved')}>Approve project</button>
            </div>
            {!review.feedback.trim() && <p className="muted small">Feedback is required to request changes.</p>}
          </div>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
