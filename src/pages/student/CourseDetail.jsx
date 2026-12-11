import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { PlayCircle, FileText, Code2, CheckCircle2, Lock, ChevronDown, ChevronLeft, Clock, Users, Star, BookOpen, Award, Check } from 'lucide-react';
import { CourseThumb } from '../../components/student/CourseCard.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { studentCourses } from '../../data/studentData.js';
import { initials } from '../../utils/format.js';

export const typeIcon = { video: PlayCircle, pdf: FileText, practice: Code2 };
const reviews = [
  { name: 'Sneha Joshi', rating: 5, text: 'Very clear explanations and the practice exercises really helped.' },
  { name: 'Omkar Shinde', rating: 4, text: 'Great course. The Marathi explanations from the AI Tutor were a bonus!' },
];

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const st = useStudent();
  const course = studentCourses.find((c) => c.id === Number(id));
  const [open, setOpen] = useState(() => new Set([1]));
  if (!course) return <div className="card empty">Course not found. <Link to="/student/courses">Back to courses</Link></div>;

  const enrolled = st.isEnrolled(course.id);
  const progress = st.progressOf(course);
  const lessons = course.modules.flatMap((m) => m.lessons);
  const doneCount = lessons.filter((l) => st.isDone(l.id)).length;
  const totalMin = lessons.reduce((s, l) => s + l.minutes, 0);
  const next = st.nextLessonOf(course);
  const toggle = (mid) => setOpen((s) => { const n = new Set(s); n.has(mid) ? n.delete(mid) : n.add(mid); return n; });
  const openLesson = (l, i) => { if (enrolled || i === 0) navigate(`/student/lessons/${l.id}`); };

  return (
    <>
      <Link to="/student/courses" className="muted small row" style={{ gap: 4, marginBottom: 14 }}><ChevronLeft size={16} /> My Courses</Link>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(260px,1fr)', gap: 0 }}>
          <div style={{ padding: 28 }}>
            <div className="row wrap" style={{ marginBottom: 12 }}>
              <span className="badge blue">{course.category}</span>
              <span className={`badge ${course.level === 'Beginner' ? 'green' : course.level === 'Intermediate' ? 'yellow' : 'red'}`}>{course.level}</span>
            </div>
            <h2 style={{ fontSize: 30 }}>{course.title}</h2>
            <p className="muted" style={{ margin: '10px 0 18px', lineHeight: 1.6 }}>{course.description}</p>
            <div className="row wrap muted small" style={{ gap: 18 }}>
              <span className="row" style={{ gap: 5 }}><Star size={15} fill="#fbbf24" color="#fbbf24" /> {course.rating} rating</span>
              <span className="row" style={{ gap: 5 }}><Users size={15} /> {course.students} students</span>
              <span className="row" style={{ gap: 5 }}><Clock size={15} /> {course.hours} hours</span>
              <span className="row" style={{ gap: 5 }}><BookOpen size={15} /> {lessons.length} lessons</span>
              <span className="row" style={{ gap: 5 }}><Award size={15} /> Certificate</span>
            </div>
            <div className="row wrap mt" style={{ gap: 14 }}>
              {enrolled ? (
                <>
                  <button className="btn primary" onClick={() => navigate(`/student/lessons/${next.id}`)}><PlayCircle size={16} /> {progress === 0 ? 'Start course' : progress === 100 ? 'Review course' : 'Continue learning'}</button>
                  <div style={{ minWidth: 200, flex: 1 }}>
                    <div className="row between small muted" style={{ marginBottom: 6 }}><span>{doneCount}/{lessons.length} lessons</span><b style={{ color: 'var(--text)' }}>{progress}%</b></div>
                    <div className="progress"><span style={{ width: `${progress}%` }} /></div>
                  </div>
                </>
              ) : (
                <button className="btn primary" onClick={() => st.enroll(course.id)}>Enroll Now – Free with your plan</button>
              )}
            </div>
          </div>
          <CourseThumb course={course} height="100%" />
        </div>
      </div>

      <div className="grid g-main mt">
        <div>
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>What you'll learn</h3>
            <div className="grid g-2" style={{ gap: 10 }}>
              {course.outcomes.map((o) => <div key={o} className="row small" style={{ alignItems: 'flex-start' }}><Check size={16} color="var(--success)" style={{ flexShrink: 0 }} /> {o}</div>)}
            </div>
          </div>

          <div className="st-section-title"><h3>Course Content</h3><span className="muted small">{course.modules.length} modules · {lessons.length} lessons · {Math.round(totalMin / 60 * 10) / 10} h</span></div>
          {course.modules.map((m, mi) => (
            <div key={m.id} className="st-accordion">
              <div className="st-acc-head" onClick={() => toggle(m.id)}>
                <b className="small">Module {m.id}: {m.title}</b>
                <span className="row muted small">{m.lessons.filter((l) => st.isDone(l.id)).length}/{m.lessons.length} <ChevronDown size={16} style={{ transform: open.has(m.id) ? 'rotate(180deg)' : 'none' }} /></span>
              </div>
              {open.has(m.id) && m.lessons.map((l, li) => {
                const I = typeIcon[l.type];
                const idx = mi * 3 + li;
                const locked = !enrolled && idx !== 0;
                return (
                  <div key={l.id} className={`st-acc-item ${locked ? 'locked' : ''}`} onClick={() => openLesson(l, idx)}>
                    {st.isDone(l.id) ? <CheckCircle2 size={18} color="var(--success)" /> : <I size={18} className="muted" />}
                    <span style={{ flex: 1 }}>{l.title}</span>
                    {!enrolled && idx === 0 && <span className="badge green">Preview</span>}
                    <span className="muted small">{l.minutes} min</span>
                    {locked && <Lock size={14} className="muted" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="list" style={{ alignSelf: 'start' }}>
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Your Trainer</h3>
            <div className="row"><div className="avatar">{initials(course.trainer)}</div><div><b>{course.trainer}</b><div className="muted small">Senior {course.category} Trainer</div></div></div>
            <p className="muted small" style={{ marginTop: 12, lineHeight: 1.6 }}>8+ years of industry experience. Reviews your projects and assignments personally.</p>
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Student Reviews</h3>
            <div className="list">
              {reviews.map((r) => (
                <div key={r.name}>
                  <div className="row between small"><b>{r.name}</b><span className="row" style={{ gap: 2 }}>{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={12} fill="#fbbf24" color="#fbbf24" />)}</span></div>
                  <p className="muted small" style={{ marginTop: 4 }}>{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
