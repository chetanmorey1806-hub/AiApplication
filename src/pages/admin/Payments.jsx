import { useMemo, useState } from 'react';
import { IndianRupee, CheckCircle2, Clock, RotateCcw, Download } from 'lucide-react';
import { Modal, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, Filter, Person, Search, exportCsv, money, moneyShort } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const statusClass = { Completed: 'green', Pending: 'yellow', Failed: 'red', Refunded: 'purple' };

export default function Payments() {
  const { payments, user, update } = useAdmin();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [kind, setKind] = useState('all');
  const [method, setMethod] = useState('all');
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState('');

  const rows = useMemo(() => payments
    .map((p) => ({ ...p, userName: user(p.userId)?.name ?? '—', userEmail: user(p.userId)?.email ?? '' }))
    .filter((p) => (status === 'all' || p.status === status) && (kind === 'all' || p.kind === kind) && (method === 'all' || p.method === method) &&
      (p.ref + p.userName + p.userEmail + p.item).toLowerCase().includes(q.toLowerCase())), [payments, user, status, kind, method, q]);

  const sum = (list) => list.reduce((t, p) => t + p.amount, 0);
  const done = payments.filter((p) => p.status === 'Completed');
  const thisMonth = done.filter((p) => p.date.startsWith('2026-12'));

  const columns = [
    { key: 'ref', label: 'Reference', sortable: true, render: (p) => <code className="small">{p.ref}</code> },
    { key: 'userName', label: 'Customer', sortable: true, render: (p) => <Person name={p.userName} sub={p.userEmail} /> },
    { key: 'item', label: 'Item', sortable: true, render: (p) => <div><span>{p.item}</span><div className="small muted">{p.kind}</div></div> },
    { key: 'amount', label: 'Amount', sortable: true, render: (p) => <b>{money(p.amount)}</b> },
    { key: 'method', label: 'Method', sortable: true, render: (p) => <span className="small">{p.method}</span> },
    { key: 'date', label: 'Date', sortable: true, render: (p) => <span className="small muted">{p.date}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (p) => <span className={`badge ${statusClass[p.status] ?? ''}`}>{p.status}</span> },
  ];

  const sel = open && rows.find((p) => p.id === open);

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={IndianRupee} label="Revenue (completed)" value={moneyShort(sum(done))} foot={[['December', moneyShort(sum(thisMonth))], ['Payments', done.length]]} />
        <AStat icon={CheckCircle2} label="Success rate" value={`${Math.round((done.length / (payments.length || 1)) * 100)}%`} foot={[['Failed', payments.filter((p) => p.status === 'Failed').length]]} />
        <AStat icon={Clock} label="Pending" value={money(sum(payments.filter((p) => p.status === 'Pending')))} />
        <AStat icon={RotateCcw} label="Refunded" value={money(sum(payments.filter((p) => p.status === 'Refunded')))} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search ref, customer, item…" />
        <Filter value={status} onChange={setStatus} options={['Completed', 'Pending', 'Failed', 'Refunded']} all="All statuses" />
        <Filter value={kind} onChange={setKind} options={['Subscription', 'Course']} all="All types" />
        <Filter value={method} onChange={setMethod} options={['UPI', 'Card', 'Net Banking']} all="All methods" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => exportCsv('payments.csv', ['Reference', 'Customer', 'Email', 'Type', 'Item', 'Amount', 'Method', 'Date', 'Status'],
          rows.map((p) => [p.ref, p.userName, p.userEmail, p.kind, p.item, p.amount, p.method, p.date, p.status]))}><Download size={16} /> Export</button>
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(p) => setOpen(p.id)} />

      {sel && (
        <Modal title={sel.ref} onClose={() => setOpen(null)}>
          <div className="stack">
            <div className="row between"><Person name={sel.userName} sub={sel.userEmail} /><span className={`badge ${statusClass[sel.status] ?? ''}`}>{sel.status}</span></div>
            <div className="grid g-3">
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Amount</span><b>{money(sel.amount)}</b></div>
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Method</span><b>{sel.method}</b></div>
              <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}><span className="muted small">Date</span><b>{sel.date}</b></div>
            </div>
            <div className="list-item small"><span style={{ flex: 1 }}>{sel.item}</span><StatusBadge status={sel.kind} /></div>
            <div className="row">
              {sel.status === 'Pending' && <button className="btn success" onClick={() => { update('payments', sel.id, { status: 'Completed' }); setToast('Marked as paid'); }}>Mark as paid</button>}
              {sel.status === 'Completed' && <button className="btn danger" onClick={() => { if (confirm(`Refund ${money(sel.amount)} to ${sel.userName}?`)) { update('payments', sel.id, { status: 'Refunded' }); setToast('Refund recorded'); } }}>Refund</button>}
              {sel.status === 'Failed' && <span className="small muted">Payment failed at the gateway. Ask the student to retry.</span>}
            </div>
          </div>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
