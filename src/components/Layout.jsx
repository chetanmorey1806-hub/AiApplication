import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Bot, FileSpreadsheet, Code2, ClipboardCheck, FolderKanban, Award, LineChart,
  Users, PlusSquare, Inbox, ShieldCheck, CreditCard, BarChart3, Settings, LogOut, Bell, Search, Brain, Layers, UserCheck,
  PlayCircle, UsersRound, FileText, ListChecks, GitPullRequest, UserCircle,
  GraduationCap, Presentation, FolderTree, ClipboardList, Wallet, PanelLeftClose, PanelLeftOpen, HelpCircle, Menu, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../utils/format.js';
import useTableCards from '../hooks/useTableCards.js';

const menus = {
  student: [
    { section: 'Learn' },
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/courses', label: 'Courses', icon: BookOpen },
    { to: '/student/progress', label: 'Progress', icon: LineChart },
    { section: 'AI Tools' },
    { to: '/student/ai-tutor', label: 'AI Tutor', icon: Bot },
    { to: '/student/data-analyzer', label: 'AI Data Analyzer', icon: FileSpreadsheet },
    { section: 'Practice' },
    { to: '/student/coding-lab', label: 'Coding Lab', icon: Code2 },
    { to: '/student/quizzes', label: 'Quiz & Exams', icon: ClipboardCheck },
    { to: '/student/projects', label: 'Projects', icon: FolderKanban },
    { to: '/student/certificates', label: 'Certificates', icon: Award },
  ],
  trainer: [
    { section: 'Overview' },
    { to: '/trainer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { section: 'Content' },
    { to: '/trainer/my-courses', label: 'My Courses', icon: BookOpen },
    { to: '/trainer/create-course', label: 'Create Course', icon: PlusSquare },
    { to: '/trainer/modules', label: 'Modules', icon: Layers },
    { to: '/trainer/lessons', label: 'Lessons', icon: PlayCircle },
    { section: 'Learners' },
    { to: '/trainer/students', label: 'Students', icon: Users },
    { to: '/trainer/batches', label: 'Batches', icon: UsersRound },
    { section: 'Assessment' },
    { to: '/trainer/assignments', label: 'Assignments', icon: FileText },
    { to: '/trainer/submissions', label: 'Submissions', icon: Inbox },
    { to: '/trainer/quiz-management', label: 'Quiz Management', icon: ListChecks },
    { to: '/trainer/project-reviews', label: 'Project Reviews', icon: GitPullRequest },
    { section: 'Insights' },
    { to: '/trainer/reports', label: 'Reports', icon: BarChart3 },
    { to: '/trainer/profile', label: 'Profile', icon: UserCircle },
  ],
  admin: [
    { section: 'Overview' },
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { section: 'People' },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/students', label: 'Students', icon: GraduationCap },
    { to: '/admin/trainers', label: 'Trainers', icon: Presentation },
    { section: 'Learning' },
    { to: '/admin/courses', label: 'Courses', icon: BookOpen },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/modules', label: 'Modules', icon: Layers },
    { to: '/admin/lessons', label: 'Lessons', icon: PlayCircle },
    { to: '/admin/batches', label: 'Batches', icon: UsersRound },
    { to: '/admin/enrollments', label: 'Enrollments', icon: UserCheck },
    { section: 'Assessment' },
    { to: '/admin/assignments', label: 'Assignments', icon: ClipboardList },
    { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
    { to: '/admin/certificates', label: 'Certificates', icon: ShieldCheck },
    { section: 'Business' },
    { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
    { to: '/admin/payments', label: 'Payments', icon: Wallet },
    { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { section: 'System' },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const items = menus[user.role];
  const { pathname } = useLocation();
  const light = user.role === 'trainer';
  const admin = user.role === 'admin';
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false); // phone/tablet drawer
  useTableCards();
  // Close the drawer after navigating, and lock page scroll while it is open.
  useEffect(() => { setMenuOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [menuOpen]);
  const current = items.find((it) => it.to && (pathname === it.to || pathname.startsWith(`${it.to}/`)));
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const themeClass = light ? ' theme-light' : admin ? ` theme-admin${collapsed ? ' collapsed' : ''}` : '';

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
              <small>Learn Data. Master AI.</small>
            </div>
          </div>
        )}
        <nav className="nav">
          {items.map((it, i) =>
            it.section ? (
              <div key={i} className="nav-section">{it.section}</div>
            ) : (
              <NavLink key={it.to} to={it.to} end={it.end} title={collapsed ? it.label : undefined}>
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
            <>
            <div className="topbar-mobile-title">{current?.label ?? 'DataMind AI'}</div>
            <div className="search">
              <Search size={16} />
              <input placeholder="Search courses, lessons, projects…" />
            </div>
            </>
          )}
          <div className="topbar-right">
            {admin && <button className="icon-btn hide-sm" title="Settings" onClick={() => navigate('/admin/settings')}><Settings size={18} /></button>}
            {admin && <a className="icon-btn hide-sm" title="Help" href="mailto:support@datamind.ai"><HelpCircle size={18} /></a>}
            <button className="icon-btn" title="Notifications">
              <Bell size={18} />
              <span className="dot">3</span>
            </button>
            <div className="user-chip" style={light ? { cursor: 'pointer' } : undefined} onClick={light ? () => navigate('/trainer/profile') : undefined}>
              <div className="avatar">{initials(user.name)}</div>
              <div className="user-chip-text">
                <div style={{ fontSize: 14, fontWeight: 500 }}>{user.name}</div>
                <small>{user.role}</small>
              </div>
            </div>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
