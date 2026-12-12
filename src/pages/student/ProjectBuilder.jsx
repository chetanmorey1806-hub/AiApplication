import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Hammer, Save, Trash2 } from 'lucide-react';
import { PageHead, Toast } from '../../components/common/ui.jsx';
import { EmptyState } from '../../components/common/Feedback.jsx';
import { SourceNote, useConfirm } from '../../components/common/Learning.jsx';
import usePersisted from '../../hooks/usePersisted.js';
import { useStudent } from '../../context/StudentStore.jsx';
import { allDatasets, datasetById, downloadText } from '../../modules/data-analytics/datasets.js';

const kinds = {
  dashboard: { name: 'Dashboard', skills: 'Excel, Power BI or the Dashboard tab', steps: ['Write three questions the dashboard must answer', 'Clean the data and note every change', 'Create number cards for the main figures', 'Add one trend and one comparison chart', 'Add filters and test extreme selections', 'Ask one person to use it without help'], out: ['A dashboard on one page', 'A cleaning log', 'Three insights with numbers'] },
  analysis: { name: 'Data analysis report', skills: 'SQL, pandas or the Data Analytics Lab', steps: ['Define the decision the report should support', 'Profile the data: types, blanks, outliers', 'Calculate totals, averages and groups', 'Look for relationships and check other explanations', 'Verify the main number in a second way', 'Write the report with the conclusion first'], out: ['A two-page report', 'All calculations in one file', 'A list of assumptions'] },
  prediction: { name: 'Prediction model', skills: 'Python with scikit-learn', steps: ['Choose the target column and the metric', 'Check that no feature reveals the answer', 'Split the data into training and test sets', 'Build a simple baseline', 'Train one better model and compare', 'Explain errors, limits and fairness'], out: ['A notebook that runs from start to end', 'A comparison of baseline and model', 'A paragraph about limits'] },
  chatbot: { name: 'Chatbot with your data (RAG)', skills: 'Prompting, Python or JavaScript, an LLM API', steps: ['Define what the bot may answer', 'Prepare the documents and split them into chunks', 'Find the most relevant chunks for a question', 'Write a prompt that forbids guessing', 'Keep the API key on a server', 'Test with 20 questions, 5 without an answer'], out: ['A working chat demo', 'A test table', 'An honest reply when the answer is missing'] },
  automation: { name: 'AI automation', skills: 'An automation tool or a script', steps: ['Measure how long the manual task takes', 'Draw the steps from trigger to log', 'Mark which steps need AI and which need rules', 'Build the version that only creates drafts', 'Add approval and error handling', 'Run it for a week and measure the time saved'], out: ['A workflow diagram', 'A run log', 'Time before and after'] },
};
const blank = { title: '', kind: 'dashboard', dataset: 'companySales', audience: '', problem: '', weeks: 2, level: 'Beginner' };

