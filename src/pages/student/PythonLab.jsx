import { useEffect, useState } from 'react';
import { Play, CheckCircle2, XCircle, RotateCcw, Send, Loader2, History, Terminal, FileCode } from 'lucide-react';
import { PageHead } from '../../components/common/ui.jsx';
import ErrorHelp from '../../modules/coding/ErrorHelp.jsx';
import CodeEditor from '../../components/forms/CodeEditor.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { pythonExercises } from '../../data/studentData.js';
import { sampleCSV } from '../../modules/data-analyzer/csv.js';
import { storage } from '../../services/storage.js';
import { runPython, warmUpPython, onPythonStatus } from '../../services/pythonRunner.js';

const playground = { id: 'play', title: 'Free Playground', level: 'Any', prompt: 'Write any Python code. pandas, numpy and the file sales.csv are available.',
  starter: '# Free playground – try anything!\nimport numpy as np\n\nnums = np.array([12, 45, 7, 30])\nprint("Mean:", nums.mean())\nprint("Max:", nums.max())\n', tests: [] };
const files = { 'sales.csv': sampleCSV };
const draftsKey = 'py_drafts';

export default function PythonLab() {
  const st = useStudent();
  const all = [playground, ...pythonExercises];
  const [ex, setEx] = useState(pythonExercises[0]);
  const [drafts, setDrafts] = useState(() => storage.get(draftsKey, {}));
  const code = drafts[ex.id] ?? ex.starter;
  const [status, setStatus] = useState('idle');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => { warmUpPython(); return onPythonStatus(setStatus); }, []);
  useEffect(() => { storage.set(draftsKey, drafts); }, [drafts]);

  const setCode = (v) => setDrafts((d) => ({ ...d, [ex.id]: v }));
  const pick = (e) => { setEx(e); setResult(null); };

  const run = async (withTests) => {
    setRunning(true); setResult(null);
    const r = await runPython(code, { tests: withTests ? ex.tests : [], files });
    setRunning(false);
    const passed = r.tests?.filter((t) => t.pass).length || 0;
    setResult({ ...r, graded: withTests, passed });
    if (withTests) st.addLabRun({ lang: 'python', exercise: ex.title, pass: !r.error && passed === ex.tests.length, score: `${passed}/${ex.tests.length}` });
  };

  const history = st.labHistory.filter((h) => h.lang === 'python').slice(0, 6);
  const solved = new Set(st.labHistory.filter((h) => h.lang === 'python' && h.pass).map((h) => h.exercise));

  return (
    <>
      <PageHead title="Python Lab" subtitle="Write and run real Python in your browser – with pandas & NumPy and automatic test cases">
        <span className={`badge ${status === 'ready' ? 'green' : status === 'error' ? 'red' : 'yellow'}`}>
          {status === 'ready' ? '● Python 3.12 ready' : status === 'error' ? 'Runtime failed to load' : 'Loading Python runtime…'}
        </span>
      </PageHead>

      <div className="st-lab">
        <div className="list">
          <div className="card" style={{ padding: 14 }}>
            <div className="nav-section" style={{ paddingTop: 0 }}>Exercises</div>
            <div className="list">
              {all.map((e) => (
                <div key={e.id} className="list-item" style={{ cursor: 'pointer', borderColor: ex.id === e.id ? 'var(--primary)' : undefined }} onClick={() => pick(e)}>
                  {e.id === 'play' ? <Terminal size={16} color="var(--primary)" /> : solved.has(e.title) ? <CheckCircle2 size={16} color="var(--success)" /> : <FileCode size={16} className="muted" />}
                  <div style={{ flex: 1 }}><b className="small">{e.title}</b><div className="muted small">{e.level}</div></div>
                </div>
              ))}
            </div>
          </div>
          <div className="card small" style={{ padding: 14 }}>
            <div className="nav-section row" style={{ paddingTop: 0 }}><History size={13} /> Recent submissions</div>
            {history.length ? history.map((h, i) => (
              <div key={i} className="row between" style={{ padding: '4px 0' }}><span>{h.exercise}</span><span className="row" style={{ gap: 4 }}>{h.score}{h.pass ? <CheckCircle2 size={14} color="var(--success)" /> : <XCircle size={14} color="var(--danger)" />}</span></div>
            )) : <span className="muted">No submissions yet</span>}
          </div>
        </div>

        <div className="card" style={{ minWidth: 0 }}>
          <div className="row between wrap"><h3>{ex.title}</h3>{ex.id !== 'play' && <span className="badge blue">{ex.tests.length} test cases</span>}</div>
          <p className="muted small" style={{ margin: '6px 0 14px' }}>{ex.prompt}</p>
          <CodeEditor value={code} onChange={setCode} onRun={() => run(false)} />
          <div className="row wrap mt">
            <button className="btn" onClick={() => run(false)} disabled={running}>{running ? <Loader2 size={16} className="spin" /> : <Play size={16} />} Run</button>
            {ex.id !== 'play' && <button className="btn primary" onClick={() => run(true)} disabled={running}><Send size={16} /> Submit & test</button>}
            <button className="btn" onClick={() => { setCode(ex.starter); setResult(null); }}><RotateCcw size={16} /> Reset</button>
            <span className="muted small">Ctrl + Enter to run · first run downloads Python (~10 MB, cached afterwards)</span>
          </div>

          <div className="grid g-2 mt">
            <div>
              <div className="muted small" style={{ marginBottom: 6 }}>Output {result?.ms !== undefined && `· ${result.ms} ms`}</div>
              <div className="console" style={{ minHeight: 160 }}>
                {running && <span className="muted">Running…</span>}
                {!running && !result && <span className="muted">Run your code to see output…</span>}
                {result?.stdout && <div>{result.stdout}</div>}
                {result?.stderr && <div style={{ color: 'var(--warning)' }}>{result.stderr}</div>}
                {result?.error && <div style={{ color: 'var(--danger)' }}>{result.error}</div>}
                {result?.error && <ErrorHelp error={result.error} />}
                {result && !result.stdout && !result.error && !result.stderr && <span className="muted">(no output)</span>}
              </div>
            </div>
            <div>
              <div className="muted small" style={{ marginBottom: 6 }}>Test cases</div>
              <div className="list">
                {ex.tests.map(([, label], i) => {
                  const t = result?.graded ? result.tests[i] : null;
                  return (
                    <div key={label} className="list-item small" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                      <div className="row">{t ? (t.pass ? <CheckCircle2 size={16} color="var(--success)" /> : <XCircle size={16} color="var(--danger)" />) : <span className="muted">○</span>}<code>{label}</code></div>
                      {t?.msg && <span className="muted" style={{ fontSize: 12 }}>{t.msg}</span>}
                    </div>
                  );
                })}
                {!ex.tests.length && <p className="muted small">Playground has no tests – experiment freely.</p>}
                {result?.graded && !result.error && result.passed === ex.tests.length && <span className="badge green" style={{ width: 'fit-content' }}>All tests passed 🎉</span>}
                {result?.graded && result.error && <span className="badge red" style={{ width: 'fit-content' }}>Fix the error first</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <style>{'.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}'}</style>
    </>
  );
}
