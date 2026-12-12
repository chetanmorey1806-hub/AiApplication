import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Braces, CheckCircle2, ChevronLeft, ChevronRight, Code2, Globe, Lightbulb, Loader2, Play, RotateCcw, ScanSearch, Send, Terminal, XCircle } from 'lucide-react';
import { PageHead } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { SourceBadge, SourceNote, TabBar } from '../../components/common/Learning.jsx';
import CodeEditor from '../../components/forms/CodeEditor.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import useTabParam from '../../hooks/useTabParam.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { jsChallenges, traceSamples, webTemplates } from '../../modules/coding/challenges.js';
import { explainError } from '../../modules/coding/errors.js';
import ErrorHelp from '../../modules/coding/ErrorHelp.jsx';
import { detectLanguage, explainCode } from '../../modules/coding/explain.js';
import { runJs } from '../../modules/coding/runJs.js';
import { MAX_STEPS, tracePython } from '../../modules/coding/pyTrace.js';

const tabs = [['javascript', 'JavaScript', Braces], ['web', 'HTML / CSS', Globe], ['python', 'Python visualizer', Terminal], ['explain', 'Explain code', ScanSearch]];

function JsTab() {
  const st = useStudent();
  const [drafts, setDrafts] = usePersisted('js_drafts_v1', {});
  const [id, setId] = useState(jsChallenges[1].id);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState(false);
  const ch = jsChallenges.find((c) => c.id === id);
  const code = drafts[id] ?? ch.starter;
  const solved = new Set(st.labHistory.filter((h) => h.lang === 'javascript' && h.pass).map((h) => h.exercise));
  const run = async (graded) => {
    setBusy(true);
    const r = await runJs(code, graded ? ch.tests : []);
    setBusy(false); setRes({ ...r, graded });
    if (graded) {
      const ok = r.results.filter((t) => t.pass).length;
      st.addLabRun({ lang: 'javascript', exercise: ch.title, pass: !r.error && ok === ch.tests.length, score: `${ok}/${ch.tests.length}` });
    }
  };
  return (
    <div className="st-lab">
      <div className="card list max-h-60 overflow-y-auto lg:max-h-none" style={{ padding: 14, alignSelf: 'start' }}>
        {jsChallenges.map((c) => (
          <button key={c.id} type="button" className="list-item cursor-pointer text-left" style={{ borderColor: c.id === id ? 'var(--primary)' : undefined }} onClick={() => { setId(c.id); setRes(null); setHint(false); }}>
            {solved.has(c.title) ? <CheckCircle2 size={16} color="var(--success)" aria-label="Solved" /> : <Code2 size={16} className="text-muted" />}
            <span><b className="small block">{c.title}</b><span className="muted" style={{ fontSize: 12 }}>{c.level}</span></span>
          </button>
        ))}
      </div>
      <div className="card min-w-0">
        <div className="row between wrap"><h3>{ch.title}</h3><SourceBadge kind="real" /></div>
        <p className="muted small my-3">{ch.prompt}</p>
        <CodeEditor value={code} onChange={(v) => setDrafts((d) => ({ ...d, [id]: v }))} onRun={() => run(false)} minHeight={240} />
        <div className="row wrap mt">
          <button className="btn" disabled={busy} onClick={() => run(false)}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} Run</button>
          {ch.tests.length > 0 && <button className="btn primary" disabled={busy} onClick={() => run(true)}><Send size={16} /> Submit and test</button>}
          {ch.hint && <button className="btn" onClick={() => setHint(!hint)} aria-expanded={hint}><Lightbulb size={16} /> Hint</button>}
          <button className="btn" onClick={() => { setDrafts((d) => ({ ...d, [id]: ch.starter })); setRes(null); }}><RotateCcw size={16} /> Reset</button>
        </div>
        {hint && <p className="list-item small mt-3">{ch.hint}</p>}
        <div className="grid g-2 mt">
          <div>
            <div className="muted small mb-1.5">Output{res && ` · ${res.ms} ms`}</div>
            <div className="console" role="log">
              {!res && <span className="muted">Run the code to see its output.</span>}
              {res?.logs.map((l, i) => <div key={i} style={{ color: l.type === 'error' ? 'var(--danger)' : l.type === 'warn' ? 'var(--warning)' : undefined }}>{l.text}</div>)}
              {res?.error && <div style={{ color: 'var(--danger)' }}>{res.error}</div>}
              {res && !res.logs.length && !res.error && <span className="muted">(no output)</span>}
            </div>
            {res?.error && <ErrorHelp error={res.error} />}
          </div>
          <div>
            <div className="muted small mb-1.5">Test cases</div>
            {!ch.tests.length && <p className="muted small">The playground has no tests.</p>}
            <div className="list">{ch.tests.map(([expr], i) => {
              const t = res?.graded ? res.results[i] : null;
              return <div key={expr} className="list-item small" style={{ alignItems: 'flex-start' }}>{t ? (t.pass ? <CheckCircle2 size={16} color="var(--success)" className="shrink-0" aria-label="Passed" /> : <XCircle size={16} color="var(--danger)" className="shrink-0" aria-label="Failed" />) : <span className="muted">○</span>}<div className="min-w-0 break-words"><code>{t?.label ?? expr}</code>{t && !t.pass && <div className="muted mt-1">{t.msg}</div>}</div></div>;
            })}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const pageOf = ({ html, css, js }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}</style><script>
const send = (type, args) => parent.postMessage({ dmPlay: true, type, text: args.map((a) => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
['log','warn','error'].forEach((k) => { console[k] = (...a) => send(k, a); });
window.onerror = (m) => send('error', [m]);
<\/script></head><body>${html}<script>${js.replace(/<\/script/gi, '<\\/script')}<\/script></body></html>`;

function WebTab() {
  const [doc, setDoc] = usePersisted('web_play_v1', webTemplates.Card);
  const [part, setPart] = useState('html');
  const [page, setPage] = useState(() => pageOf(doc));
  const [logs, setLogs] = useState([]);
  const frame = useRef(null);
  useEffect(() => {
    const on = (e) => { if (e.source === frame.current?.contentWindow && e.data?.dmPlay) setLogs((l) => [...l, e.data].slice(-50)); };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  useEffect(() => { const t = setTimeout(() => { setLogs([]); setPage(pageOf(doc)); }, 600); return () => clearTimeout(t); }, [doc]);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="card min-w-0">
        <div className="row between wrap mb-3">
          <div className="tabs">{['html', 'css', 'js'].map((p) => <button key={p} className={part === p ? 'active' : ''} aria-pressed={part === p} onClick={() => setPart(p)}>{p.toUpperCase()}</button>)}</div>
          <select className="input sel-sm" value="" aria-label="Load a template" onChange={(e) => e.target.value && setDoc(webTemplates[e.target.value])}><option value="">Load template…</option>{Object.keys(webTemplates).map((t) => <option key={t}>{t}</option>)}</select>
        </div>
        <CodeEditor value={doc[part]} onChange={(v) => setDoc({ ...doc, [part]: v })} minHeight={380} />
      </div>
      <div className="list min-w-0">
        <div className="card"><div className="row between mb-3"><h3 style={{ fontSize: 16 }}>Preview</h3><SourceBadge kind="real" /></div>
          <iframe ref={frame} title="Page preview" sandbox="allow-scripts" srcDoc={page} className="w-full rounded-xl border border-line bg-white" style={{ height: 340 }} /></div>
        <div className="card"><div className="muted small mb-1.5">Console</div><div className="console" style={{ minHeight: 70 }}>{logs.length ? logs.map((l, i) => <div key={i} style={{ color: l.type === 'error' ? 'var(--danger)' : undefined }}>{l.text}</div>) : <span className="muted">console.log() appears here.</span>}</div></div>
      </div>
    </div>
  );
}

function PythonTab() {
  const [code, setCode] = usePersisted('trace_code_v1', traceSamples['Loop and total']);
  const [trace, setTrace] = useState(null); // { steps, error, out, code }
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); const r = await tracePython(code); setTrace({ ...r, code }); setI(0); setBusy(false); };
  const step = trace?.steps[i];
  const last = trace && i === trace.steps.length - 1;
  const prev = trace?.steps[i - 1];
  return (
    <>
      <SourceNote kind="real">Python runs in your browser and every line is recorded. The runtime (about 10 MB) is downloaded the first time, so you need an internet connection. For graded exercises open <Link to="/student/python-practice" style={{ color: 'var(--primary)' }}>Python Practice</Link>.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="card min-w-0">
          <div className="row between wrap mb-3"><h3 style={{ fontSize: 16 }}>Program</h3>
            <select className="input sel-sm" value="" aria-label="Load an example" onChange={(e) => { if (e.target.value) { setCode(traceSamples[e.target.value]); setTrace(null); } }}><option value="">Load example…</option>{Object.keys(traceSamples).map((t) => <option key={t}>{t}</option>)}</select></div>
          <CodeEditor value={code} onChange={(v) => { setCode(v); setTrace(null); }} onRun={run} minHeight={260} />
          <button className="btn primary mt" disabled={busy || !code.trim()} onClick={run}>{busy ? <><Loader2 size={16} className="animate-spin" /> Running…</> : <><Play size={16} /> Visualize</>}</button>
          <p className="muted small mt-3">Up to {MAX_STEPS} steps. Programs that ask for input() are not supported.</p>
        </div>
        <div className="card min-w-0">
          {!trace && <EmptyState icon={Terminal} title="See your program run" text="Press Visualize, then move through it one line at a time." />}
          {trace && !trace.steps.length && <><p style={{ color: 'var(--danger)' }}>{trace.error}</p><ErrorHelp error={trace.error} /></>}
          {step && (
            <>
              <div className="row between wrap"><b>Step {i + 1} of {trace.steps.length}</b><div className="row">
                <button className="btn sm" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronLeft size={14} /> Back</button>
                <button className="btn sm primary" disabled={last} onClick={() => setI(i + 1)}>Next <ChevronRight size={14} /></button></div></div>
              <input type="range" className="my-3 w-full" min="0" max={trace.steps.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-label="Step" />
              <pre className="trace-code">{trace.code.split('\n').map((l, n) => <div key={n} className={n + 1 === step.line ? 'cur' : n + 1 === prev?.line ? 'was' : ''}><span>{n + 1}</span>{l || ' '}</div>)}</pre>
              <p className="muted small mt-2">{step.event === 'return' && step.ret !== null ? `The function returns ${step.ret}.` : step.event === 'return' ? 'The program has finished.' : `Line ${step.line} runs next.`}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div><div className="muted small mb-1.5">Variables</div>
                  {step.stack.map(([name, vars], k) => (
                    <div key={k} className="list-item small mb-2" style={{ display: 'block' }}><b>{name}</b>
                      {Object.entries(vars).length ? <dl className="m-0 mt-1.5 grid gap-x-3 gap-y-1" style={{ gridTemplateColumns: 'auto 1fr' }}>{Object.entries(vars).map(([v, val]) => {
                        const before = prev?.stack[k]?.[1]?.[v];
                        return <div key={v} className="contents"><dt className="muted">{v}</dt><dd className="m-0 break-all" style={{ fontFamily: 'monospace', fontWeight: before !== val ? 700 : 400, color: before !== val ? 'var(--primary)' : undefined }}>{val}</dd></div>;
                      })}</dl> : <p className="muted mt-1">No variables yet</p>}</div>
                  ))}</div>
                <div><div className="muted small mb-1.5">Output so far</div><div className="console" style={{ minHeight: 70 }}>{step.out || (last ? trace.out : '') || <span className="muted">Nothing printed yet</span>}</div></div>
              </div>
              {last && trace.error === 'LIMIT' && <p className="small mt-3" style={{ color: 'var(--warning)' }}>Stopped after {MAX_STEPS} steps. Try fewer loop rounds.</p>}
              {last && trace.error && trace.error !== 'LIMIT' && <><p className="small mt-3" style={{ color: 'var(--danger)' }}>{trace.error}</p><ErrorHelp error={trace.error} /></>}
            </>
          )}
        </div>
      </div>
    </>
  );
}

function ExplainTab() {
  const [code, setCode] = useState('SELECT region, SUM(sales) AS total\nFROM orders\nWHERE sales > 1000\nGROUP BY region\nHAVING SUM(sales) > 50000\nORDER BY total DESC;');
  const [lang, setLang] = useState('auto');
  const [err, setErr] = useState('');
  const used = lang === 'auto' ? detectLanguage(code) : lang;
  const lines = useMemo(() => (code.trim() && used ? explainCode(code, used) : []), [code, used]);
  return (
    <>
      <SourceNote kind="rules">Explanations come from syntax patterns. They tell you what each line does, not whether the idea behind it is right.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="list min-w-0">
          <div className="card"><div className="row between mb-3"><h3 style={{ fontSize: 16 }}>Code</h3>
            <select className="input sel-sm" value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language"><option value="auto">Detect language{used && lang === 'auto' ? ` (${used})` : ''}</option><option value="python">Python</option><option value="javascript">JavaScript</option><option value="sql">SQL</option><option value="html">HTML / CSS</option></select></div>
            <CodeEditor value={code} onChange={setCode} minHeight={240} /></div>
          <div className="card"><label className="field">Got an error? Paste the message here<textarea className="input" rows={3} value={err} onChange={(e) => setErr(e.target.value)} placeholder="NameError: name 'totl' is not defined" /></label>
            {err.trim() && (explainError(err) ? <ErrorHelp error={err} /> : <p className="muted small mt-3">This message is not in the error guide. Check the line number in the message and the line above it.</p>)}</div>
        </div>
        <div className="card min-w-0"><h3 className="mb-3" style={{ fontSize: 16 }}>Line by line</h3>
          {lines.length ? <div className="list">{lines.map((l) => <div key={l.n} className="list-item small" style={{ display: 'block' }}><code className="block overflow-x-auto whitespace-pre" style={{ color: 'var(--primary)' }}>{l.n}. {l.code}</code><p className="mt-1.5">{l.text}</p></div>)}</div>
            : <EmptyState icon={ScanSearch} title="Nothing to explain" text={code.trim() ? 'Choose the language from the list.' : 'Paste some code on the left.'} />}</div>
      </div>
    </>
  );
}

export default function CodePlayground() {
  const [tab, setTab] = useTabParam(tabs.map((t) => t[0]));
  return (
    <>
      <PageHead title="Coding Playground" subtitle="Write, run, trace and understand code">
        <Link className="btn" to="/student/python-practice">Python Practice</Link><Link className="btn" to="/student/sql-practice">SQL Practice</Link>
      </PageHead>
      <TabBar tabs={tabs} value={tab} onChange={setTab} />
      {{ javascript: <JsTab />, web: <WebTab />, python: <PythonTab />, explain: <ExplainTab /> }[tab]}
    </>
  );
}
