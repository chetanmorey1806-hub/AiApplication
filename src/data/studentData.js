// Student-side data built on top of the shared course catalogue in mock.js.
import { courses as baseCourses } from './mock.js';

const descriptions = {
  'Advanced Excel': 'Master formulas, lookup functions, pivot tables and dashboards used by analysts every day.',
  SQL: 'Write queries, joins, subqueries and stored procedures to answer real business questions.',
  MySQL: 'Design databases, tables and relationships and manage data with MySQL.',
  Python: 'Learn Python from scratch: variables, functions, OOP and file handling.',
  NumPy: 'Work with fast n-dimensional arrays and vectorised mathematics.',
  Pandas: 'Clean, filter, group and reshape real datasets with Pandas DataFrames.',
  Statistics: 'Understand mean, median, mode, variance and probability for data analysis.',
  Matplotlib: 'Create line, bar, scatter and custom charts to tell stories with data.',
  Seaborn: 'Build beautiful statistical charts: distributions, heatmaps and pair plots.',
  'Power BI': 'Use Power Query, DAX and visuals to build interactive business dashboards.',
  Tableau: 'Design interactive visualisations and reports in Tableau.',
  'Data Analytics Projects': 'Apply everything to sales, HR, finance and marketing case studies.',
  'AI Fundamentals': 'What AI is, how it works and where it is used – no coding required.',
  'Python for AI': 'The Python libraries and tools used in every AI project.',
  Mathematics: 'Linear algebra and statistics you need for machine learning.',
  'Machine Learning': 'Supervised and unsupervised learning with hands-on scikit-learn.',
  'ML Algorithms': 'Regression, classification and clustering algorithms explained and coded.',
  'Deep Learning': 'Neural networks, backpropagation and training deep models.',
  NLP: 'Process and understand text: tokenisation, embeddings and transformers.',
  'Computer Vision': 'Image classification and recognition with CNNs.',
  'Generative AI': 'How LLMs and generative models work and how to build with them.',
  'Prompt Engineering': 'Write effective prompts to get reliable results from AI models.',
  'AI Tools': 'Use ChatGPT, Claude and other AI tools productively for study and work.',
  RAG: 'Ground LLM answers in your own documents with retrieval-augmented generation.',
  'AI Agents': 'Design agent workflows that plan, use tools and complete tasks.',
  'AI Projects': 'Build a chatbot, a prediction model and a recommendation system.',
};

const tagMap = {
  'Data Analytics': ['Analytics'], 'Artificial Intelligence': ['AI'],
};

const examples = {
  SQL: "SELECT c.name, SUM(o.amount) AS total\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.name\nORDER BY total DESC\nLIMIT 5;",
  MySQL: "CREATE TABLE students (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(150) UNIQUE\n);",
  Python: 'def greet(name):\n    return f"Namaskar, {name}!"\n\nprint(greet("Aarav"))',
  NumPy: 'import numpy as np\narr = np.array([10, 20, 30, 40])\nprint(arr.mean(), arr * 2)',
  Pandas: 'import pandas as pd\ndf = pd.read_csv("sales.csv")\nprint(df.groupby("region")["sales"].sum())',
  Statistics: 'import statistics as st\nmarks = [72, 85, 90, 66, 85]\nprint(st.mean(marks), st.median(marks), st.mode(marks))',
  Matplotlib: 'import matplotlib.pyplot as plt\nplt.bar(["Q1","Q2","Q3"], [120, 150, 180])\nplt.title("Quarterly Sales")\nplt.show()',
  'Advanced Excel': '=VLOOKUP(A2, Products!A:C, 3, FALSE)\n=SUMIFS(Sales[Amount], Sales[Region], "West")\n=IFERROR(B2/C2, 0)',
  'Power BI': 'Total Sales = SUM(Sales[Amount])\nSales LY = CALCULATE([Total Sales], SAMEPERIODLASTYEAR(Dates[Date]))',
  'Machine Learning': 'from sklearn.model_selection import train_test_split\nfrom sklearn.linear_model import LinearRegression\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2)\nmodel = LinearRegression().fit(X_tr, y_tr)\nprint(model.score(X_te, y_te))',
  'Prompt Engineering': 'Role: You are a senior data analyst.\nTask: Explain the attached sales table to a beginner.\nFormat: 3 bullet points, then one recommendation.',
};

