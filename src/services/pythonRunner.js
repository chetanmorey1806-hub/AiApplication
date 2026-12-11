// Main-thread wrapper around public/pyodide-worker.js with an execution timeout.
let worker = null;
let status = 'idle'; // idle | loading | ready | error
const listeners = new Set();
const pending = new Map();
let seq = 0;

const setStatus = (s) => { status = s; listeners.forEach((fn) => fn(s)); };

function spawn() {
  worker = new Worker('/pyodide-worker.js');
  setStatus('loading');
  worker.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'ready') setStatus('ready');
    else if (m.type === 'load-error') setStatus('error');
    else if (m.type === 'started') pending.get(m.id)?.started();
    else if (m.type === 'result') { pending.get(m.id)?.resolve(m); pending.delete(m.id); }
  };
  worker.onerror = () => setStatus('error');
}

export function warmUpPython() { if (!worker) spawn(); }
export function onPythonStatus(fn) { listeners.add(fn); fn(status); return () => listeners.delete(fn); }

export function runPython(code, { tests = [], files = {}, timeoutMs = 10000 } = {}) {
  if (!worker) spawn();
  const id = ++seq;
  return new Promise((resolve) => {
    let timer;
    pending.set(id, {
      started: () => {
        timer = setTimeout(() => {
          // Infinite loop or very slow code: kill the worker and start a fresh runtime.
          pending.delete(id);
          worker.terminate(); worker = null;
          resolve({ stdout: '', error: `TimeoutError: your code ran longer than ${timeoutMs / 1000} seconds (infinite loop?). The Python runtime was restarted.`, tests: [] });
          spawn();
        }, timeoutMs);
      },
      resolve: (m) => { clearTimeout(timer); resolve(m); },
    });
    worker.postMessage({ id, code, tests, files });
  });
}
