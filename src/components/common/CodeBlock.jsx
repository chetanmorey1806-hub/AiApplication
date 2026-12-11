import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

/** Monospace code block with a language tag and copy-to-clipboard button. */
export default function CodeBlock({ code, lang }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard blocked */ }
  };
  return (
    <div className="relative mt-2 overflow-hidden rounded-xl border border-line bg-[#0b0618]">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5 text-[11px] uppercase tracking-wider text-[#a69dcc]">
        <span>{lang || 'code'}</span>
        <button type="button" onClick={copy} className="flex cursor-pointer items-center gap-1 rounded-md border-0 bg-transparent px-1.5 py-0.5 text-[#a69dcc] hover:text-white" aria-label="Copy code">
          {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto p-3.5 text-[13px] leading-relaxed text-[#e6e1ff]"><code>{code}</code></pre>
    </div>
  );
}