export function lessonContent(course, module, lesson) {
  const code = examples[course.title] || examples[course.category === 'Data Analytics' ? 'Pandas' : 'Machine Learning'];
  return {
    overview: `In this lesson you will learn ${module.title.toLowerCase()} as part of the ${course.title} course. We start with the idea in simple words, then look at a practical example you can try yourself.`,
    points: [
      `What ${module.title} is and why it matters in real projects`,
      `How ${module.title} is used in the ${course.category} workflow`,
      'Common mistakes beginners make and how to avoid them',
      'A hands-on example you can run in the lab',
    ],
    marathi: `सोप्या भाषेत: ${module.title} हे ${course.title} मधील महत्त्वाचे concept आहे. Example नीट समजून घ्या आणि Lab मध्ये स्वतः करून पाहा.`,
    code,
    summary: `You now understand the basics of ${module.title}. Complete the practice exercise, then move to the next lesson.`,
  };
}

const hoursFor = (i) => [12, 15, 10, 20, 8, 14, 10, 9, 8, 18, 12, 25, 6, 10, 12, 20, 16, 22, 18, 16, 14, 6, 5, 12, 14, 24][i] ?? 10;

export const studentCourses = baseCourses.map((c, i) => {
  const modules = c.modules.map((m) => ({
    ...m,
    lessons: m.lessons.map((l, li) => ({
      ...l,
      id: `${c.id}-${m.id}-${li + 1}`,
      minutes: l.type === 'video' ? 12 + ((c.id + li) % 9) : l.type === 'pdf' ? 10 : 20,
    })),
  }));
  return {
    ...c,
    modules,
    hours: hoursFor(i),
    description: descriptions[c.title] || c.topics,
    tags: [...c.topics.split(',').map((t) => t.trim()).slice(0, 2), ...tagMap[c.category]],
    outcomes: c.topics.split(',').map((t) => `Confidently apply ${t.trim()} in real projects`).concat(['Build a portfolio-ready mini project']),
  };
});

export const allLessons = studentCourses.flatMap((c) =>
  c.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, courseId: c.id, moduleId: m.id, moduleTitle: m.title })))
);

export const findLesson = (id) => {
  const l = allLessons.find((x) => x.id === id);
  if (!l) return null;
  const course = studentCourses.find((c) => c.id === l.courseId);
  const module = course.modules.find((m) => m.id === l.moduleId);
  const list = course.modules.flatMap((m) => m.lessons);
  const idx = list.findIndex((x) => x.id === id);
  return { lesson: l, course, module, prev: list[idx - 1] || null, next: list[idx + 1] || null };
};

// Seed completion from the mock progress percentages so the demo starts realistic.
export function seedCompleted() {
  const done = [];
  studentCourses.forEach((c) => {
    const ls = c.modules.flatMap((m) => m.lessons);
    done.push(...ls.slice(0, Math.round((ls.length * c.progress) / 100)).map((l) => l.id));
  });
  return done;
}

export const seedAssignments = [
  { id: 1, title: 'Pivot Table Practice', courseId: 1, due: '2026-12-14', maxMarks: 20,
    brief: 'Using sales_2025.xlsx, create a pivot table showing monthly sales by region and add a slicer for category. Upload the .xlsx file.', status: 'pending' },
  { id: 2, title: 'Joins Worksheet', courseId: 2, due: '2026-12-16', maxMarks: 25,
    brief: 'Write 5 queries using INNER, LEFT and self joins on the retail database. Paste your queries in the answer box.', status: 'pending' },
  { id: 3, title: 'Pandas Cleaning Task', courseId: 6, due: '2026-12-20', maxMarks: 30,
    brief: 'Clean ecommerce.csv: handle missing values, remove duplicates, fix data types. Submit your notebook.', status: 'submitted', submittedAt: '2026-12-10', answer: 'Notebook link: https://colab.research.google.com/...' },
  { id: 4, title: 'Statistics Problem Set 1', courseId: 7, due: '2026-12-05', maxMarks: 20,
    brief: 'Solve 10 problems on mean, median, mode and standard deviation.', status: 'graded', submittedAt: '2026-12-04', marks: 17,
    feedback: 'Very good work. Revise the difference between population and sample standard deviation (Q7).' },
  { id: 5, title: 'Python Functions Exercise', courseId: 4, due: '2026-12-02', maxMarks: 15,
    brief: 'Write 5 functions (factorial, is_prime, reverse_string, count_vowels, fibonacci) with docstrings.', status: 'graded', submittedAt: '2026-12-01', marks: 14,
    feedback: 'Clean code and good docstrings. fibonacci could use memoization for speed.' },
  { id: 6, title: 'ML Concepts Short Answers', courseId: 16, due: '2026-12-28', maxMarks: 20,
    brief: 'Explain overfitting, bias-variance trade-off and cross-validation in your own words (200 words each).', status: 'pending' },
];

