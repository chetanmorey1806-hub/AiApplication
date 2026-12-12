import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Download, GitBranch, Send } from 'lucide-react';
import { LevelBadge, StatusBadge, Toast } from '../../components/common/ui.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { datasetById, downloadText } from '../../modules/data-analytics/datasets.js';
import { projectDetails, RUBRIC } from '../../modules/projects/projectDetails.js';
import { downloadProjectResources, SubmitProjectModal } from '../../modules/projects/projects.jsx';
import { useProjects } from '../../modules/submissions/useSubmissions.js';

const Box = ({ title, children }) => <section className="card"><h3 className="mb-3" style={{ fontSize: 16 }}>{title}</h3>{children}</section>;
const Bullets = ({ items }) => <ul className="m-0 list-none space-y-2 p-0">{items.map((x) => <li key={x} className="small flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0" color="var(--primary)" /> {x}</li>)}</ul>;

export default function ProjectDetail() {
  const { id } = useParams();
  const { projects, submit } = useProjects();
  const st = useStudent();
  const [steps, setSteps] = usePersisted('project_steps_v1', {});
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState('');
  const p = projects.find((x) => String(x.id) === id);
  const d = projectDetails[id];
  if (!p || !d) return <Navigate to="/student/projects" replace />;
  const ds = datasetById(d.dataset);
  const done = steps[id] ?? [];
  const locked = ['Completed', 'Submitted'].includes(p.status);
  const toggle = (i) => { const add = !done.includes(i); setSteps((s) => ({ ...s, [id]: add ? [...done, i] : done.filter((x) => x !== i) })); if (add) st.track('projectStep', 10); };
  return (
    <>
      <Link to="/student/projects" className="muted small row mb-3 w-fit" style={{ gap: 6 }}><ArrowLeft size={14} /> Projects</Link>
      <div className="card mb-4">
        <div className="row wrap"><LevelBadge level={p.level} /><StatusBadge status={p.status} /><span className="muted small row" style={{ gap: 4 }}><Clock size={14} /> about {d.hours} hours</span></div>
        <h2 className="mt-3 text-2xl">{p.title}</h2><p className="muted mt-2" style={{ lineHeight: 1.6 }}>{p.desc}</p>
        <div className="chips mt-3">{p.tools.map((t) => <span key={t} className="badge purple">{t}</span>)}</div>
        <div className="row wrap mt"><button className="btn primary" disabled={locked} onClick={() => setOpen(true)}><Send size={16} /> {locked ? p.status : p.status === 'Changes Requested' ? 'Submit again' : 'Submit project'}</button><button className="btn" onClick={() => downloadProjectResources(p)}><Download size={16} /> Brief and dataset</button></div>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(280px,1fr)]">
        <div className="list">
          <Box title="Learning objectives"><Bullets items={d.objectives} /></Box>
          <section className="card">
            <div className="row between mb-3"><h3 style={{ fontSize: 16 }}>Step-by-step tasks</h3><span className="muted small">{done.length} of {d.steps.length} done</span></div>
            <div className="progress mb-4"><span style={{ width: `${(done.length / d.steps.length) * 100}%` }} /></div>
            <div className="list">{d.steps.map((s, i) => <label key={s.title} className="list-item cursor-pointer" style={{ alignItems: 'flex-start' }}><input type="checkbox" className="mt-1" checked={done.includes(i)} onChange={() => toggle(i)} /><span><b className="small">{i + 1}. {s.title}</b><span className="muted small mt-1 block">{s.text}</span></span></label>)}</div>
          </section>
          <Box title="Expected output"><Bullets items={d.output} /></Box>
        </div>
        <div className="list">
          {(p.feedback || p.rubric) && (
            <Box title="Trainer feedback">{p.score != null && <div className="mb-3 text-2xl font-semibold">{p.score}/100</div>}<p className="small" style={{ lineHeight: 1.6 }}>{p.feedback || 'No comment was added.'}</p>
              {p.rubric && <dl className="m-0 mt-3 space-y-1.5">{RUBRIC.map((r) => <div key={r.key} className="row between small"><dt className="muted">{r.label}</dt><dd className="m-0">{p.rubric[r.key]}/{r.max}</dd></div>)}</dl>}</Box>
          )}
          {p.github && <Box title="Your submission"><a className="small row break-all" style={{ color: 'var(--primary)' }} href={p.github} target="_blank" rel="noreferrer"><GitBranch size={15} /> {p.github}</a>{p.submittedAt && <p className="muted small mt-2">Submitted {p.submittedAt}</p>}</Box>}
          <Box title="Requirements"><Bullets items={d.requirements} /></Box>
          <Box title="Sample dataset"><b className="small">{ds.name}</b><p className="muted small mt-1">{ds.description}</p><div className="row wrap mt-3"><button className="btn sm" onClick={() => downloadText(ds.file, ds.csv)}><Download size={14} /> CSV</button><Link className="btn sm" to={`/student/data-analyzer?dataset=${ds.id}`}>Open in Lab</Link></div></Box>
          <Box title="How it is evaluated"><dl className="m-0 space-y-3">{RUBRIC.map((r) => <div key={r.key}><dt className="small row between"><b>{r.label}</b><span>{r.max}</span></dt><dd className="muted small m-0">{r.good}</dd></div>)}</dl></Box>
        </div>
      </div>
      {open && <SubmitProjectModal project={p} onClose={() => setOpen(false)} onSubmit={(data) => { submit(p, data); setOpen(false); setToast('Project submitted for trainer review'); }} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
