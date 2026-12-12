import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react';
import { PageHead, Modal, StatusBadge, Progress, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';
import { useTrainerSubmissions } from '../../modules/submissions/useClasswork.js';
import { todayIso } from '../../modules/assignments/assignments.jsx';

const blank = { title: '', desc: '', courseId: '', batchId: '', due: '', marks: 20, status: 'Published' };

export default function Assignments() {
  const navigate = useNavigate();
  const { submissions } = useTrainerSubmissions();
  const TODAY = todayIso();
  const { assignments, courses, batches, course, batch, add, update, remove } = useTrainer();
  const [tab, setTab] = useState('All');
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');

  const isOverdue = (a) => a.status === 'Published' && a.due < TODAY;
  const shown = assignments.filter((a) =>
    tab === 'All' || (tab === 'Overdue' ? isOverdue(a) : tab === 'Open' ? a.status === 'Published' && !isOverdue(a) : a.status === tab));

  const save = (e) => {
    e.preventDefault();
    const data = { ...form, courseId: Number(form.courseId), batchId: Number(form.batchId), marks: Number(form.marks) };
    if (form.id) { update('assignments', form.id, data); setToast('Assignment updated'); }
    else { add('assignments', data); setToast(data.status === 'Published' ? 'Assignment published to batch' : 'Draft saved'); }
    setForm(null);
  };
  const del = (a) => {
    if (confirm(`Delete “${a.title}”? Its submissions stay in the Submissions list.`)) { remove('assignments', a.id); setToast('Assignment deleted'); }
  };

  return (
    <>
      <PageHead title="Assignments" subtitle="Create and schedule assignments for your batches">
        <div className="tabs">{['All', 'Open', 'Overdue', 'Draft'].map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>
        <button className="btn primary" onClick={() => setForm({ ...blank, courseId: courses[0]?.id, batchId: batches[0]?.id })}><Plus size={16} /> New assignment</button>
      </PageHead>

      <div className="card table-wrap">
        <table className="table">
          <thead><tr><th>Assignment</th><th>Course</th><th>Batch</th><th>Due</th><th>Marks</th><th style={{ width: 170 }}>Submitted</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {shown.map((a) => {
              const b = batch(a.batchId);
              const subs = submissions.filter((s) => s.assignmentId === a.id);
              const size = b?.students || 1;
              return (
                <tr key={a.id}>
                  <td><b className="small">{a.title}</b><div className="muted" style={{ fontSize: 12, maxWidth: 260 }}>{a.desc}</div></td>
                  <td className="small">{course(a.courseId)?.title ?? '—'}</td>
                  <td className="muted small">{b?.name ?? '—'}</td>
                  <td className="small"><span className="row" style={{ gap: 4, color: isOverdue(a) ? 'var(--danger)' : undefined }}><CalendarClock size={14} /> {a.due}</span></td>
                  <td className="small">{a.marks}</td>
                  <td>
                    <button className="link-btn" onClick={() => navigate('/trainer/submissions', { state: { assignmentId: a.id } })}>{subs.length} / {size}</button>
                    <Progress value={(subs.length / size) * 100} />
                  </td>
                  <td>{isOverdue(a) ? <span className="badge red">Closed</span> : <StatusBadge status={a.status} />}</td>
                  <td>
                    <div className="row">
                      <button className="btn sm" onClick={() => setForm({ ...a })}><Pencil size={14} /></button>
                      <button className="btn sm danger" onClick={() => del(a)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!shown.length && <div className="empty">No assignments in this view.</div>}
      </div>

      {form && (
        <Modal title={form.id ? 'Edit assignment' : 'New assignment'} onClose={() => setForm(null)}>
          <form className="list" onSubmit={save}>
            <label className="field">Title<input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
            <label className="field">Instructions<textarea className="input" rows={3} value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></label>
            <div className="form-grid">
              <label className="field">Course
                <select className="input" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
              </label>
              <label className="field">Batch
                <select className="input" value={form.batchId} onChange={(e) => setForm({ ...form, batchId: e.target.value })}>{batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
              </label>
              <label className="field">Due date<input className="input" type="date" required value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} /></label>
              <label className="field">Max marks<input className="input" type="number" min="1" required value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} /></label>
            </div>
            <label className="field">Attachment (dataset / brief)<input className="input" type="file" /></label>
            <label className="field">Status
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Published</option><option>Draft</option></select>
            </label>
            <button className="btn primary">{form.id ? 'Save changes' : 'Create assignment'}</button>
          </form>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
