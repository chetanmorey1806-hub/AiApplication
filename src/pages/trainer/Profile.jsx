import { useState } from 'react';
import { BookOpen, Star, Users, X } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { initials } from '../../utils/format.js';

export default function Profile() {
  const { user, changePassword, updateUser } = useAuth();
  const { profile, setProfile, courses, batches, reset } = useTrainer();
  const [form, setForm] = useState({ name: user.name, email: user.email, ...profile });
  const [skill, setSkill] = useState('');
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [notify, setNotify] = useState(profile.notify ?? { submissions: true, sessions: true, weekly: false });
  const [toast, setToast] = useState('');
  const [pwErr, setPwErr] = useState('');

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const addSkill = (e) => {
    e.preventDefault();
    const v = skill.trim();
    if (v && !form.expertise.includes(v)) setForm({ ...form, expertise: [...form.expertise, v] });
    setSkill('');
  };
  const saveProfile = (e) => {
    e.preventDefault();
    const { name, email, ...rest } = form;
    if (name.trim().length < 3) return setToast('Name must be at least 3 characters');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setToast('Enter a valid email');
    updateUser({ name: name.trim(), email: email.trim().toLowerCase() });
    setProfile({ ...rest, notify });
    setToast('Profile saved');
  };
  const changePw = async (e) => {
    e.preventDefault();
    if (!pw.current) return setPwErr('Enter your current password.');
    if (pw.next.length < 8) return setPwErr('New password must be at least 8 characters.');
    if (pw.next !== pw.confirm) return setPwErr('Passwords do not match.');
    try {
      await changePassword(pw.current, pw.next);
      setPwErr(''); setPw({ current: '', next: '', confirm: '' }); setToast('Password updated');
    } catch (err) { setPwErr(err.message); }
  };

  const totalStudents = batches.reduce((s, b) => s + b.students, 0);
  const rated = courses.filter((c) => !isNaN(Number(c.rating)));
  const rating = rated.length ? (rated.reduce((s, c) => s + Number(c.rating), 0) / rated.length).toFixed(1) : '—';

  return (
    <>
      <PageHead title="Profile" subtitle="Your public trainer profile and account settings" />
      <div className="grid g-main">
        <form className="stack" onSubmit={saveProfile}>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="profile-cover" style={{ borderRadius: 0 }} />
            <div style={{ padding: '0 20px 20px', marginTop: -36 }}>
              <div className="row" style={{ alignItems: 'flex-end', gap: 14 }}>
                <div className="avatar" style={{ width: 72, height: 72, fontSize: 24, border: '4px solid var(--card)' }}>{initials(form.name)}</div>
                <div style={{ paddingBottom: 6 }}><h3>{form.name}</h3><div className="muted small">Trainer · {form.city}</div></div>
              </div>
              <div className="grid g-3" style={{ marginTop: 18 }}>
                <div className="list-item"><BookOpen size={18} color="var(--primary)" /><div><b>{courses.length}</b><div className="muted small">Courses</div></div></div>
                <div className="list-item"><Users size={18} color="var(--primary)" /><div><b>{totalStudents}</b><div className="muted small">Students</div></div></div>
                <div className="list-item"><Star size={18} color="var(--warning)" /><div><b>{rating}</b><div className="muted small">Avg rating</div></div></div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Personal details</h3></div>
            <div className="form-grid">
              <label className="field">Full name<input className="input" value={form.name} onChange={set('name')} /></label>
              <label className="field">Email<input className="input" type="email" value={form.email} onChange={set('email')} /></label>
              <label className="field">Phone<input className="input" value={form.phone} onChange={set('phone')} /></label>
              <label className="field">City<input className="input" value={form.city} onChange={set('city')} /></label>
              <label className="field" style={{ gridColumn: '1/-1' }}>LinkedIn<input className="input" type="url" value={form.linkedin} onChange={set('linkedin')} /></label>
              <label className="field" style={{ gridColumn: '1/-1' }}>Bio<textarea className="input" rows={3} value={form.bio} onChange={set('bio')} /></label>
            </div>
            <div style={{ marginTop: 14 }}>
              <div className="muted small" style={{ marginBottom: 8 }}>Expertise</div>
              <div className="row wrap">
                {form.expertise.map((x) => (
                  <span key={x} className="badge blue row" style={{ gap: 4 }}>{x}
                    <X size={12} style={{ cursor: 'pointer' }} onClick={() => setForm({ ...form, expertise: form.expertise.filter((y) => y !== x) })} />
                  </span>
                ))}
                <input className="input" style={{ width: 160, padding: '6px 10px' }} placeholder="Add skill + Enter" value={skill}
                  onChange={(e) => setSkill(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addSkill(e); }} />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h3>Notifications</h3></div>
            <div className="list">
              {[['submissions', 'New submissions to review'], ['sessions', 'Reminder 30 min before live sessions'], ['weekly', 'Weekly batch performance email']].map(([k, label]) => (
                <label key={k} className="row between small list-item" style={{ cursor: 'pointer' }}>
                  {label}<input type="checkbox" checked={notify[k]} onChange={(e) => setNotify({ ...notify, [k]: e.target.checked })} />
                </label>
              ))}
            </div>
          </div>
          <div><button className="btn primary">Save profile</button></div>
        </form>

        <div className="stack" style={{ alignSelf: 'start' }}>
          <form className="card list" onSubmit={changePw}>
            <h3>Change password</h3>
            <label className="field">Current password<input className="input" type="password" required value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>
            <label className="field">New password<input className="input" type="password" required value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></label>
            <label className="field">Confirm new password<input className="input" type="password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></label>
            {pwErr && <p className="small" style={{ color: 'var(--danger)' }}>{pwErr}</p>}
            <button className="btn">Update password</button>
          </form>
          <div className="card list">
            <h3>Demo data</h3>
            <p className="muted small">Trainer data is stored in this browser. Reset to restore the sample courses, batches and submissions.</p>
            <button className="btn danger" onClick={() => { if (confirm('Reset all trainer demo data?')) { reset(); setToast('Demo data reset'); } }}>Reset demo data</button>
          </div>
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
