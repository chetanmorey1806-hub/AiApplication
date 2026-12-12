import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, Bot, ThumbsUp, ThumbsDown, Plus, MessageSquare, Trash2, ArrowRight, User } from 'lucide-react';
import { PageHead } from '../../components/common/ui.jsx';
import CodeBlock from '../../components/common/CodeBlock.jsx';
import { SourceNote, useConfirm } from '../../components/common/Learning.jsx';
import { useStudent } from '../../context/StudentStore.jsx';
import { storage } from '../../services/storage.js';
import { tutorLimit } from '../../services/platform.js';
import { useAuth } from '../../context/AuthContext.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import { modes, reply } from '../../modules/ai-tutor/tutorEngine.js';

const KEY = 'tutor_chats_v1';
const welcome = (lang) => ({
  role: 'ai', id: 'welcome',
  text: lang === 'mr'
    ? 'नमस्कार! मी DataMind चा simulated AI Tutor आहे. AI आणि Data Analytics च्या lessons मधून मी स्पष्टीकरण, उदाहरणे आणि सरावाचे प्रश्न देतो.'
    : "Hi! I'm DataMind's simulated AI Tutor. I explain concepts, show examples and create practice questions from the platform's AI and Data Analytics lessons.",
  suggestions: ['Explain SQL JOINs simply', 'What is overfitting?', 'How does RAG work?', 'Give me practice questions on Excel'],
});
const newChat = (lang) => ({ id: Date.now(), title: 'New chat', createdAt: new Date().toISOString(), messages: [welcome(lang)] });

// **bold** support for tutor text
const rich = (text) => text.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (part.startsWith('**') ? <b key={i}>{part.slice(2, -2)}</b> : part));

