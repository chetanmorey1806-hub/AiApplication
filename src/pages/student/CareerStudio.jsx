import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Download, FileUser, GitBranch, Mic, Play, Plus, Printer, SkipForward, Square, Trash2 } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { SourceNote, TabBar } from '../../components/common/Learning.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import useTabParam from '../../hooks/useTabParam.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { scoreAnswer } from '../../modules/ai-tutor/tutorEngine.js';
import { skillMatrix } from '../../modules/assessment/skills.js';
import { downloadText } from '../../modules/data-analytics/datasets.js';
import { badgeState } from '../../modules/gamification/progress.js';
import { interviewQuestions, interviewTracks } from '../../modules/interview/questions.js';
import { useProjects } from '../../modules/submissions/useSubmissions.js';
import { shuffle } from '../../modules/assessment/questionBank.js';
import { isEmail, isPhone, isUrl } from '../../utils/validation.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const safeUrl = (u) => (isUrl(u) ? esc(u) : '');

function Portfolio({ onToast }) {
  const { user } = useAuth(); const st = useStudent(); const { projects } = useProjects();
  const [p, setP] = usePersisted('portfolio_v1', { headline: 'Aspiring data analyst', about: '', hidden: [] });
  const work = projects.filter((x) => x.github);
  const shown = work.filter((x) => !p.hidden.includes(x.id));
  const skills = skillMatrix(st.mastery).filter((s) => s.level === 'Strong' || s.level === 'Developing');
  const badges = badgeState(st).filter((b) => b.earned);
  const about = p.about || st.profile.bio;
  const exportHtml = () => {
    downloadText('portfolio.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(user.name)} – Portfolio</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:820px;margin:0 auto;padding:48px 20px;color:#1d1538}h1{font-size:38px;margin:0}h2{margin-top:36px}.p{border:1px solid #ddd6f5;border-radius:14px;padding:18px;margin:12px 0}.t{display:inline-block;background:#efeafd;border-radius:99px;padding:3px 12px;margin:3px;font-size:14px}a{color:#5b34d6}</style></head><body><h1>${esc(user.name)}</h1><p>${esc(p.headline)}</p><p>${esc(about)}</p><p>${[['GitHub', st.profile.github], ['LinkedIn', st.profile.linkedin]].filter(([, u]) => safeUrl(u)).map(([l, u]) => `<a href="${safeUrl(u)}">${l}</a>`).join(' · ')}</p>${skills.length ? `<h2>Skills</h2>${skills.map((s) => `<span class="t">${esc(s.name)}</span>`).join('')}` : ''}<h2>Projects</h2>${shown.map((x) => `<div class="p"><b>${esc(x.title)}</b><p>${esc(x.desc)}</p><p>${x.tools.map((t) => `<span class="t">${esc(t)}</span>`).join('')}</p>${safeUrl(x.github) ? `<a href="${safeUrl(x.github)}">View repository</a>` : ''}</div>`).join('') || '<p>Coming soon.</p>'}</body></html>`, 'text/html');
    onToast('portfolio.html downloaded');
  };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="card list"><label className="field">Headline<input className="input" maxLength={90} value={p.headline} onChange={(e) => setP({ ...p, headline: e.target.value })} /></label><label className="field">About you<textarea className="input" rows={5} maxLength={600} value={p.about} placeholder={st.profile.bio} onChange={(e) => setP({ ...p, about: e.target.value })} /></label>
        {work.length > 0 && <fieldset className="m-0 border-0 p-0"><legend className="small mb-1 font-semibold">Projects to show</legend>{work.map((x) => <label key={x.id} className="row small py-1"><input type="checkbox" checked={!p.hidden.includes(x.id)} onChange={() => setP({ ...p, hidden: p.hidden.includes(x.id) ? p.hidden.filter((y) => y !== x.id) : [...p.hidden, x.id] })} /> {x.title}</label>)}</fieldset>}
        <button className="btn primary" onClick={exportHtml}><Download size={15} /> Download as web page</button><p className="muted small">Changes are saved automatically. Add links in <Link to="/student/profile" style={{ color: 'var(--primary)' }}>your profile</Link>.</p></div>
      <div className="card"><h2 className="text-3xl">{user.name}</h2><p className="mt-1">{p.headline}</p><p className="muted mt-3" style={{ lineHeight: 1.7 }}>{about}</p>
        <h3 className="mb-2 mt-6">Skills</h3>{skills.length ? <div className="chips">{skills.map((s) => <span key={s.id} className="badge blue">{s.name} · {s.level}</span>)}</div> : <p className="muted small">Skills appear after the <Link to="/student/skills" style={{ color: 'var(--primary)' }}>skill assessment</Link>.</p>}
        <h3 className="mb-2 mt-6">Projects</h3>{shown.length ? <div className="grid gap-3 sm:grid-cols-2">{shown.map((x) => <div key={x.id} className="list-item block"><b className="small">{x.title}</b><p className="muted small mt-1">{x.desc}</p><a className="small row mt-2" style={{ color: 'var(--primary)' }} href={x.github} target="_blank" rel="noreferrer"><GitBranch size={14} /> Repository</a></div>)}</div> : <p className="muted small">Submit a project to show it here.</p>}
        {badges.length > 0 && <><h3 className="mb-2 mt-6">Badges</h3><div className="chips">{badges.map((b) => <span key={b.id} className="badge">{b.icon} {b.name}</span>)}</div></>}</div>
    </div>
  );
}

