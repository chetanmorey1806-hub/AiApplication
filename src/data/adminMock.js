// Seed data for the admin panel. Replace with /api/admin/* calls once the backend is ready.
import { courses as baseCourses, projects as baseProjects, plans as basePlans } from './mock.js';

// Small deterministic PRNG so the demo data is stable between reloads.
let seedN = 42;
const rnd = () => { seedN = (seedN * 16807) % 2147483647; return (seedN - 1) / 2147483646; };
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pad = (n) => String(n).padStart(2, '0');
const dateIn2026 = (fromMonth = 1, toMonth = 12) => {
  const m = int(fromMonth, toMonth);
  return `2026-${pad(m)}-${pad(int(1, m === 12 ? 10 : 28))}`;
};

const first = ['Aarav', 'Sneha', 'Omkar', 'Isha', 'Rohan', 'Pooja', 'Yash', 'Ananya', 'Siddharth', 'Tanvi', 'Vedant', 'Riya', 'Kartik', 'Shruti', 'Aditya',
  'Mrunal', 'Nikhil', 'Prachi', 'Harsh', 'Gauri', 'Sahil', 'Neha', 'Varun', 'Kavya', 'Pranav', 'Meera', 'Atharva', 'Diya'];
const last = ['Patil', 'Joshi', 'Shinde', 'Kulkarni', 'Jadhav', 'Deshpande', 'Gaikwad', 'Rao', 'Naik', 'Bhosale', 'Kale', 'Chavan', 'Mane', 'Pawar'];
const cities = ['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Kolhapur', 'Aurangabad', 'Thane'];

const trainers = [
  { name: 'Rahul Deshmukh', status: 'Active', expertise: ['Excel', 'SQL', 'Python'], joined: '2026-03-01' },
  { name: 'Priya Kulkarni', status: 'Active', expertise: ['Machine Learning', 'NLP'], joined: '2026-04-15' },
  { name: 'Amit Sawant', status: 'Active', expertise: ['Power BI', 'Tableau'], joined: '2026-05-20' },
  { name: 'Sonal Mehta', status: 'Active', expertise: ['Deep Learning', 'Computer Vision'], joined: '2026-06-02' },
  { name: 'Neha Pawar', status: 'Pending', expertise: ['Statistics', 'R'], joined: '2026-12-05' },
  { name: 'Kunal More', status: 'Pending', expertise: ['Generative AI', 'RAG'], joined: '2026-12-08' },
  { name: 'Farhan Shaikh', status: 'Pending', expertise: ['SQL', 'Data Engineering'], joined: '2026-12-09' },
];

let uid = 0;
const mkEmail = (name) => `${name.toLowerCase().replace(/[^a-z]+/g, '.')}@datamind.ai`;
export const seedUsers = [
  { id: ++uid, name: 'Admin User', email: 'admin@datamind.ai', role: 'admin', status: 'Active', joined: '2026-01-01', city: 'Pune', phone: '+91 90000 00001' },
  ...trainers.map((t) => ({
    id: ++uid, name: t.name, email: mkEmail(t.name), role: 'trainer', status: t.status, joined: t.joined, city: pick(cities),
    phone: `+91 9${int(100000000, 999999999)}`, expertise: t.expertise, rating: t.status === 'Active' ? (4.3 + rnd() * 0.6).toFixed(1) : '—',
    experience: int(2, 12), bio: `${t.expertise.join(', ')} trainer.`,
  })),
  ...Array.from({ length: 34 }, (_, i) => {
    const name = `${first[i % first.length]} ${last[(i * 5) % last.length]}`;
    return {
      id: ++uid, name, email: mkEmail(name), role: 'student', status: i % 13 === 4 ? 'Suspended' : 'Active', joined: dateIn2026(2, 12),
      city: pick(cities), phone: `+91 9${int(100000000, 999999999)}`, plan: i ? pick(['Free', 'Free', 'Pro', 'Pro', 'Premium']) : (rnd(), 'Pro'), // the demo student is on Pro
    };
  }),
];
const trainerIdByName = Object.fromEntries(seedUsers.filter((u) => u.role === 'trainer').map((u) => [u.name, u.id]));
const studentIds = seedUsers.filter((u) => u.role === 'student').map((u) => u.id);
const activeTrainerIds = seedUsers.filter((u) => u.role === 'trainer' && u.status === 'Active').map((u) => u.id);