export const pythonExercises = [
  { id: 'py1', title: 'Average of a list', level: 'Easy',
    prompt: 'Write a function average(nums) that returns the average of a list of numbers.',
    starter: 'def average(nums):\n    # your code here\n    pass\n\nprint(average([10, 20, 30]))\n',
    tests: [['average([10, 20, 30]) == 20', 'average([10,20,30]) → 20'], ['average([5]) == 5', 'average([5]) → 5'], ['abs(average([1, 2]) - 1.5) < 1e-9', 'average([1,2]) → 1.5']] },
  { id: 'py2', title: 'Count vowels', level: 'Easy',
    prompt: 'Write count_vowels(text) that returns how many vowels (a, e, i, o, u – any case) are in the text.',
    starter: 'def count_vowels(text):\n    # your code here\n    pass\n\nprint(count_vowels("Data Analytics"))\n',
    tests: [['count_vowels("Data Analytics") == 5', '"Data Analytics" → 5'], ['count_vowels("AEIOU") == 5', '"AEIOU" → 5'], ['count_vowels("xyz") == 0', '"xyz" → 0']] },
  { id: 'py3', title: 'Grade calculator', level: 'Easy',
    prompt: 'Write grade(marks): 90+ → "A", 75–89 → "B", 60–74 → "C", below 60 → "F".',
    starter: 'def grade(marks):\n    # your code here\n    pass\n\nfor m in [95, 80, 65, 40]:\n    print(m, grade(m))\n',
    tests: [['grade(95) == "A"', '95 → A'], ['grade(75) == "B"', '75 → B'], ['grade(60) == "C"', '60 → C'], ['grade(59) == "F"', '59 → F']] },
  { id: 'py4', title: 'Word frequency', level: 'Medium',
    prompt: 'Write word_freq(sentence) that returns a dict of lowercase word → count.',
    starter: 'def word_freq(sentence):\n    # your code here\n    pass\n\nprint(word_freq("Data is data and AI is AI"))\n',
    tests: [['word_freq("a b a") == {"a": 2, "b": 1}', '"a b a" → {a:2, b:1}'], ['word_freq("Data data")["data"] == 2', 'case-insensitive']] },
  { id: 'py5', title: 'Pandas: total sales by region', level: 'Medium',
    prompt: 'sales.csv is available. Load it with pandas and create a variable region_sales = total "sales" per "region" (a Series), then print it.',
    starter: 'import pandas as pd\n\ndf = pd.read_csv("sales.csv")\nprint(df.head())\n\n# region_sales = ...\n',
    tests: [['round(float(region_sales["West"])) == 153000', 'West total = 153000'], ['len(region_sales) == 4', '4 regions (missing region dropped)']] },
  { id: 'py6', title: 'NumPy: normalise an array', level: 'Medium',
    prompt: 'Write normalize(arr) that scales a NumPy array to the range 0–1 using (x - min) / (max - min).',
    starter: 'import numpy as np\n\ndef normalize(arr):\n    # your code here\n    pass\n\nprint(normalize(np.array([10, 20, 30])))\n',
    tests: [['list(normalize(np.array([10, 20, 30]))) == [0.0, 0.5, 1.0]', '[10,20,30] → [0, 0.5, 1]']] },
];

