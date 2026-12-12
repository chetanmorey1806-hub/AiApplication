// Student project library: seed data, resource downloads and the reusable card / submit form.
// Project state lives in StudentStore (LocalStorage); swap submitProject for a service call later.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, Download, Send, CheckCircle2 } from 'lucide-react';
import { LevelBadge, StatusBadge, Modal } from '../../components/common/ui.jsx';
import { projects as baseProjects } from '../../data/mock.js';
import { datasetById, downloadText } from '../data-analytics/datasets.js';
import { projectDetails, RUBRIC } from './projectDetails.js';
import { isUrl } from '../../utils/validation.js';

export const seedProjects = baseProjects.map((p) => ({
  ...p,
  github: p.status === 'Completed' ? 'https://github.com/aarav/excel-sales-dashboard' : '',
  feedback: p.status === 'Completed' ? 'Great use of slicers and a clean layout. Add data labels to the trend chart next time.' : '',
  notes: '',
  submittedAt: p.status === 'Submitted' ? '2026-12-02' : null,
}));

export function downloadProjectResources(p) {
  const d = projectDetails[p.id];
  const ds = d && datasetById(d.dataset);
  const list = (title, items) => ['', `${title}:`, ...items.map((x, i) => `  ${i + 1}. ${x}`)];
  const brief = [
    'DataMind AI - Project Brief', '===========================', `Project : ${p.title}`, `Level   : ${p.level}`, `Tools   : ${p.tools.join(', ')}`, '', p.desc,
    ...(d ? [...list('Learning objectives', d.objectives), ...list('Requirements', d.requirements), ...list('Steps', d.steps.map((s) => `${s.title}: ${s.text}`)), ...list('Expected output', d.output)] : []),
    ...list('Evaluation (100 marks)', RUBRIC.map((r) => `${r.label} (${r.max}): ${r.good}`)),
    '', `Dataset: ${ds ? `${ds.file} (included in this download)` : 'none'}`, 'Submit a repository link on the project page.',
  ].join('\n');
  downloadText(`${p.title.replace(/\W+/g, '_').toLowerCase()}_brief.txt`, brief, 'text/plain');
  if (ds) setTimeout(() => downloadText(ds.file, ds.csv), 300);
}

export function ProjectCard({ project: p, onSubmit }) {
  const locked = p.status === 'Completed' || p.status === 'Submitted';
  return (
    <div className="card hover-lift" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="row between"><LevelBadge level={p.level} /><StatusBadge status={p.status} /></div>
      <h3 style={{ fontSize: 17 }}><Link to={`/student/projects/${p.id}`}>{p.title}</Link></h3>
      <p className="muted small" style={{ flex: 1 }}>{p.desc}</p>
      <div className="chips">{p.tools.map((t) => <span key={t} className="badge purple">{t}</span>)}</div>
      <div className="muted small">Dataset: {datasetById(projectDetails[p.id]?.dataset)?.name ?? p.dataset}{p.score ? ` · Score: ${p.score}/100` : ''}{p.submittedAt ? ` · Submitted ${p.submittedAt}` : ''}</div>
      <div className="row wrap">
        <Link className="btn sm" to={`/student/projects/${p.id}`}>View project</Link>
        <button className="btn sm" onClick={() => downloadProjectResources(p)} aria-label={`Download resources for ${p.title}`}><Download size={14} /></button>
        <button className="btn sm primary" disabled={locked} onClick={() => onSubmit(p)}>
          {locked ? <><CheckCircle2 size={14} /> {p.status}</> : <><Send size={14} /> Submit</>}
        </button>
      </div>
    </div>
  );
}

export function SubmitProjectModal({ project, onClose, onSubmit }) {
  const [github, setGithub] = useState('');
  const [notes, setNotes] = useState('');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!github.trim()) return setError('Repository link is required');
    if (!isUrl(github.trim())) return setError('Enter a valid URL, e.g. https://github.com/you/project');
    if ([...files].some((f) => f.size > 10 * 1024 * 1024)) return setError('Each file must be under 10 MB');
    onSubmit({ github: github.trim(), notes: notes.trim(), fileNames: [...files].map((f) => f.name) });
  };

  return (
    <Modal title={`Submit: ${project.title}`} onClose={onClose}>
      <form className="list" onSubmit={submit} noValidate>
        <label className="field">GitHub repository link
          <div className="row"><GitBranch size={18} /><input className="input" type="url" placeholder="https://github.com/you/project" value={github} onChange={(e) => { setGithub(e.target.value); setError(''); }} aria-invalid={!!error} /></div>
          {error && <span className="field-error">{error}</span>}
        </label>
        <label className="field">Files (report, notebook, .pbix) – optional<input className="input" type="file" multiple onChange={(e) => setFiles(e.target.files)} /></label>
        <label className="field">Notes for trainer<textarea className="input" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <button className="btn primary">Submit project</button>
      </form>
    </Modal>
  );
}