export default function AITutor() {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const st = useStudent();
  const lang = st.prefs.language; // the same setting as in Profile
  const setLang = (language) => st.setPrefs({ language });
  const [usage, setUsage] = usePersisted('tutor_usage_v1', {}); // { day, n } messages sent today
  const [chats, setChats] = useState(() => storage.get(KEY) ?? [newChat(lang)]);
  const [activeId, setActiveId] = useState(() => (storage.get(KEY) ?? [])[0]?.id ?? null);
  const [mode, setMode] = useState(() => storage.get('tutor_mode', 'auto'));
  const [dialog, ask] = useConfirm();
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef(null);
  const timer = useRef(null);
  const active = chats.find((c) => c.id === activeId) ?? chats[0];

  useEffect(() => { storage.set(KEY, chats.slice(0, 30)); }, [chats]);
  useEffect(() => { storage.set('tutor_mode', mode); }, [mode]);
  useEffect(() => { bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' }); }, [active?.messages.length, typing]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const patchActive = (fn) => setChats((cs) => cs.map((c) => (c.id === active.id ? fn(c) : c)));

  const day = new Date().toLocaleDateString('en-CA');
  const { plan, limit } = tutorLimit(user);
  const used = usage.day === day ? usage.n : 0;
  const left = Math.max(0, limit - used);

  const send = (text = input) => {
    const msg = text.trim();
    if (!msg || typing) return;
    if (!left) { setInput(msg); return; } // the note above the input explains why
    setUsage({ day, n: used + 1 });
    setInput('');
    patchActive((c) => ({ ...c, title: c.title === 'New chat' ? msg.slice(0, 40) : c.title, messages: [...c.messages, { role: 'user', id: Date.now(), text: msg }] }));
    setTyping(true);
    timer.current = setTimeout(() => {
      patchActive((c) => {
        const r = reply(msg, lang, mode, c.state, c.topicId);
        const { state = null, topicId, ...m } = r;
        return { ...c, state, topicId: topicId ?? c.topicId, messages: [...c.messages, { role: 'ai', id: Date.now() + 1, mode, ...m }] };
      });
      st.track('tutor', 2);
      setTyping(false);
    }, 500 + Math.min(900, msg.length * 12));
  };

  // ?q= from "Ask AI Tutor" buttons on lesson pages
  useEffect(() => {
    const q = params.get('q');
    if (q) { setParams({}, { replace: true }); send(q); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startNew = () => { const c = newChat(lang); setChats((cs) => [c, ...cs]); setActiveId(c.id); };
  const removeChat = (id) => {
    setChats((cs) => { const rest = cs.filter((c) => c.id !== id); return rest.length ? rest : [newChat(lang)]; });
    if (id === active.id) setActiveId(null);
  };
  const answerQuiz = (m, i) => {
    patchActive((c) => ({ ...c, messages: c.messages.map((x) => (x.id === m.id ? { ...x, picked: i } : x)) }));
    st.recordAnswers([{ topicId: m.quiz.topicId, ok: i === m.quiz.answer }]);
  };
  const rate = (mid, v) => patchActive((c) => ({ ...c, messages: c.messages.map((m) => (m.id === mid ? { ...m, rating: m.rating === v ? null : v } : m)) }));
  const lastAi = [...active.messages].reverse().find((m) => m.role === 'ai');

  return (
    <>
      <PageHead title="AI Tutor" subtitle="Explanations, examples and practice questions in English & मराठी">
        <div className="tabs">
          <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>English</button>
          <button className={lang === 'mr' ? 'active' : ''} onClick={() => setLang('mr')}>मराठी</button>
        </div>
        <div className="tutor-mobile-bar">
          {chats.length > 1 && (
            <select className="input" aria-label="Chat history" value={active.id} onChange={(e) => setActiveId(Number(e.target.value))}>
              {chats.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          )}
          <button className="btn primary" onClick={startNew}><Plus size={16} /> New chat</button>
        </div>
      </PageHead>

      <SourceNote kind="simulated">Replies come from DataMind's lesson library using keyword matching. No live AI model is connected, so questions outside these topics cannot be answered.</SourceNote>

      <div className="mode-strip mb-4" role="radiogroup" aria-label="Teaching mode">
        {modes.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} className={`mode-chip ${mode === m.id ? 'on' : ''}`} onClick={() => setMode(m.id)} title={m.about}>{m.name}</button>
        ))}
      </div>
      <p className="muted small mb-4"><b className="text-ink">{modes.find((m) => m.id === mode)?.name}:</b> {modes.find((m) => m.id === mode)?.about}</p>

      <div className="grid items-start gap-4 lg:grid-cols-[250px_minmax(0,1fr)]">
        <div className="card tutor-history" style={{ padding: 14 }}>
          <button className="btn primary" style={{ width: '100%' }} onClick={startNew}><Plus size={16} /> New chat</button>
          <div className="nav-section">History</div>
          <div className="list" style={{ gap: 4 }}>
            {chats.map((c) => (
              <div key={c.id} className="row small" style={{ padding: '6px 8px', borderRadius: 10, gap: 6, background: c.id === active.id ? 'var(--card-2)' : undefined }}>
                <button type="button" className="row min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 text-left" style={{ gap: 6, color: c.id === active.id ? 'var(--text)' : 'var(--muted)' }} onClick={() => setActiveId(c.id)}>
                  <MessageSquare size={14} className="shrink-0" /><span className="truncate">{c.title}</span>
                </button>
                <button type="button" className="link-btn" onClick={() => ask({ title: 'Delete this chat?', text: `“${c.title}” will be removed from your history.`, onConfirm: () => removeChat(c.id) })} aria-label={`Delete chat ${c.title}`}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="card chat">
          <div className="chat-body" ref={bodyRef} aria-live="polite">
            <AnimatePresence initial={false}>
              {active.messages.map((m) => (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`msg ${m.role}`}>
                  <div className="row small" style={{ marginBottom: 6, gap: 6, color: m.role === 'ai' ? 'var(--primary)' : 'rgba(255,255,255,.85)' }}>
                    {m.role === 'ai' ? <><Bot size={14} /> AI Tutor (simulated){m.mode && m.mode !== 'auto' && <span className="badge">{modes.find((x) => x.id === m.mode)?.name}</span>}</> : <><User size={14} /> You</>}
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap' }}>{rich(m.text)}</div>
                  {m.quiz && (
                    <div className="mt-3 grid gap-2">
                      {m.quiz.options.map((o, i) => (
                        <button key={o} type="button" disabled={m.picked !== undefined} onClick={() => answerQuiz(m, i)}
                          className={`option small ${m.picked === undefined ? '' : i === m.quiz.answer ? 'correct' : m.picked === i ? 'wrong' : ''}`} style={{ padding: '9px 12px' }}>{o}</button>
                      ))}
                      {m.picked !== undefined && <p className="small"><b>{m.picked === m.quiz.answer ? 'Correct. ' : 'Not quite. '}</b>{m.quiz.explain}</p>}
                    </div>
                  )}
                  {m.code && <CodeBlock code={m.code} lang={m.lang} />}
                  {m.link && <Link to={m.link.to} className="btn sm mt-3" style={{ width: 'fit-content' }}>{m.link.label} <ArrowRight size={14} /></Link>}
                  {m.role === 'ai' && m.id !== 'welcome' && (
                    <div className="row" style={{ marginTop: 8, gap: 10 }}>
                      <button type="button" className="link-btn" aria-label="Helpful" aria-pressed={m.rating === 'up'} onClick={() => rate(m.id, 'up')} style={{ color: m.rating === 'up' ? 'var(--success)' : 'var(--muted)' }}><ThumbsUp size={14} /></button>
                      <button type="button" className="link-btn" aria-label="Not helpful" aria-pressed={m.rating === 'down'} onClick={() => rate(m.id, 'down')} style={{ color: m.rating === 'down' ? 'var(--danger)' : 'var(--muted)' }}><ThumbsDown size={14} /></button>
                      {m.rating && <span className="muted" style={{ fontSize: 12 }}>Thanks for the feedback</span>}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {typing && <div className="msg ai muted"><span className="typing-dots"><i /><i /><i /></span></div>}
          </div>
          {lastAi?.suggestions?.length > 0 && !typing && left > 0 && (
            <div className="chips mt">{lastAi.suggestions.map((s) => <button type="button" key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>
          )}
          {limit !== Infinity && <p className={`small mt-3 ${left ? 'muted' : ''}`} role={left ? undefined : 'alert'}>{left ? `${left} of ${limit} messages left today · ${plan} plan` : `You have used all ${limit} messages for today on the ${plan} plan. You can write again tomorrow.`}</p>}
          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <textarea className="input" rows={1} style={{ resize: 'none', minHeight: 44 }} placeholder={lang === 'mr' ? 'तुमचा प्रश्न लिहा… (Shift+Enter = नवी ओळ)' : 'Ask a question or paste SQL / Excel / Python code… (Shift+Enter for a new line)'}
              value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} aria-label="Message" maxLength={2000} />
            <button className="btn primary" type="submit" disabled={!input.trim() || typing || !left} aria-label="Send"><Send size={16} /></button>
          </form>
        </div>
      </div>
      {dialog}
    </>
  );
}
