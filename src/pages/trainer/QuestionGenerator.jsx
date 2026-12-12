import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Save, Send, Wand2 } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { SourceNote } from '../../components/common/Learning.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { generateQuiz } from '../../modules/assessment/questionBank.js';
import { allTopics, topicById } from '../../modules/assessment/skills.js';
import { QuestionsEditor, questionsError } from '../../modules/content/editors.jsx';
import { shared } from '../../services/sharedContent.js';

export default function QuestionGenerator() {
  const { user } = useAuth(); const { add } = useTrainer();
  const [params] = useSearchParams();
  const [ids, setIds] = useState([topicById(params.get('topic')) ? params.get('topic') : 'prompt-engineering']);
  const [opt, setOpt] = useState({ count: 5, kinds: 'both', level: 'All' });
  const [quiz, setQuiz] = useState(null); const [error, setError] = useState(''); const [toast, setToast] = useState('');
  const [note, setNote] = useState('');
  const generate = () => {
    const questions = generateQuiz({ ...opt, topicIds: ids, count: Number(opt.count) }).map(({ q, options, answer, explain, topicId }) => ({ q, options, answer, explain, topicId }));
    setError(''); setNote(questions.length < opt.count ? `Only ${questions.length} questions match. Add topics or change the level.` : '');
    setQuiz(questions.length ? { title: ids.length === 1 ? `${topicById(ids[0]).title}: practice quiz` : 'Mixed practice quiz', duration: Math.max(5, questions.length * 2), questions } : null);
  };
  const save = (publish) => {
    const bad = !quiz.title.trim() ? 'Enter a title.' : !quiz.questions.length ? 'Add at least one question.' : !(quiz.duration >= 1 && quiz.duration <= 180) ? 'Duration must be between 1 and 180 minutes.' : questionsError(quiz.questions);
    if (bad) return setError(bad);
    const course = ids.length === 1 ? topicById(ids[0]).title : 'Mixed topics';
    const data = { title: quiz.title.trim(), course, type: 'Practice', duration: Number(quiz.duration), questions: quiz.questions };
    if (publish) shared.save('quizzes', { ...data, author: user.name, status: 'Pending' });
    else add('quizzes', { ...data, passMark: 60, status: 'Draft', attempts: 0, avgScore: 0 });
    setQuiz(null); return setToast(publish ? 'Sent to the admin for approval' : 'Saved as a draft in Quiz Management');
  };
  return (
    <>
      <PageHead title="Question Generator" subtitle="Create practice questions, edit them, and share them with students"><Link className="btn" to="/trainer/quiz-management">Quiz Management</Link></PageHead>
      <SourceNote kind="rules">Questions come from the lesson question bank and from key-term definitions, not from a live AI model. Check each one before you share it.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="card list">
          <fieldset className="m-0 border-0 p-0"><legend className="small mb-2 font-semibold">Topics ({ids.length})</legend><div style={{ maxHeight: 280, overflowY: 'auto' }}>{allTopics.map((t) => <label key={t.id} className="row small py-1"><input type="checkbox" checked={ids.includes(t.id)} onChange={() => setIds((x) => (x.includes(t.id) ? x.filter((y) => y !== t.id) : [...x, t.id]))} /> {t.title}</label>)}</div></fieldset>
          <label className="field">Number of questions<input className="input" type="number" min="1" max="30" value={opt.count} onChange={(e) => setOpt({ ...opt, count: e.target.value })} /></label>
          <label className="field">Type<select className="input" value={opt.kinds} onChange={(e) => setOpt({ ...opt, kinds: e.target.value })}><option value="both">Mixed</option><option value="bank">Understanding</option><option value="terms">Definitions</option></select></label>
          <label className="field">Topic level<select className="input" value={opt.level} onChange={(e) => setOpt({ ...opt, level: e.target.value })}>{['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => <option key={l}>{l}</option>)}</select></label>
          <button className="btn primary" disabled={!ids.length || !(opt.count >= 1 && opt.count <= 30)} onClick={generate}><Wand2 size={15} /> Generate</button>
        </div>
        <div className="card min-w-0">{note && <p className="small mb-3">{note}</p>}{quiz ? <div className="list"><div className="form-grid"><label className="field">Title<input className="input" maxLength={120} value={quiz.title} onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} /></label><label className="field">Minutes<input className="input" type="number" min="1" max="180" value={quiz.duration} onChange={(e) => setQuiz({ ...quiz, duration: e.target.value })} /></label></div><QuestionsEditor questions={quiz.questions} onChange={(questions) => { setQuiz({ ...quiz, questions }); setError(''); }} />{error && <span className="field-error" role="alert">{error}</span>}<div className="row wrap"><button className="btn" onClick={() => save(false)}><Save size={15} /> Save as draft</button><button className="btn primary" onClick={() => save(true)}><Send size={15} /> Send to students (needs approval)</button></div></div> : <EmptyState icon={Wand2} title="No questions yet" text="Choose topics and press Generate." />}</div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
