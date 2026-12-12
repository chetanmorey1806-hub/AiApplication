// Small building blocks shared by the AI learning features.
import { Fragment, useCallback, useState } from 'react';
import { ArrowRight, Calculator, FlaskConical, Info, Play, RotateCw, Star } from 'lucide-react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';

const sources = {
  simulated: { icon: FlaskConical, label: 'Simulated', tone: 'yellow', text: 'Built from templates and the DataMind lesson library. No live AI model is connected.' },
  rules: { icon: Calculator, label: 'Rule-based', tone: 'blue', text: 'Calculated in your browser with fixed rules, not by an AI model.' },
  real: { icon: Play, label: 'Real execution', tone: 'green', text: 'This code really runs in your browser.' },
};

/** Says where a result comes from, so simulated output is never mistaken for a live AI reply. */
export function SourceBadge({ kind }) {
  const s = sources[kind];
  return <span className={`badge ${s.tone} inline-flex items-center gap-1`} title={s.text}><s.icon size={12} /> {s.label}</span>;
}
export function SourceNote({ kind, children }) {
  return (
    <div className="list-item small mb-4" style={{ alignItems: 'flex-start' }} role="note">
      <Info size={16} className="mt-0.5 shrink-0" color="var(--primary)" />
      <span><SourceBadge kind={kind} /> <span className="muted">{children || sources[kind].text}</span></span>
    </div>
  );
}

/** tabs: [[id, label, Icon?]] */
export function TabBar({ tabs, value, onChange, label = 'Sections' }) {
  return (
    <div className="tabs mb-4" role="tablist" aria-label={label}>
      {tabs.map(([id, text, Icon]) => (
        <button key={id} type="button" role="tab" aria-selected={value === id} className={`row ${value === id ? 'active' : ''}`} style={{ gap: 6 }} onClick={() => onChange(id)}>
          {Icon && <Icon size={15} />} {text}
        </button>
      ))}
    </div>
  );
}

/** const [dialog, ask] = useConfirm(); ask({ title, text, action, onConfirm }); render {dialog} */
export function useConfirm() {
  const [req, setReq] = useState(null);
  const ask = useCallback((r) => setReq({ ...r, open: true }), []);
  const close = () => setReq((r) => ({ ...r, open: false }));
  const dialog = req && (
    <Dialog open={req.open} onClose={close} maxWidth="xs" fullWidth>
      <DialogTitle>{req.title}</DialogTitle>
      <DialogContent><DialogContentText>{req.text}</DialogContentText></DialogContent>
      <DialogActions>
        <Button onClick={close}>Cancel</Button>
        <Button autoFocus variant="contained" color={req.danger === false ? 'primary' : 'error'} onClick={() => { close(); req.onConfirm(); }}>{req.action || 'Delete'}</Button>
      </DialogActions>
    </Dialog>
  );
  return [dialog, ask];
}

/** Concept diagram: flow, loop or nested boxes. diagram = { type, title, nodes: [[label, note]] } */
export function Diagram({ diagram }) {
  const { type, title, nodes } = diagram;
  if (type === 'nested') {
    const render = (i) => (
      <div className="dg-nest" style={{ '--lvl': i }}>
        <b>{nodes[i][0]}</b><span className="muted small">{nodes[i][1]}</span>
        {i < nodes.length - 1 && render(i + 1)}
      </div>
    );
    return <figure className="dg"><figcaption>{title}</figcaption>{render(0)}</figure>;
  }
  return (
    <figure className="dg">
      <figcaption>{title}</figcaption>
      <ol className="dg-flow">
        {nodes.map(([l, note], i) => (
          <Fragment key={l}>
            <li><span className="dg-n">{i + 1}</span><b>{l}</b><span className="muted">{note}</span></li>
            {i < nodes.length - 1 && <ArrowRight size={18} className="dg-arrow" aria-hidden />}
          </Fragment>
        ))}
      </ol>
      {type === 'loop' && <div className="dg-loop"><RotateCw size={14} /> then back to “{nodes[0][0]}” and repeat</div>}
    </figure>
  );
}

export function Stars({ value = 0, onChange, label = 'Rating' }) {
  return (
    <span className="inline-flex" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" className="link-btn" style={{ padding: 2, color: n <= value ? 'var(--warning)' : 'var(--muted)' }} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={n === value} onClick={() => onChange(n === value ? 0 : n)}>
          <Star size={15} fill={n <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </span>
  );
}

/** Horizontal meter with a text value, e.g. skill level. tone: good | warn | bad (auto from pct when omitted) */
export function Meter({ label, pct, text, hint }) {
  return (
    <div>
      <div className="row between small"><span>{label}</span><b>{text ?? `${pct}%`}</b></div>
      <div className="progress mt-1.5" role="meter" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}><span style={{ width: `${pct}%` }} /></div>
      {hint && <div className="muted mt-1" style={{ fontSize: 12 }}>{hint}</div>}
    </div>
  );
}
