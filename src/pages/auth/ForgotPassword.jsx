import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck, KeyRound, CheckCircle2 } from 'lucide-react';
import { AuthShell } from '../../components/layout/PublicShell.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { isEmail, passwordScore, strongPasswordError } from '../../utils/validation.js';

// Frontend-only reset flow: there is no mail server, so the "email" with the
// 6-digit code is shown on screen. A real backend would send it by email.
export default function ForgotPassword() {
  const navigate = useNavigate();
  const { requestPasswordReset, resetPassword } = useAuth();
  const [step, setStep] = useState('request'); // request → reset → done
  const [email, setEmail] = useState('');
  const [demoCode, setDemoCode] = useState(null);
  const [f, setF] = useState({ code: '', a: '', b: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const request = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) return setError('Enter a valid email address');
    setError(''); setBusy(true);
    const code = await requestPasswordReset(email);
    setBusy(false);
    setDemoCode(code);
    setStep('reset');
  };

  const reset = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(f.code.trim())) return setError('Enter the 6-digit code');
    if (passwordScore(f.a) < 3) return setError(strongPasswordError);
    if (f.a !== f.b) return setError('Passwords do not match');
    setError(''); setBusy(true);
    try {
      await resetPassword(email, f.code, f.a);
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };

  return (
    <AuthShell>
      {step === 'request' && (
        <form className="list" onSubmit={request} noValidate>
          <div className="feature" style={{ padding: 0 }}><div className="ic"><KeyRound size={22} /></div></div>
          <h2 style={{ fontSize: 24 }}>Forgot your password?</h2>
          <p className="muted small">Enter your registered email and we'll send you a 6-digit reset code.</p>
          <label className="field">Email<input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          {error && <span className="field-error" role="alert">{error}</span>}
          <button className="btn primary" disabled={busy}>{busy ? 'Sending…' : 'Send reset code'}</button>
          <p className="muted small" style={{ textAlign: 'center' }}><Link to="/login" style={{ color: 'var(--primary)' }}>← Back to login</Link></p>
        </form>
      )}
      {step === 'reset' && (
        <form className="list" onSubmit={reset} noValidate>
          <MailCheck size={40} color="var(--primary)" />
          <h2 style={{ fontSize: 24 }}>Enter the code</h2>
          <p className="muted small">If an account exists for <b style={{ color: 'var(--text)' }}>{email}</b>, a code was sent. It expires in 10 minutes.</p>
          {demoCode
            ? <div className="list-item small" style={{ borderColor: 'var(--primary)' }}>📬 Demo inbox: your code is <b style={{ letterSpacing: 2, color: 'var(--text)' }}>{demoCode}</b></div>
            : <div className="list-item small">No account was found for this email in this browser. Try a demo account like aarav@datamind.ai.</div>}
          <label className="field">6-digit code<input className="input" inputMode="numeric" maxLength={6} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></label>
          <label className="field">New password<input className="input" type="password" autoComplete="new-password" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} /></label>
          <label className="field">Confirm new password<input className="input" type="password" autoComplete="new-password" value={f.b} onChange={(e) => setF({ ...f, b: e.target.value })} /></label>
          {error && <span className="field-error" role="alert">{error}</span>}
          <button className="btn primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
          <button type="button" className="btn" onClick={() => { setStep('request'); setError(''); }}>Use a different email</button>
        </form>
      )}
      {step === 'done' && (
        <div className="list" style={{ textAlign: 'center', alignItems: 'center' }}>
          <CheckCircle2 size={48} color="var(--success)" />
          <h2 style={{ fontSize: 24 }}>Password updated</h2>
          <p className="muted small">You can now log in with your new password.</p>
          <button className="btn primary" onClick={() => navigate('/login')}>Go to login</button>
        </div>
      )}
    </AuthShell>
  );
}
