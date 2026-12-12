// Student assignments: deadline helpers, status pill and the validated submission form.
import { useState } from 'react';
import { Modal } from '../../components/common/ui.jsx';

export const todayIso = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
export const daysLeft = (due) => Math.round((new Date(due + 'T00:00') - new Date(todayIso() + 'T00:00')) / 864e5);

export function AssignmentStatus({ a }) {
  if (a.status === 'graded') return <span className="badge green">Graded · {a.marks}/{a.maxMarks}</span>;
  if (a.status === 'submitted') return <span className="badge blue">Submitted</span>;
  const d = daysLeft(a.due);
  if (d < 0) return <span className="badge red">Overdue</span>;
  if (d <= 3) return <span className="badge yellow">{d === 0 ? 'Due today' : `Due in ${d}d`}</span>;
  return <span className="badge">Pending</span>;
}

const MAX_FILE = 10 * 1024 * 1024;

export function SubmitAssignmentModal({ assignment, onClose, onSubmit }) {
  const [answer, setAnswer] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!file && answer.trim().length < 10) return setError('Write at least 10 characters or attach a file');
    if (file && file.size > MAX_FILE) return setError('File must be under 10 MB');
    onSubmit({ answer: answer.trim(), fileName: file?.name });
  };

  return (
    <Modal title={`Submit: ${assignment.title}`} onClose={onClose}>
      <form className="list" onSubmit={submit} noValidate>
        <p className="muted small">{assignment.brief}</p>
        <label className="field">Your answer / notes
          <textarea className="input" rows={5} value={answer} onChange={(e) => { setAnswer(e.target.value); setError(''); }} placeholder="Paste your answer, queries or a link to your work…" aria-invalid={!!error} />
        </label>
        <label className="field">Attach file (optional)<input className="input" type="file" onChange={(e) => { setFile(e.target.files[0] || null); setError(''); }} /></label>
        {error && <span className="field-error">{error}</span>}
        <button className="btn primary">Submit</button>
      </form>
    </Modal>
  );
}
