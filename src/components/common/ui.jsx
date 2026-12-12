import { useEffect, useRef } from 'react';

export function StatCard({ label, value, icon: Icon, progress, hint }) {
  return (
    <div className="card stat">
      <div className="label">
        <span>{label}</span>
        {Icon && <span className="icon"><Icon size={18} /></span>}
      </div>
      <div className="value">{value}</div>
      {progress !== undefined && <Progress value={progress} />}
      {hint && <div className="muted small" style={{ marginTop: 8 }}>{hint}</div>}
    </div>
  );
}

export function Progress({ value }) {
  return <div className="progress"><span style={{ width: `${Math.min(100, value)}%` }} /></div>;
}

export function PageHead({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="row wrap">{children}</div>}
    </div>
  );
}

const levelColor = { Beginner: 'green', Intermediate: 'yellow', Advanced: 'red' };
export function LevelBadge({ level }) {
  return <span className={`badge ${levelColor[level] || ''}`}>{level}</span>;
}

const statusColor = {
  Completed: 'green', Active: 'green', Published: 'green', Reviewed: 'green', Submitted: 'blue', Approved: 'green',
  'In Progress': 'yellow', Pending: 'yellow', Draft: 'purple', 'Not Started': '', Suspended: 'red', Rejected: 'red',
  'Changes Requested': 'red', Upcoming: 'blue',
};
export function StatusBadge({ status }) {
  return <span className={`badge ${statusColor[status] ?? ''}`}>{status}</span>;
}

export function Modal({ title, onClose, children, width }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && close.current();
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); before?.focus?.(); };
  }, []);
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="card modal" style={width ? { maxWidth: width } : undefined} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined} tabIndex={-1} ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="card-head">
          <h3>{title}</h3>
          <button type="button" className="btn sm" onClick={onClose} aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [message, onDone]);
  return message ? <div className="toast">{message}</div> : null;
}

export const chartTooltip = {
  contentStyle: { background: '#171a26', border: '1px solid #22263a', borderRadius: 10, color: '#e9ebf5' },
  labelStyle: { color: '#8b90a8' },
};

export const chartTooltipLight = {
  contentStyle: { background: '#fff', border: '1px solid #e8e9f3', borderRadius: 10, color: '#1c1d3b', boxShadow: '0 8px 24px rgba(28,29,59,.08)' },
  labelStyle: { color: '#8b8fa9' },
};

export function Kpi({ title, value, delta, hint, dark }) {
  const up = delta >= 0;
  return (
    <div className={`card kpi${dark ? ' dark' : ''}`}>
      <h4>{title}</h4>
      <div className="v">
        <b>{value}</b>
        {delta !== undefined && <span className={`delta ${up ? 'up' : 'down'}`}>{up ? '+' : ''}{delta}% {up ? '↑' : '↓'}</span>}
      </div>
      {hint && <div className="muted small" style={{ marginTop: 4, fontSize: 11 }}>{hint}</div>}
    </div>
  );
}

export function Segments({ value, total = 10 }) {
  const on = Math.round((value / 100) * total);
  return <div className="seg">{Array.from({ length: total }, (_, i) => <span key={i} className={i < on ? 'on' : ''} />)}</div>;
}
