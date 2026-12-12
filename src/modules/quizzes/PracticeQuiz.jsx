import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

/**
 * Multiple-choice practice set with instant scoring.
 * questions: [{ q, options, answer, explain, topicId? }]
 * onFinish(score, total, answers: [{ topicId, ok }])
 */
export default function PracticeQuiz({ questions, onFinish, lastResult }) {
  const [picked, setPicked] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const score = questions.reduce((s, q, i) => s + (picked[i] === q.answer ? 1 : 0), 0);
  const allAnswered = Object.keys(picked).length === questions.length;

  const submit = () => { setSubmitted(true); onFinish?.(score, questions.length, questions.map((q, i) => ({ topicId: q.topicId, ok: picked[i] === q.answer }))); };
  const retry = () => { setPicked({}); setSubmitted(false); };

  return (
    <div className="list">
      {lastResult && !submitted && (
        <div className="list-item small">Last attempt: <b>{lastResult.score}/{lastResult.total}</b> on {new Date(lastResult.at).toLocaleDateString('en-IN')}</div>
      )}
      {questions.map((q, i) => (
        <div key={q.q} className="card" style={{ padding: 16 }}>
          <b className="small">Q{i + 1}. {q.q}</b>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.options.map((o, j) => {
              const state = submitted ? (j === q.answer ? 'correct' : picked[i] === j ? 'wrong' : '') : picked[i] === j ? 'selected' : '';
              return (
                <button key={o} type="button" disabled={submitted} className={`option small ${state}`} onClick={() => setPicked({ ...picked, [i]: j })} aria-pressed={picked[i] === j}>
                  {o}
                </button>
              );
            })}
          </div>
          {submitted && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="small mt-3 flex items-start gap-2" style={{ color: picked[i] === q.answer ? 'var(--success)' : 'var(--danger)' }}>
              {picked[i] === q.answer ? <CheckCircle2 size={16} className="shrink-0" /> : <XCircle size={16} className="shrink-0" />}
              <span className="text-ink">{q.explain}</span>
            </motion.p>
          )}
        </div>
      ))}
      {!submitted ? (
        <button className="btn primary" disabled={!allAnswered} onClick={submit}>{allAnswered ? 'Check answers' : `Answer all ${questions.length} questions`}</button>
      ) : (
        <div className="list-item between">
          <b>Score: {score}/{questions.length} ({Math.round((score / questions.length) * 100)}%)</b>
          <button className="btn sm" onClick={retry}><RotateCcw size={14} /> Try again</button>
        </div>
      )}
    </div>
  );
}
