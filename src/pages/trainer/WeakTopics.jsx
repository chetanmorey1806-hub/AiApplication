import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { PageHead, StatCard } from '../../components/common/ui.jsx';
import { DataTable, exportCsv } from '../../components/common/DataKit.jsx';
import { TabBar } from '../../components/common/Learning.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { allTopics, topicById } from '../../modules/assessment/skills.js';
import { rng } from '../../modules/assessment/questionBank.js';
import { storage } from '../../services/storage.js';

// Sample scores: each demo student gets a fixed score per topic around their average.
const TOPICS = ['advanced-excel', 'sql', 'statistics', 'data-cleaning', 'data-visualization', 'power-bi', 'intro-ai', 'prompt-engineering', 'machine-learning', 'ai-data-analysis', 'responsible-ai', 'ai-tools'];
const hard = { statistics: 14, 'machine-learning': 16, 'power-bi': 6, sql: 4 };
const scoreOf = (s, id) => Math.max(15, Math.min(100, Math.round(s.avgScore - (hard[id] || 0) + (rng(`${s.id}-${id}`)() - 0.5) * 36)));

export default function WeakTopics() {
  const { students, batches } = useTrainer();
  const [tab, setTab] = useState('class'); const [batchId, setBatch] = useState('all');
  const scoped = students.filter((s) => batchId === 'all' || s.batchId === Number(batchId));
  const rows = useMemo(() => TOPICS.map((id) => { const list = scoped.map((s) => ({ name: s.name, v: scoreOf(s, id) })); const low = list.filter((x) => x.v < 60).sort((a, b) => a.v - b.v); return { id, topic: topicById(id).title, avg: list.length ? Math.round(list.reduce((a, x) => a + x.v, 0) / list.length) : 0, low: low.length, names: low }; }).sort((a, b) => a.avg - b.avg), [students, batchId]); // eslint-disable-line react-hooks/exhaustive-deps
  const mastery = {};
  storage.get('accounts_v1', []).filter((a) => a.role === 'student').forEach((a) => Object.entries(storage.getFor(a.id, 'student_v1', {})?.mastery ?? {}).forEach(([id, m]) => { mastery[id] ??= { c: 0, n: 0 }; mastery[id].c += m.c; mastery[id].n += m.n; }));
  const real = allTopics.filter((t) => mastery[t.id]?.n).map((t) => ({ id: t.id, topic: t.title, n: mastery[t.id].n, avg: Math.round((mastery[t.id].c / mastery[t.id].n) * 100) })).sort((a, b) => a.avg - b.avg);
  const bar = (r) => <div className="row"><div className="progress flex-1" style={{ minWidth: 90 }}><span style={{ width: `${r.avg}%` }} /></div><b className="small">{r.avg}%</b></div>;
  const act = { key: 'act', label: '', render: (r) => <Link className="btn sm" to={`/trainer/question-generator?topic=${r.id}`}>Create questions</Link> };
  return (
    <>
      <PageHead title="Weak Topics" subtitle="See which topics need another lesson">{tab === 'class' && <><select className="input" style={{ width: 210 }} aria-label="Batch" value={batchId} onChange={(e) => setBatch(e.target.value)}><option value="all">All batches</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select><button className="btn" onClick={() => exportCsv('weak_topics.csv', ['Topic', 'Average %', 'Students below 60%'], rows.map((r) => [r.topic, r.avg, r.low]))}><Download size={15} /> CSV</button></>}</PageHead>
      <TabBar tabs={[['class', 'Sample class'], ['real', 'Recorded on this device']]} value={tab} onChange={setTab} />
      {tab === 'class' ? <>
        <p className="muted small mb-4">These are sample scores for the demo students, not real results.</p>
        {scoped.length ? <><div className="grid g-3 mb-4"><StatCard label="Weakest topic" value={<span style={{ fontSize: 20 }}>{rows[0].topic}</span>} hint={`Average ${rows[0].avg}%`} /><StatCard label="Topics below 70%" value={rows.filter((r) => r.avg < 70).length} hint={`of ${rows.length}`} /><StatCard label="Students" value={scoped.length} /></div>
          <DataTable pageSize={12} rows={rows} columns={[{ key: 'topic', label: 'Topic', sortable: true, render: (r) => <b className="small">{r.topic}</b> }, { key: 'avg', label: 'Average', sortable: true, width: 220, render: bar }, { key: 'low', label: 'Below 60%', sortable: true, render: (r) => `${r.low} of ${scoped.length}` }, { key: 'names', label: 'Needs help first', render: (r) => <span className="small muted">{r.names.slice(0, 3).map((x) => `${x.name} (${x.v}%)`).join(', ') || 'No one'}</span> }, act]} /></> : <div className="card"><EmptyState title="No students in this batch" /></div>}
      </> : <>
        <p className="muted small mb-4">Real quiz answers given by all student accounts in this browser.</p>
        {real.length ? <DataTable pageSize={12} rows={real} columns={[{ key: 'topic', label: 'Topic', sortable: true }, { key: 'avg', label: 'Correct', sortable: true, width: 240, render: bar }, { key: 'n', label: 'Answers', sortable: true }, act]} /> : <div className="card"><EmptyState title="No answers yet" text="Results appear after a student answers quiz questions in this browser." /></div>}
      </>}
    </>
  );
}
