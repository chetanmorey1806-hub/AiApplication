import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { AuthShell } from './PublicShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export function passwordScore(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const meterColor = ['var(--border)', 'var(--danger)', 'var(--warning)', '#a3e635', 'var(--success)'];

export default function Register() {
  const { signup, login, demoMode } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '', interest: 'Data Analytics', language: 'en', terms: false });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const score = passwordScore(f.password);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 3) er.name = 'Enter your full name';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email';
    if (f.phone && !/^[+\d\s-]{10,15}$/.test(f.phone)) er.phone = 'Enter a valid phone number';
    if (score < 3) er.password = 'Use 8+ characters with upper & lower case and a number';
    if (f.password !== f.confirm) er.confirm = 'Passwords do not match';
    if (!f.terms) er.terms = 'Please accept the terms';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      if (demoMode) {
        await login(f.email.trim(), f.password, 'student');
        navigate('/student/dashboard');
        return;
      }
      const msg = await signup({ name: f.name.trim(), email: f.email.trim(), password: f.password, role: 'student' });
      if (msg) setInfo(msg);
      else navigate('/student/dashboard');
    } catch (err) {
      setErrors({ form: err.message || 'Registration failed' });
    } finally {
      setBusy(false);
    }
  };

  const side = (
    <div className="st-hero-card" style={{ maxWidth: 400, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <h2 style={{ fontSize: 30, lineHeight: 1.2 }}>Start learning in under a minute</h2>
      <div className="list" style={{ marginTop: 22 }}>
        {['26 courses in Data Analytics & AI', 'AI Tutor in मराठी & English', 'Python & SQL labs in your browser', 'Verified certificates & portfolio'].map((t) => (
          <div key={t} className="row"><CheckCircle2 size={18} /> {t}</div>
        ))}
      </div>
    </div>
  );

  return (
    <AuthShell side={<div className="hide-mobile" style={{ display: 'flex' }}>{side}</div>}>
      <form className="list" onSubmit={submit} noValidate>
        <div><h2 style={{ fontSize: 24 }}>Create your account</h2><p className="muted small" style={{ marginTop: 6 }}>Student registration</p></div>
        <label className="field">Full name<input className="input" value={f.name} onChange={set('name')} placeholder="Aarav Patil" />{errors.name && <span className="field-error">{errors.name}</span>}</label>
        <div className="form-grid">
          <label className="field">Email<input className="input" type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" />{errors.email && <span className="field-error">{errors.email}</span>}</label>
          <label className="field">Phone (optional)<input className="input" value={f.phone} onChange={set('phone')} placeholder="+91 98765 43210" />{errors.phone && <span className="field-error">{errors.phone}</span>}</label>
        </div>
        <label className="field">Password
          <div style={{ position: 'relative' }}>
            <input className="input" type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} placeholder="At least 8 characters" />
            <button type="button" onClick={() => setShow(!show)} style={{ position: 'absolute', right: 10, top: 9, background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          <div className="pw-meter">{[1, 2, 3, 4].map((i) => <span key={i} style={{ background: i <= score ? meterColor[score] : undefined }} />)}</div>
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>
        <label className="field">Confirm password<input className="input" type="password" value={f.confirm} onChange={set('confirm')} />{errors.confirm && <span className="field-error">{errors.confirm}</span>}</label>
        <div className="form-grid">
          <label className="field">I want to learn<select className="input" value={f.interest} onChange={set('interest')}><option>Data Analytics</option><option>Artificial Intelligence</option><option>Both</option></select></label>
          <label className="field">Preferred language<select className="input" value={f.language} onChange={set('language')}><option value="en">English</option><option value="mr">मराठी</option></select></label>
        </div>
        <label className="row small"><input type="checkbox" checked={f.terms} onChange={set('terms')} /> I agree to the Terms of Service and Privacy Policy</label>
        {errors.terms && <span className="field-error">{errors.terms}</span>}
        {errors.form && <span className="field-error">{errors.form}</span>}
        {info && <div className="list-item small" style={{ borderColor: 'var(--success)', color: 'var(--success)' }}>{info}</div>}
        <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        {demoMode && <p className="muted small" style={{ textAlign: 'center' }}>Demo mode: you will be signed in as the demo student.</p>}
        <p className="muted small" style={{ textAlign: 'center' }}>Already have an account? <Link to="/login" style={{ color: 'var(--primary)' }}>Log in</Link></p>
      </form>
    </AuthShell>
  );
}
