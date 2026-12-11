import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { Modal } from './ui.jsx';
import { initials } from '../../utils/format.js';

export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
export const moneyShort = (n) => (n >= 1e5 ? `₹${(n / 1e5).toFixed(n >= 1e6 ? 1 : 2)}L` : n >= 1e3 ? `₹${(n / 1e3).toFixed(1)}k` : money(n));

export function exportCsv(filename, headers, rows) {
  const esc = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = [headers, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
}

/** Stat card: blue icon tile, label + value, light footer strip with two figures. */
export function AStat({ icon: Icon, label, value, foot = [] }) {
  return (
    <div className="card astat">
      <div className="top">
        <div className="ico"><Icon size={26} /></div>
        <div><div className="lbl">{label}</div><div className="val">{value}</div></div>
      </div>
      {foot.length > 0 && (
        <div className="foot">{foot.map(([k, v]) => <span key={k}>{k}: <b style={{ fontWeight: 500 }}>{v}</b></span>)}</div>
      )}
    </div>
  );
}

export function CardTitle({ icon: Icon, title, sub, children }) {
  return (
    <div className="card-head">
      <div className="ctitle">
        {Icon && <span className="ti"><Icon size={20} /></span>}
        <div><h3>{title}</h3>{sub}</div>
      </div>
      {children && <div className="row wrap">{children}</div>}
    </div>
  );
}

export function Person({ name, sub }) {
  return (
    <div className="row">
      <div className="avatar sm">{initials(name)}</div>
      <div style={{ minWidth: 0 }}><b className="small">{name ?? '—'}</b>{sub && <div className="muted" style={{ fontSize: 12 }}>{sub}</div>}</div>
    </div>
  );
}

export function Switch({ checked, onChange, label }) {
  return (
    <label className="switch" title={label}>
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span />
    </label>
  );
}

/**
 * Sortable, paginated table.
 * columns: [{ key, label, render?(row), sort?(row) | sortable?: bool, width?, align? }]
 */
export function DataTable({ columns, rows, pageSize = 10, empty = 'No records found.', onRowClick }) {
  const [sort, setSort] = useState(null); // { key, dir }
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    const val = col.sort || ((r) => r[col.key]);
    return [...rows].sort((a, b) => {
      const x = val(a); const y = val(b);
      const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''));
      return sort.dir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const cur = Math.min(page, pages - 1);
  const slice = sorted.slice(cur * pageSize, cur * pageSize + pageSize);
  const toggleSort = (c) => {
    if (!(c.sortable || c.sort)) return;
    setSort((s) => (s?.key === c.key ? (s.dir === 'asc' ? { key: c.key, dir: 'desc' } : null) : { key: c.key, dir: 'asc' }));
  };

  return (
    <div className="card">
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>{columns.map((c) => (
              <th key={c.key} style={{ width: c.width, textAlign: c.align, cursor: c.sortable || c.sort ? 'pointer' : undefined, whiteSpace: 'nowrap' }} onClick={() => toggleSort(c)}>
                {c.label}
                {sort?.key === c.key && (sort.dir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
              </th>
            ))}</tr>
          </thead>
          <tbody>
            {slice.map((r) => (
              <tr key={r.id} onClick={onRowClick ? () => onRowClick(r) : undefined} style={onRowClick ? { cursor: 'pointer' } : undefined}>
                {columns.map((c) => <td key={c.key} style={{ textAlign: c.align }}>{c.render ? c.render(r) : r[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <div className="empty">{empty}</div>}
      {rows.length > pageSize && (
        <div className="pager">
          <span>Showing {cur * pageSize + 1}–{Math.min(sorted.length, (cur + 1) * pageSize)} of {sorted.length}</span>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn sm" disabled={cur === 0} onClick={() => setPage(cur - 1)}><ChevronLeft size={14} /></button>
            {Array.from({ length: pages }, (_, i) => i).filter((i) => Math.abs(i - cur) < 3 || i === 0 || i === pages - 1).map((i, k, arr) => (
              <span key={i} className="row" style={{ gap: 6 }}>
                {k > 0 && i - arr[k - 1] > 1 && <span>…</span>}
                <button className={`btn sm${i === cur ? ' primary' : ''}`} onClick={() => setPage(i)}>{i + 1}</button>
              </span>
            ))}
            <button className="btn sm" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}><ChevronRight size={14} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Modal form generated from a field list.
 * fields: [{ key, label, type: text|email|number|date|textarea|select|checkbox|url, options?, required?, full?, min?, max?, placeholder? }]
 */
export function FormModal({ title, fields, initial, onSubmit, onClose, submitLabel = 'Save' }) {
  const [v, setV] = useState(() => {
    const base = {};
    fields.forEach((f) => { base[f.key] = f.type === 'checkbox' ? false : f.type === 'select' ? normOpts(f.options)[0]?.value ?? '' : ''; });
    return { ...base, ...initial };
  });
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));

  const submit = (e) => {
    e.preventDefault();
    const out = { ...v };
    fields.forEach((f) => { if (f.type === 'number') out[f.key] = Number(out[f.key]); });
    onSubmit(out);
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="list">
        <div className="form-grid">
          {fields.map((f) => {
            const style = f.full || f.type === 'textarea' ? { gridColumn: '1/-1' } : undefined;
            if (f.type === 'checkbox') {
              return (
                <label key={f.key} className="row small list-item" style={{ ...style, justifyContent: 'space-between' }}>
                  {f.label}<Switch checked={v[f.key]} onChange={(x) => set(f.key, x)} label={f.label} />
                </label>
              );
            }
            return (
              <label key={f.key} className="field" style={style}>{f.label}
                {f.type === 'select' ? (
                  <select className="input" value={v[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} required={f.required}>
                    {normOpts(f.options).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea className="input" rows={3} value={v[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} required={f.required} placeholder={f.placeholder} />
                ) : (
                  <input className="input" type={f.type || 'text'} value={v[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)}
                    required={f.required} min={f.min} max={f.max} placeholder={f.placeholder} />
                )}
              </label>
            );
          })}
        </div>
        <button className="btn primary">{submitLabel}</button>
      </form>
    </Modal>
  );
}
const normOpts = (opts = []) => opts.map((o) => (typeof o === 'object' ? o : { value: o, label: o }));

export function Filter({ value, onChange, options, all = 'All' }) {
  return (
    <select className="input sel-sm" value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="all">{all}</option>
      {normOpts(options).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function Search({ value, onChange, placeholder = 'Search…' }) {
  return <input className="input" style={{ width: 240 }} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />;
}
