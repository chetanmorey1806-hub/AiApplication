import { Navigate, useParams } from 'react-router-dom';
import TopicHub from '../../modules/courses/TopicHub.jsx';
import TopicDetail from '../../modules/courses/TopicDetail.jsx';
import { aiTopics } from '../../modules/ai-learning/topics.js';

const base = '/student/ai-learning';

export default function AILearning() {
  const { topicId } = useParams();
  if (topicId) {
    const topic = aiTopics.find((t) => t.id === topicId);
    if (!topic) return <Navigate to={base} replace />;
    return <TopicDetail topic={topic} topics={aiTopics} basePath={base} moduleName="AI Learning" />;
  }
  return (
    <TopicHub
      title="AI Learning"
      subtitle="From AI basics to Generative AI, agents and RAG – theory, examples and practice for every topic"
      topics={aiTopics}
      basePath={base}
    />
  );
}
