import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ClipboardList, Copy, FlaskConical, Hammer, Library, Pencil, Save, Scale, SlidersHorizontal, Sparkles, Trash2, Wand2, X } from 'lucide-react';
import { LevelBadge, Modal, PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { SourceNote, Stars, TabBar, useConfirm } from '../../components/common/Learning.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import useTabParam from '../../hooks/useTabParam.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { buildPrompt, emptyPrompt, improvePrompt, parts, sampleDistribution, scorePrompt } from '../../modules/prompts/promptEngine.js';
import { categories, promptAssignments, promptLibrary } from '../../modules/prompts/library.js';
import { reply } from '../../modules/ai-tutor/tutorEngine.js';

const tabs = [['builder', 'Builder', Hammer], ['library', 'Library', Library], ['improve', 'Improve', Wand2], ['compare', 'Compare', Scale], ['test', 'Test', FlaskConical], ['parameters', 'Parameter lab', SlidersHorizontal], ['assignments', 'Assignments', ClipboardList]];

function ScoreCard({ text, title = 'Prompt check' }) {
  const s = useMemo(() => scorePrompt(text), [text]);
  return (
    <div className="card">
      <div className="row between"><h3 style={{ fontSize: 16 }}>{title}</h3><b className="text-2xl">{s.score}<span className="muted small">/100</span></b></div>
      <div className="progress mt-2"><span style={{ width: `${s.score}%` }} /></div>
      <p className="muted small mt-2">{text.trim() ? `${s.label} · ${s.words} words · about ${s.tokens} tokens` : 'Write a prompt to see its score.'}</p>
      <ul className="m-0 mt-3 list-none space-y-1.5 p-0">
        {s.results.map((r) => <li key={r.id} className="small flex items-center gap-2">{r.ok ? <Check size={15} color="var(--success)" /> : <X size={15} color="var(--muted)" />}<span className={r.ok ? '' : 'muted'}>{r.label}</span><span className="sr-only">{r.ok ? 'present' : 'missing'}</span></li>)}
      </ul>
      {text.trim() && s.tips.length > 0 && <div className="mt-3"><b className="small">Suggestions</b><ul className="muted small m-0 mt-1 space-y-1 pl-4">{s.tips.slice(0, 4).map((t) => <li key={t}>{t}</li>)}</ul></div>}
    </div>
  );
}

const candidates = [['Pune', 4.2], ['Mumbai', 3.6], ['Nashik', 2.4], ['Delhi', 1.9], ['Nagpur', 1.5], ['Paris', 0.2], ['banana', -2]];
function ParameterLab() {
  const [temp, setTemp] = useState(0.7);
  const [topP, setTopP] = useState(1);
  const [picks, setPicks] = useState([]);
  const dist = sampleDistribution(candidates, temp, topP);
  const draw = () => setPicks(Array.from({ length: 20 }, () => { let r = Math.random(); for (const d of dist) { r -= d.final; if (r <= 0) return d.token; } return dist[0].token; }));
  return (
    <>
      <SourceNote kind="rules">The formula is the one language models use (softmax with temperature, then top-p). The seven starting scores are invented for teaching.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="card list">
          <label className="field"><span className="row between">Temperature <b className="text-ink">{temp.toFixed(1)}</b></span><input type="range" min="0" max="2" step="0.1" value={temp} onChange={(e) => setTemp(Number(e.target.value))} /></label>
          <p className="muted small">Low: the top word nearly always wins. High: unlikely words get a real chance.</p>
          <label className="field"><span className="row between">Top-p <b className="text-ink">{topP.toFixed(2)}</b></span><input type="range" min="0.1" max="1" step="0.05" value={topP} onChange={(e) => setTopP(Number(e.target.value))} /></label>
          <p className="muted small">Keeps the most likely words until their total reaches top-p. The rest are removed.</p>
          <button className="btn primary" onClick={draw}>Draw 20 words</button>
        </div>
        <div className="card">
          <h3 className="mb-1" style={{ fontSize: 16 }}>“The student took a train to …”</h3>
          <p className="muted small mb-4">Probability of each next word</p>
          <div className="list" style={{ gap: 12 }}>
            {dist.map((d) => (
              <div key={d.token} className="grid items-center gap-3" style={{ gridTemplateColumns: '80px 1fr 58px', opacity: d.keep ? 1 : 0.45 }}>
                <span className="small">{d.token}</span>
                <div className="progress"><span style={{ width: `${d.final * 100}%`, background: 'var(--c1)' }} /></div>
                <span className="small text-right">{d.keep ? `${(d.final * 100).toFixed(1)}%` : 'cut'}</span>
              </div>
            ))}
          </div>
          {picks.length > 0 && <p className="small mt-4" style={{ lineHeight: 1.8 }}><b>Drawn:</b> {picks.join(', ')}</p>}
        </div>
      </div>
    </>
  );
}

function Assignments({ onToast }) {
  const st = useStudent();
  const [work, setWork] = usePersisted('prompt_assignments_v1', {});
  const [open, setOpen] = useState(promptAssignments[0].id);
  const a = promptAssignments.find((x) => x.id === open);
  const w = work[open] ?? { text: '' };
  const set = (patch) => setWork((s) => ({ ...s, [open]: { ...(s[open] ?? { text: '' }), ...patch } }));
  const check = () => {
    const s = scorePrompt(w.text);
    const problems = s.results.filter((r) => a.need.includes(r.id) && !r.ok).map((r) => r.fix);
    const lower = w.text.toLowerCase();
    const miss = (a.words || []).filter((x) => !lower.includes(x));
    if (miss.length) problems.push(`Mention: ${miss.join(', ')}.`);
    if (!problems.length && s.score < a.min) problems.push(`Score ${s.score}; this task needs ${a.min}. ${s.tips[0] ?? ''}`);
    const pass = !problems.length;
    if (pass && !w.passed) { st.track('promptTask', 15); st.recordAnswers([{ topicId: 'prompt-engineering', ok: true }]); onToast('Assignment passed'); }
    set({ passed: w.passed || pass, result: { pass, score: s.score, problems } });
  };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className="card list" style={{ padding: 14 }}>
        {promptAssignments.map((x) => (
          <button key={x.id} type="button" className="list-item cursor-pointer text-left" style={{ borderColor: x.id === open ? 'var(--primary)' : undefined }} onClick={() => setOpen(x.id)}>
            <span className="flex-1"><b className="small block">{x.title}</b><span className="muted" style={{ fontSize: 12 }}>{x.level}</span></span>{work[x.id]?.passed && <Check size={16} color="var(--success)" aria-label="Passed" />}
          </button>
        ))}
      </div>
      <div className="card list">
        <div className="row between wrap"><h3>{a.title}</h3><LevelBadge level={a.level} /></div>
        <p style={{ lineHeight: 1.6 }}>{a.brief}</p>
        <label className="field">Your prompt<textarea className="input" rows={9} maxLength={4000} value={w.text} onChange={(e) => set({ text: e.target.value, result: null })} /></label>
        <button className="btn primary" style={{ width: 'fit-content' }} disabled={!w.text.trim()} onClick={check}>Check my prompt</button>
        {w.result && (
          <div className="list-item small" style={{ display: 'block', borderColor: w.result.pass ? 'var(--success)' : 'var(--warning)' }} role="status">
            <b>{w.result.pass ? `Passed with ${w.result.score}/100` : 'Not there yet'}</b>
            {!w.result.pass && <ul className="m-0 mt-2 space-y-1 pl-4">{w.result.problems.map((x) => <li key={x}>{x}</li>)}</ul>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PromptLab() {
  const st = useStudent();
  const [tab, setTab] = useTabParam(tabs.map((t) => t[0]));
  const [form, setForm] = usePersisted('prompt_draft_v1', { ...emptyPrompt, ...promptLibrary[0].parts });
  const [saved, setSaved] = usePersisted('prompts_v1', []); // { id, title, text, favourite, rating, at }
  const [ratings, setRatings] = usePersisted('prompt_ratings_v1', {});
  const [favs, setFavs] = usePersisted('prompt_favs_v1', []);
  const [cat, setCat] = useState('All');
  const [raw, setRaw] = useState('Tell me about SQL joins');
  const [a, setA] = useState('Explain pivot tables');
  const [b, setB] = useState('Act as a patient Excel teacher. I know basic formulas. Explain pivot tables for beginners as numbered steps with one sales example. Use at most 150 words.');
  const [testText, setTestText] = useState('');
  const [output, setOutput] = useState(null);
  const [saving, setSaving] = useState(null); // { id?, title, text }
  const [toast, setToast] = useState('');
  const [dialog, ask] = useConfirm();

  const text = useMemo(() => buildPrompt(form), [form]);
  const improved = useMemo(() => improvePrompt(raw), [raw]);
  const copy = async (t) => { try { await navigator.clipboard.writeText(t); setToast('Copied'); } catch { setToast('Copying is blocked by the browser'); } };
  const toTest = (t) => { setTestText(t); setOutput(null); setTab('test'); };
  const save = (e) => {
    e.preventDefault();
    const row = { ...saving, title: saving.title.trim(), at: new Date().toISOString() };
    if (row.id) setSaved((s) => s.map((x) => (x.id === row.id ? { ...x, ...row } : x)));
    else { setSaved((s) => [{ ...row, id: Date.now(), rating: 0 }, ...s]); st.track('prompt', 3); }
    setSaving(null); setToast('Prompt saved');
  };
  const run = () => {
    const task = testText.match(/Task:\s*([\s\S]*?)(?:\n\n|$)/i)?.[1] ?? testText;
    setOutput({ ...reply(task, /marathi|मराठी/i.test(testText) ? 'mr' : 'en', /beginner|simple/i.test(testText) ? 'beginner' : /step/i.test(testText) ? 'advanced' : 'auto'), score: scorePrompt(testText) });
    st.track('promptTest', 1);
  };
  const lib = promptLibrary.filter((x) => cat === 'All' || (cat === 'Favourites' ? favs.includes(x.id) : x.category === cat));

  return (
    <>
      <PageHead title="Prompt Engineering Playground" subtitle="Build, improve, compare and test prompts you can use in any AI tool" />
      <TabBar tabs={tabs} value={tab} onChange={setTab} />

      {tab === 'builder' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <div className="card list">
            <div className="row between"><h3 style={{ fontSize: 16 }}>Prompt parts</h3><button className="btn sm" onClick={() => setForm(emptyPrompt)}>Clear</button></div>
            {parts.map((f) => (
              <label key={f.key} className="field"><span><b className="text-ink">{f.label}</b>{f.required && ' (required)'} · {f.hint}</span>
                {f.area ? <textarea className="input" rows={f.key === 'context' || f.key === 'format' ? 3 : 2} value={form[f.key]} placeholder={f.placeholder} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
                  : <><input className="input" list={`tips-${f.key}`} value={form[f.key]} placeholder={f.placeholder} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} /><datalist id={`tips-${f.key}`}>{f.tips.map((t) => <option key={t} value={t} />)}</datalist></>}
              </label>
            ))}
          </div>
          <div className="list lg:sticky lg:top-24">
            <div className="card">
              <h3 style={{ fontSize: 16 }}>Your prompt</h3>
              {text ? <CodeBlock code={text} lang="prompt" /> : <EmptyState icon={Hammer} title="Nothing to show yet" text="Fill in the task to start." />}
              <div className="row wrap mt">
                <button className="btn primary" disabled={!form.task.trim()} onClick={() => setSaving({ title: form.task.split('\n')[0].slice(0, 60), text })}><Save size={16} /> Save</button>
                <button className="btn" disabled={!text} onClick={() => toTest(text)}><FlaskConical size={16} /> Test</button>
              </div>
            </div>
            <ScoreCard text={text} />
          </div>
        </div>
      )}

      {tab === 'library' && (
        <>
          <div className="st-section-title" style={{ marginTop: 0 }}><h3>My prompts</h3><span className="muted small">{saved.length} saved</span></div>
          {saved.length ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[...saved].sort((x, y) => (y.favourite ? 1 : 0) - (x.favourite ? 1 : 0)).map((x) => (
                <div key={x.id} className="card flex flex-col gap-3">
                  <div className="row between"><b>{x.title}</b><Stars value={x.rating} onChange={(v) => setSaved((s) => s.map((y) => (y.id === x.id ? { ...y, rating: v } : y)))} /></div>
                  <p className="muted small line-clamp-3 flex-1 whitespace-pre-line">{x.text}</p>
                  <div className="row wrap">
                    <button className="btn sm" aria-pressed={!!x.favourite} onClick={() => setSaved((s) => s.map((y) => (y.id === x.id ? { ...y, favourite: !y.favourite } : y)))}>{x.favourite ? '★ Favourite' : '☆ Favourite'}</button>
                    <button className="btn sm" onClick={() => copy(x.text)}><Copy size={14} /> Copy</button>
                    <button className="btn sm" onClick={() => toTest(x.text)}>Test</button>
                    <button className="btn sm" aria-label={`Edit ${x.title}`} onClick={() => setSaving(x)}><Pencil size={14} /></button>
                    <button className="btn sm danger" aria-label={`Delete ${x.title}`} onClick={() => ask({ title: 'Delete this prompt?', text: x.title, onConfirm: () => setSaved((s) => s.filter((y) => y.id !== x.id)) })}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          ) : <div className="card"><EmptyState icon={Save} title="No saved prompts" text="Build a prompt and save it, or start from a template below." /></div>}

          <div className="st-section-title"><h3>Templates</h3></div>
          <div className="mode-strip mb-4">{['All', 'Favourites', ...categories].map((c) => <button key={c} className={`mode-chip ${cat === c ? 'on' : ''}`} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}</div>
          {!lib.length && <div className="card"><EmptyState icon={Library} title="No templates here" text="Mark a template as favourite to find it quickly." /></div>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {lib.map((x) => (
              <div key={x.id} className="card flex flex-col gap-3">
                <div className="row between"><span className="badge blue">{x.category}</span><Stars value={ratings[x.id]} label={`Your rating for ${x.title}`} onChange={(v) => setRatings((r) => ({ ...r, [x.id]: v }))} /></div>
                <b>{x.title}</b>
                <p className="muted small line-clamp-3 flex-1">{x.parts.task}</p>
                <div className="row wrap">
                  <button className="btn sm primary" onClick={() => { setForm(x.parts); setTab('builder'); }}>Use template</button>
                  <button className="btn sm" aria-pressed={favs.includes(x.id)} onClick={() => setFavs((f) => (f.includes(x.id) ? f.filter((y) => y !== x.id) : [...f, x.id]))}>{favs.includes(x.id) ? '★' : '☆'} Favourite</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'improve' && (
        <>
          <SourceNote kind="rules">Suggestions come from a checklist of prompt parts. Fill in the [brackets] yourself: only you know the real context.</SourceNote>
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <div className="list">
              <div className="card"><label className="field">Your prompt<textarea className="input" rows={7} value={raw} onChange={(e) => setRaw(e.target.value)} maxLength={4000} /></label></div>
              <ScoreCard text={raw} title="Before" />
            </div>
            <div className="list">
              <div className="card">
                <div className="row between"><h3 style={{ fontSize: 16 }}>Improved version</h3><Sparkles size={18} color="var(--primary)" /></div>
                {raw.trim() ? <CodeBlock code={improved.text} lang="prompt" /> : <p className="muted small mt-3">Write a prompt on the left.</p>}
                <div className="row wrap mt">
                  <button className="btn primary" disabled={!raw.trim()} onClick={() => setSaving({ title: raw.slice(0, 60), text: improved.text })}><Save size={16} /> Save</button>
                  <button className="btn" disabled={!raw.trim()} onClick={() => { setA(raw); setB(improved.text); setTab('compare'); }}><Scale size={16} /> Compare</button>
                </div>
              </div>
              <ScoreCard text={raw.trim() ? improved.text : ''} title="After" />
            </div>
          </div>
        </>
      )}

      {tab === 'compare' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {[['Prompt A', a, setA], ['Prompt B', b, setB]].map(([l, v, set]) => (
            <div key={l} className="list"><div className="card"><label className="field">{l}<textarea className="input" rows={8} value={v} onChange={(e) => set(e.target.value)} maxLength={4000} /></label></div><ScoreCard text={v} title={l} /></div>
          ))}
          <div className="card lg:col-span-2" role="status">{(() => {
            const x = scorePrompt(a); const y = scorePrompt(b); const d = y.score - x.score;
            const extra = (p, q) => p.results.filter((r, i) => r.ok && !q.results[i].ok).map((r) => r.label.toLowerCase());
            const win = d >= 0 ? extra(y, x) : extra(x, y);
            return d === 0 ? <b>Both prompts score the same.</b> : <><b>Prompt {d > 0 ? 'B' : 'A'} is {Math.abs(d)} points stronger.</b>{win.length > 0 && <p className="muted small mt-1">It includes: {win.join(', ')}.</p>}</>;
          })()}</div>
        </div>
      )}

      {tab === 'test' && (
        <>
          <SourceNote kind="simulated">The reply below is put together from DataMind lessons, so you can practise the workflow. Paste the prompt into a real AI tool to see how a model answers it.</SourceNote>
          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,1fr)]">
            <div className="list">
              <div className="card">
                <label className="field">Prompt<textarea className="input" rows={8} value={testText} onChange={(e) => setTestText(e.target.value)} maxLength={4000} placeholder="Write a prompt, or send one here from the Builder" /></label>
                <div className="row wrap mt"><button className="btn primary" disabled={!testText.trim()} onClick={run}><FlaskConical size={16} /> Run simulation</button><button className="btn" disabled={!testText} onClick={() => copy(testText)}><Copy size={16} /> Copy for a real AI tool</button></div>
              </div>
              {output && (
                <div className="card" role="status">
                  <h3 style={{ fontSize: 16 }}>Simulated output</h3>
                  <p className="small mt-3 whitespace-pre-wrap" style={{ lineHeight: 1.7 }}>{output.text.replace(/\*\*/g, '')}</p>
                  {output.code && <CodeBlock code={output.code} lang={output.lang} />}
                  {output.link && <Link className="btn sm mt-3" to={output.link.to}>{output.link.label}</Link>}
                </div>
              )}
            </div>
            <ScoreCard text={testText} />
          </div>
        </>
      )}

      {tab === 'parameters' && <ParameterLab />}
      {tab === 'assignments' && <Assignments onToast={setToast} />}

      {saving && (
        <Modal title={saving.id ? 'Edit prompt' : 'Save prompt'} onClose={() => setSaving(null)}>
          <form className="list" onSubmit={save}>
            <label className="field">Name<input className="input" required pattern=".*\S.*" maxLength={80} value={saving.title} onChange={(e) => setSaving({ ...saving, title: e.target.value })} /></label>
            <label className="field">Prompt<textarea className="input" rows={8} required value={saving.text} onChange={(e) => setSaving({ ...saving, text: e.target.value })} /></label>
            <button className="btn primary">Save</button>
          </form>
        </Modal>
      )}
      {dialog}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
