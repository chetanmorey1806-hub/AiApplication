import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, RefreshCw, Trash2, Wand2 } from 'lucide-react';
import { Modal, PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { TabBar, useConfirm } from '../../components/common/Learning.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import useTabParam from '../../hooks/useTabParam.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { allTopics, topicById, weakTopics } from '../../modules/assessment/skills.js';
import { careerRoadmaps, learningRoadmaps } from '../../modules/assessment/roadmaps.js';
import { TopicSelect } from './StudyTools.jsx';

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = (s, n) => { const d = new Date(`${s}T00:00`); d.setDate(d.getDate() + n); return iso(d); };
const nice = (s) => new Date(`${s}T00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const STEPS = [1, 3, 7, 14, 30];
const paths = [...learningRoadmaps, ...careerRoadmaps];

export default function Planner() {
  const st = useStudent();
  const [params, setParams] = useSearchParams();
  const [tab, setTab] = useTabParam(['plan', 'revision']);
  const [items, setItems] = usePersisted('planner_v1', []); // { id, date, time, title, minutes, topicId?, done }
  const [rev, setRev] = usePersisted('revision_v1', []); // { id, topicId, start, done: [stepIndex] }
  const [offset, setOffset] = useState(0);
  const [form, setForm] = useState(null); const [auto, setAuto] = useState(null);
  const [addTopic, setAddTopic] = useState('sql');
  const [toast, setToast] = useState(''); const [dialog, ask] = useConfirm();
  const today = iso(new Date());
  const monday = plus(today, -((new Date().getDay() + 6) % 7) + offset * 7);
  const days = Array.from({ length: 7 }, (_, i) => plus(monday, i));

  const addRev = (topicId) => { if (rev.some((r) => r.topicId === topicId && r.done.length < STEPS.length)) return setToast('This topic is already in your revision plan'); setRev((r) => (r.some((x) => x.topicId === topicId && x.done.length < STEPS.length) ? r : [{ id: Date.now(), topicId, start: today, done: [] }, ...r])); return setToast('Revision planned'); };
  useEffect(() => { const id = params.get('add'); if (id && topicById(id)) { addRev(id); setParams({ tab: 'revision' }, { replace: true }); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = (e) => { e.preventDefault(); const row = { ...form, title: form.title.trim(), minutes: Number(form.minutes) }; setItems((l) => (row.id ? l.map((x) => (x.id === row.id ? row : x)) : [...l, { ...row, id: Date.now(), done: false }])); setForm(null); setToast('Saved'); };
  const toggle = (x) => { setItems((l) => l.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y))); if (!x.done) st.track('planned', Math.min(120, x.minutes)); };
  const makePlan = (e) => {
    e.preventDefault();
    const p = paths.find((x) => x.id === auto.path); const todo = p.steps.map(topicById).filter((t) => !st.topicsDone.includes(t.id));
    if (!todo.length) return setToast('You have completed every topic in this roadmap');
    const out = []; let date = auto.start; let left = Number(auto.minutes); let guard = 0;
    for (const t of todo) for (const [label, share] of [['Read', 0.5], ['Practise', 0.5]]) {
      const need = Math.max(15, Math.round((t.minutes * 2 * share) / 5) * 5);
      while ((need > left && left < Number(auto.minutes)) || !auto.days.includes(new Date(`${date}T00:00`).getDay())) { date = plus(date, 1); left = Number(auto.minutes); if (++guard > 1000) break; }
      out.push({ id: Date.now() + out.length, date, time: auto.time, title: `${label}: ${t.title}`, minutes: need, topicId: t.id, done: false }); left -= need;
    }
    setItems((l) => [...l, ...out]); setAuto(null); return setToast(`${out.length} sessions added, ending ${nice(date)}`);
  };
  const dueList = rev.map((r) => ({ ...r, topic: topicById(r.topicId), next: STEPS.findIndex((_, i) => !r.done.includes(i)) })).map((r) => ({ ...r, date: r.next < 0 ? null : plus(r.start, STEPS[r.next]) })).sort((a, b) => (a.date ?? '9').localeCompare(b.date ?? '9'));
  const weak = weakTopics(st.mastery).filter((w) => !rev.some((r) => r.topicId === w.topic.id && r.done.length < STEPS.length));
  const weekItems = items.filter((x) => days.includes(x.date));

  return (
    <>
      <PageHead title="Study Planner" subtitle="Plan your week and revise at the right time" />
      <TabBar tabs={[['plan', 'Week plan', CalendarDays], ['revision', 'Revision', RefreshCw]]} value={tab} onChange={setTab} />
      {tab === 'plan' && (
        <>
          <div className="row between wrap mb-4"><div className="row"><button className="btn sm" onClick={() => setOffset(offset - 1)} aria-label="Previous week"><ChevronLeft size={15} /></button><b className="small">{nice(days[0])} – {nice(days[6])}</b><button className="btn sm" onClick={() => setOffset(offset + 1)} aria-label="Next week"><ChevronRight size={15} /></button>{offset !== 0 && <button className="btn sm" onClick={() => setOffset(0)}>This week</button>}</div>
            <div className="row wrap"><button className="btn sm" onClick={() => setAuto({ path: learningRoadmaps[0].id, start: today, minutes: 60, time: '18:00', days: [1, 2, 3, 4, 5] })}><Wand2 size={14} /> Plan a roadmap</button><button className="btn sm primary" onClick={() => setForm({ title: '', date: today, time: '18:00', minutes: 45 })}><Plus size={14} /> Add session</button></div></div>
          <p className="muted small mb-3">{weekItems.filter((x) => x.done).reduce((a, x) => a + x.minutes, 0)} of {weekItems.reduce((a, x) => a + x.minutes, 0)} planned minutes done this week</p>
          <div className="week">{days.map((d) => { const list = items.filter((x) => x.date === d).sort((a, b) => a.time.localeCompare(b.time)); return (
            <div key={d} className={`week-day ${d === today ? 'today' : ''}`}><b className="small">{nice(d)}</b>
              {list.map((x) => <div key={x.id} className="week-item"><label className="row" style={{ alignItems: 'flex-start', gap: 6 }}><input type="checkbox" checked={x.done} onChange={() => toggle(x)} /><span style={{ textDecoration: x.done ? 'line-through' : undefined }}>{x.title}</span></label><span className="muted">{x.time} · {x.minutes} min</span><span className="row" style={{ gap: 8 }}><button className="link-btn" style={{ fontSize: 12 }} onClick={() => setForm(x)}>Edit</button>{x.topicId && <Link className="link-btn" style={{ fontSize: 12 }} to={topicById(x.topicId)?.path ?? '/student/ai-learning'}>Open</Link>}<button className="link-btn" aria-label={`Delete ${x.title}`} onClick={() => ask({ title: 'Delete this session?', text: x.title, onConfirm: () => setItems((l) => l.filter((y) => y.id !== x.id)) })}><Trash2 size={13} /></button></span></div>)}
              <button className="link-btn muted mt-auto" style={{ fontSize: 12 }} onClick={() => setForm({ title: '', date: d, time: '18:00', minutes: 45 })}>+ Add</button></div>); })}</div>
        </>
      )}
      {tab === 'revision' && (
        <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="card list"><TopicSelect value={addTopic} onChange={setAddTopic} /><button className="btn primary" onClick={() => addRev(addTopic)}><Plus size={15} /> Plan revision</button><p className="muted small" style={{ lineHeight: 1.6 }}>You revise after 1, 3, 7, 14 and 30 days. Growing gaps help you remember for longer.</p>
            {weak.length > 0 && <><b className="small">Suggested from weak topics</b>{weak.slice(0, 4).map((w) => <button key={w.topic.id} className="btn sm" onClick={() => addRev(w.topic.id)}><Plus size={13} /> {w.topic.title}</button>)}</>}</div>
          <div className="list">{!dueList.length && <div className="card"><EmptyState icon={RefreshCw} title="Nothing to revise yet" text="Add a topic you have studied." /></div>}
            {dueList.map((r) => r.topic && <div key={r.id} className="card"><div className="row between wrap"><b>{r.topic.icon} {r.topic.title}</b><div className="row">{r.date ? <span className={`badge ${r.date <= today ? 'yellow' : ''}`}>{r.date <= today ? 'Due now' : nice(r.date)}</span> : <span className="badge green">Finished</span>}<button className="link-btn" aria-label={`Remove ${r.topic.title}`} onClick={() => ask({ title: 'Remove this revision plan?', text: r.topic.title, action: 'Remove', onConfirm: () => setRev((l) => l.filter((x) => x.id !== r.id)) })}><Trash2 size={14} /></button></div></div>
              <div className="row wrap mt-3">{STEPS.map((n, i) => <span key={n} className={`badge ${r.done.includes(i) ? 'green' : ''}`}>{r.done.includes(i) ? '✓ ' : ''}Day {n}</span>)}</div>
              {r.date && <div className="row wrap mt-3"><Link className="btn sm" to={`/student/study-tools?tab=quiz&topic=${r.topicId}`}>Quiz</Link><Link className="btn sm" to={`/student/study-tools?tab=flashcards&topic=${r.topicId}`}>Flashcards</Link><button className="btn sm primary" disabled={r.date > today} onClick={() => { setRev((l) => l.map((x) => (x.id === r.id ? { ...x, done: [...x.done, r.next] } : x))); st.track('revision', 10); }}>Mark as revised</button></div>}</div>)}</div>
        </div>
      )}
      {form && <Modal title={form.id ? 'Edit session' : 'Add session'} onClose={() => setForm(null)}><form className="list" onSubmit={save}><label className="field">What will you study?<input className="input" required pattern=".*\S.*" maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label><div className="form-grid"><label className="field">Date<input className="input" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label><label className="field">Time<input className="input" type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label><label className="field">Minutes<input className="input" type="number" min="5" max="480" step="5" required value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} /></label></div><button className="btn primary">Save</button></form></Modal>}
      {auto && <Modal title="Plan a roadmap" onClose={() => setAuto(null)}><form className="list" onSubmit={makePlan}><label className="field">Roadmap<select className="input" value={auto.path} onChange={(e) => setAuto({ ...auto, path: e.target.value })}>{paths.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label><div className="form-grid"><label className="field">Start<input className="input" type="date" min={today} required value={auto.start} onChange={(e) => setAuto({ ...auto, start: e.target.value })} /></label><label className="field">Time<input className="input" type="time" required value={auto.time} onChange={(e) => setAuto({ ...auto, time: e.target.value })} /></label><label className="field">Minutes per day<input className="input" type="number" min="30" max="300" required value={auto.minutes} onChange={(e) => setAuto({ ...auto, minutes: e.target.value })} /></label></div>
        <fieldset className="m-0 border-0 p-0"><legend className="small muted mb-2">Study days</legend><div className="row wrap">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((n, i) => <label key={n} className="row small" style={{ gap: 4 }}><input type="checkbox" checked={auto.days.includes(i)} onChange={() => setAuto({ ...auto, days: auto.days.includes(i) ? auto.days.filter((x) => x !== i) : [...auto.days, i] })} /> {n}</label>)}</div></fieldset><p className="muted small">Topics you have completed are skipped. {allTopics.filter((t) => st.topicsDone.includes(t.id)).length} completed so far.</p><button className="btn primary" disabled={!auto.days.length}>Create sessions</button></form></Modal>}
      {dialog}<Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
