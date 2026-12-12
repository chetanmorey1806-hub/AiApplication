// Quality & cleaning, correlation, dashboard, question and challenge tabs of the Data Analytics Lab.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, LayoutDashboard, Lightbulb, MessageCircleQuestion, Plus, Trash2, Undo2 } from 'lucide-react';
import { LevelBadge, Modal } from '../../components/common/ui.jsx';
import { EmptyState, ErrorState, Loader } from '../../components/common/Feedback.jsx';
import { SourceNote, useConfirm } from '../../components/common/Learning.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { allDatasets, datasetById } from '../data-analytics/datasets.js';
import { aggregate, fmt, num } from './analyzer.js';
import { askData, suggestQuestions } from './ask.js';
import { answerOf, checkChallenge, dataChallenges } from './challenges.js';
import ChartView, { tooltip } from './ChartView.jsx';
import { cleaningOps, strength } from './quality.js';
import { runJob } from './worker.js';
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';

/** Quality and correlation for the current data, calculated in a worker. */
export function useAnalysis(data) {
  const [state, setState] = useState({ busy: true });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (!data) return undefined;
    let live = true;
    setState({ busy: true });
    runJob('analyse', { columns: data.columns, rows: data.rows }).then((r) => live && setState({ busy: false, ...r }), (e) => live && setState({ busy: false, error: e.message }));
    return () => { live = false; };
  }, [data, tries]);
  return { ...state, retry: () => setTries((t) => t + 1) };
}

function Gauge({ score }) {
  const word = score >= 95 ? 'Very good' : score >= 85 ? 'Good' : score >= 70 ? 'Needs cleaning' : 'Poor';
  const len = Math.PI * 80;
  return (
    <div className="text-center">
      <svg viewBox="0 0 200 116" width="100%" style={{ maxWidth: 240 }} role="img" aria-label={`Data quality score ${score} of 100, ${word}`}>
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--card-2)" strokeWidth="16" strokeLinecap="round" />
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--c1)" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${(score / 100) * len} ${len}`} />
        <text x="100" y="92" textAnchor="middle" fontSize="38" fontWeight="700" fill="var(--text)">{score}</text>
      </svg>
      <b>{word}</b>
    </div>
  );
}

