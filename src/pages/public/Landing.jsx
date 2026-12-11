import { Link } from 'react-router-dom';
import { Bot, FileSpreadsheet, Terminal, Database, FolderKanban, Award, Sparkles, Check, ArrowRight, Languages, Star } from 'lucide-react';
import { Brand } from '../../components/layout/PublicShell.jsx';
import { courses, projects, plans } from '../../data/mock.js';

const features = [
  { icon: Bot, title: 'AI Personal Tutor', text: 'Ask doubts any time. Get simple explanations in Marathi and English, code explanations and practice questions.' },
  { icon: FileSpreadsheet, title: 'AI Data Analyzer', text: 'Upload CSV/Excel files, find missing values, get statistics, charts and cleaning suggestions instantly.' },
  { icon: Terminal, title: 'Python Lab', text: 'Write and run real Python – including Pandas and NumPy – right in your browser with automatic test cases.' },
  { icon: Database, title: 'SQL Lab', text: 'Practise SQL on a sample business database. Your results are checked against the expected output.' },
  { icon: FolderKanban, title: 'Industry Projects', text: '10 guided projects from Excel dashboards to AI chatbots, reviewed by trainers and added to your portfolio.' },
  { icon: Award, title: 'Verified Certificates', text: 'Earn certificates with unique numbers that employers can verify online.' },
];

