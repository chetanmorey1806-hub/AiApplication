import { Component } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Inbox, RefreshCw, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

/** Full-area spinner shown while a lazy page or data loads. */
export function Loader({ label = 'Loading…', full = false }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-[var(--muted)] ${full ? 'min-h-screen' : 'min-h-[40vh]'}`} role="status">
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-[var(--border)] border-t-[var(--primary)]" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

/** Grey placeholder blocks for cards that are still loading. */
export function Skeleton({ h = 16, w = '100%', className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-[var(--card-2)] ${className}`} style={{ height: h, width: w }} />;
}

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', text, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <div className="mb-1 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--card-2)] text-[var(--primary)]"><Icon size={26} /></div>
      <b>{title}</b>
      {text && <p className="max-w-sm text-sm text-[var(--muted)]">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', text = 'Please try again.', onRetry }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center" role="alert">
      <div className="mb-1 grid h-14 w-14 place-items-center rounded-2xl bg-[rgba(248,113,113,.12)] text-[var(--danger)]"><AlertTriangle size={26} /></div>
      <b>{title}</b>
      <p className="max-w-sm text-sm text-[var(--muted)]">{text}</p>
      {onRetry && <button className="btn sm mt-2" onClick={onRetry}><RefreshCw size={14} /> Try again</button>}
    </div>
  );
}

/** Catches render errors in a page so one broken screen doesn't blank the whole app. */
export class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  render() {
    if (this.state.error) {
      return <ErrorState title="This page failed to load" text={this.state.error.message} onRetry={() => this.setState({ error: null })} />;
    }
    return this.props.children;
  }
}

/** Fade/slide-in wrapper for routed pages. */
export function PageTransition({ children, id }) {
  return (
    <motion.div key={id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
      {children}
    </motion.div>
  );
}

export function ThemeToggle({ className = 'icon-btn' }) {
  const { isDark, toggle } = useTheme();
  return (
    <button className={className} onClick={toggle} title={isDark ? 'Switch to light mode' : 'Switch to dark mode'} aria-label="Toggle dark mode">
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
