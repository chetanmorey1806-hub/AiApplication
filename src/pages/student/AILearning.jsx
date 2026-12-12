import { Navigate, useParams } from 'react-router-dom';
import TopicHub from '../../modules/courses/TopicHub.jsx';
import TopicDetail from '../../modules/courses/TopicDetail.jsx';
import { aiTopics as builtIn } from '../../modules/ai-learning/topics.js';
import { toTopic } from '../../modules/ai-learning/sharedTopics.js';
import { useShared } from '../../services/sharedContent.js';

const base = '/student/ai-learning';

export default function AILearning() {
  const { topicId } = useParams();
  const { modules } = useShared();
  const aiTopics = [...builtIn, ...modules.filter((m) => m.status === 'Approved').map(toTopic)];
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
