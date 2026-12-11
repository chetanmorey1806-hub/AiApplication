// Simulated AI Tutor. It does NOT call an AI model: replies are assembled from the
// platform's own lesson library (AI + Data Analytics topics) using keyword matching.
// To use a real model later, replace `reply()` with a call to your backend.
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

const mr = {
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

const sqlWords = {
  SELECT: 'chooses which columns to return', FROM: 'names the table to read', WHERE: 'filters individual rows', JOIN: 'combines rows from another table using a key',
  'GROUP BY': 'groups rows so aggregates (SUM, COUNT) are calculated per group', HAVING: 'filters groups after aggregation', 'ORDER BY': 'sorts the result', LIMIT: 'restricts how many rows come back',
};

function explainCode(text) {
  const code = text.replace(/^.*?(explain|what does).*?:\s*/i, '');
  const upper = code.toUpperCase();
  if (/\bSELECT\b/.test(upper)) {
    const found = Object.entries(sqlWords).filter(([k]) => upper.includes(k));
    return { text: `This looks like a SQL query. Here is what each clause does:\n\n${found.map(([k, v]) => `• ${k} – ${v}`).join('\n')}\n\nTip: SQL runs FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY. Try it in the SQL Practice lab.`, link: { to: '/student/sql-practice', label: 'Open SQL Practice' } };
  }
  if (/^\s*=/.test(code) || /\b(SUMIFS?|VLOOKUP|XLOOKUP|COUNTIFS?|IF)\(/i.test(code)) {
    const fns = [...new Set(code.toUpperCase().match(/[A-Z]+(?=\()/g) || [])];
    return { text: `This is an Excel formula using ${fns.join(', ') || 'cell references'}. Formulas start with "=", functions take arguments in brackets separated by commas, and $ signs lock a reference when you copy the formula.\n\nPaste it into the Excel Practice lab to see the result live.`, link: { to: '/student/excel-practice', label: 'Open Excel Practice' } };
  }
  if (/\bdef |import |print\(|\bfor .+ in /.test(code)) {
    return { text: 'This is Python. Key points:\n\n• def defines a function, indentation marks the block\n• import loads a library (e.g. pandas)\n• for … in … loops over items\n• print() shows output\n\nRun it in the Python Practice lab and change one line at a time to see what happens.', link: { to: '/student/python-practice', label: 'Open Python Practice' } };
  }
  return null;
}

/** Build a tutor reply. Returns { text, code?, lang?, link?, suggestions[] } */
export function reply(text, lang = 'en') {
  const t = text.trim();
  const lower = t.toLowerCase();

  if (/^(hi|hello|hey|namaste|namaskar|नमस्कार)\b/i.test(t)) {
    return {
      text: lang === 'mr' ? 'नमस्कार! 🙏 AI, Excel, SQL, Statistics, Power BI किंवा Python बद्दल काहीही विचारा.' : 'Hello! 👋 Ask me about AI, machine learning, Excel, SQL, statistics, Power BI or Python – or paste code for an explanation.',
      suggestions: ['What is machine learning?', 'Explain SQL JOINs', 'Give me practice questions on statistics'],
    };
  }

  if (/(explain|what does).*(code|query|formula)|^\s*(select|=|def |import )/i.test(t) || t.includes('\n')) {
    const c = explainCode(t);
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
