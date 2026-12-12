import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UploadCloud, FileSpreadsheet, Rows3, Columns3, AlertTriangle, Hash, Search, X, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Download, FileText, Filter as FilterIcon, Eye, Plus, Trash2, Table2, BarChart3, ClipboardList, Grid3x3, LayoutDashboard, MessageCircleQuestion, Save, Sparkles, Target,
} from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState, ErrorState, Loader } from '../../components/common/Feedback.jsx';
import { useConfirm } from '../../components/common/Learning.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { datasetStore } from '../../services/idb.js';
import { allDatasets, datasetById } from '../../modules/data-analytics/datasets.js';
import ChartView from '../../modules/data-analyzer/ChartView.jsx';
import { AskTab, ChallengesPanel, CleanTab, CorrelationTab, DashboardTab, useAnalysis } from '../../modules/data-analyzer/LabTabs.jsx';
import { runJob } from '../../modules/data-analyzer/worker.js';
import {
  ACCEPT, MAX_FILE_MB, parseCsvText, profile, applyView, aggregate, isId, FILTER_OPS, exportCsv, exportExcel, exportHtmlReport, insightsFor, fmt, num, isMissing,
} from '../../modules/data-analyzer/analyzer.js';

const PAGE = 25;

function Kpi({ icon: Icon, label, value, tone = 'var(--primary)' }) {
  return (
    <div className="card row" style={{ padding: 16 }}>
      <span className="icon-tile" style={{ background: 'var(--card-2)', color: tone }}><Icon size={20} /></span>
      <div className="min-w-0"><div className="muted small">{label}</div><b className="text-xl">{value}</b></div>
    </div>
  );
}