export const sqlSeed = `
CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, name TEXT, city TEXT, segment TEXT);
INSERT INTO customers VALUES
 (1,'Aarav Patil','Pune','Retail'),(2,'Sneha Joshi','Mumbai','Corporate'),(3,'Omkar Shinde','Nashik','Retail'),
 (4,'Riya Kale','Pune','Corporate'),(5,'Vedant Gaikwad','Nagpur','Retail'),(6,'Neha Pawar','Mumbai','Home Office'),
 (7,'Kunal More','Aurangabad','Retail'),(8,'Isha Deshpande','Pune','Home Office');
CREATE TABLE products (product_id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);
INSERT INTO products VALUES
 (1,'Laptop','Electronics',55000),(2,'Mobile','Electronics',18000),(3,'Chair','Furniture',3200),
 (4,'Table','Furniture',8500),(5,'Printer','Office',12500),(6,'Headphones','Electronics',2500);
CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER, product_id INTEGER, quantity INTEGER, amount REAL, order_date TEXT);
INSERT INTO orders VALUES
 (101,1,1,1,55000,'2026-01-05'),(102,2,3,5,16000,'2026-01-07'),(103,3,2,2,36000,'2026-01-09'),(104,1,6,2,5000,'2026-01-12'),
 (105,4,4,2,17000,'2026-01-15'),(106,5,1,1,55000,'2026-01-18'),(107,2,5,1,12500,'2026-02-02'),(108,6,2,1,18000,'2026-02-05'),
 (109,7,3,4,12800,'2026-02-08'),(110,4,1,1,55000,'2026-02-11'),(111,8,6,3,7500,'2026-02-14'),(112,3,4,1,8500,'2026-02-18'),
 (113,1,2,1,18000,'2026-03-01'),(114,5,5,2,25000,'2026-03-04'),(115,2,1,1,55000,'2026-03-09');
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, department TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO employees VALUES
 (1,'Rahul Deshmukh','IT',95000,NULL),(2,'Priya Kulkarni','IT',82000,1),(3,'Amit Jadhav','Sales',60000,NULL),
 (4,'Pooja Naik','Sales',52000,3),(5,'Sagar Bhosale','HR',48000,NULL),(6,'Meera Kulkarni','Finance',70000,NULL),
 (7,'Rohan Patil','Sales',45000,3),(8,'Tanvi Shah','IT',61000,1);
`;

export const sqlExercises = [
  { id: 'sq1', title: 'All customers from Pune', level: 'Easy', prompt: 'Return name and segment of all customers whose city is Pune.',
    starter: 'SELECT name, segment\nFROM customers\n-- add a WHERE clause\n;', solution: "SELECT name, segment FROM customers WHERE city = 'Pune';" },
  { id: 'sq2', title: 'Employees per department', level: 'Easy', prompt: 'Count employees in each department. Columns: department, total. Order by total descending, then department.',
    starter: 'SELECT department, COUNT(*) AS total\nFROM employees\n;', solution: 'SELECT department, COUNT(*) AS total FROM employees GROUP BY department ORDER BY total DESC, department;', ordered: true },
  { id: 'sq3', title: 'Top 3 customers by revenue', level: 'Medium', prompt: 'Join customers and orders. Return name and total amount (as total) for the top 3 customers by total amount.',
    starter: 'SELECT c.name, SUM(o.amount) AS total\nFROM customers c\n-- join orders and complete\n;', solution: 'SELECT c.name, SUM(o.amount) AS total FROM customers c JOIN orders o ON o.customer_id = c.customer_id GROUP BY c.name ORDER BY total DESC LIMIT 3;', ordered: true },
  { id: 'sq4', title: 'Revenue by product category', level: 'Medium', prompt: 'Return category and total revenue (as revenue) per product category, highest first.',
    starter: '-- join orders with products\n', solution: 'SELECT p.category, SUM(o.amount) AS revenue FROM orders o JOIN products p ON p.product_id = o.product_id GROUP BY p.category ORDER BY revenue DESC;', ordered: true },
  { id: 'sq5', title: 'Above-average salaries', level: 'Medium', prompt: 'Using a subquery, return name and salary of employees earning more than the average salary.',
    starter: 'SELECT name, salary\nFROM employees\nWHERE salary > ( /* subquery */ );', solution: 'SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);' },
  { id: 'sq6', title: 'Customers with no orders', level: 'Hard', prompt: 'Return the names of customers who have never placed an order (use LEFT JOIN).',
    starter: 'SELECT c.name\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\n-- complete\n;', solution: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL;' },
];

export const notificationsSeed = [
  { id: 1, title: 'Assignment due soon', body: 'Pivot Table Practice is due on 14 Dec', link: '/student/assignments' },
  { id: 2, title: 'Feedback received', body: 'Statistics Problem Set 1 graded: 17/20', link: '/student/assignments' },
  { id: 3, title: 'New quiz available', body: 'Machine Learning Concepts – timed exam', link: '/student/quizzes' },
];
