import { useState } from 'react';
import { Megaphone, Pencil, Trash2 } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';

const localToday = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export default function Announcements() {
  const { announcements, batches, add, update, remove } = useTrainer();
  const blank = { title: '', body: '', to: 'All batches' };
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const targets = [...new Set(['All batches', ...batches.map((b) => b.name), form.to])];

  const post = (e) => {
    e.preventDefault();
    const data = { title: form.title.trim(), body: form.body.trim(), to: form.to };
    if (!data.title || !data.body) { setError('Title and message are required'); return; }
    if (form.id) update('announcements', form.id, data);
    else add('announcements', { ...data, at: localToday() });
    setToast(form.id ? 'Announcement updated' : 'Announcement posted');
    setForm(blank); setError('');
  };
  const del = (a) => {
    if (!confirm(`Delete “${a.title}”?`)) return;
    remove('announcements', a.id);
    if (form.id === a.id) setForm(blank);
    setToast('Announcement deleted');
  };

  return (
    <>
      <PageHead title="Announcements" subtitle="Keep a list of updates for your batches" />
      <div className="grid g-2">
        <form className="card list" style={{ alignSelf: 'start' }} onSubmit={post} noValidate>
          <h3>{form.id ? 'Edit announcement' : 'New announcement'}</h3>
          <label className="field">Batch<select className="input" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })}>{targets.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="field">Title<input className="input" maxLength={100} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className="field">Message<textarea className="input" rows={4} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
          {error && <span className="field-error">{error}</span>}
          <div className="row">
            <button className="btn primary">{form.id ? 'Save changes' : 'Post announcement'}</button>
            {form.id && <button type="button" className="btn" onClick={() => { setForm(blank); setError(''); }}>Cancel</button>}
          </div>
        </form>
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-head"><h3>Posted</h3><span className="muted small">{announcements.length}</span></div>
          <div className="list">
            {announcements.map((a) => (
              <div key={a.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                <Megaphone size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}><b className="small">{a.title}</b><p className="small" style={{ margin: '4px 0' }}>{a.body}</p><span className="muted small">{a.to} · {a.at}</span></div>
                <button className="btn sm" aria-label={`Edit ${a.title}`} onClick={() => setForm(a)}><Pencil size={14} /></button>
                <button className="btn sm danger" aria-label={`Delete ${a.title}`} onClick={() => del(a)}><Trash2 size={14} /></button>
              </div>
            ))}
            {!announcements.length && <div className="empty muted small">No announcements yet.</div>}
          </div>
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
