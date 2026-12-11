import { useState } from 'react';
import { Megaphone } from 'lucide-react';
import { PageHead } from '../../components/ui.jsx';
import { batches } from '../../data/mock.js';

export default function Announcements() {
  const [items, setItems] = useState([
    { id: 1, title: 'Live doubt session on Saturday', body: 'Join at 11 AM for SQL Joins Q&A.', to: 'DA-Morning-Dec26', at: '2026-12-09' },
  ]);
  const [form, setForm] = useState({ title: '', body: '', to: batches[0].name });

  const post = (e) => {
    e.preventDefault();
    // TODO: POST /api/announcements → creates notifications for each student in batch
    setItems([{ id: Date.now(), ...form, at: new Date().toISOString().slice(0, 10) }, ...items]);
    setForm({ ...form, title: '', body: '' });
  };

  return (
    <>
      <PageHead title="Announcements" subtitle="Send updates and feedback to your batches" />
      <div className="grid g-2">
        <form className="card list" onSubmit={post}>
          <h3>New announcement</h3>
          <label className="field">Batch<select className="input" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })}>{batches.map((b) => <option key={b.id}>{b.name}</option>)}</select></label>
          <label className="field">Title<input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          <label className="field">Message<textarea className="input" rows={4} required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></label>
          <button className="btn primary">Post announcement</button>
        </form>
        <div className="card">
          <div className="card-head"><h3>Posted</h3></div>
          <div className="list">
            {items.map((a) => (
              <div key={a.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                <Megaphone size={18} color="var(--primary)" />
                <div><b className="small">{a.title}</b><p className="small" style={{ margin: '4px 0' }}>{a.body}</p><span className="muted small">{a.to} · {a.at}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
