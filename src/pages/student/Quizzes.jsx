import { useEffect, useRef, useState } from 'react';
import { Clock, ClipboardCheck, ArrowRight, RotateCcw, Trophy, Search } from 'lucide-react';
import { PageHead } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { quizzes as baseQuizzes } from '../../data/mock.js';
import { aiTopics } from '../../modules/ai-learning/topics.js';
import { useShared } from '../../services/sharedContent.js';
import { analyticsTopics } from '../../modules/data-analytics/topics.js';

// Module exams are generated from the topic practice banks.
const exam = (id, title, course, topics, duration, per) => ({ id, title, course, type: 'Module Exam', duration, questions: topics.flatMap((t) => t.practice.slice(0, per).map((q) => ({ ...q, topicId: t.id }))) });
const builtIn = [
  ...baseQuizzes,
  exam('ai-exam', 'AI Fundamentals – Module Exam', 'AI Learning', aiTopics, 20, 1),
  exam('da-exam', 'Data Analytics – Module Exam', 'Data Analytics', analyticsTopics, 20, 2),
  ...analyticsTopics.slice(0, 4).map((t) => ({ id: `t-${t.id}`, title: `${t.title} – Topic Test`, course: t.title, type: 'Topic Test', duration: 4, questions: t.practice.map((q) => ({ ...q, topicId: t.id })) })),
];

function QuizRunner({ quiz, onExit }) {
  const st = useStudent();
  const recorded = useRef(false);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [left, setLeft] = useState(quiz.duration * 60);

  useEffect(() => {
    if (submitted) return;
    if (left <= 0) { setSubmitted(true); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, submitted]);

  const score = quiz.questions.filter((q, i) => answers[i] === q.answer).length;
  const q = quiz.questions[idx];

  useEffect(() => {
    if (submitted && !recorded.current) {
      recorded.current = true;
      st.recordAnswers(quiz.questions.map((x, i) => ({ topicId: x.topicId, ok: answers[i] === x.answer })));
      st.recordQuiz({ quizId: quiz.id, title: quiz.title, score, total: quiz.questions.length });
    }
  }, [submitted]); // eslint-disable-line react-hooks/exhaustive-deps

  if (submitted) {
    const pct = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="card">
        <div className="row between wrap">
          <div><h3>{quiz.title} – Result</h3><p className="muted small">Automatically evaluated · saved to your attempt history</p></div>
          <div style={{ fontSize: 36, fontWeight: 700, color: pct >= 60 ? 'var(--success)' : 'var(--danger)' }}>{score}/{quiz.questions.length} ({pct}%)</div>
        </div>
        <div className="list mt">
          {quiz.questions.map((qq, i) => (
            <div key={i} className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', borderColor: answers[i] === qq.answer ? 'var(--success)' : 'var(--danger)' }}>
              <b className="small">{i + 1}. {qq.q}</b>
              <span className="small">Your answer: {answers[i] !== undefined ? qq.options[answers[i]] : '—'} · Correct: <b style={{ color: 'var(--success)' }}>{qq.options[qq.answer]}</b></span>
              <span className="muted small">💡 {qq.explain}</span>
            </div>
          ))}
        </div>
        <div className="row mt"><button className="btn" onClick={onExit}>Back to quizzes</button></div>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 760 }}>
      <div className="row between">
        <span className="muted small">Question {idx + 1} of {quiz.questions.length}</span>
        <span className={`badge ${left < 60 ? 'red' : 'blue'}`}><Clock size={12} /> {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
      </div>
      <div className="progress" style={{ margin: '12px 0 20px' }}><span style={{ width: `${((idx + 1) / quiz.questions.length) * 100}%` }} /></div>
      <h3 style={{ marginBottom: 16 }}>{q.q}</h3>
      <div className="list">
        <div className="row wrap small" style={{ gap: 6, marginTop: -6, marginBottom: 6 }}>
          {quiz.questions.map((_, i) => <button key={i} type="button" onClick={() => setIdx(i)} className={`btn sm ${i === idx ? 'primary' : ''}`} style={{ minWidth: 34, padding: '4px 8px', opacity: answers[i] !== undefined || i === idx ? 1 : 0.6 }} aria-label={`Question ${i + 1}`}>{i + 1}</button>)}
        </div>
        {q.options.map((o, i) => (
          <button key={o} className={`option ${answers[idx] === i ? 'selected' : ''}`} onClick={() => setAnswers({ ...answers, [idx]: i })}>{o}</button>
        ))}
      </div>
      <div className="row between mt">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Previous</button>
        {idx < quiz.questions.length - 1
          ? <button className="btn primary" onClick={() => setIdx(idx + 1)}>Next <ArrowRight size={16} /></button>
          : <button className="btn primary" onClick={() => { if (Object.keys(answers).length < quiz.questions.length && !confirm(`${quiz.questions.length - Object.keys(answers).length} question(s) unanswered. Submit anyway?`)) return; setSubmitted(true); }}>Submit exam</button>}
      </div>
    </div>
  );
}

