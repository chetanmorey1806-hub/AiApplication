import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import VerifyCertificate from './pages/VerifyCertificate.jsx';
import Landing from './pages/public/Landing.jsx';
import Register from './pages/public/Register.jsx';
import ForgotPassword from './pages/public/ForgotPassword.jsx';
import StudentLayout from './components/student/StudentLayout.jsx';
import PythonLab from './pages/student/PythonLab.jsx';
import SqlLab from './pages/student/SqlLab.jsx';
import StudentAssignments from './pages/student/Assignments.jsx';
import StudentProfile from './pages/student/Profile.jsx';
import LessonLearning from './pages/student/LessonLearning.jsx';

import StudentDashboard from './pages/student/Dashboard.jsx';
import Courses from './pages/student/Courses.jsx';
import CourseDetail from './pages/student/CourseDetail.jsx';
import AITutor from './pages/student/AITutor.jsx';
import DataAnalyzer from './pages/student/DataAnalyzer.jsx';
import Quizzes from './pages/student/Quizzes.jsx';
import Projects from './pages/student/Projects.jsx';
import Certificates from './pages/student/Certificates.jsx';
import ProgressPage from './pages/student/Progress.jsx';

import { TrainerStoreProvider } from './context/TrainerStore.jsx';
import TrainerDashboard from './pages/trainer/Dashboard.jsx';
import TrainerCourses from './pages/trainer/MyCourses.jsx';
import CreateCourse from './pages/trainer/CreateCourse.jsx';
import Modules from './pages/trainer/Modules.jsx';
import Lessons from './pages/trainer/Lessons.jsx';
import TrainerStudents from './pages/trainer/Students.jsx';
import TrainerBatches from './pages/trainer/Batches.jsx';
import Assignments from './pages/trainer/Assignments.jsx';
import Submissions from './pages/trainer/Submissions.jsx';
import QuizManagement from './pages/trainer/QuizManagement.jsx';
import ProjectReviews from './pages/trainer/ProjectReviews.jsx';
import TrainerReports from './pages/trainer/Reports.jsx';
import TrainerProfile from './pages/trainer/Profile.jsx';

import { AdminStoreProvider } from './context/AdminStore.jsx';
import AdminDashboard from './pages/admin/Dashboard.jsx';
import AdminUsers from './pages/admin/Users.jsx';
import AdminStudents from './pages/admin/Students.jsx';
import AdminTrainers from './pages/admin/Trainers.jsx';
import AdminCourses from './pages/admin/Courses.jsx';
import AdminCategories from './pages/admin/Categories.jsx';
import AdminModules from './pages/admin/Modules.jsx';
import AdminLessons from './pages/admin/Lessons.jsx';
import AdminBatches from './pages/admin/Batches.jsx';
import AdminEnrollments from './pages/admin/Enrollments.jsx';
import AdminAssignments from './pages/admin/Assignments.jsx';
import AdminProjects from './pages/admin/Projects.jsx';
import AdminCertificates from './pages/admin/Certificates.jsx';
import AdminSubscriptions from './pages/admin/Subscriptions.jsx';
import AdminPayments from './pages/admin/Payments.jsx';
import AdminReports from './pages/admin/Reports.jsx';
import AdminSettings from './pages/admin/Settings.jsx';

function RequireRole({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={`/${user.role}`} replace />;
  return children;
}

export default function App() {
  const { user, loading } = useAuth();

  // Wait for the saved Supabase session before deciding where to route.
  if (loading) return <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }} className="muted">Loading…</div>;

  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${user.role}`} replace /> : <Landing />} />
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={`/${user.role}`} replace /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify" element={<VerifyCertificate />} />

      <Route path="/student" element={<RequireRole role="student"><StudentLayout /></RequireRole>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:id" element={<CourseDetail />} />
        <Route path="lessons/:id" element={<LessonLearning />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="ai-tutor" element={<AITutor />} />
        <Route path="data-analyzer" element={<DataAnalyzer />} />
        <Route path="python-lab" element={<PythonLab />} />
        <Route path="sql-lab" element={<SqlLab />} />
        <Route path="coding-lab" element={<Navigate to="/student/python-lab" replace />} />
        <Route path="quizzes" element={<Quizzes />} />
        <Route path="assignments" element={<StudentAssignments />} />
        <Route path="projects" element={<Projects />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      <Route path="/trainer" element={<RequireRole role="trainer"><TrainerStoreProvider><Layout /></TrainerStoreProvider></RequireRole>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TrainerDashboard />} />
        <Route path="my-courses" element={<TrainerCourses />} />
        <Route path="create-course" element={<CreateCourse />} />
        <Route path="modules" element={<Modules />} />
        <Route path="lessons" element={<Lessons />} />
        <Route path="students" element={<TrainerStudents />} />
        <Route path="batches" element={<TrainerBatches />} />
        <Route path="assignments" element={<Assignments />} />
        <Route path="submissions" element={<Submissions />} />
        <Route path="quiz-management" element={<QuizManagement />} />
        <Route path="project-reviews" element={<ProjectReviews />} />
        <Route path="reports" element={<TrainerReports />} />
        <Route path="profile" element={<TrainerProfile />} />
      </Route>

      <Route path="/admin" element={<RequireRole role="admin"><AdminStoreProvider><Layout /></AdminStoreProvider></RequireRole>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="trainers" element={<AdminTrainers />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="modules" element={<AdminModules />} />
        <Route path="lessons" element={<AdminLessons />} />
        <Route path="batches" element={<AdminBatches />} />
        <Route path="enrollments" element={<AdminEnrollments />} />
        <Route path="assignments" element={<AdminAssignments />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="certificates" element={<AdminCertificates />} />
        <Route path="subscriptions" element={<AdminSubscriptions />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? `/${user.role}` : '/'} replace />} />
    </Routes>
  );
}
