// SQL Lab engine: SQLite compiled to WebAssembly (sql.js), runs fully in the browser.
import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { sqlSeed } from '../data/studentData.js';

let sqlPromise = null;
export const loadSql = () => (sqlPromise ||= initSqlJs({ locateFile: () => wasmUrl }));

export async function freshDb() {
  const SQL = await loadSql();
  const db = new SQL.Database();
  db.run(sqlSeed);
  return db;
}

export function runQuery(db, sql) {
  const t0 = performance.now();
  const results = db.exec(sql); // [{columns, values}] for each statement that returns rows
  return { results, ms: Math.round(performance.now() - t0), changes: db.getRowsModified() };
}

export function schemaOf(db) {
  const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")[0]?.values.map((r) => r[0]) || [];
  return tables.map((t) => ({
    name: t,
    columns: db.exec(`PRAGMA table_info(${t})`)[0].values.map((r) => ({ name: r[1], type: r[2] || 'TEXT' })),
    rows: db.exec(`SELECT COUNT(*) FROM ${t}`)[0].values[0][0],
  }));
}

const norm = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v === null ? 'NULL' : String(v));

// Compare the student's query with the reference solution on a clean copy of the database.
export async function checkAnswer(userSql, solutionSql, ordered) {
  const db1 = await freshDb();
  const db2 = await freshDb();
  try {
    const got = db1.exec(userSql).pop();
    const exp = db2.exec(solutionSql).pop();
    if (!got) return { pass: false, msg: 'Your query did not return any rows.' };
    if (got.columns.length !== exp.columns.length) return { pass: false, msg: `Expected ${exp.columns.length} column(s) (${exp.columns.join(', ')}), got ${got.columns.length}.` };
    const a = got.values.map((r) => JSON.stringify(r.map(norm)));
    const b = exp.values.map((r) => JSON.stringify(r.map(norm)));
    if (a.length !== b.length) return { pass: false, msg: `Expected ${b.length} row(s), got ${a.length}.` };
    const same = ordered ? a.every((r, i) => r === b[i]) : [...a].sort().join() === [...b].sort().join();
    if (!same) return { pass: false, msg: ordered ? 'Rows or their order do not match the expected result.' : 'Rows do not match the expected result.' };
    return { pass: true, msg: 'Correct! Your result matches the expected output.' };
  } catch (e) {
    return { pass: false, msg: e.message };
  } finally { db1.close(); db2.close(); }
}
