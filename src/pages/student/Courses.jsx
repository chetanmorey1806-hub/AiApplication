import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Plus, ArrowLeft } from 'lucide-react';
import CourseCard from '../../components/student/CourseCard.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { studentCourses } from '../../data/studentData.js';

const cats = ['All', 'Data Analytics', 'Artificial Intelligence'];
const levels = ['All levels', 'Beginner', 'Intermediate', 'Advanced'];

export default function Courses() {
  const st = useStudent();
  const [params, setParams] = useSearchParams();
  const explore = params.get('view') === 'explore';
  const [q, setQ] = useState(params.get('q') || '');
  const [cat, setCat] = useState('All');
  const [level, setLevel] = useState('All levels');
  const [status, setStatus] = useState('All');

  const list = useMemo(() => studentCourses.filter((c) => {
    if (c.status !== 'Published') return false;
    const enrolled = st.isEnrolled(c.id);
    if (explore ? enrolled : !enrolled) return false;
    if (cat !== 'All' && c.category !== cat) return false;
    if (level !== 'All levels' && c.level !== level) return false;
    const p = st.progressOf(c);
    if (!explore && status === 'In Progress' && (p === 0 || p === 100)) return false;
    if (!explore && status === 'Completed' && p !== 100) return false;
    if (!explore && status === 'Not Started' && p !== 0) return false;
    return (c.title + c.topics + c.description).toLowerCase().includes(q.toLowerCase());
  }), [st, explore, cat, level, status, q]);

  const setView = (v) => { const p = new URLSearchParams(params); v ? p.set('view', v) : p.delete('view'); setParams(p); };

  return (
    <>
      <div className="page-head">
        <div>
          {explore && <button className="btn sm" style={{ marginBottom: 10 }} onClick={() => setView(null)}><ArrowLeft size={14} /> My Courses</button>}
          <h2>{explore ? 'Explore New Courses' : 'My Courses'}</h2>
          <p>{explore ? 'Enroll in a new course to add it to your learning path' : `${studentCourses.filter((c) => st.isEnrolled(c.id)).length} enrolled courses`}</p>
        </div>
        <div className="row wrap">
          <div className="search" style={{ width: 240 }}><input placeholder="Search courses..." value={q} onChange={(e) => setQ(e.target.value)} /><Search size={16} /></div>
          {!explore && <button className="btn primary" onClick={() => setView('explore')}><Plus size={16} /> Explore New Courses</button>}
        </div>
      </div>

      <div className="row between wrap" style={{ marginBottom: 20, gap: 12 }}>
        <div className="row wrap" style={{ gap: 8 }}>
          {cats.map((c) => (
            <button key={c} className="chip" onClick={() => setCat(c)}
              style={cat === c ? { background: 'var(--primary)', color: '#fff', borderColor: 'var(--primary)' } : undefined}>{c}</button>
          ))}
        </div>
        <div className="row wrap">
          {!explore && (
            <select className="input" style={{ width: 150 }} value={status} onChange={(e) => setStatus(e.target.value)}>
              {['All', 'In Progress', 'Completed', 'Not Started'].map((s) => <option key={s}>{s}</option>)}
            </select>
          )}
          <select className="input" style={{ width: 150 }} value={level} onChange={(e) => setLevel(e.target.value)}>
            {levels.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="st-courses">
        {list.map((c) => <CourseCard key={c.id} course={c} />)}
      </div>
      {!list.length && (
        <div className="card empty">
          {explore ? 'No more courses match your filters.' : 'No enrolled courses match your filters.'}
          {!explore && <div className="mt"><button className="btn primary" onClick={() => setView('explore')}>Explore New Courses</button></div>}
        </div>
      )}
    </>
  );
}
