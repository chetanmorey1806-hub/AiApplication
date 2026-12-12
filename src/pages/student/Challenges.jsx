import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarDays, CheckCircle2, ClipboardCheck, Flame, ListTodo, Send } from 'lucide-react';
import { PageHead, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { TabBar } from '../../components/common/Learning.jsx';
import PracticeQuiz from '../../modules/quizzes/PracticeQuiz.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import useTabParam from '../../hooks/useTabParam.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { bank, rng, shuffle } from '../../modules/assessment/questionBank.js';
import { allTopics, topicById, weakTopics } from '../../modules/assessment/skills.js';
import { useSubmissions } from '../../modules/submissions/useSubmissions.js';
import { useShared } from '../../services/sharedContent.js';

const local = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mondayOf = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return local(d); };

function TrainerChallenge({ c, onToast }) {
  const sub = useSubmissions(); const st = useStudent();
  const saved = sub.submissionOf('challenge', c.id); const review = sub.reviewOf('challenge', c.id);
  const [text, setText] = useState(saved?.notes ?? '');
  const t = topicById(c.topicId); const over = c.end < local(new Date());
  const submit = (e) => { e.preventDefault(); sub.submit('challenge', c.id, { title: `Weekly challenge: ${c.title}`, tools: ['Weekly challenge'], github: '', notes: text.trim() }); if (!saved) st.track('weekly', 15); onToast('Sent to your trainer'); };
  return (
    <form className="card list" onSubmit={submit}>
      <div className="row between wrap"><h3 style={{ fontSize: 17 }}>{c.title}</h3>{review ? <StatusBadge status={review.status} /> : saved ? <StatusBadge status="Submitted" /> : over ? <span className="badge">Ended</span> : <span className="badge blue">until {c.end}</span>}</div>
      <p className="small" style={{ lineHeight: 1.6 }}>{c.brief}</p><p className="muted small">By {c.author}{t && <> · Topic: <Link to={t.path} style={{ color: 'var(--primary)' }}>{t.title}</Link></>}</p>
      {review && <div className="list-item small block"><b>Feedback · {review.score}/100</b><p className="mt-1">{review.feedback || 'No comment was added.'}</p></div>}
      <label className="field">Your answer<textarea className="input" rows={4} required minLength={20} maxLength={3000} disabled={over || review?.status === 'Approved'} value={text} onChange={(e) => setText(e.target.value)} /></label>
      {!over && review?.status !== 'Approved' && <button className="btn primary w-fit"><Send size={15} /> {saved ? 'Update answer' : 'Submit'}</button>}
    </form>
  );
}

