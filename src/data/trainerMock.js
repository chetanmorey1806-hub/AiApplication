// Seed data for the trainer panel. Replace with API calls (src/utils/api.js) once the backend is ready.
import { courses as allCourses, quizzes as baseQuizzes } from './mock.js';

const TRAINER = 'Rahul Deshmukh';

export const seedCourses = allCourses
  .filter((c) => c.trainer === TRAINER)
  .map((c) => ({
    id: c.id, title: c.title, topics: c.topics, icon: c.icon, level: c.level, category: c.category,
    gradient: c.gradient, students: c.students, rating: c.rating, status: c.status,
    price: c.level === 'Beginner' ? 0 : c.level === 'Intermediate' ? 499 : 999,
    duration: `${4 + (c.id % 5)} weeks`,
    completion: 30 + ((c.id * 13) % 60),
    modules: c.modules.map((m) => ({
      ...m,
      lessons: m.lessons.map((l) => ({ ...l, url: '', published: true })),
    })),
  }));

export const seedBatches = [
  { id: 1, name: 'DA-Morning-Dec26', courseId: seedCourses[0].id, schedule: 'Mon–Fri · 09:00', start: '2026-12-01', end: '2027-02-28', students: 32, progress: 18, status: 'Active' },
  { id: 2, name: 'DA-Evening-Oct26', courseId: seedCourses[1].id, schedule: 'Mon/Wed/Fri · 19:00', start: '2026-10-05', end: '2027-01-15', students: 28, progress: 64, status: 'Active' },
  { id: 3, name: 'Python-Weekend-Nov26', courseId: seedCourses[2].id, schedule: 'Sat/Sun · 11:00', start: '2026-11-08', end: '2027-02-07', students: 24, progress: 41, status: 'Active' },
  { id: 4, name: 'SQL-Fasttrack-Sep26', courseId: seedCourses[3].id, schedule: 'Mon–Thu · 17:00', start: '2026-09-01', end: '2026-11-30', students: 19, progress: 100, status: 'Completed' },
];

const names = [
  'Aarav Patil', 'Sneha Joshi', 'Omkar Shinde', 'Isha Kulkarni', 'Rohan Jadhav', 'Pooja Deshpande', 'Yash Gaikwad', 'Ananya Rao',
  'Siddharth Naik', 'Tanvi Bhosale', 'Vedant Kale', 'Riya Chavan', 'Kartik Mane', 'Shruti Pawar', 'Aditya Salunkhe', 'Mrunal Patankar',
];
export const seedStudents = names.map((name, i) => ({
  id: i + 1,
  name,
  email: `${name.split(' ')[0].toLowerCase()}@datamind.ai`,
  batchId: seedBatches[i % seedBatches.length].id,
  progress: (i * 23 + 15) % 100,
  avgScore: 55 + ((i * 17) % 44),
  attendance: 70 + ((i * 11) % 30),
  lastActive: `2026-12-${String(11 - (i % 9)).padStart(2, '0')}`,
  status: i === 2 ? 'Suspended' : 'Active',
}));

export const seedAssignments = [
  { id: 1, title: 'Pivot Table Practice', courseId: seedCourses[0].id, batchId: 1, due: '2026-12-14', marks: 20, desc: 'Build 3 pivot tables from sales_2025.xlsx and summarise insights.', status: 'Published' },
  { id: 2, title: 'Joins Worksheet', courseId: seedCourses[1].id, batchId: 2, due: '2026-12-16', marks: 25, desc: 'Solve 10 JOIN problems on the retail schema.', status: 'Published' },
  { id: 3, title: 'Pandas Cleaning Task', courseId: seedCourses[2].id, batchId: 3, due: '2026-12-20', marks: 30, desc: 'Clean ecommerce.csv: nulls, duplicates, types.', status: 'Published' },
  { id: 4, title: 'Window Functions Drill', courseId: seedCourses[1].id, batchId: 2, due: '2026-12-28', marks: 20, desc: 'RANK, LAG and running totals.', status: 'Draft' },
];

export const seedSubmissions = [
  { id: 1, studentId: 1, assignmentId: 1, submitted: '2026-12-09', file: 'pivot_aarav.xlsx', status: 'Pending' },
  { id: 2, studentId: 2, assignmentId: 3, submitted: '2026-12-10', file: 'cleaning_sneha.ipynb', status: 'Pending' },
  { id: 3, studentId: 5, assignmentId: 2, submitted: '2026-12-08', file: 'joins_rohan.sql', status: 'Pending' },
  { id: 4, studentId: 9, assignmentId: 1, submitted: '2026-12-07', file: 'pivot_sid.xlsx', status: 'Reviewed', score: 17, feedback: 'Good use of slicers.' },
  { id: 5, studentId: 6, assignmentId: 2, submitted: '2026-12-06', file: 'joins_pooja.sql', status: 'Reviewed', score: 22, feedback: 'Clean queries.' },
];

export const seedQuizzes = baseQuizzes.map((q, i) => ({
  ...q, courseTitle: q.course, attempts: 40 + i * 17, avgScore: 72 - i * 6, status: i === 2 ? 'Draft' : 'Published',
}));

export const seedProjects = [
  { id: 1, studentId: 1, title: 'Student Performance Analysis', tools: ['Excel', 'Python'], submitted: '2026-12-09', github: 'https://github.com/aarav/student-analysis', status: 'Pending' },
  { id: 2, studentId: 4, title: 'SQL Business Reports', tools: ['SQL', 'MySQL'], submitted: '2026-12-08', github: 'https://github.com/isha/sql-reports', status: 'Pending' },
  { id: 3, studentId: 3, title: 'Excel Sales Dashboard', tools: ['Excel'], submitted: '2026-12-01', github: 'https://github.com/omkar/excel-dash', status: 'Approved', rubric: { code: 26, insight: 30, presentation: 29 }, feedback: 'Well-structured dashboard.' },
  { id: 4, studentId: 7, title: 'Python Data Analysis', tools: ['Pandas', 'Matplotlib'], submitted: '2026-11-29', github: 'https://github.com/yash/pandas-eda', status: 'Changes Requested', rubric: { code: 18, insight: 20, presentation: 22 }, feedback: 'Add a conclusions section.' },
];

export const sessions = [
  { id: 1, date: '2026-12-11', time: '09:00', title: 'Pivot Tables Deep-dive', batchId: 1 },
  { id: 2, date: '2026-12-11', time: '11:00', title: 'Pandas GroupBy Lab', batchId: 3 },
  { id: 3, date: '2026-12-11', time: '19:00', title: 'Subqueries & CTEs', batchId: 2 },
  { id: 4, date: '2026-12-12', time: '11:00', title: 'Project Clinic', batchId: 3 },
  { id: 5, date: '2026-12-14', time: '09:00', title: 'Charts & Slicers', batchId: 1 },
  { id: 6, date: '2026-12-14', time: '19:00', title: 'Window Functions', batchId: 2 },
  { id: 7, date: '2026-12-16', time: '09:00', title: 'Power Query Intro', batchId: 1 },
];

export const weeklyEngagement = [
  { week: 'W1', active: 62, submissions: 18 }, { week: 'W2', active: 71, submissions: 24 }, { week: 'W3', active: 68, submissions: 21 },
  { week: 'W4', active: 80, submissions: 30 }, { week: 'W5', active: 77, submissions: 27 }, { week: 'W6', active: 86, submissions: 35 },
];