export function CleanTab({ data, analysis, history, onApply, onUndo }) {
  const [op, setOp] = useState('trim');
  const [o, setO] = useState({ column: '', find: '', value: '' });
  const [error, setError] = useState('');
  const def = cleaningOps[op];
  const q = analysis.quality;
  const column = def.scope === 'none' ? '' : data.columns.includes(o.column) ? o.column : def.scope === 'column' ? data.columns[0] : '';
  const param = def.param && (def.param.options.some(([v]) => v === o[def.param.key]) ? o[def.param.key] : def.param.options[0][0]);
  const opts = { ...o, column, ...(def.param ? { [def.param.key]: param } : {}) };
  const apply = (e) => {
    e.preventDefault(); setError('');
    try {
      const r = def.run({ columns: data.columns, rows: data.rows }, opts);
      if (!r.changed) return setError('Nothing to change: this step does not affect the data.');
      if (!r.rows.length) return setError('This would delete every row, so it was not applied.');
      onApply({ columns: r.columns, rows: r.rows }, `${def.label}${column ? ` in “${column}”` : ''}: ${r.changed.toLocaleString('en-IN')} changed`);
    } catch (x) { setError(x.message); }
  };
  const quick = (id, column2, extra = {}) => { setOp(id); setO((s) => ({ ...s, column: column2, ...extra })); setError(''); };
  if (analysis.error) return <div className="card"><ErrorState text={analysis.error} onRetry={analysis.retry} /></div>;
  if (!q) return <Loader label="Checking the data…" />;
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]" aria-busy={analysis.busy}>
      <div className="list">
        <div className="card"><h3 className="mb-3" style={{ fontSize: 16 }}>Data quality score</h3><Gauge score={q.score} />
          <dl className="m-0 mt-4 space-y-1.5">{q.parts.map((p) => <div key={p.label} className="row between small"><dt className="muted">{p.label}</dt><dd className="m-0 font-semibold">{p.value}%</dd></div>)}</dl></div>
        <div className="card">
          <div className="row between mb-2"><h3 style={{ fontSize: 16 }}>Steps taken</h3><button className="btn sm" disabled={!history.length} onClick={onUndo}><Undo2 size={14} /> Undo</button></div>
          {history.length ? <ol className="small m-0 space-y-1.5 pl-4">{history.map((h, i) => <li key={i}>{h.label}</li>)}</ol> : <p className="muted small">No changes yet. Your original file is never modified.</p>}
        </div>
      </div>
      <div className="list min-w-0">
        <form className="card" onSubmit={apply}>
          <h3 className="mb-3" style={{ fontSize: 16 }}>Cleaning playground</h3>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <label className="field">Step<select className="input" value={op} onChange={(e) => { setOp(e.target.value); setError(''); }}>{Object.entries(cleaningOps).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
            {def.scope !== 'none' && <label className="field">Column<select className="input" value={column} onChange={(e) => setO({ ...o, column: e.target.value })}>{def.scope === 'optional' && <option value="">All columns</option>}{data.columns.map((c) => <option key={c}>{c}</option>)}</select></label>}
            {def.param && <label className="field">{def.param.label}<select className="input" value={param} onChange={(e) => setO({ ...o, [def.param.key]: e.target.value })}>{def.param.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>}
            {def.find && <label className="field">Find (whole cell)<input className="input" value={o.find} onChange={(e) => setO({ ...o, find: e.target.value })} /></label>}
            {def.value?.(opts) && <label className="field">{op === 'rename' ? 'New name' : op === 'replace' ? 'Replace with' : 'Value'}<input className="input" value={o.value} onChange={(e) => setO({ ...o, value: e.target.value })} /></label>}
          </div>
          <div className="row wrap mt"><button className="btn primary">Apply step</button>{error && <span className="field-error" role="alert">{error}</span>}</div>
        </form>
        <div className="card">
          <h3 className="mb-3" style={{ fontSize: 16 }}>Problems found</h3>
          <div className="list">
            {q.dups.length > 0 && <div className="list-item small between wrap"><span><b>{q.dups.length} duplicate row(s)</b> <span className="muted">such as row {q.dups[0].row + 1}, a copy of row {q.dups[0].first + 1}</span></span><button className="btn sm" onClick={() => quick('dedupe', '')}>Fix</button></div>}
            {q.cols.filter((c) => c.missing).map((c) => <div key={`m${c.name}`} className="list-item small between wrap"><span><b>{c.name}</b>: {c.missing} missing ({((c.missing / data.rows.length) * 100).toFixed(1)}%)</span><button className="btn sm" onClick={() => quick('fill', c.name, { method: c.type === 'numeric' ? 'median' : 'mode' })}>Fill</button></div>)}
            {q.cols.filter((c) => c.variants.length).map((c) => <div key={`v${c.name}`} className="list-item small between wrap"><span><b>{c.name}</b>: same value written differently, such as {c.variants[0].map((v) => `“${v}”`).join(' and ')}</span><button className="btn sm" onClick={() => (c.variants.some((s) => s.some((v) => v !== v.trim())) ? quick('trim', c.name) : quick('case', c.name, { mode: 'title' }))}>Fix</button></div>)}
            {q.cols.filter((c) => c.outliers).map((c) => <div key={`o${c.name}`} className="list-item small between wrap"><span><b>{c.name}</b>: {c.outliers} outlier(s) <span className="muted">by the 1.5 × IQR rule. Check them before deleting: they can be real.</span></span><button className="btn sm" onClick={() => quick('dropOutliers', c.name)}>Review step</button></div>)}
            {!q.dups.length && !q.cols.some((c) => c.missing || c.variants.length || c.outliers) && <EmptyState icon={CheckCircle2} title="No problems found" text="This dataset is ready for analysis." />}
          </div>
        </div>
      </div>
    </div>
  );
}

