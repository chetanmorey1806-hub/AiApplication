// Reusable Recharts wrappers so pages share one look (axes, tooltip, colours, empty state).
import {
  ResponsiveContainer, AreaChart, Area, LineChart, Line, BarChart, Bar, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { chartTooltip } from '../common/ui.jsx';

const axis = { stroke: '#8b90a8', fontSize: 12, tickLine: false, axisLine: false };

export function ChartCard({ title, extra, children, className = '' }) {
  return (
    <div className={`card ${className}`}>
      <div className="card-head"><h3>{title}</h3>{extra}</div>
      {children}
    </div>
  );
}

function Empty({ height, text = 'No data yet' }) {
  return <div className="empty muted small" style={{ height, display: 'grid', placeItems: 'center' }}>{text}</div>;
}

export function TrendArea({ data, x, y, color = '#a855f7', height = 220, empty }) {
  if (!data?.length) return <Empty height={height} text={empty} />;
  const id = `ta-${y}-${color.slice(1)}`;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data}>
        <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.5} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
        <XAxis dataKey={x} {...axis} />
        <YAxis {...axis} width={34} />
        <Tooltip {...chartTooltip} />
        <Area type="monotone" dataKey={y} stroke={color} strokeWidth={2.5} fill={`url(#${id})`} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TrendLine({ data, x, y, color = '#5b7cfa', height = 260, domain, empty }) {
  if (!data?.length) return <Empty height={height} text={empty} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <CartesianGrid stroke="rgba(139,144,168,.15)" vertical={false} />
        <XAxis dataKey={x} {...axis} />
        <YAxis {...axis} width={34} domain={domain} />
        <Tooltip {...chartTooltip} />
        <Line type="monotone" dataKey={y} stroke={color} strokeWidth={2.5} dot={{ r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function SimpleBar({ data, x, y, color = '#7c5cff', height = 260, empty }) {
  if (!data?.length) return <Empty height={height} text={empty} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data}>
        <CartesianGrid stroke="rgba(139,144,168,.15)" vertical={false} />
        <XAxis dataKey={x} {...axis} interval="preserveStartEnd" minTickGap={8} />
        <YAxis {...axis} width={34} />
        <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(124,92,255,.08)' }} />
        <Bar dataKey={y} fill={color} radius={[6, 6, 0, 0]} maxBarSize={42} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function SkillRadar({ data, label = 'skill', value = 'v', color = '#7c5cff', height = 280 }) {
  if (!data?.length) return <Empty height={height} />;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data}>
        <PolarGrid stroke="rgba(139,144,168,.3)" />
        <PolarAngleAxis dataKey={label} stroke="#8b90a8" fontSize={12} />
        <Tooltip {...chartTooltip} />
        <Radar dataKey={value} stroke={color} fill={color} fillOpacity={0.35} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
