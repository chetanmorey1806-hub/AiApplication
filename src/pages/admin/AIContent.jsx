import { PageHead } from '../../components/common/ui.jsx';
import { TabBar } from '../../components/common/Learning.jsx';
import useTabParam from '../../hooks/useTabParam.js';
import ContentManager from '../../modules/content/ContentManager.jsx';
import { useShared } from '../../services/sharedContent.js';

const tabs = [['modules', 'AI modules'], ['quizzes', 'Quizzes'], ['roadmaps', 'Roadmaps'], ['challenges', 'Weekly challenges']];
export default function AIContent() {
  const s = useShared();
  const [tab, setTab] = useTabParam(tabs.map(([id]) => id));
  const waiting = (id) => s[id].filter((x) => x.status === 'Pending').length;
  const total = tabs.reduce((a, [id]) => a + waiting(id), 0);
  return (
    <><PageHead title="AI Content & Approval" subtitle={total ? `${total} item${total > 1 ? 's' : ''} waiting for your decision` : 'Nothing is waiting for approval'} />
      <TabBar tabs={tabs.map(([id, l]) => [id, waiting(id) ? `${l} (${waiting(id)} waiting)` : l])} value={tab} onChange={setTab} />
      <ContentManager key={tab} coll={tab} embedded /></>
  );
}
