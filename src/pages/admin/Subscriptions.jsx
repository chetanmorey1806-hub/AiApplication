import { useState } from 'react';
import { Check } from 'lucide-react';
import { PageHead, StatusBadge } from '../../components/common/ui.jsx';
import { plans as seed } from '../../data/mock.js';

const payments = [
  { id: 'PAY-90812', user: 'Aarav Patil', plan: 'Pro', amount: 499, date: '2026-12-01', status: 'Completed' },
  { id: 'PAY-90813', user: 'Riya Kale', plan: 'Premium', amount: 1499, date: '2026-12-03', status: 'Completed' },
  { id: 'PAY-90814', user: 'Vedant Gaikwad', plan: 'Pro', amount: 499, date: '2026-12-07', status: 'Pending' },
];

export default function Subscriptions() {
  const [plans, setPlans] = useState(seed);
  return (
    <>
      <PageHead title="Subscription Plans" subtitle="Plans, pricing and payments" />
      <div className="grid g-3">
        {plans.map((p) => (
          <div key={p.id} className="card" style={p.name === 'Pro' ? { borderColor: 'var(--primary)' } : undefined}>
            <div className="row between"><h3>{p.name}</h3><span className="badge blue">{p.users} users</span></div>
            <div className="row" style={{ margin: '14px 0', alignItems: 'baseline', gap: 4 }}>
              <span style={{ fontSize: 32, fontWeight: 700 }}>₹</span>
              <input className="input" style={{ width: 110, fontSize: 24, fontWeight: 700 }} type="number" value={p.price}
                onChange={(e) => setPlans(plans.map((x) => (x.id === p.id ? { ...x, price: Number(e.target.value) } : x)))} />
              <span className="muted">/month</span>
            </div>
            <div className="list">{p.features.map((f) => <div key={f} className="row small"><Check size={14} color="var(--success)" /> {f}</div>)}</div>
          </div>
        ))}
      </div>
      <div className="card mt table-wrap">
        <div className="card-head"><h3>Recent payments</h3></div>
        <table className="table">
          <thead><tr><th>Payment ID</th><th>User</th><th>Plan</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>{payments.map((p) => <tr key={p.id}><td className="muted">{p.id}</td><td>{p.user}</td><td>{p.plan}</td><td>₹{p.amount}</td><td>{p.date}</td><td><StatusBadge status={p.status} /></td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