export const seedCategories = [
  { id: 1, name: 'Data Analytics', slug: 'data-analytics', icon: '📊', color: '#1463ff', description: 'Excel, SQL, Python, BI tools and analytics projects.', status: 'Active' },
  { id: 2, name: 'Artificial Intelligence', slug: 'artificial-intelligence', icon: '🤖', color: '#7c3aed', description: 'Machine learning, deep learning, NLP and GenAI.', status: 'Active' },
  { id: 3, name: 'Business Intelligence', slug: 'business-intelligence', icon: '📈', color: '#0ea5e9', description: 'Dashboards and reporting with Power BI and Tableau.', status: 'Active' },
  { id: 4, name: 'Career Skills', slug: 'career-skills', icon: '🎯', color: '#f97316', description: 'Interview prep, resumes and portfolio building.', status: 'Hidden' },
];

export const seedCourses = baseCourses.map((c, i) => {
  const bi = ['Power BI', 'Tableau'].includes(c.title);
  const sales = int(4, 60);
  const price = c.level === 'Beginner' ? 0 : c.level === 'Intermediate' ? 499 : 999;
  return {
    id: c.id, title: c.title, topics: c.topics, icon: c.icon, level: c.level, gradient: c.gradient,
    categoryId: bi ? 3 : c.category === 'Data Analytics' ? 1 : 2,
    trainerId: trainerIdByName[c.trainer] ?? activeTrainerIds[i % activeTrainerIds.length],
    status: i === 25 ? 'Pending Review' : i === 22 ? 'Pending Review' : c.status,
    featured: [0, 3, 15, 23].includes(i),
    price, sales, revenue: sales * (price || 299), rating: c.rating, students: c.students,
    created: dateIn2026(3, 11),
    modules: c.modules.map((m) => ({ ...m, lessons: m.lessons.map((l) => ({ ...l, published: true })) })),
  };
});

export const seedBatches = [
  { id: 1, name: 'DA-Morning-Dec26', courseId: 1, trainerId: trainerIdByName['Rahul Deshmukh'], start: '2026-12-01', end: '2027-02-28', capacity: 40, status: 'Active' },
  { id: 2, name: 'DA-Evening-Oct26', courseId: 2, trainerId: trainerIdByName['Rahul Deshmukh'], start: '2026-10-05', end: '2027-01-15', capacity: 35, status: 'Active' },
  { id: 3, name: 'AI-Weekend-Nov26', courseId: 16, trainerId: trainerIdByName['Priya Kulkarni'], start: '2026-11-08', end: '2027-02-07', capacity: 30, status: 'Active' },
  { id: 4, name: 'BI-Fasttrack-Jan27', courseId: 10, trainerId: trainerIdByName['Amit Sawant'], start: '2027-01-10', end: '2027-03-10', capacity: 30, status: 'Upcoming' },
  { id: 5, name: 'DL-Weekend-Jan27', courseId: 18, trainerId: trainerIdByName['Sonal Mehta'], start: '2027-01-17', end: '2027-04-18', capacity: 25, status: 'Upcoming' },
  { id: 6, name: 'SQL-Fasttrack-Sep26', courseId: 2, trainerId: trainerIdByName['Rahul Deshmukh'], start: '2026-09-01', end: '2026-11-30', capacity: 30, status: 'Completed' },
];

export const seedEnrollments = Array.from({ length: 72 }, (_, i) => {
  const course = seedCourses[int(0, seedCourses.length - 1)];
  const batch = seedBatches.find((b) => b.courseId === course.id);
  const progress = int(0, 100);
  return {
    id: i + 1, studentId: pick(studentIds), courseId: course.id, batchId: batch?.id ?? null, date: dateIn2026(3, 12),
    progress, status: i % 17 === 3 ? 'Cancelled' : progress === 100 || progress > 94 ? 'Completed' : 'Active', amount: course.price,
  };
});

export const seedAssignments = [
  { id: 1, title: 'Pivot Table Practice', courseId: 1, batchId: 1, due: '2026-12-14', marks: 20, submissions: 21, reviewed: 12, status: 'Published' },
  { id: 2, title: 'Joins Worksheet', courseId: 2, batchId: 2, due: '2026-12-16', marks: 25, submissions: 17, reviewed: 17, status: 'Published' },
  { id: 3, title: 'Pandas Cleaning Task', courseId: 6, batchId: null, due: '2026-12-20', marks: 30, submissions: 9, reviewed: 2, status: 'Published' },
  { id: 4, title: 'Regression Mini-Model', courseId: 16, batchId: 3, due: '2026-12-18', marks: 40, submissions: 14, reviewed: 6, status: 'Published' },
  { id: 5, title: 'DAX Measures Drill', courseId: 10, batchId: 4, due: '2027-01-20', marks: 20, submissions: 0, reviewed: 0, status: 'Draft' },
  { id: 6, title: 'Window Functions', courseId: 2, batchId: 6, due: '2026-11-20', marks: 20, submissions: 26, reviewed: 26, status: 'Closed' },
];

