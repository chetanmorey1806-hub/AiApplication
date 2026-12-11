import { useMemo, useState } from 'react';
import { Download, Pencil, Plus, ShieldCheck, Trash2, UserCog, Users as UsersIcon, Presentation, GraduationCap } from 'lucide-react';
import { StatusBadge, Toast } from '../../components/ui.jsx';
import { AStat, DataTable, FormModal, Filter, Person, Search, exportCsv } from '../../components/admin.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const ROLES = ['student', 'trainer', 'admin'];
const fields = [
  { key: 'name', label: 'Full name', required: true },
  { key: 'email', label: 'Email', type: 'email', required: true },
  { key: 'role', label: 'Role', type: 'select', options: ROLES.map((r) => ({ value: r, label: r[0].toUpperCase() + r.slice(1) })) },
  { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Pending', 'Suspended'] },
  { key: 'phone', label: 'Phone' },
  { key: 'city', label: 'City' },
];

export default function Users() {
  const { users, add, update, remove } = useAdmin();
  const [q, setQ] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');

  const rows = useMemo(() => users.filter((u) =>
    (role === 'all' || u.role === role) && (status === 'all' || u.status === status) &&
    (u.name + u.email + (u.city || '')).toLowerCase().includes(q.toLowerCase())), [users, q, role, status]);

  const count = (r) => users.filter((u) => u.role === r).length;
  const save = (v) => {
    if (users.some((u) => u.email.toLowerCase() === v.email.toLowerCase() && u.id !== form.id)) { alert('A user with this email already exists.'); return; }
    // TODO: POST/PUT /api/admin/users – backend hashes the password and emails an invite
    if (form.id) { update('users', form.id, v); setToast('User updated'); }
    else { add('users', { ...v, joined: new Date().toISOString().slice(0, 10), plan: v.role === 'student' ? 'Free' : undefined }); setToast('User created – invite email queued'); }
    setForm(null);
  };
  const del = (u) => {
    if (u.role === 'admin' && users.filter((x) => x.role === 'admin').length === 1) { alert('You cannot delete the last admin.'); return; }
    if (confirm(`Delete ${u.name}? This cannot be undone.`)) { remove('users', u.id); setToast('User deleted'); }
  };

  const columns = [
    { key: 'name', label: 'User', sortable: true, render: (u) => <Person name={u.name} sub={u.email} /> },
    { key: 'role', label: 'Role', sortable: true, render: (u) => <span className={`badge ${u.role === 'admin' ? 'purple' : u.role === 'trainer' ? 'blue' : ''}`} style={{ textTransform: 'capitalize' }}>{u.role}</span> },
    { key: 'city', label: 'City', sortable: true, render: (u) => <span className="muted small">{u.city || '—'}</span> },
    { key: 'joined', label: 'Joined', sortable: true, render: (u) => <span className="small">{u.joined}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (u) => <StatusBadge status={u.status} /> },
    {
      key: 'actions', label: '', width: 150, render: (u) => (
        <div className="row" onClick={(e) => e.stopPropagation()}>
          <button className="btn sm" title="Edit" onClick={() => setForm(u)}><Pencil size={14} /></button>
          <button className={`btn sm ${u.status === 'Suspended' ? 'success' : ''}`} title={u.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
            onClick={() => { update('users', u.id, { status: u.status === 'Suspended' ? 'Active' : 'Suspended' }); setToast('Status updated'); }}>
            <UserCog size={14} />
          </button>
          <button className="btn sm danger" title="Delete" onClick={() => del(u)}><Trash2 size={14} /></button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={UsersIcon} label="All users" value={users.length} foot={[['Active', users.filter((u) => u.status === 'Active').length], ['Suspended', users.filter((u) => u.status === 'Suspended').length]]} />
        <AStat icon={GraduationCap} label="Students" value={count('student')} />
        <AStat icon={Presentation} label="Trainers" value={count('trainer')} foot={[['Pending', users.filter((u) => u.role === 'trainer' && u.status === 'Pending').length]]} />
        <AStat icon={ShieldCheck} label="Admins" value={count('admin')} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search name, email, city…" />
        <Filter value={role} onChange={setRole} options={ROLES.map((r) => ({ value: r, label: r[0].toUpperCase() + r.slice(1) }))} all="All roles" />
        <Filter value={status} onChange={setStatus} options={['Active', 'Pending', 'Suspended']} all="All statuses" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => exportCsv('users.csv', ['Name', 'Email', 'Role', 'City', 'Joined', 'Status'], rows.map((u) => [u.name, u.email, u.role, u.city, u.joined, u.status]))}><Download size={16} /> Export</button>
        <button className="btn primary" onClick={() => setForm({ role: 'student', status: 'Active' })}><Plus size={16} /> Add user</button>
      </div>
      <DataTable columns={columns} rows={rows} />
      {form && <FormModal title={form.id ? 'Edit user' : 'Add user'} fields={fields} initial={form} onSubmit={save} onClose={() => setForm(null)} submitLabel={form.id ? 'Save changes' : 'Create user'} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
