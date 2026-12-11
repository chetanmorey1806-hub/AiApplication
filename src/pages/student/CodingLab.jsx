import { useState } from 'react';
import { Play, Save, CheckCircle2, XCircle, History } from 'lucide-react';
import { PageHead, Toast } from '../../components/ui.jsx';
import { exercises } from '../../data/mock.js';

export default function CodingLab() {
  const [lang, setLang] = useState('sql');
  const list = exercises.filter((e) => e.lang === lang);
  const [ex, setEx] = useState(list[0]);
  const [code, setCode] = useState(list[0].starter);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [toast, setToast] = useState('');

  const pick = (e) => { setEx(e); setCode(e.starter); setResult(null); };
  const switchLang = (l) => { setLang(l); pick(exercises.find((e) => e.lang === l)); };

  // Demo runner: checks required keywords. Production: POST /api/lab/run → sandboxed Python / MySQL container,
  // results stored in coding_submissions + coding_execution_logs.
  const run = () => {
    const upper = code.toUpperCase();
    const tests = ex.tests.map((t) => ({ t, pass: upper.includes(t.toUpperCase()) }));
    const allPass = tests.every((x) => x.pass);
    setResult({ tests, allPass, at: new Date().toLocaleTimeString() });
    setHistory((h) => [{ title: ex.title, pass: allPass, at: new Date().toLocaleTimeString() }, ...h].slice(0, 8));
  };

  return (
    <>
      <PageHead title="Practical Coding Lab" subtitle="Write Python and SQL, run against test cases and see the output">
        <div className="tabs">
          <button className={lang === 'sql' ? 'active' : ''} onClick={() => switchLang('sql')}>SQL</button>
          <button className={lang === 'python' ? 'active' : ''} onClick={() => switchLang('python')}>Python</button>
        </div>
      </PageHead>

      <div className="grid" style={{ gridTemplateColumns: '280px 1fr' }}>
        <div className="list">
          <div className="card" style={{ padding: 14 }}>
            <div className="nav-section" style={{ paddingTop: 0 }}>Exercises</div>
            <div className="list">
              {list.map((e) => (
                <div key={e.id} className="list-item" style={{ cursor: 'pointer', borderColor: ex.id === e.id ? 'var(--primary)' : undefined }} onClick={() => pick(e)}>
                  <div style={{ flex: 1 }}><b className="small">{e.title}</b><div className="muted small">{e.difficulty}</div></div>
                </div>
              ))}
            </div>
          </div>
          {lang === 'sql' && (
            <div className="card small" style={{ padding: 14 }}>
              <div className="nav-section" style={{ paddingTop: 0 }}>Sample database</div>
              <pre className="muted" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{`orders(order_id, customer_id, amount, order_date)\nemployees(id, name, department, salary)\ncustomers(customer_id, name, city)`}</pre>
            </div>
          )}
          <div className="card small" style={{ padding: 14 }}>
            <div className="nav-section row" style={{ paddingTop: 0 }}><History size={13} /> Run history</div>
            {history.length ? history.map((h, i) => (
              <div key={i} className="row between" style={{ padding: '4px 0' }}><span>{h.title}</span>{h.pass ? <CheckCircle2 size={14} color="var(--success)" /> : <XCircle size={14} color="var(--danger)" />}</div>
            )) : <span className="muted">No runs yet</span>}
          </div>
        </div>

        <div className="card">
          <h3>{ex.title}</h3>
          <p className="muted small" style={{ margin: '6px 0 14px' }}>{ex.prompt}</p>
          <textarea className="editor" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} />
          <div className="row mt">
            <button className="btn primary" onClick={run}><Play size={16} /> Run code</button>
            <button className="btn" onClick={() => setToast('Code saved to history')}><Save size={16} /> Save</button>
            <button className="btn" onClick={() => pick(ex)}>Reset</button>
          </div>

          <div className="grid g-2 mt">
            <div>
              <div className="muted small" style={{ marginBottom: 6 }}>Output</div>
              <div className="console">
                {!result ? <span className="muted">Run your code to see output…</span>
                  : !result.allPass ? <span style={{ color: 'var(--danger)' }}>Error: query/program did not meet requirements. Check the failing test cases.</span>
                  : ex.lang === 'sql' ? (
                    <table className="table"><thead><tr>{ex.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                      <tbody>{ex.sample.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody></table>
                  ) : <span style={{ color: 'var(--success)' }}>{ex.output}</span>}
              </div>
            </div>
            <div>
              <div className="muted small" style={{ marginBottom: 6 }}>Test cases</div>
              <div className="list">
                {ex.tests.map((t, i) => {
                  const r = result?.tests[i];
                  return (
                    <div key={t} className="list-item small">
                      {r ? (r.pass ? <CheckCircle2 size={16} color="var(--success)" /> : <XCircle size={16} color="var(--danger)" />) : <span className="muted">•</span>}
                      Uses <code>{t}</code>
                    </div>
                  );
                })}
                {result?.allPass && <div className="badge green" style={{ width: 'fit-content' }}>All tests passed 🎉</div>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
