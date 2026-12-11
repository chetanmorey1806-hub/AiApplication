import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie,
} from 'recharts';
import {
  ArrowRight, ArrowUpRight, BookOpen, BookOpenText, CircleDollarSign, GraduationCap, Layers, ShoppingBag, UserCheck, UserPlus, Users,
} from 'lucide-react';
import { AStat, CardTitle, moneyShort, money } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';
import { revenueDaily } from '../../data/adminMock.js';
import { initials } from '../../utils/format.js';

const AXIS = { stroke: '#8a90a0', fontSize: 12, tickLine: false, axisLine: false };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PIE = ['#1463ff', '#7c3aed', '#0ea5e9', '#f97316', '#12a150'];
const RANGES = { year: { label: 'This Year', points: 120 }, six: { label: 'Last 6 Months', points: 60 }, three: { label: 'Last 3 Months', points: 30 } };

function RevenueTip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="card" style={{ padding: '10px 14px', boxShadow: '0 8px 24px rgba(16,24,40,.12)', fontSize: 13 }}>
      <b>Revenue · {p.label}</b>
      <div className="row" style={{ gap: 6, marginTop: 6 }}><span style={{ width: 8, height: 8, borderRadius: 9, border: '2px solid #1463ff' }} />This year: <b>{money(p.thisYear)}</b></div>
      <div className="row" style={{ gap: 6 }}><span style={{ width: 8, height: 8, borderRadius: 9, border: '2px solid #f97316' }} />Last year: <b>{money(p.lastYear)}</b></div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { courses, users, enrollments, payments, categories, user, category } = useAdmin();
  const [range, setRange] = useState('year');
  const [sellRange, setSellRange] = useState(6);
  const [hoverBar, setHoverBar] = useState(null);

  const students = users.filter((u) => u.role === 'student');
  const pendingTrainers = users.filter((u) => u.role === 'trainer' && u.status === 'Pending');
  const lessons = courses.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const thisMonth = '2026-12';

  const series = revenueDaily.slice(-RANGES[range].points);
  const totalThis = series.reduce((s, p) => s + p.thisYear, 0);
  const totalLast = series.reduce((s, p) => s + p.lastYear, 0);
  const growth = Math.round(((totalThis - totalLast) / totalLast) * 100);

  // Course sales per month from completed course payments (last N months)
  const sell = useMemo(() => {
    const out = MONTHS.slice(12 - sellRange).map((m, i) => {
      const month = `2026-${String(12 - sellRange + i + 1).padStart(2, '0')}`;
      const paid = payments.filter((p) => p.status === 'Completed' && p.date.startsWith(month));
      return { month: m, sales: paid.length, revenue: paid.reduce((s, p) => s + p.amount, 0) };
    });
    const max = Math.max(...out.map((o) => o.revenue), 1);
    return out.map((o) => ({ ...o, cap: max * 1.25 }));
  }, [payments, sellRange]);

  const top = [...courses].sort((a, b) => b.sales - a.sales);
  const byCategory = categories.map((c) => ({ name: c.name, value: courses.filter((x) => x.categoryId === c.id).length })).filter((x) => x.value);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="grid g-4">
        <AStat icon={GraduationCap} label="Courses" value={courses.length}
          foot={[['Published', courses.filter((c) => c.status === 'Published').length], ['Pending', courses.filter((c) => c.status === 'Pending Review').length]]} />
        <AStat icon={BookOpenText} label="Number of Lessons" value={lessons.length}
          foot={[['Visible', lessons.filter((l) => l.published !== false).length], ['Hidden', lessons.filter((l) => l.published === false).length]]} />
        <AStat icon={UserPlus} label="Number of Enrollments" value={enrollments.length}
          foot={[['Completed', enrollments.filter((e) => e.status === 'Completed').length], ['New', enrollments.filter((e) => e.date.startsWith(thisMonth)).length]]} />
        <AStat icon={Users} label="Number of Students" value={students.length}
          foot={[['Active', students.filter((s) => s.status === 'Active').length], ['New', students.filter((s) => s.joined.startsWith(thisMonth)).length]]} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)' }}>
        <div className="card">
          <CardTitle icon={CircleDollarSign} title="Platform revenue"
            sub={<div className="row" style={{ gap: 8, marginTop: 2 }}><b style={{ fontSize: 24, fontWeight: 500 }}>{moneyShort(totalThis)}</b>
              <span className="small" style={{ color: growth >= 0 ? 'var(--success)' : 'var(--danger)' }}>{growth >= 0 ? '+' : ''}{growth}%</span><span className="muted small">from last year</span></div>}>
            <select className="input sel-sm" value={range} onChange={(e) => setRange(e.target.value)}>
              {Object.entries(RANGES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
            </select>
          </CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={series} margin={{ left: -8, right: 8 }}>
              <defs>
                <linearGradient id="rvA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1463ff" stopOpacity={0.22} /><stop offset="100%" stopColor="#1463ff" stopOpacity={0.02} /></linearGradient>
                <linearGradient id="rvB" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f97316" stopOpacity={0.18} /><stop offset="100%" stopColor="#f97316" stopOpacity={0.01} /></linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e9ecf2" />
              <XAxis dataKey="idx" {...AXIS} interval={0} tickFormatter={(i) => (i % 10 === 0 ? revenueDaily[i]?.label : '')} />
              <YAxis {...AXIS} width={44} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <Tooltip content={<RevenueTip />} cursor={{ stroke: '#1463ff', strokeDasharray: '3 3' }} />
              <Area type="monotone" dataKey="thisYear" stroke="#1463ff" strokeWidth={1.6} fill="url(#rvA)" isAnimationActive={false} activeDot={{ r: 5, strokeWidth: 2, fill: '#fff' }} />
              <Area type="monotone" dataKey="lastYear" stroke="#f97316" strokeWidth={1.6} fill="url(#rvB)" isAnimationActive={false} activeDot={{ r: 5, strokeWidth: 2, fill: '#fff' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <CardTitle icon={ShoppingBag} title="Course sales">
            <select className="input sel-sm" value={sellRange} onChange={(e) => setSellRange(Number(e.target.value))}>
              <option value={6}>Last 6 Months</option><option value={3}>Last 3 Months</option><option value={12}>Last 12 Months</option>
            </select>
          </CardTitle>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sell} barCategoryGap="18%" onMouseLeave={() => setHoverBar(null)}>
              <defs>
                <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="6" height="6" fill="#f1f5ff" /><line x1="0" y1="0" x2="0" y2="6" stroke="#dfe7fb" strokeWidth="2" />
                </pattern>
                <linearGradient id="barSoft" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#cfe0ff" /><stop offset="100%" stopColor="#eaf1ff" /></linearGradient>
                <linearGradient id="barHot" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2a74ff" /><stop offset="100%" stopColor="#0b4fe0" /></linearGradient>
              </defs>
              <XAxis dataKey="month" {...AXIS} />
              <YAxis hide domain={[0, (max) => max * 1.25]} />
              <Tooltip cursor={false} formatter={(v, n) => (n === 'revenue' ? [money(v), 'Revenue'] : [v, n])}
                contentStyle={{ borderRadius: 10, border: '1px solid #e6e9f0', fontSize: 12 }} />
              <Bar dataKey="revenue" radius={[10, 10, 10, 10]} background={{ fill: 'url(#hatch)', radius: 10 }} isAnimationActive={false}
                onMouseEnter={(_, i) => setHoverBar(i)}>
                {sell.map((_, i) => <Cell key={i} fill={i === hoverBar ? 'url(#barHot)' : 'url(#barSoft)'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid g-2">
        <div className="card">
          <CardTitle icon={UserCheck} title="Trainer approval requests">
            <button className="btn sm" onClick={() => navigate('/admin/trainers')}>See all <ArrowUpRight size={14} /></button>
          </CardTitle>
          {pendingTrainers.map((t) => (
            <div key={t.id} className="hover-row">
              <div className="avatar">{initials(t.name)}</div>
              <div style={{ flex: 1, minWidth: 0 }}><div className="muted small">{t.email}</div><div>{t.name}</div></div>
              <div style={{ width: 170 }}><div className="muted small">Expertise</div><div className="small">{t.expertise?.slice(0, 2).join(', ')}</div></div>
              <button className="arrow-btn" title="Review" onClick={() => navigate('/admin/trainers', { state: { focus: t.id } })}><ArrowRight size={16} /></button>
            </div>
          ))}
          {!pendingTrainers.length && <div className="empty">No pending requests.</div>}
        </div>

        <div className="card">
          <CardTitle icon={BookOpen} title="Top courses">
            <button className="btn sm" onClick={() => navigate('/admin/courses')}>See all <ArrowUpRight size={14} /></button>
          </CardTitle>
          {top.slice(0, 4).map((c) => (
            <div key={c.id} className="hover-row" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/courses', { state: { focus: c.id } })}>
              <span className="thumb" style={{ background: c.gradient }}>{c.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}><div>{c.title}</div><div className="muted small">{user(c.trainerId)?.name}</div></div>
              <span className="pill">{c.sales} Total Sales</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)' }}>
        <div className="card">
          <CardTitle icon={Layers} title="Top 10 best selling courses" />
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>#</th><th>Course</th><th>Category</th><th>Price</th><th>Sales</th><th style={{ textAlign: 'right' }}>Revenue</th></tr></thead>
              <tbody>
                {top.slice(0, 10).map((c, i) => (
                  <tr key={c.id}>
                    <td className="muted">{i + 1}</td>
                    <td><div className="row"><span className="thumb" style={{ background: c.gradient, width: 32, height: 32, fontSize: 15, borderRadius: 9 }}>{c.icon}</span><span className="small">{c.title}</span></div></td>
                    <td className="muted small">{category(c.categoryId)?.name}</td>
                    <td className="small">{c.price ? money(c.price) : 'Plan'}</td>
                    <td className="small">{c.sales}</td>
                    <td className="small" style={{ textAlign: 'right' }}><b style={{ fontWeight: 500 }}>{money(c.revenue)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <CardTitle icon={Layers} title="Course overview" />
          <div style={{ position: 'relative', height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="none" isAnimationActive={false}>
                  {byCategory.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e6e9f0', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', textAlign: 'center' }}>
              <div><b style={{ fontSize: 24, fontWeight: 500 }}>{courses.length}</b><div className="muted small">courses</div></div>
            </div>
          </div>
          <div className="list" style={{ gap: 8, marginTop: 12 }}>
            {byCategory.map((c, i) => (
              <div key={c.name} className="row between small">
                <span className="row" style={{ gap: 8 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: PIE[i % PIE.length] }} />{c.name}</span>
                <b style={{ fontWeight: 500 }}>{c.value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
