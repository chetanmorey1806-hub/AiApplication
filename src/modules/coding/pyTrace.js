// Records every executed line of a Python program (line, variables, output) using sys.settrace in Pyodide.
import { runPython } from '../../services/pythonRunner.js';

const MARK = '@@TRACE@@';
export const MAX_STEPS = 300;

export async function tracePython(code) {
  const wrapper = `
import sys, json, io
_steps = []
_out = io.StringIO()
class _Stop(Exception): pass
def _vars(d):
    r = {}
    for k, v in d.items():
        if k.startswith('_') or type(v).__name__ in ('module',): continue
        try: t = repr(v)
        except Exception: t = '?'
        if callable(v) and hasattr(v, '__name__'): t = 'function ' + v.__name__
        r[k] = t if len(t) < 90 else t[:87] + '...'
    return r
def _trace(frame, event, arg):
    if frame.f_code.co_filename != 'main.py': return None
    if event in ('line', 'return'):
        if len(_steps) >= ${MAX_STEPS}: raise _Stop()
        f = frame; stack = []
        while f and f.f_code.co_filename == 'main.py':
            stack.append([f.f_code.co_name if f.f_code.co_name != '<module>' else 'main program', _vars(f.f_locals)]); f = f.f_back
        _steps.append({'line': frame.f_lineno, 'event': event, 'ret': repr(arg)[:90] if event == 'return' and frame.f_code.co_name != '<module>' else None, 'stack': stack[::-1], 'out': _out.getvalue()})
    return _trace
_real = sys.stdout
_err = None
try:
    _c = compile(${JSON.stringify(code)}, 'main.py', 'exec')
    sys.stdout = _out
    sys.settrace(_trace)
    exec(_c, {'__name__': '__main__'})
except _Stop: _err = 'LIMIT'
except BaseException as e:
    _line = getattr(e, 'lineno', None)
    _tb = e.__traceback__
    while _tb:
        if _tb.tb_frame.f_code.co_filename == 'main.py': _line = _tb.tb_lineno
        _tb = _tb.tb_next
    _err = type(e).__name__ + ': ' + str(e) + (' (line ' + str(_line) + ')' if _line else '')
finally:
    sys.settrace(None); sys.stdout = _real
print('${MARK}' + json.dumps({'steps': _steps, 'error': _err, 'out': _out.getvalue()}))
`;
  const r = await runPython(wrapper);
  const i = r.stdout?.indexOf(MARK) ?? -1;
  if (i < 0) return { steps: [], error: r.error || 'The program could not be traced.', out: '' };
  return JSON.parse(r.stdout.slice(i + MARK.length));
}
