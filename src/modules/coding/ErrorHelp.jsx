import { explainError } from './errors.js';

/** Friendly explanation of an error message. Shows nothing when the error is not recognised. */
export default function ErrorHelp({ error }) {
  const e = explainError(error);
  if (!e) return null;
  return <div className="list-item small mt-3" style={{ display: 'block' }}><b>What this means</b><p className="mt-1">{e.what}</p><b className="mt-2 block">How to fix it</b><p className="mt-1">{e.fix}</p></div>;
}
