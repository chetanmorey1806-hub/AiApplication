import { advancedTopics } from './topicsAdvanced.js';
import { topicExtras } from './topicExtras.js';
// AI Learning module content: theory, examples, learning objectives and practice questions.
// Each practice question: { q, options, answer (index), explain }.

const coreTopics = [
  {
    id: 'intro-ai',
    title: 'Introduction to AI',
    icon: '🤖',
    level: 'Beginner',
    minutes: 30,
    summary: 'What Artificial Intelligence is, how it differs from traditional programming, and where you already use it every day.',
    objectives: [
      'Define Artificial Intelligence in simple words',
      'Explain the difference between rule-based programs and learning systems',
      'Distinguish narrow AI from general AI',
      'Identify real-world AI applications in India and globally',
    ],
    theory: [
      {
        heading: 'What is AI?',
        body: 'Artificial Intelligence (AI) is the field of computer science that builds systems able to perform tasks that normally need human intelligence – understanding language, recognising images, making decisions and learning from experience.',
        points: ['Perception – seeing and hearing (images, speech)', 'Reasoning – drawing conclusions from facts', 'Learning – improving with data', 'Language – understanding and generating text'],
      },
      {
        heading: 'Traditional programming vs. AI',
        body: 'In traditional programming a developer writes explicit rules: input + rules → output. In machine-learning-based AI we give the computer inputs and the expected outputs, and it learns the rules itself: input + output → rules (a model). The learned model is then used on new inputs.',
      },
      {
        heading: 'Types of AI',
        body: 'Almost every AI system in use today is Narrow AI: it is very good at one task (spam filtering, translation, face unlock). Artificial General Intelligence (AGI) – a system as flexible as a human across all tasks – is still a research goal.',
        points: ['Narrow (weak) AI – one task, e.g. a chess engine', 'General AI (AGI) – human-level across tasks (not yet achieved)', 'Generative AI – creates new text, images, audio or code'],
      },
      {
        heading: 'How AI fits together',
        body: 'AI is the broad field. Machine Learning is a subset of AI that learns from data. Deep Learning is a subset of ML that uses multi-layer neural networks. Generative AI is a family of (mostly deep learning) models that produce new content.',
      },
    ],
    examples: [
      { title: 'UPI fraud detection', text: 'Banks score every UPI transaction in milliseconds. A model trained on past fraud cases flags unusual patterns – a new device, an odd hour, an unusually large amount – for review.' },
      { title: 'Rule-based vs learned spam filter', text: 'A rule-based filter blocks emails containing "lottery". A learned filter studies thousands of labelled emails and discovers many subtle signals on its own, adapting as spammers change tactics.', code: '// Rule-based\nif (subject.includes("lottery")) markAsSpam();\n\n// Learned (conceptually)\nconst p = model.predictSpamProbability(email);\nif (p > 0.9) markAsSpam();', lang: 'javascript' },
    ],
    keyTerms: [['Model', 'The learned function that maps inputs to outputs'], ['Training', 'The process of learning a model from data'], ['Inference', 'Using a trained model to make predictions'], ['Narrow AI', 'AI specialised in one task']],
    practice: [
      { q: 'Which statement best describes machine-learning-based AI?', options: ['The programmer writes every rule', 'The system learns rules from examples', 'It only works with images', 'It never makes mistakes'], answer: 1, explain: 'ML systems learn patterns (rules) from input–output examples instead of having them hand-coded.' },
      { q: 'A voice assistant that sets alarms and answers weather questions is an example of…', options: ['General AI', 'Narrow AI', 'Super AI', 'Not AI'], answer: 1, explain: 'It performs a limited set of tasks well – that is narrow AI.' },
      { q: 'Using a trained model on new data is called…', options: ['Training', 'Labelling', 'Inference', 'Cleaning'], answer: 2, explain: 'Inference = making predictions with an already-trained model.' },
    ],
  },
  {
    id: 'machine-learning',
    title: 'Machine Learning',
    icon: '📈',
    level: 'Beginner',
    minutes: 45,
    summary: 'Supervised, unsupervised and reinforcement learning, the ML workflow, and how to judge whether a model is any good.',
    objectives: [
      'Explain supervised, unsupervised and reinforcement learning',
      'Differentiate regression from classification',
      'Describe the train / test split and why it matters',
      'Recognise overfitting and underfitting',
    ],
    theory: [
      {
        heading: 'Three ways machines learn',
        body: 'Machine Learning (ML) algorithms improve at a task by learning from data.',
        points: ['Supervised learning – learn from labelled examples (house features → price)', 'Unsupervised learning – find structure in unlabelled data (customer segments)', 'Reinforcement learning – learn by trial and error using rewards (game-playing agents)'],
      },
      {
        heading: 'Regression vs. classification',
        body: 'Both are supervised. Regression predicts a number (salary, temperature, sales). Classification predicts a category (spam / not spam, pass / fail, disease type).',
      },
      {
        heading: 'The ML workflow',
        body: 'A typical project follows the same steps.',
        points: ['Define the problem and success metric', 'Collect and clean data', 'Split into training and test sets (e.g. 80/20)', 'Train a model on the training set', 'Evaluate on the unseen test set', 'Deploy and monitor'],
      },
      {
        heading: 'Overfitting and underfitting',
        body: 'An overfit model memorises the training data (high training accuracy, poor test accuracy). An underfit model is too simple to capture the pattern (poor on both). Good models generalise – they perform well on data they have never seen.',
      },
    ],
    examples: [
      { title: 'Predicting marks from study hours (regression)', text: 'With past data of hours studied and marks scored, a linear regression model learns a line: marks ≈ 6.5 × hours + 30.', code: 'from sklearn.linear_model import LinearRegression\nX = [[2], [4], [6], [8]]      # hours\ny = [43, 56, 69, 82]          # marks\nmodel = LinearRegression().fit(X, y)\nprint(model.predict([[5]]))   # ≈ 62.5', lang: 'python' },
      { title: 'Evaluating a classifier', text: 'Out of 100 test emails a spam model gets 92 right. Accuracy = 92%. For rare events (fraud) also check precision and recall, because a model that always says "not fraud" can still have high accuracy.' },
    ],
    keyTerms: [['Feature', 'An input variable (e.g. area of a house)'], ['Label', 'The value to predict (e.g. price)'], ['Accuracy', 'Share of correct predictions'], ['Overfitting', 'Memorising training data instead of generalising']],
    practice: [
      { q: 'Predicting tomorrow\'s temperature in °C is a…', options: ['Classification task', 'Regression task', 'Clustering task', 'Reinforcement task'], answer: 1, explain: 'The output is a continuous number, so it is regression.' },
      { q: 'Grouping customers by purchase behaviour without labels is…', options: ['Supervised learning', 'Unsupervised learning', 'Reinforcement learning', 'Rule-based'], answer: 1, explain: 'There are no labels – the algorithm discovers groups itself (clustering).' },
      { q: 'Training accuracy 99%, test accuracy 60% suggests…', options: ['Underfitting', 'A perfect model', 'Overfitting', 'Data leakage is impossible'], answer: 2, explain: 'A big gap between train and test performance is the classic sign of overfitting.' },
    ],
  },
  {
    id: 'deep-learning',
    title: 'Deep Learning',
    icon: '🧠',
    level: 'Intermediate',
    minutes: 50,
    summary: 'Neural networks, layers, activation functions and how networks learn with gradient descent and backpropagation.',
    objectives: [
      'Describe the structure of an artificial neuron and a neural network',
      'Explain the role of activation functions',
      'Outline how backpropagation and gradient descent train a network',
      'Name common architectures (CNN, RNN, Transformer) and their uses',
    ],
    theory: [
      {
        heading: 'Neurons and layers',
        body: 'An artificial neuron multiplies each input by a weight, adds a bias and passes the result through an activation function. Neurons are arranged in layers: an input layer, one or more hidden layers, and an output layer. "Deep" means many hidden layers.',
      },
      {
        heading: 'Activation functions',
        body: 'Activations add non-linearity so networks can learn complex patterns.',
        points: ['ReLU – max(0, x); the default for hidden layers', 'Sigmoid – squashes to 0…1; used for binary probabilities', 'Softmax – turns scores into probabilities that sum to 1 (multi-class output)'],
      },
      {
        heading: 'How networks learn',
        body: 'The network makes a prediction, a loss function measures the error, backpropagation computes how much each weight contributed to the error, and gradient descent nudges every weight a little in the direction that reduces the loss. Repeating this over many batches and epochs trains the model.',
      },
      {
        heading: 'Popular architectures',
        body: 'Different data shapes need different networks.',
        points: ['CNN – images and video (filters detect edges, shapes, objects)', 'RNN / LSTM – sequences such as time series (largely replaced by Transformers)', 'Transformer – attention-based; powers modern language and vision models'],
      },
    ],
    examples: [
      { title: 'A tiny network in Keras', text: 'A network that classifies handwritten digits (28×28 images) into 10 classes.', code: 'model = keras.Sequential([\n    keras.layers.Flatten(input_shape=(28, 28)),\n    keras.layers.Dense(128, activation="relu"),\n    keras.layers.Dense(10, activation="softmax"),\n])\nmodel.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])\nmodel.fit(x_train, y_train, epochs=5)', lang: 'python' },
      { title: 'One neuron by hand', text: 'Inputs [2, 3], weights [0.5, -1], bias 1 → 2×0.5 + 3×(-1) + 1 = -1. ReLU(-1) = 0, so the neuron stays "off".' },
    ],
    keyTerms: [['Weight', 'Learned strength of a connection'], ['Epoch', 'One full pass over the training data'], ['Loss', 'Number measuring prediction error'], ['Backpropagation', 'Algorithm that computes gradients for every weight']],
    practice: [
      { q: 'Which activation is most common in hidden layers?', options: ['Softmax', 'ReLU', 'Step', 'Linear only'], answer: 1, explain: 'ReLU is simple, fast and works well, so it is the default for hidden layers.' },
      { q: 'Which architecture is best known for image tasks?', options: ['CNN', 'Decision tree', 'K-means', 'Linear regression'], answer: 0, explain: 'Convolutional Neural Networks use filters that detect visual patterns.' },
      { q: 'One epoch means…', options: ['One weight update', 'One full pass through the training data', 'One layer', 'One prediction'], answer: 1, explain: 'An epoch is a complete pass over the whole training set.' },
    ],
  },
  {
    id: 'generative-ai',
    title: 'Generative AI',
    icon: '✨',
    level: 'Intermediate',
    minutes: 40,
    summary: 'How Large Language Models and image generators create new content, what tokens are, and the limits you must know.',
    objectives: [
      'Explain what makes a model "generative"',
      'Describe tokens, context windows and next-token prediction',
      'Compare text, image and code generation use cases',
      'Recognise hallucinations and responsible-use concerns',
    ],
    theory: [
      {
        heading: 'What is Generative AI?',
        body: 'Generative AI models learn the patterns of their training data well enough to produce new examples – essays, images, music, code – that resemble it. Large Language Models (LLMs) are generative models for text.',
      },
      {
        heading: 'How LLMs work (simplified)',
        body: 'Text is split into tokens (word pieces). An LLM is a Transformer trained on huge amounts of text to predict the next token. By repeatedly predicting the next token it writes whole answers. The context window is the maximum number of tokens the model can consider at once.',
      },
      {
        heading: 'Use cases',
        body: 'Generative AI is useful wherever a first draft saves time.',
        points: ['Writing – emails, summaries, reports', 'Coding – generating and explaining code', 'Images – marketing visuals, design ideas', 'Learning – explanations at different levels'],
      },
      {
        heading: 'Limitations and responsible use',
        body: 'Models can hallucinate – state false information confidently. They may reflect biases in training data. Always verify facts, avoid sharing confidential data with tools that are not approved, and disclose AI assistance where required.',
      },
    ],
    examples: [
      { title: 'Next-token prediction', text: 'Given "The capital of Maharashtra is", the model assigns high probability to the token " Mumbai" and continues from there.' },
      { title: 'Summarising a report', text: 'Paste a 3-page sales report and ask for "5 bullet points for a manager, with one risk and one recommendation". Then check every number against the source.' },
    ],
    keyTerms: [['Token', 'A piece of text the model processes'], ['Context window', 'How much text the model can see at once'], ['Hallucination', 'Confident but incorrect output'], ['LLM', 'Large Language Model']],
    practice: [
      { q: 'An LLM generates text by…', options: ['Copying web pages', 'Repeatedly predicting the next token', 'Running SQL queries', 'Searching a dictionary'], answer: 1, explain: 'LLMs are trained to predict the next token and generate text one token at a time.' },
      { q: 'A confident but false answer from an AI model is called…', options: ['Overfitting', 'Hallucination', 'Tokenisation', 'Inference'], answer: 1, explain: 'That is a hallucination – always verify important facts.' },
      { q: 'The context window limits…', options: ['Image resolution', 'How many tokens the model considers at once', 'Training time', 'Number of users'], answer: 1, explain: 'It is the maximum amount of text (tokens) the model can take into account.' },
    ],
  },
  {
    id: 'nlp',
    title: 'Natural Language Processing',
    icon: '💬',
    level: 'Intermediate',
    minutes: 40,
    summary: 'Tokenisation, text cleaning, embeddings and classic NLP tasks such as sentiment analysis and named-entity recognition.',
    objectives: [
      'List the common steps of a text-processing pipeline',
      'Explain bag-of-words, TF-IDF and embeddings',
      'Describe sentiment analysis, NER and translation tasks',
      'Understand why Transformers changed NLP',
    ],
    theory: [
      {
        heading: 'The NLP pipeline',
        body: 'Raw text must be prepared before a model can use it.',
        points: ['Tokenisation – split text into words or sub-words', 'Normalisation – lower-casing, removing punctuation', 'Stop-word removal – drop very common words (optional)', 'Vectorisation – turn text into numbers'],
      },
      {
        heading: 'Representing text as numbers',
        body: 'Bag-of-words counts word occurrences. TF-IDF weights words that are frequent in a document but rare overall. Embeddings map words or sentences to dense vectors where similar meanings sit close together – "king" is near "queen", "bank loan" is near "credit".',
      },
      {
        heading: 'Common NLP tasks',
        body: 'Most business NLP falls into a few task types.',
        points: ['Sentiment analysis – positive / negative / neutral reviews', 'Named-entity recognition – find people, places, organisations', 'Text classification – route support tickets', 'Translation and summarisation'],
      },
      {
        heading: 'Transformers',
        body: 'Transformers use attention to look at all words in a sentence at once and learn which words relate to each other. They handle context far better than older models and are the basis of modern LLMs and multilingual models that support Marathi and Hindi.',
      },
    ],
    examples: [
      { title: 'Simple sentiment scoring in JavaScript', text: 'A tiny lexicon-based approach shows the idea; real systems use trained models.', code: 'const lexicon = { good: 1, great: 2, bad: -1, terrible: -2 };\nconst score = (text) => text.toLowerCase().split(/\\W+/)\n  .reduce((s, w) => s + (lexicon[w] || 0), 0);\nscore("Great course but bad audio"); // 1 → slightly positive', lang: 'javascript' },
      { title: 'Named entities', text: '"Infosys opened a new campus in Pune in 2025" → ORG: Infosys, LOC: Pune, DATE: 2025.' },
    ],
    keyTerms: [['Token', 'Unit of text after splitting'], ['TF-IDF', 'Term frequency × inverse document frequency'], ['Embedding', 'Dense vector capturing meaning'], ['NER', 'Named-entity recognition']],
    practice: [
      { q: 'Classifying product reviews as positive or negative is…', options: ['NER', 'Sentiment analysis', 'Translation', 'Clustering'], answer: 1, explain: 'Sentiment analysis detects the opinion expressed in text.' },
      { q: 'Which representation places similar meanings close together?', options: ['Bag-of-words', 'Embeddings', 'Character count', 'One-hot only'], answer: 1, explain: 'Embeddings are dense vectors in which semantic similarity becomes distance.' },
      { q: 'Splitting a sentence into words or sub-words is called…', options: ['Tokenisation', 'Stemming', 'Attention', 'Padding'], answer: 0, explain: 'Tokenisation is the first step of almost every NLP pipeline.' },
    ],
  },
  {
    id: 'computer-vision',
    title: 'Computer Vision',
    icon: '👁️',
    level: 'Intermediate',
    minutes: 40,
    summary: 'How computers see: pixels, convolution, image classification, object detection and segmentation.',
    objectives: [
      'Explain how images are stored as numbers',
      'Describe convolution and feature maps',
      'Differentiate classification, detection and segmentation',
      'Identify industry uses of computer vision',
    ],
    theory: [
      {
        heading: 'Images are numbers',
        body: 'A colour image is a grid of pixels, each with red, green and blue values from 0 to 255. A 224×224 colour image is therefore 224 × 224 × 3 = 150,528 numbers.',
      },
      {
        heading: 'Convolution',
        body: 'A convolutional layer slides small filters (e.g. 3×3) over the image. Early filters detect edges and textures; deeper layers combine them into shapes and whole objects. Pooling layers shrink the feature maps to keep computation manageable.',
      },
      {
        heading: 'Vision tasks',
        body: 'Pick the task that matches the business question.',
        points: ['Classification – what is in the image? (defective / OK)', 'Object detection – what and where? (boxes around cars)', 'Segmentation – which exact pixels belong to each object?', 'OCR – read text from images (invoices, number plates)'],
      },
      {
        heading: 'Real-world applications',
        body: 'Quality inspection in factories, crop-disease detection from phone photos, medical X-ray screening, retail shelf monitoring and automatic number-plate recognition at toll plazas all rely on computer vision.',
      },
    ],
    examples: [
      { title: 'Edge-detection filter', text: 'This 3×3 kernel highlights vertical edges: it responds strongly where left and right pixel values differ.', code: 'kernel = [[-1, 0, 1],\n          [-2, 0, 2],\n          [-1, 0, 1]]   # Sobel-x', lang: 'python' },
      { title: 'FASTag & ANPR', text: 'A detection model finds the number plate in a camera frame, then OCR reads the characters for automatic toll processing.' },
    ],
    keyTerms: [['Pixel', 'Smallest unit of an image'], ['Kernel / filter', 'Small matrix slid over the image'], ['Feature map', 'Output of a convolution'], ['Bounding box', 'Rectangle locating an object']],
    practice: [
      { q: 'Drawing boxes around every car in a photo is…', options: ['Classification', 'Object detection', 'Regression', 'Translation'], answer: 1, explain: 'Detection predicts both the class and the location of each object.' },
      { q: 'How many numbers describe a 100×100 RGB image?', options: ['100', '10,000', '30,000', '300'], answer: 2, explain: '100 × 100 pixels × 3 colour channels = 30,000 values.' },
      { q: 'Early convolution filters usually detect…', options: ['Whole faces', 'Edges and textures', 'Text meaning', 'Sound'], answer: 1, explain: 'Simple features like edges come first; deeper layers combine them.' },
    ],
  },
  {
    id: 'prompt-engineering',
    title: 'Prompt Engineering',
    icon: '📝',
    level: 'Beginner',
    minutes: 35,
    summary: 'Write clear, structured prompts – role, task, context, format and examples – to get reliable results from AI models.',
    objectives: [
      'Structure prompts with role, task, context and output format',
      'Use few-shot examples to steer output',
      'Ask for step-by-step reasoning on complex problems',
      'Iterate and evaluate prompts systematically',
    ],
    theory: [
      {
        heading: 'Anatomy of a good prompt',
        body: 'Clear prompts produce better answers. Include what a smart new colleague would need.',
        points: ['Role – "You are a senior data analyst"', 'Task – the exact job to do', 'Context – data, audience, constraints', 'Format – bullets, table, JSON, word limit'],
      },
      {
        heading: 'Few-shot prompting',
        body: 'Show the model one to three examples of input and desired output. It will follow the pattern – very useful for consistent formatting and classification.',
      },
      {
        heading: 'Reasoning and decomposition',
        body: 'For multi-step problems ask the model to work through the steps before giving a final answer, or split a big task into smaller prompts (outline → draft → review).',
      },
      {
        heading: 'Iterate like an engineer',
        body: 'Treat prompts like code: keep a small set of test inputs, change one thing at a time, compare outputs, and keep the version that performs best. Never paste confidential data into tools your organisation has not approved.',
      },
    ],
    examples: [
      { title: 'Vague vs. specific', text: 'Vague: "Explain this data." Specific: the prompt below gives role, audience, task and format.', code: 'Role: You are a senior data analyst.\nAudience: A shop owner with no statistics background.\nTask: Explain the monthly sales table below.\nFormat: 3 bullet points, then one recommendation (max 80 words).\n\n<table>…</table>', lang: 'text' },
      { title: 'Few-shot classification', text: 'Two labelled examples teach the format.', code: 'Classify the support ticket as Billing, Technical or Other.\n\nTicket: "I was charged twice" → Billing\nTicket: "Video won\'t play" → Technical\nTicket: "Can I change my batch time?" →', lang: 'text' },
    ],
    keyTerms: [['Prompt', 'Instruction given to an AI model'], ['Few-shot', 'Prompt containing worked examples'], ['System prompt', 'Standing instructions that set behaviour'], ['Iteration', 'Refining a prompt based on results']],
    practice: [
      { q: 'Which element tells the model how to present its answer?', options: ['Role', 'Format', 'Temperature', 'Token'], answer: 1, explain: 'The format section specifies structure – bullets, table, JSON, length.' },
      { q: 'Including two input→output examples in a prompt is called…', options: ['Zero-shot', 'Few-shot', 'Fine-tuning', 'RAG'], answer: 1, explain: 'Few-shot prompting shows examples so the model follows the pattern.' },
      { q: 'The best way to improve a prompt is to…', options: ['Make it as short as possible', 'Test changes against sample inputs', 'Use only capital letters', 'Add random keywords'], answer: 1, explain: 'Systematic testing shows whether a change actually helps.' },
    ],
  },
  {
    id: 'ai-tools',
    title: 'AI Tools',
    icon: '🛠️',
    level: 'Beginner',
    minutes: 30,
    summary: 'A practical tour of AI assistants, coding copilots, image tools and AI features inside Excel and Power BI – and how to choose safely.',
    objectives: [
      'Identify categories of AI tools and what they are good at',
      'Use AI assistants productively for study and analysis',
      'Evaluate tools for privacy, cost and accuracy',
      'Combine AI tools with traditional analytics software',
    ],
    theory: [
      {
        heading: 'Categories of AI tools',
        body: 'Most tools fall into a few groups.',
        points: ['Chat assistants – explain, draft, summarise (e.g. Claude, ChatGPT, Gemini)', 'Coding assistants – autocomplete and explain code in the editor', 'Image & media tools – generate or edit visuals', 'AI inside office tools – Excel formula help, Power BI Q&A, meeting summaries'],
      },
      {
        heading: 'Using AI for data work',
        body: 'Ask an assistant to explain an error, suggest a formula, draft SQL from a description, or outline an analysis plan. Then run and verify everything yourself – the tool is a helper, not the source of truth.',
      },
      {
        heading: 'Choosing a tool',
        body: 'Evaluate before adopting.',
        points: ['Data privacy – where does your data go? Is it used for training?', 'Accuracy – test on tasks where you know the answer', 'Cost – free tier limits vs. paid plans', 'Integration – does it fit your existing workflow?'],
      },
    ],
    examples: [
      { title: 'Formula help', text: 'Prompt: "In Excel, column B has sales and column C has region. Give me a formula for total sales in the West region." → =SUMIFS(B:B, C:C, "West"). Test it on a few rows you can check by hand.' },
      { title: 'SQL draft', text: 'Describe the tables and the question; the assistant drafts a query; you run it in the SQL Practice lab and fix any mistakes.' },
    ],
    keyTerms: [['Copilot', 'An AI assistant embedded in a tool'], ['Free tier', 'Limited no-cost usage'], ['Data retention', 'How long a provider keeps your inputs']],
    practice: [
      { q: 'Before using an AI tool with company data you should check…', options: ['Its logo colour', 'Its data-privacy policy', 'Its number of buttons', 'Nothing'], answer: 1, explain: 'Privacy and data handling matter most when real data is involved.' },
      { q: 'AI-generated SQL should be…', options: ['Used without reading', 'Run and verified against known results', 'Converted to Excel', 'Ignored'], answer: 1, explain: 'Always verify generated code – it can contain subtle mistakes.' },
      { q: 'A coding assistant inside your editor is often called a…', options: ['Copilot', 'Compiler', 'Router', 'Kernel'], answer: 0, explain: 'Embedded assistants are commonly called copilots.' },
    ],
  },
  {
    id: 'ai-agents',
    title: 'AI Agents',
    icon: '🕹️',
    level: 'Advanced',
    minutes: 45,
    summary: 'Systems where a model plans, calls tools, observes results and loops until a goal is done – and how to keep them safe.',
    objectives: [
      'Define an AI agent and contrast it with a single prompt',
      'Describe the plan → act → observe loop',
      'Explain tool calling and memory',
      'List guardrails for safe agent design',
    ],
    theory: [
      {
        heading: 'What is an agent?',
        body: 'A single prompt gives one answer. An agent is a loop: the model decides on an action (call a tool, search, run code), observes the result, and decides the next step until the goal is reached or it needs human input.',
      },
      {
        heading: 'Tools and memory',
        body: 'Tools are functions the model can request – a calculator, a database query, a web search, sending an email. The application executes the tool and returns the result. Memory (conversation history, notes, a database) lets the agent keep track of progress across steps.',
      },
      {
        heading: 'Agent patterns',
        body: 'Start simple and add autonomy only when needed.',
        points: ['Workflow – fixed sequence of LLM calls written in code', 'Router – model picks which specialised path to take', 'Tool-using agent – model chooses tools in a loop', 'Multi-agent – several agents with different roles collaborate'],
      },
      {
        heading: 'Guardrails',
        body: 'Agents can take real actions, so limit what they can do: least-privilege tools, step limits, human approval for risky actions (payments, deletions, emails), logging every step, and evaluation on test scenarios before release.',
      },
    ],
    examples: [
      { title: 'Report agent', text: 'Goal: "Send me last month\'s top 5 products." Plan: query sales DB → compute totals → build chart → draft email → ask for approval → send.' },
      { title: 'Agent loop (pseudo-code)', text: 'The core loop in a few lines.', code: 'let state = { goal, history: [] };\nfor (let step = 0; step < 10; step++) {\n  const action = await model.decide(state);\n  if (action.type === "finish") break;\n  const result = await tools[action.tool](action.input);\n  state.history.push({ action, result });\n}', lang: 'javascript' },
    ],
    keyTerms: [['Agent', 'Model running in a decide-act-observe loop'], ['Tool call', 'Request by the model to run a function'], ['Guardrail', 'Limit that keeps an agent safe'], ['Human-in-the-loop', 'A person approves key steps']],
    practice: [
      { q: 'What distinguishes an agent from a single prompt?', options: ['It uses bigger fonts', 'It loops: acting, observing and deciding next steps', 'It cannot use tools', 'It never uses an LLM'], answer: 1, explain: 'Agents iterate, using tool results to decide the next action.' },
      { q: 'Which action should usually require human approval?', options: ['Reading a public FAQ', 'Transferring money', 'Adding two numbers', 'Formatting a date'], answer: 1, explain: 'High-impact, irreversible actions need a human in the loop.' },
      { q: 'A function the model can ask the app to run is a…', options: ['Tool', 'Token', 'Tensor', 'Table'], answer: 0, explain: 'Tools let agents act beyond generating text.' },
    ],
  },
  {
    id: 'rag',
    title: 'RAG Concepts',
    icon: '📚',
    level: 'Advanced',
    minutes: 40,
    summary: 'Retrieval-Augmented Generation: ground model answers in your own documents using chunking, embeddings and vector search.',
    objectives: [
      'Explain why RAG reduces hallucinations',
      'Describe chunking, embeddings and vector search',
      'Outline the indexing and query pipelines',
      'Evaluate RAG answers for relevance and faithfulness',
    ],
    theory: [
      {
        heading: 'Why RAG?',
        body: 'An LLM only knows what was in its training data. RAG retrieves relevant passages from your documents (policies, notes, product manuals) and puts them into the prompt, so the model answers from current, specific sources and can cite them.',
      },
      {
        heading: 'Indexing pipeline',
        body: 'Done once (and updated when documents change).',
        points: ['Load documents (PDF, web pages, notes)', 'Split into chunks of a few hundred words', 'Create an embedding vector for each chunk', 'Store vectors + text in a vector database'],
      },
      {
        heading: 'Query pipeline',
        body: 'For each question: embed the question, find the top-k most similar chunks, insert them into the prompt with an instruction such as "answer only from the context and cite the source", then generate the answer.',
      },
      {
        heading: 'Making RAG good',
        body: 'Quality depends on retrieval. Tune chunk size and overlap, combine keyword and vector search (hybrid), re-rank results, and test with real questions – checking that answers are relevant and faithful to the retrieved text.',
      },
    ],
    examples: [
      { title: 'College FAQ bot', text: 'Admission rules, fee structure and timetables are chunked and indexed. A student asks "What is the last date for fee payment?"; the bot retrieves the fee-notice chunk and answers with the date and a link to the notice.' },
      { title: 'Cosine similarity', text: 'Vector search ranks chunks by how close their embedding is to the question\'s embedding.', code: 'const cosine = (a, b) => {\n  const dot = a.reduce((s, x, i) => s + x * b[i], 0);\n  const norm = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));\n  return dot / (norm(a) * norm(b));\n};', lang: 'javascript' },
    ],
    keyTerms: [['Chunk', 'A small piece of a document'], ['Vector database', 'Stores embeddings for similarity search'], ['Top-k', 'The k most similar results'], ['Faithfulness', 'Answer is supported by the retrieved text']],
    practice: [
      { q: 'The main benefit of RAG is…', options: ['Faster GPUs', 'Answers grounded in your own up-to-date documents', 'No need for prompts', 'Smaller images'], answer: 1, explain: 'RAG supplies relevant source text so answers are specific and verifiable.' },
      { q: 'Documents are split into ___ before embedding.', options: ['Chunks', 'Pixels', 'Tables', 'Epochs'], answer: 0, explain: 'Chunking keeps each retrieved piece focused and within the context window.' },
      { q: 'Vector search finds chunks whose embeddings are…', options: ['Longest', 'Most similar to the question embedding', 'Newest', 'Alphabetically first'], answer: 1, explain: 'Similarity (e.g. cosine) between vectors determines relevance.' },
    ],
  },
];

// Spread the correct answers over all option positions so they can't be guessed from a pattern.
const rotate = (q, by) => {
  const n = q.options.length;
  const k = by % n;
  return { ...q, options: q.options.map((_, i) => q.options[(i + k) % n]), answer: (q.answer - k + n) % n };
};

// Learning order of the full AI curriculum.
const order = [
  'intro-ai', 'machine-learning', 'deep-learning', 'generative-ai', 'llm-fundamentals', 'prompt-engineering', 'context-engineering',
  'ai-tools', 'ai-content-creation', 'ai-research-verification', 'ai-data-analysis', 'ai-coding', 'ai-image-generation',
  'ai-ethics-privacy', 'responsible-ai', 'nlp', 'computer-vision', 'rag', 'ai-agents', 'ai-automation',
];
const all = [...coreTopics, ...advancedTopics];
export const aiTopics = order.map((id, ti) => {
  const topic = all.find((t) => t.id === id);
  return { ...topic, ...topicExtras[id], practice: topic.practice.map((q, qi) => rotate(q, ti + qi * 2)) };
});