export default function Challenges() {
  const st = useStudent();
  const { challenges } = useShared();
  const [tab, setTab] = useTabParam(['today', 'week', 'trainer']);
  const [done, setDone] = usePersisted('daily_v1', {}); // date -> { quiz: { score, total }, tasks: [] }
  const [weekly, setWeekly] = usePersisted('weekly_v1', {}); // monday -> { score, total, at }
  const [toast, setToast] = useState('');
  const today = local(new Date()); const week = mondayOf();
  const d = done[today] ?? { tasks: [] };
  const setDay = (patch) => setDone((s) => ({ ...s, [today]: { tasks: [], ...s[today], ...patch } }));

  const dailyQ = useMemo(() => shuffle(bank, rng(`day-${today}`)).slice(0, 3), [today]);
  const weeklyQ = useMemo(() => { const r = rng(`week-${week}`); return shuffle(bank, r).slice(0, 15); }, [week]);
  // Tasks stay fixed for the day: they are chosen once and saved.
  const tasks = useMemo(() => {
    if (d.plan) return d.plan.map(topicById).filter(Boolean);
    const weak = weakTopics(st.mastery).map((w) => w.topic); const next = allTopics.filter((t) => !st.topicsDone.includes(t.id));
    return [...new Set([weak[0], next.find((t) => t.track === 'AI'), next.find((t) => t.track === 'Data Analytics')].filter(Boolean))].slice(0, 2);
  }, [today]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = [
    ...tasks.map((t) => ({ id: `read-${t.id}`, label: `Study “${t.title}” (${t.minutes} min)`, to: t.path })),
    { id: 'code', label: 'Solve one exercise in a coding lab', to: '/student/code-playground' },
    { id: 'cards', label: 'Review 10 flashcards', to: '/student/study-tools?tab=flashcards' },
  ];
  const toggle = (id) => setDay({ plan: tasks.map((t) => t.id), tasks: d.tasks.includes(id) ? d.tasks.filter((x) => x !== id) : [...d.tasks, id] });
  const open = challenges.filter((c) => c.status === 'Approved' && c.start <= today).sort((a, b) => b.end.localeCompare(a.end));
  const last7 = Array.from({ length: 7 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); return local(x); });

  return (
    <>
      <PageHead title="Challenges" subtitle="A short task every day and a test every week"><span className="badge blue row" style={{ gap: 4 }}><Flame size={14} /> {st.streak}-day streak</span></PageHead>
      <TabBar tabs={[['today', 'Today', ListTodo], ['week', 'Weekly test', ClipboardCheck], ['trainer', `From trainers (${open.length})`, CalendarDays]]} value={tab} onChange={setTab} />
      {tab === 'today' && (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,1fr)]">
          <div className="card"><h3>Daily challenge</h3><p className="muted small mb-4 mt-1">Three questions. New ones appear at midnight. Solve two or more to complete the day.</p>
            <PracticeQuiz key={today} questions={dailyQ} lastResult={d.quiz} onFinish={(score, total, answers) => { st.recordAnswers(answers); if (score >= 2 && !(d.quiz?.score >= 2)) { st.track('daily', 5); setToast('Daily challenge solved'); } setDay({ quiz: { score: Math.max(score, d.quiz?.score ?? 0), total, at: new Date().toISOString() } }); }} /></div>
          <div className="list">
            <div className="card"><h3 className="mb-3" style={{ fontSize: 16 }}>Tasks for today</h3><div className="list">{list.map((t) => <div key={t.id} className="list-item small"><input type="checkbox" checked={d.tasks.includes(t.id)} onChange={() => toggle(t.id)} aria-label={t.label} /><Link className="flex-1" style={{ textDecoration: d.tasks.includes(t.id) ? 'line-through' : undefined }} to={t.to}>{t.label}</Link></div>)}</div></div>
            <div className="card"><h3 className="mb-3" style={{ fontSize: 16 }}>Last 7 days</h3><div className="row between">{last7.map((x) => { const ok = done[x]?.quiz?.score >= 2; return <div key={x} className="small text-center"><div className="muted">{new Date(`${x}T00:00`).toLocaleDateString('en', { weekday: 'narrow' })}</div>{ok ? <CheckCircle2 size={20} color="var(--success)" aria-label={`${x} solved`} /> : <CalendarCheck size={20} color="var(--muted)" aria-label={`${x} not solved`} />}</div>; })}</div></div>
          </div>
        </div>
      )}
      {tab === 'week' && <div className="card"><h3>Weekly test</h3><p className="muted small mb-4 mt-1">15 mixed questions for the week of {week}. You can repeat it; the best result counts.</p><PracticeQuiz key={week} questions={weeklyQ} lastResult={weekly[week]} onFinish={(score, total, answers) => { st.recordAnswers(answers); st.recordQuiz({ quizId: `week-${week}`, title: `Weekly test ${week}`, score, total }); if (score > (weekly[week]?.score ?? -1)) setWeekly((s) => ({ ...s, [week]: { score, total, at: new Date().toISOString() } })); }} /></div>}
      {tab === 'trainer' && (open.length ? <div className="grid items-start gap-4 lg:grid-cols-2">{open.map((c) => <TrainerChallenge key={c.id} c={c} onToast={setToast} />)}</div> : <div className="card"><EmptyState icon={CalendarDays} title="No challenges right now" text="Your trainers' weekly challenges will appear here." /></div>)}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
