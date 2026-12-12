import { useMemo, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, Cell,
} from 'recharts';
import { Download } from 'lucide-react';
import { PageHead, Kpi, Progress, chartTooltipLight } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { useTrainerSubmissions } from '../../modules/submissions/useClasswork.js';
import { weeklyEngagement } from '../../data/trainerMock.js';

const AXIS = { stroke: '#8b8fa9', fontSize: 12, tickLine: false, axisLine: false };
const BANDS = [
  { label: '< 60', min: 0, max: 59, color: '#e5484d' },
  { label: '60–69', min: 60, max: 69, color: '#f97316' },
  { label: '70–79', min: 70, max: 79, color: '#eab308' },
  { label: '80–89', min: 80, max: 89, color: '#7b61ff' },
  { label: '90+', min: 90, max: 100, color: '#5a4ff3' },
];

export default function Reports() {
  const { batches, students, courses, quizzes, batch } = useTrainer();
  const { submissions } = useTrainerSubmissions();
  const [batchId, setBatchId] = useState('all');

  const scoped = useMemo(() => students.filter((s) => batchId === 'all' || s.batchId === Number(batchId)), [students, batchId]);
  const avg = (list, k) => (list.length ? Math.round(list.reduce((s, x) => s + x[k], 0) / list.length) : 0);

  const byBatch = batches.map((b) => {
    const r = students.filter((s) => s.batchId === b.id);
    return { name: b.name.split('-').slice(0, 2).join('-'), progress: avg(r, 'progress'), score: avg(r, 'avgScore'), attendance: avg(r, 'attendance') };
  });
  const distribution = BANDS.map((band) => ({ ...band, students: scoped.filter((s) => s.avgScore >= band.min && s.avgScore <= band.max).length }));
  const reviewed = submissions.filter((s) => s.status === 'Reviewed');
  const topCourses = [...courses].filter((c) => c.status === 'Published').sort((a, b) => b.completion - a.completion).slice(0, 6);
  const atRisk = scoped.filter((s) => s.progress < 30 || s.avgScore < 60);

  const exportCsv = () => {
    const rows = [['Student', 'Batch', 'Progress %', 'Avg score %', 'Attendance %'], ...scoped.map((s) => [s.name, batch(s.batchId)?.name, s.progress, s.avgScore, s.attendance])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: `report-${batchId === 'all' ? 'all-batches' : batch(batchId)?.name}.csv` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHead title="Reports" subtitle="Performance and engagement across your batches">
        <select className="input" style={{ width: 220 }} value={batchId} onChange={(e) => setBatchId(e.target.value)}>
          <option value="all">All batches</option>
          {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <button className="btn" onClick={exportCsv}><Download size={16} /> Export CSV</button>
      </PageHead>

      <div className="grid g-4">
        <Kpi dark title="Avg. progress" value={`${avg(scoped, 'progress')}%`} delta={4.2} hint="vs. last month" />
        <Kpi title="Avg. score" value={`${avg(scoped, 'avgScore')}%`} delta={1.8} hint="Assignments + quizzes" />
        <Kpi title="Attendance" value={`${avg(scoped, 'attendance')}%`} delta={-0.6} hint="Live sessions" />
        <Kpi title="Reviews done" value={reviewed.length} hint={`${submissions.length - reviewed.length} still pending`} />
      </div>

      <div className="grid g-2 mt">
        <div className="card">
          <div className="card-head"><h3>Batch comparison</h3></div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byBatch} barGap={4}>
              <CartesianGrid vertical={false} stroke="#eef0f8" />
              <XAxis dataKey="name" {...AXIS} />
              <YAxis {...AXIS} width={30} domain={[0, 100]} />
              <Tooltip {...chartTooltipLight} cursor={{ fill: 'rgba(90,79,243,.05)' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="progress" name="Progress" fill="#5a4ff3" radius={[5, 5, 0, 0]} barSize={14} />
              <Bar dataKey="score" name="Avg score" fill="#3b82f6" radius={[5, 5, 0, 0]} barSize={14} />
              <Bar dataKey="attendance" name="Attendance" fill="#f97316" radius={[5, 5, 0, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-head"><h3>Weekly engagement</h3></div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={weeklyEngagement}>
              <CartesianGrid vertical={false} stroke="#eef0f8" />
              <XAxis dataKey="week" {...AXIS} />
              <YAxis {...AXIS} width={30} />
              <Tooltip {...chartTooltipLight} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="active" name="Active students" stroke="#5a4ff3" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="submissions" name="Submissions" stroke="#e5484d" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid g-3 mt">
        <div className="card">
          <div className="card-head"><h3>Score distribution</h3></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={distribution}>
              <XAxis dataKey="label" {...AXIS} />
              <YAxis {...AXIS} width={24} allowDecimals={false} />
              <Tooltip {...chartTooltipLight} cursor={{ fill: 'rgba(90,79,243,.05)' }} />
              <Bar dataKey="students" name="Students" radius={[6, 6, 0, 0]} barSize={26}>
                {distribution.map((d) => <Cell key={d.label} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-head"><h3>Course completion</h3></div>
          <div className="stack" style={{ gap: 12 }}>
            {topCourses.map((c) => (
              <div key={c.id}>
                <div className="row between small" style={{ marginBottom: 6 }}><span>{c.icon} {c.title}</span><b>{c.completion}%</b></div>
                <Progress value={c.completion} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Needs attention</h3><span className="badge red">{atRisk.length}</span></div>
          <div className="list">
            {atRisk.slice(0, 6).map((s) => (
              <div key={s.id} className="list-item small">
                <div style={{ flex: 1 }}><b>{s.name}</b><div className="muted" style={{ fontSize: 12 }}>{batch(s.batchId)?.name}</div></div>
                <span className="muted">{s.progress}% · {s.avgScore}%</span>
              </div>
            ))}
            {!atRisk.length && <div className="empty small">Everyone is on track.</div>}
          </div>
          <p className="muted small" style={{ marginTop: 10 }}>Progress below 30% or average score below 60%.</p>
        </div>
      </div>

      <div className="card mt table-wrap">
        <div className="card-head"><h3>Quiz performance</h3></div>
        <table className="table">
          <thead><tr><th>Quiz</th><th>Course</th><th>Questions</th><th>Attempts</th><th style={{ width: 220 }}>Avg score</th></tr></thead>
          <tbody>
            {quizzes.map((q) => (
              <tr key={q.id}>
                <td><b className="small">{q.title}</b></td><td className="muted small">{q.course}</td><td className="small">{q.questions.length}</td><td className="small">{q.attempts || 0}</td>
                <td><div className="row"><div style={{ flex: 1 }}><Progress value={q.avgScore || 0} /></div><span className="small">{q.avgScore || 0}%</span></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
