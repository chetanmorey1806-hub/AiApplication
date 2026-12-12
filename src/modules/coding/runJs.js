/** Runs JavaScript in a fresh Web Worker. Resolves { logs, error, results, ms }. Stops after timeoutMs. */
export function runJs(code, tests = [], timeoutMs = 3000) {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./js.worker.js', import.meta.url), { type: 'module' });
    const finish = (r) => { clearTimeout(timer); worker.terminate(); resolve(r); };
    const timer = setTimeout(() => finish({ logs: [], error: `TimeoutError: the code ran longer than ${timeoutMs / 1000} seconds. Look for a loop that never ends.`, results: [], ms: timeoutMs }), timeoutMs);
    worker.onmessage = (e) => finish(e.data);
    worker.onerror = (e) => { e.preventDefault(); finish({ logs: [], error: e.message || 'The code could not be run.', results: [], ms: 0 }); };
    worker.postMessage({ code, tests });
  });
}
