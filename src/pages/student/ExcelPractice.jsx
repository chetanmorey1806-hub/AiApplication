import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Circle, RotateCcw, FunctionSquare, Lightbulb, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { storage } from '../../services/storage.js';
import { COLS, addr, evaluateSheet, display, supportedFunctions } from '../../modules/data-analytics/excelEngine.js';
import { datasetById, downloadText } from '../../modules/data-analytics/datasets.js';
import Papa from 'papaparse';

const ROWS = 20;
const KEY = 'excel_sheet_v1';

// Pre-fill A1:H16 with the retail sales dataset.
function seedSheet() {
  const { data } = Papa.parse(datasetById('sales').csv.trim(), { skipEmptyLines: true });
  const cells = {};
  data.forEach((row, r) => row.forEach((v, c) => { if (v !== '') cells[addr(c, r)] = v; }));
  cells.J1 = 'Answers';
  return cells;
}

const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 0.01;
const tasks = [
  { id: 'xl-1', cell: 'J2', title: 'Total of all sales', hint: '=SUM(H2:H16)', check: (v) => near(v, 428200) },
  { id: 'xl-2', cell: 'J3', title: 'Average quantity per order', hint: '=AVERAGE(F2:F16)', check: (v) => near(v, 102 / 14) },
  { id: 'xl-3', cell: 'J4', title: 'Total West region sales', hint: '=SUMIF(C2:C16,"West",H2:H16)', check: (v) => near(v, 153000) },
  { id: 'xl-4', cell: 'J5', title: 'Number of Electronics orders', hint: '=COUNTIF(D2:D16,"Electronics")', check: (v) => near(v, 6) },
  { id: 'xl-5', cell: 'J6', title: 'Highest single sale', hint: '=MAX(H2:H16)', check: (v) => near(v, 110000) },
  { id: 'xl-6', cell: 'I2', title: 'Flag order 1001: "High" if sales ≥ 25000, else "Normal"', hint: '=IF(H2>=25000,"High","Normal")', check: (v, raw) => v === 'High' && /IF\(/i.test(raw) },
  { id: 'xl-7', cell: 'J7', title: 'Count missing sales values', hint: '=COUNTBLANK(H2:H16)', check: (v) => near(v, 1) },
  { id: 'xl-8', cell: 'J8', title: 'Price of "Sofa" using a lookup', hint: '=XLOOKUP("Sofa",E2:E16,G2:G16)', check: (v, raw) => near(v, 42000) && /LOOKUP/i.test(raw) },
];

export default function ExcelPractice() {
  const st = useStudent();
  const [cells, setCells] = useState(() => storage.get(KEY) ?? seedSheet());
  const [sel, setSel] = useState('J2');
  const [draft, setDraft] = useState(cells.J2 ?? '');
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState('');
  const barRef = useRef(null);
  const values = useMemo(() => evaluateSheet(cells), [cells]);

  useEffect(() => { storage.set(KEY, cells); }, [cells]);

  // Mark tasks complete when their target cell passes the check.
  useEffect(() => {
    tasks.forEach((t) => {
      const raw = cells[t.cell] ?? '';
      if (raw.startsWith('=') && t.check(values[t.cell], raw) && !st.excelTasksDone.includes(t.id)) {
        st.completeExcelTask(t.id);
        setToast(`✅ Task solved: ${t.title}`);
      }
    });
  }, [values]); // eslint-disable-line react-hooks/exhaustive-deps

  const select = (ref) => { setSel(ref); setDraft(cells[ref] ?? ''); setEditing(false); };
  const commit = (ref = sel, value = draft) => {
    setCells((c) => { const n = { ...c }; if (value === '') delete n[ref]; else n[ref] = value; return n; });
    setEditing(false);
  };
  const move = (dc, dr) => {
    const c = COLS.indexOf(sel.match(/[A-Z]+/)[0]); const r = Number(sel.match(/\d+/)[0]) - 1;
    const nc = Math.min(COLS.length - 1, Math.max(0, c + dc)); const nr = Math.min(ROWS - 1, Math.max(0, r + dr));
    select(addr(nc, nr));
  };
  const onGridKey = (e) => {
    if (editing) return;
    const map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], Tab: [1, 0] };
    if (map[e.key]) { e.preventDefault(); move(...map[e.key]); }
    else if (e.key === 'Enter' || e.key === 'F2') { e.preventDefault(); setEditing(true); barRef.current?.focus(); }
    else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); commit(sel, ''); setDraft(''); }
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { setDraft(e.key); setEditing(true); barRef.current?.focus(); e.preventDefault(); }
  };
  const reset = () => { const s = seedSheet(); setCells(s); setDraft(s[sel] ?? ''); setToast('Sheet reset to the sample data'); };
  const exportCsv = () => {
    const rows = Array.from({ length: ROWS }, (_, r) => COLS.map((c) => { const v = values[`${c}${r + 1}`]; return v && v.error ? v.error : v ?? ''; }));
    while (rows.length && rows[rows.length - 1].every((v) => v === '')) rows.pop();
    downloadText('excel_practice.csv', Papa.unparse(rows));
  };
  const solved = tasks.filter((t) => st.excelTasksDone.includes(t.id)).length;
  const val = values[sel];

  return (
    <>
      <PageHead title="Excel Practice" subtitle="A live spreadsheet in your browser – type formulas, see results instantly, and solve the tasks">
        <button className="btn sm" onClick={exportCsv}><Download size={14} /> Export CSV</button>
        <button className="btn sm" onClick={reset}><RotateCcw size={14} /> Reset sheet</button>
      </PageHead>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="card min-w-0" style={{ padding: 0, overflow: 'hidden' }}>
          <form className="flex items-center gap-2 border-b border-line p-2.5" onSubmit={(e) => { e.preventDefault(); commit(); move(0, 1); }}>
            <span className="badge blue shrink-0" style={{ minWidth: 46, textAlign: 'center' }}>{sel}</span>
            <FunctionSquare size={18} className="shrink-0 text-muted" />
            <input ref={barRef} className="input" style={{ fontFamily: 'ui-monospace, monospace' }} value={draft} placeholder="Type a value or a formula like =SUM(H2:H16)"
              onFocus={() => setEditing(true)} onChange={(e) => setDraft(e.target.value)} onBlur={() => editing && commit()} aria-label={`Formula for ${sel}`}
              onKeyDown={(e) => { if (e.key === 'Escape') { setDraft(cells[sel] ?? ''); setEditing(false); e.currentTarget.blur(); } }} />
          </form>
          <div className="overflow-auto outline-none" style={{ maxHeight: 520 }} tabIndex={0} onKeyDown={onGridKey} aria-label="Spreadsheet grid">
            <table className="xl-grid">
              <thead><tr><th className="corner" />{COLS.map((c) => <th key={c} className={sel.startsWith(c) && /\d/.test(sel[1]) ? 'on' : ''}>{c}</th>)}</tr></thead>
              <tbody>
                {Array.from({ length: ROWS }, (_, r) => (
                  <tr key={r}>
                    <th className={sel.slice(1) === String(r + 1) ? 'on' : ''}>{r + 1}</th>
                    {COLS.map((c, ci) => {
                      const ref = addr(ci, r);
                      const v = values[ref];
                      const isErr = v && typeof v === 'object' && v.error;
                      return (
                        <td key={ref} className={`${sel === ref ? 'sel' : ''} ${r === 0 ? 'hdr' : ''} ${typeof v === 'number' ? 'num' : ''} ${isErr ? 'err' : ''} ${tasks.some((t) => t.cell === ref) ? 'task' : ''}`}
                          onClick={() => select(ref)} onDoubleClick={() => { select(ref); setEditing(true); setTimeout(() => barRef.current?.focus()); }}>
                          {display(v)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="row between small muted border-t border-line p-2.5 wrap">
            <span>Value of {sel}: <b className="text-ink">{display(val) === '' ? '(empty)' : display(val)}</b></span>
            <span className="hide-sm">Arrow keys move · type to edit · Enter saves · Delete clears</span>
          </div>
        </div>

        <aside className="list">
          <div className="card">
            <div className="row between mb-3"><h3 style={{ fontSize: 15 }}>Tasks</h3><span className="badge green">{solved}/{tasks.length}</span></div>
            <div className="list" style={{ gap: 8 }}>
              {tasks.map((t) => {
                const done = st.excelTasksDone.includes(t.id);
                return (
                  <motion.button layout key={t.id} type="button" onClick={() => select(t.cell)} className="list-item small text-left" style={{ cursor: 'pointer', alignItems: 'flex-start', borderColor: sel === t.cell ? 'var(--primary)' : undefined }}>
                    {done ? <CheckCircle2 size={16} color="var(--success)" className="mt-0.5 shrink-0" /> : <Circle size={16} className="mt-0.5 shrink-0 text-muted" />}
                    <span><b>{t.cell}</b> – {t.title}</span>
                  </motion.button>
                );
              })}
            </div>
            {tasks.find((t) => t.cell === sel) && (
              <details className="mt-3 small">
                <summary className="cursor-pointer" style={{ color: 'var(--primary)' }}><Lightbulb size={14} className="inline" /> Show hint for {sel}</summary>
                <code className="mt-2 block rounded-lg bg-card2 p-2">{tasks.find((t) => t.cell === sel).hint}</code>
              </details>
            )}
          </div>
          <div className="card">
            <h3 className="mb-2" style={{ fontSize: 15 }}>Supported functions</h3>
            <div className="flex flex-wrap gap-1.5">{supportedFunctions.map((f) => <span key={f} className="badge" style={{ fontFamily: 'ui-monospace, monospace', fontSize: 11 }}>{f}</span>)}</div>
            <p className="muted small mt-3">Also: + − × ÷ ^, & (join text), comparisons (=, &lt;&gt;, &lt;, &gt;) and $ absolute references.</p>
          </div>
        </aside>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
