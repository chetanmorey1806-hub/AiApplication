// Small CSV parser + column profiler used by the AI Data Analyzer.
export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  const [header = [], ...data] = rows;
  return { columns: header.map((h) => h.trim()), rows: data };
}

const isMissing = (v) => v === undefined || v === null || String(v).trim() === '' || ['na', 'n/a', 'null', 'nan'].includes(String(v).trim().toLowerCase());

export function profile(columns, rows) {
  return columns.map((name, ci) => {
    const values = rows.map((r) => r[ci]);
    const present = values.filter((v) => !isMissing(v));
    const nums = present.map(Number).filter((n) => !Number.isNaN(n));
    const numeric = present.length > 0 && nums.length / present.length > 0.9;
    const col = { name, missing: values.length - present.length, unique: new Set(present).size, type: numeric ? 'numeric' : 'text' };
    if (numeric) {
      const s = [...nums].sort((a, b) => a - b);
      const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
      const mid = Math.floor(s.length / 2);
      const std = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length);
      Object.assign(col, { mean, median: s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, min: s[0], max: s[s.length - 1], std, sum: nums.reduce((a, b) => a + b, 0) });
    } else {
      const counts = {};
      present.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
      col.top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    }
    return col;
  });
}

export const sampleCSV = `order_id,date,region,category,product,quantity,price,sales
1001,2026-01-05,West,Electronics,Laptop,2,55000,110000
1002,2026-01-07,East,Furniture,Chair,5,3200,16000
1003,2026-01-09,North,Electronics,Mobile,3,18000,54000
1004,2026-01-12,South,Office,Printer,1,,12500
1005,2026-01-15,West,Furniture,Table,2,8500,17000
1006,2026-01-18,East,Electronics,Laptop,1,55000,55000
1007,2026-01-21,North,Office,Paper,20,250,5000
1008,2026-01-25,,Electronics,Headphones,4,2500,10000
1009,2026-02-02,South,Furniture,Sofa,1,42000,42000
1010,2026-02-05,West,Office,Pen,50,20,1000
1011,2026-02-08,East,Electronics,Mobile,2,18000,36000
1012,2026-02-11,North,Furniture,Chair,6,3200,19200
1013,2026-02-14,South,Electronics,Laptop,,55000,
1014,2026-02-18,West,Office,Printer,2,12500,25000
1015,2026-02-22,East,Furniture,Table,3,8500,25500`;
