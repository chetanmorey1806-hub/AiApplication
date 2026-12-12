import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, ExternalLink, Info, Search, TriangleAlert } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { TabBar } from '../../components/common/Learning.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import PracticeQuiz from '../../modules/quizzes/PracticeQuiz.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { chooser, toolById, tools } from '../../modules/ai-tools/tools.js';

const KEY = 'ai_tools_v1'; // toolId -> { steps: [], task: { text, checks }, quiz }
const pctOf = (t, p = {}) => Math.round((((p.steps?.length || 0) / t.tutorial.length) * 0.4 + (p.task?.done ? 0.3 : 0) + (p.quiz ? 0.3 : 0)) * 100);

function Hub() {
  const [progress] = usePersisted(KEY, {});
  const [q, setQ] = useState('');
  const [need, setNeed] = useState(null);
  const list = tools.filter((t) => (!need || need.picks.includes(t.id)) && `${t.name} ${t.maker} ${t.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <PageHead title="AI Tools Learning Center" subtitle="Learn what each tool is good at, practise with it and check what you know" />
      <div className="card mb-4">
        <b>What do you want to do?</b>
        <div className="mode-strip mt-3">
          {chooser.map((c) => <button key={c.need} className={`mode-chip ${need === c ? 'on' : ''}`} aria-pressed={need === c} onClick={() => setNeed(need === c ? null : c)}>{c.need}</button>)}
        </div>
      </div>
      <div className="relative mb-4 max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input className="input" style={{ paddingLeft: 36 }} placeholder="Search tools…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search tools" />
      </div>
      {!list.length && <div className="card"><EmptyState icon={Search} title="No tools match" text="Try another word or clear the selection above." /></div>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {list.map((t) => {
          const pct = pctOf(t, progress[t.id]);
          return (
            <Link key={t.id} to={`/student/ai-tools/${t.id}`} className="card hover-lift flex flex-col gap-3">
              <div className="row"><span className="icon-tile" style={{ background: 'var(--card-2)' }} aria-hidden>{t.icon}</span><div><b>{t.name}</b><div className="muted small">{t.maker}</div></div></div>
              <p className="muted small flex-1" style={{ lineHeight: 1.55 }}>{t.bestFor.slice(0, 2).join('. ')}.</p>
              <div className="row between small"><span className="badge">{t.category}</span><span className="muted">{pct}%</span></div>
              <div className="progress"><span style={{ width: `${pct}%` }} /></div>
            </Link>
          );
        })}
      </div>
      <p className="muted small mt-5">Independent learning notes. DataMind is not affiliated with these products. Features, prices and rules change, so check the official site.</p>
    </>
  );
}

function Detail({ tool }) {
  const st = useStudent();
  const [progress, setProgress] = usePersisted(KEY, {});
  const [tab, setTab] = useState('intro');
  const [toast, setToast] = useState('');
  const p = progress[tool.id] ?? {};
  const set = (patch) => setProgress((s) => ({ ...s, [tool.id]: { ...s[tool.id], ...patch } }));
  const [task, setTask] = useState(p.task ?? { text: '', checks: [] });
  const steps = p.steps ?? [];
  const pct = pctOf(tool, p);
  const toggle = (list, x) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

  return (
    <>
      <Link to="/student/ai-tools" className="muted small row mb-3" style={{ gap: 6, width: 'fit-content' }}><ArrowLeft size={14} /> AI Tools</Link>
      <div className="card mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <span className="icon-tile" style={{ width: 56, height: 56, fontSize: 28, background: 'var(--card-2)' }} aria-hidden>{tool.icon}</span>
        <div className="flex-1"><h2 className="text-2xl">{tool.name}</h2><p className="muted small mt-1">{tool.maker} · {tool.category} · {pct}% complete</p><div className="progress mt-3 max-w-sm"><span style={{ width: `${pct}%` }} /></div></div>
        <a className="btn" href={tool.url} target="_blank" rel="noreferrer">Official site <ExternalLink size={15} /></a>
      </div>
      <TabBar tabs={[['intro', 'Introduction'], ['tutorial', 'Tutorial'], ['examples', 'Examples'], ['task', 'Practical task'], ['quiz', 'Quiz']]} value={tab} onChange={setTab} />

      {tab === 'intro' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="card lg:col-span-2"><p style={{ lineHeight: 1.7 }}>{tool.intro}</p></div>
          <div className="card"><h3 className="mb-3" style={{ fontSize: 16 }}>Good for</h3><ul className="m-0 list-none space-y-2 p-0">{tool.bestFor.map((x) => <li key={x} className="small flex gap-2"><Check size={16} color="var(--success)" className="shrink-0" /> {x}</li>)}</ul></div>
          <div className="card"><h3 className="mb-3" style={{ fontSize: 16 }}>Keep in mind</h3><ul className="m-0 list-none space-y-2 p-0">{tool.limits.map((x) => <li key={x} className="small flex gap-2"><TriangleAlert size={16} color="var(--warning)" className="shrink-0" /> {x}</li>)}</ul></div>
          <div className="card lg:col-span-2"><h3 className="mb-3" style={{ fontSize: 16 }}>Main features</h3><dl className="m-0 grid gap-x-6 gap-y-4 sm:grid-cols-2">{tool.features.map(([k, d]) => <div key={k}><dt className="small font-semibold">{k}</dt><dd className="muted small m-0 mt-1">{d}</dd></div>)}</dl></div>
        </div>
      )}
      {tab === 'tutorial' && (
        <div className="card list">
          <p className="muted small">Tick each step after you have tried it in the tool.</p>
          {tool.tutorial.map((s, i) => (
            <label key={s} className="list-item cursor-pointer"><input type="checkbox" checked={steps.includes(i)} onChange={() => set({ steps: toggle(steps, i) })} /><span><b>{i + 1}.</b> {s}</span></label>
          ))}
        </div>
      )}
      {tab === 'examples' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {tool.examples.map(([title, text]) => <div key={title} className="card"><h3 style={{ fontSize: 16 }}>{title}</h3><CodeBlock code={text} lang="prompt" /></div>)}
          <div className="list-item small lg:col-span-2"><Info size={16} className="shrink-0" color="var(--primary)" /><span>Use your own words and data. Remove names, numbers and secrets first. <Link to="/student/prompt-lab" style={{ color: 'var(--primary)' }}>Improve a prompt in the Playground</Link></span></div>
        </div>
      )}
      {tab === 'task' && (
        <div className="card list">
          <h3>{tool.task.title}</h3><p style={{ lineHeight: 1.6 }}>{tool.task.brief}</p>
          {tool.task.steps.map((s) => <label key={s} className="row small"><input type="checkbox" checked={task.checks.includes(s)} onChange={() => setTask((t) => ({ ...t, checks: toggle(t.checks, s) }))} /> {s}</label>)}
          <label className="field">What did you find out?<textarea className="input" rows={5} maxLength={3000} value={task.text} onChange={(e) => setTask((t) => ({ ...t, text: e.target.value }))} /></label>
          <div className="row"><button className="btn primary" disabled={!task.text.trim()} onClick={() => {
            const done = task.checks.length === tool.task.steps.length && task.text.trim().length >= 20;
            if (done && !p.task?.done) st.track('toolTask', 15);
            set({ task: { ...task, done } }); setToast(done ? 'Task completed' : 'Draft saved. Tick every step to complete it.');
          }}>Save task</button>{p.task?.done && <span className="badge green row" style={{ gap: 4 }}><CheckCircle2 size={13} /> Completed</span>}</div>
        </div>
      )}
      {tab === 'quiz' && <div className="card"><PracticeQuiz questions={tool.quiz} lastResult={p.quiz} onFinish={(score, total, answers) => { st.recordAnswers(answers); st.track('toolQuiz', 5); set({ quiz: { score, total, at: new Date().toISOString() } }); }} /></div>}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}

export default function AITools() {
  const { toolId } = useParams();
  if (!toolId) return <Hub />;
  const tool = toolById(toolId);
  return tool ? <Detail key={tool.id} tool={tool} /> : <Navigate to="/student/ai-tools" replace />;
}
