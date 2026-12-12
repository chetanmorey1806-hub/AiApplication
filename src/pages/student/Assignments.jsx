import { useState } from 'react';
import { CalendarClock, Upload, MessageSquare, CheckCircle2, Clock, AlertTriangle, FileText } from 'lucide-react';
import { PageHead, StatCard, Toast } from '../../components/common/ui.jsx';
import { AssignmentStatus, SubmitAssignmentModal, daysLeft } from '../../modules/assignments/assignments.jsx';
import { useAssignments } from '../../modules/submissions/useClasswork.js';
import { studentCourses } from '../../data/studentData.js';

export default function Assignments() {
  const { assignments, submit: send } = useAssignments();
  const [tab, setTab] = useState('pending');
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState('');

  const list = assignments.filter((a) => tab === 'all' || a.status === tab).sort((a, b) => a.due.localeCompare(b.due));
  const count = (s) => assignments.filter((a) => a.status === s).length;
  const graded = assignments.filter((a) => a.status === 'graded');
  const avg = graded.length ? Math.round(graded.reduce((s, a) => s + (a.marks / a.maxMarks) * 100, 0) / graded.length) : 0;

  const submit = ({ answer, fileName }) => {
    send(open, { answer, fileName });
    setOpen(null);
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
                <div className="row wrap"><span className="muted small row" style={{ gap: 4 }}><CalendarClock size={14} /> Due {a.due}</span><AssignmentStatus a={a} /></div>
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
                  {a.answer && <span style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{a.answer}</span>}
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

      {open && <SubmitAssignmentModal assignment={open} onClose={() => setOpen(null)} onSubmit={submit} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
