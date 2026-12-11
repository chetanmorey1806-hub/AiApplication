import { Award, Download, ShieldCheck, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHead, Progress } from '../../components/common/ui.jsx';
import { certificates, courses } from '../../data/mock.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Certificates() {
  const { user } = useAuth();
  const upcoming = courses.filter((c) => c.enrolled && c.progress < 100);

  const download = (c) => {
    // Demo: opens a printable certificate (Save as PDF). Production: GET /api/certificates/:id/pdf
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>${c.id}</title></head><body style="font-family:Georgia;text-align:center;padding:60px;border:12px double #5b7cfa;margin:20px">
      <h1 style="color:#5b7cfa">DataMind AI</h1><h2>Certificate of Completion</h2><p>This certifies that</p><h1>${user.name}</h1>
      <p>has successfully completed the course</p><h2>${c.course}</h2><p>Grade: ${c.grade} · Issued: ${c.issued}</p>
      <p style="margin-top:40px;font-size:12px">Certificate No: ${c.id} · Verify at ${location.origin}/verify</p>
      <script>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <>
      <PageHead title="Certificates" subtitle="Complete all lessons, quizzes (≥60%) and the course project to earn a certificate">
        <Link to="/verify" className="btn"><ShieldCheck size={16} /> Verify certificate</Link>
      </PageHead>
      <div className="grid g-2">
        {certificates.map((c) => (
          <div key={c.id} className="cert">
            <Award size={40} color="var(--warning)" />
            <p className="muted small" style={{ marginTop: 10 }}>CERTIFICATE OF COMPLETION</p>
            <h2 style={{ margin: '8px 0' }}>{c.course}</h2>
            <p>Awarded to <b>{user.name}</b></p>
            <p className="muted small" style={{ margin: '10px 0 16px' }}>No. {c.id} · Issued {c.issued} · Grade {c.grade}</p>
            <button className="btn primary" onClick={() => download(c)}><Download size={16} /> Download PDF</button>
          </div>
        ))}
      </div>
      <div className="card mt">
        <div className="card-head"><h3>In progress</h3></div>
        <div className="list">
          {upcoming.map((c) => (
            <div key={c.id} className="list-item">
              <Lock size={16} className="muted" />
              <b className="small" style={{ width: 200 }}>{c.title}</b>
              <div style={{ flex: 1 }}><Progress value={c.progress} /></div>
              <span className="muted small">{c.progress}%</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
