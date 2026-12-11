import { useState } from 'react';
import { GitBranch, Download, Send } from 'lucide-react';
import { PageHead, LevelBadge, StatusBadge, Modal, Toast } from '../../components/ui.jsx';
import { projects as seed } from '../../data/mock.js';

export default function Projects() {
  const [projects, setProjects] = useState(seed);
  const [level, setLevel] = useState('All');
  const [open, setOpen] = useState(null);
  const [github, setGithub] = useState('');
  const [notes, setNotes] = useState('');
  const [toast, setToast] = useState('');

  const list = projects.filter((p) => level === 'All' || p.level === level);
  const portfolio = projects.filter((p) => p.status === 'Completed');

  const submit = (e) => {
    e.preventDefault();
    // TODO: POST /api/projects/:id/submissions
    setProjects((ps) => ps.map((p) => (p.id === open.id ? { ...p, status: 'Submitted', github } : p)));
    setOpen(null); setGithub(''); setNotes('');
    setToast('Project submitted for trainer review');
  };

  return (
    <>
      <PageHead title="Practical Project Library" subtitle="Build industry-ready projects and grow your portfolio">
        <div className="tabs">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((l) => <button key={l} className={level === l ? 'active' : ''} onClick={() => setLevel(l)}>{l}</button>)}
        </div>
      </PageHead>

      <div className="grid g-3">
        {list.map((p) => (
          <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="row between"><LevelBadge level={p.level} /><StatusBadge status={p.status} /></div>
            <h3 style={{ fontSize: 17 }}>{p.title}</h3>
            <p className="muted small" style={{ flex: 1 }}>{p.desc}</p>
            <div className="chips">{p.tools.map((t) => <span key={t} className="badge purple">{t}</span>)}</div>
            <div className="muted small">Dataset: {p.dataset}{p.score ? ` · Score: ${p.score}/100` : ''}</div>
            <div className="row">
              <button className="btn sm"><Download size={14} /> Resources</button>
              <button className="btn sm primary" disabled={p.status === 'Completed' || p.status === 'Submitted'} onClick={() => setOpen(p)}><Send size={14} /> Submit</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card mt">
        <div className="card-head"><h3>My Portfolio</h3><span className="muted small">{portfolio.length} completed</span></div>
        <div className="list">
          {portfolio.map((p) => (
            <div key={p.id} className="list-item"><b className="small" style={{ flex: 1 }}>{p.title}</b><span className="badge green">{p.score}/100</span>
              <span className="muted small">Trainer feedback: "Great use of slicers and clean layout."</span></div>
          ))}
        </div>
      </div>

      {open && (
        <Modal title={`Submit: ${open.title}`} onClose={() => setOpen(null)}>
          <form className="list" onSubmit={submit}>
            <label className="field">GitHub repository link
              <div className="row"><GitBranch size={18} /><input className="input" required type="url" placeholder="https://github.com/you/project" value={github} onChange={(e) => setGithub(e.target.value)} /></div>
            </label>
            <label className="field">Upload files (report, notebook, .pbix)<input className="input" type="file" multiple /></label>
            <label className="field">Notes for trainer<textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
            <button className="btn primary">Submit project</button>
          </form>
        </Modal>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