export const seedProjects = baseProjects.map((p, i) => ({
  id: p.id, title: p.title, level: p.level, categoryId: p.dept === 'Data Analytics' ? 1 : 2, tools: p.tools, desc: p.desc, dataset: p.dataset,
  submissions: int(3, 40), approved: 0, pending: int(0, 6), status: i === 9 ? 'Draft' : 'Published',
})).map((p) => ({ ...p, approved: Math.max(0, p.submissions - p.pending - int(0, 4)) }));

const gradeFor = () => pick(['A+', 'A', 'A', 'B+', 'B']);
export const seedCertificates = Array.from({ length: 14 }, (_, i) => {
  const c = seedCourses[(i * 5) % seedCourses.length];
  const code = c.title.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  return {
    id: i + 1, number: `DMAI-2026-${code}-${String(421 + i * 37).padStart(5, '0')}`, studentId: studentIds[(i * 3) % studentIds.length],
    courseId: c.id, issued: dateIn2026(6, 12), grade: gradeFor(), status: i === 6 ? 'Revoked' : 'Active',
  };
});

export const seedPlans = basePlans.map((p, i) => ({ ...p, interval: 'month', active: true, popular: i === 1, yearlyDiscount: i ? 15 : 0 }));

const methods = ['UPI', 'UPI', 'Card', 'Net Banking'];
export const seedPayments = Array.from({ length: 64 }, (_, i) => {
  const isPlan = i % 3 !== 0;
  const plan = seedPlans[int(1, 2)];
  const course = seedCourses.filter((c) => c.price > 0)[int(0, 10)];
  const r = rnd();
  return {
    id: i + 1, ref: `PAY-${90800 + i}`, userId: pick(studentIds), kind: isPlan ? 'Subscription' : 'Course',
    item: isPlan ? `${plan.name} plan` : course.title, amount: isPlan ? plan.price : course.price, method: pick(methods),
    date: dateIn2026(1, 12), status: r < 0.8 ? 'Completed' : r < 0.88 ? 'Pending' : r < 0.95 ? 'Failed' : 'Refunded',
  };
}).sort((a, b) => b.date.localeCompare(a.date));

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const revenueByMonth = MONTHS.map((m, i) => ({
  month: m, thisYear: Math.round(180 + i * 38 + Math.sin(i * 1.3) * 60) * 1000, lastYear: Math.round(110 + i * 20 + Math.cos(i) * 30) * 1000,
}));
// Daily points for the revenue area chart (≈ the dense chart in the design)
export const revenueDaily = Array.from({ length: 120 }, (_, i) => {
  const m = Math.floor(i / 10);
  return {
    label: MONTHS[m], idx: i,
    thisYear: Math.round(5200 + m * 260 + Math.sin(i / 2.3) * 900 + Math.sin(i / 7) * 1200 + rnd() * 800),
    lastYear: Math.round(2600 + m * 190 + Math.sin(i / 3.1) * 400 + rnd() * 400),
  };
});
export const userGrowth = MONTHS.map((m, i) => ({ month: m, students: 380 + i * 190 + int(0, 80), trainers: 6 + Math.floor(i * 2.6) }));

export const seedSettings = {
  appName: 'DataMind AI', tagline: 'Learn Data. Master AI. Build Your Future.', supportEmail: 'support@datamind.ai', language: 'en',
  timezone: 'Asia/Kolkata', currency: 'INR',
  aiModel: 'claude-sonnet-5-5', aiDailyLimitFree: 20, aiDailyLimitPro: 200, aiTutor: true, aiAnalyzer: true,
  registrations: true, trainerSignup: true, autoApproveCourses: false, maintenance: false,
  certLessons: 100, certQuiz: 60, certProject: true,
  emailWelcome: true, emailPayment: true, emailWeekly: false,
  twoFactorAdmins: true, sessionHours: 12, passwordMin: 8,
};
