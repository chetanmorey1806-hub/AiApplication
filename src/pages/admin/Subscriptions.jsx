import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { DataTable, FormModal, Person, Switch, money } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const payClass = { Completed: 'green', Pending: 'yellow', Failed: 'red', Refunded: 'purple' };
const fields = [
  { key: 'name', label: 'Plan name', required: true },
  { key: 'price', label: 'Price (₹ / month)', type: 'number', min: 0, required: true },
  { key: 'yearlyDiscount', label: 'Yearly discount (%)', type: 'number', min: 0, max: 100 },
  { key: 'popular', label: 'Mark as popular', type: 'checkbox' },
  { key: 'features', label: 'Features (one per line)', type: 'textarea', required: true },
];
const columns = [
  { key: 'ref', label: 'Payment ID', sortable: true, render: (p) => <code className="small">{p.ref}</code> },
  { key: 'userName', label: 'User', sortable: true, render: (p) => <Person name={p.userName} /> },
  { key: 'item', label: 'Plan', sortable: true },
  { key: 'amount', label: 'Amount', sortable: true, render: (p) => money(p.amount) },
  { key: 'date', label: 'Date', sortable: true },
  { key: 'status', label: 'Status', sortable: true, render: (p) => <span className={`badge ${payClass[p.status] ?? ''}`}>{p.status}</span> },
];

export default function Subscriptions() {
  const { plans, payments, user, add, update, remove } = useAdmin();
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');
  const sorted = [...plans].sort((a, b) => a.price - b.price);
  const recent = payments.filter((p) => p.kind === 'Subscription').sort((a, b) => b.date.localeCompare(a.date))
    .map((p) => ({ ...p, userName: user(p.userId)?.name ?? '—' }));

  const save = (v) => {
    const name = v.name.trim();
    const features = v.features.split('\n').map((f) => f.trim()).filter(Boolean);
    if (!name || !features.length) { alert('Enter a plan name and at least one feature.'); return; }
    if (plans.some((p) => p.name.toLowerCase() === name.toLowerCase() && p.id !== form.id)) { alert('A plan with this name already exists.'); return; }
    const data = { ...v, name, features };
    if (form.id) { update('plans', form.id, data); setToast('Plan updated'); }
    else { add('plans', { ...data, users: 0, interval: 'month', active: true }); setToast('Plan created'); }
    setForm(null);
  };
  const del = (p) => {
    if (p.users) { alert(`${p.users} users are on ${p.name}. Deactivate the plan instead.`); return; }
    if (confirm(`Delete plan ${p.name}?`)) { remove('plans', p.id); setToast('Plan deleted'); }
  };

  return (
    <>
      <PageHead title="Subscription Plans" subtitle="Plans, pricing and payments">
        <button className="btn primary" onClick={() => setForm({ price: 0, yearlyDiscount: 0 })}><Plus size={16} /> Add plan</button>
      </PageHead>
      <div className="grid g-3">
        {sorted.map((p) => (
          <div key={p.id} className="card stack" style={p.popular ? { borderColor: 'var(--primary)' } : undefined}>
            <div className="row between"><h3>{p.name}</h3><span className="badge blue">{p.users} users</span></div>
            <div><span style={{ fontSize: 30, fontWeight: 700 }}>{money(p.price)}</span> <span className="muted">/month</span>
              {p.yearlyDiscount > 0 && <div className="muted small">{p.yearlyDiscount}% off yearly</div>}</div>
            <div className="list" style={{ flex: 1 }}>{p.features.map((f) => <div key={f} className="row small"><Check size={14} color="var(--success)" /> {f}</div>)}</div>
            <div className="row between">
              <label className="row small"><Switch checked={p.active} onChange={(active) => update('plans', p.id, { active })} label={`${p.name} active`} /> {p.active ? 'Active' : 'Inactive'}</label>
              <div className="row">
                <button className="btn sm" aria-label={`Edit ${p.name}`} onClick={() => setForm({ ...p, features: p.features.join('\n') })}><Pencil size={14} /></button>
                <button className="btn sm danger" aria-label={`Delete ${p.name}`} onClick={() => del(p)}><Trash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt">
        <div className="card-head"><h3>Subscription payments</h3><Link to="/admin/payments" className="muted small">All payments →</Link></div>
        <DataTable columns={columns} rows={recent} pageSize={5} empty="No subscription payments yet." />
      </div>
      {form && <FormModal title={form.id ? 'Edit plan' : 'Add plan'} fields={fields} initial={form} onSubmit={save} onClose={() => setForm(null)} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
