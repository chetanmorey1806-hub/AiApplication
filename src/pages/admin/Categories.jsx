import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { StatusBadge, Toast } from '../../components/common/ui.jsx';
import { FormModal, Switch, money } from '../../components/common/DataKit.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const fields = [
  { key: 'name', label: 'Name', required: true },
  { key: 'icon', label: 'Icon (emoji)' },
  { key: 'slug', label: 'Slug (auto if empty)' },
  { key: 'color', label: 'Accent colour', type: 'color' },
  { key: 'description', label: 'Description', type: 'textarea' },
];

export default function Categories() {
  const { categories, courses, add, update, remove } = useAdmin();
  const [form, setForm] = useState(null);
  const [toast, setToast] = useState('');

  const save = (v) => {
    const slug = slugify(v.slug || v.name);
    if (categories.some((c) => c.slug === slug && c.id !== form.id)) { alert('Another category already uses this slug.'); return; }
    if (form.id) { update('categories', form.id, { ...v, slug }); setToast('Category updated'); }
    else { add('categories', { ...v, slug, status: 'Active' }); setToast('Category created'); }
    setForm(null);
  };
  const del = (c, n) => {
    if (n) { alert(`Move the ${n} course(s) in “${c.name}” to another category before deleting it.`); return; }
    if (confirm(`Delete category ${c.name}?`)) { remove('categories', c.id); setToast('Category deleted'); }
  };

  return (
    <>
      <div className="toolbar">
        <span className="muted small">{categories.length} categories · hidden categories don't appear in the student catalogue</span>
        <div style={{ flex: 1 }} />
        <button className="btn primary" onClick={() => setForm({ icon: '📁', color: '#1463ff' })}><Plus size={16} /> Add category</button>
      </div>
      <div className="grid g-3">
        {categories.map((c) => {
          const list = courses.filter((x) => x.categoryId === c.id);
          return (
            <div key={c.id} className="card stack" style={{ gap: 14, borderTop: `4px solid ${c.color}` }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div className="row">
                  <span className="thumb" style={{ background: `${c.color}18` }}>{c.icon}</span>
                  <div><h3 style={{ fontSize: 16, fontWeight: 500 }}>{c.name}</h3><div className="muted" style={{ fontSize: 12 }}>/{c.slug}</div></div>
                </div>
                <StatusBadge status={c.status === 'Active' ? 'Active' : 'Draft'} />
              </div>
              <p className="muted small" style={{ minHeight: 36 }}>{c.description}</p>
              <div className="grid g-3" style={{ gap: 8 }}>
                <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 10 }}><span className="muted" style={{ fontSize: 11 }}>Courses</span><b>{list.length}</b></div>
                <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 10 }}><span className="muted" style={{ fontSize: 11 }}>Students</span><b>{list.reduce((s, x) => s + x.students, 0)}</b></div>
                <div className="list-item" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: 10 }}><span className="muted" style={{ fontSize: 11 }}>Revenue</span><b style={{ fontSize: 13 }}>{money(list.reduce((s, x) => s + x.revenue, 0))}</b></div>
              </div>
              <div className="row between">
                <label className="row small">
                  <Switch checked={c.status === 'Active'} onChange={(v) => update('categories', c.id, { status: v ? 'Active' : 'Hidden' })} label="Visible" /> Visible
                </label>
                <div className="row">
                  <button className="btn sm" onClick={() => setForm(c)}><Pencil size={14} /></button>
                  <button className="btn sm danger" onClick={() => del(c, list.length)}><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {form && <FormModal title={form.id ? 'Edit category' : 'Add category'} fields={fields} initial={form} onSubmit={save} onClose={() => setForm(null)} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
