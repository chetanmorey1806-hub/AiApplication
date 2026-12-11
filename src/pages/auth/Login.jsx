import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Presentation, ShieldCheck, Brain, BarChart3, Bot, Code2, Eye, EyeOff } from 'lucide-react';
import { useAuth, homeFor } from '../../context/AuthContext.jsx';
import { demoAccounts } from '../../services/authService.js';
import { validate, rules } from '../../utils/validation.js';
import { ThemeToggle } from '../../components/common/Feedback.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import '../../assets/styles/student.css';

const roles = [
  { key: 'student', label: 'Student', icon: GraduationCap },
  { key: 'trainer', label: 'Trainer', icon: Presentation },
  { key: 'admin', label: 'Admin', icon: ShieldCheck },
];

export default function Login() {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState('student');
  const [f, setF] = useState({ email: demoAccounts[0].email, password: demoAccounts[0].password });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const pickRole = (r) => {
    setRole(r);
    const acc = demoAccounts.find((a) => a.role === r);
    setF({ email: acc.email, password: acc.password });
    setErrors({});
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = validate(f, { email: [rules.required('Email'), rules.email()], password: [rules.required('Password')] });
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      const u = await login(f.email, f.password);
      const from = location.state?.from;
      navigate(from && from.startsWith(`/${u.role}`) ? from : homeFor(u.role), { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`login-wrap st-app ${isDark ? 'dark' : 'light'}`}>
      <section className="login-hero">
        <Link to="/" className="brand" style={{ padding: 0 }}>
          <div className="brand-logo"><Brain size={20} color="#fff" /></div>
          <h1>DataMind AI</h1>
        </Link>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h2>Learn Data.<br />Master AI.<br /><span style={{ color: 'var(--primary)' }}>Build Your Future.</span></h2>
          <p className="muted" style={{ marginTop: 16, maxWidth: 460, lineHeight: 1.6 }}>
            Artificial Intelligence, Machine Learning, Excel, SQL, Python, Statistics and Power BI – theory, examples,
            practice labs, quizzes and real projects in one place.
          </p>
        </motion.div>
        <div className="grid g-3">
          {[[BarChart3, '10 Data Analytics topics'], [Bot, '10 AI topics'], [Code2, 'Excel, SQL & Python labs']].map(([I, t]) => (
            <div key={t} className="card row" style={{ padding: 14 }}><I size={18} color="var(--primary)" /><span className="small">{t}</span></div>
          ))}
        </div>
      </section>

      <section className="login-form">
        <div className="absolute right-4 top-4"><ThemeToggle className="st-round" /></div>
        <motion.form className="login-box" onSubmit={submit} noValidate initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <Link to="/" className="st-brand lg:hidden" style={{ marginBottom: 8 }}><div className="st-brand-logo"><Brain size={20} /></div>DataMind AI</Link>
          <div>
            <h2 style={{ fontSize: 26 }}>Welcome back 👋</h2>
            <p className="muted" style={{ marginTop: 6 }}>Choose a demo role or sign in with your account</p>
          </div>
          <div className="role-pick" role="radiogroup" aria-label="Demo role">
            {roles.map((r) => (
              <button type="button" role="radio" aria-checked={role === r.key} key={r.key} className={role === r.key ? 'active' : ''} onClick={() => pickRole(r.key)}>
                <r.icon size={20} /> {r.label}
              </button>
            ))}
          </div>
          <label className="field">Email
            <input className="input" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-invalid={!!errors.email} />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </label>
          <label className="field">Password
            <div style={{ position: 'relative' }}>
              <input className="input" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} aria-invalid={!!errors.password} style={{ paddingRight: 42 }} />
              <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} style={{ position: 'absolute', right: 10, top: 10, background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </label>
          {errors.form && <p className="small" role="alert" style={{ color: 'var(--danger)' }}>{errors.form}</p>}
          <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <div className="list-item small" style={{ display: 'block', lineHeight: 1.6 }}>
            <b>Demo accounts</b> (role buttons fill these in)
            {demoAccounts.map((a) => <div key={a.role} className="muted" style={{ fontSize: 12 }}><span style={{ textTransform: 'capitalize' }}>{a.role}</span>: {a.email} / {a.password}</div>)}
          </div>
          <p className="muted small" style={{ textAlign: 'center' }}>
            <Link to="/forgot-password" style={{ color: 'var(--primary)' }}>Forgot password?</Link>
            {' · '}<Link to="/register" style={{ color: 'var(--primary)' }}>Create account</Link>
            {' · '}<Link to="/verify" style={{ color: 'var(--primary)' }}>Verify certificate</Link>
          </p>
        </motion.form>
      </section>
    </div>
  );
}
