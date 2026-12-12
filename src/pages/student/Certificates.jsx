import { Award, Download, ShieldCheck, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHead, Progress } from '../../components/common/ui.jsx';
import { studentCourses } from '../../data/studentData.js';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { certificatesOf } from '../../modules/certificates.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Certificates() {
  const { user } = useAuth();
  const st = useStudent();
  const certificates = certificatesOf(user);
  const upcoming = studentCourses.filter((c) => st.isEnrolled(c.id) && !certificates.some((x) => x.course === c.title)).map((c) => ({ ...c, progress: st.progressOf(c) }));

  const download = (c) => {
    // Demo: opens a printable certificate (Save as PDF). Production: GET /api/certificates/:id/pdf
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>${c.id}</title></head><body style="font-family:Georgia;text-align:center;padding:60px;border:12px double #5b7cfa;margin:20px">
      <h1 style="color:#5b7cfa">DataMind AI</h1><h2>Certificate of Completion</h2><p>This certifies that</p><h1>${user.name.replace(/[<>&]/g, (x) => `&#${x.charCodeAt(0)};`)}</h1>
      <p>has successfully completed the course</p><h2>${c.course}</h2><p>Grade: ${c.grade} · Issued: ${c.issued}</p>
      <p style="margin-top:40px;font-size:12px">Certificate No: ${c.id} · Verify at ${location.origin}/verify</p>
      <script>window.print()</script></body></html>`);
    w.document.close();
  };

  return (
    <>
      <PageHead title="Certificates" subtitle="Finish the lessons, quizzes and project of a course. The admin then issues your certificate.">
        <Link to="/verify" className="btn"><ShieldCheck size={16} /> Verify certificate</Link>
      </PageHead>
      {!certificates.length && <div className="card"><EmptyState title="No certificates yet" text="Certificates issued by the admin appear here." /></div>}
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
          {!upcoming.length && <p className="muted small">No course in progress.</p>}
        </div>
      </div>
    </>
  );
}
