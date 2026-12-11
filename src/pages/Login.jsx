import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Presentation, ShieldCheck, Brain, BarChart3, Bot, Code2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/student.css';

const roles = [
  { key: 'student', label: 'Student', icon: GraduationCap },
  { key: 'trainer', label: 'Trainer', icon: Presentation },
  { key: 'admin', label: 'Admin', icon: ShieldCheck },
];

export default function Login() {
  const { login, signup, demoMode } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('signin'); // signin | signup
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const signingUp = !demoMode && mode === 'signup';
  // Real accounts get their role from the database; the picker is only for demo login or sign-up.
  const visibleRoles = demoMode ? roles : signingUp ? roles.filter((r) => r.key !== 'admin') : [];

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setInfo(''); setBusy(true);
    try {
      if (signingUp) {
        const msg = await signup({ name: name.trim(), email: email.trim(), password, role });
        if (msg) { setInfo(msg); setMode('signin'); setPassword(''); }
        // else: logged in straight away – the router redirects to the dashboard
      } else {
        const u = await login(email.trim(), password, role);
        navigate(u.role === 'student' ? '/student/dashboard' : `/${u.role}`);
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => { setMode(signingUp ? 'signin' : 'signup'); setError(''); setInfo(''); };

  return (
    <div className="login-wrap st-app">
      <section className="login-hero">
        <Link to="/" className="brand" style={{ padding: 0 }}>
          <div className="brand-logo"><Brain size={20} color="#fff" /></div>
          <h1>DataMind AI</h1>
        </Link>
        <div>
          <h2>Learn Data.<br />Master AI.<br /><span style={{ color: 'var(--primary)' }}>Build Your Future.</span></h2>
          <p className="muted" style={{ marginTop: 16, maxWidth: 460, lineHeight: 1.6 }}>
            Data Analytics आणि Artificial Intelligence सुरुवातीपासून Advanced Level पर्यंत शिका –
            AI Tutor, Coding Lab, Data Analyzer आणि Industry Projects एकाच ठिकाणी.
          </p>
        </div>
        <div className="grid g-3">
          {[[BarChart3, '12 Data Analytics courses'], [Bot, '14 AI courses'], [Code2, '10 Industry projects']].map(([I, t]) => (
            <div key={t} className="card row" style={{ padding: 14 }}><I size={18} color="var(--primary)" /><span className="small">{t}</span></div>
          ))}
        </div>
      </section>

      <section className="login-form">
        <form className="login-box" onSubmit={submit}>
          <div>
            <h2 style={{ fontSize: 26 }}>{signingUp ? 'Create your account' : 'Welcome back 👋'}</h2>
            <p className="muted" style={{ marginTop: 6 }}>{signingUp ? 'Start learning Data & AI today' : 'Sign in to continue learning'}</p>
          </div>
          {visibleRoles.length > 0 && (
            <div className="role-pick">
              {visibleRoles.map((r) => (
                <button type="button" key={r.key} className={role === r.key ? 'active' : ''} onClick={() => setRole(r.key)}>
                  <r.icon size={20} /> {r.label}
                </button>
              ))}
            </div>
          )}
          {signingUp && (
            <label className="field">Full name
              <input className="input" required placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            </label>
          )}
          <label className="field">Email
            <input className="input" type="email" required={!demoMode} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">Password
            <input className="input" type="password" required={!demoMode} minLength={demoMode ? undefined : 6} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <p className="small" style={{ color: 'var(--danger)' }}>{error}</p>}
          {info && <p className="small" style={{ color: 'var(--success)' }}>{info}</p>}
          <button className="btn primary" type="submit" disabled={busy}>
            {busy ? 'Please wait…' : signingUp ? `Sign up as ${role}` : demoMode ? `Sign in as ${role}` : 'Sign in'}
          </button>
          {!demoMode && (
            <p className="muted small" style={{ textAlign: 'center' }}>
              {signingUp ? 'Already have an account?' : 'New here?'}{' '}
              <a href="#" style={{ color: 'var(--primary)' }} onClick={(e) => { e.preventDefault(); switchMode(); }}>
                {signingUp ? 'Sign in' : 'Create an account'}
              </a>
            </p>
          )}
          <p className="muted small" style={{ textAlign: 'center' }}>
            <Link to="/forgot-password" style={{ color: 'var(--primary)' }}>Forgot password?</Link>
            {demoMode && <> · <Link to="/register" style={{ color: 'var(--primary)' }}>Create account</Link></>}
          </p>
          <p className="muted small" style={{ textAlign: 'center' }}>
            {demoMode && 'Demo mode – any email/password works. '}
            <Link to="/verify" style={{ color: 'var(--primary)' }}>Verify a certificate</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
