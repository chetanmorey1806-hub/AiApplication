import { useState } from 'react';
import { CalendarClock, Upload, MessageSquare, CheckCircle2, Clock, AlertTriangle, FileText } from 'lucide-react';
import { PageHead, StatCard, Modal, Toast } from '../../components/common/ui.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { studentCourses } from '../../data/studentData.js';

const todayIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const daysLeft = (due) => Math.round((new Date(due + 'T00:00') - new Date(todayIso() + 'T00:00')) / 864e5);

function StatusPill({ a }) {
  if (a.status === 'graded') return <span className="badge green">Graded · {a.marks}/{a.maxMarks}</span>;
  if (a.status === 'submitted') return <span className="badge blue">Submitted</span>;
  const d = daysLeft(a.due);
  if (d < 0) return <span className="badge red">Overdue</span>;
  if (d <= 3) return <span className="badge yellow">Due in {d === 0 ? 'today' : `${d}d`}</span>;
  return <span className="badge">Pending</span>;
}

export default function Assignments() {
  const st = useStudent();
  const [tab, setTab] = useState('pending');
  const [open, setOpen] = useState(null);
  const [answer, setAnswer] = useState('');
  const [file, setFile] = useState(null);
  const [toast, setToast] = useState('');

  const list = st.assignments.filter((a) => tab === 'all' || a.status === tab).sort((a, b) => a.due.localeCompare(b.due));
  const count = (s) => st.assignments.filter((a) => a.status === s).length;
  const graded = st.assignments.filter((a) => a.status === 'graded');
  const avg = graded.length ? Math.round(graded.reduce((s, a) => s + (a.marks / a.maxMarks) * 100, 0) / graded.length) : 0;

  const submit = (e) => {
    e.preventDefault();
    // Saved locally (LocalStorage); swap for a service call when a backend exists.
    st.submitAssignment(open.id, answer, file?.name);
    setOpen(null); setAnswer(''); setFile(null);
    setToast('Assignment submitted to your trainer');
  };

  return (
    <>
      <PageHead title="Assignments" subtitle="Submit your work before the deadline and read your trainer's feedback" />
      <div className="grid g-4">
        <StatCard label="Pending" value={count('pending')} icon={Clock} />
        <StatCard label="Submitted" value={count('submitted')} icon={Upload} hint="Awaiting review" />
        <StatCard label="Graded" value={count('graded')} icon={CheckCircle2} />
        <StatCard label="Average score" value={`${avg}%`} icon={FileText} progress={avg} />
      </div>

      <div className="tabs mt" style={{ marginBottom: 16 }}>
        {[['pending', 'Pending'], ['submitted', 'Submitted'], ['graded', 'Graded'], ['all', 'All']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l} {k !== 'all' && `(${count(k)})`}</button>
        ))}
      </div>

      <div className="list">
        {list.map((a) => {
          const course = studentCourses.find((c) => c.id === a.courseId);
          const d = daysLeft(a.due);
          return (
            <div key={a.id} className="card">
              <div className="row between wrap" style={{ gap: 12 }}>
                <div className="row" style={{ alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 26 }}>{course?.icon}</span>
                  <div>
                    <h3 style={{ fontSize: 17 }}>{a.title}</h3>
                    <div className="muted small" style={{ marginTop: 4 }}>{course?.title} · {a.maxMarks} marks</div>
                  </div>
                </div>
                <div className="row wrap"><span className="muted small row" style={{ gap: 4 }}><CalendarClock size={14} /> Due {a.due}</span><StatusPill a={a} /></div>
              </div>
              <p className="small" style={{ margin: '12px 0', lineHeight: 1.6 }}>{a.brief}</p>
              {a.status === 'pending' && (
                <div className="row wrap">
                  <button className="btn primary sm" onClick={() => setOpen(a)}><Upload size={14} /> Submit assignment</button>
                  {d < 0 && <span className="small row" style={{ color: 'var(--danger)', gap: 4 }}><AlertTriangle size={14} /> Late submissions may lose marks</span>}
                </div>
              )}
              {a.status !== 'pending' && (
                <div className="list-item small" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: 6 }}>
                  <span className="muted">Submitted on {a.submittedAt}{a.fileName ? ` · ${a.fileName}` : ''}</span>
                  {a.answer && <span>{a.answer}</span>}
                </div>
              )}
              {a.feedback && (
                <div className="list-item small mt" style={{ alignItems: 'flex-start', borderColor: 'var(--primary)' }}>
                  <MessageSquare size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
                  <div><b>Trainer feedback</b><p style={{ marginTop: 4 }}>{a.feedback}</p></div>
                </div>
              )}
            </div>
          );
        })}
        {!list.length && <div className="card empty">Nothing here. {tab === 'pending' && 'All caught up 🎉'}</div>}
      </div>

      {open && (
        <Modal title={`Submit: ${open.title}`} onClose={() => setOpen(null)}>
          <form className="list" onSubmit={submit}>
            <p className="muted small">{open.brief}</p>
            <label className="field">Your answer / notes<textarea className="input" rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Paste your answer, queries or a link to your work…" /></label>
            <label className="field">Attach file (optional)<input className="input" type="file" onChange={(e) => setFile(e.target.files[0])} /></label>
            <button className="btn primary" disabled={!answer.trim() && !file}>Submit</button>
          </form>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
