// Mock data for demonstration. Swap for service calls (src/services/) when a backend is added.

const da = [
  ['Advanced Excel', 'Formulas, Functions, Pivot Tables, Charts', '📗', 'Beginner'],
  ['SQL', 'Queries, Joins, Subqueries, Stored Procedures', '🗄️', 'Beginner'],
  ['MySQL', 'Database, Tables, Relationships', '🐬', 'Beginner'],
  ['Python', 'Variables, Functions, OOP, File Handling', '🐍', 'Beginner'],
  ['NumPy', 'Arrays, Mathematical Operations', '🔢', 'Intermediate'],
  ['Pandas', 'Data Cleaning, Filtering, Grouping', '🐼', 'Intermediate'],
  ['Statistics', 'Mean, Median, Mode, Probability', '📐', 'Intermediate'],
  ['Matplotlib', 'Data Visualization', '📈', 'Intermediate'],
  ['Seaborn', 'Statistical Charts', '🌊', 'Intermediate'],
  ['Power BI', 'Power Query, DAX, Reports, Dashboards', '📊', 'Intermediate'],
  ['Tableau', 'Visualization and Reporting', '📉', 'Intermediate'],
  ['Data Analytics Projects', 'Sales, HR, Finance, Marketing Analysis', '💼', 'Advanced'],
];
const ai = [
  ['AI Fundamentals', 'AI Concepts and Applications', '🤖', 'Beginner'],
  ['Python for AI', 'Python Libraries and Tools', '🧰', 'Beginner'],
  ['Mathematics', 'Linear Algebra, Statistics', '➗', 'Beginner'],
  ['Machine Learning', 'Supervised and Unsupervised Learning', '🧠', 'Intermediate'],
  ['ML Algorithms', 'Regression, Classification, Clustering', '🌲', 'Intermediate'],
  ['Deep Learning', 'Neural Networks', '🕸️', 'Advanced'],
  ['NLP', 'Natural Language Processing', '💬', 'Advanced'],
  ['Computer Vision', 'Image Recognition', '👁️', 'Advanced'],
  ['Generative AI', 'LLMs and Generative Models', '✨', 'Advanced'],
  ['Prompt Engineering', 'Effective AI Prompting', '📝', 'Beginner'],
  ['AI Tools', 'ChatGPT and Other AI Tools', '🛠️', 'Beginner'],
  ['RAG', 'Retrieval-Augmented Generation', '📚', 'Advanced'],
  ['AI Agents', 'Agent Workflows and Tool Use', '🕹️', 'Advanced'],
  ['AI Projects', 'Chatbot, Prediction, Recommendation', '🚀', 'Advanced'],
];

const gradients = [
  'linear-gradient(135deg,#1e3a8a,#5b7cfa)', 'linear-gradient(135deg,#4c1d95,#7c5cff)',
  'linear-gradient(135deg,#064e3b,#34d399)', 'linear-gradient(135deg,#78350f,#fbbf24)',
  'linear-gradient(135deg,#7f1d1d,#f87171)', 'linear-gradient(135deg,#164e63,#22d3ee)',
];

const progressSeed = [75, 60, 45, 30, 100, 10, 0, 0, 20, 0, 0, 0, 55, 80, 0, 35, 0, 0, 0, 0, 0, 90, 0, 0, 0, 0];

function buildModules(topics) {
  return topics.split(',').map((t, i) => ({
    id: i + 1,
    title: t.trim(),
    lessons: [
      { id: `${i + 1}.1`, title: `Introduction to ${t.trim()}`, type: 'video', duration: '12:30' },
      { id: `${i + 1}.2`, title: `${t.trim()} – Theory & Examples`, type: 'pdf', duration: '8 pages' },
      { id: `${i + 1}.3`, title: `${t.trim()} – Practical Exercise`, type: 'practice', duration: '20 min' },
    ],
  }));
}

