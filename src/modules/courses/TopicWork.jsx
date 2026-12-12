// Exercise (self-checked) and assignment (sent to the trainer) tabs of a topic page.
import { useState } from 'react';
import { CheckCircle2, Save, Send } from 'lucide-react';
import { StatusBadge } from '../../components/common/ui.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { isUrl } from '../../utils/validation.js';
import { useSubmissions } from '../submissions/useSubmissions.js';

export function ExerciseTab({ topic, onToast }) {
  const st = useStudent();
  const saved = st.topicWork[topic.id]?.exercise;
  const [text, setText] = useState(saved?.text ?? '');
  const [checks, setChecks] = useState(saved?.checks ?? []);
  const { task, checks: list } = topic.exercise;
  const done = text.trim().length >= 20 && checks.length === list.length;
  const save = () => {
    st.saveTopicWork(topic.id, 'exercise', { text, checks, done }, saved?.done ? 0 : 10);
    onToast(done ? 'Exercise completed' : 'Draft saved');
  };
  return (
    <div className="list">
      <p style={{ lineHeight: 1.7 }}>{task}</p>
      <label className="field">Your work<textarea className="input" rows={7} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your answer here…" /></label>
      <fieldset className="m-0 border-0 p-0">
        <legend className="small mb-2 font-semibold">Check your own work</legend>
        {list.map((c) => (
          <label key={c} className="row small" style={{ padding: '4px 0' }}>
            <input type="checkbox" checked={checks.includes(c)} onChange={() => setChecks((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]))} /> {c}
          </label>
        ))}
      </fieldset>
      <div className="row wrap">
        <button className="btn primary" onClick={save} disabled={!text.trim()}><Save size={16} /> {done ? 'Save as completed' : 'Save draft'}</button>
        {saved?.done && <span className="badge green">Completed</span>}
      </div>
    </div>
  );
}

export function AssignmentTab({ topic, onToast }) {
  const st = useStudent();
  const sub = useSubmissions();
  const saved = st.topicWork[topic.id]?.assignment;
  const review = sub.reviewOf('topic', topic.id);
  const [text, setText] = useState(saved?.text ?? '');
  const [link, setLink] = useState(saved?.link ?? '');
  const [error, setError] = useState('');
  const a = topic.assignment;
  const locked = review?.status === 'Approved';

  const submit = (e) => {
    e.preventDefault();
    if (text.trim().length < 50) return setError('Write at least 50 characters so your trainer has something to review.');
    if (link.trim() && !isUrl(link.trim())) return setError('Enter a valid link starting with https://, or leave it empty.');
    setError('');
    const at = new Date().toISOString().slice(0, 10);
    st.saveTopicWork(topic.id, 'assignment', { text, link: link.trim(), at }, 15);
    sub.submit('topic', topic.id, { title: `${topic.title}: ${a.title}`, tools: ['AI topic assignment'], github: link.trim(), notes: text.trim() });
    onToast('Assignment sent to your trainer');
  };

  return (
    <form className="list" onSubmit={submit} noValidate>
      <div className="row between wrap"><h3>{a.title}</h3>{review ? <StatusBadge status={review.status} /> : saved && <StatusBadge status="Submitted" />}</div>
      <p className="muted" style={{ lineHeight: 1.6 }}>{a.brief}</p>
      <div><b className="small">What to include</b>
        <ul className="m-0 mt-2 list-none space-y-1.5 p-0">{a.deliverables.map((d) => <li key={d} className="small flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0" color="var(--primary)" /> {d}</li>)}</ul>
      </div>
      {review && (
        <div className="list-item small" style={{ display: 'block' }}><b>Trainer feedback{review.score != null && ` · ${review.score}/100`}</b><p className="mt-1">{review.feedback || 'No comment was added.'}</p></div>
      )}
      <label className="field">Your answer<textarea className="input" rows={9} maxLength={8000} disabled={locked} value={text} onChange={(e) => { setText(e.target.value); setError(''); }} /></label>
      <label className="field">Link to a document (optional)<input className="input" type="url" disabled={locked} value={link} onChange={(e) => { setLink(e.target.value); setError(''); }} placeholder="https://" /></label>
      {error && <span className="field-error" role="alert">{error}</span>}
      {!locked && <button className="btn primary" style={{ width: 'fit-content' }}><Send size={16} /> {saved ? 'Submit again' : 'Submit to trainer'}</button>}
    </form>
  );
}
