import { Link, useNavigate } from 'react-router-dom';
import { ChartCard, TrendArea } from '../../components/charts/Charts.jsx';
import { BookOpen, Target, Flame, Award, PlayCircle, Sparkles, ArrowRight, Terminal, Database, FileSpreadsheet, ClipboardCheck, CalendarClock } from 'lucide-react';
import { StatCard } from '../../components/common/ui.jsx';
import { CourseThumb } from '../../modules/courses/CourseCard.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { studentCourses } from '../../data/studentData.js';
import { certificatesOf } from '../../modules/certificates.js';
import { aiTopics } from '../../modules/ai-learning/topics.js';
import { analyticsTopics } from '../../modules/data-analytics/topics.js';
import { exercises } from '../../modules/data-analytics/exercises.js';
import { Brain, BarChart3, Dumbbell, Layers, Trophy, Wand2, Megaphone } from 'lucide-react';
import { weakTopics } from '../../modules/assessment/skills.js';
import { useAssignments, useClassUpdates } from '../../modules/submissions/useClasswork.js';
import { xpOf } from '../../modules/gamification/progress.js';

const dayName = (iso) => new Date(iso + 'T00:00').toLocaleDateString('en', { weekday: 'short' });

export default function StudentDashboard() {
  const { user } = useAuth();
  const st = useStudent();
  const navigate = useNavigate();
  const { assignments } = useAssignments();
  const { announcements } = useClassUpdates();
  const xp = xpOf(st);
  const weak = weakTopics(st.mastery).slice(0, 3);
  const enrolled = studentCourses.filter((c) => st.isEnrolled(c.id));
  const inProgress = enrolled.filter((c) => st.progressOf(c) < 100);
  const avg = enrolled.length ? Math.round(enrolled.reduce((s, c) => s + st.progressOf(c), 0) / enrolled.length) : 0;
  const recommended = studentCourses.filter((c) => !st.isEnrolled(c.id)).slice(0, 3);
  const upcoming = assignments.filter((a) => a.status === 'pending').sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
  const resume = inProgress[0];
  const doneSet = new Set(st.topicsDone || []);
  const tracks = [
    { label: 'AI Learning', icon: Brain, to: '/student/ai-learning', done: aiTopics.filter((t) => doneSet.has(t.id)).length, total: aiTopics.length },
    { label: 'Data Analytics', icon: BarChart3, to: '/student/data-analytics', done: analyticsTopics.filter((t) => doneSet.has(t.id)).length, total: analyticsTopics.length },
    { label: 'Practical Exercises', icon: Dumbbell, to: '/student/exercises', done: (st.exercisesDone || []).length, total: exercises.length },
  ];
  const activity = st.weekDays.map((d) => ({ day: dayName(d.date), minutes: st.minutesByDay[d.date] || (d.active ? 45 + (d.date.charCodeAt(9) % 5) * 15 : 0) }));

  return (
    <>
      <div className="st-hero-card">
        <div className="row between wrap" style={{ position: 'relative', zIndex: 1, gap: 20 }}>
          <div>
            <p style={{ opacity: .8 }}>Welcome back,</p>
            <h2 style={{ fontSize: 28, margin: '4px 0 8px' }}>{user.name.split(' ')[0]} 👋</h2>
            <p style={{ opacity: .85 }}>{st.streak ? `You're on a ${st.streak}-day streak. ` : ''}{resume ? `Pick up where you left off in ${resume.title}.` : 'Explore a new course today.'}</p>
          </div>
          <div className="row wrap">
            {resume && <button className="btn" style={{ background: '#fff', color: '#4c1d95', border: 'none' }} onClick={() => navigate(`/student/lessons/${st.nextLessonOf(resume).id}`)}><PlayCircle size={16} /> Resume learning</button>}
            <button className="btn" style={{ background: 'rgba(255,255,255,.15)', color: '#fff', border: '1px solid rgba(255,255,255,.3)' }} onClick={() => navigate('/student/ai-tutor')}><Sparkles size={16} /> Ask AI Tutor</button>
          </div>
        </div>
      </div>

      <div className="grid g-4 mt">
        <StatCard label="Enrolled Courses" value={enrolled.length} icon={BookOpen} hint={`${inProgress.length} in progress`} />
        <StatCard label="Overall Progress" value={`${avg}%`} icon={Target} progress={avg} />
        <StatCard label="Learning Streak" value={`${st.streak} days`} icon={Flame} hint={`${st.todayMinutes} min today`} />
        <StatCard label="Certificates" value={certificatesOf(user).length} icon={Award} hint="View & download" />
      </div>

      <div className="grid g-2 mt">
        <Link to="/student/achievements" className="card hover-lift" style={{ display: 'block' }}>
          <div className="row between"><span className="row" style={{ gap: 8 }}><Trophy size={18} /> <b>Level {xp.level}</b></span><span className="muted small">{xp.xp} XP</span></div>
          <div className="progress" style={{ marginTop: 10 }}><span style={{ width: `${xp.pct}%` }} /></div>
          <div className="muted small" style={{ marginTop: 6 }}>{xp.to - xp.xp} XP to level {xp.level + 1}</div>
        </Link>
        <div className="card">
          <div className="row between"><b>{st.counters.assessment || weak.length ? 'Topics to review' : 'Find your level'}</b><Link to="/student/skills" className="muted small">Skills →</Link></div>
          {weak.length ? <div className="chips mt-3">{weak.map((w) => <Link key={w.topic.id} to={w.topic.path} className="badge yellow">{w.topic.title} · {w.pct}%</Link>)}</div>
            : <p className="muted small mt-3">{st.counters.assessment ? 'No weak topics right now.' : 'Take a short assessment to see your strong and weak topics.'}</p>}
        </div>
      </div>

      <div className="grid g-3 mt">
        {tracks.map((t) => {
          const pct = t.total ? Math.round((t.done / t.total) * 100) : 0;
          return (
            <Link key={t.label} to={t.to} className="card hover-lift" style={{ display: 'block', color: 'inherit', textDecoration: 'none' }}>
              <div className="row between"><span className="row" style={{ gap: 8 }}><t.icon size={18} /> <b>{t.label}</b></span><span className="muted small">{t.done}/{t.total}</span></div>
              <div className="progress" style={{ marginTop: 10 }}><span style={{ width: `${pct}%` }} /></div>
              <div className="muted small" style={{ marginTop: 6 }}>{pct}% complete · Continue →</div>
            </Link>
          );
        })}
      </div>

      <div className="st-section-title"><h3>Continue Learning</h3><Link to="/student/courses" className="muted small">View all →</Link></div>
      <div className="st-courses">
        {inProgress.slice(0, 3).map((c) => (
          <div key={c.id} className="st-course">
            <CourseThumb course={c} height={120} onClick={() => navigate(`/student/courses/${c.id}`)} />
            <div className="st-course-body">
              <h3>{c.title}</h3>
              <div className="muted small">Next: {st.nextLessonOf(c).title}</div>
              <div className="row between small muted"><span>Progress</span><b style={{ color: 'var(--text)' }}>{st.progressOf(c)}%</b></div>
              <div className="progress"><span style={{ width: `${st.progressOf(c)}%` }} /></div>
              <button className="btn" onClick={() => navigate(`/student/lessons/${st.nextLessonOf(c).id}`)}>Continue Learning</button>
            </div>
          </div>
        ))}
        {!inProgress.length && <div className="card empty">No courses in progress. <Link to="/student/courses" style={{ color: 'var(--primary)' }}>Explore courses</Link></div>}
      </div>

      <div className="grid g-main mt">
        <ChartCard title="This Week's Activity" extra={<span className="muted small">minutes / day</span>}>
          <TrendArea data={activity} x="day" y="minutes" />
        </ChartCard>
        <div className="card">
          <div className="card-head"><h3>Upcoming Assignments</h3><Link to="/student/assignments" className="muted small">All →</Link></div>
          <div className="list">
            {upcoming.map((a) => (
              <div key={a.id} className="list-item" style={{ cursor: 'pointer' }} onClick={() => navigate('/student/assignments')}>
                <CalendarClock size={18} color="var(--primary)" />
                <div style={{ flex: 1 }}><b className="small">{a.title}</b><div className="muted small">{studentCourses.find((c) => c.id === a.courseId)?.title} · Due {a.due}</div></div>
              </div>
            ))}
            {!upcoming.length && <p className="muted small">No pending assignments 🎉</p>}
          </div>
        </div>
      </div>

      {announcements.length > 0 && (
        <div className="card mt">
          <div className="card-head"><h3>Announcements</h3><span className="muted small">from your trainer</span></div>
          <div className="list">
            {announcements.slice(0, 3).map((a) => (
              <div key={a.key ?? a.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                <Megaphone size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}><b className="small">{a.title}</b><p className="small" style={{ margin: '4px 0' }}>{a.body}</p><span className="muted small">{a.at}</span></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid g-2 mt">
        <div className="card">
          <div className="card-head"><h3>Practice Zone</h3></div>
          <div className="grid g-2">
            {[[Wand2, 'Prompt Playground', '/student/prompt-lab'], [FileSpreadsheet, 'Data Analytics Lab', '/student/data-analyzer'], [Terminal, 'Code Playground', '/student/code-playground'], [Database, 'SQL Practice', '/student/sql-practice'], [ClipboardCheck, 'Daily challenge', '/student/challenges'], [Layers, 'Flashcards', '/student/study-tools']].map(([I, t, to]) => (
              <Link key={t} to={to} className="list-item"><I size={18} color="var(--primary)" /><b className="small" style={{ flex: 1 }}>{t}</b><ArrowRight size={15} className="muted" /></Link>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Recommended for You</h3></div>
          <div className="list">
            {recommended.map((c) => (
              <div key={c.id} className="list-item" style={{ cursor: 'pointer' }} onClick={() => navigate(`/student/courses/${c.id}`)}>
                <span style={{ fontSize: 22 }}>{c.icon}</span>
                <div style={{ flex: 1 }}><b className="small">{c.title}</b><div className="muted small">{c.level} · {c.hours} hours</div></div>
                <ArrowRight size={15} className="muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
