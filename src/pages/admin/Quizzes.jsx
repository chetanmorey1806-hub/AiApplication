import QuizManager from '../../modules/quizzes/QuizManager.jsx';
import { useAdmin } from '../../context/AdminStore.jsx';

export default function AdminQuizzes() {
  const store = useAdmin();
  return <QuizManager store={store} courseTitles={store.courses.map((c) => c.title)} subtitle="Create, edit, publish and remove quizzes across all courses" />;
}
