// Simulated AI Tutor. It does NOT call an AI model: replies are assembled from the
// platform's own lesson library (AI + Data Analytics topics) using keyword matching.
// To use a real model later, replace `reply()` with a call to your backend.
import { detectLanguage, explainCode as explainLines } from '../coding/explain.js';
import { explainError } from '../coding/errors.js';
import { aiTopics } from '../ai-learning/topics.js';
import { analyticsTopics } from '../data-analytics/topics.js';

const library = [
  ...aiTopics.map((t) => ({ ...t, path: `/student/ai-learning/${t.id}` })),
  ...analyticsTopics.map((t) => ({ ...t, path: `/student/data-analytics/${t.id}` })),
];

// Extra keywords that point to a topic.
const aliases = {
  'intro-ai': ['ai', 'artificial intelligence', 'what is ai', 'narrow ai', 'agi'],
  'machine-learning': ['ml', 'machine learning', 'regression', 'classification', 'overfitting', 'supervised', 'unsupervised', 'train test'],
  'deep-learning': ['neural', 'neural network', 'deep learning', 'cnn', 'backpropagation', 'activation', 'relu', 'epoch'],
  'generative-ai': ['generative', 'genai', 'llm', 'chatgpt', 'claude', 'token', 'hallucination', 'large language model'],
  nlp: ['nlp', 'natural language', 'sentiment', 'tokenization', 'tokenisation', 'embedding', 'ner', 'tf-idf'],
  'computer-vision': ['vision', 'image', 'object detection', 'ocr', 'convolution', 'pixel'],
  'prompt-engineering': ['prompt', 'few-shot', 'few shot', 'prompting'],
  'ai-tools': ['ai tool', 'copilot', 'tools'],
  'ai-agents': ['agent', 'agents', 'tool calling', 'autonomous'],
  rag: ['rag', 'retrieval', 'vector database', 'vector db', 'chunk', 'chunking'],
  'advanced-excel': ['excel', 'vlookup', 'xlookup', 'sumifs', 'countif', 'pivot', 'spreadsheet', 'formula'],
  sql: ['sql', 'join', 'joins', 'select', 'group by', 'having', 'where clause', 'query', 'inner join', 'left join'],
  mysql: ['mysql', 'primary key', 'foreign key', 'normalization', 'normalisation', 'index', 'create table', 'constraint'],
  statistics: ['statistics', 'mean', 'median', 'mode', 'standard deviation', 'variance', 'correlation', 'outlier', 'percentile'],
  'data-fundamentals': ['data analysis', 'analytics', 'kpi', 'descriptive', 'predictive', 'prescriptive', 'diagnostic'],
  'js-analysis': ['javascript', 'reduce', 'filter', 'map', 'array', 'papaparse', 'sheetjs'],
  'data-cleaning': ['clean', 'cleaning', 'missing', 'duplicate', 'null', 'impute', 'pandas', 'dropna'],
  'data-visualization': ['chart', 'visualization', 'visualisation', 'graph', 'bar chart', 'line chart', 'scatter', 'storytelling'],
  'power-bi': ['power bi', 'powerbi', 'dax', 'power query', 'calculate', 'star schema', 'measure'],
  'business-intelligence': ['bi', 'business intelligence', 'etl', 'data warehouse', 'dashboard'],
};

// The newer AI topics.
Object.assign(aliases, {
  'llm-fundamentals': ['llm', 'llms', 'token', 'tokens', 'temperature', 'top-p', 'context window', 'large language model'],
  'context-engineering': ['context engineering', 'system prompt', 'prompt injection', 'grounding'],
  'ai-content-creation': ['content creation', 'article', 'blog', 'essay', 'presentation'],
  'ai-coding': ['ai coding', 'code review', 'unit test', 'debug', 'debugging', 'refactor'],
  'ai-data-analysis': ['ai data analysis', 'analyse data', 'analyze data'],
  'ai-image-generation': ['image generation', 'diffusion', 'text-to-image', 'deepfake'],
  'ai-automation': ['automation', 'automate', 'workflow', 'webhook', 'trigger'],
  'responsible-ai': ['responsible ai', 'bias', 'fairness', 'explainability'],
  'ai-ethics-privacy': ['ethics', 'privacy', 'copyright', 'consent', 'personal data', 'gdpr'],
  'ai-research-verification': ['research', 'verification', 'verify', 'fact-check', 'fact check', 'citation'],
});