const emptyExp = { title: '', place: '', years: '', text: '' };
function Resume({ onToast }) {
  const { user } = useAuth(); const st = useStudent(); const { projects } = useProjects();
  const [r, setR] = usePersisted('resume_v1', () => ({ name: user.name, role: 'Data Analyst', email: user.email, phone: st.profile.phone, city: st.profile.city, link: st.profile.linkedin || st.profile.github, summary: '', skills: 'SQL, Excel, Python, Power BI', education: [{ title: st.profile.education, place: st.profile.college, years: '', text: '' }], experience: [], projects: projects.filter((p) => p.github).map((p) => ({ title: p.title, place: p.tools.join(', '), years: '', text: p.desc })) }));
  const set = (k, v) => setR((s) => ({ ...s, [k]: v }));
  const errors = { name: r.name.trim() ? '' : 'Enter your name', email: isEmail(r.email) ? '' : 'Enter a valid email', phone: !r.phone || isPhone(r.phone) ? '' : 'Enter a valid phone number', link: !r.link || isUrl(r.link) ? '' : 'Start with https://' };
  const bad = Object.values(errors).some(Boolean);
  const all = [r.summary, ...r.experience.map((x) => x.text), ...r.projects.map((x) => x.text)].join(' ');
  const tips = [[r.summary.trim().split(/\s+/).length >= 20, 'Write a summary of 2 to 3 sentences'], [/\d/.test(all), 'Add numbers, such as rows analysed or time saved'], [/\b(built|analy[sz]ed|created|reduced|designed|automated|improved|wrote|led)\b/i.test(all), 'Start points with verbs such as built or analysed'], [r.skills.split(',').filter((x) => x.trim()).length >= 5, 'List at least five skills'], [r.projects.length >= 2, 'Show at least two projects'], [!!r.link, 'Add a LinkedIn or GitHub link']];
  const print = () => {
    const sec = (title, list) => (list.filter((x) => x.title.trim()).length ? `<h2>${title}</h2>${list.filter((x) => x.title.trim()).map((x) => `<div class="i"><div><b>${esc(x.title)}</b><span>${esc(x.years)}</span></div><em>${esc(x.place)}</em><p>${esc(x.text).replace(/\n/g, '<br>')}</p></div>`).join('')}` : '');
    const w = window.open('', '_blank'); if (!w) { onToast('Allow pop-ups to print your resume'); return; }
    w.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(r.name)} - Resume</title><style>@page{margin:16mm}body{font:14px/1.5 Arial,sans-serif;color:#111;max-width:780px;margin:24px auto}h1{margin:0;font-size:28px}h2{font-size:15px;border-bottom:1px solid #999;margin:18px 0 8px;padding-bottom:3px}.i{margin-bottom:10px}.i div{display:flex;justify-content:space-between}p{margin:3px 0}</style></head><body><h1>${esc(r.name)}</h1><p><b>${esc(r.role)}</b></p><p>${[r.email, r.phone, r.city, r.link].filter(Boolean).map(esc).join(' | ')}</p>${r.summary ? `<h2>Summary</h2><p>${esc(r.summary)}</p>` : ''}<h2>Skills</h2><p>${esc(r.skills)}</p>${sec('Experience', r.experience)}${sec('Projects', r.projects)}${sec('Education', r.education)}</body></html>`);
    w.document.close(); w.focus(); w.print();
  };
  const field = (k, label, type = 'text') => <label className="field">{label}<input className="input" type={type} value={r[k]} maxLength={120} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errors[k]} />{errors[k] && <span className="field-error">{errors[k]}</span>}</label>;
  const section = (k, title, place) => (
    <div className="card list"><div className="row between"><h3 style={{ fontSize: 16 }}>{title}</h3><button className="btn sm" onClick={() => set(k, [...r[k], { ...emptyExp }])}><Plus size={14} /> Add</button></div>
      {!r[k].length && <p className="muted small">Nothing added yet.</p>}
      {r[k].map((x, i) => { const up = (f) => (e) => set(k, r[k].map((y, j) => (j === i ? { ...y, [f]: e.target.value } : y))); return <div key={i} className="list-item block"><div className="grid gap-2 sm:grid-cols-2"><input className="input" aria-label={`${title} title`} placeholder="Title" value={x.title} onChange={up('title')} /><input className="input" aria-label={place} placeholder={place} value={x.place} onChange={up('place')} /><input className="input" aria-label="Years" placeholder="Years, such as 2023–2026" value={x.years} onChange={up('years')} /><button className="btn sm danger" onClick={() => set(k, r[k].filter((_, j) => j !== i))}><Trash2 size={14} /> Remove</button><textarea className="input sm:col-span-2" aria-label="Details" rows={2} placeholder="What did you do, and what was the result?" value={x.text} onChange={up('text')} /></div></div>; })}</div>);
  const view = (title, list) => list.some((x) => x.title.trim()) && <><h4>{title}</h4>{list.filter((x) => x.title.trim()).map((x, i) => <div key={i} className="mb-2"><div className="flex justify-between gap-3"><b>{x.title}</b><span>{x.years}</span></div><i>{x.place}</i><p className="whitespace-pre-line">{x.text}</p></div>)}</>;
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <div className="list min-w-0">
        <div className="card"><div className="form-grid">{field('name', 'Full name')}{field('role', 'Target role')}{field('email', 'Email', 'email')}{field('phone', 'Phone', 'tel')}{field('city', 'City')}{field('link', 'LinkedIn or GitHub', 'url')}</div><label className="field mt">Summary<textarea className="input" rows={3} maxLength={600} value={r.summary} onChange={(e) => set('summary', e.target.value)} placeholder="Who you are, what you can do, and one result you are proud of." /></label><label className="field mt">Skills, separated by commas<input className="input" maxLength={300} value={r.skills} onChange={(e) => set('skills', e.target.value)} /></label></div>
        {section('experience', 'Experience', 'Company')}{section('projects', 'Projects', 'Tools')}{section('education', 'Education', 'College')}
      </div>
      <div className="list min-w-0 xl:sticky xl:top-24">
        <div className="row wrap"><button className="btn primary" disabled={bad} onClick={print}><Printer size={15} /> Print or save as PDF</button>{bad && <span className="field-error">Correct the marked fields first.</span>}</div>
        <div className="resume"><h3>{r.name || 'Your name'}</h3><b>{r.role}</b><p>{[r.email, r.phone, r.city, r.link].filter(Boolean).join(' | ')}</p>{r.summary && <><h4>Summary</h4><p>{r.summary}</p></>}<h4>Skills</h4><p>{r.skills}</p>{view('Experience', r.experience)}{view('Projects', r.projects)}{view('Education', r.education)}</div>
        <div className="card"><h3 className="mb-2" style={{ fontSize: 16 }}>Checklist · {tips.filter(([ok]) => ok).length}/{tips.length}</h3><ul className="small m-0 list-none space-y-1.5 p-0">{tips.map(([ok, t]) => <li key={t} className={ok ? 'muted' : ''}>{ok ? '✓' : '○'} {t}</li>)}</ul></div>
      </div>
    </div>
  );
}

