// Larger practice datasets, generated in the browser. The fixed seed means every student gets the same rows,
// so challenge answers can be checked. All people and companies are invented.
import { rng } from '../assessment/questionBank.js';

const first = 'Aarav,Sneha,Rohan,Priya,Omkar,Isha,Siddharth,Pooja,Yash,Neha,Kunal,Ananya,Vikram,Riya,Aditya,Tanvi,Meera,Arjun,Kavya,Nikhil,Fatima,Rohit,Snehal,Amit,Pallavi,Manoj,Shruti,Sagar'.split(',');
const last = 'Patil,Joshi,Jadhav,Kulkarni,Shinde,Deshpande,Naik,More,Pawar,Gaikwad,Rao,Chavan,Bhosale,Kale,Sawant,Iyer,Mehta,Nair,Shah,Shaikh,Verma,Gupta'.split(',');
const csv = (head, rows) => [head.join(','), ...rows.map((r) => r.join(','))].join('\n');
const pad = (n, w) => String(n).padStart(w, '0');
const tools = (seed) => {
  const r = rng(seed);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const int = (a, b) => a + Math.floor(r() * (b - a + 1));
  const norm = () => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
  return { r, pick, int, norm, name: () => `${pick(first)} ${pick(last)}`, clamp: (v, a, b) => Math.max(a, Math.min(b, Math.round(v))) };
};

