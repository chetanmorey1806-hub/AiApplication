import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Database, Wand2, Network, Sigma, LayoutDashboard, ListChecks, ArrowRight } from 'lucide-react';
import { PageHead } from '../../components/common/ui.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import PracticeQuiz from '../../modules/quizzes/PracticeQuiz.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { datasetById } from '../../modules/data-analytics/datasets.js';
import { analyticsTopics } from '../../modules/data-analytics/topics.js';

const COLORS = ['#8b5cf6', '#22d3ee', '#f59e0b', '#34d399', '#f472b6', '#60a5fa', '#a3e635'];
const tooltip = { contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)' } };
const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;

const sales = Papa.parse(datasetById('sales').csv.trim(), { header: true, dynamicTyping: true, skipEmptyLines: true }).data
  .filter((r) => typeof r.sales === 'number')
  .map((r) => ({ ...r, region: r.region || 'Unknown', month: new Date(r.date).toLocaleString('en-US', { month: 'short' }) }));

const measures = {
  'Total Sales': { dax: 'Total Sales = SUM ( Sales[sales] )', fn: (rows) => rows.reduce((s, r) => s + r.sales, 0), money: true },
  'Total Quantity': { dax: 'Total Quantity = SUM ( Sales[quantity] )', fn: (rows) => rows.reduce((s, r) => s + (r.quantity || 0), 0) },
  'Order Count': { dax: 'Order Count = COUNTROWS ( Sales )', fn: (rows) => rows.length },
  'Avg Order Value': { dax: 'Avg Order Value = DIVIDE ( [Total Sales], [Order Count] )', fn: (rows) => (rows.length ? rows.reduce((s, r) => s + r.sales, 0) / rows.length : 0), money: true },
};
const axes = { region: 'Region', category: 'Category', product: 'Product', month: 'Month' };

