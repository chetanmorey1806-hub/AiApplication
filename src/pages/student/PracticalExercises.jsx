import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Lightbulb, Eye, EyeOff, CheckCircle2, Circle, ExternalLink, Download, Dumbbell } from 'lucide-react';
import LinearProgress from '@mui/material/LinearProgress';
import { PageHead } from '../../components/common/ui.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { exercises, tracks } from '../../modules/data-analytics/exercises.js';
import { datasetById, downloadText } from '../../modules/data-analytics/datasets.js';

const diffColor = { Easy: 'green', Medium: 'yellow', Hard: 'red' };

function Exercise({ ex, done, onToggle }) {
  const [hint, setHint] = useState(false);
  const [sol, setSol] = useState(false);
  const ds = ex.dataset && datasetById(ex.dataset);
  return (
    <div className={`card flex flex-col gap-3 ${done ? 'border-[var(--success)]' : ''}`} style={done ? { borderColor: 'var(--success)' } : undefined}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="row wrap small" style={{ gap: 6 }}><span className="badge blue">{ex.track}</span><span className={`badge ${diffColor[ex.difficulty]}`}>{ex.difficulty}</span></div>
          <h3 className="mt-2 text-base">{ex.title}</h3>
        </div>
        <button className="btn sm shrink-0" onClick={onToggle} aria-pressed={done} title={done ? 'Mark as not done' : 'Mark as done'}>
          {done ? <CheckCircle2 size={16} color="var(--success)" /> : <Circle size={16} />} {done ? 'Done' : 'Mark done'}
        </button>
      </div>
      <p className="small" style={{ lineHeight: 1.6 }}>{ex.task}</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn sm" onClick={() => setHint(!hint)}><Lightbulb size={14} /> {hint ? 'Hide hint' : 'Hint'}</button>
        <button className="btn sm" onClick={() => setSol(!sol)}>{sol ? <EyeOff size={14} /> : <Eye size={14} />} {sol ? 'Hide solution' : 'Show solution'}</button>
        {ex.lab && <Link className="btn sm" to={ex.lab}><ExternalLink size={14} /> Open lab</Link>}
        {ds && <button className="btn sm" onClick={() => downloadText(ds.file, ds.csv)}><Download size={14} /> {ds.file}</button>}
      </div>
      <AnimatePresence initial={false}>
        {hint && <motion.div key="h" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="list-item small overflow-hidden">💡 {ex.hint}</motion.div>}
        {sol && <motion.div key="s" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden"><CodeBlock code={ex.solution} lang={ex.lang} /></motion.div>}
      </AnimatePresence>
    </div>
  );
}

export default function PracticalExercises() {
  const st = useStudent();
  const [track, setTrack] = useState('All');
  const [diff, setDiff] = useState('all');
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const list = useMemo(() => exercises.filter((e) =>
    (track === 'All' || e.track === track) &&
    (diff === 'all' || e.difficulty === diff) &&
    (status === 'all' || (status === 'done') === st.exercisesDone.includes(e.id)) &&
    `${e.title} ${e.task}`.toLowerCase().includes(q.trim().toLowerCase())), [track, diff, status, q, st.exercisesDone]);
  const done = exercises.filter((e) => st.exercisesDone.includes(e.id)).length;

  return (
    <>
      <PageHead title="Practical Exercises" subtitle="Hands-on tasks with hints and worked solutions – practise, then mark them done" />
      <div className="card mb-4">
        <div className="row between small"><b>{done} of {exercises.length} completed</b><span className="muted">{Math.round((done / exercises.length) * 100)}%</span></div>
        <LinearProgress variant="determinate" value={(done / exercises.length) * 100} sx={{ height: 8, borderRadius: 9, mt: 1.2, bgcolor: 'var(--card-2)' }} />
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input" style={{ paddingLeft: 36 }} placeholder="Search exercises…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search exercises" />
        </div>
        <select className="input sel-sm" value={diff} onChange={(e) => setDiff(e.target.value)} aria-label="Difficulty"><option value="all">All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select>
        <select className="input sel-sm" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status"><option value="all">All</option><option value="todo">To do</option><option value="done">Completed</option></select>
      </div>
      <div className="tabs mb-4">{tracks.map((t) => <button key={t} className={track === t ? 'active' : ''} onClick={() => setTrack(t)}>{t}</button>)}</div>
      {list.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((ex) => <Exercise key={ex.id} ex={ex} done={st.exercisesDone.includes(ex.id)} onToggle={() => st.toggleExercise(ex.id)} />)}
        </div>
      ) : <div className="card"><EmptyState icon={Dumbbell} title="No exercises match these filters" action={<button className="btn sm" onClick={() => { setTrack('All'); setDiff('all'); setStatus('all'); setQ(''); }}>Clear filters</button>} /></div>}
    </>
  );
}
