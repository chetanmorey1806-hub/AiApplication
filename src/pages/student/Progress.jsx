import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';
import { PageHead, Progress, StatCard, chartTooltip } from '../../components/common/ui.jsx';
import { courses } from '../../data/mock.js';
import { Clock, CheckCircle2, Trophy, Flame } from 'lucide-react';

const skills = [
  { skill: 'Excel', v: 90 }, { skill: 'SQL', v: 75 }, { skill: 'Python', v: 60 }, { skill: 'Statistics', v: 45 },
  { skill: 'Visualization', v: 80 }, { skill: 'ML', v: 35 },
];
const weekly = [{ w: 'W1', score: 62 }, { w: 'W2', score: 68 }, { w: 'W3', score: 65 }, { w: 'W4', score: 74 }, { w: 'W5', score: 79 }, { w: 'W6', score: 84 }];

export default function ProgressPage() {
  const enrolled = courses.filter((c) => c.enrolled);
  return (
    <>
      <PageHead title="My Progress" subtitle="Track your learning across all departments" />
      <div className="grid g-4">
        <StatCard label="Total learning time" value="86 h" icon={Clock} />
        <StatCard label="Lessons completed" value="142" icon={CheckCircle2} />
        <StatCard label="Avg quiz score" value="79%" icon={Trophy} />
        <StatCard label="Current streak" value="12 days" icon={Flame} />
      </div>
      <div className="grid g-2 mt">
        <div className="card">
          <div className="card-head"><h3>Skill Radar</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={skills}>
              <PolarGrid stroke="#22263a" />
              <PolarAngleAxis dataKey="skill" stroke="#8b90a8" fontSize={12} />
              <Radar dataKey="v" stroke="#7c5cff" fill="#7c5cff" fillOpacity={0.35} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-head"><h3>Quiz Score Trend</h3></div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={weekly}>
              <XAxis dataKey="w" stroke="#8b90a8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#8b90a8" fontSize={12} tickLine={false} axisLine={false} domain={[40, 100]} width={30} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="score" stroke="#5b7cfa" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card mt">
        <div className="card-head"><h3>Course-wise progress</h3></div>
        <div className="list">
          {enrolled.map((c) => (
            <div key={c.id} className="row">
              <span style={{ width: 26 }}>{c.icon}</span>
              <span className="small" style={{ width: 200 }}>{c.title}</span>
              <div style={{ flex: 1 }}><Progress value={c.progress} /></div>
              <span className="small muted" style={{ width: 40, textAlign: 'right' }}>{c.progress}%</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
