import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { ChevronDown, Search, BookText, ArrowRight } from 'lucide-react';
import { PageHead } from '../../components/common/ui.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { aiTopics } from '../../modules/ai-learning/topics.js';
import { analyticsTopics } from '../../modules/data-analytics/topics.js';

const all = [
  ...aiTopics.map((t) => ({ ...t, track: 'AI', path: `/student/ai-learning/${t.id}` })),
  ...analyticsTopics.map((t) => ({ ...t, track: 'Data Analytics', path: `/student/data-analytics/${t.id}` })),
];

const text = (t) => [t.title, t.summary, ...t.theory.flatMap((s) => [s.heading, s.body, ...(s.points || [])]), ...t.examples.flatMap((e) => [e.title, e.text, e.code || ''])].join(' ').toLowerCase();

/** Searchable notes library: every topic's theory and worked examples in one place. */
export default function TheoryExamples() {
  const [q, setQ] = useState('');
  const [track, setTrack] = useState('All');
  const [show, setShow] = useState('both'); // both | theory | examples
  const [open, setOpen] = useState(all[0].id);
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return all.filter((t) => (track === 'All' || t.track === track) && (!term || text(t).includes(term)));
  }, [q, track]);

  return (
    <>
      <PageHead title="Theory & Examples" subtitle={`${all.length} topics of notes and worked examples – search across everything`} />
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-0 flex-1 basis-64">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input" style={{ paddingLeft: 36 }} placeholder="Search notes, e.g. JOIN, median, embeddings…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" />
        </div>
        <div className="tabs">{['All', 'AI', 'Data Analytics'].map((t) => <button key={t} className={track === t ? 'active' : ''} onClick={() => setTrack(t)}>{t}</button>)}</div>
        <div className="tabs">{[['both', 'Theory + Examples'], ['theory', 'Theory'], ['examples', 'Examples']].map(([k, l]) => <button key={k} className={show === k ? 'active' : ''} onClick={() => setShow(k)}>{l}</button>)}</div>
      </div>
      <p className="muted small mb-3">{list.length} topic{list.length === 1 ? '' : 's'} found</p>

      {list.length === 0 && <div className="card"><EmptyState icon={BookText} title="No notes match your search" text="Try a different keyword." /></div>}
      <div className="list">
        {list.map((t) => (
          <Accordion key={t.id} expanded={open === t.id} onChange={(_, ex) => setOpen(ex ? t.id : null)} disableGutters
            sx={{ bgcolor: 'var(--card)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '14px !important', boxShadow: 'none', '&:before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ChevronDown size={18} color="var(--muted)" />}>
              <div className="flex min-w-0 items-center gap-3">
                <span aria-hidden className="text-xl">{t.icon}</span>
                <div className="min-w-0"><b>{t.title}</b><div className="muted small">{t.track} · {t.level}</div></div>
              </div>
            </AccordionSummary>
            <AccordionDetails>
              <div className="st-doc" style={{ padding: 0, background: 'none', border: 'none' }}>
                {show !== 'examples' && t.theory.map((s) => (
                  <section key={s.heading} className="mb-4"><h3>{s.heading}</h3><p>{s.body}</p>{s.points && <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>}</section>
                ))}
                {show !== 'theory' && (
                  <>
                    <h3>Examples</h3>
                    {t.examples.map((ex) => (
                      <div key={ex.title} className="list-item mb-3" style={{ display: 'block' }}>
                        <b>{ex.title}</b><p className="muted small mt-1">{ex.text}</p>{ex.code && <CodeBlock code={ex.code} lang={ex.lang} />}
                      </div>
                    ))}
                  </>
                )}
              </div>
              <Link to={t.path} className="btn sm mt-2">Open topic & practice <ArrowRight size={14} /></Link>
            </AccordionDetails>
          </Accordion>
        ))}
      </div>
    </>
  );
}
