import { useState } from 'react';
import { Info, RotateCcw } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { validate, rules } from '../../utils/validation.js';

export default function AdminSettings() {
  const { settings, setSettings, reset } = useAdmin();
  const theme = useTheme();
  const [s, setS] = useState({ registrations: true, maintenance: false, ...settings });
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState('');
  const set = (k) => (e) => setS({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const save = (e) => {
    e.preventDefault();
    const er = validate(s, {
      appName: [rules.required('Application name'), rules.minLen(3, 'Application name')],
      supportEmail: [rules.required('Support email'), rules.email()],
      aiDailyLimitFree: [rules.number(0, 1000, 'Free plan limit')],
      aiDailyLimitPro: [rules.number(0, 10000, 'Pro plan limit')],
    });
    setErrors(er);
    if (Object.keys(er).length) return;
    setSettings({ ...s, aiDailyLimitFree: Number(s.aiDailyLimitFree), aiDailyLimitPro: Number(s.aiDailyLimitPro) });
    setToast('Settings saved');
  };
  const err = (k) => errors[k] && <span className="field-error">{errors[k]}</span>;

  return (
    <form onSubmit={save} noValidate>
      <PageHead title="Application Settings" subtitle="Platform configuration – saved in this browser (LocalStorage)">
        <button type="button" className="btn" onClick={() => { if (confirm('Reset ALL admin demo data (users, courses, payments…) to the original sample data?')) { reset(); setToast('Demo data reset'); setTimeout(() => window.location.reload(), 600); } }}><RotateCcw size={16} /> Reset demo data</button>
        <button className="btn primary">Save settings</button>
      </PageHead>
      <div className="grid g-2">
        <div className="card list">
          <h3>General</h3>
          <label className="field">Application name<input className="input" value={s.appName} onChange={set('appName')} />{err('appName')}</label>
          <label className="field">Tagline<input className="input" value={s.tagline} onChange={set('tagline')} /></label>
          <label className="field">Support email<input className="input" type="email" value={s.supportEmail} onChange={set('supportEmail')} />{err('supportEmail')}</label>
          <div className="form-grid">
            <label className="field">Default language<select className="input" value={s.language} onChange={set('language')}><option value="en">English</option><option value="mr">मराठी</option></select></label>
            <label className="field">Currency<select className="input" value={s.currency} onChange={set('currency')}><option>INR</option><option>USD</option></select></label>
          </div>
          <label className="row small"><input type="checkbox" checked={theme.isDark} onChange={(e) => theme.setMode(e.target.checked ? 'dark' : 'light')} /> Dark mode for the admin panel</label>
        </div>
        <div className="card list">
          <h3>AI & Platform</h3>
          <div className="list-item small" style={{ alignItems: 'flex-start' }}><Info size={16} className="mt-0.5 shrink-0" color="var(--primary)" />
            <span>AI Tutor mode: <b>Simulated</b>. Answers come from the built-in lesson library. No AI API is connected – keys must never be stored in a frontend app.</span></div>
          <div className="form-grid">
            <label className="field">Free plan tutor messages / day<input className="input" type="number" min="0" value={s.aiDailyLimitFree} onChange={set('aiDailyLimitFree')} />{err('aiDailyLimitFree')}</label>
            <label className="field">Pro plan tutor messages / day<input className="input" type="number" min="0" value={s.aiDailyLimitPro} onChange={set('aiDailyLimitPro')} />{err('aiDailyLimitPro')}</label>
          </div>
          <label className="row small"><input type="checkbox" checked={!!s.aiTutor} onChange={set('aiTutor')} /> Enable AI Tutor for students</label>
          <label className="row small"><input type="checkbox" checked={!!s.aiAnalyzer} onChange={set('aiAnalyzer')} /> Enable Data Analyzer</label>
          <label className="row small"><input type="checkbox" checked={!!s.registrations} onChange={set('registrations')} /> Allow new registrations</label>
          <label className="row small"><input type="checkbox" checked={!!s.maintenance} onChange={set('maintenance')} /> Maintenance mode</label>
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </form>
  );
}
