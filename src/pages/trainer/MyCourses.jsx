import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Layers, Pencil, PlayCircle, Star, Trash2, Users } from 'lucide-react';
import { PageHead, LevelBadge, StatusBadge, Progress, Toast } from '../../components/common/ui.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';

export default function MyCourses() {
  const navigate = useNavigate();
  const { courses, update, remove } = useTrainer();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [toast, setToast] = useState('');

  const list = useMemo(() => courses.filter((c) =>
    (status === 'All' || c.status === status) && c.title.toLowerCase().includes(q.toLowerCase())
  ), [courses, q, status]);

  const togglePublish = (c) => {
    const next = c.status === 'Published' ? 'Draft' : 'Published';
    update('courses', c.id, { status: next });
    setToast(`${c.title} ${next === 'Published' ? 'published' : 'moved to drafts'}`);
  };
  const del = (c) => {
    if (!confirm(`Delete “${c.title}”? This removes its modules and lessons.`)) return;
    remove('courses', c.id);
    setToast('Course deleted');
  };

  return (
    <>
      <PageHead title="My Courses" subtitle={`${courses.length} courses · ${courses.filter((c) => c.status === 'Published').length} published`}>
        <input className="input" style={{ width: 220 }} placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="tabs">{['All', 'Published', 'Draft'].map((s) => <button key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>{s}</button>)}</div>
        <button className="btn primary" onClick={() => navigate('/trainer/create-course')}>+ Create course</button>
      </PageHead>

      <div className="grid g-3">
        {list.map((c) => {
          const lessons = c.modules.reduce((s, m) => s + m.lessons.length, 0);
          return (
            <div key={c.id} className="card stack" style={{ gap: 12 }}>
              <div className="row" style={{ alignItems: 'flex-start' }}>
                <span className="icon-tile" style={{ background: c.gradient }}>{c.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontSize: 16 }}>{c.title}</h3>
                  <div className="muted small">{c.category} · {c.duration}</div>
                </div>
                <StatusBadge status={c.status} />
              </div>
              <div className="row muted small wrap" style={{ gap: 14 }}>
                <LevelBadge level={c.level} />
                <span className="row" style={{ gap: 4 }}><Users size={14} /> {c.students}</span>
                <span className="row" style={{ gap: 4 }}><Star size={14} color="var(--warning)" /> {c.rating}</span>
                <span>{c.modules.length} modules · {lessons} lessons</span>
              </div>
              <div>
                <div className="row between small muted" style={{ marginBottom: 6 }}><span>Avg. completion</span><span>{c.completion}%</span></div>
                <Progress value={c.completion} />
              </div>
              <div className="row wrap">
                <button className="btn sm" onClick={() => navigate(`/trainer/courses/${c.id}/edit`)}><Pencil size={14} /> Edit</button>
                <button className="btn sm" onClick={() => navigate('/trainer/modules', { state: { courseId: c.id } })}><Layers size={14} /> Modules</button>
                <button className="btn sm" onClick={() => navigate('/trainer/lessons', { state: { courseId: c.id } })}><PlayCircle size={14} /> Lessons</button>
                <button className="btn sm" onClick={() => togglePublish(c)}>{c.status === 'Published' ? <><EyeOff size={14} /> Unpublish</> : <><Eye size={14} /> Publish</>}</button>
                <button className="btn sm danger" title="Delete" onClick={() => del(c)}><Trash2 size={14} /></button>
              </div>
            </div>
          );
        })}
      </div>
      {!list.length && <div className="card empty">No courses match. <button className="link-btn" onClick={() => navigate('/trainer/create-course')}>Create one</button></div>}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
