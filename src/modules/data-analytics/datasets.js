// Sample datasets used by the Data Analytics module, the Data Analyzer and the practice labs.
// They intentionally contain a few blanks and inconsistencies for cleaning practice.
import { generatedDatasets } from './generated.js';
import { sampleCSV } from '../data-analyzer/csv.js';

export const datasets = [
  {
    id: 'sales',
    name: 'Retail Sales (Q1 2026)',
    file: 'retail_sales.csv',
    description: '15 orders across 4 regions and 3 categories. Two rows have missing values.',
    csv: sampleCSV,
  },
  {
    id: 'students',
    name: 'Student Performance',
    file: 'student_performance.csv',
    description: 'Marks in three subjects, attendance and study hours for 16 students.',
    csv: `student_id,name,gender,city,study_hours,attendance_pct,maths,science,english
S01,Aarav Patil,M,Pune,12,92,78,82,74
S02,Sneha Joshi,F,Mumbai,15,95,88,91,85
S03,Rohan Jadhav,M,Nashik,6,70,55,60,62
S04,Priya Kulkarni,F,Pune,10,88,72,75,80
S05,Omkar Shinde,M,Nagpur,4,65,42,48,58
S06,Isha Deshpande,F,Pune,14,97,90,86,92
S07,Siddharth Naik,M,Mumbai,9,80,68,70,66
S08,Pooja More,F,Kolhapur,11,90,75,79,83
S09,Yash Shinde,M,Aurangabad,7,72,60,58,64
S10,Neha Pawar,F,Pune,13,93,84,88,81
S11,Kunal Gaikwad,M,Nashik,5,,50,52,55
S12,Ananya Rao,F,Mumbai,16,98,95,93,90
S13,Vikram Chavan,M,Satara,8,78,64,66,
S14,Riya Bhosale,F,Pune,12,91,80,77,86
S15,Aditya Kale,M,Nagpur,3,60,38,44,50
S16,Tanvi Sawant,F,Mumbai,10,86,73,71,78`,
  },
  {
    id: 'employees',
    name: 'Employee HR Data',
    file: 'employees.csv',
    description: '14 employees with department, salary, experience and rating.',
    csv: `emp_id,name,department,city,experience_years,salary,rating,joined
E101,Rahul Deshmukh,Analytics,Pune,8,1450000,4.6,2018-04-02
E102,Meera Iyer,Engineering,Bengaluru,5,1600000,4.2,2021-07-12
E103,Arjun Mehta,Sales,Mumbai,3,720000,3.8,2023-01-09
E104,Kavya Nair,Analytics,Pune,2,650000,4.4,2024-06-17
E105,Sanjay Kulkarni,Finance,Mumbai,12,1980000,4.1,2014-11-03
E106,Divya Shah,HR,Pune,6,880000,4.5,2020-02-24
E107,Nikhil Patil,Engineering,Pune,9,2100000,4.7,2017-09-18
E108,Fatima Shaikh,Sales,Nagpur,4,780000,3.6,2022-03-14
E109,Rohit Verma,Engineering,Bengaluru,1,900000,4.0,2025-08-01
E110,Snehal Jagtap,Finance,Pune,7,1250000,4.3,2019-05-27
E111,Amit Joshi,Analytics,Mumbai,10,1750000,4.8,2016-01-11
E112,Pallavi Rane,HR,Mumbai,3,610000,3.9,2023-10-30
E113,Manoj Gupta,Sales,Pune,11,1320000,4.2,2015-06-08
E114,Shruti Kale,Engineering,Pune,4,1400000,4.4,2022-12-05`,
  },
  {
    id: 'customers',
    name: 'Customers (needs cleaning)',
    file: 'customers_raw.csv',
    description: 'Customer list with inconsistent city names, blanks and a duplicate – perfect for cleaning practice.',
    csv: `customer_id,name,email,city,signup_date,plan,monthly_spend
C001,Aarav Patil,aarav@example.com,Pune,2026-01-04,Pro,499
C002,Sneha Joshi,sneha@example.com,pune ,2026-01-09,Free,0
C003,Rohan Jadhav,,Mumbai,2026-01-15,Premium,1499
C004,Priya Kulkarni,priya@example.com,MUMBAI,2026-02-02,Pro,499
C005,Omkar Shinde,omkar@example.com,Nashik,2026-02-11,Free,
C006,Isha Deshpande,isha@example.com,Pune,2026-02-19,Premium,1499
C006,Isha Deshpande,isha@example.com,Pune,2026-02-19,Premium,1499
C007,Siddharth Naik,sid@example.com,Nagpur,2026-03-01,Pro,499
C008,Pooja More,pooja@example.com,nagpur,2026-03-08,Free,0
C009,Yash Shinde,yash@example.com,Kolhapur,2026-03-20,Pro,499
C010,Neha Pawar,neha@example.com,Pune,2026-03-27,Premium,1499`,
  },
];

export const allDatasets = [...datasets, ...generatedDatasets];
export const datasetById = (id) => allDatasets.find((d) => d.id === id);

export function downloadText(filename, text, type = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  Object.assign(document.createElement('a'), { href: url, download: filename }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
