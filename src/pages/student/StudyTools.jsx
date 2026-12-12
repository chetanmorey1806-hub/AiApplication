import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, FileText, HelpCircle, Layers, Network, Plus, Printer, RotateCcw, Save, Shuffle, Trash2 } from 'lucide-react';
import { Modal, PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { SourceNote, TabBar, useConfirm } from '../../components/common/Learning.jsx';
import PracticeQuiz from '../../modules/quizzes/PracticeQuiz.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import useTabParam from '../../hooks/useTabParam.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { generateQuiz, shuffle } from '../../modules/assessment/questionBank.js';
import { allTopics, topicById } from '../../modules/assessment/skills.js';
import { downloadText } from '../../modules/data-analytics/datasets.js';

const day = (n = 0) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const GAPS = [0, 1, 3, 7, 14, 30]; // days until the next review for boxes 1–5 (index = box)

export function TopicSelect({ value, onChange, label = 'Topic' }) {
  return (
    <label className="field">{label}
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {['AI', 'Data Analytics'].map((g) => <optgroup key={g} label={g}>{allTopics.filter((t) => t.track === g).map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</optgroup>)}
      </select>
    </label>
  );
}

function Flashcards({ topicId, setTopic, onToast }) {
  const st = useStudent();
  const [boxes, setBoxes] = usePersisted('flash_boxes_v1', {}); // cardId -> { box, due }
  const [own, setOwn] = usePersisted('flash_own_v1', []);
  const [mode, setMode] = useState('topic');
  const [queue, setQueue] = useState([]);
  const [flip, setFlip] = useState(false);
  const [form, setForm] = useState(null);
  const [dialog, ask] = useConfirm();
  const [session, setSession] = useState({ ok: 0, n: 0 });
  const all = useMemo(() => [...allTopics.flatMap((t) => t.keyTerms.map(([front, back], i) => ({ id: `${t.id}-${i}`, topicId: t.id, front, back }))), ...own], [own]);
  const due = all.filter((c) => boxes[c.id] && boxes[c.id].due <= day());
  const deckOf = (m) => (m === 'due' ? due : all.filter((c) => c.topicId === topicId));
  const start = (m = mode) => { setMode(m); setQueue(shuffle(deckOf(m))); setFlip(false); setSession({ ok: 0, n: 0 }); };
  useEffect(() => { start('topic'); }, [topicId, own.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const card = queue[0];
  const answer = (known) => {
    const box = known ? Math.min(5, (boxes[card.id]?.box || 0) + 1) : 1;
    setBoxes((b) => ({ ...b, [card.id]: { box, due: known ? day(GAPS[box]) : day() } }));
    setQueue((q) => (known ? q.slice(1) : [...q.slice(1), q[0]]));
    setSession((s) => ({ ok: s.ok + (known ? 1 : 0), n: s.n + 1 })); setFlip(false); st.track('card', session.n % 5 === 4 ? 1 : 0);
  };
  const addCard = (e) => { e.preventDefault(); setOwn((o) => [...o, { id: `own-${Date.now()}`, topicId, front: form.front.trim(), back: form.back.trim() }]); setForm(null); onToast('Card added'); };
  const mine = own.filter((c) => c.topicId === topicId);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="card list">
        <TopicSelect value={topicId} onChange={setTopic} />
        <button className="btn" onClick={() => start('topic')}><Shuffle size={15} /> Study this topic</button>
        <button className="btn" disabled={!due.length} onClick={() => start('due')}>Review due cards ({due.length})</button>
        <button className="btn" onClick={() => setForm({ front: '', back: '' })}><Plus size={15} /> Add my own card</button>
        <p className="muted small" style={{ lineHeight: 1.6 }}>Cards you know come back after 1, 3, 7, 14 and 30 days. Cards you miss come back today.</p>
        {mine.map((c) => <div key={c.id} className="list-item small between"><span className="truncate">{c.front}</span><button className="link-btn" aria-label={`Delete card ${c.front}`} onClick={() => ask({ title: 'Delete this card?', text: c.front, onConfirm: () => setOwn((o) => o.filter((x) => x.id !== c.id)) })}><Trash2 size={14} /></button></div>)}
      </div>
      <div>
        {card ? (
          <>
            <p className="muted small mb-3">{queue.length} left · {mode === 'due' ? 'due cards' : topicById(topicId).title}{boxes[card.id] && ` · box ${boxes[card.id].box} of 5`}</p>
            <button type="button" className="flash" onClick={() => setFlip(!flip)} aria-live="polite"><span className="muted small">{flip ? 'Meaning' : 'Term'}</span><span className={flip ? 'text-lg' : 'text-3xl font-semibold'}>{flip ? card.back : card.front}</span><span className="muted small">{flip ? '' : 'Say the meaning aloud, then press to check'}</span></button>
            <div className="row mt justify-center">{flip ? <><button className="btn" onClick={() => answer(false)}>Again</button><button className="btn primary" onClick={() => answer(true)}>I knew it</button></> : <button className="btn primary" onClick={() => setFlip(true)}>Show meaning</button>}</div>
          </>
        ) : <div className="card"><EmptyState icon={Layers} title={session.n ? `Done. ${session.ok} cards known` : 'No cards here'} text={session.n ? 'Come back when they are due.' : 'Choose another topic or add your own card.'} action={<button className="btn primary" onClick={() => start('topic')}><RotateCcw size={15} /> Study again</button>} /></div>}
      </div>
      {form && <Modal title="New flashcard" onClose={() => setForm(null)}><form className="list" onSubmit={addCard}><label className="field">Front<input className="input" required pattern=".*\S.*" maxLength={120} value={form.front} onChange={(e) => setForm({ ...form, front: e.target.value })} /></label><label className="field">Back<textarea className="input" required rows={3} maxLength={400} value={form.back} onChange={(e) => setForm({ ...form, back: e.target.value })} /></label><button className="btn primary">Add card</button></form></Modal>}
      {dialog}
    </div>
  );
}

const firstS = (s) => s.match(/^.*?[.?!](?=\s|$)/)?.[0] ?? s;
function makeNotes(t, style) {
  const out = [`# ${t.title}`, '', t.summary, ''];
  if (style === 'detailed') t.theory.forEach((s) => out.push(`## ${s.heading}`, s.body, ...(s.points || []).map((p) => `- ${p}`), ''));
  if (style === 'short') out.push('## Main points', ...t.theory.map((s) => `- ${s.heading}: ${firstS(s.body)}`), '');
  if (style === 'cornell') out.push('## Questions and answers', ...t.theory.flatMap((s) => [`- Q: What should I know about “${s.heading}”?`, `  A: ${firstS(s.body)}`]), '');
  out.push('## Key terms', ...t.keyTerms.map(([k, d]) => `- ${k}: ${d}`), '', '## Examples', ...t.examples.map((e) => `- ${e.title}: ${style === 'detailed' ? e.text : firstS(e.text)}`), '', '## Check yourself', ...t.practice.map((q) => `- ${q.q}`), '', '## My own words', '');
  return out.join('\n');
}
function Notes({ topicId, setTopic, onToast }) {
  const st = useStudent();
  const [saved, setSaved] = usePersisted('notes_v1', []);
  const [style, setStyle] = useState('short');
  const [cur, setCur] = useState(null); // { id?, topicId, title, text }
  const [dialog, ask] = useConfirm();
  const gen = () => { const t = topicById(topicId); setCur({ topicId, title: t.title, text: makeNotes(t, style) }); };
  const save = () => { const row = { ...cur, id: cur.id ?? Date.now(), at: new Date().toISOString() }; setSaved((s) => [row, ...s.filter((x) => x.id !== row.id)]); setCur(row); st.track('note', 3); onToast('Notes saved'); };
  const print = () => { const w = window.open('', '_blank'); if (!w) return onToast('Allow pop-ups to print'); w.document.title = cur.title; const pre = w.document.createElement('pre'); pre.style.cssText = 'font:14px/1.6 sans-serif;white-space:pre-wrap;max-width:720px;margin:24px auto'; pre.textContent = cur.text.replace(/^#+ /gm, ''); w.document.body.append(pre); w.print(); return undefined; };
  return (
    <>
      <SourceNote kind="simulated">Notes are put together from the lesson text. Add your own words: that is what makes them useful.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="list">
          <div className="card list"><TopicSelect value={topicId} onChange={setTopic} /><label className="field">Style<select className="input" value={style} onChange={(e) => setStyle(e.target.value)}><option value="short">Short summary</option><option value="detailed">Detailed notes</option><option value="cornell">Questions and answers</option></select></label><button className="btn primary" onClick={gen}><FileText size={15} /> Create notes</button></div>
          {saved.length > 0 && <div className="card list"><b className="small">Saved notes</b>{saved.map((n) => <div key={n.id} className="list-item small between"><button className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left" onClick={() => setCur(n)}>{n.title}<span className="muted block" style={{ fontSize: 12 }}>{n.at.slice(0, 10)}</span></button><button className="link-btn" aria-label={`Delete notes ${n.title}`} onClick={() => ask({ title: 'Delete these notes?', text: n.title, onConfirm: () => { setSaved((s) => s.filter((x) => x.id !== n.id)); if (cur?.id === n.id) setCur(null); } })}><Trash2 size={14} /></button></div>)}</div>}
        </div>
        <div className="card">{cur ? <div className="list"><input className="input" aria-label="Title" maxLength={100} value={cur.title} onChange={(e) => setCur({ ...cur, title: e.target.value })} /><textarea className="input" aria-label="Notes" rows={20} style={{ lineHeight: 1.65 }} value={cur.text} onChange={(e) => setCur({ ...cur, text: e.target.value })} /><div className="row wrap"><button className="btn primary" disabled={!cur.title.trim()} onClick={save}><Save size={15} /> Save</button><button className="btn" onClick={() => downloadText(`${cur.title.replace(/\W+/g, '_')}.md`, cur.text, 'text/markdown')}><Download size={15} /> Markdown</button><button className="btn" onClick={print}><Printer size={15} /> Print</button></div></div> : <EmptyState icon={FileText} title="No notes open" text="Choose a topic and a style, then press Create notes." />}</div>
      </div>
      {dialog}
    </>
  );
}

const wrap = (s, n) => s.split(' ').reduce((l, w) => { if ((l.at(-1) + w).length > n) l.push(w); else l[l.length - 1] = `${l.at(-1)} ${w}`.trim(); return l; }, ['']).filter(Boolean).slice(0, 3);
function MindMap({ topicId, setTopic }) {
  const t = topicById(topicId);
  const [open, setOpen] = useState(null);
  const branches = [...t.theory.map((s) => ({ title: s.heading, items: s.points?.map((p) => p.split(/ [–-] /)[0]).slice(0, 4) ?? [], text: s.body })), { title: 'Key terms', items: t.keyTerms.map(([k]) => k).slice(0, 4), text: t.keyTerms.map(([k, d]) => `${k}: ${d}`).join('\n') }, { title: 'Examples', items: t.examples.map((e) => e.title), text: t.examples.map((e) => `${e.title}: ${e.text}`).join('\n\n') }];
  const half = Math.ceil(branches.length / 2); const W = 1180; const rowH = 34;
  const side = (list) => { let y = 0; return list.map((b) => { const h = Math.max(2, b.items.length) * rowH + 26; const out = { ...b, y: y + h / 2 }; y += h; return out; }); };
  const right = side(branches.slice(0, half)); const left = side(branches.slice(half));
  const height = (l) => l.reduce((a, b) => a + Math.max(2, b.items.length) * rowH + 26, 0);
  const H = Math.max(height(left), height(right), 260);
  const shift = (l) => (H - height(l)) / 2;
  const draw = (list, dir) => list.map((b, i) => {
    const color = `var(--c${((dir > 0 ? i : i + half) % 8) + 1})`; const y = b.y + shift(list); const bx = W / 2 + dir * 235; const tx = bx + dir * 125;
    const lines = wrap(b.title, 20);
    return (
      <g key={b.title}>
        <path d={`M${W / 2 + dir * 90} ${H / 2} C${W / 2 + dir * 150} ${H / 2} ${bx - dir * 120} ${y} ${bx - dir * 85} ${y}`} fill="none" stroke={color} strokeWidth="2.5" />
        {b.items.map((it, k) => { const iy = y + (k - (b.items.length - 1) / 2) * rowH; return <g key={it}><path d={`M${bx + dir * 85} ${y} C${bx + dir * 105} ${y} ${bx + dir * 105} ${iy} ${tx} ${iy}`} fill="none" stroke={color} strokeWidth="1.5" opacity=".7" /><text x={tx + dir * 6} y={iy + 4} textAnchor={dir > 0 ? 'start' : 'end'} fontSize="13" fill="var(--text)">{it.length > 30 ? `${it.slice(0, 29)}…` : it}</text></g>; })}
        <g role="button" tabIndex={0} style={{ cursor: 'pointer' }} onClick={() => setOpen(b)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(b))}>
          <rect x={bx - 85} y={y - 9 - lines.length * 9} width="170" height={lines.length * 18 + 18} rx="12" fill="var(--card-2)" stroke={color} strokeWidth="2" />
          {lines.map((l, k) => <text key={k} x={bx} y={y + 4 + (k - (lines.length - 1) / 2) * 18} textAnchor="middle" fontSize="13.5" fontWeight="600" fill="var(--text)">{l}</text>)}
        </g>
      </g>);
  });
  const centre = wrap(t.title, 16);
  return (
    <div className="card min-w-0">
      <div className="max-w-sm"><TopicSelect value={topicId} onChange={setTopic} /></div>
      <p className="muted small my-3">Select a box to read more.</p>
      <div className="overflow-x-auto"><svg viewBox={`0 0 ${W} ${H}`} style={{ minWidth: 860, width: '100%' }} role="group" aria-label={`Mind map of ${t.title}`}>{draw(right, 1)}{draw(left, -1)}
        <rect x={W / 2 - 90} y={H / 2 - 36} width="180" height="72" rx="20" fill="var(--primary)" />{centre.map((l, k) => <text key={k} x={W / 2} y={H / 2 + 5 + (k - (centre.length - 1) / 2) * 19} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{l}</text>)}</svg></div>
      <div className="row wrap mt"><Link className="btn sm" to={t.path}>Open lesson</Link></div>
      {open && <Modal title={open.title} onClose={() => setOpen(null)}><p className="whitespace-pre-line" style={{ lineHeight: 1.7 }}>{open.text}</p></Modal>}
    </div>
  );
}

function QuizMaker({ topicId }) {
  const st = useStudent();
  const [ids, setIds] = useState([topicId]);
  const [count, setCount] = useState(5); const [kinds, setKinds] = useState('both'); const [quiz, setQuiz] = useState(null);
  const toggle = (id) => setIds((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  const make = () => setQuiz({ id: Date.now(), questions: generateQuiz({ topicIds: ids, count: Number(count), kinds }) });
  return (
    <>
      <SourceNote kind="rules">Questions come from the lesson question bank and from key-term definitions.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="card list">
          <fieldset className="m-0 border-0 p-0"><legend className="small mb-2 font-semibold">Topics ({ids.length})</legend><div style={{ maxHeight: 300, overflowY: 'auto' }}>{allTopics.map((t) => <label key={t.id} className="row small py-1"><input type="checkbox" checked={ids.includes(t.id)} onChange={() => toggle(t.id)} /> {t.title}</label>)}</div></fieldset>
          <label className="field">Questions<select className="input" value={count} onChange={(e) => setCount(e.target.value)}><option>5</option><option>10</option><option>15</option><option>20</option></select></label>
          <label className="field">Type<select className="input" value={kinds} onChange={(e) => setKinds(e.target.value)}><option value="both">Mixed</option><option value="bank">Understanding</option><option value="terms">Definitions</option></select></label>
          <button className="btn primary" disabled={!ids.length} onClick={make}><HelpCircle size={15} /> Create quiz</button>
        </div>
        <div>{quiz ? <>{quiz.questions.length < Number(count) && <p className="muted small mb-3">These topics have only {quiz.questions.length} matching questions. Add topics for a longer quiz.</p>}<PracticeQuiz key={quiz.id} questions={quiz.questions} onFinish={(score, total, answers) => { st.recordAnswers(answers); st.recordQuiz({ quizId: 'custom', title: ids.length === 1 ? `Practice: ${topicById(ids[0]).title}` : `Custom quiz (${ids.length} topics)`, score, total }); }} /></> : <div className="card"><EmptyState icon={HelpCircle} title="Create your own quiz" text="Choose one or more topics on the left." /></div>}</div>
      </div>
    </>
  );
}

export default function StudyTools() {
  const [tab, setTab] = useTabParam(['flashcards', 'notes', 'mindmap', 'quiz']);
  const [params] = useSearchParams();
  const [topicId, setTopic] = useState(() => (topicById(params.get('topic')) ? params.get('topic') : 'prompt-engineering'));
  const [toast, setToast] = useState('');
  return (
    <>
      <PageHead title="Study Tools" subtitle="Flashcards, notes, mind maps and quizzes for every topic" />
      <TabBar tabs={[['flashcards', 'Flashcards', Layers], ['notes', 'Notes generator', FileText], ['mindmap', 'Mind map', Network], ['quiz', 'Quiz generator', HelpCircle]]} value={tab} onChange={setTab} />
      {tab === 'flashcards' && <Flashcards topicId={topicId} setTopic={setTopic} onToast={setToast} />}
      {tab === 'notes' && <Notes topicId={topicId} setTopic={setTopic} onToast={setToast} />}
      {tab === 'mindmap' && <MindMap topicId={topicId} setTopic={setTopic} />}
      {tab === 'quiz' && <QuizMaker topicId={topicId} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