const Speech = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
function Interview() {
  const st = useStudent();
  const [history, setHistory] = usePersisted('interviews_v1', []);
  const [track, setTrack] = useState(interviewTracks[0]); const [count, setCount] = useState(5);
  const [run, setRun] = useState(null); // { list, i, results }
  const [answer, setAnswer] = useState(''); const [fb, setFb] = useState(null); const [sec, setSec] = useState(0); const [listening, setListening] = useState(false);
  const rec = useRef(null);
  useEffect(() => { if (!run || run.finished || fb) return undefined; const t = setInterval(() => setSec((s) => s + 1), 1000); return () => clearInterval(t); }, [run, fb]);
  useEffect(() => () => rec.current?.stop(), []);
  const start = () => { setRun({ list: shuffle(interviewQuestions.filter((q) => q.track === track)).slice(0, Number(count)), i: 0, results: [] }); setAnswer(''); setFb(null); setSec(0); };
  const q = run?.list[run.i];
  const stop = () => { rec.current?.stop(); setListening(false); };
  const submit = () => { stop(); const r = scoreAnswer(answer, q.model); setFb(r); setRun((x) => ({ ...x, results: [...x.results, { q: q.question, kind: q.kind, score: r.score, sec }] })); st.track('interview', 3); };
  const next = (skip) => {
    stop(); const results = skip ? [...run.results, { q: q.question, kind: q.kind, score: 0, sec, skipped: true }] : run.results;
    if (run.i + 1 < run.list.length) setRun({ ...run, results, i: run.i + 1 });
    else { const avg = Math.round(results.reduce((a, r) => a + r.score, 0) / results.length); setRun({ ...run, results, finished: true, avg }); setHistory((h) => [{ at: new Date().toISOString(), track, avg, n: results.length }, ...h].slice(0, 20)); }
    setAnswer(''); setFb(null); setSec(0);
  };
  const talk = () => {
    if (listening) return stop();
    const r = new Speech(); r.lang = 'en-IN'; r.continuous = true; r.onresult = (e) => { const said = [...e.results].slice(e.resultIndex).filter((x) => x.isFinal).map((x) => x[0].transcript).join(' '); if (said) setAnswer((a) => `${a} ${said}`.trim()); }; r.onend = () => setListening(false); r.onerror = () => setListening(false);
    rec.current = r; r.start(); return setListening(true);
  };
  if (!run) return (
    <><SourceNote kind="simulated">Questions come from a fixed list. Feedback compares the words of your answer with a sample answer; it cannot judge how convincing you are.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-2"><div className="card list"><h3>Start a mock interview</h3><label className="field">Interview<select className="input" value={track} onChange={(e) => setTrack(e.target.value)}>{interviewTracks.map((t) => <option key={t}>{t}</option>)}</select></label><label className="field">Questions<select className="input" value={count} onChange={(e) => setCount(e.target.value)}><option value={3}>3 questions</option><option value={4}>4 questions</option><option value={5}>5 questions</option></select></label><button className="btn primary" onClick={start}><Play size={15} /> Start</button></div>
        <div className="card"><h3 className="mb-3">Past interviews</h3>{history.length ? <div className="list">{history.map((h) => <div key={h.at} className="list-item small between"><span>{h.track}<span className="muted"> · {h.at.slice(0, 10)}</span></span><b>{h.avg}/100</b></div>)}</div> : <EmptyState icon={Mic} title="No interviews yet" />}</div></div></>);
  if (run.finished) return <div className="card"><div className="row between wrap"><h3>Interview finished</h3><b className="text-3xl">{run.avg}/100</b></div><div className="list mt">{run.results.map((r) => <div key={r.q} className="list-item small between"><span>{r.q}</span><b>{r.skipped ? 'Skipped' : `${r.score} · ${r.sec}s`}</b></div>)}</div><button className="btn primary mt" onClick={() => setRun(null)}>New interview</button></div>;
  return (
    <div className="card list max-w-4xl"><div className="row between small"><span className="muted">Question {run.i + 1} of {run.list.length} · {q.kind}</span><span>{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span></div><div className="progress"><span style={{ width: `${((run.i + 1) / run.list.length) * 100}%` }} /></div>
      <h3 className="text-xl">{q.question}</h3><p className="muted small">Tip: {q.tip}</p>
      <label className="field">Your answer<textarea className="input" rows={7} maxLength={3000} disabled={!!fb} value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
      {!fb && <div className="row wrap"><button className="btn primary" disabled={answer.trim().split(/\s+/).length < 5} onClick={submit}>Get feedback</button>{Speech && <button className="btn" aria-pressed={listening} onClick={talk}>{listening ? <><Square size={14} /> Stop</> : <><Mic size={15} /> Speak</>}</button>}<button className="btn" onClick={() => next(true)}><SkipForward size={15} /> Skip</button><button className="link-btn" onClick={() => { stop(); setRun(null); }}>End interview</button></div>}
      {Speech && !fb && <p className="muted" style={{ fontSize: 12 }}>Speak uses your browser's speech service, which may send audio to the browser maker.</p>}
      {fb && <div className="list" role="status"><div className="row between"><b>Feedback</b><b className="text-2xl">{fb.score}/100</b></div>{fb.hit.length > 0 && <p className="small"><b>Key ideas you used:</b> {fb.hit.join(', ')}</p>}{fb.missing.length > 0 && <p className="small"><b>You could add:</b> {fb.missing.join(', ')}</p>}<p className="small"><b>Length:</b> {fb.words} words. {fb.words < 30 ? 'Give more detail.' : fb.words > 160 ? 'Try to be shorter.' : 'Good length.'}</p><div className="list-item small block"><b>Sample answer</b><p className="mt-1" style={{ lineHeight: 1.6 }}>{q.model}</p></div><button className="btn primary w-fit" onClick={() => next(false)}>{run.i + 1 < run.list.length ? 'Next question' : 'See result'}</button></div>}
    </div>
  );
}

export default function CareerStudio() {
  const [tab, setTab] = useTabParam(['portfolio', 'resume', 'interview']);
  const [toast, setToast] = useState('');
  return (
    <><PageHead title="Career Studio" subtitle="Show your work, write your resume and practise interviews" />
      <TabBar tabs={[['portfolio', 'Portfolio', Briefcase], ['resume', 'Resume builder', FileUser], ['interview', 'Mock interview', Mic]]} value={tab} onChange={setTab} />
      {tab === 'portfolio' && <Portfolio onToast={setToast} />}{tab === 'resume' && <Resume onToast={setToast} />}{tab === 'interview' && <Interview />}
      <Toast message={toast} onDone={() => setToast('')} /></>
  );
}
