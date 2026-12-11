import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Download } from 'lucide-react';
import { PageHead, chartTooltip } from '../../components/common/ui.jsx';
import { monthlyGrowth, courses } from '../../data/mock.js';

export default function Reports() {
  const top = [...courses].sort((a, b) => b.students - a.students).slice(0, 8).map((c) => ({ name: c.title, students: c.students }));
  const exportCSV = () => {
    const csv = ['month,students,revenue_thousands', ...monthlyGrowth.map((m) => `${m.month},${m.students},${m.revenue}`)].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'datamind_report.csv' }).click();
    URL.revokeObjectURL(url);
  };
  return (
    <>
      <PageHead title="Reports & Analytics" subtitle="Enrollment, revenue and course performance"><button className="btn" onClick={exportCSV}><Download size={16} /> Export CSV</button></PageHead>
      <div className="grid g-2">
        <div className="card">
          <div className="card-head"><h3>Revenue (₹ thousands)</h3></div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyGrowth}>
              <XAxis dataKey="month" stroke="#8b90a8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#8b90a8" fontSize={12} tickLine={false} axisLine={false} width={34} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="revenue" stroke="#34d399" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-head"><h3>Top courses by enrollment</h3></div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={top} layout="vertical" margin={{ left: 40 }}>
              <XAxis type="number" stroke="#8b90a8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="name" stroke="#8b90a8" fontSize={11} tickLine={false} axisLine={false} width={110} />
              <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
              <Bar dataKey="students" fill="#5b7cfa" radius={[0, 6, 6, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );
}
