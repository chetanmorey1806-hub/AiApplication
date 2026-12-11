import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Play, Pause, ChevronLeft, ChevronRight, CheckCircle2, Circle, Bookmark, BookmarkCheck, Download, FileText, Bot, Send, Lock, Terminal, Database } from 'lucide-react';
import { useStudent } from '../../context/StudentStore.jsx';
import { findLesson, lessonContent } from '../../data/studentData.js';
import { reply } from '../../modules/ai-tutor/tutorEngine.js';
import { datasets, downloadText } from '../../modules/data-analytics/datasets.js';
import { typeIcon } from './CourseDetail.jsx';
import { Toast } from '../../components/common/ui.jsx';

function VideoPlayer({ lesson, onEnd }) {
  const total = lesson.minutes * 60;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  useEffect(() => { setT(0); setPlaying(false); }, [lesson.id]);
  useEffect(() => {
    if (!playing) return;
    // Demo player: time advances 30× faster so you can see completion. Replace with <video src={resource.url}>.
    const iv = setInterval(() => setT((x) => {
      const n = Math.min(total, x + 30 * speed);
      if (n >= total) { setPlaying(false); onEnd(); }
      return n;
    }), 1000);
    return () => clearInterval(iv);
  }, [playing, speed, total, onEnd]);
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  return (
    <div className="st-player">
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 30%, rgba(168,85,247,.35), transparent 60%), radial-gradient(circle at 80% 70%, rgba(99,102,241,.3), transparent 55%)' }} />
      <div style={{ position: 'absolute', top: 18, left: 20, color: '#fff', zIndex: 2 }}><div className="small" style={{ opacity: .7 }}>Now playing</div><b>{lesson.title}</b></div>
      <button className="big-play" onClick={() => setPlaying(!playing)}>{playing ? <Pause size={30} /> : <Play size={30} style={{ marginLeft: 4 }} />}</button>
      <div className="bar">
        <button onClick={() => setPlaying(!playing)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
        <span>{fmt(t)}</span>
        <div className="track" style={{ cursor: 'pointer' }} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setT(((e.clientX - r.left) / r.width) * total); }}><span style={{ width: `${(t / total) * 100}%` }} /></div>
        <span>{fmt(total)}</span>
        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} style={{ background: 'rgba(0,0,0,.4)', color: '#fff', border: 'none', borderRadius: 6, padding: '2px 4px' }}>
          {[0.75, 1, 1.25, 1.5, 2].map((s) => <option key={s} value={s}>{s}×</option>)}
        </select>
      </div>
    </div>
  );
}

