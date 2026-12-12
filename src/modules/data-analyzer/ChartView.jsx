import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { fmt } from './analyzer.js';

// Validated categorical colours in fixed order (see index.css). More than 8 slices fold into "Other".
const COLORS = Array.from({ length: 8 }, (_, i) => `var(--c${i + 1})`);
export const tooltip = { contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)' }, labelStyle: { color: 'var(--muted)' }, itemStyle: { color: 'var(--text)' } };
const tick = { fill: 'var(--muted)', fontSize: 12 };
const compact = (v) => (Math.abs(v) >= 1e7 ? `${+(v / 1e7).toFixed(1)}Cr` : Math.abs(v) >= 1e5 ? `${+(v / 1e5).toFixed(1)}L` : Math.abs(v) >= 1e4 ? `${+(v / 1e3).toFixed(0)}k` : fmt(v));
const fold = (data) => (data.length <= 8 ? data : [...data.slice(0, 7), { name: 'Other', value: data.slice(7).reduce((a, d) => a + d.value, 0) }]);

/** data: [{ name, value }]; type: bar | line | area | pie */
export default function ChartView({ data, type = 'bar', label = 'Value', height = 320 }) {
  const slant = data.length > 6;
  const x = <XAxis dataKey="name" tick={tick} interval={data.length > 16 ? 'preserveStartEnd' : 0} angle={slant ? -30 : 0} textAnchor={slant ? 'end' : 'middle'} height={slant ? 64 : 30} tickFormatter={(v) => (String(v).length > 14 ? `${String(v).slice(0, 13)}…` : v)} stroke="var(--border)" tickLine={false} />;
  const y = <YAxis tick={tick} tickFormatter={compact} width={58} axisLine={false} tickLine={false} />;
  const grid = <CartesianGrid stroke="var(--grid)" vertical={false} />;
  const tip = <Tooltip {...tooltip} formatter={(v) => fmt(v)} />;
  const pie = fold(data);
  return (
    <div style={{ height }} role="img" aria-label={`${label}: ${data.slice(0, 5).map((d) => `${d.name} ${fmt(d.value)}`).join(', ')}`}>
      <ResponsiveContainer>
        {type === 'pie' ? (
          <PieChart><Pie data={pie} dataKey="value" nameKey="name" innerRadius="48%" outerRadius="80%" stroke="var(--card)" strokeWidth={2} label={({ percent }) => (percent >= 0.04 ? `${(percent * 100).toFixed(0)}%` : '')} labelLine={false}>{pie.map((d, i) => <Cell key={d.name} fill={COLORS[i]} />)}</Pie><Legend formatter={(v) => <span style={{ color: 'var(--text)', fontSize: 12 }}>{v}</span>} />{tip}</PieChart>
        ) : type === 'line' ? (
          <LineChart data={data} margin={{ left: 0, right: 12, top: 8 }}>{grid}{x}{y}{tip}<Line dataKey="value" name={label} stroke="var(--c1)" strokeWidth={2} dot={data.length <= 16 ? { r: 4, fill: 'var(--c1)' } : false} activeDot={{ r: 5 }} /></LineChart>
        ) : type === 'area' ? (
          <AreaChart data={data} margin={{ left: 0, right: 12, top: 8 }}>{grid}{x}{y}{tip}<Area dataKey="value" name={label} stroke="var(--c1)" strokeWidth={2} fill="var(--c1)" fillOpacity={0.18} /></AreaChart>
        ) : (
          <BarChart data={data} margin={{ left: 0, right: 12, top: 8 }}>{grid}{x}{y}<Tooltip {...tooltip} formatter={(v) => fmt(v)} cursor={{ fill: 'var(--grid)' }} /><Bar dataKey="value" name={label} fill="var(--c1)" radius={[4, 4, 0, 0]} maxBarSize={44} /></BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
