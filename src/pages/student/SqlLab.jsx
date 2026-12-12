import { useEffect, useRef, useState } from 'react';
import { Play, CheckCircle2, XCircle, RotateCcw, Send, Table2, ChevronDown, Database, History } from 'lucide-react';
import { PageHead } from '../../components/common/ui.jsx';
import ErrorHelp from '../../modules/coding/ErrorHelp.jsx';
import CodeEditor from '../../components/forms/CodeEditor.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { sqlExercises } from '../../data/studentData.js';
import { freshDb, runQuery, schemaOf, checkAnswer } from '../../services/sqlRunner.js';

const playground = { id: 'play', title: 'Free Query Editor', level: 'Any', prompt: 'Run any SQL on the sample database (SQLite dialect). Changes stay until you reset the database.',
  starter: 'SELECT c.city, COUNT(*) AS orders, SUM(o.amount) AS revenue\nFROM orders o\nJOIN customers c ON c.customer_id = o.customer_id\nGROUP BY c.city\nORDER BY revenue DESC;' };

function ResultTable({ res }) {
  return (
    <div style={{ overflowX: 'auto', maxHeight: 320 }}>
      <table className="st-result-table">
        <thead><tr>{res.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{res.values.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v === null ? <span style={{ color: '#7c739f' }}>NULL</span> : String(v)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function SqlLab() {
  const st = useStudent();
  const dbRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [schema, setSchema] = useState([]);
  const [openTable, setOpenTable] = useState('orders');
  const [ex, setEx] = useState(sqlExercises[0]);
  const [drafts, setDrafts] = useState({});
  const code = drafts[ex.id] ?? ex.starter;
  const [out, setOut] = useState(null);
  const [check, setCheck] = useState(null);

  const resetDb = async () => {
    dbRef.current?.close();
    dbRef.current = await freshDb();
    setSchema(schemaOf(dbRef.current));
  };

  useEffect(() => {
    resetDb().then(() => setReady(true)).catch((e) => setLoadError(e.message));
    return () => dbRef.current?.close();
  }, []);

  const pick = (e) => { setEx(e); setOut(null); setCheck(null); };
  const setCode = (v) => setDrafts((d) => ({ ...d, [ex.id]: v }));

  const run = () => {
    if (!ready) return;
    setCheck(null);
    try {
      const r = runQuery(dbRef.current, code);
      setOut(r);
      if (/\b(create|drop|alter|insert|update|delete)\b/i.test(code)) setSchema(schemaOf(dbRef.current));
    } catch (e) { setOut({ error: e.message }); }
  };

  const submit = async () => {
    run();
    const c = await checkAnswer(code, ex.solution, ex.ordered);
    setCheck(c);
    st.addLabRun({ lang: 'sql', exercise: ex.title, pass: c.pass, score: c.pass ? '✓' : '✗' });
  };

  const last = out?.results?.[out.results.length - 1];
  const history = st.labHistory.filter((h) => h.lang === 'sql').slice(0, 6);
  const solved = new Set(st.labHistory.filter((h) => h.lang === 'sql' && h.pass).map((h) => h.exercise));

  return (
    <>
      <PageHead title="SQL Lab" subtitle="Practise SQL on a real sample business database – runs instantly in your browser">
        <span className={`badge ${ready ? 'green' : loadError ? 'red' : 'yellow'}`}>{ready ? '● Database ready' : loadError ? 'Failed to load' : 'Loading database…'}</span>
      </PageHead>

      <div className="st-lab">
        <div className="list">
          <div className="card" style={{ padding: 14 }}>
            <div className="nav-section" style={{ paddingTop: 0 }}>Exercises</div>
            <div className="list">
              {[playground, ...sqlExercises].map((e) => (
                <div key={e.id} className="list-item" style={{ cursor: 'pointer', borderColor: ex.id === e.id ? 'var(--primary)' : undefined }} onClick={() => pick(e)}>
                  {e.id === 'play' ? <Database size={16} color="var(--primary)" /> : solved.has(e.title) ? <CheckCircle2 size={16} color="var(--success)" /> : <Table2 size={16} className="muted" />}
                  <div style={{ flex: 1 }}><b className="small">{e.title}</b><div className="muted small">{e.level}</div></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: 14 }}>
            <div className="row between"><div className="nav-section" style={{ padding: 0 }}>Schema</div><button className="btn sm" onClick={resetDb} title="Restore original data"><RotateCcw size={13} /> Reset DB</button></div>
            <div className="list mt" style={{ gap: 6 }}>
              {schema.map((t) => (
                <div key={t.name}>
                  <div className="row between small" style={{ cursor: 'pointer', padding: '4px 2px' }} onClick={() => setOpenTable(openTable === t.name ? '' : t.name)}>
                    <span className="row" style={{ gap: 6 }}><Table2 size={14} color="var(--primary)" /><b>{t.name}</b></span>
                    <span className="row muted" style={{ gap: 4 }}>{t.rows} rows <ChevronDown size={13} style={{ transform: openTable === t.name ? 'rotate(180deg)' : 'none' }} /></span>
                  </div>
                  {openTable === t.name && t.columns.map((c) => (
                    <div key={c.name} className="row between muted" style={{ fontSize: 12, padding: '2px 0 2px 22px', fontFamily: 'monospace' }}>
                      <span style={{ cursor: 'pointer' }} onClick={() => setCode(code + c.name)}>{c.name}</span><span>{c.type}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="card small" style={{ padding: 14 }}>
            <div className="nav-section row" style={{ paddingTop: 0 }}><History size={13} /> Recent submissions</div>
            {history.length ? history.map((h, i) => (
              <div key={i} className="row between" style={{ padding: '4px 0' }}><span>{h.exercise}</span>{h.pass ? <CheckCircle2 size={14} color="var(--success)" /> : <XCircle size={14} color="var(--danger)" />}</div>
            )) : <span className="muted">No submissions yet</span>}
          </div>
        </div>

        <div className="card" style={{ minWidth: 0 }}>
          <h3>{ex.title}</h3>
          <p className="muted small" style={{ margin: '6px 0 14px' }}>{ex.prompt}</p>
          <CodeEditor value={code} onChange={setCode} onRun={run} minHeight={200} />
          <div className="row wrap mt">
            <button className="btn" onClick={run} disabled={!ready}><Play size={16} /> Run query</button>
            {ex.id !== 'play' && <button className="btn primary" onClick={submit} disabled={!ready}><Send size={16} /> Submit & check</button>}
            <button className="btn" onClick={() => { setCode(ex.starter); setOut(null); setCheck(null); }}><RotateCcw size={16} /> Reset code</button>
            <span className="muted small">Ctrl + Enter to run</span>
          </div>

          {check && (
            <div className="list-item mt small" style={{ borderColor: check.pass ? 'var(--success)' : 'var(--danger)' }}>
              {check.pass ? <CheckCircle2 size={18} color="var(--success)" /> : <XCircle size={18} color="var(--danger)" />}{check.msg}
            </div>
          )}

          <div className="muted small mt" style={{ marginBottom: 6 }}>
            Result {last && `· ${last.values.length} row(s)`} {out?.ms !== undefined && `· ${out.ms} ms`}
          </div>
          <div className="console" style={{ padding: last ? 0 : 14 }}>
            {!out && <span className="muted">Run a query to see results…</span>}
            {out?.error && <><span style={{ color: 'var(--danger)' }}>Error: {out.error}</span><ErrorHelp error={out.error} /></>}
            {last && <ResultTable res={last} />}
            {out && !out.error && !last && <span style={{ color: 'var(--success)' }}>Query executed successfully. {out.changes} row(s) affected.</span>}
          </div>
        </div>
      </div>
    </>
  );
}