function ReportBuilder() {
  const [visual, setVisual] = useState('bar');
  const [axis, setAxis] = useState('region');
  const [measure, setMeasure] = useState('Total Sales');
  const [regions, setRegions] = useState([]);
  const [category, setCategory] = useState('all');
  const allRegions = [...new Set(sales.map((r) => r.region))];
  const filtered = sales.filter((r) => (!regions.length || regions.includes(r.region)) && (category === 'all' || r.category === category));
  const m = measures[measure];
  const data = useMemo(() => {
    const groups = {};
    filtered.forEach((r) => { (groups[r[axis]] ||= []).push(r); });
    const order = axis === 'month' ? ['Jan', 'Feb', 'Mar'] : null;
    const rows = Object.entries(groups).map(([k, rs]) => ({ name: k, value: Math.round(m.fn(rs)) }));
    return order ? rows.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)) : rows.sort((a, b) => b.value - a.value);
  }, [filtered, axis, m]);
  const fmt = (v) => (m.money ? inr(v) : v.toLocaleString('en-IN'));
  const top = [...new Set(filtered.map((r) => r.region))].map((g) => [g, filtered.filter((r) => r.region === g).reduce((s, r) => s + r.sales, 0)]).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="list">
      <p className="muted small">Build a report the Power BI way: pick a visual, an axis and a measure, then slice the data. KPI cards and the chart update together (cross-filtering).</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="field">Visual<select className="input" value={visual} onChange={(e) => setVisual(e.target.value)}><option value="bar">Clustered bar</option><option value="line">Line</option><option value="pie">Donut</option><option value="table">Table</option></select></label>
        <label className="field">Axis<select className="input" value={axis} onChange={(e) => setAxis(e.target.value)}>{Object.entries(axes).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className="field">Measure<select className="input" value={measure} onChange={(e) => setMeasure(e.target.value)}>{Object.keys(measures).map((k) => <option key={k}>{k}</option>)}</select></label>
        <label className="field">Category slicer<select className="input" value={category} onChange={(e) => setCategory(e.target.value)}><option value="all">All categories</option>{[...new Set(sales.map((r) => r.category))].map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <div className="flex flex-wrap items-center gap-2 small">
        <span className="muted">Region slicer:</span>
        {allRegions.map((r) => (
          <button key={r} type="button" className={`chip ${regions.includes(r) ? 'border-[var(--primary)] !text-[var(--primary)]' : ''}`} aria-pressed={regions.includes(r)}
            onClick={() => setRegions((s) => (s.includes(r) ? s.filter((x) => x !== r) : [...s, r]))}>{r}</button>
        ))}
        {regions.length > 0 && <button className="link-btn" onClick={() => setRegions([])}>Clear</button>}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Total Sales', inr(measures['Total Sales'].fn(filtered))], ['Orders', filtered.length], ['Avg Order Value', inr(measures['Avg Order Value'].fn(filtered))], ['Top region', top ? top[0] : '—']].map(([l, v]) => (
          <div key={l} className="list-item" style={{ display: 'block' }}><div className="muted small">{l}</div><b className="text-lg">{v}</b></div>
        ))}
      </div>
      <div className="list-item" style={{ display: 'block', minHeight: 300 }}>
        <b className="small">{measure} by {axes[axis]}</b>
        {data.length === 0 ? <p className="muted small mt-4">No rows match the slicers.</p> : visual === 'table' ? (
          <table className="table mt-2"><thead><tr><th>{axes[axis]}</th><th style={{ textAlign: 'right' }}>{measure}</th></tr></thead>
            <tbody>{data.map((d) => <tr key={d.name}><td>{d.name}</td><td style={{ textAlign: 'right' }}>{fmt(d.value)}</td></tr>)}</tbody></table>
        ) : (
          <div style={{ height: 280 }} className="mt-2">
            <ResponsiveContainer>
              {visual === 'bar' ? (
                <BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 12 }} /><YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} width={70} tickFormatter={(v) => (m.money ? `₹${v / 1000}k` : v)} /><Tooltip {...tooltip} formatter={(v) => fmt(v)} /><Bar dataKey="value" name={measure} radius={[6, 6, 0, 0]}>{data.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}</Bar></BarChart>
              ) : visual === 'line' ? (
                <LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="var(--border)" /><XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 12 }} /><YAxis tick={{ fill: 'var(--muted)', fontSize: 12 }} width={70} tickFormatter={(v) => (m.money ? `₹${v / 1000}k` : v)} /><Tooltip {...tooltip} formatter={(v) => fmt(v)} /><Line dataKey="value" name={measure} stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} /></LineChart>
              ) : (
                <PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="80%" paddingAngle={2} label={({ name }) => name}>{data.map((d, i) => <Cell key={d.name} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip {...tooltip} formatter={(v) => fmt(v)} /></PieChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <CodeBlock code={m.dax} lang="dax" />
    </div>
  );
}

const raw = Papa.parse(datasetById('customers').csv.trim(), { header: true, skipEmptyLines: true }).data;
const steps = [
  { id: 'trim', label: 'Trimmed text (city)', m: 'Table.TransformColumns(Source, {{"city", Text.Trim}})', run: (rs) => rs.map((r) => ({ ...r, city: r.city.trim() })) },
  { id: 'proper', label: 'Capitalized each word (city)', m: 'Table.TransformColumns(#"Trimmed Text", {{"city", Text.Proper}})', run: (rs) => rs.map((r) => ({ ...r, city: r.city.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) })) },
  { id: 'dupes', label: 'Removed duplicates', m: 'Table.Distinct(#"Capitalized Each Word")', run: (rs) => rs.filter((r, i) => rs.findIndex((x) => JSON.stringify(x) === JSON.stringify(r)) === i) },
  { id: 'fill', label: 'Replaced blank spend with 0', m: 'Table.ReplaceValue(#"Removed Duplicates", "", "0", Replacer.ReplaceValue, {"monthly_spend"})', run: (rs) => rs.map((r) => ({ ...r, monthly_spend: r.monthly_spend === '' ? '0' : r.monthly_spend })) },
  { id: 'type', label: 'Changed type (spend → number)', m: 'Table.TransformColumnTypes(#"Replaced Value", {{"monthly_spend", Int64.Type}})', run: (rs) => rs.map((r) => ({ ...r, monthly_spend: Number(r.monthly_spend) })) },
];

