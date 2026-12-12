import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, Trash2 } from 'lucide-react';
import { PageHead, StatCard } from '../../components/common/ui.jsx';
import { DataTable, exportCsv } from '../../components/common/DataKit.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { TabBar, useConfirm } from '../../components/common/Learning.jsx';
import useTabParam from '../../hooks/useTabParam.js';
import { useAdmin } from '../../context/AdminStore.jsx';
import { clearUsage, usageSummary } from '../../services/usage.js';

const tip = { contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)' }, labelStyle: { color: 'var(--muted)' }, itemStyle: { color: 'var(--text)' }, cursor: { fill: 'var(--grid)' } };
const axis = { stroke: 'var(--muted)', fontSize: 12, tickLine: false, axisLine: false };
const avg = (l, f) => (l.length ? Math.round(l.reduce((a, x) => a + f(x), 0) / l.length) : 0);
const pageName = (p) => p.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/\bai\b/gi, 'AI').replace(/\bsql\b/gi, 'SQL');
const Note = ({ children }) => <p className="muted small mb-4">{children}</p>;

function Platform() {
  const [range, setRange] = useState(14); const [, refresh] = useState(0); const [dialog, ask] = useConfirm();
  const u = usageSummary(range);
  const data = u.days.map((d) => ({ ...d, label: new Date(`${d.date}T00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) }));
  const by = (r) => u.days.reduce((a, d) => a + d[r], 0);
  return (
    <><Note>Real page visits, counted in this browser only. Other devices are not included.</Note>
      <div className="row wrap mb-4"><select className="input sel-sm" aria-label="Period" value={range} onChange={(e) => setRange(Number(e.target.value))}><option value={7}>7 days</option><option value={14}>14 days</option><option value={30}>30 days</option></select><button className="btn" disabled={!u.total} onClick={() => exportCsv('usage.csv', ['Date', 'Student', 'Trainer', 'Admin'], u.days.map((d) => [d.date, d.student, d.trainer, d.admin]))}><Download size={15} /> CSV</button><button className="btn" disabled={!u.total} onClick={() => ask({ title: 'Clear the visit counts?', text: 'All recorded visits in this browser will be deleted.', action: 'Clear', onConfirm: () => { clearUsage(); refresh((n) => n + 1); } })}><Trash2 size={15} /> Clear</button></div>
      <div className="grid g-4"><StatCard label="Page visits" value={u.total} /><StatCard label="Student visits" value={by('student')} /><StatCard label="Trainer visits" value={by('trainer')} /><StatCard label="Admin visits" value={by('admin')} /></div>
      <div className="card mt"><div className="card-head"><h3>Visits per day</h3></div>{u.total ? <ResponsiveContainer width="100%" height={260}><BarChart data={data}><CartesianGrid vertical={false} stroke="var(--grid)" /><XAxis dataKey="label" {...axis} minTickGap={14} /><YAxis {...axis} width={34} allowDecimals={false} /><Tooltip {...tip} /><Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: 'var(--text)', fontSize: 12.5 }}>{v}</span>} />{[['student', 'Student', 1], ['trainer', 'Trainer', 2], ['admin', 'Admin', 3]].map(([k, n, i]) => <Bar key={k} dataKey={k} name={n} stackId="v" fill={`var(--c${i})`} stroke="var(--card)" strokeWidth={1} maxBarSize={30} />)}</BarChart></ResponsiveContainer> : <EmptyState title="No visits recorded yet" />}</div>
      {u.pages.length > 0 && <div className="mt"><DataTable rows={u.pages} columns={[{ key: 'page', label: 'Page', sortable: true, render: (r) => pageName(r.page) }, { key: 'role', label: 'Panel', sortable: true, render: (r) => pageName(r.role) }, { key: 'visits', label: 'Visits', sortable: true, align: 'right' }]} /></div>}
      {dialog}</>
  );
}

export default function UsageAnalytics() {
  const { users, courses, enrollments, batches, category } = useAdmin();
  const [tab, setTab] = useTabParam(['platform', 'students', 'trainers', 'courses']);
  const live = enrollments.filter((e) => e.status !== 'Cancelled');
  const students = users.filter((u) => u.role === 'student').map((u) => { const l = live.filter((e) => e.studentId === u.id); return { id: u.id, name: u.name, status: u.status, enrolled: l.length, done: l.filter((e) => e.status === 'Completed').length, progress: avg(l, (e) => e.progress) }; });
  const courseRows = courses.map((c) => { const l = live.filter((e) => e.courseId === c.id); return { id: c.id, title: c.title, trainerId: c.trainerId, category: category(c.categoryId)?.name ?? '', enrolled: l.length, progress: avg(l, (e) => e.progress), done: l.filter((e) => e.status === 'Completed').length }; });
  const trainers = users.filter((u) => u.role === 'trainer').map((u) => { const l = courseRows.filter((c) => c.trainerId === u.id); const ids = l.map((c) => c.id); return { id: u.id, name: u.name, courses: l.length, students: new Set(live.filter((e) => ids.includes(e.courseId)).map((e) => e.studentId)).size, batches: batches.filter((b) => ids.includes(b.courseId)).length, progress: avg(live.filter((e) => ids.includes(e.courseId)), (e) => e.progress) }; });
  const pct = { key: 'progress', label: 'Average progress', sortable: true, width: 220, render: (r) => <div className="row"><div className="progress flex-1"><span style={{ width: `${r.progress}%` }} /></div><span className="small">{r.progress}%</span></div> };
  const num = (key, label) => ({ key, label, sortable: true, align: 'right' });
  const view = { students: { rows: students, name: 'name', head: 'Student', cols: [num('enrolled', 'Courses'), num('done', 'Completed'), pct], stats: [['Students', students.length], ['With a course', students.filter((s) => s.enrolled).length], ['Average progress', `${avg(students.filter((s) => s.enrolled), (s) => s.progress)}%`]] }, trainers: { rows: trainers, name: 'name', head: 'Trainer', cols: [num('courses', 'Courses'), num('students', 'Students'), num('batches', 'Batches'), pct], stats: [['Trainers', trainers.length], ['Teaching now', trainers.filter((t) => t.courses).length], ['Average students', avg(trainers.filter((t) => t.courses), (t) => t.students)]] }, courses: { rows: courseRows, name: 'title', head: 'Course', cols: [{ key: 'category', label: 'Category', sortable: true }, num('enrolled', 'Students'), num('done', 'Completed'), pct], stats: [['Courses', courseRows.length], ['Enrollments', live.length], ['Courses without students', courseRows.filter((c) => !c.enrolled).length]] } }[tab];
  return (
    <><PageHead title="Usage Analytics" subtitle="How the platform, students, trainers and courses are doing" />
      <TabBar tabs={[['platform', 'Platform'], ['students', 'Students'], ['trainers', 'Trainers'], ['courses', 'Courses']]} value={tab} onChange={setTab} />
      {!view ? <Platform /> : <><Note>Calculated from the users, courses and enrollments in this panel, which start as sample data.</Note>
        <div className="grid g-3 mb-4">{view.stats.map(([l, v]) => <StatCard key={l} label={l} value={v} />)}</div>
        <div className="row mb-3"><button className="btn" onClick={() => exportCsv(`${tab}.csv`, [view.head, ...view.cols.map((c) => c.label)], view.rows.map((r) => [r[view.name], ...view.cols.map((c) => r[c.key])]))}><Download size={15} /> CSV</button></div>
        <DataTable key={tab} rows={view.rows} columns={[{ key: view.name, label: view.head, sortable: true, render: (r) => <b className="small">{r[view.name]}</b> }, ...view.cols]} /></>}</>
  );
}
