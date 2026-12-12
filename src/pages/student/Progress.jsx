import { Link } from 'react-router-dom';
import { Clock, CheckCircle2, Trophy, Flame, Brain, BarChart3, Dumbbell, FileSpreadsheet } from 'lucide-react';
import { PageHead, Progress, StatCard } from '../../components/common/ui.jsx';
import { ChartCard, SkillRadar, TrendLine, SimpleBar } from '../../components/charts/Charts.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { studentCourses, allLessons } from '../../data/studentData.js';
import { aiTopics } from '../../modules/ai-learning/topics.js';
import { analyticsTopics } from '../../modules/data-analytics/topics.js';
import { exercises } from '../../modules/data-analytics/exercises.js';

// Each skill = average progress of the matching courses, blended with related topic completion.
const skillMap = [
  ['Excel', ['Advanced Excel'], ['advanced-excel']],
  ['SQL', ['SQL', 'MySQL'], ['sql', 'mysql']],
  ['Python', ['Python', 'NumPy', 'Pandas', 'Python for AI'], ['js-analysis', 'data-cleaning']],
  ['Statistics', ['Statistics', 'Mathematics'], ['statistics']],
  ['Visualization', ['Matplotlib', 'Seaborn', 'Power BI', 'Tableau'], ['data-visualization', 'power-bi']],
  ['AI / ML', ['AI Fundamentals', 'Machine Learning', 'ML Algorithms', 'Deep Learning', 'Generative AI'], aiTopics.map((t) => t.id)],
];

const dayName = (iso) => new Date(iso + 'T00:00').toLocaleDateString('en', { weekday: 'short' });

export default function ProgressPage() {
  const st = useStudent();
  const doneTopics = new Set(st.topicsDone);
  const enrolled = studentCourses.filter((c) => st.isEnrolled(c.id));
  const completedSet = new Set(st.completed);
  const lessonMinutes = allLessons.filter((l) => completedSet.has(l.id)).reduce((s, l) => s + (l.minutes || 0), 0);
  const extraMinutes = Object.values(st.minutesByDay).reduce((s, m) => s + m, 0);
  const hours = Math.round((lessonMinutes + extraMinutes) / 60);

  const attempts = st.quizAttempts;
  const avgQuiz = attempts.length ? Math.round(attempts.reduce((s, a) => s + (a.score / a.total) * 100, 0) / attempts.length) : null;
  const quizTrend = [...attempts].reverse().slice(-10).map((a, i) => ({ n: `#${i + 1}`, score: Math.round((a.score / a.total) * 100), title: a.title }));

  const skills = skillMap.map(([skill, titles, topicIds]) => {
    const cs = studentCourses.filter((c) => titles.includes(c.title));
    const courseAvg = cs.length ? cs.reduce((s, c) => s + st.progressOf(c), 0) / cs.length : 0;
    const topicPct = topicIds.length ? (topicIds.filter((id) => doneTopics.has(id)).length / topicIds.length) * 100 : 0;
    return { skill, v: Math.round(courseAvg * 0.7 + topicPct * 0.3) };
  });

  const week = st.weekDays.map((d) => ({ day: dayName(d.date), minutes: st.minutesByDay[d.date] || 0 }));

  const tracks = [
    { label: 'AI Learning topics', icon: Brain, to: '/student/ai-learning', done: aiTopics.filter((t) => doneTopics.has(t.id)).length, total: aiTopics.length },
    { label: 'Data Analytics topics', icon: BarChart3, to: '/student/data-analytics', done: analyticsTopics.filter((t) => doneTopics.has(t.id)).length, total: analyticsTopics.length },
    { label: 'Practical exercises', icon: Dumbbell, to: '/student/exercises', done: st.exercisesDone.length, total: exercises.length },
    { label: 'Excel practice tasks', icon: FileSpreadsheet, to: '/student/excel-practice', done: st.excelTasksDone.length, total: 8 },
  ];

  return (
    <>
      <PageHead title="My Progress" subtitle="Everything here updates as you complete lessons, topics, exercises and quizzes" />
      <div className="grid g-4">
        <StatCard label="Total learning time" value={`${hours} h`} icon={Clock} hint={`${st.todayMinutes} min today`} />
        <StatCard label="Lessons completed" value={st.completed.length} icon={CheckCircle2} hint={`of ${allLessons.length}`} />
        <StatCard label="Avg quiz score" value={avgQuiz === null ? '—' : `${avgQuiz}%`} icon={Trophy} hint={`${attempts.length} attempt${attempts.length === 1 ? '' : 's'}`} progress={avgQuiz ?? undefined} />
        <StatCard label="Current streak" value={`${st.streak} days`} icon={Flame} />
      </div>

      <div className="grid g-2 mt">
        {tracks.map((t) => {
          const pct = t.total ? Math.round((t.done / t.total) * 100) : 0;
          return (
            <Link key={t.label} to={t.to} className="card hover-lift" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
              <div className="row between"><span className="row" style={{ gap: 8 }}><t.icon size={18} /> <b>{t.label}</b></span><span className="muted small">{t.done}/{t.total}</span></div>
              <div style={{ marginTop: 10 }}><Progress value={pct} /></div>
            </Link>
          );
        })}
      </div>

      <div className="grid g-2 mt">
        <ChartCard title="Skill Radar" extra={<span className="muted small">course + topic completion</span>}>
          <SkillRadar data={skills} />
        </ChartCard>
        <ChartCard title="Quiz Score Trend" extra={<Link to="/student/quizzes" className="muted small">Take a quiz →</Link>}>
          <TrendLine data={quizTrend} x="n" y="score" domain={[0, 100]} height={280} empty="Take a quiz to see your score trend" />
        </ChartCard>
      </div>

      <ChartCard title="This week" extra={<span className="muted small">minutes / day</span>} className="mt">
        <SimpleBar data={week} x="day" y="minutes" height={220} />
      </ChartCard>

      <div className="card mt">
        <div className="card-head"><h3>Course-wise progress</h3><Link to="/student/courses" className="muted small">My courses →</Link></div>
        <div className="list">
          {enrolled.map((c) => {
            const pct = st.progressOf(c);
            return (
              <Link key={c.id} to={`/student/courses/${c.id}`} className="row" style={{ color: 'inherit', textDecoration: 'none', gap: 10 }}>
                <span style={{ width: 26 }}>{c.icon}</span>
                <span className="small" style={{ width: 'clamp(110px, 30%, 200px)' }}>{c.title}</span>
                <div style={{ flex: 1, minWidth: 60 }}><Progress value={pct} /></div>
                <span className="small muted" style={{ width: 40, textAlign: 'right' }}>{pct}%</span>
              </Link>
            );
          })}
          {!enrolled.length && <div className="empty muted small">You haven't enrolled in a course yet.</div>}
        </div>
      </div>
    </>
  );
}
