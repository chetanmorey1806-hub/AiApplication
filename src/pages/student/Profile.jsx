import { useState } from 'react';
import { User, Lock, SlidersHorizontal, Bell, ShieldAlert, Save } from 'lucide-react';
import { PageHead, Toast } from '../../components/ui.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { initials } from '../../utils/format.js';
import { studentCourses } from '../../data/studentData.js';
import { passwordScore } from '../public/Register.jsx';

function Switch({ on, onChange }) {
  return <button type="button" className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)} aria-pressed={on} />;
}

export default function Profile() {
  const { user, demoMode, updatePassword } = useAuth();
  const st = useStudent();
  const [tab, setTab] = useState('profile');
  const [p, setP] = useState(st.profile);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwError, setPwError] = useState('');
  const [toast, setToast] = useState('');
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });
  const enrolled = studentCourses.filter((c) => st.isEnrolled(c.id)).length;

  const saveProfile = (e) => {
    e.preventDefault();
    st.setProfile(p); // TODO: update student_profiles via API / Supabase
    setToast('Profile saved');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwordScore(pw.next) < 3) return setPwError('Use 8+ characters with upper & lower case and a number');
    if (pw.next !== pw.confirm) return setPwError('Passwords do not match');
    setPwError('');
    try {
      if (!demoMode && updatePassword) await updatePassword(pw.next);
      setPw({ current: '', next: '', confirm: '' });
      setToast(demoMode ? 'Demo mode: password not changed' : 'Password updated');
    } catch (err) { setPwError(err.message); }
  };

  return (
    <>
      <PageHead title="Profile & Settings" subtitle="Manage your personal details, security and learning preferences" />
      <div className="grid" style={{ gridTemplateColumns: '280px minmax(0,1fr)', alignItems: 'start' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="st-round filled" style={{ width: 84, height: 84, fontSize: 28, margin: '6px auto 12px', cursor: 'default' }}>{initials(user.name)}</div>
          <h3>{user.name}</h3>
          <p className="muted small">{user.email}</p>
          <span className="badge blue" style={{ marginTop: 10 }}>Student</span>
          <div className="grid g-3 mt" style={{ gap: 8 }}>
            {[[enrolled, 'Courses'], [st.completed.length, 'Lessons'], [st.streak, 'Streak']].map(([n, l]) => (
              <div key={l}><b style={{ fontSize: 18 }}>{n}</b><div className="muted" style={{ fontSize: 11 }}>{l}</div></div>
            ))}
          </div>
          <div className="list mt" style={{ textAlign: 'left' }}>
            {[['profile', 'Personal info', User], ['security', 'Password & security', Lock], ['prefs', 'Learning preferences', SlidersHorizontal], ['notif', 'Notifications', Bell]].map(([k, l, I]) => (
              <button key={k} className="list-item small" style={{ cursor: 'pointer', borderColor: tab === k ? 'var(--primary)' : undefined, color: 'var(--text)' }} onClick={() => setTab(k)}><I size={16} /> {l}</button>
            ))}
          </div>
        </div>

        <div className="card">
          {tab === 'profile' && (
            <form onSubmit={saveProfile}>
              <h3 style={{ marginBottom: 16 }}>Personal information</h3>
              <div className="form-grid">
                <label className="field">Full name<input className="input" value={user.name} disabled /></label>
                <label className="field">Email<input className="input" value={user.email} disabled /></label>
                <label className="field">Phone<input className="input" value={p.phone} onChange={set('phone')} /></label>
                <label className="field">City<input className="input" value={p.city} onChange={set('city')} /></label>
                <label className="field">Education<input className="input" value={p.education} onChange={set('education')} /></label>
                <label className="field">College / University<input className="input" value={p.college} onChange={set('college')} /></label>
                <label className="field">GitHub profile<input className="input" value={p.github} onChange={set('github')} placeholder="https://github.com/username" /></label>
                <label className="field">LinkedIn profile<input className="input" value={p.linkedin} onChange={set('linkedin')} placeholder="https://linkedin.com/in/username" /></label>
                <label className="field" style={{ gridColumn: '1/-1' }}>About me<textarea className="input" rows={3} value={p.bio} onChange={set('bio')} /></label>
              </div>
              <p className="muted small mt">Name and email are managed by your login account.</p>
              <button className="btn primary mt"><Save size={16} /> Save changes</button>
            </form>
          )}

          {tab === 'security' && (
            <form onSubmit={changePassword} className="list" style={{ maxWidth: 440 }}>
              <h3>Change password</h3>
              {!demoMode && <p className="muted small">You're signed in, so you can set a new password directly.</p>}
              {demoMode && <label className="field">Current password<input className="input" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>}
              <label className="field">New password<input className="input" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>
              <label className="field">Confirm new password<input className="input" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></label>
              {pwError && <span className="field-error">{pwError}</span>}
              <button className="btn primary">Update password</button>
            </form>
          )}

          {tab === 'prefs' && (
            <div className="list" style={{ maxWidth: 520 }}>
              <h3>Learning preferences</h3>
              <label className="field">AI Tutor & explanation language
                <select className="input" value={st.prefs.language} onChange={(e) => st.setPrefs({ language: e.target.value })}><option value="en">English</option><option value="mr">मराठी (Marathi)</option></select>
              </label>
              <label className="field">Daily learning goal
                <select className="input" value={st.prefs.dailyGoalMinutes} onChange={(e) => st.setPrefs({ dailyGoalMinutes: Number(e.target.value) })}>
                  {[30, 60, 90, 120, 180].map((m) => <option key={m} value={m}>{m >= 60 ? `${m / 60} hour${m > 60 ? 's' : ''}` : `${m} minutes`}</option>)}
                </select>
              </label>
              <div className="list-item between"><div><b className="small">Dark theme</b><div className="muted small">Switch between dark and light mode</div></div>
                <Switch on={st.prefs.theme === 'dark'} onChange={(v) => st.setPrefs({ theme: v ? 'dark' : 'light' })} /></div>
              <div className="list-item between" style={{ borderColor: 'var(--danger)' }}>
                <div className="row"><ShieldAlert size={18} color="var(--danger)" /><div><b className="small">Reset demo progress</b><div className="muted small">Clears lessons, notes and lab history on this device</div></div></div>
                <button className="btn sm danger" onClick={() => { if (confirm('Reset all learning progress on this device?')) { st.resetAll(); setToast('Progress reset'); } }}>Reset</button>
              </div>
            </div>
          )}

          {tab === 'notif' && (
            <div className="list" style={{ maxWidth: 520 }}>
              <h3>Notifications</h3>
              {[['emailNotifications', 'Email notifications', 'Assignment deadlines, feedback and announcements'],
                ['pushNotifications', 'Push notifications', 'On the web and the Android app'],
                ['weeklyReport', 'Weekly progress report', 'A summary of your learning every Monday']].map(([k, t, d]) => (
                <div key={k} className="list-item between"><div><b className="small">{t}</b><div className="muted small">{d}</div></div><Switch on={st.prefs[k]} onChange={(v) => st.setPrefs({ [k]: v })} /></div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
