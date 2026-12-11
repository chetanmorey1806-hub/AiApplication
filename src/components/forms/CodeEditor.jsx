// Lightweight code editor: textarea with line numbers, Tab indentation and Ctrl/Cmd+Enter to run.
export default function CodeEditor({ value, onChange, onRun, minHeight = 300 }) {
  const lines = value.split('\n').length;
  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun?.(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.target;
      const { selectionStart: s, selectionEnd: end } = el;
      const next = value.slice(0, s) + '    ' + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4; });
    }
  };
  return (
    <div style={{ display: 'flex', background: '#0b0618', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
      <pre aria-hidden style={{ margin: 0, padding: '14px 10px', textAlign: 'right', color: '#5d5487', fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: 14, lineHeight: 1.6, userSelect: 'none', background: '#0f0a22' }}>
        {Array.from({ length: Math.max(lines, 1) }, (_, i) => i + 1).join('\n')}
      </pre>
      <textarea className="editor" spellCheck={false} value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown}
        style={{ border: 'none', borderRadius: 0, minHeight, whiteSpace: 'pre', overflowWrap: 'normal', overflowX: 'auto' }} />
    </div>
  );
}
