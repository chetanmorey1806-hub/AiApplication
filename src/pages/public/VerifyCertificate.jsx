import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ShieldX } from 'lucide-react';
import { certificates } from '../../data/mock.js';
import { storage } from '../../services/storage.js';
import { seedCertificates, seedUsers, seedCourses } from '../../data/adminMock.js';
import { AuthShell } from '../../components/layout/PublicShell.jsx';

export default function VerifyCertificate() {
  const [id, setId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const verify = (e) => {
    e.preventDefault();
    if (!id.trim()) return setError('Enter a certificate number');
    setError('');
    // Certificates issued by the admin panel are stored locally; fall back to the sample list.
    const saved = storage.get('admin_store_v1', {}) ?? {};
    const issued = saved.certificates ?? seedCertificates;
    const users = saved.users ?? seedUsers;
    const courses = saved.courses ?? seedCourses;
    const key = id.trim().toLowerCase();
    const a = issued.find((c) => String(c.number).toLowerCase() === key && c.status !== 'Revoked');
    const c = certificates.find((x) => x.id.toLowerCase() === key);
    setResult(a ? { name: users.find((u) => u.id === a.studentId)?.name ?? 'Student', course: courses.find((x) => x.id === a.courseId)?.title ?? '', issued: a.issued }
      : c ? { name: 'Aarav Patil', course: c.course, issued: c.issued } : false);
  };

  return (
    <AuthShell>
      <form onSubmit={verify} noValidate className="list">
        <h2 style={{ fontSize: 24 }}>Certificate Verification</h2>
        <p className="muted small">Enter the unique certificate number, e.g. DMAI-2026-EX-00421</p>
        <div className="row">
          <input className="input" value={id} onChange={(e) => setId(e.target.value)} placeholder="Certificate number" aria-label="Certificate number" />
          <button className="btn primary">Verify</button>
        </div>
        {error && <span className="field-error">{error}</span>}
        {result && (
          <div className="list-item" style={{ borderColor: 'var(--success)' }}>
            <ShieldCheck color="var(--success)" />
            <div><b>Valid certificate</b><div className="muted small">{result.name} · {result.course} · Issued {result.issued}</div></div>
          </div>
        )}
        {result === false && (
          <div className="list-item" style={{ borderColor: 'var(--danger)' }}>
            <ShieldX color="var(--danger)" /><b>No certificate found with this number</b>
          </div>
        )}
        <p className="small"><Link to="/login" className="muted">← Back to login</Link></p>
      </form>
    </AuthShell>
  );
}
