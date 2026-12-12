import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { AuthShell } from '../../components/layout/PublicShell.jsx';
import { platform } from '../../services/platform.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { passwordScore, strongPasswordError, validate, rules } from '../../utils/validation.js';

const meterColor = ['var(--border)', 'var(--danger)', 'var(--warning)', '#a3e635', 'var(--success)'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '', interest: 'Data Analytics', language: 'en', terms: false });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const score = passwordScore(f.password);

  const submit = async (e) => {
    e.preventDefault();
    const er = validate(f, {
      name: [rules.required('Full name'), rules.minLen(3, 'Full name')],
      email: [rules.required('Email'), rules.email()],
      phone: [rules.phone()],
      password: [(v) => (passwordScore(v) < 3 ? strongPasswordError : null)],
      confirm: [(v, all) => (v !== all.password ? 'Passwords do not match' : null)],
      terms: [(v) => (v ? null : 'Please accept the terms')],
    });
    if (!platform().registrations) er.form = 'New registrations are closed right now. Please contact the admin.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await register(f);
      navigate('/student/dashboard', { replace: true });
    } catch (err) {
      setErrors({ form: err.message || 'Registration failed' });
    } finally {
      setBusy(false);
    }
  };

  const err = (k) => errors[k] && <span className="field-error">{errors[k]}</span>;
  const side = (
    <div className="st-hero-card" style={{ maxWidth: 400, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <h2 style={{ fontSize: 30, lineHeight: 1.2 }}>Start learning in under a minute</h2>
      <div className="list" style={{ marginTop: 22 }}>
        {['AI & Data Analytics learning paths', 'Simulated AI Tutor in English & मराठी', 'Excel, SQL & Python practice in your browser', 'Quizzes, projects & certificates'].map((t) => (
          <div key={t} className="row"><CheckCircle2 size={18} /> {t}</div>
        ))}
      </div>
    </div>
  );

  return (
    <AuthShell side={<div className="hide-mobile" style={{ display: 'flex' }}>{side}</div>}>
      <form className="list" onSubmit={submit} noValidate>
        <div><h2 style={{ fontSize: 24 }}>Create your account</h2><p className="muted small" style={{ marginTop: 6 }}>Student registration · saved in this browser</p></div>
        <label className="field">Full name<input className="input" autoComplete="name" value={f.name} onChange={set('name')} placeholder="Aarav Patil" />{err('name')}</label>
        <div className="form-grid">
          <label className="field">Email<input className="input" type="email" autoComplete="email" value={f.email} onChange={set('email')} placeholder="you@example.com" />{err('email')}</label>
          <label className="field">Phone (optional)<input className="input" autoComplete="tel" value={f.phone} onChange={set('phone')} placeholder="+91 98765 43210" />{err('phone')}</label>
        </div>
        <label className="field">Password
          <div style={{ position: 'relative' }}>
            <input className="input" type={show ? 'text' : 'password'} autoComplete="new-password" value={f.password} onChange={set('password')} placeholder="At least 8 characters" style={{ paddingRight: 42 }} />
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} style={{ position: 'absolute', right: 10, top: 10, background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
          <div className="pw-meter">{[1, 2, 3, 4].map((i) => <span key={i} style={{ background: i <= score ? meterColor[score] : undefined }} />)}</div>
          {err('password')}
        </label>
        <label className="field">Confirm password<input className="input" type="password" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} />{err('confirm')}</label>
        <div className="form-grid">
          <label className="field">I want to learn<select className="input" value={f.interest} onChange={set('interest')}><option>Data Analytics</option><option>Artificial Intelligence</option><option>Both</option></select></label>
          <label className="field">Preferred language<select className="input" value={f.language} onChange={set('language')}><option value="en">English</option><option value="mr">मराठी</option></select></label>
        </div>
        <label className="row small"><input type="checkbox" checked={f.terms} onChange={set('terms')} /> I agree to the Terms of Service and Privacy Policy</label>
        {err('terms')}
        {errors.form && <span className="field-error" role="alert">{errors.form}</span>}
        <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="muted small" style={{ textAlign: 'center' }}>Already have an account? <Link to="/login" style={{ color: 'var(--primary)' }}>Log in</Link></p>
      </form>
    </AuthShell>
  );
}