export default function Quizzes() {
  const st = useStudent();
  const { quizzes: fromTrainers } = useShared();
  const quizzes = [...fromTrainers.filter((x) => x.status === 'Approved'), ...builtIn];
  const [active, setActive] = useState(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  if (active) return (<><PageHead title={active.title} subtitle={`${active.course} · ${active.type}`}><button className="btn" onClick={() => setActive(null)}><RotateCcw size={16} /> Exit</button></PageHead><QuizRunner quiz={active} onExit={() => setActive(null)} /></>);

  const best = (id) => st.quizAttempts.filter((a) => a.quizId === id).reduce((b, a) => Math.max(b, Math.round((a.score / a.total) * 100)), -1);
  const list = quizzes.filter((z) => (type === 'all' || z.type === type) && `${z.title} ${z.course}`.toLowerCase().includes(q.trim().toLowerCase()));
  const types = [...new Set(quizzes.map((z) => z.type))];

  return (
    <>
      <PageHead title="Quiz & Examination" subtitle="Topic tests and timed module exams with instant scoring and explanations" />
      <div className="toolbar">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input" style={{ paddingLeft: 36 }} placeholder="Search quizzes…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search quizzes" />
        </div>
        <select className="input sel-sm" value={type} onChange={(e) => setType(e.target.value)} aria-label="Quiz type"><option value="all">All types</option>{types.map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      {list.length === 0 && <div className="card"><EmptyState icon={ClipboardCheck} title="No quizzes match" /></div>}
      <div className="grid g-3">
        {list.map((qz) => {
          const b = best(qz.id);
          return (
            <div key={qz.id} className="card hover-lift flex flex-col">
              <div className="row between"><span className="badge blue">{qz.course}</span><span className="badge">{qz.type}</span></div>
              <h3 style={{ margin: '14px 0 6px' }}>{qz.title}</h3>
              <div className="row muted small wrap" style={{ gap: 14, marginBottom: 16 }}>
                <span className="row" style={{ gap: 4 }}><ClipboardCheck size={14} /> {qz.questions.length} questions</span>
                <span className="row" style={{ gap: 4 }}><Clock size={14} /> {qz.duration} min</span>
                {b >= 0 && <span className="row" style={{ gap: 4, color: b >= 60 ? 'var(--success)' : 'var(--warning)' }}><Trophy size={14} /> Best {b}%</span>}
              </div>
              <button className="btn primary mt-auto" style={{ width: '100%' }} onClick={() => setActive(qz)}>{b >= 0 ? 'Retake quiz' : 'Start quiz'}</button>
            </div>
          );
        })}
      </div>
      <div className="st-section-title"><h3>Attempt history</h3><span className="muted small">{st.quizAttempts.length} attempts</span></div>
      <div className="card">
        {st.quizAttempts.length === 0 ? <EmptyState icon={Trophy} title="No attempts yet" text="Your quiz scores will appear here." /> : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Quiz</th><th>Score</th><th>Result</th><th>Date</th></tr></thead>
              <tbody>{st.quizAttempts.slice(0, 15).map((a) => {
                const pct = Math.round((a.score / a.total) * 100);
                return <tr key={a.at}><td>{a.title}</td><td>{a.score}/{a.total} ({pct}%)</td><td><span className={`badge ${pct >= 60 ? 'green' : 'red'}`}>{pct >= 60 ? 'Passed' : 'Try again'}</span></td><td className="muted small">{new Date(a.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td></tr>;
              })}</tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
