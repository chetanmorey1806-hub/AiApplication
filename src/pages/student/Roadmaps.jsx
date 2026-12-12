import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, CheckCircle2, Circle, GraduationCap, Map as MapIcon } from 'lucide-react';
import { LevelBadge, PageHead } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { TabBar } from '../../components/common/Learning.jsx';
import useTabParam from '../../hooks/useTabParam.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { careerRoadmaps, learningRoadmaps } from '../../modules/assessment/roadmaps.js';
import { topicById, weakTopics } from '../../modules/assessment/skills.js';
import { projects } from '../../data/mock.js';
import { useShared } from '../../services/sharedContent.js';

function Path({ steps }) {
  const st = useStudent();
  const topics = steps.map(topicById).filter(Boolean);
  const next = topics.find((t) => !st.topicsDone.includes(t.id));
  const done = topics.filter((t) => st.topicsDone.includes(t.id)).length;
  return (
    <>
      <div className="row between small mt-4"><span>{done} of {topics.length} topics</span><b>{Math.round((done / Math.max(1, topics.length)) * 100)}%</b></div>
      <div className="progress mt-1.5"><span style={{ width: `${(done / Math.max(1, topics.length)) * 100}%` }} /></div>
      <ol className="path">{topics.map((t) => { const ok = st.topicsDone.includes(t.id); return (
        <li key={t.id} className={ok ? 'ok' : t === next ? 'next' : ''}><span className="dot">{ok ? <CheckCircle2 size={18} aria-label="Completed" /> : <Circle size={18} />}</span><Link to={t.path} className="min-w-0 flex-1"><b className="small block">{t.title}</b><span className="muted" style={{ fontSize: 12 }}>{t.level} · {t.minutes} min</span></Link></li>); })}</ol>
      {next && <Link className="btn primary mt" to={next.path}>{done ? 'Continue' : 'Start'}: {next.title} <ArrowRight size={15} /></Link>}
    </>
  );
}

export default function Roadmaps() {
  const st = useStudent();
  const { roadmaps } = useShared();
  const [tab, setTab] = useTabParam(['mine', 'learning', 'careers']);
  const trainer = roadmaps.filter((r) => r.status === 'Approved');
  // Personal path: weak topics first, then the next open topics of both tracks.
  const weak = weakTopics(st.mastery).map((w) => w.topic.id);
  const order = [...learningRoadmaps[0].steps, ...learningRoadmaps[3].steps, ...learningRoadmaps[1].steps, ...learningRoadmaps[2].steps];
  const mine = [...new Set([...weak, ...order.filter((id) => !st.topicsDone.includes(id))])].slice(0, 8);
  return (
    <>
      <PageHead title="Roadmaps" subtitle="See what to learn next, from first steps to a job role"><Link className="btn" to="/student/planner">Plan in calendar</Link></PageHead>
      <TabBar tabs={[['mine', 'My roadmap', MapIcon], ['learning', 'Learning paths', GraduationCap], ['careers', 'Careers', Briefcase]]} value={tab} onChange={setTab} />
      {tab === 'mine' && (mine.length ? <div className="card max-w-3xl"><h3>Your next steps</h3><p className="muted small mt-1">{st.counters.assessment ? 'Based on your quiz answers and completed topics. Weak topics come first.' : <>Based on completed topics. <Link to="/student/skills" style={{ color: 'var(--primary)' }}>Take the skill assessment</Link> to make it personal.</>}</p><Path steps={mine} /></div> : <div className="card"><EmptyState icon={MapIcon} title="You have completed every topic" text="Choose a career path or build a project next." /></div>)}
      {tab === 'learning' && <div className="grid items-start gap-4 lg:grid-cols-2">{[...trainer, ...learningRoadmaps].map((r) => <div key={r.id} className="card"><div className="row between"><h3>{r.title}</h3><LevelBadge level={r.level} /></div><p className="muted small mt-1">{r.goal}{r.author && ` · by ${r.author}`}</p><Path steps={r.steps} /></div>)}</div>}
      {tab === 'careers' && <div className="grid items-start gap-4 lg:grid-cols-2">{careerRoadmaps.map((c) => <div key={c.id} className="card"><h3>{c.title}</h3><p className="muted small mt-1">{c.about}</p><div className="chips mt-3">{c.skills.map((s) => <span key={s} className="badge blue">{s}</span>)}</div><Path steps={c.steps} />
        <b className="small mt-5 block">Projects for your portfolio</b><ul className="small m-0 mt-1 space-y-1 pl-4">{c.projects.map((id) => <li key={id}><Link style={{ color: 'var(--primary)' }} to={`/student/projects/${id}`}>{projects.find((p) => p.id === id).title}</Link></li>)}</ul><b className="small mt-4 block">Before you apply</b><ul className="small m-0 mt-1 space-y-1 pl-4">{c.next.map((n) => <li key={n}>{n}</li>)}</ul></div>)}</div>}
    </>
  );
}