const mr = {
  'llm-fundamentals': 'LLM मजकुराचे छोटे तुकडे (tokens) करतो आणि पुढचा token कोणता असेल याचा अंदाज घेत उत्तर लिहितो. Temperature कमी ठेवल्यास उत्तरे स्थिर येतात.',
  'context-engineering': 'Context engineering म्हणजे AI ला काम करण्यासाठी नेमकी कोणती माहिती द्यायची ते ठरवणे: सूचना, data, उदाहरणे आणि मर्यादा.',
  'ai-content-creation': 'AI कडून लेख एकदम लिहून घेऊ नका. आधी brief, मग outline, मग draft आणि शेवटी स्वतः तपासणी करा.',
  'ai-coding': 'AI कडून code घेताना input, output आणि edge cases सांगा. Code चालवण्यापूर्वी प्रत्येक ओळ समजून घ्या आणि test करा.',
  'ai-data-analysis': 'AI ला बेरीज करायला सांगण्यापेक्षा SQL किंवा formula लिहून घ्या आणि तो स्वतः चालवा. आकडे नेहमी तपासा.',
  'ai-image-generation': 'Image model random noise पासून सुरुवात करतो आणि तुमच्या वर्णनानुसार हळूहळू चित्र तयार करतो.',
  'ai-automation': 'Automation मध्ये trigger, data आणणे, process, मंजुरी आणि कृती या पायऱ्या असतात. साध्या नियमांनी होणारे काम AI ला देऊ नका.',
  'responsible-ai': 'Responsible AI म्हणजे न्याय्य, पारदर्शक आणि सुरक्षित AI. महत्त्वाचे निर्णय फक्त AI वर सोडू नयेत.',
  'ai-ethics-privacy': 'Aadhaar, PAN, password, आरोग्याची माहिती किंवा ग्राहकांची यादी AI tool मध्ये कधीही paste करू नका. आधी नावे आणि क्रमांक काढा.',
  'ai-research-verification': 'AI चे उत्तर म्हणजे पुरावा नाही. आकडे, तारखा आणि संदर्भ मूळ स्रोतामध्ये तपासा.',
  'deep-learning': 'Deep Learning मध्ये अनेक layers असलेले neural networks वापरतात. प्रत्येक चुकीनंतर weights थोडे बदलून network शिकते.',
  nlp: 'NLP मुळे computer ला माणसांची भाषा समजते: भाषांतर, sentiment ओळखणे आणि chatbots.',
  'computer-vision': 'Computer Vision मुळे computer चित्रातील वस्तू ओळखतो. सुरुवातीचे layers कडा ओळखतात आणि पुढचे layers वस्तू.',
  'ai-tools': 'कामानुसार AI tool निवडा, खाजगी माहिती देऊ नका आणि उत्तर तपासा.',
  'ai-agents': 'AI agent ध्येयासाठी पायऱ्या ठरवतो, tools वापरतो, निकाल पाहतो आणि काम पूर्ण होईपर्यंत पुन्हा करतो.',
  mysql: 'MySQL हा relational database आहे. Primary key प्रत्येक row वेगळी ओळखते आणि foreign key दोन tables जोडते.',
  'data-visualization': 'तुलनेसाठी bar chart, काळानुसार बदलासाठी line chart आणि दोन आकड्यांमधील संबंधासाठी scatter plot वापरा.',
  'data-fundamentals': 'Data analysis चार प्रश्नांची उत्तरे देते: काय झाले, का झाले, पुढे काय होईल आणि काय करावे.',
  sql: 'SQL म्हणजे database मधून data विचारण्याची भाषा. SELECT ने columns निवडा, WHERE ने rows filter करा, GROUP BY ने गट करा आणि JOIN ने दोन tables एकत्र करा.',
  'machine-learning': 'Machine Learning म्हणजे computer ला स्पष्ट नियम न लिहिता data मधून patterns शिकवणे. Supervised (labels सह), Unsupervised (labels शिवाय) आणि Reinforcement (reward वरून) असे तीन प्रकार आहेत.',
  rag: 'RAG मध्ये उत्तर देण्यापूर्वी तुमच्या documents मधून संबंधित भाग शोधले जातात आणि ते context म्हणून model ला दिले जातात – त्यामुळे उत्तरे अचूक आणि ताजी राहतात.',
  'data-cleaning': 'Data cleaning म्हणजे missing values, duplicates आणि चुकीचे formats दुरुस्त करणे. Analysis करण्यापूर्वी ही पायरी अत्यावश्यक आहे.',
  'advanced-excel': 'Excel मध्ये SUMIFS ने अटींनुसार बेरीज, XLOOKUP ने दुसऱ्या table मधून value आणणे आणि Pivot Table ने मोठ्या data चा सारांश काढता येतो.',
  statistics: 'Mean म्हणजे सरासरी, Median म्हणजे मधली value आणि Mode म्हणजे सर्वात जास्त वेळा येणारी value. Standard deviation data किती पसरलेला आहे ते दाखवते.',
  'intro-ai': 'Artificial Intelligence म्हणजे माणसासारखी बुद्धिमत्ता लागणारी कामे (भाषा समजणे, चित्र ओळखणे, निर्णय घेणे) करणाऱ्या computer systems.',
  'generative-ai': 'Generative AI नवीन मजकूर, चित्रे किंवा code तयार करते. LLM पुढचा token predict करत उत्तर लिहितो – पण महत्त्वाची माहिती नेहमी तपासा.',
  'power-bi': 'Power BI मध्ये Power Query ने data साफ करा, star schema ने model बनवा, DAX measures ने calculations करा आणि interactive reports तयार करा.',
  'prompt-engineering': 'चांगल्या prompt मध्ये Role, Task, Context आणि Format स्पष्ट असतात. उदाहरणे (few-shot) दिल्यास output अधिक सुसंगत येतो.',
};

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9ऀ-ॿ\s-]/g, ' ');

