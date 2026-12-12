import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, IndianRupee, GraduationCap, CheckCircle2, Award } from 'lucide-react';
import { PageHead, StatCard, chartTooltip } from '../../components/common/ui.jsx';
import { exportCsv, money } from '../../components/common/DataKit.jsx';
import { ChartCard, SimpleBar, TrendLine } from '../../components/charts/Charts.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const monthLabel = (m) => new Date(`${m}-01T00:00`).toLocaleDateString('en', { month: 'short', year: '2-digit' });

export default function Reports() {
  const { payments, enrollments, certificates, courses } = useAdmin();
  const paid = payments.filter((p) => p.status === 'Completed');
  const live = enrollments.filter((e) => e.status !== 'Cancelled');
  const months = [...new Set([...paid, ...live].map((x) => x.date.slice(0, 7)))].sort().slice(-12);
  const monthly = months.map((m) => ({
    month: monthLabel(m),
    revenue: paid.filter((p) => p.date.startsWith(m)).reduce((s, p) => s + p.amount, 0),
    enrollments: live.filter((e) => e.date.startsWith(m)).length,
  }));
  const top = courses.map((c) => {
    const list = live.filter((e) => e.courseId === c.id);
    return { name: c.title, enrollments: list.length, progress: list.length ? Math.round(list.reduce((s, e) => s + e.progress, 0) / list.length) : 0 };
  }).filter((c) => c.enrollments).sort((a, b) => b.enrollments - a.enrollments);
  const completion = live.length ? Math.round((live.filter((e) => e.status === 'Completed').length / live.length) * 100) : 0;

  return (
    <>
      <PageHead title="Reports & Analytics" subtitle="Calculated from the payments, enrollments and certificates in this panel">
        <button className="btn" onClick={() => exportCsv('monthly_report.csv', ['Month', 'Revenue (INR)', 'Enrollments'], monthly.map((m) => [m.month, m.revenue, m.enrollments]))}><Download size={16} /> Monthly CSV</button>
        <button className="btn" onClick={() => exportCsv('course_report.csv', ['Course', 'Enrollments', 'Avg progress %'], top.map((c) => [c.name, c.enrollments, c.progress]))}><Download size={16} /> Course CSV</button>
      </PageHead>
      <div className="grid g-4">
        <StatCard label="Revenue" value={money(paid.reduce((s, p) => s + p.amount, 0))} icon={IndianRupee} hint={`${paid.length} completed payments`} />
        <StatCard label="Enrollments" value={live.length} icon={GraduationCap} hint="Excluding cancelled" />
        <StatCard label="Completion rate" value={`${completion}%`} icon={CheckCircle2} progress={completion} />
        <StatCard label="Active certificates" value={certificates.filter((c) => c.status === 'Active').length} icon={Award} />
      </div>
      <div className="grid g-2 mt">
        <ChartCard title="Revenue by month (₹)"><TrendLine data={monthly} x="month" y="revenue" color="#34d399" empty="No completed payments yet" /></ChartCard>
        <ChartCard title="Enrollments by month"><SimpleBar data={monthly} x="month" y="enrollments" empty="No enrollments yet" /></ChartCard>
      </div>
      <ChartCard title="Top courses by enrollment" className="mt">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={top.slice(0, 8)} layout="vertical">
            <XAxis type="number" allowDecimals={false} stroke="#8b90a8" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="name" stroke="#8b90a8" fontSize={11} tickLine={false} axisLine={false} width={120} />
            <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(124,92,255,.08)' }} />
            <Bar dataKey="enrollments" fill="#5b7cfa" radius={[0, 6, 6, 0]} barSize={14} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </>
  );
}
