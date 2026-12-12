import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { ChevronLeft, ChevronRight, PlusSquare } from 'lucide-react';
import { Kpi, Segments, LevelBadge } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { useTrainerSubmissions } from '../../modules/submissions/useClasswork.js';
import { useShared } from '../../services/sharedContent.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { sessions } from '../../data/trainerMock.js';
import { initials } from '../../utils/format.js';

const RING_COLORS = ['#e5484d', '#3b82f6', '#f97316', '#5a4ff3'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TODAY = '2026-12-11';
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function TrainerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { courses, batches, students, projects, course, batch } = useTrainer();
  const { submissions } = useTrainerSubmissions();
  const { inbox, reviews } = useShared();

  const [selected, setSelected] = useState(TODAY);
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date(2026, 11, 11); d.setDate(d.getDate() - d.getDay()); return d;
  });
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return d; });
  const shiftWeek = (n) => setWeekStart((w) => { const d = new Date(w); d.setDate(d.getDate() + n * 7); return d; });

  const activeBatches = batches.filter((b) => b.status === 'Active');
  const totalStudents = batches.reduce((s, b) => s + b.students, 0);
  const pending = submissions.filter((s) => s.status === 'Pending').length + projects.filter((p) => p.status === 'Pending').length
    + inbox.filter((x) => x.kind !== 'assignment' && !reviews[x.id]).length;

  const rings = useMemo(() => batches.slice(0, 4).map((b, i) => ({
    name: b.name, value: b.students, fill: RING_COLORS[i],
  })).reverse(), [batches]);
  const ringMax = Math.max(...rings.map((r) => r.value), 1) * 1.15;

  const daySessions = sessions.filter((s) => s.date === selected);
  const featured = courses.filter((c) => c.status === 'Published').slice(0, 3);

  return (
    <div className="dash">
      <div className="stack">
        <div className="row between wrap">
          <div>
            <h2 style={{ fontSize: 22 }}>Good morning, {user.name.split(' ')[0]} 👋</h2>
            <p className="muted small" style={{ marginTop: 4 }}>Here's how your batches are doing today.</p>
          </div>
          <button className="btn primary" onClick={() => navigate('/trainer/create-course')}><PlusSquare size={16} /> New course</button>
        </div>

        <div className="grid g-3">
          <Kpi dark title="Total Students" value={totalStudents.toLocaleString()} delta={2.5} hint="Compared to last month" />
          <Kpi title="Active Batches" value={activeBatches.length} delta={0.5} hint={`${batches.length} batches in total`} />
          <Kpi title="Pending Reviews" value={pending} delta={-0.1} hint="Assignments + projects" />
        </div>

        <div className="grid g-2">
          <div className="card">
            <div className="card-head"><h3>Students in batches</h3></div>
            <div style={{ position: 'relative', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart data={rings} innerRadius="38%" outerRadius="100%" startAngle={90} endAngle={-270} barSize={7}>
                  <PolarAngleAxis type="number" domain={[0, ringMax]} tick={false} />
                  <RadialBar dataKey="value" isAnimationActive={false} cornerRadius={8} background={{ fill: '#eef0f8' }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', textAlign: 'center' }}>
                <div><div className="muted" style={{ fontSize: 11 }}>Total Students</div><b style={{ fontSize: 22 }}>{totalStudents.toLocaleString()}</b></div>
              </div>
            </div>
            <div className="list" style={{ gap: 6, marginTop: 10 }}>
              {[...rings].reverse().map((r) => (
                <div key={r.name} className="row between small">
                  <span className="row" style={{ gap: 8 }}><span style={{ width: 10, height: 10, borderRadius: 99, background: r.fill }} />{r.name}</span>
                  <b>{r.value}</b>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Completion Progress</h3><Link to="/trainer/batches" className="link-btn">View all</Link></div>
            <div className="stack" style={{ gap: 18 }}>
              {batches.map((b) => {
                const c = course(b.courseId);
                const mods = c?.modules.length || 1;
                return (
                  <div key={b.id}>
                    <div className="small" style={{ fontWeight: 500, marginBottom: 8 }}>{b.name}</div>
                    <div className="row" style={{ gap: 12 }}>
                      <div style={{ flex: 1 }}><Segments value={b.progress} total={8} /></div>
                      <span className="small" style={{ width: 36, textAlign: 'right' }}>{b.progress}%</span>
                      <span className="muted small" style={{ width: 70, textAlign: 'right' }}>Module {Math.max(1, Math.round((b.progress / 100) * mods))}/{mods}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>Courses</h3><Link to="/trainer/my-courses" className="link-btn">View all</Link></div>
          <div className="grid g-3">
            {featured.map((c, i) => {
              const lessons = c.modules.reduce((s, m) => s + m.lessons.length, 0);
              return (
                <div key={c.id} className={`mini-course${i === 1 ? ' dark' : ''}`}>
                  <div className="row">
                    <span className="icon-tile" style={{ background: c.gradient, width: 32, height: 32, fontSize: 16 }}>{c.icon}</span>
                    <div><div className="muted" style={{ fontSize: 11 }}>{c.duration}</div><b className="small">{c.title}</b></div>
                  </div>
                  <div className="stats">
                    <span><b>{c.modules.length}</b> <span className="muted">Modules</span></span>
                    <span><b>{lessons}</b> <span className="muted">Lessons</span></span>
                    <span><b>{c.students}</b> <span className="muted">Students</span></span>
                    <span><b>{c.rating}</b> <span className="muted">Rating</span></span>
                  </div>
                  <Link className="link" to="/trainer/modules" state={{ courseId: c.id }}>View program</Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right rail: calendar + sessions */}
      <div className="card stack" style={{ position: 'sticky', top: 90 }}>
        <div className="cal-head">
          <button onClick={() => shiftWeek(-1)} aria-label="Previous week"><ChevronLeft size={16} /></button>
          <b>{week[3].toLocaleString('en', { month: 'long' })} {week[3].getFullYear()}</b>
          <button onClick={() => shiftWeek(1)} aria-label="Next week"><ChevronRight size={16} /></button>
        </div>
        <div className="cal-grid">
          {DAY_NAMES.map((d) => <span key={d} className="dn">{d}</span>)}
          {week.map((d) => {
            const k = iso(d);
            const has = sessions.some((s) => s.date === k);
            return <button key={k} className={`${k === selected ? 'on' : ''}${has ? ' dot' : ''}`} onClick={() => setSelected(k)}>{d.getDate()}</button>;
          })}
        </div>

        <div className="card-head" style={{ marginBottom: 0, marginTop: 6 }}>
          <h3 style={{ fontSize: 15 }}>Upcoming Sessions</h3>
          <Link to="/trainer/batches" className="link-btn">View all</Link>
        </div>
        <div className="stack" style={{ gap: 10 }}>
          {daySessions.map((s, i) => {
            const b = batch(s.batchId);
            const c = b && course(b.courseId);
            const roster = students.filter((st) => st.batchId === s.batchId);
            return (
              <div key={s.id} className={`session${i === 1 ? ' dark' : ''}`}>
                <div className="row between" style={{ alignItems: 'flex-start' }}>
                  <div><b className="small">{s.title}</b><div className="muted" style={{ fontSize: 11 }}>{b?.name}</div></div>
                  <span className="time-pill">{s.time}</span>
                </div>
                <div className="row">
                  {c && <LevelBadge level={c.level} />}
                  <div className="avatars">
                    {roster.slice(0, 3).map((st) => <div key={st.id} className="avatar">{initials(st.name)}</div>)}
                    {roster.length > 3 && <span className="more">+{roster.length - 3}</span>}
                  </div>
                </div>
              </div>
            );
          })}
          {!daySessions.length && <div className="empty small">No sessions on this day.</div>}
        </div>
      </div>
    </div>
  );
}