export default function Landing() {
  const da = courses.filter((c) => c.category === 'Data Analytics');
  const ai = courses.filter((c) => c.category === 'Artificial Intelligence');
  return (
    <div className="st-app">
      <nav className="pub-nav">
        <Brand />
        <div className="links"><a href="#features">Features</a><a href="#courses">Courses</a><a href="#projects">Projects</a><a href="#pricing">Pricing</a><Link to="/verify">Verify Certificate</Link></div>
        <div className="row"><Link to="/login" className="btn">Login</Link><Link to="/register" className="btn primary">Get Started</Link></div>
      </nav>

      <section className="pub-hero">
        <div>
          <span className="pub-kicker"><Sparkles size={14} color="var(--primary)" /> AI-powered learning for Data & AI careers</span>
          <h1>Learn Data.<br />Master AI.<br /><span className="grad-text">Build Your Future.</span></h1>
          <p className="muted" style={{ fontSize: 17, lineHeight: 1.7, margin: '20px 0 28px', maxWidth: 540 }}>
            Data Analytics आणि Artificial Intelligence सुरुवातीपासून Advanced Level पर्यंत शिका. Courses, AI Tutor, coding labs and real projects – all in one place.
          </p>
          <div className="row wrap">
            <Link to="/register" className="btn primary" style={{ padding: '14px 26px' }}>Start learning free <ArrowRight size={16} /></Link>
            <a href="#courses" className="btn" style={{ padding: '14px 26px' }}>Browse courses</a>
          </div>
          <div className="row wrap" style={{ gap: 26, marginTop: 34 }}>
            {[['26', 'Courses'], ['10', 'Projects'], ['2,600+', 'Students'], ['4.8', 'Avg rating']].map(([n, l]) => (
              <div key={l}><div style={{ fontSize: 26, fontWeight: 800 }}>{n}</div><div className="muted small">{l}</div></div>
            ))}
          </div>
        </div>
        <div className="rings">
          <div className="r1">Artificial Intelligence</div>
          <div className="r2">Machine Learning</div>
          <div className="r3">Deep Learning</div>
          <div className="r4">Generative<br />AI</div>
        </div>
      </section>

      <section className="pub-section" id="features">
        <div className="pub-center"><h2>Not just videos – a complete learning lab</h2><p>Learn, write, code, analyse datasets and use AI – everything a student needs, on web and Android.</p></div>
        <div className="grid g-3">
          {features.map((f) => (
            <div key={f.title} className="card feature"><div className="ic"><f.icon size={22} /></div><h3>{f.title}</h3><p>{f.text}</p></div>
          ))}
        </div>
      </section>

      <section className="pub-section" id="courses">
        <div className="pub-center"><h2>Two departments. One career path.</h2><p>From your first Excel formula to building AI agents.</p></div>
        <div className="grid g-2">
          {[['📊 Data Analytics', da, '12 courses · Excel to Power BI'], ['🤖 Artificial Intelligence', ai, '14 courses · Fundamentals to AI Agents']].map(([title, list, sub]) => (
            <div key={title} className="card" style={{ padding: 26 }}>
              <h3 style={{ fontSize: 22 }}>{title}</h3><p className="muted small" style={{ margin: '6px 0 18px' }}>{sub}</p>
              <div className="st-tags">{list.map((c) => <span key={c.id} className="st-tag" style={{ fontSize: 13, padding: '6px 10px' }}>{c.icon} {c.title}</span>)}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="pub-section" id="projects">
        <div className="pub-center"><h2>Build projects employers care about</h2><p>Every project comes with a dataset, requirements and trainer feedback.</p></div>
        <div className="grid g-4">
          {projects.map((p) => (
            <div key={p.id} className="card"><span className={`badge ${p.level === 'Beginner' ? 'green' : p.level === 'Intermediate' ? 'yellow' : 'red'}`}>{p.level}</span>
              <h3 style={{ fontSize: 15, margin: '10px 0 6px' }}>{p.title}</h3><p className="muted small">{p.tools.join(' · ')}</p></div>
          ))}
        </div>
      </section>

      <section className="pub-section">
        <div className="card row wrap" style={{ padding: 30, gap: 24, justifyContent: 'space-between' }}>
          <div className="row" style={{ gap: 16 }}><div className="feature" style={{ padding: 0 }}><div className="ic" style={{ margin: 0 }}><Languages size={22} /></div></div>
            <div><h3>मराठी + English</h3><p className="muted small">Every concept explained in the language you think in.</p></div></div>
          <div className="row" style={{ gap: 6 }}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={18} fill="#fbbf24" color="#fbbf24" />)}<span className="muted small">"AI Tutor मुळे SQL Joins पहिल्यांदा समजले!" – Sneha, Pune</span></div>
        </div>
      </section>

      <section className="pub-section" id="pricing">
        <div className="pub-center"><h2>Simple pricing</h2><p>Start free. Upgrade when you're ready.</p></div>
        <div className="grid g-3" style={{ maxWidth: 1000, margin: '0 auto' }}>
          {plans.map((p) => (
            <div key={p.id} className="card" style={{ padding: 26, ...(p.name === 'Pro' ? { borderColor: 'var(--primary)', boxShadow: '0 10px 40px var(--glow)' } : {}) }}>
              <div className="row between"><h3>{p.name}</h3>{p.name === 'Pro' && <span className="badge blue">Most popular</span>}</div>
              <div style={{ fontSize: 36, fontWeight: 800, margin: '14px 0' }}>₹{p.price}<span className="muted" style={{ fontSize: 14, fontWeight: 400 }}>/month</span></div>
              <div className="list" style={{ marginBottom: 20 }}>{p.features.map((f) => <div key={f} className="row small"><Check size={15} color="var(--success)" /> {f}</div>)}</div>
              <Link to="/register" className={`btn ${p.name === 'Pro' ? 'primary' : ''}`} style={{ width: '100%' }}>Choose {p.name}</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="pub-section" style={{ paddingTop: 20 }}>
        <div className="st-hero-card" style={{ textAlign: 'center', padding: 50 }}>
          <h2 style={{ fontSize: 34 }}>Ready to start your Data & AI journey?</h2>
          <p style={{ opacity: .85, margin: '12px 0 24px' }}>Join thousands of students learning with DataMind AI.</p>
          <Link to="/register" className="btn" style={{ background: '#fff', color: '#4c1d95', border: 'none', padding: '14px 28px' }}>Create free account</Link>
        </div>
      </section>

      <footer className="pub-footer">
        <span>© 2026 DataMind AI · Learn Data. Master AI. Build Your Future.</span>
        <div className="row" style={{ gap: 20 }}><Link to="/login">Login</Link><Link to="/register">Register</Link><Link to="/verify">Verify certificate</Link></div>
      </footer>
    </div>
  );
}
