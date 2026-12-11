import { useState } from 'react';
import { PageHead, Toast } from '../../components/ui.jsx';

export default function AdminSettings() {
  const [s, setS] = useState({ name: 'DataMind AI', tagline: 'Learn Data. Master AI. Build Your Future.', email: 'support@datamind.ai', aiModel: 'claude-sonnet-5-5', aiDailyLimit: 20, registrations: true, maintenance: false, lang: 'en' });
  const [toast, setToast] = useState('');
  const set = (k) => (e) => setS({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <>
      <PageHead title="System Settings" subtitle="Application configuration (stored in app_settings)" />
      <div className="grid g-2">
        <div className="card list">
          <h3>General</h3>
          <label className="field">Application name<input className="input" value={s.name} onChange={set('name')} /></label>
          <label className="field">Tagline<input className="input" value={s.tagline} onChange={set('tagline')} /></label>
          <label className="field">Support email<input className="input" value={s.email} onChange={set('email')} /></label>
          <label className="field">Default language<select className="input" value={s.lang} onChange={set('lang')}><option value="en">English</option><option value="mr">मराठी</option></select></label>
        </div>
        <div className="card list">
          <h3>AI & Platform</h3>
          <label className="field">AI model (backend)<input className="input" value={s.aiModel} onChange={set('aiModel')} /></label>
          <label className="field">Free plan AI messages / day<input className="input" type="number" value={s.aiDailyLimit} onChange={set('aiDailyLimit')} /></label>
          <p className="muted small">🔒 AI API keys are configured only in the backend .env file – never here.</p>
          <label className="row small"><input type="checkbox" checked={s.registrations} onChange={set('registrations')} /> Allow new registrations</label>
          <label className="row small"><input type="checkbox" checked={s.maintenance} onChange={set('maintenance')} /> Maintenance mode</label>
        </div>
      </div>
      <button className="btn primary mt" onClick={() => setToast('Settings saved')}>Save settings</button>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