export default function LessonLearning() {
  const { id } = useParams();
  const navigate = useNavigate();
  const st = useStudent();
  const found = findLesson(id);
  const [tab, setTab] = useState('overview');
  const [note, setNote] = useState('');
  const [toast, setToast] = useState('');
  const [chat, setChat] = useState([]);
  const [ask, setAsk] = useState('');
  const noteTimer = useRef(null);

  useEffect(() => { if (found) setNote(st.notes[found.lesson.id] || ''); setChat([]); setTab('overview'); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!found) return <div className="card empty">Lesson not found. <Link to="/student/courses">Back to courses</Link></div>;
  const { lesson, course, module, prev, next } = found;
  const enrolled = st.isEnrolled(course.id);
  const isFirst = course.modules[0].lessons[0].id === lesson.id;

  if (!enrolled && !isFirst) {
    return (
      <div className="card empty" style={{ padding: 50 }}>
        <Lock size={40} color="var(--primary)" />
        <h3 style={{ margin: '12px 0 6px' }}>Enroll to unlock this lesson</h3>
        <p className="small">{course.title} · {lesson.title}</p>
        <div className="row mt" style={{ justifyContent: 'center' }}>
          <button className="btn primary" onClick={() => st.enroll(course.id)}>Enroll Now</button>
          <Link className="btn" to={`/student/courses/${course.id}`}>Course details</Link>
        </div>
      </div>
    );
  }

  const content = lessonContent(course, module, lesson);
  const done = st.isDone(lesson.id);
  const progress = st.progressOf(course);
  const Icon = typeIcon[lesson.type];

  const complete = () => {
    if (!done) st.toggleLesson(lesson);
    setToast(next ? 'Lesson completed! Moving to next lesson…' : 'Course completed! 🎉');
    if (next) setTimeout(() => navigate(`/student/lessons/${next.id}`), 900);
  };
  const onNote = (v) => {
    setNote(v);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => st.saveNote(lesson.id, v), 500);
  };
  const sendAsk = (e) => {
    e.preventDefault();
    if (!ask.trim()) return;
    const q = ask;
    setChat((c) => [...c, { role: 'user', text: q }, { role: 'ai', ...reply(`${q} ${course.title}`, st.prefs.language) }]);
    setAsk('');
  };
  const isSql = /SQL/i.test(course.title);
  const isPy = /Python|Pandas|NumPy|Matplotlib|Seaborn|Statistics|Machine|ML|Deep|NLP|Vision/i.test(course.title);

  return (
    <>
      <div className="row between wrap" style={{ marginBottom: 14 }}>
        <Link to={`/student/courses/${course.id}`} className="muted small row" style={{ gap: 4 }}><ChevronLeft size={16} /> {course.title}</Link>
        <div className="row small muted" style={{ minWidth: 220 }}><span>Course progress</span><div className="progress" style={{ flex: 1 }}><span style={{ width: `${progress}%` }} /></div><b style={{ color: 'var(--text)' }}>{progress}%</b></div>
      </div>

      <div className="grid g-main">
        <div style={{ minWidth: 0 }}>
          {lesson.type === 'video' ? (
            <VideoPlayer lesson={lesson} onEnd={() => { if (!st.isDone(lesson.id)) st.toggleLesson(lesson); setToast('Video finished – lesson marked complete'); }} />
          ) : (
            <div className="st-doc">
              <div className="row" style={{ marginBottom: 14 }}><Icon size={22} color="var(--primary)" /><b>{lesson.type === 'pdf' ? 'Reading – Theory & Examples' : 'Practical Exercise'}</b></div>
              <h3>Key ideas</h3>
              <ul>{content.points.map((p) => <li key={p}>{p}</li>)}</ul>
              <h3>Example</h3>
              <pre>{content.code}</pre>
              {lesson.type === 'practice' && (
                <>
                  <h3>Your task</h3>
                  <p>Modify the example above for a dataset of your choice and run it in the lab. Then mark this lesson complete.</p>
                  <div className="row mt">
                    {(isPy || !isSql) && <Link to="/student/python-lab" className="btn primary"><Terminal size={16} /> Open Python Lab</Link>}
                    {isSql && <Link to="/student/sql-lab" className="btn primary"><Database size={16} /> Open SQL Lab</Link>}
                  </div>
                </>
              )}
            </div>
          )}

          <div className="row between wrap mt">
            <div>
              <div className="muted small">Module {module.id}: {module.title}</div>
              <h2 style={{ fontSize: 22, marginTop: 4 }}>{lesson.title}</h2>
            </div>
            <div className="row wrap">
              <button className="btn sm" onClick={() => { st.toggleBookmark(lesson.id); setToast(st.bookmarks.includes(lesson.id) ? 'Bookmark removed' : 'Lesson bookmarked'); }}>
                {st.bookmarks.includes(lesson.id) ? <BookmarkCheck size={15} color="var(--primary)" /> : <Bookmark size={15} />} Bookmark
              </button>
              {done
                ? <button className="btn sm success" onClick={() => st.toggleLesson(lesson)}><CheckCircle2 size={15} /> Completed</button>
                : <button className="btn sm primary" onClick={complete}><CheckCircle2 size={15} /> Mark as complete</button>}
            </div>
          </div>

          <div className="tabs mt" style={{ marginBottom: 14 }}>
            {[['overview', 'Overview'], ['notes', 'My Notes'], ['resources', 'Resources'], ['ai', 'Ask AI']].map(([k, l]) => (
              <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>

          {tab === 'overview' && (
            <div className="card" style={{ lineHeight: 1.7 }}>
              <p>{content.overview}</p>
              <p className="mt" style={{ padding: 14, borderRadius: 12, background: 'var(--card-2)', border: '1px solid var(--border)' }}>🇮🇳 {content.marathi}</p>
              <p className="muted mt">{content.summary}</p>
            </div>
          )}
          {tab === 'notes' && (
            <div className="card">
              <textarea className="input" rows={8} value={note} onChange={(e) => onNote(e.target.value)} placeholder="Write your notes for this lesson… (saved automatically)" />
              <div className="muted small" style={{ marginTop: 8 }}>Notes are saved automatically.</div>
            </div>
          )}
          {tab === 'resources' && (
            <div className="card list">
              {[
                [`${lesson.title} – Notes.txt`, 'Lesson summary + your notes', () => downloadText(`${lesson.title} - Notes.txt`, [`${course.title} › ${module.title} › ${lesson.title}`, '', content.overview, '', 'Key points:', ...content.points.map((p) => `- ${p}`), '', 'Example:', content.code || '', '', 'My notes:', note || '(none yet)'].join('\n'), 'text/plain')],
                [`${module.title} – cheat sheet.txt`, 'Key ideas & example code', () => downloadText(`${module.title} - cheat sheet.txt`, [`${module.title} cheat sheet`, '', ...content.points.map((p) => `• ${p}`), '', content.code || ''].join('\n'), 'text/plain')],
                ...datasets.slice(0, 2).map((d) => [d.file, d.description, () => downloadText(d.file, d.csv)]),
              ].map(([n, desc, fn]) => (
                <div key={n} className="list-item"><FileText size={18} color="var(--primary)" /><div className="small" style={{ flex: 1, minWidth: 0 }}><b>{n}</b><div className="muted">{desc}</div></div>
                  <button className="btn sm" onClick={() => { fn(); setToast(`Downloaded ${n}`); }} aria-label={`Download ${n}`}><Download size={14} /></button></div>
              ))}
            </div>
          )}
          {tab === 'ai' && (
            <div className="card">
              <div className="list" style={{ marginBottom: 12 }}>
                {!chat.length && <p className="muted small">Ask anything about "{lesson.title}". The simulated tutor answers from the lesson library.</p>}
                {chat.map((m, i) => <div key={i} className={`msg ${m.role}`} style={{ maxWidth: '90%' }}>{m.text}{m.code && <pre>{m.code}</pre>}</div>)}
              </div>
              <form className="chat-input" onSubmit={sendAsk}>
                <input className="input" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="e.g. Explain this with a simple example" />
                <button className="btn primary"><Send size={16} /></button>
              </form>
              <Link to="/student/ai-tutor" className="muted small row mt" style={{ gap: 4 }}><Bot size={14} /> Open full AI Tutor</Link>
            </div>
          )}

          <div className="row between mt">
            <button className="btn" disabled={!prev} onClick={() => navigate(`/student/lessons/${prev.id}`)}><ChevronLeft size={16} /> Previous</button>
            <button className="btn primary" disabled={!next} onClick={() => navigate(`/student/lessons/${next.id}`)}>Next lesson <ChevronRight size={16} /></button>
          </div>
        </div>

        <div className="card" style={{ alignSelf: 'start', position: 'sticky', top: 80, maxHeight: 'calc(100vh - 100px)', overflowY: 'auto', padding: 14 }}>
          <h3 style={{ fontSize: 16, padding: '4px 6px 12px' }}>Course Content</h3>
          {course.modules.map((m) => (
            <div key={m.id} style={{ marginBottom: 10 }}>
              <div className="small" style={{ fontWeight: 600, padding: '6px' }}>{m.id}. {m.title}</div>
              {m.lessons.map((l) => {
                const I = typeIcon[l.type];
                return (
                  <div key={l.id} className={`st-acc-item ${l.id === lesson.id ? 'current' : ''}`} style={{ borderTop: 'none', borderRadius: 10, padding: '9px 10px' }} onClick={() => navigate(`/student/lessons/${l.id}`)}>
                    {st.isDone(l.id) ? <CheckCircle2 size={16} color="var(--success)" /> : <Circle size={16} className="muted" />}
                    <span className="small" style={{ flex: 1 }}>{l.title}</span>
                    <I size={14} className="muted" />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