function PowerQuery() {
  const [on, setOn] = useState([]);
  const rows = steps.filter((s) => on.includes(s.id)).reduce((rs, s) => s.run(rs), raw);
  return (
    <div className="list">
      <p className="muted small">Power Query records every transformation as an <b>Applied Step</b>. Toggle the steps below and watch the raw customer table get cleaned – exactly what happens each time a Power BI report refreshes.</p>
      <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="list" style={{ gap: 8 }}>
          <b className="small">Applied steps</b>
          <div className="list-item small">Source (customers_raw.csv)</div>
          {steps.map((s) => (
            <label key={s.id} className="list-item small cursor-pointer" style={{ borderColor: on.includes(s.id) ? 'var(--primary)' : undefined }}>
              <input type="checkbox" checked={on.includes(s.id)} onChange={() => setOn((o) => (o.includes(s.id) ? o.filter((x) => x !== s.id) : [...o, s.id]))} /> {s.label}
            </label>
          ))}
          <p className="muted small">{rows.length} rows · {rows.filter((r) => r.monthly_spend === '').length} blank spend values</p>
        </div>
        <div className="min-w-0">
          <div className="table-wrap list-item" style={{ display: 'block', padding: 0 }}>
            <table className="table small">
              <thead><tr>{Object.keys(raw[0]).map((k) => <th key={k}>{k}</th>)}</tr></thead>
              <tbody>{rows.map((r, i) => <tr key={i}>{Object.keys(raw[0]).map((k) => <td key={k} style={r[k] === '' ? { background: 'rgba(248,113,113,.12)' } : undefined}>{String(r[k])}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {on.length > 0 && <CodeBlock lang="power query m" code={steps.filter((s) => on.includes(s.id)).map((s) => s.m).join('\n')} />}
        </div>
      </div>
    </div>
  );
}

function StarSchema() {
  const dims = [['Dim Date', 'date, month, quarter, year'], ['Dim Product', 'product, category, price'], ['Dim Region', 'region, state, manager'], ['Dim Customer', 'customer_id, segment, city']];
  return (
    <div className="list">
      <p className="muted small">A <b>star schema</b> keeps numbers in one fact table and descriptions in dimension tables. Each dimension has a one-to-many (1 → *) relationship to the fact table, so slicers on a dimension filter the facts.</p>
      <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_1fr]">
        <div className="list">{dims.slice(0, 2).map(([n, c]) => <div key={n} className="list-item" style={{ display: 'block' }}><b>{n}</b><div className="muted small">{c}</div><span className="badge mt-1">1 → *</span></div>)}</div>
        <div className="card dark text-center" style={{ minWidth: 200 }}><Database size={22} className="mx-auto" /><b className="mt-2 block">Fact Sales</b><div className="small" style={{ color: '#b9b5d8' }}>order_id, date_key, product_key, region_key, customer_key, quantity, sales</div></div>
        <div className="list">{dims.slice(2).map(([n, c]) => <div key={n} className="list-item" style={{ display: 'block' }}><b>{n}</b><div className="muted small">{c}</div><span className="badge mt-1">1 → *</span></div>)}</div>
      </div>
      <div className="list-item small" style={{ display: 'block' }}>
        <b>Modelling tips</b>
        <ul className="muted mt-1 mb-0 pl-5"><li>Mark a dedicated Date table to unlock time-intelligence functions.</li><li>Prefer single-direction filters from dimensions to facts.</li><li>Hide technical key columns from report view.</li></ul>
      </div>
    </div>
  );
}

const daxExamples = [
  ['Basic aggregation', 'Total Sales = SUM ( Sales[sales] )\nTotal Orders = COUNTROWS ( Sales )'],
  ['Safe division', 'Avg Order Value = DIVIDE ( [Total Sales], [Total Orders], 0 )'],
  ['Filter context with CALCULATE', 'West Sales = CALCULATE ( [Total Sales], Sales[region] = "West" )\nShare of West = DIVIDE ( [West Sales], [Total Sales] )'],
  ['Time intelligence', "Sales YTD = TOTALYTD ( [Total Sales], 'Date'[Date] )\nSales LY = CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )\nYoY % = DIVIDE ( [Total Sales] - [Sales LY], [Sales LY] )"],
  ['Iterators', 'Revenue = SUMX ( Sales, Sales[quantity] * Sales[price] )'],
  ['Ranking', 'Product Rank = RANKX ( ALL ( Sales[product] ), [Total Sales] )'],
];

const extraQuiz = [
  { q: 'Which function iterates row by row over a table?', options: ['SUM', 'SUMX', 'COUNT', 'MAX'], answer: 1, explain: 'X-functions (SUMX, AVERAGEX) evaluate an expression for each row, then aggregate.' },
  { q: 'DIVIDE([A],[B],0) returns 0 when…', options: ['A is 0', 'B is 0', 'A > B', 'Always'], answer: 1, explain: 'The third argument is the alternate result for division by zero.' },
];

export default function PowerBILearning() {
  const st = useStudent();
  const [tab, setTab] = useState(0);
  const topic = analyticsTopics.find((t) => t.id === 'power-bi');
  const sections = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Power Query', icon: Wand2 },
    { label: 'Data Model', icon: Network },
    { label: 'DAX', icon: Sigma },
    { label: 'Report Builder', icon: LayoutDashboard },
    { label: 'Quiz', icon: ListChecks },
  ];
  return (
    <>
      <PageHead title="Power BI Learning" subtitle="Power Query, data modelling, DAX and interactive reports – learn by doing" />
      <div className="card" style={{ paddingTop: 6 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={{ mb: 2, borderBottom: 1, borderColor: 'var(--border)', '& .MuiTab-root': { color: 'var(--muted)', minHeight: 48 }, '& .Mui-selected': { color: 'var(--primary) !important' } }}>
          {sections.map((s) => <Tab key={s.label} icon={<s.icon size={16} />} iconPosition="start" label={s.label} />)}
        </Tabs>

        {tab === 0 && (
          <div className="list">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {['Get data', 'Transform (Power Query)', 'Model relationships', 'Visualise', 'Publish & share'].map((s, i) => (
                <div key={s} className="list-item" style={{ display: 'block' }}><span className="badge blue">Step {i + 1}</span><b className="mt-2 block small">{s}</b></div>
              ))}
            </div>
            <div className="st-doc" style={{ padding: 0, background: 'none', border: 'none' }}>
              {topic.theory.map((s) => <section key={s.heading} className="mb-4"><h3>{s.heading}</h3><p>{s.body}</p>{s.points && <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>}</section>)}
            </div>
            <button className="btn primary" style={{ width: 'fit-content' }} onClick={() => setTab(1)}>Start with Power Query <ArrowRight size={16} /></button>
          </div>
        )}
        {tab === 1 && <PowerQuery />}
        {tab === 2 && <StarSchema />}
        {tab === 3 && (
          <div className="grid gap-4 lg:grid-cols-2">
            {daxExamples.map(([t, code]) => <div key={t} className="list-item" style={{ display: 'block' }}><b className="small">{t}</b><CodeBlock code={code} lang="dax" /></div>)}
          </div>
        )}
        {tab === 4 && <ReportBuilder />}
        {tab === 5 && (
          <PracticeQuiz questions={[...topic.practice, ...extraQuiz]} lastResult={st.practice['power-bi-lab']}
            onFinish={(score, total) => st.savePractice('power-bi-lab', score, total)} />
        )}
      </div>
    </>
  );
}
