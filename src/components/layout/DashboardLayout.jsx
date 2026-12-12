import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Bot, FileSpreadsheet, Code2, ClipboardCheck, FolderKanban, Award, LineChart,
  Users, PlusSquare, Inbox, ShieldCheck, CreditCard, BarChart3, Settings, LogOut, Bell, Search, Brain, Layers, UserCheck,
  PlayCircle, UsersRound, FileText, ListChecks, GitPullRequest, UserCircle,
  GraduationCap, Presentation, Sparkles, Route, Trophy, TriangleAlert, Wand2, Activity, FolderTree, ClipboardList, Wallet, PanelLeftClose, PanelLeftOpen, HelpCircle, Menu, X, Megaphone, CheckCheck,
} from 'lucide-react';
import { EmptyState, ErrorBoundary, Loader, PageTransition, ThemeToggle } from '../common/Feedback.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { storage } from '../../services/storage.js';
import { logVisit } from '../../services/usage.js';
import { platform } from '../../services/platform.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { initials } from '../../utils/format.js';
import useTableCards from '../../hooks/useTableCards.js';

const menus = {
  trainer: [
    { section: 'Overview' },
    { to: '/trainer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { section: 'Content' },
    { to: '/trainer/my-courses', label: 'My Courses', icon: BookOpen },
    { to: '/trainer/create-course', label: 'Create Course', icon: PlusSquare },
    { to: '/trainer/modules', label: 'Modules', icon: Layers },
    { to: '/trainer/lessons', label: 'Lessons', icon: PlayCircle },
    { to: '/trainer/ai-modules', label: 'AI Modules', icon: Sparkles },
    { to: '/trainer/roadmaps', label: 'Roadmaps', icon: Route },
    { section: 'Learners' },
    { to: '/trainer/students', label: 'Students', icon: Users },
    { to: '/trainer/batches', label: 'Batches', icon: UsersRound },
    { section: 'Assessment' },
    { to: '/trainer/assignments', label: 'Assignments', icon: FileText },
    { to: '/trainer/submissions', label: 'Assignment Review', icon: Inbox },
    { to: '/trainer/quiz-management', label: 'Quiz Management', icon: ListChecks },
    { to: '/trainer/question-generator', label: 'Question Generator', icon: Wand2 },
    { to: '/trainer/challenges', label: 'Weekly Challenges', icon: Trophy },
    { to: '/trainer/project-reviews', label: 'Project Evaluation', icon: GitPullRequest },
    { to: '/trainer/announcements', label: 'Announcements', icon: Megaphone },
    { section: 'Insights' },
    { to: '/trainer/weak-topics', label: 'Weak Topics', icon: TriangleAlert },
    { to: '/trainer/reports', label: 'Progress Reports', icon: BarChart3 },
    { to: '/trainer/profile', label: 'Profile', icon: UserCircle },
  ],
  admin: [
    { section: 'Overview' },
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { section: 'People' },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/students', label: 'Students', icon: GraduationCap },
    { to: '/admin/trainers', label: 'Trainers', icon: Presentation },
    { to: '/admin/trainer-approval', label: 'Trainer Approval', icon: UserCheck },
    { section: 'Learning' },
    { to: '/admin/courses', label: 'Courses', icon: BookOpen },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/modules', label: 'Modules', icon: Layers },
    { to: '/admin/lessons', label: 'Lessons', icon: PlayCircle },
    { to: '/admin/ai-content', label: 'AI Content', icon: Sparkles },
    { to: '/admin/batches', label: 'Batches', icon: UsersRound },
    { to: '/admin/enrollments', label: 'Enrollments', icon: UserCheck },
    { section: 'Assessment' },
    { to: '/admin/quizzes', label: 'Quizzes', icon: ListChecks },
    { to: '/admin/assignments', label: 'Assignments', icon: ClipboardList },
    { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
    { to: '/admin/certificates', label: 'Certificates', icon: ShieldCheck },
    { section: 'Business' },
    { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
    { to: '/admin/payments', label: 'Payments', icon: Wallet },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { to: '/admin/usage', label: 'Usage Analytics', icon: Activity },
    { section: 'System' },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
};

const seedNotes = {
  trainer: [
    { id: 1, title: 'New submission', body: 'Aarav Patil submitted “Pivot Table Practice”.', to: '/trainer/submissions' },
    { id: 2, title: 'Project ready for review', body: 'Sneha Joshi submitted “Student Performance Analysis”.', to: '/trainer/project-reviews' },
    { id: 3, title: 'Batch starts tomorrow', body: 'DA-Morning-Dec26 · first session at 09:00.', to: '/trainer/batches' },
  ],
  admin: [
    { id: 1, title: 'Trainer approval pending', body: '3 trainer applications are waiting.', to: '/admin/trainer-approval' },
    { id: 2, title: 'New enrollments', body: '9 students enrolled this month.', to: '/admin/enrollments' },
    { id: 3, title: 'Payment refunded', body: 'A ₹2,497 refund was processed.', to: '/admin/payments' },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const items = menus[user.role];
  const { pathname } = useLocation();
  const light = user.role === 'trainer';
  const admin = user.role === 'admin';
  const [collapsed, setCollapsed] = useState(() => storage.get(`sidebar_collapsed_${user.role}`, false));
  const [menuOpen, setMenuOpen] = useState(false); // phone/tablet drawer
  const [bellOpen, setBellOpen] = useState(false);
  const [notes, setNotes] = useState(() => storage.get(`notifications_${user.role}`, seedNotes[user.role]));
  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const bellRef = useRef(null);
  useTableCards();

  useEffect(() => { storage.set(`sidebar_collapsed_${user.role}`, collapsed); }, [collapsed, user.role]);
  useEffect(() => { storage.set(`notifications_${user.role}`, notes); }, [notes, user.role]);
  // Close the drawer after navigating, and lock page scroll while it is open.
  useEffect(() => { setMenuOpen(false); setBellOpen(false); window.scrollTo(0, 0); logVisit(pathname); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && (setMenuOpen(false), setBellOpen(false));
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [menuOpen]);
  useEffect(() => {
    const close = (e) => { if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const pages = useMemo(() => items.filter((it) => it.to), [items]);
  const matches = q.trim() ? pages.filter((it) => it.label.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  const go = (to) => { setQ(''); setSearchOpen(false); navigate(to); };

  const current = pages.find((it) => pathname === it.to || pathname.startsWith(`${it.to}/`));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const themeClass = (light ? ' theme-light' : ` theme-admin${collapsed ? ' collapsed' : ''}`) + (isDark ? ' dark' : '');

  return (
    <div className={`app${themeClass}`}>
      {menuOpen && <div className="drawer-backdrop" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar${menuOpen ? ' open' : ''}`} aria-label="Main menu">
        <button className="icon-btn drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18} /></button>
        {admin ? (
          <div className="brand">
            <div className="row" style={{ gap: 8 }}>
              <div className="brand-logo"><Brain size={28} /></div>
              <h1>DataMind</h1>
            </div>
            <button className="collapse-btn" onClick={() => setCollapsed((c) => !c)} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
          </div>
        ) : (
          <div className="brand">
            <div className="brand-logo"><Brain size={20} color="#fff" /></div>
            <div>
              <h1>DataMind AI</h1>
              <small>Trainer workspace</small>
            </div>
          </div>
        )}
        <nav className="nav">
          {items.map((it, i) =>
            it.section ? (
              <div key={i} className="nav-section">{it.section}</div>
            ) : (
              <NavLink key={it.to} to={it.to} title={collapsed ? it.label : undefined}>
                <it.icon size={admin ? 20 : 18} /> <span className="lbl">{it.label}</span>
              </NavLink>
            )
          )}
        </nav>
        {light && (
          <div className="help-card">
            <span className="q">?</span>
            <h4>Having trouble?</h4>
            <p>Contact us for any questions about your courses.</p>
            <a className="btn sm" href="mailto:support@datamind.ai">Go to help center</a>
          </div>
        )}
        <div className={`sidebar-footer nav${light ? ' no-auto' : ''}`}>
          <a href="#" onClick={(e) => { e.preventDefault(); logout(); navigate('/login'); }}>
            <LogOut size={18} /> <span className="lbl">Logout</span>
          </a>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}><Menu size={20} /></button>
          {admin ? (
            <div className="topbar-title">
              <h2>{current?.label ?? 'Admin'}</h2>
              <p>{current?.to === '/admin/dashboard' ? `${greeting}, ${user.name.split(' ')[0]}!` : 'DataMind AI · Admin console'}</p>
            </div>
          ) : (
            <div className="topbar-mobile-title">{current?.label ?? 'DataMind AI'}</div>
          )}
          {!admin && (
            <form className="search relative" onSubmit={(e) => { e.preventDefault(); if (matches[0]) go(matches[0].to); }}>
              <Search size={16} />
              <input placeholder="Search pages… (e.g. quiz, lessons)" value={q} onFocus={() => setSearchOpen(true)} onBlur={() => setTimeout(() => setSearchOpen(false), 150)} onChange={(e) => setQ(e.target.value)} aria-label="Search pages" />
              {searchOpen && matches.length > 0 && (
                <div className="st-dropdown" style={{ top: 46, left: 0, right: 'auto', width: '100%' }}>
                  {matches.map((m) => <div key={m.to} className="item" onMouseDown={() => go(m.to)}><m.icon size={16} /> {m.label}</div>)}
                </div>
              )}
            </form>
          )}
          <div className="topbar-right" ref={bellRef}>
            <ThemeToggle />
            {admin && <button className="icon-btn hide-sm" title="Settings" onClick={() => navigate('/admin/settings')}><Settings size={18} /></button>}
            {admin && <a className="icon-btn hide-sm" title="Help" href="mailto:support@datamind.ai"><HelpCircle size={18} /></a>}
            <button className="icon-btn" title="Notifications" onClick={() => setBellOpen((o) => !o)} aria-expanded={bellOpen}>
              <Bell size={18} />
              {notes.length > 0 && <span className="dot">{notes.length}</span>}
            </button>
            {bellOpen && (
              <div className="st-dropdown" style={{ top: 58, maxWidth: 'calc(100vw - 24px)' }}>
                <div className="row between" style={{ padding: '4px 8px 8px' }}>
                  <b>Notifications</b>
                  {notes.length > 0 && <button className="link-btn row" style={{ gap: 4 }} onClick={() => setNotes([])}><CheckCheck size={14} /> Mark all read</button>}
                </div>
                {notes.length ? notes.map((n) => (
                  <div key={n.id} className="item" onClick={() => { setNotes((l) => l.filter((x) => x.id !== n.id)); navigate(n.to); }}>
                    <Bell size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div><b>{n.title}</b><div className="muted">{n.body}</div></div>
                  </div>
                )) : <div className="muted small" style={{ padding: 12 }}>You're all caught up 🎉</div>}
              </div>
            )}
            <div className="user-chip" style={{ cursor: 'pointer' }} onClick={() => navigate(admin ? '/admin/settings' : '/trainer/profile')}>
              <div className="avatar">{initials(user.name)}</div>
              <div className="user-chip-text">
                <div style={{ fontSize: 14, fontWeight: 500 }}>{user.name}</div>
                <small>{user.role}</small>
              </div>
            </div>
          </div>
        </header>
        <main className="content">
          <ErrorBoundary resetKey={pathname}>
            <AnimatePresence mode="wait">
              <PageTransition key={pathname} id={pathname}>{!admin && platform().maintenance ? <div className="card"><EmptyState title="Maintenance in progress" text="The admin has paused the platform. Please come back later." /></div> : <Suspense fallback={<Loader />}><Outlet /></Suspense>}</PageTransition>
            </AnimatePresence>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
