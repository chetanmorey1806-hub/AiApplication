import { useEffect, useState } from 'react';
import { Clock, ClipboardCheck, ArrowRight, RotateCcw } from 'lucide-react';
import { PageHead } from '../../components/ui.jsx';
import { quizzes } from '../../data/mock.js';

function QuizRunner({ quiz, onExit }) {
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

  if (submitted) {
    const pct = Math.round((score / quiz.questions.length) * 100);
    return (
      <div className="card">
        <div className="row between wrap">
          <div><h3>{quiz.title} – Result</h3><p className="muted small">Automatically evaluated · saved to quiz_attempts</p></div>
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
        {q.options.map((o, i) => (
          <button key={o} className={`option ${answers[idx] === i ? 'selected' : ''}`} onClick={() => setAnswers({ ...answers, [idx]: i })}>{o}</button>
        ))}
      </div>
      <div className="row between mt">
        <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Previous</button>
        {idx < quiz.questions.length - 1
          ? <button className="btn primary" onClick={() => setIdx(idx + 1)}>Next <ArrowRight size={16} /></button>
          : <button className="btn primary" onClick={() => setSubmitted(true)}>Submit exam</button>}
      </div>
    </div>
  );
}

export default function Quizzes() {
  const [active, setActive] = useState(null);
  if (active) return (<><PageHead title={active.title} subtitle={`${active.course} · ${active.type}`}><button className="btn" onClick={() => setActive(null)}><RotateCcw size={16} /> Exit</button></PageHead><QuizRunner quiz={active} onExit={() => setActive(null)} /></>);

  return (
    <>
      <PageHead title="Quiz & Examination" subtitle="MCQ, True/False and coding questions with timed exams and instant results" />
      <div className="grid g-3">
        {quizzes.map((qz) => (
          <div key={qz.id} className="card">
            <div className="row between"><span className="badge blue">{qz.course}</span><span className="badge">{qz.type}</span></div>
            <h3 style={{ margin: '14px 0 6px' }}>{qz.title}</h3>
            <div className="row muted small" style={{ gap: 14, marginBottom: 16 }}>
              <span className="row" style={{ gap: 4 }}><ClipboardCheck size={14} /> {qz.questions.length} questions</span>
              <span className="row" style={{ gap: 4 }}><Clock size={14} /> {qz.duration} min</span>
            </div>
            <button className="btn primary" style={{ width: '100%' }} onClick={() => setActive(qz)}>Start quiz</button>
          </div>
        ))}
      </div>
    </>
  );
}
