import { useMemo, useState } from 'react';
import { Upload, AlertTriangle, Sparkles, Download, Database, Send } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { PageHead, StatCard, chartTooltip } from '../../components/ui.jsx';
import { parseCSV, profile, sampleCSV } from '../../utils/csv.js';

const fmt = (n) => (n === undefined ? '—' : Number.isInteger(n) ? n.toLocaleString() : n.toLocaleString(undefined, { maximumFractionDigits: 2 }));

export default function DataAnalyzer() {
  const [file, setFile] = useState(null);
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('preview');
  const [chartCol, setChartCol] = useState('');
  const [groupCol, setGroupCol] = useState('');
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState([]);

  const load = (name, text) => {
    const parsed = parseCSV(text);
    const prof = profile(parsed.columns, parsed.rows);
    setFile(name);
    setData({ ...parsed, prof });
    setChartCol(prof.find((c) => c.type === 'numeric')?.name || '');
    setGroupCol(prof.find((c) => c.type === 'text')?.name || '');
    setAnswers([]);
    setTab('preview');
  };

  const onFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!f.name.toLowerCase().endsWith('.csv')) {
      alert('Browser demo supports CSV. Excel (.xlsx) files are parsed by the backend analysis service.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => load(f.name, reader.result);
    reader.readAsText(f);
  };

  const chartData = useMemo(() => {
    if (!data || !chartCol || !groupCol) return [];
    const gi = data.columns.indexOf(groupCol), vi = data.columns.indexOf(chartCol);
    const agg = {};
    data.rows.forEach((r) => {
      const k = r[gi]?.trim() || '(missing)';
      const v = Number(r[vi]);
      if (!Number.isNaN(v) && r[vi] !== '') agg[k] = (agg[k] || 0) + v;
    });
    return Object.entries(agg).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 12);
  }, [data, chartCol, groupCol]);

  const totalMissing = data?.prof.reduce((s, c) => s + c.missing, 0) ?? 0;
  const suggestions = data?.prof.filter((c) => c.missing > 0).map((c) =>
    c.type === 'numeric'
      ? `"${c.name}" has ${c.missing} missing value(s) → fill with median (${fmt(c.median)}) or drop rows.`
      : `"${c.name}" has ${c.missing} missing value(s) → fill with most frequent value ("${c.top?.[0]?.[0] ?? ''}") or "Unknown".`
  ) ?? [];

  const ask = (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    // Demo: answers simple questions locally. Production: POST /api/ai/datasets/:id/ask
    const q = question.toLowerCase();
    const num = data.prof.find((c) => c.type === 'numeric' && q.includes(c.name.toLowerCase()));
    let a;
    if (num && (q.includes('average') || q.includes('mean') || q.includes('सरासरी'))) a = `Average ${num.name} is ${fmt(num.mean)}.`;
    else if (num && (q.includes('total') || q.includes('sum'))) a = `Total ${num.name} is ${fmt(num.sum)}.`;
    else if (num && (q.includes('max') || q.includes('highest'))) a = `Highest ${num.name} is ${fmt(num.max)}.`;
    else if (q.includes('missing')) a = `There are ${totalMissing} missing values across ${data.prof.filter((c) => c.missing).length} column(s).`;
    else if (q.includes('row')) a = `The dataset has ${data.rows.length} rows and ${data.columns.length} columns.`;
    else a = 'Demo mode: I can answer average / total / highest of a numeric column, rows and missing values. Full natural-language analysis runs through the backend AI.';
    setAnswers((x) => [...x, { q: question, a }]);
    setQuestion('');
  };

  const exportReport = () => {
    const lines = [`DataMind AI – Analysis Report`, `File: ${file}`, `Rows: ${data.rows.length}, Columns: ${data.columns.length}, Missing: ${totalMissing}`, '',
      'column,type,missing,unique,mean,median,min,max,std',
      ...data.prof.map((c) => [c.name, c.type, c.missing, c.unique, c.mean ?? '', c.median ?? '', c.min ?? '', c.max ?? '', c.std ?? ''].join(',')),
      '', 'Cleaning suggestions:', ...suggestions];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: `analysis_${file}` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHead title="AI Data Analyzer" subtitle="Upload a dataset to preview, profile, clean and visualize it – then ask questions about it">
        <button className="btn" onClick={() => load('sample_sales.csv', sampleCSV)}><Database size={16} /> Use sample dataset</button>
        <label className="btn primary"><Upload size={16} /> Upload CSV<input type="file" accept=".csv,.xlsx,.xls" hidden onChange={onFile} /></label>
        {data && <button className="btn" onClick={exportReport}><Download size={16} /> Export report</button>}
      </PageHead>

      {!data ? (
        <label className="card empty" style={{ display: 'block', padding: 64, borderStyle: 'dashed', cursor: 'pointer' }}>
          <Upload size={40} color="var(--primary)" />
          <h3 style={{ marginTop: 12 }}>Drop or choose a CSV file</h3>
          <p className="small" style={{ marginTop: 6 }}>Or click "Use sample dataset" to try it out</p>
          <input type="file" accept=".csv" hidden onChange={onFile} />
        </label>
      ) : (
        <>
          <div className="grid g-4">
            <StatCard label="File" value={<span style={{ fontSize: 18 }}>{file}</span>} />
            <StatCard label="Rows" value={data.rows.length} />
            <StatCard label="Columns" value={data.columns.length} />
            <StatCard label="Missing values" value={totalMissing} icon={AlertTriangle} />
          </div>

          <div className="tabs mt" style={{ marginBottom: 16 }}>
            {[['preview', 'Preview'], ['summary', 'Statistics'], ['clean', 'Cleaning'], ['chart', 'Charts'], ['ask', 'Ask AI']].map(([k, l]) => (
              <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>

          {tab === 'preview' && (
            <div className="card table-wrap">
              <table className="table">
                <thead><tr><th>#</th>{data.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                <tbody>
                  {data.rows.slice(0, 50).map((r, i) => (
                    <tr key={i}><td className="muted">{i + 1}</td>{data.columns.map((_, ci) => (
                      <td key={ci}>{r[ci]?.trim() ? r[ci] : <span className="badge red">missing</span>}</td>
                    ))}</tr>
                  ))}
                </tbody>
              </table>
              {data.rows.length > 50 && <p className="muted small mt">Showing first 50 of {data.rows.length} rows</p>}
            </div>
          )}

          {tab === 'summary' && (
            <div className="card table-wrap">
              <table className="table">
                <thead><tr><th>Column</th><th>Type</th><th>Missing</th><th>Unique</th><th>Mean</th><th>Median</th><th>Min</th><th>Max</th><th>Std Dev</th></tr></thead>
                <tbody>
                  {data.prof.map((c) => (
                    <tr key={c.name}>
                      <td><b>{c.name}</b></td>
                      <td><span className={`badge ${c.type === 'numeric' ? 'blue' : 'purple'}`}>{c.type}</span></td>
                      <td>{c.missing ? <span className="badge red">{c.missing}</span> : 0}</td>
                      <td>{c.unique}</td><td>{fmt(c.mean)}</td><td>{fmt(c.median)}</td><td>{fmt(c.min)}</td><td>{fmt(c.max)}</td><td>{fmt(c.std)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'clean' && (
            <div className="card">
              <div className="card-head"><h3><Sparkles size={16} color="var(--primary)" /> Data Cleaning Suggestions</h3></div>
              {suggestions.length ? (
                <div className="list">{suggestions.map((s) => <div key={s} className="list-item small"><AlertTriangle size={16} color="var(--warning)" /> {s}</div>)}</div>
              ) : <p className="muted">No missing values found – your dataset looks clean! ✅</p>}
              <pre className="console mt">{`# Pandas code for these fixes\nimport pandas as pd\ndf = pd.read_csv("${file}")\n` +
                data.prof.filter((c) => c.missing).map((c) => c.type === 'numeric'
                  ? `df["${c.name}"] = df["${c.name}"].fillna(df["${c.name}"].median())`
                  : `df["${c.name}"] = df["${c.name}"].fillna("Unknown")`).join('\n') + '\ndf = df.drop_duplicates()'}</pre>
            </div>
          )}

          {tab === 'chart' && (
            <div className="card">
              <div className="row wrap" style={{ marginBottom: 16 }}>
                <label className="field">Group by
                  <select className="input" value={groupCol} onChange={(e) => setGroupCol(e.target.value)}>
                    {data.prof.filter((c) => c.type === 'text').map((c) => <option key={c.name}>{c.name}</option>)}
                  </select>
                </label>
                <label className="field">Sum of
                  <select className="input" value={chartCol} onChange={(e) => setChartCol(e.target.value)}>
                    {data.prof.filter((c) => c.type === 'numeric').map((c) => <option key={c.name}>{c.name}</option>)}
                  </select>
                </label>
              </div>
              {chartData.length ? (
                <ResponsiveContainer width="100%" height={340}>
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" stroke="#8b90a8" fontSize={12} tickLine={false} />
                    <YAxis stroke="#8b90a8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
                    <Bar dataKey="value" name={`Sum of ${chartCol}`} fill="#5b7cfa" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="muted">Need at least one text and one numeric column to chart.</p>}
            </div>
          )}

          {tab === 'ask' && (
            <div className="card">
              <div className="list" style={{ marginBottom: 14 }}>
                {answers.map((x, i) => (
                  <div key={i}><div className="msg user" style={{ marginLeft: 'auto', width: 'fit-content' }}>{x.q}</div><div className="msg ai" style={{ marginTop: 8 }}>{x.a}</div></div>
                ))}
                {!answers.length && <p className="muted small">Try: "What is the total sales?", "average price", "how many missing values?"</p>}
              </div>
              <form className="chat-input" onSubmit={ask}>
                <input className="input" placeholder="Ask a question about your data…" value={question} onChange={(e) => setQuestion(e.target.value)} />
                <button className="btn primary"><Send size={16} /></button>
              </form>
            </div>
          )}
        </>
      )}
    </>
  );
}
