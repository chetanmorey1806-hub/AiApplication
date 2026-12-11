import { useNavigate } from 'react-router-dom';
import { Star, Clock } from 'lucide-react';
import { useStudent } from '../../context/StudentStore.jsx';

const levelCls = { Beginner: 'green', Intermediate: 'yellow', Advanced: 'red' };

export function CourseThumb({ course, onClick, height = 150, showTitle = true }) {
  return (
    <div className="st-thumb" style={{ background: course.gradient, height }} onClick={onClick}>
      {showTitle && <div className="ttl">{course.title}</div>}
      <div className="art">{course.icon}</div>
      <span className="chip-l">{course.category === 'Data Analytics' ? 'Data Analytics' : 'Artificial Intelligence'}</span>
      <span className="chip-r"><Star size={12} fill="#fbbf24" color="#fbbf24" /> {course.rating}</span>
    </div>
  );
}

export default function CourseCard({ course }) {
  const navigate = useNavigate();
  const st = useStudent();
  const enrolled = st.isEnrolled(course.id);
  const progress = st.progressOf(course);
  const open = () => navigate(`/student/courses/${course.id}`);

  return (
    <div className="st-course">
      <CourseThumb course={course} onClick={open} />
      <div className="st-course-body">
        <div className="row between">
          <span className={`badge ${levelCls[course.level]}`}>{course.level}</span>
          <span className="muted small row" style={{ gap: 4 }}><Clock size={13} /> {course.hours} hours</span>
        </div>
        <h3 style={{ cursor: 'pointer' }} onClick={open}>{course.title}</h3>
        <p>{course.description}</p>
        {enrolled && (
          <div>
            <div className="row between small muted" style={{ marginBottom: 6 }}><span>Progress</span><b style={{ color: 'var(--text)' }}>{progress}%</b></div>
            <div className="progress"><span style={{ width: `${progress}%` }} /></div>
          </div>
        )}
        <div className="st-tags">{course.tags.map((t) => <span key={t} className="st-tag">{t}</span>)}</div>
        {enrolled ? (
          <button className="btn" onClick={() => navigate(`/student/lessons/${st.nextLessonOf(course).id}`)}>
            {progress === 100 ? 'Review Course' : progress === 0 ? 'Start Learning' : 'Continue Learning'}
          </button>
        ) : (
          <button className="btn primary" onClick={() => { st.enroll(course.id); navigate(`/student/courses/${course.id}`); }}>Enroll Now</button>
        )}
      </div>
    </div>
  );
}
