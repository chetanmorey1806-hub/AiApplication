// Parses files and calculates quality and correlation off the main thread, so large files don't freeze the page.
import { parseFile, profile } from './analyzer.js';
import { correlationMatrix, qualityReport } from './quality.js';

const jobs = {
  parse: ({ file, sheet }) => parseFile(file, sheet),
  analyse: ({ columns, rows }) => ({ quality: qualityReport(columns, rows), correlation: correlationMatrix(columns, rows, profile(columns, rows)) }),
};
self.onmessage = async ({ data: { id, job, payload } }) => {
  try { postMessage({ id, result: await jobs[job](payload) }); } catch (e) { postMessage({ id, error: e.message || 'The file could not be processed.' }); }
};
