import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MailCheck, KeyRound, CheckCircle2 } from 'lucide-react';
import { AuthShell } from './PublicShell.jsx';
import { passwordScore } from './Register.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ForgotPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const auth = useAuth();
  // Supabase recovery links land here with #type=recovery (or the context may expose a flag).
  const token = auth.passwordRecovery || (auth.demoMode && params.get('token'));
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(token ? 'reset' : 'request'); // request → sent → reset → done
  const [cooldown, setCooldown] = useState(0);
  const [pw, setPw] = useState({ a: '', b: '' });
  const [error, setError] = useState('');

  useEffect(() => { if (auth.passwordRecovery) setStep('reset'); }, [auth.passwordRecovery]);

  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendLink = async () => {
    setBusy(true);
    try {
      if (!auth.demoMode) await auth.resetPassword(email.trim());
      setStep('sent'); setCooldown(30);
    } catch (err) {
      setError(err.message || 'Could not send reset link');
    } finally { setBusy(false); }
  };

  const request = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address');
    setError('');
    sendLink();
  };

  const reset = async (e) => {
    e.preventDefault();
    if (passwordScore(pw.a) < 3) return setError('Use 8+ characters with upper & lower case and a number');
    if (pw.a !== pw.b) return setError('Passwords do not match');
    setError(''); setBusy(true);
    try {
      if (!auth.demoMode) await auth.updatePassword(pw.a);
      setStep('done');
    } catch (err) {
      setError(err.message || 'Could not update password – the link may have expired');
    } finally { setBusy(false); }
  };

  return (
    <AuthShell>
      {step === 'request' && (
        <form className="list" onSubmit={request}>
          <div className="feature" style={{ padding: 0 }}><div className="ic"><KeyRound size={22} /></div></div>
          <h2 style={{ fontSize: 24 }}>Forgot your password?</h2>
          <p className="muted small">Enter your registered email and we'll send you a link to reset it.</p>
          <label className="field">Email<input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          {error && <span className="field-error">{error}</span>}
          <button className="btn primary" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
          <p className="muted small" style={{ textAlign: 'center' }}><Link to="/login" style={{ color: 'var(--primary)' }}>← Back to login</Link></p>
        </form>
      )}
      {step === 'sent' && (
        <div className="list" style={{ textAlign: 'center', alignItems: 'center' }}>
          <MailCheck size={48} color="var(--primary)" />
          <h2 style={{ fontSize: 24 }}>Check your email</h2>
          <p className="muted small">If an account exists for <b style={{ color: 'var(--text)' }}>{email}</b>, a reset link has been sent. It expires in 30 minutes.</p>
          <button className="btn" disabled={cooldown > 0} onClick={sendLink}>{cooldown ? `Resend in ${cooldown}s` : 'Resend link'}</button>
          {auth.demoMode && <button className="btn primary" onClick={() => setStep('reset')}>Demo: open reset link</button>}
          <Link to="/login" className="muted small">Back to login</Link>
        </div>
      )}
      {step === 'reset' && (
        <form className="list" onSubmit={reset}>
          <h2 style={{ fontSize: 24 }}>Set a new password</h2>
          <label className="field">New password<input className="input" type="password" value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} /></label>
          <label className="field">Confirm new password<input className="input" type="password" value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} /></label>
          {error && <span className="field-error">{error}</span>}
          <button className="btn primary" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button>
        </form>
      )}
      {step === 'done' && (
        <div className="list" style={{ textAlign: 'center', alignItems: 'center' }}>
          <CheckCircle2 size={48} color="var(--success)" />
          <h2 style={{ fontSize: 24 }}>Password updated</h2>
          <p className="muted small">You can now log in with your new password.</p>
          {auth.user
            ? <button className="btn primary" onClick={() => navigate(auth.user.role === 'student' ? '/student/dashboard' : `/${auth.user.role}`)}>Go to dashboard</button>
            : <button className="btn primary" onClick={() => navigate('/login')}>Go to login</button>}
        </div>
      )}
    </AuthShell>
  );
}
