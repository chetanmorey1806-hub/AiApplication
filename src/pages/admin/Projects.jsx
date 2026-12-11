import { useState } from 'react';
import { FolderKanban, CheckCircle2, Hourglass, Plus, Download } from 'lucide-react';
import { LevelBadge, StatusBadge, Toast } from '../../components/common/ui.jsx';
import { AStat, DataTable, Filter, FormModal, Search, exportCsv } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

export default function Projects() {
  const { projects, categories, category, add, update } = useAdmin();
  const [q, setQ] = useState('');
  const [level, setLevel] = useState('all');
  const [cat, setCat] = useState('all');
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState('');

  const rows = projects.filter((p) => (level === 'all' || p.level === level) && (cat === 'all' || p.categoryId === Number(cat)) &&
    (p.title + p.tools.join(' ') + p.desc).toLowerCase().includes(q.toLowerCase()));

  const columns = [
    { key: 'title', label: 'Project', sortable: true, render: (p) => <div><b>{p.title}</b><div className="small muted" style={{ maxWidth: 360, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.desc}</div></div> },
    { key: 'category', label: 'Category', sort: (p) => category(p.categoryId)?.name ?? '', sortable: true, render: (p) => <span className="small">{category(p.categoryId)?.name}</span> },
    { key: 'level', label: 'Level', sortable: true, render: (p) => <LevelBadge level={p.level} /> },
    { key: 'tools', label: 'Tools', render: (p) => <div className="chips">{p.tools.map((t) => <span key={t} className="chip">{t}</span>)}</div> },
    { key: 'submissions', label: 'Submissions', sortable: true },
    { key: 'pending', label: 'Pending review', sortable: true, render: (p) => (p.pending ? <span className="badge yellow">{p.pending}</span> : <span className="small muted">0</span>) },
    { key: 'status', label: 'Status', sortable: true, render: (p) => <StatusBadge status={p.status} /> },
  ];

  const fields = [
    { key: 'title', label: 'Title', full: true },
    { key: 'categoryId', label: 'Category', type: 'select', options: categories.map((c) => ({ value: c.id, label: c.name })) },
    { key: 'level', label: 'Level', type: 'select', options: ['Beginner', 'Intermediate', 'Advanced'] },
    { key: 'tools', label: 'Tools (comma separated)', full: true },
    { key: 'dataset', label: 'Dataset file' },
    { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Published'] },
    { key: 'desc', label: 'Description', type: 'textarea' },
  ];

  return (
    <>
      <div className="grid g-4" style={{ marginBottom: 18 }}>
        <AStat icon={FolderKanban} label="Projects" value={projects.length} foot={[['Published', projects.filter((p) => p.status === 'Published').length], ['Draft', projects.filter((p) => p.status === 'Draft').length]]} />
        <AStat icon={FolderKanban} label="Submissions" value={projects.reduce((t, p) => t + p.submissions, 0)} />
        <AStat icon={CheckCircle2} label="Approved" value={projects.reduce((t, p) => t + p.approved, 0)} />
        <AStat icon={Hourglass} label="Pending review" value={projects.reduce((t, p) => t + p.pending, 0)} />
      </div>
      <div className="toolbar">
        <Search value={q} onChange={setQ} placeholder="Search projects or tools…" />
        <Filter value={cat} onChange={setCat} options={categories.map((c) => ({ value: String(c.id), label: c.name }))} all="All categories" />
        <Filter value={level} onChange={setLevel} options={['Beginner', 'Intermediate', 'Advanced']} all="All levels" />
        <div style={{ flex: 1 }} />
        <button className="btn" onClick={() => exportCsv('projects.csv', ['Title', 'Category', 'Level', 'Tools', 'Submissions', 'Approved', 'Pending', 'Status'],
          rows.map((p) => [p.title, category(p.categoryId)?.name, p.level, p.tools.join('; '), p.submissions, p.approved, p.pending, p.status]))}><Download size={16} /> Export</button>
        <button className="btn primary" onClick={() => setEditing('new')}><Plus size={16} /> New project</button>
      </div>
      <DataTable columns={columns} rows={rows} onRowClick={(p) => setEditing(p)} />

      {editing && (
        <FormModal
          title={editing === 'new' ? 'New project' : 'Edit project'}
          fields={fields}
          initial={editing === 'new' ? { level: 'Intermediate', status: 'Draft' } : { ...editing, tools: editing.tools.join(', ') }}
          submitLabel={editing === 'new' ? 'Create' : 'Save'}
          onClose={() => setEditing(null)}
          onSubmit={(v) => {
            if (!v.title?.trim()) { setToast('Title is required'); return; }
            const data = { ...v, categoryId: Number(v.categoryId), tools: String(v.tools || '').split(',').map((t) => t.trim()).filter(Boolean) };
            if (editing === 'new') add('projects', { ...data, submissions: 0, approved: 0, pending: 0 });
            else update('projects', editing.id, data);
            setEditing(null); setToast(editing === 'new' ? 'Project created' : 'Project saved');
          }}
        />
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
