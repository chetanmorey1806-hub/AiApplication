import { useState } from 'react';
import { Check, X, Briefcase, Inbox } from 'lucide-react';
import { PageHead, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';
import { initials } from '../../utils/format.js';

export default function TrainerApproval() {
  const { users, update } = useAdmin();
  const [tab, setTab] = useState('Pending');
  const [toast, setToast] = useState('');
  const trainers = users.filter((u) => u.role === 'trainer');
  const list = trainers.filter((t) => tab === 'All' || t.status === tab);
  const count = (s) => trainers.filter((t) => t.status === s).length;

  const decide = (t, status) => {
    if (status === 'Rejected' && !confirm(`Reject ${t.name}'s application?`)) return;
    update('users', t.id, { status }); // stored locally (demo mode)
    setToast(status === 'Active' ? `${t.name} approved` : `${t.name} rejected`);
  };

  return (
    <>
      <PageHead title="Trainer Approval" subtitle="Review trainer applications – approved trainers can create courses">
        <div className="tabs">
          {['Pending', 'Active', 'Rejected', 'All'].map((s) => (
            <button key={s} className={tab === s ? 'active' : ''} onClick={() => setTab(s)}>{s === 'Active' ? 'Approved' : s}{s !== 'All' && ` (${count(s)})`}</button>
          ))}
        </div>
      </PageHead>
      <div className="grid g-2">
        {list.map((t) => (
          <div key={t.id} className="card">
            <div className="row between wrap" style={{ gap: 10 }}>
              <div className="row"><div className="avatar">{initials(t.name)}</div><div><b>{t.name}</b><div className="muted small">{t.email}</div></div></div>
              <StatusBadge status={t.status === 'Active' ? 'Approved' : t.status} />
            </div>
            <div className="muted small mt row wrap" style={{ gap: 6 }}>
              <Briefcase size={14} /> {t.experience} yrs experience · Applied {t.joined} · {t.city}
            </div>
            <div className="chips mt">{(t.expertise || []).map((e) => <span key={e} className="badge purple">{e}</span>)}</div>
            {t.status === 'Pending' && (
              <div className="row mt">
                <button className="btn sm success" onClick={() => decide(t, 'Active')}><Check size={14} /> Approve</button>
                <button className="btn sm danger" onClick={() => decide(t, 'Rejected')}><X size={14} /> Reject</button>
              </div>
            )}
            {t.status === 'Rejected' && <button className="btn sm mt" onClick={() => { update('users', t.id, { status: 'Pending' }); setToast('Moved back to pending'); }}>Reconsider</button>}
          </div>
        ))}
      </div>
      {!list.length && <div className="card empty"><Inbox size={20} /> No {tab === 'All' ? '' : tab.toLowerCase()} applications.</div>}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
