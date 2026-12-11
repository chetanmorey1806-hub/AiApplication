import { useState } from 'react';
import { PageHead, Modal } from '../../components/common/ui.jsx';
import { batches as seed, users } from '../../data/mock.js';

export default function Batches() {
  const [list, setList] = useState(seed);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', dept: 'Data Analytics', trainer: 'Rahul Deshmukh', start: '' });
  const trainers = users.filter((u) => u.role === 'trainer' && u.status === 'Active');

  return (
    <>
      <PageHead title="Batch Management" subtitle="Create batches and assign trainers"><button className="btn primary" onClick={() => setOpen(true)}>+ New batch</button></PageHead>
      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Batch</th><th>Department</th><th>Trainer</th><th>Students</th><th>Start</th></tr></thead>
          <tbody>{list.map((b) => <tr key={b.id}><td><b>{b.name}</b></td><td>{b.dept}</td><td>{b.trainer}</td><td>{b.students}</td><td>{b.start}</td></tr>)}</tbody>
        </table>
      </div>
      {open && (
        <Modal title="New batch" onClose={() => setOpen(false)}>
          <form className="list" onSubmit={(e) => { e.preventDefault(); setList([...list, { id: Date.now(), ...form, students: 0 }]); setOpen(false); }}>
            <label className="field">Batch name<input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
            <label className="field">Department<select className="input" value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })}><option>Data Analytics</option><option>Artificial Intelligence</option></select></label>
            <label className="field">Trainer<select className="input" value={form.trainer} onChange={(e) => setForm({ ...form, trainer: e.target.value })}>{trainers.map((t) => <option key={t.id}>{t.name}</option>)}</select></label>
            <label className="field">Start date<input className="input" type="date" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></label>
            <button className="btn primary">Create batch</button>
          </form>
        </Modal>
      )}
    </>
  );
}
