import { Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Bot, FileSpreadsheet, Terminal, Database, ClipboardCheck, ClipboardList, FolderKanban,
  Award, LineChart, UserCog, Sun, Moon, Settings, Bell, LogOut, Flame, PanelLeftClose, PanelLeftOpen, Menu, Search, Brain, X,
  Sparkles, BarChart3, BookText, Dumbbell, Table2, PieChart,
} from 'lucide-react';
import { ErrorBoundary, Loader, PageTransition } from '../common/Feedback.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { StudentStoreProvider, useStudent } from '../../context/StudentStore.jsx';
import { initials } from '../../utils/format.js';
import '../../assets/styles/student.css';

const nav = [
  { sec: 'Learn' },
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/ai-learning', label: 'AI Learning', icon: Sparkles },
  { to: '/student/data-analytics', label: 'Data Analytics', icon: BarChart3 },
  { to: '/student/theory-examples', label: 'Theory & Examples', icon: BookText },
  { to: '/student/power-bi', label: 'Power BI Learning', icon: PieChart },
  { sec: 'AI Tools' },
  { to: '/student/ai-tutor', label: 'AI Tutor', icon: Bot },
  { to: '/student/data-analyzer', label: 'Data Analyzer', icon: FileSpreadsheet },
  { sec: 'Practice' },
  { to: '/student/exercises', label: 'Practical Exercises', icon: Dumbbell },
  { to: '/student/excel-practice', label: 'Excel Practice', icon: Table2 },
  { to: '/student/sql-practice', label: 'SQL Practice', icon: Database },
  { to: '/student/python-practice', label: 'Python Practice', icon: Terminal },
  { to: '/student/quizzes', label: 'Quiz & Exams', icon: ClipboardCheck },
  { to: '/student/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/student/projects', label: 'Projects', icon: FolderKanban },
  { sec: 'Achievements' },
  { to: '/student/certificates', label: 'My Certificates', icon: Award },
  { to: '/student/progress', label: 'Learning Progress', icon: LineChart },
  { sec: 'Account' },
  { to: '/student/profile', label: 'Profile & Settings', icon: UserCog },
];

function Shell() {
  const { user, logout } = useAuth();
  const st = useStudent();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [q, setQ] = useState('');
  const bellRef = useRef(null);
  const { isDark, setMode, toggle } = useTheme();
  const light = !isDark;
  const goalPct = Math.min(100, Math.round((st.todayMinutes / st.prefs.dailyGoalMinutes) * 100));
  const left = Math.max(0, st.prefs.dailyGoalMinutes - st.todayMinutes);

  useEffect(() => { setMobileOpen(false); setBellOpen(false); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => {
    const close = (e) => { if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (e) => { e.preventDefault(); navigate(`/student/courses?q=${encodeURIComponent(q)}`); };
  const fmt = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ''}`.trim() : `${m}m`);

  return (
    <div className={`st-app ${light ? 'light' : 'dark'}`}>
      <header className="st-header">
        <div className="row" style={{ gap: 12 }}>
          <button className="st-round st-menu-btn" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">{mobileOpen ? <X size={18} /> : <Menu size={18} />}</button>
          <div className="st-brand"><div className="st-brand-logo"><Brain size={20} /></div>DataMind AI</div>
        </div>
        <form className="search" onSubmit={search}>
          <Search size={16} />
          <input placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} />
        </form>
        <div className="st-header-actions" ref={bellRef}>
          <button className="st-round" title="Toggle theme" onClick={toggle}>{light ? <Moon size={18} /> : <Sun size={18} />}</button>
          <button className="st-round" title="Notifications" onClick={() => setBellOpen(!bellOpen)}>
            <Bell size={18} />{st.notifications.length > 0 && <span className="dot">{st.notifications.length}</span>}
          </button>
          <button className="st-round" title="Settings" onClick={() => navigate('/student/profile')}><Settings size={18} /></button>
          <button className="st-round filled" title={user.name} onClick={() => navigate('/student/profile')}>{initials(user.name)}</button>
          {bellOpen && (
            <div className="st-dropdown">
              <div className="row between" style={{ padding: '4px 8px 8px' }}><b>Notifications</b><span className="muted small">{st.notifications.length} new</span></div>
              {st.notifications.length ? st.notifications.map((n) => (
                <div key={n.id} className="item" onClick={() => { navigate(n.link); st.dismissNotification(n.id); }}>
                  <Bell size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div><b>{n.title}</b><div className="muted">{n.body}</div></div>
                </div>
              )) : <div className="muted small" style={{ padding: 12 }}>You're all caught up 🎉</div>}
            </div>
          )}
        </div>
      </header>

      <div className="st-body">
        <aside className={`st-sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
          <div className="st-sidebar-top">
            <div className="st-brand" style={{ fontSize: 16 }}><div className="st-brand-logo" style={{ width: 32, height: 32 }}><Brain size={16} /></div><span>Student</span></div>
            <button className="st-collapse" onClick={() => setCollapsed(!collapsed)} title={collapsed ? 'Expand' : 'Collapse'}>
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          </div>
          <nav className="st-nav">
            {nav.map((it, i) => it.sec ? <div key={i} className="sec">{it.sec}</div> : (
              <NavLink key={it.to} to={it.to} title={it.label}><it.icon size={18} /><span className="label">{it.label}</span></NavLink>
            ))}
            <a href="#" title="Logout" onClick={(e) => { e.preventDefault(); logout(); navigate('/login'); }}><LogOut size={18} /><span className="label">Logout</span></a>
          </nav>

          <div className="st-widget">
            <div className="row">
              <div className="st-flame"><Flame size={18} /></div>
              <div><h4>{st.streak}-Day Streak!</h4><div className="muted small">{st.streak ? 'Keep it going!' : 'Start learning today'}</div></div>
            </div>
            <div className="st-days">
              {st.weekDays.map((d, i) => <span key={d.date} className={d.active ? 'on' : ''} title={d.date}>{'MTWTFSS'[i]}</span>)}
            </div>
          </div>

          <div className="st-widget">
            <h4>Today's Goal</h4>
            <div className="row between small" style={{ margin: '8px 0 6px' }}>
              <span>{fmt(st.todayMinutes)} / {fmt(st.prefs.dailyGoalMinutes)}</span><b>{goalPct}%</b>
            </div>
            <div className="progress"><span style={{ width: `${goalPct}%` }} /></div>
            <div className="muted small" style={{ marginTop: 8 }}>{left ? `${fmt(left)} more to reach your daily goal!` : 'Goal achieved – great work! 🎉'}</div>
          </div>
        </aside>

        <main className="st-main">
          <ErrorBoundary resetKey={location.pathname}>
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname} id={location.pathname}><Suspense fallback={<Loader />}><Outlet /></Suspense></PageTransition>
            </AnimatePresence>
          </ErrorBoundary>
        </main>
      </div>

      <div className="st-theme-float">
        <button className={light ? 'on' : ''} onClick={() => setMode('light')} title="Light"><Sun size={16} /></button>
        <button className={!light ? 'on' : ''} onClick={() => setMode('dark')} title="Dark"><Moon size={16} /></button>
      </div>
    </div>
  );
}

export default function StudentLayout() {
  return <StudentStoreProvider><Shell /></StudentStoreProvider>;
}
