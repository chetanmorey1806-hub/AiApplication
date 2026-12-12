let worker = null; let seq = 0; const waiting = new Map();
const failAll = () => { waiting.forEach(({ reject }) => reject(new Error('Background processing stopped. Please try again.'))); waiting.clear(); worker = null; };

/** runJob('parse', { file, sheet }) | runJob('analyse', { columns, rows }) */
export function runJob(job, payload) {
  if (!worker) {
    worker = new Worker(new URL('./analysis.worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { const w = waiting.get(data.id); waiting.delete(data.id); if (data.error) w?.reject(new Error(data.error)); else w?.resolve(data.result); };
    worker.onerror = failAll;
  }
  return new Promise((resolve, reject) => { const id = ++seq; waiting.set(id, { resolve, reject }); worker.postMessage({ id, job, payload }); });
}
