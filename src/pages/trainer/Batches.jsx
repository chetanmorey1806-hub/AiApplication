import { useState } from 'react';
import { CalendarDays, Clock, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { PageHead, Modal, StatusBadge, Segments, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { sessions } from '../../data/trainerMock.js';
import { initials } from '../../utils/format.js';

const blank = { name: '', courseId: '', schedule: '', start: '', end: '', status: 'Upcoming' };

export default function Batches() {
  const { batches, courses, students, course, add, update, remove } = useTrainer();
  const [tab, setTab] = useState('All');
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');

  const shown = batches.filter((b) => tab === 'All' || b.status === tab);
  const roster = (id) => students.filter((s) => s.batchId === id);

  const save = (e) => {
    e.preventDefault();
    const data = { ...form, courseId: Number(form.courseId) };
    if (form.id) { update('batches', form.id, data); setToast('Batch updated'); }
    else { add('batches', { ...data, students: 0, progress: 0 }); setToast('Batch created'); }
    setForm(null);
  };
  const del = (b) => {
    if (roster(b.id).length) { alert('Move the students in this batch to another batch first.'); return; }
    if (confirm(`Delete batch ${b.name}?`)) { remove('batches', b.id); setToast('Batch deleted'); }
  };

  return (
    <>
      <PageHead title="Batches" subtitle="Schedule cohorts and follow their progress">
        <div className="tabs">{['All', 'Active', 'Upcoming', 'Completed'].map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
        <button className="btn primary" onClick={() => setForm({ ...blank, courseId: courses[0]?.id })}><Plus size={16} /> New batch</button>
      </PageHead>

      <div className="grid g-2">
        {shown.map((b, i) => {
          const c = course(b.courseId);
          const r = roster(b.id);
          const next = sessions.find((s) => s.batchId === b.id && s.date >= '2026-12-11');
          return (
            <div key={b.id} className={`card stack${i === 0 && tab === 'All' ? ' dark' : ''}`} style={{ gap: 14 }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div className="row">
                  {c && <span className="icon-tile" style={{ background: c.gradient }}>{c.icon}</span>}
                  <div><h3 style={{ fontSize: 16 }}>{b.name}</h3><div className="muted small">{c?.title ?? 'No course'}</div></div>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <div className="row wrap muted small" style={{ gap: 16 }}>
                <span className="row" style={{ gap: 6 }}><Clock size={14} /> {b.schedule || '—'}</span>
                <span className="row" style={{ gap: 6 }}><CalendarDays size={14} /> {b.start || '—'} → {b.end || '—'}</span>
                <span className="row" style={{ gap: 6 }}><Users size={14} /> {Math.max(b.students, r.length)} students</span>
              </div>
              <div>
                <div className="row between small" style={{ marginBottom: 8 }}><span className="muted">Course progress</span><b>{b.progress}%</b></div>
                <Segments value={b.progress} total={12} />
              </div>
              <div className="row between">
                <div className="avatars">
                  {r.slice(0, 5).map((s) => <div key={s.id} className="avatar" title={s.name}>{initials(s.name)}</div>)}
                  {r.length > 5 && <span className="more">+{r.length - 5}</span>}
                </div>
                <span className="muted small">{next ? `Next: ${next.title} · ${next.date.slice(5)} ${next.time}` : 'No upcoming session'}</span>
              </div>
              <div className="row">
                <button className="btn sm" onClick={() => setForm({ ...b })}><Pencil size={14} /> Edit</button>
                {b.status !== 'Completed' && <button className="btn sm" onClick={() => { update('batches', b.id, { status: 'Completed', progress: 100 }); setToast('Batch marked completed'); }}>Mark completed</button>}
                <button className="btn sm danger" onClick={() => del(b)}><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
      </div>
      {!shown.length && <div className="card empty">No batches in this view.</div>}

      {form && (
        <Modal title={form.id ? 'Edit batch' : 'New batch'} onClose={() => setForm(null)}>
          <form className="list" onSubmit={save}>
            <label className="field">Batch name<input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="DA-Morning-Jan27" /></label>
            <label className="field">Course
              <select className="input" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </label>
            <label className="field">Schedule<input className="input" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} placeholder="Mon–Fri · 09:00" /></label>
            <div className="form-grid">
              <label className="field">Start date<input className="input" type="date" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></label>
              <label className="field">End date<input className="input" type="date" min={form.start} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></label>
            </div>
            <label className="field">Status
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Upcoming</option><option>Active</option><option>Completed</option></select>
            </label>
            <button className="btn primary">{form.id ? 'Save changes' : 'Create batch'}</button>
          </form>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
