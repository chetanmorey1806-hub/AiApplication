import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Compass, Download, Grid3x3, LineChart as LineIcon, TriangleAlert } from 'lucide-react';
import { PageHead, StatCard } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { Meter, SourceBadge, SourceNote, TabBar } from '../../components/common/Learning.jsx';
import { ChartCard, SkillRadar, TrendLine } from '../../components/charts/Charts.jsx';
import PracticeQuiz from '../../modules/quizzes/PracticeQuiz.jsx';
import useTabParam from '../../hooks/useTabParam.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { assessmentQuestions } from '../../modules/assessment/questionBank.js';
import { careerMatches, skillMatrix, topicById, weakTopics } from '../../modules/assessment/skills.js';
import { downloadText } from '../../modules/data-analytics/datasets.js';

const tone = { Strong: 'green', Developing: 'yellow', 'Needs work': 'red', 'Not assessed': '' };

function Assessment() {
  const st = useStudent();
  const [seed, setSeed] = useState(null);
  const [done, setDone] = useState(null);
  const questions = useMemo(() => (seed === null ? [] : assessmentQuestions(seed)), [seed]);
  if (seed === null) return (
    <div className="card"><EmptyState icon={Compass} title="Find your starting level" text="18 questions, two from each of nine skill areas. It takes about 10 minutes and there is no time limit. Your answers build your skill matrix and roadmap." action={<button className="btn primary" onClick={() => setSeed(Date.now())}>{st.counters.assessment ? 'Take it again' : 'Start assessment'}</button>} /></div>
  );
  return (
    <div className="list">
      {done && <div className="list-item between wrap" role="status"><span><b>Saved: {done.score}/{done.total}.</b> Your skill matrix is up to date.</span><Link className="btn sm primary" to="/student/skills?tab=matrix">See my skills <ArrowRight size={14} /></Link></div>}
      <PracticeQuiz key={seed} questions={questions} onFinish={(score, total, answers) => { st.recordAnswers(answers); st.track('assessment', 10); st.recordQuiz({ quizId: 'assessment', title: 'Skill assessment', score, total }); setDone({ score, total }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
    </div>
  );
}

export default function Skills() {
  const st = useStudent();
  const [tab, setTab] = useTabParam(['assessment', 'matrix', 'weak', 'report', 'careers'], st.counters.assessment ? 'matrix' : 'assessment');
  const matrix = useMemo(() => skillMatrix(st.mastery), [st.mastery]);
  const weak = useMemo(() => weakTopics(st.mastery), [st.mastery]);
  const careers = useMemo(() => careerMatches(st.mastery), [st.mastery]);
  const answered = matrix.reduce((a, s) => a + s.answered, 0); const correct = matrix.reduce((a, s) => a + s.correct, 0);
  const trend = [...st.quizAttempts].reverse().slice(-12).map((a, i) => ({ n: `#${i + 1}`, score: Math.round((a.score / a.total) * 100) }));
  const report = () => downloadText('skill_report.csv', ['Skill,Level,Accuracy %,Questions answered', ...matrix.map((s) => `${s.name},${s.level},${s.answered ? s.pct : ''},${s.answered}`), '', 'Weak topic,Accuracy %', ...weak.map((w) => `${w.topic.title},${w.pct}`)].join('\n'));
  return (
    <>
      <PageHead title="My Skills" subtitle="Measure what you know, find weak topics and plan what to learn next"><SourceBadge kind="rules" /></PageHead>
      <TabBar tabs={[['assessment', 'Assessment', Compass], ['matrix', 'Skill matrix', Grid3x3], ['weak', `Weak topics${weak.length ? ` (${weak.length})` : ''}`, TriangleAlert], ['report', 'Performance', LineIcon], ['careers', 'Career matches', Briefcase]]} value={tab} onChange={setTab} />
      {tab === 'assessment' && <Assessment />}
      {tab === 'matrix' && (!answered ? <div className="card"><EmptyState icon={Compass} title="No results yet" text="Take the assessment or any quiz to fill your skill matrix." action={<button className="btn primary" onClick={() => setTab('assessment')}>Go to assessment</button>} /></div> : (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="card list" style={{ gap: 18 }}>{matrix.map((s) => <Meter key={s.id} label={<span className="row">{s.name} <span className={`badge ${tone[s.level]}`}>{s.level}</span></span>} pct={s.pct} text={s.answered ? `${s.pct}%` : '–'} hint={`${s.correct} of ${s.answered} answers correct`} />)}</div>
          <ChartCard title="Skill radar" extra={<span className="muted small">% correct</span>}><SkillRadar data={matrix.map((s) => ({ skill: s.short, v: s.pct }))} color="var(--c7)" height={320} /></ChartCard>
        </div>
      ))}
      {tab === 'weak' && (weak.length ? <div className="grid gap-4 md:grid-cols-2">{weak.map(({ topic, pct, c, n }) => (
        <div key={topic.id} className="card list"><div className="row between"><b>{topic.icon} {topic.title}</b><span className="badge red">{pct}% correct</span></div><p className="muted small">{c} of {n} answers were right. Read the lesson again, then practise with hints.</p>
          <div className="row wrap"><Link className="btn sm primary" to={topic.path}>Open lesson</Link><Link className="btn sm" to={`/student/study-tools?tab=quiz&topic=${topic.id}`}>Practice quiz</Link><Link className="btn sm" to={`/student/planner?tab=revision&add=${topic.id}`}>Plan revision</Link></div></div>))}</div>
        : <div className="card"><EmptyState icon={TriangleAlert} title="No weak topics found" text={answered ? 'A topic appears here after at least two answers with less than 60% correct.' : 'Answer some quiz questions first.'} /></div>)}
      {tab === 'report' && (
        <>
          <div className="grid g-4"><StatCard label="Accuracy" value={answered ? `${Math.round((correct / answered) * 100)}%` : '–'} hint={`${answered} answers`} /><StatCard label="Strong skills" value={matrix.filter((s) => s.level === 'Strong').length} hint={`of ${matrix.length} areas`} /><StatCard label="Weak topics" value={weak.length} /><StatCard label="Quizzes taken" value={st.quizAttempts.length} /></div>
          <div className="grid g-2 mt"><ChartCard title="Quiz results over time" extra={<span className="muted small">% per attempt</span>}><TrendLine data={trend} x="n" y="score" domain={[0, 100]} color="var(--c1)" empty="Take a quiz to see your trend" /></ChartCard>
            <div className="card"><div className="card-head"><h3>Summary</h3><button className="btn sm" onClick={report}><Download size={14} /> CSV</button></div><div className="table-wrap"><table className="table"><thead><tr><th>Skill</th><th>Level</th><th style={{ textAlign: 'right' }}>Accuracy</th></tr></thead><tbody>{matrix.map((s) => <tr key={s.id}><td>{s.name}</td><td><span className={`badge ${tone[s.level]}`}>{s.level}</span></td><td style={{ textAlign: 'right' }}>{s.answered ? `${s.pct}%` : '–'}</td></tr>)}</tbody></table></div></div></div>
        </>
      )}
      {tab === 'careers' && (
        <>
          <SourceNote kind="rules">Fit is the weighted average of your quiz accuracy in the skills a role needs. Skills you have not been tested in count as zero, so a low number may only mean “not tested yet”.</SourceNote>
          <div className="grid gap-4 md:grid-cols-2">{careers.map((c) => (
            <div key={c.role} className="card list"><div className="row between"><h3 style={{ fontSize: 17 }}>{c.role}</h3><b>{c.fit}%</b></div><div className="progress"><span style={{ width: `${c.fit}%` }} /></div><p className="muted small">{c.about}</p>
              {c.gaps.length > 0 && <p className="small"><b>Work on:</b> {c.gaps.map((g, i) => <span key={g.id}>{i > 0 && ', '}<Link style={{ color: 'var(--primary)' }} to={(g.topics.map(topicById).find((t) => !st.topicsDone.includes(t.id)) ?? topicById(g.topics[0])).path}>{g.name}</Link></span>)}</p>}
              <Link className="btn sm w-fit" to="/student/roadmaps?tab=careers">Career roadmaps</Link></div>))}</div>
        </>
      )}
    </>
  );
}