export const courses = [
  ...da.map((c, i) => ({ category: 'Data Analytics', c, i })),
  ...ai.map((c, i) => ({ category: 'Artificial Intelligence', c, i: i + 12 })),
].map(({ category, c, i }) => ({
  id: i + 1,
  title: c[0],
  topics: c[1],
  icon: c[2],
  level: c[3],
  category,
  gradient: gradients[i % gradients.length],
  trainer: i % 2 ? 'Priya Kulkarni' : 'Rahul Deshmukh',
  students: 120 + ((i * 37) % 400),
  rating: (4.3 + ((i * 7) % 7) / 10).toFixed(1),
  progress: progressSeed[i] ?? 0,
  enrolled: (progressSeed[i] ?? 0) > 0,
  status: i % 9 === 8 ? 'Draft' : 'Published',
  modules: buildModules(c[1]),
}));

export const projects = [
  { id: 1, title: 'Excel Sales Dashboard', level: 'Beginner', dept: 'Data Analytics', tools: ['Excel'], status: 'Completed', score: 92,
    desc: 'Build an interactive sales dashboard using Pivot Tables, slicers and charts.', dataset: 'sales_2025.xlsx' },
  { id: 2, title: 'Student Performance Analysis', level: 'Beginner', dept: 'Data Analytics', tools: ['Excel', 'Python'], status: 'Submitted', score: null,
    desc: 'Analyze student marks to find trends, top performers and weak subjects.', dataset: 'student_marks.csv' },
  { id: 3, title: 'SQL Business Reports', level: 'Intermediate', dept: 'Data Analytics', tools: ['SQL', 'MySQL'], status: 'In Progress', score: null,
    desc: 'Write SQL reports for revenue, customers and product performance.', dataset: 'retail_db.sql' },
  { id: 4, title: 'Python Data Analysis', level: 'Intermediate', dept: 'Data Analytics', tools: ['Pandas', 'Matplotlib'], status: 'Not Started', score: null,
    desc: 'Clean and explore a real-world dataset with Pandas and visualize insights.', dataset: 'ecommerce.csv' },
  { id: 5, title: 'Power BI Sales Dashboard', level: 'Intermediate', dept: 'Data Analytics', tools: ['Power BI', 'DAX'], status: 'Not Started', score: null,
    desc: 'Create a multi-page Power BI report with DAX measures and drill-through.', dataset: 'superstore.csv' },
  { id: 6, title: 'Customer Churn Prediction', level: 'Advanced', dept: 'Artificial Intelligence', tools: ['Scikit-learn'], status: 'Not Started', score: null,
    desc: 'Predict which telecom customers are likely to churn using classification models.', dataset: 'telco_churn.csv' },
  { id: 7, title: 'House Price Prediction', level: 'Advanced', dept: 'Artificial Intelligence', tools: ['Regression'], status: 'Not Started', score: null,
    desc: 'Build regression models to predict house prices from property features.', dataset: 'housing.csv' },
  { id: 8, title: 'AI Chatbot', level: 'Advanced', dept: 'Artificial Intelligence', tools: ['LLM', 'Python'], status: 'Not Started', score: null,
    desc: 'Build a domain chatbot using an LLM API with conversation memory.', dataset: '—' },
  { id: 9, title: 'Resume Analyzer', level: 'Advanced', dept: 'Artificial Intelligence', tools: ['NLP', 'LLM'], status: 'Not Started', score: null,
    desc: 'Parse resumes, extract skills and score them against a job description.', dataset: 'resumes.zip' },
  { id: 10, title: 'AI Data Analysis Assistant', level: 'Advanced', dept: 'Artificial Intelligence', tools: ['RAG', 'Agents'], status: 'Not Started', score: null,
    desc: 'An AI agent that answers natural-language questions over uploaded datasets.', dataset: '—' },
];

