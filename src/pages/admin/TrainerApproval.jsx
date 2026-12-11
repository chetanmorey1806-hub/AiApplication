import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { PageHead, StatusBadge } from '../../components/common/ui.jsx';
import { users } from '../../data/mock.js';
import { initials } from '../../utils/format.js';

const details = { 6: { exp: '5 years', skills: 'Power BI, SQL, Excel' }, 7: { exp: '3 years', skills: 'Python, ML, NLP' }, 3: { exp: '8 years', skills: 'SQL, Python, Tableau' }, 4: { exp: '6 years', skills: 'Deep Learning, GenAI' } };

export default function TrainerApproval() {
  const [list, setList] = useState(users.filter((u) => u.role === 'trainer'));
  const set = (id, status) => setList((l) => l.map((u) => (u.id === id ? { ...u, status } : u))); // TODO: PATCH /api/admin/trainers/:id

  return (
    <>
      <PageHead title="Trainer Approval" subtitle="Review trainer applications" />
      <div className="grid g-2">
        {list.map((t) => (
          <div key={t.id} className="card">
            <div className="row between">
              <div className="row"><div className="avatar">{initials(t.name)}</div><div><b>{t.name}</b><div className="muted small">{t.email}</div></div></div>
              <StatusBadge status={t.status} />
            </div>
            <div className="muted small mt">Experience: {details[t.id]?.exp} · Skills: {details[t.id]?.skills} · Applied {t.joined}</div>
            {t.status === 'Pending' && (
              <div className="row mt">
                <button className="btn sm success" onClick={() => set(t.id, 'Approved')}><Check size={14} /> Approve</button>
                <button className="btn sm danger" onClick={() => set(t.id, 'Rejected')}><X size={14} /> Reject</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
