import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Target, Bot, BookOpen, Lightbulb, ListChecks, Download, PenLine, ClipboardList, FileText } from 'lucide-react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { LevelBadge, Toast } from '../../components/common/ui.jsx';
import { Diagram } from '../../components/common/Learning.jsx';
import { ExerciseTab, AssignmentTab } from './TopicWork.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import PracticeQuiz from '../quizzes/PracticeQuiz.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { datasetById, downloadText } from '../data-analytics/datasets.js';

/** Topic page: objectives, theory notes, worked examples, key terms and a practice quiz. */
export default function TopicDetail({ topic, topics, basePath, moduleName }) {
  const st = useStudent();
  const navigate = useNavigate();
  const [tab, setTab] = useState('theory');
  const tabs = useMemo(() => [
    ['theory', 'Theory', BookOpen], ['examples', 'Examples', Lightbulb],
    ...(topic.exercise ? [['exercise', 'Exercise', PenLine]] : []),
    ...(topic.practice.length ? [['quiz', `Quiz (${topic.practice.length})`, ListChecks]] : []),
    ...(topic.assignment ? [['assignment', 'Assignment', ClipboardList]] : []),
  ].filter(([id]) => id !== 'examples' || topic.examples.length), [topic]);
  const nextTab = tabs[tabs.findIndex(([id]) => id === tab) + 1];
  const NextButton = () => nextTab && <button className="btn primary mt" style={{ width: 'fit-content' }} onClick={() => setTab(nextTab[0])}>Next: {nextTab[1]} <ArrowRight size={16} /></button>;
  const [toast, setToast] = useState('');
  const idx = topics.findIndex((t) => t.id === topic.id);
  const prev = topics[idx - 1];
  const next = topics[idx + 1];
  const complete = st.topicsDone.includes(topic.id);
  const dataset = topic.dataset && datasetById(topic.dataset);

  const markDone = () => {
    if (complete) { st.resetTopic(topic.id); setToast('Marked as not completed'); }
    else { st.completeTopic(topic.id, topic.minutes); setToast('Topic completed – great work! 🎉'); }
  };

  return (
    <>
      <Link to={basePath} className="muted small row mb-3" style={{ gap: 6, width: 'fit-content' }}><ArrowLeft size={14} /> {moduleName}</Link>
      <div className="card mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <span className="icon-tile" style={{ width: 56, height: 56, fontSize: 28, background: 'var(--card-2)' }} aria-hidden>{topic.icon}</span>
        <div className="min-w-0 flex-1">
          <div className="row wrap small muted" style={{ gap: 8 }}>
            <LevelBadge level={topic.level} /><span className="row" style={{ gap: 4 }}><Clock size={14} /> {topic.minutes} min</span>
            <span>Topic {idx + 1} of {topics.length}</span>{topic.author && <span>By {topic.author}</span>}
          </div>
          <h2 className="mt-1.5 text-2xl">{topic.title}</h2>
          <p className="muted small mt-1" style={{ lineHeight: 1.6 }}>{topic.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2 md:flex-col">
          <button className={`btn ${complete ? '' : 'primary'}`} onClick={markDone}><CheckCircle2 size={16} /> {complete ? 'Completed ✓' : 'Mark as complete'}</button>
          <button className="btn" onClick={() => navigate(`/student/ai-tutor?q=${encodeURIComponent(`Explain ${topic.title}`)}`)}><Bot size={16} /> Ask AI Tutor</button>
          {!topic.custom && <Link className="btn" to={`/student/study-tools?tab=notes&topic=${topic.id}`}><FileText size={16} /> Study notes</Link>}
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="card min-w-0" style={{ paddingTop: 6 }}>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2, borderBottom: 1, borderColor: 'var(--border)', '& .MuiTab-root': { color: 'var(--muted)', minHeight: 48 }, '& .Mui-selected': { color: 'var(--primary) !important' } }}>
            {tabs.map(([id, label, Icon]) => <Tab key={id} value={id} icon={<Icon size={16} />} iconPosition="start" label={label} />)}
          </Tabs>

          {tab === 'theory' && (
            <div className="st-doc" style={{ padding: 0, background: 'none', border: 'none' }}>
              {topic.diagram && <Diagram diagram={topic.diagram} />}
              {topic.theory.map((s) => (
                <section key={s.heading} className="mb-5">
                  <h3>{s.heading}</h3>
                  <p>{s.body}</p>
                  {s.points && <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>}
                </section>
              ))}
              {NextButton()}
            </div>
          )}

          {tab === 'examples' && (
            <div className="list">
              {topic.examples.map((ex) => (
                <div key={ex.title} className="list-item" style={{ display: 'block' }}>
                  <b>{ex.title}</b>
                  <p className="muted small mt-1" style={{ lineHeight: 1.6 }}>{ex.text}</p>
                  {ex.code && <CodeBlock code={ex.code} lang={ex.lang} />}
                </div>
              ))}
              {NextButton()}
            </div>
          )}

          {tab === 'quiz' && (
            <PracticeQuiz
              key={topic.id}
              questions={topic.practice}
              lastResult={st.practice[topic.id]}
              onFinish={(score, total) => {
                st.savePractice(topic.id, score, total);
                if (score === total && !complete) { st.completeTopic(topic.id, topic.minutes); setToast('Perfect score – topic completed! 🎉'); }
              }}
            />
          )}
          {tab === 'exercise' && <><ExerciseTab key={topic.id} topic={topic} onToast={setToast} />{NextButton()}</>}
          {tab === 'assignment' && <AssignmentTab key={topic.id} topic={topic} onToast={setToast} />}
        </div>

        <aside className="list">
          <div className="card">
            <h3 className="row mb-3" style={{ gap: 8, fontSize: 15 }}><Target size={16} color="var(--primary)" /> Learning objectives</h3>
            <ul className="m-0 list-none space-y-2 p-0">
              {topic.objectives.map((o) => <li key={o} className="small flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0" color="var(--success)" /> {o}</li>)}
            </ul>
          </div>
          {topic.keyTerms.length > 0 && <div className="card">
            <h3 className="mb-3" style={{ fontSize: 15 }}>Key terms</h3>
            <dl className="m-0 space-y-2">
              {topic.keyTerms.map(([t, d]) => <div key={t} className="small"><dt className="font-semibold">{t}</dt><dd className="muted m-0">{d}</dd></div>)}
            </dl>
          </div>}
          {dataset && (
            <div className="card">
              <h3 className="mb-1" style={{ fontSize: 15 }}>Sample dataset</h3>
              <p className="muted small mb-3">{dataset.name} – {dataset.description}</p>
              <div className="flex flex-wrap gap-2">
                <button className="btn sm" onClick={() => downloadText(dataset.file, dataset.csv)}><Download size={14} /> Download CSV</button>
                <Link className="btn sm" to={`/student/data-analyzer?dataset=${dataset.id}`}>Open in Analyzer</Link>
              </div>
            </div>
          )}
        </aside>
      </div>

      <div className="mt-5 flex flex-wrap justify-between gap-3">
        {prev ? <Link className="btn" to={`${basePath}/${prev.id}`}><ArrowLeft size={16} /> {prev.title}</Link> : <span />}
        {next && <Link className="btn primary" to={`${basePath}/${next.id}`}>{next.title} <ArrowRight size={16} /></Link>}
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
