import AppRoutes from './routes/AppRoutes.jsx';
import { ErrorBoundary } from './components/common/Feedback.jsx';

export default function App() {
  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  );
}
