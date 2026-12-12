import { PageHead, StatCard } from '../../components/common/ui.jsx';
import { Award, Flame, Star, Zap } from 'lucide-react';
import { useStudent } from '../../context/StudentStore.jsx';
import { badgeState, xpOf } from '../../modules/gamification/progress.js';

export default function Achievements() {
  const st = useStudent();
  const x = xpOf(st); const list = badgeState(st); const earned = list.filter((b) => b.earned).length;
  return (
    <>
      <PageHead title="Achievements" subtitle="Points and badges come from what you complete" />
      <div className="grid g-4"><StatCard label="Level" value={x.level} icon={Star} progress={x.pct} hint={`${x.to - x.xp} XP to level ${x.level + 1}`} /><StatCard label="Experience" value={`${x.xp.toLocaleString('en-IN')} XP`} icon={Zap} /><StatCard label="Badges" value={`${earned}/${list.length}`} icon={Award} /><StatCard label="Streak" value={`${st.streak} days`} icon={Flame} /></div>
      <div className="st-section-title"><h3>Badges</h3></div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">{[...list].sort((a, b) => b.earned - a.earned).map((b) => (
        <div key={b.id} className="card text-center" style={{ opacity: b.earned ? 1 : 0.75 }}><div className="text-4xl" style={{ filter: b.earned ? undefined : 'grayscale(1)' }} aria-hidden>{b.icon}</div><b className="mt-2 block">{b.name}</b><p className="muted small mt-1">{b.text}</p>{b.earned ? <span className="badge green mt-3">Earned</span> : <><div className="progress mt-3"><span style={{ width: `${(b.have / b.goal) * 100}%` }} /></div><span className="muted small">{b.have}/{b.goal}</span></>}</div>))}</div>
      <div className="st-section-title"><h3>How you earn XP</h3></div>
      <div className="card table-wrap"><table className="table"><thead><tr><th>Activity</th><th style={{ textAlign: 'right' }}>XP each</th><th style={{ textAlign: 'right' }}>Count</th><th style={{ textAlign: 'right' }}>Total</th></tr></thead><tbody>{x.parts.map((p) => <tr key={p.label}><td>{p.label}</td><td style={{ textAlign: 'right' }}>{p.each}</td><td style={{ textAlign: 'right' }}>{p.count}</td><td style={{ textAlign: 'right' }}><b>{p.xp}</b></td></tr>)}</tbody></table></div>
    </>
  );
}