export const quizzes = [
  {
    id: 1, title: 'SQL Basics', course: 'SQL', duration: 5, type: 'Topic Test',
    questions: [
      { q: 'Which clause is used to filter rows in SQL?', options: ['ORDER BY', 'WHERE', 'GROUP BY', 'SELECT'], answer: 1,
        explain: 'WHERE filters rows before grouping; HAVING filters after grouping.' },
      { q: 'Which JOIN returns only matching rows from both tables?', options: ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN'], answer: 2,
        explain: 'INNER JOIN returns rows that have matching values in both tables.' },
      { q: 'COUNT(*) counts NULL values too.', options: ['True', 'False'], answer: 0,
        explain: 'COUNT(*) counts all rows; COUNT(column) skips NULLs.' },
      { q: 'Which keyword removes duplicate rows from a result?', options: ['UNIQUE', 'DISTINCT', 'DIFFERENT', 'FILTER'], answer: 1,
        explain: 'SELECT DISTINCT returns only unique rows.' },
    ],
  },
  {
    id: 2, title: 'Python Fundamentals', course: 'Python', duration: 5, type: 'Topic Test',
    questions: [
      { q: 'What is the output of len([1, 2, [3, 4]])?', options: ['2', '3', '4', 'Error'], answer: 1,
        explain: 'The nested list counts as a single element, so the length is 3.' },
      { q: 'Which data type is immutable?', options: ['list', 'dict', 'tuple', 'set'], answer: 2,
        explain: 'Tuples cannot be changed after creation.' },
      { q: 'Python uses indentation to define code blocks.', options: ['True', 'False'], answer: 0,
        explain: 'Indentation is part of Python syntax.' },
    ],
  },
  {
    id: 3, title: 'Machine Learning Concepts', course: 'Machine Learning', duration: 8, type: 'Timed Exam',
    questions: [
      { q: 'Predicting house prices is an example of…', options: ['Classification', 'Regression', 'Clustering', 'Reinforcement'], answer: 1,
        explain: 'Price is a continuous value, so it is a regression problem.' },
      { q: 'K-Means is a supervised algorithm.', options: ['True', 'False'], answer: 1,
        explain: 'K-Means is unsupervised – it groups data without labels.' },
      { q: 'Which technique helps reduce overfitting?', options: ['More epochs', 'Regularization', 'Removing validation set', 'Bigger learning rate'], answer: 1,
        explain: 'Regularization (L1/L2, dropout) penalizes model complexity.' },
    ],
  },
];

export const exercises = [
  { id: 1, lang: 'sql', title: 'Top 5 customers by revenue', difficulty: 'Easy',
    prompt: 'Write a query to return the top 5 customers by total order amount from the `orders` table.',
    starter: 'SELECT customer_id, SUM(amount) AS total\nFROM orders\n-- complete the query\n',
    tests: ['GROUP BY', 'ORDER BY', 'LIMIT 5'],
    sample: [['C101', 54000], ['C087', 48200], ['C230', 41150], ['C012', 39900], ['C145', 35500]], cols: ['customer_id', 'total'] },
  { id: 2, lang: 'sql', title: 'Employees per department', difficulty: 'Easy',
    prompt: 'Count employees in each department using the `employees` table.',
    starter: 'SELECT department, \nFROM employees\n',
    tests: ['COUNT', 'GROUP BY'],
    sample: [['Sales', 24], ['HR', 8], ['IT', 31], ['Finance', 12]], cols: ['department', 'count'] },
  { id: 3, lang: 'python', title: 'Average of a list', difficulty: 'Easy',
    prompt: 'Write a function `average(nums)` that returns the average of a list of numbers.',
    starter: 'def average(nums):\n    # your code here\n    pass\n\nprint(average([10, 20, 30]))\n',
    tests: ['def average', 'return', 'len('], output: '20.0' },
  { id: 4, lang: 'python', title: 'Pandas: drop missing values', difficulty: 'Medium',
    prompt: 'Load `sales.csv` with pandas, drop rows with missing values and print the shape.',
    starter: 'import pandas as pd\n\ndf = pd.read_csv("sales.csv")\n# your code here\n',
    tests: ['dropna', 'shape'], output: '(948, 7)' },
];

export const assignments = [
  { id: 1, title: 'Pivot Table Practice', course: 'Advanced Excel', due: '2026-12-14', status: 'Pending' },
  { id: 2, title: 'Joins Worksheet', course: 'SQL', due: '2026-12-16', status: 'Pending' },
  { id: 3, title: 'Pandas Cleaning Task', course: 'Pandas', due: '2026-12-20', status: 'Submitted' },
];

