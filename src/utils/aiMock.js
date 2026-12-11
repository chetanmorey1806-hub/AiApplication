// Demo AI replies. In production: POST /api/ai/chat → backend calls the LLM provider
// (API key stays in backend .env), stores ai_conversations / ai_messages, logs ai_usage_logs.

const kb = {
  join: {
    en: 'A JOIN combines rows from two tables using a related column.\n\n• INNER JOIN – only matching rows\n• LEFT JOIN – all rows from the left table + matches\n• RIGHT JOIN – all rows from the right table + matches\n\nExample:',
    mr: 'JOIN म्हणजे दोन tables मधील rows एका common column च्या आधारे एकत्र करणे.\n\n• INNER JOIN – फक्त जुळणाऱ्या rows\n• LEFT JOIN – डाव्या table च्या सर्व rows + जुळणाऱ्या\n• RIGHT JOIN – उजव्या table च्या सर्व rows + जुळणाऱ्या\n\nउदाहरण:',
    code: 'SELECT s.name, c.title\nFROM students s\nINNER JOIN enrollments e ON e.student_id = s.id\nINNER JOIN courses c ON c.id = e.course_id;',
  },
  pandas: {
    en: 'Pandas is a Python library for working with tabular data (DataFrames). Common cleaning steps:\n\n1. df.isnull().sum() – find missing values\n2. df.dropna() / df.fillna() – handle them\n3. df.drop_duplicates() – remove duplicates\n4. df.groupby("col").agg(...) – summarise',
    mr: 'Pandas ही tabular data (DataFrame) साठी Python library आहे. Data cleaning च्या मुख्य steps:\n\n1. df.isnull().sum() – missing values शोधा\n2. df.dropna() / df.fillna() – त्या handle करा\n3. df.drop_duplicates() – duplicates काढा\n4. df.groupby("col").agg(...) – summary काढा',
    code: 'import pandas as pd\ndf = pd.read_csv("sales.csv")\ndf = df.dropna().drop_duplicates()\nprint(df.groupby("region")["amount"].sum())',
  },
  ml: {
    en: 'Machine Learning lets computers learn patterns from data instead of being explicitly programmed.\n\n• Supervised – learns from labelled data (Regression, Classification)\n• Unsupervised – finds structure in unlabelled data (Clustering)\n\nExample: predicting house prices from area and location is supervised regression.',
    mr: 'Machine Learning म्हणजे computer ला स्पष्ट program न लिहिता data मधून patterns शिकवणे.\n\n• Supervised – labelled data मधून शिकते (Regression, Classification)\n• Unsupervised – labels नसलेल्या data मध्ये गट शोधते (Clustering)\n\nउदाहरण: area आणि location वरून घराची किंमत predict करणे = supervised regression.',
    code: 'from sklearn.linear_model import LinearRegression\nmodel = LinearRegression().fit(X_train, y_train)\nprint(model.predict(X_test))',
  },
  rag: {
    en: 'RAG (Retrieval-Augmented Generation) improves LLM answers by first retrieving relevant documents from a knowledge base (usually a vector database), then giving them to the LLM as context.\n\nSteps: chunk documents → create embeddings → store in vector DB → retrieve top-k for a question → generate the answer.',
    mr: 'RAG (Retrieval-Augmented Generation) मध्ये LLM उत्तर देण्यापूर्वी knowledge base (vector database) मधून संबंधित documents शोधले जातात आणि ते context म्हणून LLM ला दिले जातात.\n\nSteps: documents चे chunks → embeddings → vector DB मध्ये save → प्रश्नासाठी top-k शोधा → उत्तर generate करा.',
  },
};

export function mockAIReply(text, lang) {
  const t = text.toLowerCase();
  const key = t.includes('join') || t.includes('sql') ? 'join'
    : t.includes('pandas') || t.includes('clean') ? 'pandas'
    : t.includes('rag') || t.includes('retrieval') ? 'rag'
    : t.includes('machine') || t.includes('ml') || t.includes('regression') ? 'ml' : null;

  if (t.includes('question') || t.includes('practice') || t.includes('प्रश्न')) {
    return { text: lang === 'mr'
      ? 'सरावासाठी 3 प्रश्न:\n\n1. WHERE आणि HAVING मध्ये फरक काय?\n2. Pandas मध्ये missing values कशा शोधाल?\n3. Classification आणि Regression चे एक-एक उदाहरण द्या.'
      : 'Here are 3 practice questions:\n\n1. What is the difference between WHERE and HAVING?\n2. How do you find missing values in Pandas?\n3. Give one example each of classification and regression.' };
  }
  if (!key) {
    return { text: lang === 'mr'
      ? `"${text}" हा चांगला प्रश्न आहे! (Demo mode) Backend AI connect केल्यावर येथे सविस्तर स्पष्टीकरण, उदाहरणे आणि follow-up प्रश्न मिळतील. SQL JOIN, Pandas, Machine Learning किंवा RAG बद्दल विचारून पाहा.`
      : `Great question about "${text}"! (Demo mode) Once the backend AI is connected you'll get a detailed explanation with examples and follow-ups. Try asking about SQL JOINs, Pandas, Machine Learning or RAG.` };
  }
  return { text: kb[key][lang], code: kb[key].code };
}
