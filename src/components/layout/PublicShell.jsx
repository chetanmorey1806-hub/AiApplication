import { Link } from 'react-router-dom';
import { Brain } from 'lucide-react';
import '../../assets/styles/student.css';

export function Brand() {
  return <Link to="/" className="st-brand"><div className="st-brand-logo"><Brain size={20} /></div>DataMind AI</Link>;
}

// Centered card layout shared by login / register / forgot-password.
export function AuthShell({ children, side }) {
  return (
    <div className="st-app">
      <nav className="pub-nav"><Brand /><Link to="/" className="muted small">← Back to home</Link></nav>
      <div style={{ display: 'grid', placeItems: 'center', padding: '20px 16px 60px' }}>
        <div className="row" style={{ gap: 40, alignItems: 'stretch', maxWidth: 980, width: '100%', justifyContent: 'center' }}>
          {side}
          <div className="card auth-card" style={{ padding: 32 }}>{children}</div>
        </div>
      </div>
    </div>
  );
}
