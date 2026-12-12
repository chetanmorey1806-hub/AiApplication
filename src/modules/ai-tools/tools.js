// AI Tools Learning Center content. Independent learning notes; DataMind is not affiliated with these companies.
// Products change often, so feature descriptions stay general and every page links to the official site.

let made = 0; // rotates option order so the right answer isn't always in the same place
const tool = (id, name, maker, icon, category, url, c) => ({ id, name, maker, icon, category, url, ...c });
const q = (question, opts, answer, explain) => {
  const k = made++ % opts.length;
  return { q: question, options: [...opts.slice(k), ...opts.slice(0, k)], answer: (answer - k + opts.length) % opts.length, explain, topicId: 'ai-tools' };
};

export const tools = [
  tool('chatgpt', 'ChatGPT', 'OpenAI', '💬', 'General assistant', 'https://chatgpt.com', {
    intro: 'ChatGPT is a conversational assistant for writing, learning, coding and analysis. You type or speak a request and refine the reply in the same chat.',
    bestFor: ['Explaining ideas at your level', 'Drafting and rewriting text', 'Writing and debugging code', 'Working with uploaded files'],
    limits: ['Can state wrong facts confidently', 'Features depend on the plan and region', 'A chat is not a private place for secrets'],
    features: [['Chat with memory of the conversation', 'Follow-up questions build on earlier messages'], ['File and image input', 'Ask questions about a document, sheet or picture'], ['Custom instructions', 'Tell it once how you like answers'], ['Custom GPTs', 'Versions prepared for one kind of task']],
    tutorial: ['Open the site and sign in.', 'Start with role, task and format in one message.', 'Read the reply and ask one precise follow-up, such as “shorten step 2”.', 'Ask it to list its assumptions.', 'Check important facts in another source.', 'Start a new chat when the topic changes.'],
    examples: [['Learn a formula', 'Act as an Excel teacher. Explain SUMIFS with a 5-row sales table, then give me one exercise and wait for my answer.'], ['Improve an email', 'Make this email shorter and more polite. Keep all dates. Show the result and a list of changes.\n<email>\n[paste]\n</email>']],
    task: { title: 'Explain it three ways', brief: 'Ask ChatGPT to explain “correlation” for a child, a student and a manager. Compare the three answers.', steps: ['Use the same topic in all three prompts', 'Note what changed in words and examples', 'Find one sentence you would correct'] },
    quiz: [q('A long chat has become confused. The best move is…', ['Repeat the same prompt', 'Start a new chat with a short summary', 'Write in capitals', 'Close the browser for a day'], 1, 'A fresh chat removes old context that misleads the model.'), q('Custom instructions are used to…', ['Train a new model', 'State lasting preferences for replies', 'Make the model error-free', 'Encrypt chats'], 1, 'They are applied to your conversations so you need not repeat them.'), q('Which request is safest?', ['Paste a client’s bank details', 'Paste a sample table with invented names', 'Paste a company password', 'Paste a friend’s report card'], 1, 'Invented data exposes nobody.')],
  }),
  tool('gemini', 'Google Gemini', 'Google', '✴️', 'General assistant', 'https://gemini.google.com', {
    intro: 'Gemini is Google’s assistant. It answers questions, works with text and images, and is available in several Google products.',
    bestFor: ['People who work in Gmail, Docs and Sheets', 'Questions about images', 'Planning and summarising', 'Trying Google’s models as a developer'],
    limits: ['Workspace features depend on the account', 'Summaries can drop important details', 'Check activity settings before sharing data'],
    features: [['Multimodal input', 'Combine text and images in one question'], ['Google Workspace help', 'Drafting and summarising inside Docs, Gmail and Sheets on supported accounts'], ['Double-check tools', 'Helps compare parts of an answer with web results'], ['Google AI Studio', 'A separate site where developers test prompts and settings']],
    tutorial: ['Open Gemini with your Google account.', 'Review the activity and privacy settings.', 'Ask a question with a clear format.', 'Add an image, such as a chart, and ask what it shows.', 'Compare the reply with the picture.', 'Export or copy the result and edit it yourself.'],
    examples: [['Read a chart', 'Here is a bar chart of monthly sales. List the three highest months, then say what cannot be concluded from this chart alone.'], ['Plan an event', 'Make a checklist for a 50-person college workshop. Group by 2 weeks before, 1 day before, and the day itself.']],
    task: { title: 'Test its eyes', brief: 'Upload a chart from the Data Analyzer and check how accurately Gemini reads it.', steps: ['Export or screenshot a chart with known values', 'Ask for the top three values', 'Compare with the true numbers and note the error'] },
    quiz: [q('“Multimodal” means the model can…', ['Speak only English', 'Work with more than one kind of input', 'Run without electricity', 'Use many monitors'], 1, 'For example text together with images.'), q('An AI reads a value from a chart picture. You should…', ['Trust it completely', 'Compare it with the source data', 'Round it up', 'Delete the chart'], 1, 'Reading values from images is error-prone.'), q('Where would a developer try model settings?', ['Google AI Studio', 'Google Maps', 'Google Translate', 'Google Photos'], 0, 'AI Studio is made for testing prompts and parameters.')],
  }),
  tool('claude', 'Claude', 'Anthropic', '🟠', 'General assistant', 'https://claude.ai', {
    intro: 'Claude is an assistant from Anthropic, often used for long documents, careful writing, coding and analysis.',
    bestFor: ['Summarising and questioning long documents', 'Writing with a clear structure', 'Explaining and reviewing code', 'Building small tools and pages in the chat'],
    limits: ['Can be wrong, so facts need checking', 'Usage limits depend on the plan', 'Features differ between plans'],
    features: [['Large context', 'Can consider long documents in one conversation'], ['Artifacts', 'Documents, code and small apps open beside the chat'], ['Projects', 'Keep instructions and files for one subject together'], ['Claude Code', 'A coding tool that works in your project folder']],
    tutorial: ['Open the site and sign in.', 'Attach a document you are allowed to share.', 'Put your instructions clearly apart from the document.', 'Ask for an answer with supporting quotes.', 'Open the quoted places and check them.', 'Create a project if you will return to the topic.'],
    examples: [['Question a report', 'Using only the attached report, answer: what caused the fall in Q2? Quote the sentence for each reason. If it is not stated, say so.'], ['Code review', 'Review this function for bugs and edge cases. List problems by severity. Do not rewrite it yet.']],
    task: { title: 'Evidence-based summary', brief: 'Use a public PDF, such as a government report, and create a summary where every point has a quote.', steps: ['Choose a public document', 'Ask for five points with quotes', 'Check each quote in the PDF'] },
    quiz: [q('Why ask for quotes from the document?', ['To make the answer longer', 'So you can check each claim', 'To save tokens', 'It is compulsory'], 1, 'A quote can be found and compared with the source.'), q('You have 10 chats about one thesis. Which feature keeps them together?', ['Projects', 'Temperature', 'Dark mode', 'Print'], 0, 'Projects store shared files and instructions.'), q('What belongs in a code review prompt?', ['Only “is it good?”', 'The code, its purpose and what to look for', 'Your password', 'A joke'], 1, 'Purpose and criteria make the review useful.')],
  }),
  tool('copilot', 'Microsoft Copilot', 'Microsoft', '🪟', 'Office assistant', 'https://copilot.microsoft.com', {
    intro: 'Microsoft Copilot is a family of assistants on the web, in Windows and in Microsoft 365 apps such as Word, Excel, PowerPoint, Outlook and Teams.',
    bestFor: ['Drafting in Word and PowerPoint', 'Formula help in Excel', 'Summarising mail and meetings at work'],
    limits: ['Microsoft 365 features need a suitable licence', 'Results depend on tidy files', 'Your organisation decides what is allowed'],
    features: [['Word', 'Drafts and rewrites using your notes'], ['Excel', 'Suggests formulas and summaries for tables'], ['PowerPoint', 'Creates a first set of slides from a document'], ['Teams and Outlook', 'Summarises long threads and meetings']],
    tutorial: ['Check which Copilot your account includes.', 'In Excel, format the data as a table with clear headers.', 'Ask for one formula and say which columns to use.', 'Test the formula on a row you can calculate by hand.', 'In Word, give your notes before asking for a draft.', 'Review everything before you send it.'],
    examples: [['Excel formula', 'Add a column “Growth %” comparing Sales 2026 with Sales 2025. Show an empty cell when Sales 2025 is zero.'], ['Slides from notes', 'Create 6 slides from this document for college management. One message per slide, full-sentence titles, no more than 3 points each.']],
    task: { title: 'Formula check', brief: 'Get a formula for a 10-row table from any assistant and prove that it is right.', steps: ['Write the question with column names', 'Calculate two rows by hand', 'Test a zero and an empty cell'] },
    quiz: [q('What should you do before using Copilot on an Excel range?', ['Merge all cells', 'Format it as a table with clear headers', 'Delete the headers', 'Turn it into a picture'], 1, 'Clean structure leads to better results.'), q('Who decides whether you may use Copilot with company files?', ['The AI', 'Your organisation', 'A friend', 'Nobody'], 1, 'Company policy and permissions apply.'), q('A suggested formula must be…', ['Used at once', 'Tested on known rows and edge cases', 'Printed', 'Hidden'], 1, 'Zero, blank and text values often reveal errors.')],
  }),
  tool('perplexity', 'Perplexity', 'Perplexity AI', '🔎', 'Research', 'https://www.perplexity.ai', {
    intro: 'Perplexity is an answer engine: it searches the web and writes an answer with numbered links to its sources.',
    bestFor: ['Getting an overview with links', 'Finding recent information', 'Discovering search terms and original sources'],
    limits: ['A link does not guarantee that the claim is right', 'Sources can be weak or repeat each other', 'It cannot read pages behind a login'],
    features: [['Cited answers', 'Numbers in the text link to sources'], ['Follow-up questions', 'Go deeper in the same thread'], ['Source focus', 'Narrow the kind of source where available'], ['Collections of threads', 'Keep research on one subject together']],
    tutorial: ['Ask a precise question with a place and a year.', 'Open the first three sources.', 'Find the sentence that supports the claim.', 'Look for the original study or dataset.', 'Ask a follow-up about disagreement between sources.', 'Write your notes in your own words and cite the original.'],
    examples: [['Current facts', 'What share of Indian households had internet access in the latest national survey? Give the survey name, year and link.'], ['Compare views', 'What do studies say about homework and marks in secondary school? Separate strong evidence from opinion.']],
    task: { title: 'Follow the source', brief: 'Choose one answer and check whether each numbered source really supports its sentence.', steps: ['Make a table: claim, source, supported?', 'Mark sources that only repeat another', 'Find one original source'] },
    quiz: [q('A cited answer is correct when…', ['It has many numbers', 'The source really supports the claim', 'The link is blue', 'It is long'], 1, 'Open the source and read the passage.'), q('Three articles quote the same press release. How many independent sources is that?', ['One', 'Two', 'Three', 'None can be used'], 0, 'They all depend on one origin.'), q('Which question gives better results?', ['“Tell me about farming”', '“Average wheat yield in Maharashtra 2024–25, with official source”', '“Farming???”', '“Best farming”'], 1, 'It names the measure, place, time and source type.')],
  }),
  tool('notebooklm', 'NotebookLM', 'Google', '📓', 'Study and research', 'https://notebooklm.google.com', {
    intro: 'NotebookLM answers questions from the sources you add, such as PDFs, notes and web pages, and shows where each answer comes from.',
    bestFor: ['Studying your own material', 'Creating summaries, questions and study guides', 'Comparing several documents'],
    limits: ['It knows only the sources in the notebook', 'Poor scans give poor answers', 'Upload only what you may share'],
    features: [['Grounded answers', 'Replies refer to passages in your sources'], ['Study guides and question sets', 'Made from the material you add'], ['Audio overview', 'Turns sources into a spoken discussion'], ['Notes', 'Save useful answers inside the notebook']],
    tutorial: ['Create a notebook for one subject.', 'Add your notes and one textbook chapter you may use.', 'Ask for the five main ideas with references.', 'Click the references and read them.', 'Create practice questions and answer them without looking.', 'Add a second source and ask where the two differ.'],
    examples: [['Exam questions', 'Create 10 short-answer questions from chapter 3. Put the answers at the end with references.'], ['Find gaps', 'Which topics in the syllabus are not covered by my notes? List them in a table.']],
    task: { title: 'A notebook for one chapter', brief: 'Turn one chapter into a study set.', steps: ['Add the source', 'Create a summary and 10 questions', 'Answer them and mark the weak areas'] },
    quiz: [q('What makes NotebookLM different from a general chatbot?', ['It draws pictures only', 'Answers are based on the sources you add', 'It needs no internet', 'It never makes mistakes'], 1, 'It is designed around your own sources.'), q('The answer is not in your sources. What is the best result?', ['An invented answer', 'A statement that the sources do not cover it', 'A random web page', 'An error in red'], 1, 'Honest “not found” is better than a guess.'), q('How do you learn most from generated questions?', ['Read the answers first', 'Answer without looking, then check', 'Print them', 'Skip hard ones'], 1, 'Active recall is stronger than rereading.')],
  }),
  tool('github-copilot', 'GitHub Copilot', 'GitHub', '🐙', 'Coding', 'https://github.com/features/copilot', {
    intro: 'GitHub Copilot is a coding assistant inside editors such as VS Code. It suggests code while you type and answers questions in a chat.',
    bestFor: ['Completing repeated code', 'Explaining unfamiliar code', 'Writing first versions of tests'],
    limits: ['Suggestions can contain bugs or security problems', 'It sees only part of a large project', 'Plans and student access change, so check the site'],
    features: [['Inline suggestions', 'Grey text appears while you type; Tab accepts it'], ['Chat in the editor', 'Ask about the selected code'], ['Context from open files', 'Clear names and comments improve suggestions'], ['Help with tests and fixes', 'Drafts that you review']],
    tutorial: ['Install the extension and sign in.', 'Write a comment that describes the function, input and output.', 'Read the suggestion before pressing Tab.', 'Ask the chat to explain one line you do not understand.', 'Write three tests, including an empty input.', 'Commit only code you can explain.'],
    examples: [['Comment as a prompt', '# Return the median of a list of numbers.\n# Return None for an empty list. Do not change the input list.\ndef median(nums):'], ['Ask in chat', 'Explain the selected regex part by part and give two strings that match and two that do not.']],
    task: { title: 'Accept, reject, explain', brief: 'Solve three Python Practice exercises with an assistant and keep a log.', steps: ['Note each accepted suggestion', 'Note each rejected one and why', 'Explain the final code aloud'] },
    quiz: [q('You should accept a suggestion when…', ['It appears quickly', 'You understand it and it passes tests', 'It is long', 'Always'], 1, 'You are responsible for the code.'), q('What improves suggestions?', ['Names like x1 and tmp2', 'Clear names and comments with input and output', 'No comments at all', 'A bigger monitor'], 1, 'The surrounding code is the context.'), q('An API key is written in the suggested code. You should…', ['Commit it', 'Remove it and use an environment variable', 'Share it', 'Translate it'], 1, 'Secrets never belong in source code.')],
  }),
  tool('canva', 'Canva AI', 'Canva', '🎨', 'Design', 'https://www.canva.com', {
    intro: 'Canva is an online design tool with AI helpers for text, images and layouts. It suits people without design training.',
    bestFor: ['Posters, slides and social posts', 'A quick first layout', 'Resizing one design for several formats'],
    limits: ['Some features and elements need a paid plan', 'Generated pictures may have strange details', 'Check the licence of every element'],
    features: [['Layouts from a prompt', 'Describe the design and choose a starting point'], ['Text help', 'Draft or shorten text on the page'], ['Image tools', 'Generate a picture or remove a background'], ['Brand consistency', 'Reuse colours, fonts and logos']],
    tutorial: ['Choose the final size first, such as a presentation or A4.', 'Describe purpose, audience and mood.', 'Pick one layout and remove everything unnecessary.', 'Use at most two fonts and three colours.', 'Check contrast and spelling.', 'Export as PDF for print or PNG for the web.'],
    examples: [['Event poster', 'A4 poster for a college data-analytics workshop. Clean layout, dark blue and orange, large date and time, space for a QR code.'], ['Slide text', 'Shorten this paragraph to one headline of 8 words and three points of up to 6 words.']],
    task: { title: 'One insight, one poster', brief: 'Turn an insight from the Data Analyzer into a one-page poster.', steps: ['One headline with a number', 'A real chart, not a generated one', 'Source and date at the bottom'] },
    quiz: [q('What do you decide first in a design?', ['The sticker', 'Purpose, audience and final size', 'The animation', 'The 5th font'], 1, 'They decide the layout.'), q('Data in a poster should come from…', ['An AI-generated chart picture', 'A chart made from real data', 'A guess', 'A template example'], 1, 'Image models invent values.'), q('Good readability needs…', ['Light grey on white', 'Strong contrast between text and background', 'Six fonts', 'Text over a busy photo'], 1, 'Contrast helps everybody, including people with low vision.')],
  }),
];
export const toolById = (id) => tools.find((t) => t.id === id);

export const chooser = [
  { need: 'Understand a topic step by step', picks: ['chatgpt', 'gemini', 'claude'] },
  { need: 'Find recent facts with sources', picks: ['perplexity'] },
  { need: 'Study my own PDFs and notes', picks: ['notebooklm', 'claude'] },
  { need: 'Write or understand code', picks: ['github-copilot', 'claude', 'chatgpt'] },
  { need: 'Work in Word, Excel or PowerPoint', picks: ['copilot'] },
  { need: 'Design a poster or slides', picks: ['canva'] },
];