export default function ProjectBuilder() {
  const st = useStudent();
  const [list, setList] = usePersisted('my_projects_v1', []);
  const [f, setF] = useState(blank);
  const [plan, setPlan] = useState(null);
  const [toast, setToast] = useState('');
  const [dialog, ask] = useConfirm();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const create = (e) => {
    e.preventDefault();
    const k = kinds[f.kind]; const n = Number(f.weeks); const ds = datasetById(f.dataset);
    setPlan({ ...f, title: f.title.trim(), id: null, done: [], tasks: k.steps.map((s, i) => ({ text: s, week: Math.min(n, Math.floor((i * n) / k.steps.length) + 1) })), outputs: k.out, skills: k.skills, columns: ds.csv.split('\n')[0].split(',') });
  };
  const save = () => { const row = { ...plan, id: Date.now() }; setList((l) => [row, ...l]); setPlan(row); st.track('projectPlan', 10); setToast('Project plan saved'); };
  const toggle = (i) => { const next = { ...plan, done: plan.done.includes(i) ? plan.done.filter((x) => x !== i) : [...plan.done, i] }; setPlan(next); if (next.id) setList((l) => l.map((x) => (x.id === next.id ? next : x))); };
  const text = (p) => [`# ${p.title}`, '', `Type: ${kinds[p.kind].name} | Level: ${p.level} | Duration: ${p.weeks} week(s)`, `Audience: ${p.audience}`, `Problem: ${p.problem}`, `Dataset: ${datasetById(p.dataset).file}`, '', '## Tasks', ...p.tasks.map((t, i) => `- [${p.done.includes(i) ? 'x' : ' '}] Week ${t.week}: ${t.text}`), '', '## Expected output', ...p.outputs.map((o) => `- ${o}`)].join('\n');

  return (
    <>
      <PageHead title="AI Project Builder" subtitle="Turn an idea into a plan with weekly tasks and clear results"><Link className="btn" to="/student/projects">Project library</Link></PageHead>
      <SourceNote kind="simulated">Plans are created from project templates and your answers. No live AI model is connected.</SourceNote>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <form className="card list" onSubmit={create}>
          <label className="field">Project name<input className="input" required pattern=".*\S.*" maxLength={80} value={f.title} onChange={set('title')} placeholder="Sales dashboard for a local shop" /></label>
          <label className="field">What problem does it solve?<textarea className="input" required minLength={15} rows={3} maxLength={500} value={f.problem} onChange={set('problem')} placeholder="The owner does not know which products to reorder." /></label>
          <label className="field">Who will use it?<input className="input" required maxLength={80} value={f.audience} onChange={set('audience')} placeholder="Shop owner without data knowledge" /></label>
          <div className="form-grid">
            <label className="field">Type<select className="input" value={f.kind} onChange={set('kind')}>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></label>
            <label className="field">Dataset<select className="input" value={f.dataset} onChange={set('dataset')}>{allDatasets.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
            <label className="field">Level<select className="input" value={f.level} onChange={set('level')}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label>
            <label className="field">Weeks<input className="input" type="number" min="1" max="6" required value={f.weeks} onChange={set('weeks')} /></label>
          </div>
          <button className="btn primary"><Hammer size={16} /> Create plan</button>
        </form>
        <div className="list">
          {!plan ? <div className="card"><EmptyState icon={Hammer} title="Your plan appears here" text="Answer the questions and press Create plan." /></div> : (
            <div className="card">
              <div className="row between wrap"><h3>{plan.title}</h3><div className="row">{!plan.id && <button className="btn sm primary" onClick={save}><Save size={14} /> Save</button>}<button className="btn sm" onClick={() => downloadText(`${plan.title.replace(/\W+/g, '_')}.md`, text(plan), 'text/markdown')}><Download size={14} /> Markdown</button></div></div>
              <p className="muted small mt-2">{plan.problem} For: {plan.audience}.</p>
              <p className="small mt-3"><b>Tools:</b> {plan.skills}</p><p className="small mt-1 break-words"><b>Columns:</b> {plan.columns.join(', ')}</p>
              <Link className="btn sm mt-3" to={`/student/data-analyzer?dataset=${plan.dataset}`}>Open the dataset</Link>
              {Array.from({ length: Number(plan.weeks) }, (_, w) => w + 1).filter((w) => plan.tasks.some((t) => t.week === w)).map((w) => <div key={w} className="mt-4"><b className="small">Week {w}</b>{plan.tasks.map((t, i) => t.week === w && <label key={t.text} className="row small mt-2" style={{ alignItems: 'flex-start' }}><input type="checkbox" className="mt-0.5" checked={plan.done.includes(i)} onChange={() => toggle(i)} /> {t.text}</label>)}</div>)}
              <b className="small mt-4 block">Expected output</b><ul className="small m-0 mt-1 pl-4">{plan.outputs.map((o) => <li key={o}>{o}</li>)}</ul>
            </div>
          )}
          {list.length > 0 && <div className="card"><h3 className="mb-3" style={{ fontSize: 16 }}>My plans</h3><div className="list">{list.map((p) => <div key={p.id} className="list-item between"><button className="min-w-0 flex-1 cursor-pointer border-0 bg-transparent p-0 text-left" onClick={() => setPlan(p)}><b className="small block truncate">{p.title}</b><span className="muted small">{p.done.length}/{p.tasks.length} tasks done</span></button><button className="link-btn" aria-label={`Delete ${p.title}`} onClick={() => ask({ title: 'Delete this plan?', text: p.title, onConfirm: () => { setList((l) => l.filter((x) => x.id !== p.id)); if (plan?.id === p.id) setPlan(null); } })}><Trash2 size={15} /></button></div>)}</div></div>}
        </div>
      </div>
      {dialog}<Toast message={toast} onDone={() => setToast('')} />
    </>
  );
}
