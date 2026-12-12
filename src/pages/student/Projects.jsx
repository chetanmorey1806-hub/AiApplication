import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Hammer, Search } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { useProjects } from '../../modules/submissions/useSubmissions.js';
import { ProjectCard, SubmitProjectModal } from '../../modules/projects/projects.jsx';

export default function Projects() {
  const { projects, submit: submitProject } = useProjects();
  const [level, setLevel] = useState('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [toast, setToast] = useState('');

  const term = q.trim().toLowerCase();
  const list = projects.filter((p) => (level === 'All' || p.level === level)
    && (!term || `${p.title} ${p.tools.join(' ')} ${p.dept}`.toLowerCase().includes(term)));
  const portfolio = projects.filter((p) => p.status === 'Completed');

  const submit = (data) => {
    submitProject(open, data);
    setOpen(null);
    setToast('Project submitted for trainer review');
  };

  return (
    <>
      <PageHead title="Practical Project Library" subtitle="Build industry-ready projects and grow your portfolio">
        <Link className="btn" to="/student/project-builder"><Hammer size={16} /> Project builder</Link>
        <div className="tabs">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => <button key={l} className={level === l ? 'active' : ''} onClick={() => setLevel(l)}>{l}</button>)}
        </div>
      </PageHead>

      <div className="search mb-4" style={{ maxWidth: 420 }}>
        <input placeholder="Search projects or tools…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search projects" />
        <Search size={16} />
      </div>

      <div className="grid g-3">
        {list.map((p) => <ProjectCard key={p.id} project={p} onSubmit={setOpen} />)}
      </div>
      {!list.length && <div className="card empty">No projects match your filters.</div>}

      <div className="card mt">
        <div className="card-head"><h3>My Portfolio</h3><span className="muted small">{portfolio.length} completed</span></div>
        <div className="list">
          {portfolio.map((p) => (
            <div key={p.id} className="list-item wrap" style={{ gap: 10 }}>
              <b className="small" style={{ flex: 1, minWidth: 160 }}>{p.title}</b>
              <span className="badge green">{p.score}/100</span>
              {p.feedback && <span className="muted small" style={{ flexBasis: '100%' }}>Trainer feedback: “{p.feedback}”</span>}
            </div>
          ))}
          {!portfolio.length && <div className="empty muted small">Complete a project to start your portfolio.</div>}
        </div>
      </div>

      {open && <SubmitProjectModal project={open} onClose={() => setOpen(null)} onSubmit={submit} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
