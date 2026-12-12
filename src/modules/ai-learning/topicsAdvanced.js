// Second half of the AI curriculum: working with LLMs, using AI at work, and using it responsibly.
// Same shape as topics.js. Diagrams, exercises and assignments for every topic live in topicExtras.js.

export const advancedTopics = [
  {
    id: 'llm-fundamentals', title: 'LLM Fundamentals', icon: '🔤', level: 'Intermediate', minutes: 45,
    summary: 'What happens between your prompt and the reply: tokens, the context window, next-token prediction and sampling.',
    objectives: ['Explain what a token and a context window are', 'Describe next-token prediction', 'Predict the effect of temperature and top-p', 'Explain why LLMs can state wrong facts confidently'],
    theory: [
      { heading: 'Text becomes tokens', body: 'A Large Language Model does not read words. A tokenizer splits text into tokens – whole words, word pieces or punctuation – and each token becomes a number. English averages roughly four characters per token; Marathi and other Indian languages usually need more tokens for the same meaning.' },
      { heading: 'Predicting the next token', body: 'Given all tokens so far, the model assigns a probability to every possible next token. One is chosen, added to the text, and the process repeats until the answer is complete. Everything an LLM writes comes from this loop.' },
      { heading: 'Training in two stages', body: 'Pre-training teaches the model to predict text from a very large collection of documents. Post-training (instruction tuning and human or AI feedback) then teaches it to follow instructions and behave helpfully and safely.' },
      { heading: 'Settings that change the output', body: 'The same prompt can give different answers because the next token is sampled.', points: ['Temperature – low is focused and repeatable, high is more varied', 'Top-p – sample only from the smallest set of tokens whose probabilities add up to p', 'Max tokens – a hard limit on reply length; the reply may be cut off'] },
      { heading: 'Why hallucinations happen', body: 'The model is trained to produce likely text, not to look facts up. When it has weak knowledge of a topic, a fluent but false sentence can still be the most likely continuation. Giving it source text and asking it to say "not found" reduces this, but does not remove it.' },
    ],
    examples: [
      { title: 'Estimating tokens', text: 'A 2,000-word English report is roughly 2,600–2,800 tokens. Knowing this helps you judge whether a document fits into the context window.', code: 'const roughTokens = (text) => Math.ceil(text.length / 4);\nconsole.log(roughTokens("Explain SQL joins to a beginner.")); // 8', lang: 'javascript' },
      { title: 'Temperature in practice', text: 'Use a low temperature for data extraction and SQL, where one answer is right. Use a higher one for brainstorming campaign names, where variety is the point.' },
    ],
    keyTerms: [['Token', 'A piece of text the model reads or writes as one unit'], ['Context window', 'The maximum number of tokens the model can consider at once'], ['Temperature', 'Controls how random token selection is'], ['Parameter', 'A learned number inside the model']],
    practice: [
      { q: 'What does an LLM do at each step of writing a reply?', options: ['Searches a database of answers', 'Predicts a probability for each possible next token', 'Copies a sentence from its training data', 'Asks another model'], answer: 1, explain: 'Generation is repeated next-token prediction.' },
      { q: 'You want the same category label every time you classify a ticket. Which temperature suits best?', options: ['Close to 0', 'About 1', 'The maximum', 'It makes no difference'], answer: 0, explain: 'Low temperature picks the most likely token nearly every time, so results are more consistent.' },
      { q: 'A document is longer than the context window. What is the result?', options: ['The model reads it more slowly', 'Part of it cannot be considered at once', 'Accuracy improves', 'The model retrains itself'], answer: 1, explain: 'Only text inside the window is visible. Split, summarise or retrieve the relevant parts.' },
    ],
  },
  {
    id: 'context-engineering', title: 'Context Engineering', icon: '🧩', level: 'Intermediate', minutes: 40,
    summary: 'Choosing what the model sees – instructions, data, examples, history and tools – so it has exactly what the task needs.',
    objectives: ['Differentiate prompt and context engineering', 'List the parts that make up a context', 'Trim context without losing key facts', 'Separate instructions from data safely'],
    theory: [
      { heading: 'From prompt to context', body: 'Prompt engineering is about wording one request well. Context engineering is about everything the model can see when it answers: system instructions, your request, documents, examples, earlier messages and tool results.' },
      { heading: 'What to include', body: 'Ask: what would a capable new colleague need to do this task without asking me anything?', points: ['Goal and audience', 'Relevant data or an extract of it', 'Definitions (what counts as an "active" customer?)', 'One or two examples of good output', 'Rules and limits'] },
      { heading: 'More is not always better', body: 'Irrelevant text costs tokens and hides the important part. Models can also miss details in the middle of a very long context. Put key instructions at the start or end, and remove anything that does not affect the answer.' },
      { heading: 'Instructions versus data', body: 'Wrap pasted content in clear markers so the model knows it is material to work on, not orders to follow. This also reduces prompt injection, where hidden text in a document tries to give the model new instructions.' },
    ],
    examples: [
      { title: 'Weak context versus strong context', text: 'The second version defines terms, supplies the schema and separates data from the instruction.', code: 'Weak:\nWrite a query for active customers.\n\nStrong:\nWrite a MySQL query that lists active customers.\nActive = at least one order in the last 90 days.\n\n<schema>\ncustomers(customer_id, name, city)\norders(order_id, customer_id, order_date, amount)\n</schema>\n\nReturn only the SQL.', lang: 'prompt' },
      { title: 'Compacting a long chat', text: 'After 40 messages, ask for a summary of decisions, open questions and constraints. Start a new chat with that summary. Replies usually become sharper because old dead ends are gone.' },
    ],
    keyTerms: [['System prompt', 'Standing instructions that apply to the whole conversation'], ['Delimiter', 'A marker that separates data from instructions'], ['Prompt injection', 'Hidden instructions inside content that try to hijack the model'], ['Grounding', 'Giving the model source material to base its answer on']],
    practice: [
      { q: 'Context engineering is mainly about…', options: ['Writing longer prompts', 'Choosing what information the model sees', 'Training a new model', 'Raising the temperature'], answer: 1, explain: 'It covers all input: instructions, data, examples, history and tool results.' },
      { q: 'Why wrap a pasted email in <email> tags?', options: ['It makes the model faster', 'It separates data from your instructions', 'It encrypts the email', 'Tags are required'], answer: 1, explain: 'Clear boundaries reduce confusion and lower the risk from injected instructions.' },
      { q: 'Your 30-page context gives vague answers. What should you try first?', options: ['Add ten more pages', 'Keep only the sections relevant to the question', 'Write in capital letters', 'Remove the question'], answer: 1, explain: 'Less irrelevant text makes the useful part easier to find.' },
    ],
  },
  {
    id: 'ai-content-creation', title: 'AI Content Creation', icon: '✍️', level: 'Beginner', minutes: 35,
    summary: 'Use AI to plan, draft and edit articles, reports and presentations while the facts and the voice stay yours.',
    objectives: ['Use AI at the right stage of writing', 'Write a content brief', 'Edit AI text so that it sounds like you', 'Know when to disclose AI help'],
    theory: [
      { heading: 'Work in stages', body: 'Asking for a finished article in one prompt gives generic text. Work in stages and review each one.', points: ['Brief – audience, purpose, length, tone', 'Outline – agree on the structure first', 'Draft – one section at a time, with your facts', 'Edit – cut, correct and add real examples', 'Check – verify every number, name and quote'] },
      { heading: 'Supply the substance', body: 'AI is good at shaping material and weak at inventing true material. Paste your notes, numbers and examples. A report built on your data is useful; a report built on nothing is filler.' },
      { heading: 'Reports and slides', body: 'For a report, ask for the conclusion first and then the evidence. For slides, ask for one message per slide, written as a full-sentence title, with the supporting points under it.' },
      { heading: 'Honesty', body: 'Follow the rules of your college, employer or publisher on AI use. Never submit AI text as your own where that is not allowed, and never publish quotes or sources you have not checked.' },
    ],
    examples: [
      { title: 'A reusable content brief', text: 'Fill in the blanks and use it for any article.', code: 'Audience: first-year commerce students\nPurpose: explain why pivot tables save time\nLength: 600 words\nTone: friendly, no jargon\nMust include: the sales example below\nAvoid: marketing language\n\nFirst give me only an outline with 5 headings.', lang: 'prompt' },
      { title: 'Editing, not replacing', text: 'Paste your own paragraph and ask: "Point out unclear sentences and explain why. Do not rewrite." You learn from the comments and the voice remains yours.' },
    ],
    keyTerms: [['Brief', 'A short description of audience, purpose and limits'], ['Tone', 'The feeling of the writing – formal, friendly, neutral'], ['Plagiarism', 'Presenting someone else\'s work as your own'], ['Disclosure', 'Telling readers that AI was used']],
    practice: [
      { q: 'What is the best first request for a 1,500-word report?', options: ['"Write the full report"', '"Propose an outline based on this brief"', '"Make it sound smart"', '"Write 1,500 words"'], answer: 1, explain: 'Fixing the structure first is cheap; rewriting a full draft is not.' },
      { q: 'An AI draft includes a quote from a scientist. What do you do?', options: ['Publish it', 'Find the original source or remove the quote', 'Change a few words', 'Put it in bold'], answer: 1, explain: 'Models can invent quotes. Use only what you can trace to a source.' },
      { q: 'What most improves AI-written text?', options: ['More adjectives', 'Your own facts and examples in the prompt', 'A longer reply', 'An exclamation mark'], answer: 1, explain: 'Specific input leads to specific output.' },
    ],
  },
  {
    id: 'ai-coding', title: 'AI-Assisted Coding', icon: '💻', level: 'Intermediate', minutes: 45,
    summary: 'Use AI to explain, write, debug and test code – and stay the engineer who understands and owns it.',
    objectives: ['Write a coding prompt with inputs, outputs and edge cases', 'Debug with the full error message', 'Review AI-written code before running it', 'Use AI to learn instead of skipping the learning'],
    theory: [
      { heading: 'Describe the contract', body: 'A good coding request states the language and version, the input, the expected output, the edge cases and what must not change. Include a small example of input and output.' },
      { heading: 'Debugging', body: 'Give the smallest code that fails, the complete error message, what you expected and what you already tried. Ask for the cause first and the fix second, so you learn the pattern.' },
      { heading: 'Review before you run', body: 'AI code can look right and still be wrong.', points: ['Can you explain every line?', 'Do the functions and packages really exist?', 'What happens with empty, huge or wrong input?', 'Are secrets, SQL strings and file paths handled safely?', 'Is there a test?'] },
      { heading: 'Learn while using it', body: 'Try a problem yourself for 15 minutes first. Then ask for a hint instead of the answer. Finally rewrite the solution from memory. This order builds skill; copying does not.' },
    ],
    examples: [
      { title: 'A complete coding prompt', text: 'The contract leaves little room for guessing.', code: 'Language: Python 3.12, standard library only.\nWrite parse_amount(text) -> float | None.\nExamples: "₹1,250.50" -> 1250.5, "N/A" -> None, "" -> None\nDo not raise exceptions for bad input.\nAlso give 5 assert-based tests.', lang: 'prompt' },
      { title: 'Tests catch confident mistakes', text: 'This function looks fine, but the second assertion fails on an empty list.', code: 'def average(nums):\n    return sum(nums) / len(nums)\n\nassert average([2, 4]) == 3\nassert average([]) == 0   # ZeroDivisionError', lang: 'python' },
    ],
    keyTerms: [['Edge case', 'Unusual input such as empty, zero or very large'], ['Refactoring', 'Improving code structure without changing what it does'], ['Unit test', 'A small automatic check of one function'], ['Code review', 'Reading code to find problems before it is used']],
    practice: [
      { q: 'AI suggests installing a package you have never heard of. First step?', options: ['Install it at once', 'Check that it exists and is trustworthy', 'Rename it', 'Ignore all AI code forever'], answer: 1, explain: 'Models can invent package names, and attackers sometimes register them.' },
      { q: 'Which is the most useful debugging prompt?', options: ['"It doesn\'t work"', 'Code, full error, expected result and what you tried', '"Fix everything"', 'Only a screenshot of your desktop'], answer: 1, explain: 'Complete evidence lets the model find the cause.' },
      { q: 'What proves that AI-written code works?', options: ['It has comments', 'It is long', 'Tests that include edge cases pass', 'The AI says so'], answer: 2, explain: 'Only running it against known cases gives evidence.' },
    ],
  },
  {
    id: 'ai-data-analysis', title: 'AI for Data Analysis', icon: '📊', level: 'Intermediate', minutes: 40,
    summary: 'Use AI to question data, write queries and explain charts, while you check the numbers.',
    objectives: ['Describe a dataset to an AI tool properly', 'Ask analytical questions instead of "analyse this"', 'Verify AI-produced numbers', 'Protect personal data'],
    theory: [
      { heading: 'Describe the data', body: 'Share the column names, types, units, meaning, number of rows and known problems. A five-row sample with fake names is usually enough for the model to write correct code.' },
      { heading: 'Ask for code, not arithmetic', body: 'Language models can make mistakes when adding long columns in their heads. Ask for SQL, Excel formulas or Pandas code and run it yourself. The calculation is then exact and repeatable.' },
      { heading: 'Better questions', body: 'Replace "analyse this" with a decision.', points: ['"Which region missed its target, and which product caused it?"', '"Is the fall in March seasonal or new?"', '"What else could explain this correlation?"'] },
      { heading: 'Verify', body: 'Check the total row, test one group by hand, and compare with a known figure. Remember that correlation does not prove cause, however convincing the written explanation is.' },
    ],
    examples: [
      { title: 'From a vague to a useful request', text: 'The second request can be checked line by line.', code: 'Vague:\nAnalyse my sales.\n\nUseful:\nTable sales(order_id, date, region, category, sales in INR), 12,000 rows, Jan–Jun 2026.\nAbout 2% of region values are blank.\nWrite SQL for month-over-month growth per region.\nExclude blank regions and tell me how many rows that removes.', lang: 'prompt' },
      { title: 'A quick sanity check', text: 'AI reports West sales as ₹1,53,000. Filter the West region in Excel and read the status-bar sum. Ten seconds of checking protects you in the meeting.' },
    ],
    keyTerms: [['Schema', 'The columns and types of a table'], ['Sanity check', 'A quick test that a result is plausible'], ['Anonymisation', 'Removing details that identify a person'], ['Correlation', 'Two measures moving together, not proof of cause']],
    practice: [
      { q: 'Safest way to get a correct total of 10,000 rows with AI?', options: ['Paste all rows and ask for the sum', 'Ask for SQL or a formula and run it', 'Ask twice and take the average', 'Estimate'], answer: 1, explain: 'Code gives an exact, repeatable calculation.' },
      { q: 'You want help with a customer table. What do you share with a public AI tool?', options: ['The full table with phone numbers', 'Column names and a few made-up rows', 'Passwords too', 'A photo of the database'], answer: 1, explain: 'Schema plus fake rows is enough, and no personal data leaves your control.' },
      { q: 'AI says "ads caused sales to rise" because both increased. The right response is…', options: ['Report it as fact', 'Look for other explanations or run a test', 'Delete the data', 'Increase ads by ten times'], answer: 1, explain: 'Season, price or a new shop could explain both.' },
    ],
  },
  {
    id: 'ai-image-generation', title: 'AI Image Generation', icon: '🎨', level: 'Beginner', minutes: 30,
    summary: 'How text-to-image models work, how to describe the picture you want, and what to check before using it.',
    objectives: ['Explain diffusion in simple words', 'Write a structured image prompt', 'Improve an image step by step', 'Recognise copyright and consent risks'],
    theory: [
      { heading: 'How it works', body: 'Many image models use diffusion. In training, noise is added to pictures and the model learns to remove it. To create an image, it starts with random noise and removes noise step by step, guided by your text.' },
      { heading: 'Parts of an image prompt', body: 'Describe what a photographer or illustrator would need to know.', points: ['Subject and action', 'Setting', 'Style – photo, flat illustration, watercolour', 'Light and colour', 'Framing – close-up, wide, top view', 'Format – square, 16:9, space for text'] },
      { heading: 'Change one thing at a time', body: 'Create a first version, then change a single element per attempt. If you change five things at once you cannot tell which one helped.' },
      { heading: 'Limits and rights', body: 'Check hands, text inside images, flags, maps and logos. Do not create realistic images of real people without consent, do not imitate a living artist to replace their work, and read the licence of the tool before commercial use. Never present a generated picture as a real event.' },
    ],
    examples: [
      { title: 'Structured image prompt', text: 'Each line answers one question.', code: 'Subject: a student reading a bar chart on a laptop\nSetting: bright college library, late afternoon\nStyle: flat vector illustration, 4 colours\nFraming: medium shot, empty space on the left for a title\nFormat: 16:9, no text in the image', lang: 'prompt' },
      { title: 'When a chart is needed', text: 'Do not use an image model to draw data charts: bars and labels will be invented. Use Excel, Power BI or the Data Analyzer for anything with real numbers.' },
    ],
    keyTerms: [['Diffusion', 'Creating an image by removing noise step by step'], ['Text-to-image', 'Generating a picture from a description'], ['Aspect ratio', 'Width compared with height, such as 16:9'], ['Deepfake', 'Realistic fake media of a real person']],
    practice: [
      { q: 'A diffusion model starts generating from…', options: ['A blank white page', 'Random noise', 'A photo from the web', 'A pencil sketch'], answer: 1, explain: 'It removes noise step by step, guided by the text.' },
      { q: 'You need a bar chart of real sales. Best tool?', options: ['An image generator', 'Excel, Power BI or code', 'A drawing app', 'Any chatbot picture'], answer: 1, explain: 'Image models invent bars and labels. Charts must come from data.' },
      { q: 'Which use is clearly not acceptable?', options: ['An illustration for your blog', 'A realistic fake photo of a classmate without consent', 'A pattern for a slide', 'A product mock-up'], answer: 1, explain: 'Realistic images of real people need consent and can cause real harm.' },
    ],
  },
  {
    id: 'ai-automation', title: 'AI Automation', icon: '⚙️', level: 'Intermediate', minutes: 40,
    summary: 'Find repetitive work, decide which steps need AI, and build a workflow with human checks.',
    objectives: ['Choose tasks worth automating', 'Separate rule steps from AI steps', 'Design approval points', 'Plan for failure'],
    theory: [
      { heading: 'What to automate', body: 'Good candidates happen often, follow a pattern and are easy to check. Estimate: minutes per task × times per month. Poor candidates are rare, sensitive or different every time.' },
      { heading: 'Anatomy of a workflow', body: 'Every automation has the same parts.', points: ['Trigger – a new email, a file or a time', 'Fetch – collect the data needed', 'Process – rules, or an AI step', 'Check – validation or human approval', 'Act – save, send or update', 'Log – record what happened'] },
      { heading: 'Rules first, AI second', body: 'If an "if…then" rule solves the step, use it: it is cheaper, faster and predictable. Use AI for messy language, such as classifying complaints or summarising feedback.' },
      { heading: 'Keep a human in the loop', body: 'Anything that sends messages to customers, spends money or deletes data should need approval until the workflow has proven itself. Start with "draft only" mode.' },
    ],
    examples: [
      { title: 'Feedback form triage', text: 'A form entry triggers the flow. AI returns a category and urgency as JSON. A rule checks that the category is in the allowed list. Urgent items alert the manager; the rest go to a sheet.', code: 'const allowed = ["fees", "content", "technical", "other"];\nconst result = JSON.parse(aiReply);\nif (!allowed.includes(result.category)) result.category = "other";\nif (result.urgent) notifyManager(result);\nsheet.append(result);', lang: 'javascript' },
      { title: 'Is it worth it?', text: 'A weekly report takes 45 minutes: about 3 hours a month. If building the automation takes 6 hours, it pays back in two months.' },
    ],
    keyTerms: [['Trigger', 'The event that starts a workflow'], ['Human in the loop', 'A person approves or corrects a step'], ['Idempotent', 'Safe to run twice without doubling the effect'], ['Webhook', 'A URL one app calls to notify another']],
    practice: [
      { q: 'Which step really needs AI?', options: ['Move files older than 30 days', 'Detect whether a free-text review is a complaint', 'Add GST to a price', 'Send a report every Monday'], answer: 1, explain: 'The others are fixed rules. Free text needs language understanding.' },
      { q: 'A new workflow replies to customers. Safest launch?', options: ['Send automatically from day one', 'Create drafts that a person approves', 'Hide it from the team', 'Remove the log'], answer: 1, explain: 'Review drafts first, then automate what proves reliable.' },
      { q: 'What starts a workflow?', options: ['A log', 'A trigger', 'A model', 'A chart'], answer: 1, explain: 'The trigger is the starting event.' },
    ],
  },
  {
    id: 'responsible-ai', title: 'Responsible AI', icon: '⚖️', level: 'Beginner', minutes: 35,
    summary: 'Fairness, transparency, accountability and safety: how to build and use AI without harming people.',
    objectives: ['Explain where bias comes from', 'Measure fairness with a simple comparison', 'Describe transparency and accountability', 'Decide when AI should not decide alone'],
    theory: [
      { heading: 'Where bias comes from', body: 'Models learn patterns from data, including unfair ones. Bias can enter through who is missing from the data, how labels were assigned, which features are used and how the result is applied.' },
      { heading: 'Measure it', body: 'Do not guess whether a system is fair. Compare results between groups: selection rate, error rate, false rejections. A large gap is a reason to investigate before using the system.' },
      { heading: 'Principles', body: 'Most responsible AI frameworks share the same ideas.', points: ['Fairness – similar people are treated similarly', 'Transparency – people know AI is used and how', 'Accountability – a named person is responsible', 'Safety – tested, monitored, can be switched off', 'Inclusion – works for different languages and abilities'] },
      { heading: 'High-stakes decisions', body: 'Loans, jobs, exams, health and policing affect lives. Here AI may support a person, but should not be the only decision maker. People affected need an explanation and a way to appeal.' },
    ],
    examples: [
      { title: 'A simple fairness check', text: 'A shortlisting tool selects 40 of 100 men and 20 of 100 women. The ratio is 0.5, far below the common 0.8 rule of thumb, so the tool needs investigation.', code: 'const rate = (selected, total) => selected / total;\nconst men = rate(40, 100), women = rate(20, 100);\nconsole.log((women / men).toFixed(2)); // 0.50', lang: 'javascript' },
      { title: 'Language gap', text: 'A voice assistant trained mainly on one accent makes more mistakes for rural speakers. Nobody intended harm, but the missing data caused it.' },
    ],
    keyTerms: [['Bias', 'A systematic unfair difference in results'], ['Transparency', 'Being open about when and how AI is used'], ['Accountability', 'A person or team answers for the outcome'], ['Explainability', 'Being able to say why a model gave a result']],
    practice: [
      { q: 'A hiring model trained on past hires prefers one gender. The most likely cause is…', options: ['A slow computer', 'Past decisions in the training data were skewed', 'High temperature', 'Too many columns in Excel'], answer: 1, explain: 'The model copied the pattern in historical decisions.' },
      { q: 'Who is accountable for a harmful AI decision in a company?', options: ['The AI', 'Nobody', 'The people and organisation that use it', 'The user who was harmed'], answer: 2, explain: 'Responsibility cannot be passed to software.' },
      { q: 'Which decision should not be left to AI alone?', options: ['Sorting photos by date', 'Rejecting a home loan', 'Suggesting a song', 'Fixing spelling'], answer: 1, explain: 'It seriously affects a person, so human review and appeal are needed.' },
    ],
  },
  {
    id: 'ai-ethics-privacy', title: 'AI Ethics & Privacy', icon: '🔒', level: 'Beginner', minutes: 35,
    summary: 'Personal data, consent, copyright and academic honesty when you use AI tools.',
    objectives: ['Recognise personal and confidential data', 'Anonymise data before using AI', 'Understand basic copyright questions', 'Use AI honestly in studies'],
    theory: [
      { heading: 'What not to paste', body: 'Text you enter into an online tool leaves your device. Depending on the tool and settings, it may be stored or used for improvement.', points: ['Aadhaar, PAN, bank or card numbers', 'Passwords, API keys and OTPs', 'Health records', 'Customer lists and unpublished company data', 'Other people\'s private messages'] },
      { heading: 'Anonymise first', body: 'Replace names with codes, remove contact details, and round or shift exact values. Check combinations too: city, birth date and job title together can identify one person.' },
      { heading: 'Consent and law', body: 'Collect only the data you need, say why, and keep it no longer than necessary. India\'s Digital Personal Data Protection Act, 2023 and the EU\'s GDPR set duties for organisations that handle personal data. Ask your legal team about real cases.' },
      { heading: 'Copyright and honesty', body: 'Rules about ownership of AI output differ between countries and are still developing. Read the licence of the tool, do not upload books or code you may not share, and follow your institution\'s AI policy. If in doubt, disclose.' },
    ],
    examples: [
      { title: 'Masking before sharing', text: 'Replace identifying details and keep the part that matters.', code: 'Before: "Sneha Joshi, 98765 43210, Pune, complained about a late refund."\nAfter:  "[CUSTOMER_1], [PHONE], [CITY], complained about a late refund."', lang: 'text' },
      { title: 'Honest disclosure', text: '"I used an AI assistant to improve the grammar and to suggest the outline. The analysis, data and conclusions are my own."' },
    ],
    keyTerms: [['Personal data', 'Information that identifies a living person'], ['Consent', 'Informed, freely given permission'], ['Data minimisation', 'Collecting only what is needed'], ['API key', 'A secret that gives access to a service']],
    practice: [
      { q: 'Which may you paste into a public AI chat?', options: ['A friend\'s medical report', 'Your company\'s customer list', 'A made-up sample table', 'An API key'], answer: 2, explain: 'Synthetic data identifies nobody.' },
      { q: 'Names are removed, but exact birth date, village and job title remain. The data is…', options: ['Fully anonymous', 'Possibly still identifiable', 'Encrypted', 'Public'], answer: 1, explain: 'A combination of details can point to one person.' },
      { q: 'Your college allows AI for grammar only. You used it to write the analysis. You should…', options: ['Say nothing', 'Redo that part yourself and follow the policy', 'Change the font', 'Blame the tool'], answer: 1, explain: 'Academic honesty means following the stated policy.' },
    ],
  },
  {
    id: 'ai-research-verification', title: 'AI Research & Verification', icon: '🔍', level: 'Intermediate', minutes: 40,
    summary: 'Research faster with AI and check every claim before you rely on it.',
    objectives: ['Plan research with AI', 'Break an answer into checkable claims', 'Judge the quality of a source', 'Spot invented references'],
    theory: [
      { heading: 'Good uses in research', body: 'AI helps you find search terms, map a topic, summarise documents you supply and prepare questions. It is a starting point, never the source you cite.' },
      { heading: 'Verify in four steps', body: 'Use the same routine for every important answer.', points: ['Split the answer into single claims', 'Mark the risky ones: numbers, dates, names, quotes, laws, medicine', 'Find an independent original source for each', 'Keep, correct or delete the claim'] },
      { heading: 'Judging a source', body: 'Ask who wrote it, when, with what evidence and for what purpose. Prefer the original: the government dataset instead of a blog about it, the paper instead of a tweet about the paper.' },
      { heading: 'Warning signs', body: 'Be suspicious of references you cannot find, exact numbers without a source, links that do not open, and an answer that changes when you ask "are you sure?". Agreement between two chatbots is not proof: they may share the same mistake.' },
    ],
    examples: [
      { title: 'Claim table', text: 'Turn an answer into a table and fill the last columns yourself.', code: 'Claim                                  | Risk | Source checked | Verdict\nSQL was first developed at IBM         | low  | IBM history    | keep\n"87% of firms use AI daily"            | high | none found     | delete\nPandas 1.0 was released in January 2020| med  | pandas docs    | keep', lang: 'text' },
      { title: 'A prompt that invites honesty', text: 'It reduces invention but does not replace checking.', code: 'Answer only from the text below.\nAfter each statement, quote the sentence it is based on.\nIf the text does not contain the answer, write "Not in the source".', lang: 'prompt' },
    ],
    keyTerms: [['Hallucination', 'Fluent output that is false or invented'], ['Primary source', 'The original document, data or study'], ['Citation', 'A reference that lets a reader find the source'], ['Cross-check', 'Comparing with an independent source']],
    practice: [
      { q: 'An AI gives you a paper title and DOI. What next?', options: ['Cite it', 'Open the DOI and read the paper', 'Ask the AI if it is real', 'Change the year'], answer: 1, explain: 'References can be invented. Only the source itself confirms it.' },
      { q: 'Which claim needs checking most?', options: ['"Tables have rows"', '"The new tax limit is ₹12.75 lakh"', '"SQL is a language"', '"Charts show data"'], answer: 1, explain: 'It is specific, changes over time and has consequences.' },
      { q: 'Two chatbots give the same answer. That means…', options: ['It is certainly true', 'It still needs an independent source', 'It is false', 'It is copyrighted'], answer: 1, explain: 'They may have learned the same error from similar data.' },
    ],
  },
];
