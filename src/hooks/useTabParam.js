import { useSearchParams } from 'react-router-dom';

/** Active tab kept in the URL (?tab=…) so tabs can be linked to and survive a refresh. */
export default function useTabParam(ids, fallback = ids[0]) {
  const [params, setParams] = useSearchParams();
  const cur = params.get('tab');
  const set = (id) => setParams((p) => { const n = new URLSearchParams(p); n.set('tab', id); return n; }, { replace: true });
  return [ids.includes(cur) ? cur : fallback, set];
}