// Diverging scale: blue for positive, red for negative, neutral in the middle.
const cell = (r) => (r === null ? 'transparent' : `color-mix(in srgb, var(${r >= 0 ? '--c1' : '--c8'}) ${Math.round(Math.abs(r) * 85)}%, var(--card-2))`);
export function CorrelationTab({ data, analysis }) {
  const c = analysis.correlation;
  const [sel, setSel] = useState(null);
  const pairs = useMemo(() => (c ? c.cols.flatMap((a, i) => c.cols.slice(i + 1).map((b, k) => ({ a, b, r: c.matrix[i][i + 1 + k] }))).filter((p) => p.r !== null).sort((x, y) => Math.abs(y.r) - Math.abs(x.r)) : []), [c]);
  const cur = sel && c?.cols.includes(sel.a) && c.cols.includes(sel.b) ? pairs.find((p) => (p.a === sel.a && p.b === sel.b) || (p.a === sel.b && p.b === sel.a)) : pairs[0];
  const points = useMemo(() => {
    if (!cur) return [];
    const x = data.columns.indexOf(cur.a); const y = data.columns.indexOf(cur.b);
    const all = data.rows.map((r) => ({ x: num(r[x]), y: num(r[y]) })).filter((p) => p.x !== null && p.y !== null);
    const step = Math.ceil(all.length / 600); return all.filter((_, i) => i % step === 0);
  }, [cur, data]);
  if (analysis.error) return <div className="card"><ErrorState text={analysis.error} onRetry={analysis.retry} /></div>;
  if (!c) return <Loader label="Calculating correlations…" />;
  if (c.cols.length < 2) return <div className="card"><EmptyState title="Not enough numeric columns" text="Correlation needs at least two columns with numbers." /></div>;
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <div className="card min-w-0">
        <h3 style={{ fontSize: 16 }}>Correlation heatmap</h3>
        <p className="muted small mb-4 mt-1">1 means both rise together, −1 means one falls as the other rises, 0 means no straight-line link. Select a cell to see the points.</p>
        <div className="overflow-x-auto">
          <table className="heat"><thead><tr><td />{c.cols.map((n) => <th key={n} scope="col"><span>{n}</span></th>)}</tr></thead>
            <tbody>{c.cols.map((a, i) => <tr key={a}><th scope="row">{a}</th>{c.cols.map((b, j) => { const r = c.matrix[i][j]; return <td key={b}>{i === j ? <span className="diag" aria-label="same column">–</span> : <button type="button" style={{ background: cell(r), outline: cur && ((cur.a === a && cur.b === b) || (cur.a === b && cur.b === a)) ? '2px solid var(--text)' : undefined }} title={`${a} and ${b}: ${r?.toFixed(2) ?? 'n/a'}`} onClick={() => setSel({ a, b })}>{r === null ? 'n/a' : r.toFixed(2)}</button>}</td>; })}</tr>)}</tbody></table>
        </div>
        <div className="row small muted mt-4" style={{ gap: 8 }}>−1 <span style={{ width: 160, height: 10, borderRadius: 5, background: 'linear-gradient(90deg, var(--c8), var(--card-2), var(--c1))' }} /> +1</div>
      </div>
      {cur && (
        <div className="card min-w-0">
          <h3 style={{ fontSize: 16 }}>{cur.a} and {cur.b}</h3>
          <p className="small mb-3 mt-1">r = <b>{cur.r.toFixed(2)}</b>, a {strength(cur.r)} {cur.r >= 0 ? 'positive' : 'negative'} link. <span className="muted">Correlation does not prove cause.</span></p>
          <div style={{ height: 300 }}><ResponsiveContainer><ScatterChart margin={{ left: 0, right: 12, bottom: 18 }}><CartesianGrid stroke="var(--grid)" />
            <XAxis type="number" dataKey="x" name={cur.a} domain={['auto', 'auto']} tick={{ fill: 'var(--muted)', fontSize: 12 }} label={{ value: cur.a, position: 'insideBottom', offset: -10, fill: 'var(--muted)', fontSize: 12 }} />
            <YAxis type="number" dataKey="y" name={cur.b} domain={['auto', 'auto']} width={64} tick={{ fill: 'var(--muted)', fontSize: 12 }} tickFormatter={fmt} /><Tooltip {...tooltip} formatter={(v) => fmt(v)} />
            <Scatter data={points} fill="var(--c1)" fillOpacity={0.55} /></ScatterChart></ResponsiveContainer></div>
          <h4 className="mb-2 mt-4 text-sm">Strongest pairs</h4>
          <ul className="small m-0 list-none space-y-1 p-0">{pairs.slice(0, 5).map((p) => <li key={p.a + p.b} className="row between"><button className="link-btn text-left" onClick={() => setSel(p)}>{p.a} and {p.b}</button><b>{p.r.toFixed(2)}</b></li>)}</ul>
        </div>
      )}
    </div>
  );
}

