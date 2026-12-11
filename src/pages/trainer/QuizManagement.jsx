import QuizManager from '../../modules/quizzes/QuizManager.jsx';
import { useTrainer } from '../../context/TrainerStore.jsx';

export default function QuizManagement() {
  const store = useTrainer();
  return <QuizManager store={store} courseTitles={store.courses.map((c) => c.title)} />;
}
