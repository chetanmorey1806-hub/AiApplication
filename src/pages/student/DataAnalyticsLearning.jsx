import { Link, Navigate, useParams } from 'react-router-dom';
import { Download, FileSpreadsheet, Dumbbell, FolderKanban, ClipboardCheck } from 'lucide-react';
import TopicHub from '../../modules/courses/TopicHub.jsx';
import TopicDetail from '../../modules/courses/TopicDetail.jsx';
import { analyticsTopics } from '../../modules/data-analytics/topics.js';
import { datasets, downloadText } from '../../modules/data-analytics/datasets.js';

const base = '/student/data-analytics';

export default function DataAnalyticsLearning() {
  const { topicId } = useParams();
  if (topicId) {
    const topic = analyticsTopics.find((t) => t.id === topicId);
    if (!topic) return <Navigate to={base} replace />;
    return <TopicDetail topic={topic} topics={analyticsTopics} basePath={base} moduleName="Data Analytics" />;
  }
  return (
    <TopicHub
      title="Data Analytics Learning"
      subtitle="Excel, SQL, MySQL, Statistics, data cleaning, visualization and Power BI – notes, examples and exercises"
      topics={analyticsTopics}
      basePath={base}
    >
      <div className="st-section-title"><h3>Sample datasets</h3><Link to="/student/data-analyzer" className="small" style={{ color: 'var(--primary)' }}>Open Data Analyzer →</Link></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {datasets.map((d) => (
          <div key={d.id} className="card flex flex-col gap-2">
            <FileSpreadsheet size={22} color="var(--primary)" />
            <b>{d.name}</b>
            <p className="muted small flex-1">{d.description}</p>
            <div className="flex flex-wrap gap-2">
              <button className="btn sm" onClick={() => downloadText(d.file, d.csv)}><Download size={14} /> CSV</button>
              <Link className="btn sm" to={`/student/data-analyzer?dataset=${d.id}`}>Analyze</Link>
            </div>
          </div>
        ))}
      </div>
      <div className="st-section-title"><h3>Keep practising</h3></div>
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          [Dumbbell, 'Practical exercises', 'Hands-on tasks for Excel, SQL, Python, statistics and Power BI', '/student/exercises'],
          [ClipboardCheck, 'Quizzes', 'Timed topic tests with instant scoring', '/student/quizzes'],
          [FolderKanban, 'Projects', 'Portfolio projects with real datasets', '/student/projects'],
        ].map(([Icon, t, d, to]) => (
          <Link key={to} to={to} className="card hover-lift row" style={{ alignItems: 'flex-start' }}>
            <span className="icon-tile" style={{ background: 'var(--card-2)', color: 'var(--primary)' }}><Icon size={20} /></span>
            <div><b>{t}</b><p className="muted small mt-1">{d}</p></div>
          </Link>
        ))}
      </div>
    </TopicHub>
  );
}
