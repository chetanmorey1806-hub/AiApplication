// Create, edit, approve and delete shared content. Used by the trainer and admin panels.
import { useState } from 'react';
import { Check, Eye, Pencil, Plus, Send, Trash2, X } from 'lucide-react';
import { Modal, PageHead, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { useConfirm } from '../../components/common/Learning.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { shared, useShared } from '../../services/sharedContent.js';
import { kinds } from './editors.jsx';

const cap = (s) => s[0].toUpperCase() + s.slice(1);

export default function ContentManager({ coll, title, subtitle, embedded = false }) {
  const { user } = useAuth();
  const admin = user.role === 'admin';
  const kind = kinds[coll];
  const all = useShared()[coll];
  const own = admin ? all.filter((x) => x.status !== 'Draft' || x.author === user.name) : all.filter((x) => x.author === user.name);
  const [status, setStatus] = useState('all'); const [q, setQ] = useState('');
  const [form, setForm] = useState(null); const [error, setError] = useState('');
  const [view, setView] = useState(null); const [reject, setReject] = useState(null);
  const [toast, setToast] = useState(''); const [dialog, ask] = useConfirm();
  const list = own.filter((x) => (status === 'all' || x.status === status) && `${x.title} ${x.author}`.toLowerCase().includes(q.trim().toLowerCase()));

  const save = (next) => {
    const bad = next === 'Draft' ? (form.title.trim() ? '' : 'Enter a title.') : kind.check(form);
    if (bad) return setError(bad);
    const row = { ...form, title: form.title.trim(), author: form.author ?? user.name, status: next };
    ['minutes', 'points'].forEach((k) => { if (k in row) row[k] = Number(row[k]); });
    if (next === 'Pending') row.reason = '';
    shared.save(coll, row); setForm(null); setError('');
    return setToast({ Draft: 'Draft saved', Pending: 'Sent to the admin for approval', Approved: 'Published' }[next]);
  };
  const decide = (x, next, reason = '') => { shared.save(coll, { id: x.id, status: next, reason }); setView(null); setReject(null); setToast(next === 'Approved' ? 'Approved and visible to students' : 'Sent back to the author'); };
  const edit = (x) => { setError(''); setForm(x ? structuredClone(x) : kind.blank()); };
  const { Editor, Preview } = kind;
  const newBtn = Editor && <button className="btn primary" onClick={() => edit(null)}><Plus size={16} /> New {kind.one}</button>;

  return (
    <>
      {!embedded && <PageHead title={title} subtitle={subtitle}>{newBtn}</PageHead>}
      <div className="toolbar">
        <input className="input" style={{ width: 240 }} placeholder="Search…" aria-label="Search content" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sel-sm" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">All statuses</option>{['Draft', 'Pending', 'Approved', 'Rejected'].map((s) => <option key={s} value={s}>{s} ({own.filter((x) => x.status === s).length})</option>)}</select>
        {embedded && newBtn}
      </div>
      {!list.length && <div className="card"><EmptyState title={own.length ? 'Nothing matches' : `No ${kind.one} yet`} text={own.length ? 'Change the search or status.' : Editor ? 'Create the first one.' : 'Trainers have not sent any.'} /></div>}
      <div className="grid g-3">{list.map((x) => (
        <div key={x.id} className="card flex flex-col gap-3">
          <div className="row between" style={{ alignItems: 'flex-start' }}><div className="min-w-0"><h3 style={{ fontSize: 16 }}>{x.icon} {x.title}</h3><div className="muted small mt-1">{kind.info(x)}</div></div><StatusBadge status={x.status} /></div>
          <p className="small muted flex-1" style={{ lineHeight: 1.55 }}>{kind.text(x)}</p>
          {x.status === 'Rejected' && x.reason && <p className="list-item small block"><b>Reason:</b> {x.reason}</p>}
          <div className="muted" style={{ fontSize: 12 }}>{admin && `${x.author} · `}Updated {x.updated}</div>
          <div className="row wrap">
            <button className="btn sm" onClick={() => setView(x)}><Eye size={14} /> View</button>
            {Editor && <button className="btn sm" onClick={() => edit(x)}><Pencil size={14} /> Edit</button>}
            {admin && x.status !== 'Approved' && <button className="btn sm primary" onClick={() => decide(x, 'Approved')}><Check size={14} /> Approve</button>}
            {admin && x.status !== 'Rejected' && x.author !== user.name && <button className="btn sm" onClick={() => setReject({ x, reason: '' })}><X size={14} /> Reject</button>}
            <button className="btn sm danger" aria-label={`Delete ${x.title}`} onClick={() => ask({ title: `Delete this ${kind.one}?`, text: `“${x.title}” will be removed for students too.`, onConfirm: () => { shared.remove(coll, x.id); setToast(`${cap(kind.one)} deleted`); } })}><Trash2 size={14} /></button>
          </div>
        </div>))}</div>

      {form && (
        <Modal title={`${form.id ? 'Edit' : 'New'} ${kind.one}`} width={kind.width ?? 640} onClose={() => setForm(null)}>
          <form className="list" noValidate onSubmit={(e) => { e.preventDefault(); save(admin ? 'Approved' : 'Pending'); }}>
            <Editor value={form} set={(p) => { setForm((f) => ({ ...f, ...p })); setError(''); }} />
            {error && <span className="field-error" role="alert">{error}</span>}
            {!admin && form.status === 'Approved' && <p className="muted small">This is live. Students will not see it again until the admin approves your changes.</p>}
            <div className="row wrap"><button type="button" className="btn" onClick={() => save('Draft')}>Save draft</button><button className="btn primary"><Send size={15} /> {admin ? 'Publish' : 'Send for approval'}</button></div>
          </form>
        </Modal>)}
      {view && <Modal title={view.title} width={720} onClose={() => setView(null)}><div className="list"><div className="muted small">{kind.info(view)} · by {view.author}</div><Preview v={view} />{admin && view.status === 'Pending' && <div className="row"><button className="btn" onClick={() => { setReject({ x: view, reason: '' }); setView(null); }}>Reject</button><button className="btn primary" onClick={() => decide(view, 'Approved')}><Check size={15} /> Approve</button></div>}</div></Modal>}
      {reject && <Modal title={`Reject “${reject.x.title}”`} onClose={() => setReject(null)}><form className="list" onSubmit={(e) => { e.preventDefault(); decide(reject.x, 'Rejected', reject.reason.trim()); }}><label className="field">What should the author change?<textarea className="input" rows={4} required maxLength={600} value={reject.reason} onChange={(e) => setReject({ ...reject, reason: e.target.value })} /></label><button className="btn primary" disabled={reject.reason.trim().length < 5}>Send back</button></form></Modal>}
      {dialog}<Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
