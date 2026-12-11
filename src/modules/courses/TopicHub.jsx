import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Clock, CheckCircle2, Target } from 'lucide-react';
import LinearProgress from '@mui/material/LinearProgress';
import { PageHead, LevelBadge } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { useStudent } from '../../context/StudentStore.jsx';

/** Grid of learning topics with search, level filter and per-topic progress. */
export default function TopicHub({ title, subtitle, topics, basePath, children }) {
  const st = useStudent();
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('All');
  const done = topics.filter((t) => st.topicsDone.includes(t.id)).length;
  const pct = Math.round((done / topics.length) * 100);
  const list = useMemo(() => topics.filter((t) =>
    (level === 'All' || t.level === level) &&
    (`${t.title} ${t.summary}`.toLowerCase().includes(q.trim().toLowerCase()))), [topics, q, level]);
  const next = topics.find((t) => !st.topicsDone.includes(t.id));

  return (
    <>
      <PageHead title={title} subtitle={subtitle} />
      <div className="card mb-5 grid items-center gap-4 md:grid-cols-[1fr_auto]">
        <div>
          <div className="row between small"><b>Module progress</b><span className="muted">{done}/{topics.length} topics · {pct}%</span></div>
          <LinearProgress variant="determinate" value={pct} sx={{ height: 8, borderRadius: 9, mt: 1.2, bgcolor: 'var(--card-2)' }} />
        </div>
        {next && <Link to={`${basePath}/${next.id}`} className="btn primary"><Target size={16} /> Continue: {next.title}</Link>}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input" style={{ paddingLeft: 36 }} placeholder="Search topics…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search topics" />
        </div>
        <div className="tabs" role="tablist">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => (
            <button key={l} role="tab" aria-selected={level === l} className={level === l ? 'active' : ''} onClick={() => setLevel(l)}>{l}</button>
          ))}
        </div>
      </div>

      {list.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t, i) => {
            const complete = st.topicsDone.includes(t.id);
            const pr = st.practice[t.id];
            return (
              <motion.div key={t.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.03, 0.3) }}>
                <Link to={`${basePath}/${t.id}`} className="card hover-lift flex h-full flex-col gap-3" style={{ display: 'flex' }}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="icon-tile" style={{ background: 'var(--card-2)' }} aria-hidden>{t.icon}</span>
                    {complete ? <span className="badge green row" style={{ gap: 4 }}><CheckCircle2 size={12} /> Completed</span> : <LevelBadge level={t.level} />}
                  </div>
                  <h3 className="text-[17px]">{t.title}</h3>
                  <p className="muted small flex-1" style={{ lineHeight: 1.55 }}>{t.summary}</p>
                  <div className="row between small muted">
                    <span className="row" style={{ gap: 4 }}><Clock size={14} /> {t.minutes} min</span>
                    <span>{pr ? `Practice ${pr.score}/${pr.total}` : `${t.practice.length} practice Qs`}</span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : <div className="card"><EmptyState icon={Search} title="No topics match" text="Try another search term or level." /></div>}
      {children}
    </>
  );
}