const makers = {
  students1000() {
    const t = tools('students');
    const rows = Array.from({ length: 1000 }, (_, i) => {
      const hours = Math.max(0, Math.round((8 + t.norm() * 3.5) * 10) / 10);
      const att = t.clamp(78 + t.norm() * 11, 35, 100);
      const base = 22 + hours * 3.1 + att * 0.28;
      const m = () => t.clamp(base + t.norm() * 8, 5, 100);
      return [`S${pad(i + 1, 4)}`, t.name(), t.pick(['F', 'M']), t.pick(['Science', 'Commerce', 'Arts']), t.pick(['Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Kolhapur']), hours, t.r() < 0.03 ? '' : att, m(), m(), t.r() < 0.02 ? '' : m()];
    });
    return csv(['student_id', 'name', 'gender', 'stream', 'city', 'study_hours', 'attendance_pct', 'maths', 'science', 'english'], rows);
  },
  companySales() {
    const t = tools('sales');
    const products = [['Laptop', 'Electronics', 52000], ['Mobile', 'Electronics', 17500], ['Headphones', 'Electronics', 2200], ['Office Chair', 'Furniture', 5400], ['Desk', 'Furniture', 9800], ['Bookshelf', 'Furniture', 4300], ['Printer', 'Office', 11500], ['Paper Pack', 'Office', 320]];
    const season = [0.9, 0.85, 1, 0.95, 0.9, 0.75, 0.8, 1, 1.15, 1.6, 1.35, 1.1];
    const rows = [];
    for (let m = 0; m < 12; m++) {
      const n = Math.round(100 * season[m]);
      for (let i = 0; i < n; i++) {
        const [p, c, price] = t.pick(products);
        const q = price > 10000 ? t.int(1, 3) : price > 1000 ? t.int(1, 8) : t.int(5, 40);
        const d = t.pick([0, 0, 0, 5, 10, 15]);
        const rev = Math.round(q * price * (1 - d / 100));
        rows.push([rows.length + 10001, `2025-${pad(m + 1, 2)}-${pad(t.int(1, 28), 2)}`, `2025-${pad(m + 1, 2)}`, t.pick(['North', 'South', 'East', 'West', 'West']), c, p, q, price, d, rev, Math.round(rev * (0.12 + t.r() * 0.2))]);
      }
    }
    return csv(['order_id', 'date', 'month', 'region', 'category', 'product', 'quantity', 'unit_price', 'discount_pct', 'revenue', 'profit'], rows);
  },
  purchases() {
    const t = tools('purchases');
    const cats = { Student: ['Books', 'Electronics', 'Snacks'], Family: ['Grocery', 'Toys', 'Clothing', 'Grocery'], Professional: ['Electronics', 'Clothing', 'Travel'] };
    const customers = Array.from({ length: 180 }, (_, i) => ({ id: `C${pad(i + 1, 3)}`, seg: t.pick(Object.keys(cats)), city: t.pick(['Pune', 'Mumbai', 'Nashik', 'Nagpur']) }));
    const rows = Array.from({ length: 1500 }, (_, i) => {
      const c = t.pick(customers); const weekend = t.r() < 0.42;
      const amt = Math.round(({ Student: 450, Family: 1500, Professional: 2600 }[c.seg]) * (0.4 + t.r() * 1.4) * (weekend ? 1.25 : 1));
      return [`P${pad(i + 1, 4)}`, c.id, c.seg, c.city, t.pick(cats[c.seg]), weekend ? t.pick(['Sat', 'Sun']) : t.pick(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']), t.int(9, 21), t.pick(['UPI', 'UPI', 'UPI', 'Card', 'Cash']), amt];
    });
    return csv(['purchase_id', 'customer_id', 'segment', 'city', 'category', 'weekday', 'hour', 'payment', 'amount'], rows);
  },
  hr500() {
    const t = tools('hr');
    const dept = { Engineering: 1100000, Sales: 620000, Analytics: 900000, Finance: 850000, HR: 580000, Support: 420000 };
    const rows = Array.from({ length: 500 }, (_, i) => {
      const d = t.pick(Object.keys(dept)); const exp = t.clamp(Math.abs(t.norm()) * 6, 0, 25);
      const sat = t.clamp(3.4 + t.norm() * 0.9, 1, 5); const over = t.clamp(8 + t.norm() * 7, 0, 40);
      const leave = t.r() < 0.05 + (over > 14 ? 0.22 : 0) + (sat <= 2 ? 0.25 : 0);
      return [`E${pad(i + 1, 4)}`, t.name(), d, t.pick(['Pune', 'Mumbai', 'Bengaluru']), exp, Math.round((dept[d] * (0.75 + exp * 0.07 + t.r() * 0.2)) / 1000) * 1000, sat, over, leave ? 'Yes' : 'No'];
    });
    return csv(['emp_id', 'name', 'department', 'city', 'experience_years', 'salary', 'satisfaction', 'overtime_hours', 'left_company'], rows);
  },
  expenses() {
    const t = tools('expenses');
    const cat = { Salaries: [420000, 0.04], Rent: [85000, 0], Travel: [18000, 0.6], Software: [26000, 0.25], Marketing: [52000, 0.5], Utilities: [12000, 0.3] };
    const rows = [];
    for (let m = 1; m <= 12; m++) for (const dep of ['Sales', 'Operations', 'Technology']) for (const [c, [b, v]] of Object.entries(cat)) {
      const budget = Math.round((b * { Sales: 1.1, Operations: 0.9, Technology: 1.2 }[dep]) / 100) * 100;
      let actual = Math.round(budget * (1 + t.norm() * v * 0.35));
      if (m === 8 && dep === 'Sales' && c === 'Travel') actual *= 4;
      rows.push([`X${pad(rows.length + 1, 3)}`, `2025-${pad(m, 2)}`, dep, c, budget, Math.max(0, actual), t.r() < 0.04 ? '' : t.pick(['Paid', 'Paid', 'Paid', 'Pending'])]);
    }
    rows.splice(40, 0, [...rows[12]]); rows.splice(90, 0, [...rows[60]]); // two duplicates to find
    return csv(['expense_id', 'month', 'department', 'category', 'budget', 'actual', 'status'], rows);
  },
  churn() {
    const t = tools('churn');
    const rows = Array.from({ length: 900 }, (_, i) => {
      const plan = t.pick(['Monthly', 'Monthly', 'Yearly', 'Two-year']); const tenure = t.int(1, 60); const calls = t.clamp(Math.abs(t.norm()) * 2, 0, 9); const fee = t.pick([299, 399, 499, 699, 999]);
      const p = 0.08 + (plan === 'Monthly' ? 0.2 : 0) + (tenure < 12 ? 0.14 : 0) + calls * 0.05 + (fee > 600 ? 0.05 : 0);
      return [`T${pad(i + 1, 4)}`, plan, tenure, fee, calls, t.pick(['Fiber', 'DSL', 'Mobile']), t.pick(['Yes', 'No']), t.r() < p ? 'Yes' : 'No'];
    });
    return csv(['customer_id', 'contract', 'tenure_months', 'monthly_fee', 'support_calls', 'connection', 'autopay', 'churned'], rows);
  },
  housing() {
    const t = tools('housing');
    const area = { Kothrud: 11500, Wakad: 8200, Hadapsar: 7800, Baner: 12500, Katraj: 6100 };
    const rows = Array.from({ length: 450 }, (_, i) => {
      const a = t.pick(Object.keys(area)); const bhk = t.int(1, 4); const size = Math.round(320 + bhk * 290 + t.norm() * 90); const age = t.int(0, 30);
      return [`H${pad(i + 1, 3)}`, a, bhk, size, age, t.int(0, 2), t.pick(['Yes', 'No']), Math.round((size * area[a] * (1 - age * 0.009) * (1 + t.norm() * 0.07)) / 10000) * 10000];
    });
    return csv(['house_id', 'locality', 'bhk', 'area_sqft', 'age_years', 'parking', 'lift', 'price'], rows);
  },
  faq() {
    return csv(['id', 'topic', 'question', 'answer'], [
      ['fees', 'How much is the Python course?', 'The Python course costs 4999 rupees and can be paid in two parts.'], ['fees', 'Can I get a refund?', 'A full refund is possible within 7 days of joining.'], ['fees', 'Is there a scholarship?', 'Students with more than 85 percent marks can apply for a 25 percent scholarship.'],
      ['batches', 'When do weekend batches run?', 'Weekend batches run on Saturday and Sunday from 11 am to 1 pm.'], ['batches', 'Can I change my batch?', 'You can change once for free during the first two weeks.'], ['batches', 'How many students are in a batch?', 'A batch has at most 35 students.'],
      ['certificate', 'Do I get a certificate?', 'Yes after finishing all lessons and scoring 60 percent in the final exam.'], ['certificate', 'How can an employer check it?', 'Every certificate has a number that can be checked on the Verify page.'],
      ['support', 'How do I contact a trainer?', 'Use the doubt section of your course. Trainers reply within one working day.'], ['support', 'What if I miss a class?', 'A recording is available for 30 days.'], ['support', 'Do I need a powerful laptop?', 'No. A laptop with 4 GB memory and a modern browser is enough.'], ['placement', 'Is a job guaranteed?', 'No. We help with resumes and mock interviews but cannot guarantee a job.'],
    ].map((r, i) => [i + 1, ...r]));
  },
  resumes() {
    const t = tools('resumes');
    const roles = { 'Data Analyst': ['SQL', 'Excel', 'Power BI', 'Statistics', 'Python'], 'ML Engineer': ['Python', 'Scikit-learn', 'Docker', 'Statistics', 'SQL'], 'Web Developer': ['JavaScript', 'React', 'CSS', 'Node.js', 'Git'] };
    return csv(['resume_id', 'target_role', 'years_experience', 'city', 'skills', 'summary'], Array.from({ length: 60 }, (_, i) => {
      const role = t.pick(Object.keys(roles)); const skills = [...new Set([...roles[role].filter(() => t.r() < 0.65), t.pick(['Communication', 'Git', 'Excel'])])];
      const y = t.int(0, 8);
      return [`R${pad(i + 1, 2)}`, role, y, t.pick(['Pune', 'Mumbai', 'Nagpur']), skills.join('; '), `${role} with ${y} years of experience in ${skills.slice(0, 2).join(' and ')}`];
    }));
  },
};

const info = [
  ['students1000', '1,000 Student Records', 'students_1000.csv', 'Study hours, attendance and marks. A few blanks.'],
  ['companySales', 'Company Sales 2025', 'company_sales_2025.csv', 'About 1,200 orders over 12 months with revenue and profit.'],
  ['purchases', 'Customer Purchases', 'customer_purchases.csv', '1,500 purchases by 180 customers in three segments.'],
  ['hr500', 'HR Analytics', 'hr_500.csv', '500 employees with salary, satisfaction, overtime and attrition.'],
  ['expenses', 'Financial Expenses', 'expenses_2025.csv', 'Budget and actual cost by month. Contains duplicates and an outlier.'],
  ['churn', 'Telecom Churn', 'telecom_churn.csv', '900 customers with contract, tenure, support calls and churn.'],
  ['housing', 'House Prices', 'house_prices.csv', '450 invented homes in five localities with area, age and price.'],
  ['faq', 'Institute FAQ', 'institute_faq.csv', '12 questions and answers for chatbot and RAG practice.'],
  ['resumes', 'Sample Resumes', 'sample_resumes.csv', '60 invented profiles with skills and target role.'],
];
const cache = {};
export const generatedDatasets = info.map(([id, name, file, description]) => ({ id, name, file, description, get csv() { return (cache[id] ??= makers[id]()); } }));
