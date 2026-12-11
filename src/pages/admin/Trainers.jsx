import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, Clock, Mail, Presentation, Star, X, BookOpen } from 'lucide-react';
import { Modal, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, Person, Search, money } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';
import { initials } from '../../utils/format.js';

export default function Trainers() {
  const { state } = useLocation();
  const { users, courses, batches, update } = useAdmin();
  const [tab, setTab] = useState(state?.focus ? 'Pending' : 'Active');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(state?.focus ?? null);
  const [reason, setReason] = useState('');
  const [toast, setToast] = useState('');

  const trainers = useMemo(() => users.filter((u) => u.role === 'trainer').map((t) => {
    const mine = courses.filter((c) => c.trainerId === t.id);
    return { ...t, courses: mine.length, students: mine.reduce((s, c) => s + c.students, 0), revenue: mine.reduce((s, c) => s + c.revenue, 0), batches: batches.filter((b) => b.trainerId === t.id).length };
  }), [users, courses, batches]);

  const pending = trainers.filter((t) => t.status === 'Pending');
  const rows = trainers.filter((t) => (tab === 'All' || t.status === tab) && (t.name + t.email + (t.expertise || []).join(' ')).toLowerCase().includes(q.toLowerCase()));

  const decide = (t, status) => {
    // TODO: POST /api/admin/trainers/:id/approve|reject – backend emails the trainer
    update('users', t.id, { status, rejectReason: status === 'Rejected' ? reason : undefined });
    setToast(status === 'Active' ? `${t.name} approved` : status === 'Rejected' ? `${t.name} rejected` : 'Status updated');
    setOpen(null); setReason('');
  };

  const columns = [
    { key: 'name', label: 'Trainer', sortable: true, render: (t) => <Person name={t.name} sub={t.email} /> },
    { key: 'expertise', label: 'Expertise', render: (t) => <div className="row wrap" style={{ gap: 4 }}>{(t.expertise || []).slice(0, 3).map((x) => <span key={x} className="badge blue">{x}</span>)}</div> },
    { key: 'courses', label: 'Courses', sortable: true },
    { key: 'students', label: 'Students', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true, render: (t) => <span className="row small" style={{ gap: 4 }}><Star size={13} color="var(--warning)" /> {t.rating}</span> },
    { key: 'revenue', label: 'Revenue', sortable: true, render: (t) => <span className="small">{money(t.revenue)}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (t) => <StatusBadge status={t.status} /> },
  ];

  const sel = open && trainers.find((t) => t.id === open);

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={Presentation} label="Trainers" value={trainers.length} foot={[['Active', trainers.filter((t) => t.status === 'Active').length], ['Suspended', trainers.filter((t) => t.status === 'Suspended').length]]} />
        <AStat icon={Clock} label="Pending approval" value={pending.length} />
        <AStat icon={BookOpen} label="Courses taught" value={trainers.reduce((s, t) => s + t.courses, 0)} />
        <AStat icon={Star} label="Avg. rating" value={(trainers.filter((t) => t.rating !== '—').reduce((s, t, _, a) => s + Number(t.rating) / a.length, 0)).toFixed(1)} />
      </div>

      {pending.length > 0 && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-head"><h3 style={{ fontWeight: 500 }}>Approval requests</h3><span className="badge yellow">{pending.length} waiting</span></div>
          <div className="grid g-3">
            {pending.map((t) => (
              <div key={t.id} className="list-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
                <div className="row"><div className="avatar">{initials(t.name)}</div><div><b className="small">{t.name}</b><div className="muted" style={{ fontSize: 12 }}>Applied {t.joined} · {t.experience} yrs exp.</div></div></div>
                <div className="row wrap" style={{ gap: 4 }}>{t.expertise?.map((x) => <span key={x} className="badge blue">{x}</span>)}</div>
                <div className="row">
                  <button className="btn sm" style={{ flex: 1 }} onClick={() => setOpen(t.id)}>Review</button>
                  <button className="btn sm success" title="Approve" onClick={() => decide(t, 'Active')}><Check size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="tabs">{['Active', 'Pending', 'Suspended', 'Rejected', 'All'].map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
        <Search value={q} onChange={setQ} placeholder="Search trainers or skills…" />
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(t) => setOpen(t.id)} />

      {sel && (
        <Modal title={sel.status === 'Pending' ? 'Review application' : sel.name} onClose={() => { setOpen(null); setReason(''); }}>
          <div className="stack">
            <div className="row between"><Person name={sel.name} sub={`${sel.email} · ${sel.phone}`} /><StatusBadge status={sel.status} /></div>
            <div className="grid g-3">
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Experience</span><b>{sel.experience} yrs</b></div>
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Courses</span><b>{sel.courses}</b></div>
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Batches</span><b>{sel.batches}</b></div>
            </div>
            <div><div className="muted small" style={{ marginBottom: 6 }}>Expertise</div><div className="row wrap" style={{ gap: 4 }}>{sel.expertise?.map((x) => <span key={x} className="badge blue">{x}</span>)}</div></div>
            <p className="small">{sel.bio}</p>
            {sel.status === 'Pending' ? (
              <>
                <label className="field">Reason (required to reject)<textarea className="input" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Please add a sample lesson video." /></label>
                <div className="row">
                  <button className="btn danger" disabled={!reason.trim()} onClick={() => decide(sel, 'Rejected')}><X size={16} /> Reject</button>
                  <button className="btn primary" style={{ flex: 1 }} onClick={() => decide(sel, 'Active')}><Check size={16} /> Approve trainer</button>
                </div>
              </>
            ) : (
              <div className="row">
                <a className="btn" href={`mailto:${sel.email}`}><Mail size={16} /> Email</a>
                {sel.status === 'Active' && <button className="btn danger" onClick={() => decide(sel, 'Suspended')}>Suspend</button>}
                {(sel.status === 'Suspended' || sel.status === 'Rejected') && <button className="btn success" onClick={() => decide(sel, 'Active')}>Reactivate</button>}
              </div>
            )}
            {sel.rejectReason && <p className="muted small">Rejection reason: {sel.rejectReason}</p>}
          </div>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
