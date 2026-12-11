/* Python Lab runtime: Pyodide (CPython compiled to WebAssembly) running in a Web Worker.
   Kept as a static file so it loads as a classic worker in both dev and production. */
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
importScripts(PYODIDE_URL + 'pyodide.js');

const ready = loadPyodide({ indexURL: PYODIDE_URL }).then((py) => { postMessage({ type: 'ready' }); return py; });
ready.catch((e) => postMessage({ type: 'load-error', error: String(e && e.message || e) }));

function cleanError(msg) {
  // Keep only the student's part of the traceback (frames from <exec>) and the final error line.
  const lines = String(msg).split('\n');
  const start = lines.findIndex((l) => l.includes('File "<exec>"'));
  const kept = (start >= 0 ? lines.slice(start) : lines.slice(-3)).filter((l) => !l.includes('/lib/python') && !l.includes('_pyodide'));
  return kept.join('\n').replace(/File "<exec>"/g, 'File "main.py"').trim();
}

self.onmessage = async (e) => {
  const { id, code, tests = [], files = {} } = e.data;
  const stdout = [];
  const stderr = [];
  let py;
  try { py = await ready; } catch (err) { postMessage({ type: 'result', id, error: 'Could not load the Python runtime. Check your internet connection.', stdout: '', tests: [] }); return; }
  try {
    py.setStdout({ batched: (s) => stdout.push(s) });
    py.setStderr({ batched: (s) => stderr.push(s) });
    for (const [name, content] of Object.entries(files)) py.FS.writeFile(name, content);
    await py.loadPackagesFromImports(code + '\n' + tests.map((t) => t[0]).join('\n'));
    postMessage({ type: 'started', id }); // packages loaded – the main thread starts its timeout now
    const ns = py.globals.get('dict')();
    const t0 = performance.now();
    let error = null;
    try { await py.runPythonAsync(code, { globals: ns }); } catch (err) { error = cleanError(err.message); }
    const results = [];
    if (!error) {
      for (const [expr, label] of tests) {
        try {
          const ok = await py.runPythonAsync(`bool(${expr})`, { globals: ns });
          results.push({ label, pass: ok === true });
        } catch (err) {
          results.push({ label, pass: false, msg: cleanError(err.message).split('\n').pop() });
        }
      }
    }
    ns.destroy();
    postMessage({ type: 'result', id, stdout: stdout.join('\n'), stderr: stderr.join('\n'), error, tests: results, ms: Math.round(performance.now() - t0) });
  } catch (err) {
    postMessage({ type: 'result', id, stdout: stdout.join('\n'), error: cleanError(err.message), tests: [] });
  }
};
