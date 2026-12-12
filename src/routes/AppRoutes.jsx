import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth, homeFor } from '../context/AuthContext.jsx';
import { Loader } from '../components/common/Feedback.jsx';
import RequireRole, { GuestOnly } from './RequireRole.jsx';
import { AdminStoreProvider } from '../context/AdminStore.jsx';
import { TrainerStoreProvider } from '../context/TrainerStore.jsx';

// Every page is code-split so the first load stays small.
const p = (load) => lazy(load);
const DashboardLayout = p(() => import('../components/layout/DashboardLayout.jsx'));
const StudentLayout = p(() => import('../components/layout/StudentLayout.jsx'));

const Landing = p(() => import('../pages/public/Landing.jsx'));
const VerifyCertificate = p(() => import('../pages/public/VerifyCertificate.jsx'));
const Login = p(() => import('../pages/auth/Login.jsx'));
const Register = p(() => import('../pages/auth/Register.jsx'));
const ForgotPassword = p(() => import('../pages/auth/ForgotPassword.jsx'));

const student = {
  dashboard: p(() => import('../pages/student/Dashboard.jsx')),
  courses: p(() => import('../pages/student/Courses.jsx')),
  'courses/:id': p(() => import('../pages/student/CourseDetail.jsx')),
  'lessons/:id': p(() => import('../pages/student/LessonLearning.jsx')),
  'ai-learning': p(() => import('../pages/student/AILearning.jsx')),
  'ai-learning/:topicId': p(() => import('../pages/student/AILearning.jsx')),
  'data-analytics': p(() => import('../pages/student/DataAnalyticsLearning.jsx')),
  'data-analytics/:topicId': p(() => import('../pages/student/DataAnalyticsLearning.jsx')),
  'theory-examples': p(() => import('../pages/student/TheoryExamples.jsx')),
  exercises: p(() => import('../pages/student/PracticalExercises.jsx')),
  'ai-tutor': p(() => import('../pages/student/AITutor.jsx')),
  'data-analyzer': p(() => import('../pages/student/DataAnalyzer.jsx')),
  'excel-practice': p(() => import('../pages/student/ExcelPractice.jsx')),
  'sql-practice': p(() => import('../pages/student/SqlLab.jsx')),
  'python-practice': p(() => import('../pages/student/PythonLab.jsx')),
  'power-bi': p(() => import('../pages/student/PowerBILearning.jsx')),
  'ai-tools': p(() => import('../pages/student/AITools.jsx')),
  'ai-tools/:toolId': p(() => import('../pages/student/AITools.jsx')),
  'prompt-lab': p(() => import('../pages/student/PromptLab.jsx')),
  'code-playground': p(() => import('../pages/student/CodePlayground.jsx')),
  skills: p(() => import('../pages/student/Skills.jsx')),
  challenges: p(() => import('../pages/student/Challenges.jsx')),
  planner: p(() => import('../pages/student/Planner.jsx')),
  'study-tools': p(() => import('../pages/student/StudyTools.jsx')),
  roadmaps: p(() => import('../pages/student/Roadmaps.jsx')),
  achievements: p(() => import('../pages/student/Achievements.jsx')),
  career: p(() => import('../pages/student/CareerStudio.jsx')),
  'projects/:id': p(() => import('../pages/student/ProjectDetail.jsx')),
  'project-builder': p(() => import('../pages/student/ProjectBuilder.jsx')),
  quizzes: p(() => import('../pages/student/Quizzes.jsx')),
  assignments: p(() => import('../pages/student/Assignments.jsx')),
  projects: p(() => import('../pages/student/Projects.jsx')),
  certificates: p(() => import('../pages/student/Certificates.jsx')),
  progress: p(() => import('../pages/student/Progress.jsx')),
  profile: p(() => import('../pages/student/Profile.jsx')),
};