export const certificates = [
  { id: 'DMAI-2026-EX-00421', course: 'Advanced Excel', issued: '2026-10-02', grade: 'A+' },
  { id: 'DMAI-2026-SQ-00988', course: 'Matplotlib', issued: '2026-11-18', grade: 'A' },
];

export const users = [
  { id: 1, name: 'Aarav Patil', email: 'aarav@datamind.ai', role: 'student', status: 'Active', joined: '2026-06-12', plan: 'Pro' },
  { id: 2, name: 'Sneha Joshi', email: 'sneha@datamind.ai', role: 'student', status: 'Active', joined: '2026-07-03', plan: 'Free' },
  { id: 3, name: 'Rahul Deshmukh', email: 'rahul@datamind.ai', role: 'trainer', status: 'Active', joined: '2026-03-01', plan: '—' },
  { id: 4, name: 'Priya Kulkarni', email: 'priya@datamind.ai', role: 'trainer', status: 'Active', joined: '2026-04-15', plan: '—' },
  { id: 5, name: 'Omkar Shinde', email: 'omkar@datamind.ai', role: 'student', status: 'Suspended', joined: '2026-08-21', plan: 'Free' },
  { id: 6, name: 'Neha Pawar', email: 'neha@datamind.ai', role: 'trainer', status: 'Pending', joined: '2026-12-05', plan: '—' },
  { id: 7, name: 'Kunal More', email: 'kunal@datamind.ai', role: 'trainer', status: 'Pending', joined: '2026-12-08', plan: '—' },
  { id: 8, name: 'Admin User', email: 'admin@datamind.ai', role: 'admin', status: 'Active', joined: '2026-01-01', plan: '—' },
];

export const submissions = [
  { id: 1, student: 'Aarav Patil', item: 'Student Performance Analysis', type: 'Project', submitted: '2026-12-09', github: 'https://github.com/aarav/student-analysis', status: 'Pending' },
  { id: 2, student: 'Sneha Joshi', item: 'Pandas Cleaning Task', type: 'Assignment', submitted: '2026-12-10', github: '', status: 'Pending' },
  { id: 3, student: 'Omkar Shinde', item: 'Excel Sales Dashboard', type: 'Project', submitted: '2026-12-01', github: 'https://github.com/omkar/excel-dash', status: 'Reviewed', score: 85 },
];

export const batches = [
  { id: 1, name: 'DA-Morning-Dec26', dept: 'Data Analytics', trainer: 'Rahul Deshmukh', students: 32, start: '2026-12-01' },
  { id: 2, name: 'AI-Weekend-Nov26', dept: 'Artificial Intelligence', trainer: 'Priya Kulkarni', students: 24, start: '2026-11-08' },
  { id: 3, name: 'DA-Evening-Oct26', dept: 'Data Analytics', trainer: 'Rahul Deshmukh', students: 28, start: '2026-10-05' },
];

export const plans = [
  { id: 1, name: 'Free', price: 0, features: ['3 beginner courses', '20 AI Tutor messages/day', 'Community support'], users: 1840 },
  { id: 2, name: 'Pro', price: 499, features: ['All courses', 'Unlimited AI Tutor', 'AI Data Analyzer', 'Certificates'], users: 620 },
  { id: 3, name: 'Premium', price: 1499, features: ['Everything in Pro', '1:1 mentorship', 'Project reviews', 'Placement support'], users: 145 },
];

export const weeklyActivity = [
  { day: 'Mon', hours: 1.5 }, { day: 'Tue', hours: 2.2 }, { day: 'Wed', hours: 0.8 }, { day: 'Thu', hours: 2.8 },
  { day: 'Fri', hours: 1.9 }, { day: 'Sat', hours: 3.4 }, { day: 'Sun', hours: 2.6 },
];

export const monthlyGrowth = [
  { month: 'Jul', students: 820, revenue: 210 }, { month: 'Aug', students: 1150, revenue: 285 },
  { month: 'Sep', students: 1430, revenue: 340 }, { month: 'Oct', students: 1820, revenue: 410 },
  { month: 'Nov', students: 2210, revenue: 495 }, { month: 'Dec', students: 2605, revenue: 560 },
];