export function findTopics(text, limit = 3) {
  const q = ` ${norm(text)} `;
  const words = q.split(/\s+/).filter((w) => w.length > 2);
  return library
    .map((t) => {
      let score = 0;
      (aliases[t.id] || []).forEach((a) => { if (q.includes(` ${a} `) || q.includes(` ${a}s `)) score += a.includes(' ') ? 6 : 4; });
      if (q.includes(norm(t.title))) score += 8;
      const hay = norm([t.title, t.summary, ...t.keyTerms.map((k) => k[0])].join(' '));
      words.forEach((w) => { if (hay.includes(w)) score += 1; });
      return { t, score };
    })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.t);
}

const labs = {
  sql: { to: '/student/sql-practice', label: 'Open SQL Practice' },
  python: { to: '/student/python-practice', label: 'Open Python Practice' },
  javascript: { to: '/student/code-playground?tab=javascript', label: 'Open Coding Playground' },
  html: { to: '/student/code-playground?tab=web', label: 'Open Coding Playground' },
};

function explainPasted(text) {
  const code = text.replace(/^\s*(explain|what does)[^:\n]*[:\n]\s*/i, '');
  if (/^\s*=/.test(code) || (/\b(SUMIFS?|VLOOKUP|XLOOKUP|COUNTIFS?|IFERROR)\(/i.test(code) && !/select/i.test(code))) {
    const fns = [...new Set(code.toUpperCase().match(/[A-Z]+(?=\()/g) || [])];
    return { text: `This is an Excel formula using ${fns.join(', ') || 'cell references'}. Formulas start with "=", functions take arguments in brackets separated by commas, and $ signs lock a reference when you copy the formula.\n\nPaste it into the Excel Practice lab to see the result live.`, link: { to: '/student/excel-practice', label: 'Open Excel Practice' } };
  }
  const lang = detectLanguage(code);
  if (!lang) return null;
  const lines = explainLines(code, lang).slice(0, 25);
  const tip = lang === 'sql' ? '\n\nTip: SQL runs FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.' : '';
  return { text: `This looks like **${{ sql: 'SQL', python: 'Python', javascript: 'JavaScript', html: 'HTML / CSS' }[lang]}**. Line by line:\n\n${lines.map((l) => `${l.n}. ${l.code.trim()}\n   → ${l.text}`).join('\n')}${tip}`, link: labs[lang] };
}

/** Build a tutor reply. Returns { text, code?, lang?, link?, suggestions[] } */
function baseReply(text, lang = 'en') {
  const t = text.trim();
  const lower = t.toLowerCase();

  if (/^(hi|hello|hey|namaste|namaskar|नमस्कार)\b/i.test(t)) {
    return {
      text: lang === 'mr' ? 'नमस्कार! 🙏 AI, Excel, SQL, Statistics, Power BI किंवा Python बद्दल काहीही विचारा.' : 'Hello! 👋 Ask me about AI, machine learning, Excel, SQL, statistics, Power BI or Python – or paste code for an explanation.',
      suggestions: ['What is machine learning?', 'Explain SQL JOINs', 'Give me practice questions on statistics'],
    };
  }

  if (/(explain|what does).*(code|query|formula)|^\s*(select|=|def |import )/i.test(t) || t.includes('\n')) {
    const c = explainPasted(t);
    if (c) return { ...c, suggestions: ['Give me a practice question', 'What is GROUP BY?'] };
  }

  const topics = findTopics(t);
  const main = topics[0];
  const wantsPractice = /(practice|quiz|question|test me|प्रश्न|सराव)/i.test(lower);

  if (!main) {
    return {
      text: lang === 'mr'
        ? `"${t}" साठी माझ्या lesson library मध्ये जुळणारा विषय सापडला नाही. मी simulated tutor आहे – मी फक्त DataMind च्या AI आणि Data Analytics topics मधून उत्तरे देतो. उदा. "SQL JOIN", "median", "RAG" किंवा "Power BI DAX" विचारून पाहा.`
        : `I couldn't find "${t}" in the lesson library. I'm a simulated tutor, so I answer from DataMind's AI and Data Analytics topics only. Try asking about "SQL JOINs", "median vs mean", "RAG" or "DAX measures".`,
      suggestions: ['What is RAG?', 'Explain overfitting', 'How do pivot tables work?'],
    };
  }

  if (wantsPractice) {
    const qs = main.practice.map((p, i) => `${i + 1}. ${p.q}\n   ${p.options.map((o, j) => `${'abcd'[j]}) ${o}`).join('   ')}`).join('\n\n');
    return {
      text: `${lang === 'mr' ? `"${main.title}" वर सरावासाठी प्रश्न:` : `Practice questions on ${main.title}:`}\n\n${qs}\n\n${lang === 'mr' ? 'उत्तरे तपासण्यासाठी topic page वरील Practice tab उघडा.' : 'Open the topic\'s Practice tab to check your answers and see explanations.'}`,
      link: { to: main.path, label: `Practice ${main.title}` },
      suggestions: [`Explain ${main.title} simply`, `Give me an example of ${main.title}`],
    };
  }

  const section = main.theory.find((s) => norm(t).split(' ').some((w) => w.length > 3 && norm(s.heading + s.body).includes(w))) || main.theory[0];
  const example = main.examples.find((e) => e.code) || main.examples[0];
  const intro = lang === 'mr' ? (mr[main.id] ? `${mr[main.id]}\n\n` : '(या विषयाचे सविस्तर स्पष्टीकरण सध्या English मध्ये आहे.)\n\n') : '';
  const body = `${intro}**${main.title}** – ${main.summary}\n\n${section.heading}: ${section.body}${section.points ? `\n${section.points.map((p) => `• ${p}`).join('\n')}` : ''}\n\nExample – ${example.title}: ${example.text}`;
  return {
    text: body,
    code: example.code,
    lang: example.lang,
    link: { to: main.path, label: `Open lesson: ${main.title}` },
    suggestions: [
      `Give me practice questions on ${main.title}`,
      ...(topics[1] ? [`What is ${topics[1].title}?`] : []),
      ...main.keyTerms.slice(0, 1).map(([k]) => `What is ${k.toLowerCase()}?`),
    ].slice(0, 3),
  };
}

export const modes = [
  { id: 'auto', name: 'Standard', about: 'Balanced explanation with an example' },
  { id: 'beginner', name: 'Beginner', about: 'Short, simple language' },
  { id: 'advanced', name: 'Advanced', about: 'Full technical detail and trade-offs' },
  { id: 'example', name: 'With examples', about: 'Real-world examples first' },
  { id: 'steps', name: 'Step by step', about: 'One step at a time; type “next” to go on' },
  { id: 'practice', name: 'Practice', about: 'Questions and an exercise' },
  { id: 'quiz', name: 'Quiz', about: 'Interactive questions with instant feedback' },
  { id: 'interview', name: 'Interview', about: 'Answer a question and get feedback' },
  { id: 'debug', name: 'Debugging', about: 'Paste an error message to understand it' },
  { id: 'hint', name: 'Hints only', about: 'Hints first, never the direct answer' },
  { id: 'revision', name: 'Revision', about: 'Key points and terms on one page' },
];

const L = (lang, en, m) => (lang === 'mr' ? m : en);
const mrIntro = (topic, lang) => (lang === 'mr' && mr[topic.id] ? `${mr[topic.id]}\n\n` : '');
const lessonLink = (t) => ({ to: t.path, label: `Open lesson: ${t.title}` });
const bullets = (xs) => xs.map((p) => `• ${p}`).join('\n');
const firstSentence = (s) => s.match(/^.*?[.?!](?=\s|$)/)?.[0] ?? s;
const pick = (xs, i) => xs[i % xs.length];

/** Important words of a model answer, used to score a student's own answer. */
const stop = new Set('the and for with that this from are was you your into can its not but has have which when what how than then they them only used uses using their each more most such also will does into over same other'.split(' '));
const keywords = (text) => [...new Set(norm(text).split(/\s+/).filter((w) => w.length > 3 && !stop.has(w)))];

export function scoreAnswer(answer, model) {
  const want = keywords(model); const have = norm(answer);
  const hit = want.filter((w) => have.includes(w.slice(0, Math.max(4, w.length - 2))));
  const cover = want.length ? hit.length / Math.min(want.length, 8) : 0;
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const score = Math.round(Math.min(1, cover) * 70 + Math.min(1, words / 30) * 20 + (/\b(example|for instance|such as|e\.g|उदा)/i.test(answer) ? 10 : 0));
  return { score, hit, missing: want.filter((w) => !hit.includes(w)).slice(0, 5), words };
}

const handlers = {
  beginner: (t, lang) => ({
    text: `${mrIntro(t, lang)}**${t.title}** ${L(lang, 'in simple words', 'सोप्या भाषेत')}\n\n${firstSentence(t.theory[0].body)}\n\n${L(lang, 'Think of it like this', 'असा विचार करा')}: ${firstSentence(t.examples[0].text)}\n\n${L(lang, 'One word to remember', 'एक शब्द लक्षात ठेवा')}: **${t.keyTerms[0][0]}** – ${t.keyTerms[0][1]}.`,
    suggestions: ['Give me an example', `What is ${t.keyTerms[1]?.[0] ?? t.title}?`],
  }),
  advanced: (t, lang) => {
    const ex = t.examples.find((e) => e.code);
    return { text: `${mrIntro(t, lang)}**${t.title} – technical view**\n\n${t.theory.map((s) => `**${s.heading}**\n${s.body}${s.points ? `\n${bullets(s.points)}` : ''}`).join('\n\n')}\n\n**Terms**\n${bullets(t.keyTerms.map(([k, d]) => `${k}: ${d}`))}`, code: ex?.code, lang: ex?.lang };
  },
  example: (t, lang) => {
    const ex = t.examples.find((e) => e.code);
    return { text: `${mrIntro(t, lang)}**${t.title} – ${L(lang, 'real examples', 'प्रत्यक्ष उदाहरणे')}**\n\n${t.examples.map((e, i) => `${i + 1}. **${e.title}**\n${e.text}`).join('\n\n')}\n\n${L(lang, 'Your turn: name one more example from your own life.', 'आता तुम्ही: तुमच्या आयुष्यातील आणखी एक उदाहरण सांगा.')}`, code: ex?.code, lang: ex?.lang };
  },
  revision: (t, lang) => ({
    text: `${mrIntro(t, lang)}**${t.title} – ${L(lang, 'revision sheet', 'उजळणी')}**\n\n${bullets(t.theory.map((s) => `${s.heading}: ${firstSentence(s.body)}`))}\n\n**${L(lang, 'Terms', 'महत्त्वाचे शब्द')}**\n${bullets(t.keyTerms.map(([k, d]) => `${k} – ${d}`))}\n\n**${L(lang, 'You should be able to', 'तुम्हाला हे जमले पाहिजे')}**\n${bullets(t.objectives)}`,
    suggestions: ['Quiz me on this'],
  }),
};

function stepReply(t, i, lang) {
  const s = t.theory[i];
  const last = i === t.theory.length - 1;
  return {
    text: `**${t.title} – ${L(lang, 'step', 'पायरी')} ${i + 1}/${t.theory.length}: ${s.heading}**\n\n${i === 0 ? mrIntro(t, lang) : ''}${s.body}${s.points ? `\n${bullets(s.points)}` : ''}\n\n${last ? L(lang, 'That was the last step. Try a quiz to check yourself.', 'ही शेवटची पायरी होती. आता quiz सोडवून पाहा.') : L(lang, 'Clear so far? Type “next” to continue.', 'समजले का? पुढे जाण्यासाठी “next” लिहा.')}`,
    suggestions: last ? [] : ['next'], link: last ? lessonLink(t) : undefined, state: last ? null : { kind: 'steps', topicId: t.id, i },
  };
}

function quizReply(t, i, lang) {
  const q = pick(t.practice, i);
  return { text: `**${L(lang, 'Quiz', 'प्रश्नमंजुषा')}: ${t.title}** (${(i % t.practice.length) + 1}/${t.practice.length})\n\n${q.q}`, quiz: { ...q, topicId: t.id }, suggestions: ['next question'], state: { kind: 'quiz', topicId: t.id, i } };
}

function hintReply(t, i, lang, question) {
  const term = t.keyTerms.find(([k]) => norm(question).includes(norm(k))) ?? t.keyTerms[0];
  const hints = [
    `${L(lang, 'Start with the idea, not the answer', 'आधी कल्पना समजून घ्या')}: ${firstSentence(t.summary)}\n\n${L(lang, 'Which part of your question is about this?', 'तुमच्या प्रश्नातील कोणता भाग याच्याशी संबंधित आहे?')}`,
    `${L(lang, 'A useful word', 'एक उपयुक्त शब्द')}: **${term[0]}** – ${term[1]}.\n\n${L(lang, 'How could this help you?', 'याचा तुम्हाला कसा उपयोग होईल?')}`,
    `${L(lang, 'Look at a similar case', 'असेच एक उदाहरण पाहा')}: ${t.examples[0].title}. ${firstSentence(t.examples[0].text)}\n\n${L(lang, 'What is the same in your problem?', 'तुमच्या प्रश्नात काय सारखे आहे?')}`,
    `${L(lang, 'Last hint', 'शेवटचा हिंट')}: ${L(lang, 'read the section', 'हा भाग वाचा')} “${t.theory[Math.min(1, t.theory.length - 1)].heading}” ${L(lang, 'in the lesson, then write your own answer here. I will tell you which key ideas are missing.', 'आणि तुमचे उत्तर इथे लिहा. कोणते मुद्दे राहिले ते मी सांगेन.')}`,
  ];
  const n = Math.min(i, hints.length - 1);
  return { text: `💡 **${L(lang, 'Hint', 'हिंट')} ${n + 1}/${hints.length}**\n\n${hints[n]}`, suggestions: n < hints.length - 1 ? ['another hint'] : [], link: n === hints.length - 1 ? lessonLink(t) : undefined, state: { kind: 'hint', topicId: t.id, i: n, question } };
}

const interviewQ = (t, i) => {
  const items = [
    ...t.theory.map((s) => ({ q: `Explain “${s.heading}” in the context of ${t.title}.`, model: `${s.body} ${(s.points || []).join(' ')}` })),
    ...t.keyTerms.map(([k, d]) => ({ q: `What is “${k}”, and why does it matter?`, model: `${k} ${d}` })),
  ];
  return { ...pick(items, i), total: items.length };
};
function interviewReply(t, i, lang) {
  const { q } = interviewQ(t, i);
  return { text: `🎤 **${L(lang, 'Interview question', 'मुलाखतीचा प्रश्न')}: ${t.title}**\n\n${q}\n\n${L(lang, 'Answer in 3–5 sentences and include an example.', '३–५ वाक्यांत, उदाहरणासह उत्तर द्या.')}`, suggestions: ['skip this question'], state: { kind: 'interview', topicId: t.id, i } };
}

const byId = (id) => library.find((t) => t.id === id);
const isNext = /^(next|continue|go on|पुढे|next question|another hint|hint|skip.*|quiz me.*)[.!?]*$/i;

/**
 * Build a tutor reply. Returns { text, code?, lang?, link?, quiz?, suggestions?, state? }
 * mode: an id from `modes`; state: the `state` of the previous reply; lastTopicId: last topic discussed in this chat.
 */
export function reply(text, lang = 'en', mode = 'auto', state = null, lastTopicId = null) {
  const msg = text.trim();
  const found = findTopics(msg)[0];
  const st = state?.kind === mode || (mode === 'steps' && state?.kind === 'steps') ? state : null;

  // Follow-ups inside a running exercise
  if (st) {
    const t = byId(st.topicId);
    if (isNext.test(msg)) {
      if (st.kind === 'steps') return { ...stepReply(t, st.i + 1, lang), topicId: t.id };
      if (st.kind === 'quiz') return { ...quizReply(t, st.i + 1, lang), topicId: t.id };
      if (st.kind === 'hint') return { ...hintReply(t, st.i + 1, lang, st.question), topicId: t.id };
      if (st.kind === 'interview') return { ...interviewReply(t, st.i + 1, lang), topicId: t.id };
    }
    if (st.kind === 'interview' && msg.split(/\s+/).length >= 4) {
      const q = interviewQ(t, st.i);
      const r = scoreAnswer(msg, q.model);
      return {
        topicId: t.id, text: `**${L(lang, 'Feedback', 'अभिप्राय')}: ${r.score}/100** (${L(lang, 'keyword match, not an AI judgement', 'शब्द जुळणीवर आधारित')})\n\n${r.hit.length ? `✓ ${L(lang, 'You mentioned', 'तुम्ही सांगितले')}: ${r.hit.slice(0, 6).join(', ')}` : `${L(lang, 'None of the key ideas were found yet.', 'मुख्य मुद्दे अजून आले नाहीत.')}`}${r.missing.length ? `\n→ ${L(lang, 'You could add', 'हे जोडता येईल')}: ${r.missing.join(', ')}` : ''}${r.words < 25 ? `\n→ ${L(lang, 'Say a little more and give an example.', 'थोडे सविस्तर सांगा आणि उदाहरण द्या.')}` : ''}\n\n**${L(lang, 'Sample answer', 'नमुना उत्तर')}:** ${q.model}`,
        suggestions: ['next question'], state: st,
      };
    }
    if (st.kind === 'hint' && !found && msg.split(/\s+/).length >= 6) {
      const r = scoreAnswer(msg, t.theory.map((s) => s.body).join(' '));
      return { topicId: t.id, text: r.hit.length >= 3 ? `${L(lang, 'Good, you are on the right track. You used', 'छान, दिशा योग्य आहे. तुम्ही वापरले')}: ${r.hit.slice(0, 6).join(', ')}. ${L(lang, 'Compare your answer with the lesson.', 'तुमचे उत्तर lesson शी तुलना करा.')}` : `${L(lang, 'Not quite yet. Think about', 'अजून थोडे बाकी आहे. याचा विचार करा')}: ${t.keyTerms.slice(0, 2).map(([k]) => k).join(', ')}.`, suggestions: ['another hint'], link: lessonLink(t), state: st };
    }
  }

  if (mode === 'debug') {
    const e = explainError(msg);
    if (e) return { text: `**${L(lang, 'What happened', 'काय झाले')}**\n${e.what}${e.line ? ` (line ${e.line})` : ''}\n\n**${L(lang, 'How to fix it', 'कसे दुरुस्त करावे')}**\n${e.fix}\n\n**${L(lang, 'How to check', 'कसे तपासावे')}**\n${L(lang, 'Change one thing, run it again with a tiny input, and compare the result with what you expected.', 'एकच बदल करा, छोट्या input वर पुन्हा चालवा आणि निकाल तपासा.')}` };
    const c = explainPasted(msg);
    if (c) return { ...c, text: `${L(lang, 'There is no error message here, so this is what the code does. Run it and paste the full error if it fails.', 'इथे error message नाही, म्हणून code काय करतो ते पाहा. Error आल्यास तो पूर्ण paste करा.')}\n\n${c.text}` };
    return { text: L(lang, 'Paste the complete error message, for example “NameError: name \'totl\' is not defined”. I recognise common Python, SQL and JavaScript errors.', 'पूर्ण error message paste करा, उदा. “NameError: name \'totl\' is not defined”. मला Python, SQL आणि JavaScript मधील नेहमीचे errors ओळखता येतात.'), suggestions: ["NameError: name 'totl' is not defined", 'misuse of aggregate: SUM()'] };
  }

  const topic = found ?? (lastTopicId && (isNext.test(msg) || /^(give|show|explain|more|why|how|what|उदाहरण|सराव)/i.test(msg)) ? byId(lastTopicId) : null);
  if (mode === 'auto' || !topic) {
    const r = baseReply(found || !topic ? msg : `${msg} ${topic.title}`, lang);
    return { ...r, topicId: found?.id ?? topic?.id };
  }
  const out = {
    steps: () => stepReply(topic, 0, lang),
    quiz: () => quizReply(topic, 0, lang),
    hint: () => hintReply(topic, 0, lang, msg),
    interview: () => interviewReply(topic, 0, lang),
    practice: () => { const r = baseReply(`practice questions ${topic.title}`, lang); return topic.exercise ? { ...r, text: `${r.text}\n\n**${L(lang, 'Exercise', 'स्वाध्याय')}:** ${topic.exercise.task}` } : r; },
  }[mode] ?? (() => handlers[mode](topic, lang));
  const r = out();
  return { link: ['quiz', 'hint', 'interview', 'steps'].includes(mode) ? undefined : lessonLink(topic), ...r, topicId: topic.id };
}