const AGG = { sum: 'Total', avg: 'Average', count: 'Count', min: 'Minimum', max: 'Maximum' };
export function DashboardTab({ data, rows, stats, name }) {
  const [all, setAll] = usePersisted('dashboards_v1', {});
  const [form, setForm] = useState(null);
  const [dialog, ask] = useConfirm();
  const numeric = stats.filter((s) => s.type === 'numeric').map((s) => s.name);
  const widgets = all[name] ?? [];
  const set = (fn) => setAll((s) => ({ ...s, [name]: fn(s[name] ?? []) }));
  const start = (w) => setForm(w ?? { type: 'bar', x: stats.find((s) => s.type === 'text' && s.unique <= 30)?.name ?? data.columns[0], y: numeric.at(-1) ?? '', agg: numeric.length ? 'sum' : 'count', wide: false, title: '' });
  const auto = () => {
    const y = numeric.filter((n) => !/(^|_)id$/i.test(n)).at(-1); const cats = stats.filter((s) => s.type === 'text' && s.unique > 1 && s.unique <= 30).map((s) => s.name);
    const time = cats.find((c) => /month|date/i.test(c)); const id = Date.now();
    set(() => [
      { id, type: 'kpi', agg: 'count', x: '', y: '', title: 'Rows' }, ...(y ? [{ id: id + 1, type: 'kpi', agg: 'sum', y, title: '' }, { id: id + 2, type: 'kpi', agg: 'avg', y, title: '' }] : []),
      ...cats.filter((c) => c !== time).slice(0, 2).map((x, i) => ({ id: id + 3 + i, type: i ? 'pie' : 'bar', x, y: y ?? '', agg: y ? 'sum' : 'count', title: '' })),
      ...(time && y ? [{ id: id + 9, type: 'line', x: time, y, agg: 'sum', wide: true, title: '' }] : []),
    ]);
  };
  const nameOf = (w) => w.title || (w.agg === 'count' ? `Rows${w.x ? ` by ${w.x}` : ''}` : `${AGG[w.agg]} ${w.y}${w.type === 'kpi' ? '' : ` by ${w.x}`}`);
  const move = (i, d) => set((l) => { const a = [...l]; [a[i], a[i + d]] = [a[i + d], a[i]]; return a; });
  const kpi = (w) => { if (w.agg === 'count') return rows.length; const i = data.columns.indexOf(w.y); const v = rows.map((r) => num(r[i])).filter((x) => x !== null); if (!v.length) return 0; const s = v.reduce((a, b) => a + b, 0); return { sum: s, avg: s / v.length, min: v.reduce((a, b) => Math.min(a, b)), max: v.reduce((a, b) => Math.max(a, b)) }[w.agg]; };
  const valid = (w) => (w.type === 'kpi' || data.columns.includes(w.x)) && (w.agg === 'count' || data.columns.includes(w.y));
  return (
    <>
      <div className="row between wrap mb-4"><p className="muted small">Saved for “{name}”. Your filters on the Preview tab also apply here.</p><div className="row wrap">
        {widgets.length > 0 && <button className="btn sm" onClick={() => ask({ title: 'Clear this dashboard?', text: 'All widgets will be removed.', action: 'Clear', onConfirm: () => set(() => []) })}><Trash2 size={14} /> Clear</button>}
        <button className="btn sm primary" onClick={() => start()}><Plus size={14} /> Add widget</button></div></div>
      {!widgets.length && <div className="card"><EmptyState icon={LayoutDashboard} title="Build your dashboard" text="Add number cards and charts, or let DataMind create a first version from the column types." action={<button className="btn primary" onClick={auto}>Create a starter dashboard</button>} /></div>}
      <div className="grid gap-4 md:grid-cols-6">
        {widgets.map((w, i) => (
          <div key={w.id} className={`card min-w-0 ${w.wide ? 'md:col-span-6' : w.type === 'kpi' ? 'md:col-span-2' : 'md:col-span-3'}`}>
            <div className="row between" style={{ alignItems: 'flex-start' }}><b className="small">{nameOf(w)}</b><div className="row" style={{ gap: 2 }}>
              <button className="link-btn p-1" disabled={i === 0} style={{ opacity: i ? 1 : 0.3 }} onClick={() => move(i, -1)} aria-label="Move earlier"><ArrowUp size={14} /></button>
              <button className="link-btn p-1" disabled={i === widgets.length - 1} style={{ opacity: i === widgets.length - 1 ? 0.3 : 1 }} onClick={() => move(i, 1)} aria-label="Move later"><ArrowDown size={14} /></button>
              <button className="link-btn p-1" onClick={() => start(w)}>Edit</button>
              <button className="link-btn p-1" style={{ color: 'var(--danger)' }} onClick={() => set((l) => l.filter((x) => x.id !== w.id))} aria-label={`Remove ${nameOf(w)}`}><Trash2 size={14} /></button></div></div>
            {!valid(w) ? <p className="muted small mt-3">A column used here no longer exists. Edit or remove this widget.</p>
              : w.type === 'kpi' ? <div className="mt-3 text-3xl font-semibold">{fmt(kpi(w))}</div>
                : <div className="mt-3"><ChartView data={aggregate(data.columns, rows, w.x, w.y, w.agg, w.type === 'pie' ? 100 : 15).data} type={w.type} label={nameOf(w)} height={260} /></div>}
          </div>
        ))}
      </div>
      {form && (
        <Modal title={form.id ? 'Edit widget' : 'Add widget'} onClose={() => setForm(null)}>
          <form className="list" onSubmit={(e) => { e.preventDefault(); set((l) => (form.id ? l.map((x) => (x.id === form.id ? form : x)) : [...l, { ...form, id: Date.now() }])); setForm(null); }}>
            <div className="form-grid">
              <label className="field">Type<select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="kpi">Number card</option><option value="bar">Bar chart</option><option value="line">Line chart</option><option value="area">Area chart</option><option value="pie">Donut chart</option></select></label>
              <label className="field">Calculation<select className="input" value={form.agg} onChange={(e) => setForm({ ...form, agg: e.target.value })}>{Object.entries(AGG).filter(([k]) => k === 'count' || numeric.length).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
              {form.type !== 'kpi' && <label className="field">Group by<select className="input" value={form.x} onChange={(e) => setForm({ ...form, x: e.target.value })}>{data.columns.map((c) => <option key={c}>{c}</option>)}</select></label>}
              {form.agg !== 'count' && <label className="field">Value<select className="input" required value={form.y} onChange={(e) => setForm({ ...form, y: e.target.value })}>{numeric.map((c) => <option key={c}>{c}</option>)}</select></label>}
            </div>
            <label className="field">Title (optional)<input className="input" maxLength={60} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={nameOf({ ...form, title: '' })} /></label>
            <label className="row small"><input type="checkbox" checked={!!form.wide} onChange={(e) => setForm({ ...form, wide: e.target.checked })} /> Full width</label>
            <button className="btn primary">Save widget</button>
          </form>
        </Modal>
      )}
      {dialog}
    </>
  );
}

export function AskTab({ data, rows, stats }) {
  const [q, setQ] = useState('');
  const [log, setLog] = useState([]);
  const st = useStudent();
  const run = (text) => { if (!text.trim()) return; setLog((l) => [{ id: Date.now(), q: text, r: askData(text, data.columns, rows, stats) }, ...l].slice(0, 12)); setQ(''); st.track('ask', 1); };
  return (
    <>
      <SourceNote kind="rules">Your question is matched to column names and a calculation, then computed from your data. It understands totals, averages, counts, rankings, correlation and missing values.</SourceNote>
      <form className="card mb-4" onSubmit={(e) => { e.preventDefault(); run(q); }}>
        <div className="row"><input className="input" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Question about the data" placeholder="Average marks by city" /><button className="btn primary" disabled={!q.trim()}>Ask</button></div>
        <div className="chips mt">{suggestQuestions(stats, rows.length).map((s) => <button key={s} type="button" className="chip" onClick={() => run(s)}>{s}</button>)}</div>
      </form>
      {!log.length && <div className="card"><EmptyState icon={MessageCircleQuestion} title="Ask your first question" text="Use the column names of your dataset." /></div>}
      <div className="list">{log.map((x) => (
        <div key={x.id} className="card"><p className="muted small">{x.q}</p>
          {x.r ? <><p className="mt-1.5 font-medium">{x.r.answer}</p>{x.r.data?.length > 1 && <div className="mt-4"><ChartView data={x.r.data} type={x.r.time ? 'line' : 'bar'} label={x.r.label} height={240} /></div>}</>
            : <p className="mt-1.5">I could not match this to a calculation. Mention a number column and a category, for example “total {stats.find((s) => s.type === 'numeric')?.name ?? 'sales'} by {stats.find((s) => s.type === 'text')?.name ?? 'region'}”.</p>}
        </div>))}</div>
    </>
  );
}

export function ChallengesPanel({ onOpen, current }) {
  const st = useStudent();
  const [work, setWork] = usePersisted('data_challenges_v1', {}); // id -> { solved, tries }
  const [input, setInput] = useState({});
  const [msg, setMsg] = useState({});
  const [hint, setHint] = useState({});
  const first = useRef(current);
  const list = [...dataChallenges].sort((a, b) => (b.dataset === first.current) - (a.dataset === first.current));
  const solved = dataChallenges.filter((c) => work[c.id]?.solved).length;
  const submit = (c) => {
    const ok = checkChallenge(c, input[c.id] ?? ''); const w = work[c.id] ?? { tries: 0 };
    if (!w.solved) { st.recordAnswers([{ topicId: c.topicId, ok }]); if (ok) st.track('dataChallenge', 10); }
    setWork((s) => ({ ...s, [c.id]: { solved: w.solved || ok, tries: w.tries + 1 } }));
    setMsg((m) => ({ ...m, [c.id]: ok ? 'Correct!' : 'Not correct yet. Check your filters and rounding.' }));
  };
  return (
    <>
      <div className="row between mb-3"><h3 style={{ fontSize: 17 }}>Practical challenges</h3><span className="muted small">{solved} of {dataChallenges.length} solved</span></div>
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((c) => { const w = work[c.id]; return (
          <form key={c.id} className="card flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); submit(c); }}>
            <div className="row between"><b>{c.title}</b>{w?.solved ? <span className="badge green">Solved</span> : <LevelBadge level={c.level} />}</div>
            <p className="small" style={{ lineHeight: 1.6 }}>{c.question}</p>
            <div className="row between wrap small"><span className="muted">{datasetById(c.dataset).name}</span>{onOpen && <button type="button" className="link-btn" onClick={() => onOpen(c.dataset)}>{current === c.dataset ? 'Dataset is open' : 'Open dataset'}</button>}</div>
            <div className="row mt-auto"><input className="input" aria-label={`Answer for ${c.title}`} placeholder="Your answer" value={input[c.id] ?? ''} onChange={(e) => setInput({ ...input, [c.id]: e.target.value })} /><button className="btn primary" disabled={!(input[c.id] ?? '').trim()}>Check</button></div>
            <div className="small" role="status">{msg[c.id]}{w && !w.solved && w.tries >= 3 && <> The answer is <b>{typeof answerOf(c) === 'number' ? fmt(answerOf(c)) : answerOf(c)}</b>. Try to find out how to reach it.</>}</div>
            <button type="button" className="link-btn row w-fit" onClick={() => setHint({ ...hint, [c.id]: !hint[c.id] })} aria-expanded={!!hint[c.id]}><Lightbulb size={14} /> {hint[c.id] ? c.hint : 'Show hint'}</button>
          </form>); })}
      </div>
    </>
  );
}
export const sampleList = allDatasets;
