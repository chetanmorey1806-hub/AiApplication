import { useEffect, useRef, useState } from 'react';
import { Send, Bot, ThumbsUp, ThumbsDown, Plus, MessageSquare } from 'lucide-react';
import { PageHead } from '../../components/ui.jsx';
import { mockAIReply } from '../../utils/aiMock.js';

const suggestions = ['Explain SQL JOINs simply', 'How do I clean data in Pandas?', 'What is Machine Learning?', 'Explain RAG', 'Give me practice questions'];
const history = ['SQL Joins doubt', 'Pivot table help', 'Overfitting meaning'];

export default function AITutor() {
  const [lang, setLang] = useState('en');
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'नमस्कार! I am your AI Tutor. Ask me anything about Data Analytics or AI – in English or Marathi. I can explain concepts, explain your Python/SQL code and create practice questions.' },
  ]);
  const bodyRef = useRef(null);

  useEffect(() => { bodyRef.current?.scrollTo(0, bodyRef.current.scrollHeight); }, [messages, typing]);

  const send = (text = input) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: 'user', text }]);
    setInput('');
    setTyping(true);
    setTimeout(() => {
      setMessages((m) => [...m, { role: 'ai', ...mockAIReply(text, lang) }]);
      setTyping(false);
    }, 700);
  };

  return (
    <>
      <PageHead title="AI Personal Tutor" subtitle="Simple explanations in Marathi & English, code explanations and practice questions">
        <div className="tabs">
          <button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>English</button>
          <button className={lang === 'mr' ? 'active' : ''} onClick={() => setLang('mr')}>मराठी</button>
        </div>
      </PageHead>

      <div className="grid" style={{ gridTemplateColumns: '240px 1fr' }}>
        <div className="card tutor-history" style={{ padding: 14 }}>
          <button className="btn primary" style={{ width: '100%' }} onClick={() => setMessages(messages.slice(0, 1))}><Plus size={16} /> New chat</button>
          <div className="nav-section">Recent</div>
          <div className="list">
            {history.map((h) => <div key={h} className="row small muted" style={{ padding: '6px 8px' }}><MessageSquare size={14} /> {h}</div>)}
          </div>
        </div>

        <div className="card chat">
          <div className="chat-body" ref={bodyRef}>
            {messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                {m.role === 'ai' && <div className="row small" style={{ marginBottom: 6, color: 'var(--primary)' }}><Bot size={14} /> AI Mentor</div>}
                {m.text}
                {m.code && <pre>{m.code}</pre>}
                {m.role === 'ai' && i > 0 && (
                  <div className="row" style={{ marginTop: 8 }}>
                    <ThumbsUp size={14} className="muted" style={{ cursor: 'pointer' }} />
                    <ThumbsDown size={14} className="muted" style={{ cursor: 'pointer' }} />
                  </div>
                )}
              </div>
            ))}
            {typing && <div className="msg ai muted">AI is typing…</div>}
          </div>
          <div className="chips mt">
            {suggestions.map((s) => <span key={s} className="chip" onClick={() => send(s)}>{s}</span>)}
          </div>
          <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input className="input" placeholder={lang === 'mr' ? 'तुमचा प्रश्न लिहा…' : 'Ask a question or paste your code…'} value={input} onChange={(e) => setInput(e.target.value)} />
            <button className="btn primary" type="submit"><Send size={16} /></button>
          </form>
        </div>
      </div>
    </>
  );
}
