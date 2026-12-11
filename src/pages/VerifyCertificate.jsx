import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldX } from 'lucide-react';
import { certificates } from '../data/mock.js';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

export default function VerifyCertificate() {
  const [id, setId] = useState('');
  const [result, setResult] = useState(null);

  const [busy, setBusy] = useState(false);

  const verify = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      const c = certificates.find((c) => c.id.toLowerCase() === id.trim().toLowerCase());
      setResult(c ? { name: 'Aarav Patil', course: c.course, issued: c.issued } : false);
      return;
    }
    setBusy(true);
    // Public DB function (works without login) – see database/supabase_schema.sql
    const { data, error } = await supabase.rpc('verify_certificate', { p_no: id.trim() });
    setBusy(false);
    const c = !error && data?.[0];
    setResult(c && c.status === 'active'
      ? { name: c.student_name, course: c.course_title, issued: new Date(c.issued_at).toLocaleDateString('en-IN') }
      : false);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <form className="card" style={{ width: '100%', maxWidth: 480 }} onSubmit={verify}>
        <h2>Certificate Verification</h2>
        <p className="muted small" style={{ margin: '6px 0 16px' }}>Enter the unique certificate number, e.g. DMAI-2026-EX-00421</p>
        <div className="row">
          <input className="input" value={id} onChange={(e) => setId(e.target.value)} placeholder="Certificate number" />
          <button className="btn primary" disabled={busy}>{busy ? '…' : 'Verify'}</button>
        </div>
        {result && (
          <div className="list-item mt" style={{ borderColor: 'var(--success)' }}>
            <ShieldCheck color="var(--success)" />
            <div><b>Valid certificate</b><div className="muted small">{result.name} · {result.course} · Issued {result.issued}</div></div>
          </div>
        )}
        {result === false && (
          <div className="list-item mt" style={{ borderColor: 'var(--danger)' }}>
            <ShieldX color="var(--danger)" /><b>No certificate found with this number</b>
          </div>
        )}
        <p className="mt small"><Link to="/login" className="muted">← Back to login</Link></p>
      </form>
    </div>
  );
}