const trainer = {
  dashboard: p(() => import('../pages/trainer/Dashboard.jsx')),
  'my-courses': p(() => import('../pages/trainer/MyCourses.jsx')),
  'create-course': p(() => import('../pages/trainer/CreateCourse.jsx')),
  'courses/:id/edit': p(() => import('../pages/trainer/CreateCourse.jsx')),
  modules: p(() => import('../pages/trainer/Modules.jsx')),
  lessons: p(() => import('../pages/trainer/Lessons.jsx')),
  'lessons/:courseId/:lessonId/content': p(() => import('../pages/trainer/LessonContent.jsx')),
  students: p(() => import('../pages/trainer/Students.jsx')),
  batches: p(() => import('../pages/trainer/Batches.jsx')),
  assignments: p(() => import('../pages/trainer/Assignments.jsx')),
  submissions: p(() => import('../pages/trainer/Submissions.jsx')),
  'quiz-management': p(() => import('../pages/trainer/QuizManagement.jsx')),
  'project-reviews': p(() => import('../pages/trainer/ProjectReviews.jsx')),
  'ai-modules': p(() => import('../pages/trainer/AIModules.jsx')),
  'question-generator': p(() => import('../pages/trainer/QuestionGenerator.jsx')),
  roadmaps: p(() => import('../pages/trainer/Roadmaps.jsx')),
  challenges: p(() => import('../pages/trainer/WeeklyChallenges.jsx')),
  'weak-topics': p(() => import('../pages/trainer/WeakTopics.jsx')),
  announcements: p(() => import('../pages/trainer/Announcements.jsx')),
  reports: p(() => import('../pages/trainer/Reports.jsx')),
  profile: p(() => import('../pages/trainer/Profile.jsx')),
};

const admin = {
  dashboard: p(() => import('../pages/admin/Dashboard.jsx')),
  users: p(() => import('../pages/admin/Users.jsx')),
  students: p(() => import('../pages/admin/Students.jsx')),
  trainers: p(() => import('../pages/admin/Trainers.jsx')),
  'trainer-approval': p(() => import('../pages/admin/TrainerApproval.jsx')),
  courses: p(() => import('../pages/admin/Courses.jsx')),
  categories: p(() => import('../pages/admin/Categories.jsx')),
  modules: p(() => import('../pages/admin/Modules.jsx')),
  lessons: p(() => import('../pages/admin/Lessons.jsx')),
  batches: p(() => import('../pages/admin/Batches.jsx')),
  enrollments: p(() => import('../pages/admin/Enrollments.jsx')),
  quizzes: p(() => import('../pages/admin/Quizzes.jsx')),
  assignments: p(() => import('../pages/admin/Assignments.jsx')),
  projects: p(() => import('../pages/admin/Projects.jsx')),
  certificates: p(() => import('../pages/admin/Certificates.jsx')),
  subscriptions: p(() => import('../pages/admin/Subscriptions.jsx')),
  payments: p(() => import('../pages/admin/Payments.jsx')),
  reports: p(() => import('../pages/admin/Reports.jsx')),
  'ai-content': p(() => import('../pages/admin/AIContent.jsx')),
  usage: p(() => import('../pages/admin/UsageAnalytics.jsx')),
  settings: p(() => import('../pages/admin/Settings.jsx')),
};

const children = (pages) => Object.entries(pages).map(([path, Page]) => <Route key={path} path={path} element={<Page />} />);

export default function AppRoutes() {
  const { user } = useAuth();
  return (
    <Suspense fallback={<Loader full />}>
      <Routes>
        <Route path="/" element={<GuestOnly><Landing /></GuestOnly>} />
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify" element={<VerifyCertificate />} />

        <Route path="/student" element={<RequireRole role="student"><StudentLayout /></RequireRole>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          {children(student)}
          {/* old paths */}
          <Route path="python-lab" element={<Navigate to="/student/python-practice" replace />} />
          <Route path="sql-lab" element={<Navigate to="/student/sql-practice" replace />} />
          <Route path="coding-lab" element={<Navigate to="/student/python-practice" replace />} />
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        <Route path="/trainer" element={<RequireRole role="trainer"><TrainerStoreProvider><DashboardLayout /></TrainerStoreProvider></RequireRole>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          {children(trainer)}
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        <Route path="/admin" element={<RequireRole role="admin"><AdminStoreProvider><DashboardLayout /></AdminStoreProvider></RequireRole>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          {children(admin)}
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Route>

        <Route path="*" element={<Navigate to={user ? homeFor(user.role) : '/'} replace />} />
      </Routes>
    </Suspense>
  );
}