function Uploader({ onFile, onSample, onSaved, busy }) {
  const [saved, setSaved] = useState([]);
  const [dialog, ask] = useConfirm();
  const refresh = () => datasetStore.list().then(setSaved, () => setSaved([]));
  useEffect(() => { refresh(); }, []);
  const [drag, setDrag] = useState(false);
  const input = useRef(null);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div
        className="card flex cursor-pointer flex-col items-center justify-center gap-3 text-center transition-colors"
        style={{ minHeight: 260, borderStyle: 'dashed', borderWidth: 2, borderColor: drag ? 'var(--primary)' : 'var(--border)', background: drag ? 'color-mix(in srgb, var(--primary) 8%, var(--card))' : undefined }}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]); }}
        role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()} aria-label="Upload a CSV or Excel file"
      >
        {busy ? <Loader label="Reading file…" /> : (
          <>
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}><UploadCloud size={46} color="var(--primary)" /></motion.div>
            <h3>Drop a CSV or Excel file here</h3>
            <p className="muted small">or click to browse · .csv, .xlsx, .xls · up to {MAX_FILE_MB} MB · processed only in your browser</p>
            <span className="btn primary sm">Choose file</span>
          </>
        )}
        <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => { if (e.target.files[0]) onFile(e.target.files[0]); e.target.value = ''; }} />
      </div>
      <div className="card">
        <h3 className="mb-1" style={{ fontSize: 16 }}>Or try a sample dataset</h3>
        <p className="muted small mb-3">Invented data, from 11 to 1,500 rows.</p>
        <div className="list" style={{ gap: 8, maxHeight: 420, overflowY: 'auto' }}>
          {allDatasets.map((d) => (
            <button key={d.id} type="button" className="list-item text-left" style={{ cursor: 'pointer' }} onClick={() => onSample(d.id)}>
              <FileSpreadsheet size={18} color="var(--primary)" className="shrink-0" />
              <div className="min-w-0"><b className="small">{d.name}</b><div className="muted" style={{ fontSize: 12 }}>{d.description}</div></div>
            </button>
          ))}
        </div>
      </div>
      {saved.length > 0 && (
        <div className="card lg:col-span-2">
          <h3 className="mb-3" style={{ fontSize: 16 }}>My saved datasets</h3>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {saved.map((d) => (
              <div key={d.id} className="list-item">
                <button type="button" className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 text-left" onClick={() => onSaved(d.id)}><b className="small block truncate">{d.name}</b><span className="muted" style={{ fontSize: 12 }}>{d.rowCount.toLocaleString('en-IN')} rows · {d.colCount} columns · {d.savedAt.slice(0, 10)}</span></button>
                <button type="button" className="link-btn" aria-label={`Delete ${d.name}`} onClick={() => ask({ title: 'Delete this dataset?', text: `“${d.name}” will be removed from this browser.`, onConfirm: () => datasetStore.remove(d.id).then(refresh) })}><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
      {dialog}
    </div>
  );
}

export default function DataAnalyzer() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null); // { name, columns, rows, sheets?, sheet?, file? }
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('preview');
  const [toast, setToast] = useState('');
  const [history, setHistory] = useState([]); // cleaning steps: { label, before }
  const st = useStudent();
  // preview state
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState([]);
  const [draft, setDraft] = useState({ column: '', op: 'contains', value: '' });
  const [sort, setSort] = useState(null);
  const [hidden, setHidden] = useState([]);
  const [page, setPage] = useState(0);
  const [showCols, setShowCols] = useState(false);
  // chart state
  const [chart, setChart] = useState({ x: '', y: '', agg: 'sum', type: 'bar' });

  const load = useCallback((d) => {
    setData(d); setError(''); setSearch(''); setFilters([]); setSort(null); setHidden([]); setPage(0); setTab('preview'); setHistory([]);
    setDraft({ column: d.columns[0], op: 'contains', value: '' });
    const stats = profile(d.columns, d.rows);
    const text = stats.find((s) => s.type === 'text' && s.unique > 1 && s.unique <= 20);
    const numbers = stats.filter((s) => s.type === 'numeric' && !isId(s, d.rows.length));
    const numeric = numbers.find((s) => /revenue|sales|amount|profit|score|salary/i.test(s.name)) ?? numbers[0];
    setChart({ x: (text || stats[0]).name, y: numeric?.name ?? d.columns[0], agg: numeric ? 'sum' : 'count', type: 'bar' });
  }, []);

  const loadSample = useCallback((id) => {
    const ds = datasetById(id);
    if (!ds) return;
    try { load({ name: ds.file, sampleId: id, ...parseCsvText(ds.csv) }); } catch (e) { setError(e.message); }
  }, [load]);

  useEffect(() => {
    const id = params.get('dataset');
    if (id) loadSample(id);
  }, [params, loadSample]);

  const onFile = async (file, sheet) => {
    setBusy(true); setError('');
    try { load({ name: file.name, file, ...(await runJob('parse', { file, sheet })) }); }
    catch (e) { setError(e.message || 'Could not read this file.'); }
    finally { setBusy(false); }
  };

  const openSaved = async (id) => {
    try { const d = await datasetStore.get(id); if (d) load(d); else setError('This dataset no longer exists.'); } catch { setError('The saved dataset could not be read.'); }
  };
  const saveDataset = async () => {
    const { name, columns, rows, sampleId } = data; const id = data.id ?? Date.now();
    try { await datasetStore.put({ id, name, columns, rows, sampleId, savedAt: new Date().toISOString() }); setData((d) => ({ ...d, id })); setToast('Saved in this browser'); } catch { setToast('Saving failed: the browser storage may be full or blocked'); }
  };
  // Cleaning replaces columns and rows; filters that use a removed column are dropped.
  const setTable = (next) => {
    setData((d) => ({ ...d, ...next })); setPage(0);
    setFilters((f) => f.filter((x) => next.columns.includes(x.column))); setHidden((h) => h.filter((c) => next.columns.includes(c)));
    setSort((x) => (x && next.columns.includes(x.column) ? x : null));
    setDraft((d) => (next.columns.includes(d.column) ? d : { ...d, column: next.columns[0] }));
    setChart((c) => ({ ...c, x: next.columns.includes(c.x) ? c.x : next.columns[0], y: next.columns.includes(c.y) ? c.y : next.columns[0] }));
  };
  const applyClean = (next, label) => { setHistory((h) => [...h, { label, before: { columns: data.columns, rows: data.rows } }].slice(-20)); setTable(next); st.track('clean', 2); setToast('Step applied'); };
  const undo = () => { const last = history.at(-1); setHistory((h) => h.slice(0, -1)); setTable(last.before); setToast('Last step undone'); };

  const table = useMemo(() => (data ? { columns: data.columns, rows: data.rows } : null), [data?.columns, data?.rows]); // eslint-disable-line react-hooks/exhaustive-deps
  const analysis = useAnalysis(table);
  const stats = useMemo(() => (data ? profile(data.columns, data.rows) : []), [data]);
  const view = useMemo(() => (data ? applyView(data.rows, { search, filters, sort, columns: data.columns }) : []), [data, search, filters, sort]);
  const visibleCols = data ? data.columns.filter((c) => !hidden.includes(c)) : [];
  const visIdx = visibleCols.map((c) => data.columns.indexOf(c));
  const pages = Math.max(1, Math.ceil(view.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const missingCells = stats.reduce((s, c) => s + c.missing, 0);
  const chartData = useMemo(() => (data && chart.x ? aggregate(data.columns, view, chart.x, chart.y, chart.agg) : { data: [] }), [data, view, chart]);
  const insights = useMemo(() => (data ? insightsFor(stats, data.rows.length) : []), [stats, data]);

  const reset = () => { setData(null); setParams({}); setError(''); };
  const addFilter = (e) => {
    e.preventDefault();
    const op = FILTER_OPS[draft.op];
    if (!op.noValue && draft.value.trim() === '') return setToast('Enter a value for the filter');
    if (op.numeric && Number.isNaN(Number(draft.value))) return setToast('This filter needs a number');
    setFilters((f) => [...f, { ...draft, id: Date.now() }]); setDraft({ ...draft, value: '' }); setPage(0);
  };
  const toggleSort = (column) => setSort((s) => (s?.column === column ? (s.dir === 'asc' ? { column, dir: 'desc' } : null) : { column, dir: 'asc' }));
  const viewRows = () => view.map((r) => visIdx.map((i) => r[i]));
  const base = data?.name.replace(/\.[^.]+$/, '') ?? 'data';

  return (
    <>
      <PageHead title="Data Analytics Lab" subtitle="Upload CSV or Excel data, clean it, find patterns and build a dashboard. Everything runs in your browser.">
        {data && <button className="btn sm" onClick={reset}><UploadCloud size={14} /> New file</button>}
      </PageHead>

      {error && <div className="card mb-4"><ErrorState title="Could not load the data" text={error} onRetry={() => setError('')} /></div>}
      {!data && <><Uploader onFile={onFile} onSample={loadSample} onSaved={openSaved} busy={busy} /><div className="mt-8"><ChallengesPanel onOpen={loadSample} /></div></>}

      {data && (
        <>
          <div className="card row wrap mb-4" style={{ padding: 14 }}>
            <FileSpreadsheet size={20} color="var(--primary)" />
            <b className="min-w-0 break-all">{data.name}</b>
            {data.sheets?.length > 1 && (
              <select className="input sel-sm" value={data.sheet} onChange={(e) => onFile(data.file, e.target.value)} aria-label="Worksheet">
                {data.sheets.map((s) => <option key={s}>{s}</option>)}
              </select>
            )}
            <span className="muted small ml-auto">{view.length !== data.rows.length ? `${view.length} of ${data.rows.length} rows after filters` : `${data.rows.length} rows`}</span>
            <button className="btn sm" onClick={saveDataset}><Save size={14} /> Save</button>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi icon={Rows3} label="Total rows" value={data.rows.length.toLocaleString('en-IN')} />
            <Kpi icon={Columns3} label="Total columns" value={data.columns.length} />
            <Kpi icon={AlertTriangle} label="Missing cells" value={missingCells} tone={missingCells ? 'var(--warning)' : 'var(--success)'} />
            <Kpi icon={Hash} label="Numeric columns" value={stats.filter((s) => s.type === 'numeric').length} />
          </div>

          <div className="tabs mb-4" role="tablist">
            {[['preview', 'Preview', Table2], ['stats', 'Statistics', ClipboardList], ['clean', 'Quality & cleaning', Sparkles], ['correlation', 'Correlation', Grid3x3], ['charts', 'Charts', BarChart3], ['dashboard', 'Dashboard', LayoutDashboard], ['ask', 'Ask', MessageCircleQuestion], ['report', 'Report', FileText], ['challenges', 'Challenges', Target]].map(([k, l, I]) => (
              <button key={k} role="tab" aria-selected={tab === k} className={`row ${tab === k ? 'active' : ''}`} style={{ gap: 6 }} onClick={() => setTab(k)}><I size={15} /> {l}</button>
            ))}
          </div>

          {tab === 'preview' && (
            <div className="card min-w-0">
              <div className="mb-3 flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-0 flex-1 basis-56">
                  <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input className="input" style={{ paddingLeft: 36 }} placeholder="Search all columns…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} aria-label="Search rows" />
                </div>
                <div className="relative">
                  <button className="btn sm" onClick={() => setShowCols((s) => !s)} aria-expanded={showCols}><Eye size={14} /> Columns ({visibleCols.length}/{data.columns.length})</button>
                  {showCols && (
                    <div className="st-dropdown" style={{ top: 42, right: 0, width: 260, maxHeight: 320, overflowY: 'auto' }}>
                      <div className="row between small px-2 pb-2"><button className="link-btn" onClick={() => setHidden([])}>Show all</button><button className="link-btn" onClick={() => setShowCols(false)}>Done</button></div>
                      {data.columns.map((c) => (
                        <label key={c} className="item small" style={{ alignItems: 'center' }}>
                          <input type="checkbox" checked={!hidden.includes(c)} disabled={!hidden.includes(c) && visibleCols.length === 1}
                            onChange={() => setHidden((h) => (h.includes(c) ? h.filter((x) => x !== c) : [...h, c]))} /> {c}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <button className="btn sm" onClick={() => exportCsv(`${base}_filtered.csv`, visibleCols, viewRows())}><Download size={14} /> CSV</button>
                <button className="btn sm" onClick={() => exportExcel(`${base}_filtered.xlsx`, visibleCols, viewRows())}><Download size={14} /> Excel</button>
              </div>

              <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={addFilter}>
                <FilterIcon size={16} className="text-muted" />
                <select className="input sel-sm" value={draft.column} onChange={(e) => setDraft({ ...draft, column: e.target.value })} aria-label="Filter column">{data.columns.map((c) => <option key={c}>{c}</option>)}</select>
                <select className="input sel-sm" value={draft.op} onChange={(e) => setDraft({ ...draft, op: e.target.value })} aria-label="Filter operator">{Object.entries(FILTER_OPS).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}</select>
                {!FILTER_OPS[draft.op].noValue && <input className="input" style={{ width: 160 }} value={draft.value} onChange={(e) => setDraft({ ...draft, value: e.target.value })} placeholder="value" aria-label="Filter value" />}
                <button className="btn sm"><Plus size={14} /> Add filter</button>
              </form>
              {filters.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-2">
                  {filters.map((f) => (
                    <span key={f.id} className="chip row" style={{ gap: 6 }}>{f.column} {FILTER_OPS[f.op].label} {f.value}
                      <button type="button" className="link-btn" onClick={() => setFilters((l) => l.filter((x) => x.id !== f.id))} aria-label="Remove filter"><X size={13} /></button>
                    </span>
                  ))}
                  <button className="link-btn" onClick={() => setFilters([])}>Clear all</button>
                </div>
              )}

              {view.length === 0 ? <EmptyState icon={Search} title="No rows match" text="Change the search or remove a filter." /> : (
                <div className="table-wrap" style={{ maxHeight: 560 }}>
                  <table className="table analyzer-table">
                    <thead><tr><th style={{ width: 48 }}>#</th>{visibleCols.map((c) => (
                      <th key={c} onClick={() => toggleSort(c)} style={{ cursor: 'pointer', whiteSpace: 'nowrap' }} aria-sort={sort?.column === c ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        {c} {sort?.column === c && (sort.dir === 'asc' ? <ChevronUp size={12} className="inline" /> : <ChevronDown size={12} className="inline" />)}
                      </th>
                    ))}</tr></thead>
                    <tbody>{view.slice(cur * PAGE, cur * PAGE + PAGE).map((r, i) => (
                      <tr key={cur * PAGE + i}>
                        <td className="muted">{cur * PAGE + i + 1}</td>
                        {visIdx.map((ci) => <td key={ci} className={isMissing(r[ci]) ? 'missing' : num(r[ci]) !== null ? 'numcell' : ''}>{isMissing(r[ci]) ? 'missing' : r[ci]}</td>)}
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
              {view.length > PAGE && (
                <div className="pager">
                  <span>Rows {cur * PAGE + 1}–{Math.min(view.length, (cur + 1) * PAGE)} of {view.length}</span>
                  <div className="row" style={{ gap: 6 }}>
                    <button className="btn sm" disabled={cur === 0} onClick={() => setPage(cur - 1)} aria-label="Previous page"><ChevronLeft size={14} /></button>
                    <span className="small">Page {cur + 1} / {pages}</span>
                    <button className="btn sm" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)} aria-label="Next page"><ChevronRight size={14} /></button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'stats' && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {stats.map((s) => {
                const pct = Math.round((s.missing / data.rows.length) * 100);
                return (
                  <div key={s.name} className="card flex flex-col gap-2">
                    <div className="row between"><b className="min-w-0 truncate" title={s.name}>{s.name}</b><span className={`badge ${s.type === 'numeric' ? 'blue' : 'purple'}`}>{s.type}</span></div>
                    <div className="small muted">Missing: <b style={{ color: s.missing ? 'var(--warning)' : 'var(--success)' }}>{s.missing}</b> ({pct}%) · Unique: <b className="text-ink">{s.unique}</b></div>
                    <div className="progress"><span style={{ width: `${100 - pct}%`, background: pct ? 'var(--warning)' : 'var(--success)' }} /></div>
                    {s.type === 'numeric' ? (
                      <div className="mt-1 grid grid-cols-3 gap-2 small">
                        {[['Total', s.sum], ['Average', s.mean], ['Median', s.median], ['Min', s.min], ['Max', s.max], ['Std dev', s.std]].map(([l, v]) => (
                          <div key={l} className="list-item" style={{ display: 'block', padding: 8 }}><div className="muted" style={{ fontSize: 11 }}>{l}</div><b>{fmt(v)}</b></div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-1 list" style={{ gap: 6 }}>
                        {(s.top || []).slice(0, 5).map(([v, c]) => (
                          <div key={v} className="small"><div className="row between"><span className="min-w-0 truncate">{v}</span><span className="muted">{c}</span></div>
                            <div className="progress" style={{ height: 5 }}><span style={{ width: `${(c / data.rows.length) * 100}%` }} /></div></div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'charts' && (
            <div className="card min-w-0">
              <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <label className="field">Group by (X axis)<select className="input" value={chart.x} onChange={(e) => setChart({ ...chart, x: e.target.value })}>{data.columns.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label className="field">Aggregation<select className="input" value={chart.agg} onChange={(e) => setChart({ ...chart, agg: e.target.value })}><option value="sum">Sum</option><option value="avg">Average</option><option value="count">Count of rows</option><option value="min">Minimum</option><option value="max">Maximum</option></select></label>
                <label className="field">Value (Y axis)<select className="input" value={chart.y} disabled={chart.agg === 'count'} onChange={(e) => setChart({ ...chart, y: e.target.value })}>{stats.filter((s) => s.type === 'numeric').map((s) => <option key={s.name}>{s.name}</option>)}{!stats.some((s) => s.type === 'numeric') && <option value="">No numeric columns</option>}</select></label>
                <label className="field">Chart type<select className="input" value={chart.type} onChange={(e) => setChart({ ...chart, type: e.target.value })}><option value="bar">Bar</option><option value="line">Line</option><option value="area">Area</option><option value="pie">Donut</option></select></label>
              </div>
              <b className="small">{chart.agg === 'count' ? 'Number of rows' : `${{ sum: 'Total', avg: 'Average', min: 'Minimum', max: 'Maximum' }[chart.agg]} ${chart.y}`} by {chart.x}</b>
              {chartData.truncated && <span className="muted small"> · showing top 15 of {chartData.groups} groups</span>}
              {chartData.data.length === 0 ? <EmptyState icon={BarChart3} title="Nothing to chart" text="Pick a different column or clear filters." /> : (
                <div className="mt-3"><ChartView data={chartData.data} type={chart.type} label={chart.agg === 'count' ? 'Rows' : chart.y} height={340} /></div>
              )}
              <p className="muted small mt-2">Charts use the rows left after your search and filters on the Preview tab.</p>
            </div>
          )}

          {tab === 'clean' && <CleanTab data={data} analysis={analysis} history={history} onApply={applyClean} onUndo={undo} />}
          {tab === 'correlation' && <CorrelationTab data={data} analysis={analysis} />}
          {tab === 'dashboard' && <DashboardTab data={data} rows={view} stats={stats} name={data.name} />}
          {tab === 'ask' && <AskTab data={data} rows={view} stats={stats} />}
          {tab === 'challenges' && <ChallengesPanel onOpen={loadSample} current={data.sampleId} />}

          {tab === 'report' && (
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="card">
                <h3 className="mb-3">Key observations</h3>
                <ul className="m-0 list-disc space-y-2 pl-5 small" style={{ lineHeight: 1.6 }}>{insights.map((i) => <li key={i}>{i}</li>)}</ul>
                <p className="muted small mt-4">These observations are calculated from the column statistics (rule-based), not generated by an AI model.</p>
              </div>
              <div className="card list">
                <h3 style={{ fontSize: 16 }}>Export</h3>
                <button className="btn" onClick={() => { exportHtmlReport({ name: data.name, columns: data.columns, rows: view, stats: profile(data.columns, view), insights: insightsFor(profile(data.columns, view), view.length || 1) }); setToast('Report downloaded'); }}><FileText size={16} /> HTML report (printable)</button>
                <button className="btn" onClick={() => { exportExcel(`${base}_report.xlsx`, data.columns, view, profile(data.columns, view)); setToast('Excel workbook downloaded'); }}><FileSpreadsheet size={16} /> Excel: data + summary</button>
                <button className="btn" onClick={() => { exportCsv(`${base}_summary.csv`, ...(() => { const s = profile(data.columns, view); return [['Column', 'Type', 'Missing', 'Unique', 'Total', 'Average', 'Min', 'Max'], s.map((c) => [c.name, c.type, c.missing, c.unique, c.sum ?? '', c.mean ?? '', c.min ?? '', c.max ?? ''])]; })()); setToast('Summary CSV downloaded'); }}><Download size={16} /> Column summary (CSV)</button>
                <button className="btn danger" onClick={reset}><Trash2 size={16} /> Close dataset</button>
                {(filters.length > 0 || search) && <p className="muted small">Exports include only the {view.length} rows that match your current filters.</p>}
              </div>
            </div>
          )}
        </>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
