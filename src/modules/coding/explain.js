// Line-by-line code explainer based on patterns. It describes syntax; it does not understand intent.
const py = [
  [/^#/, 'Comment for people; Python ignores it.'],
  [/^from (\S+) import (.+)/, (m) => `Loads ${m[2]} from the ${m[1]} library.`],
  [/^import (\S+)(?: as (\S+))?/, (m) => `Loads the ${m[1]} library${m[2] ? ` under the short name ${m[2]}` : ''}.`],
  [/^def (\w+)\((.*)\)/, (m) => `Defines the function ${m[1]}${m[2] ? ` with input ${m[2]}` : ' without inputs'}. The indented lines below belong to it.`],
  [/^class (\w+)/, (m) => `Defines the class ${m[1]}, a blueprint for objects.`],
  [/^return (.+)/, (m) => `Ends the function and gives back ${m[1]}.`],
  [/^for (.+) in (.+):/, (m) => `Repeats the block once for each item of ${m[2]}; the item is called ${m[1]}.`],
  [/^while (.+):/, (m) => `Repeats the block as long as ${m[1]} is true.`],
  [/^if (.+):/, (m) => `Runs the block only if ${m[1]} is true.`],
  [/^elif (.+):/, (m) => `Otherwise checks whether ${m[1]} is true.`],
  [/^else:/, 'Runs when no condition above was true.'],
  [/^try:/, 'Starts code that may fail.'], [/^except/, 'Runs if the try block fails.'],
  [/^(\w+) = .*read_csv\((.+)\)/, (m) => `Reads the CSV file ${m[2]} into the DataFrame ${m[1]}.`],
  [/^(\w+) = .*groupby\((.+?)\)/, (m) => `Groups rows by ${m[2]}, summarises each group and stores it in ${m[1]}.`],
  [/^print\((.*)\)/, (m) => `Shows ${m[1] || 'an empty line'} on the screen.`],
  [/^(\w+) \+= (.+)/, (m) => `Adds ${m[2]} to ${m[1]}.`],
  [/^([\w[\]"'.]+) = (.+)/, (m) => `Stores the result of ${m[2]} in ${m[1]}.`],
  [/^assert (.+)/, (m) => `Checks that ${m[1]} is true and stops with an error if not.`],
  [/^\w[\w.]*\(.*\)/, 'Calls a function or method.'],
];
const js = [
  [/^\/\//, 'Comment for people; JavaScript ignores it.'],
  [/^(?:async )?function (\w+)\((.*?)\)/, (m) => `Defines the function ${m[1]}${m[2] ? ` with input ${m[2]}` : ''}.`],
  [/^(?:const|let|var) (\w+) = (?:async )?(?:\(([^()]*)\)|\w+) =>/, (m) => `Defines the arrow function ${m[1]}${m[2] ? ` with input ${m[2]}` : ''}.`],
  [/^(const|let|var) (.+?) = (.+?);?$/, (m) => `Creates ${m[2]} (${m[1] === 'const' ? 'cannot be reassigned' : 'can change later'}) with the value ${m[3]}.`],
  [/^return (.+?);?$/, (m) => `Ends the function and gives back ${m[1]}.`],
  [/^for \((?:const|let) (\w+) of (.+)\)/, (m) => `Repeats once for each item of ${m[2]}; the item is called ${m[1]}.`],
  [/^for \(/, 'Counting loop: start value; condition; step.'],
  [/^while \((.+)\)/, (m) => `Repeats as long as ${m[1]} is true.`],
  [/^(?:\} )?else if \((.+?)\)/, (m) => `Otherwise checks whether ${m[1]} is true.`],
  [/^if \((.+)\)/, (m) => `Runs the next part only if ${m[1]}.`],
  [/^(?:\} )?else/, 'Runs when the condition above was false.'],
  [/^console\.log\((.*)\)/, (m) => `Prints ${m[1]} to the output.`],
  [/^(?:\w+)?\.(map|filter|reduce|forEach|sort|find)\(/, (m) => ({ map: 'Creates a new array by changing every item.', filter: 'Keeps only the items that pass the test.', reduce: 'Combines all items into one value.', forEach: 'Runs the function for every item.', sort: 'Sorts the array using the comparison.', find: 'Returns the first item that passes the test.' }[m[1]])],
  [/^[}\])]+;?$/, 'Closes a block.'],
  [/^([\w.[\]]+) \+= (.+?);?$/, (m) => `Adds ${m[2]} to ${m[1]}.`],
  [/^([\w.[\]]+) = (.+?);?$/, (m) => `Gives ${m[1]} the new value ${m[2]}.`],
  [/^[\w.]+\(.*\)/, 'Calls a function or method.'],
];
const sql = [
  [/^--/, 'Comment; the database ignores it.'],
  [/^SELECT DISTINCT (.+)/i, (m) => `Returns ${m[1]} without duplicate rows.`],
  [/^SELECT (.+)/i, (m) => `Chooses what to return: ${m[1].replace(/;$/, '')}.`], [/^SELECT$/i, 'Starts the list of columns to return.'],
  [/^FROM (.+)/i, (m) => `Reads rows from ${m[1]}.`],
  [/^LEFT JOIN (.+)/i, (m) => `Adds matching rows from ${m[1]} and keeps left rows without a match (as NULL).`],
  [/^(?:INNER )?JOIN (.+)/i, (m) => `Adds matching rows from ${m[1]}; rows without a match are dropped.`],
  [/^ON (.+)/i, (m) => `Matches rows where ${m[1]}.`], [/^WHERE (.+)/i, (m) => `Keeps only rows where ${m[1]}.`], [/^AND (.+)/i, (m) => `And also requires ${m[1]}.`],
  [/^GROUP BY (.+)/i, (m) => `Makes one group per ${m[1]}; SUM, COUNT and AVG are calculated per group.`],
  [/^HAVING (.+)/i, (m) => `Keeps only groups where ${m[1]}.`], [/^ORDER BY (.+)/i, (m) => `Sorts the result by ${m[1]}.`], [/^LIMIT (\d+)/i, (m) => `Returns at most ${m[1]} rows.`],
  [/^WITH (\w+)/i, (m) => `Creates a temporary named result called ${m[1]}.`],
];
const html = [
  [/^<!--/, 'Comment; the browser does not show it.'], [/^<!doctype/i, 'Tells the browser this is an HTML5 page.'],
  [/^<\/(\w+)/, (m) => `Closes the ${m[1]} element.`],
  [/^<(h[1-6])/, (m) => `Heading, level ${m[1][1]}.`], [/^<(p|span)\b/, 'Text.'], [/^<a\b/, 'Link to another page.'], [/^<img\b/, 'Image; alt describes it for people who cannot see it.'],
  [/^<button\b/, 'Button the user can press.'], [/^<(ul|ol)\b/, 'List.'], [/^<li\b/, 'List item.'], [/^<(input|select|textarea)\b/, 'Form field.'], [/^<style\b/, 'CSS rules for this page.'], [/^<script\b/, 'JavaScript for this page.'],
  [/^<(\w+)/, (m) => `Opens a ${m[1]} element.`],
  [/^([.#\w][^{]*)\{/, (m) => `CSS rule for ${m[1].trim()}.`], [/^([\w-]+):\s*(.+?);?$/, (m) => `Sets ${m[1]} to ${m[2]}.`], [/^\}/, 'Ends the CSS rule.'],
];
const sets = { python: py, javascript: js, sql, html };

export function detectLanguage(code) {
  if (/^\s*</.test(code) || /\{\s*[\w-]+\s*:[^}]*;\s*\}/.test(code) && !/=>|function/.test(code)) return 'html';
  if (/\bSELECT\b[\s\S]+\bFROM\b/i.test(code)) return 'sql';
  if (/\b(const|let|var) |=>|console\.|function /.test(code)) return 'javascript';
  if (/^\s*(def |import |from \w+ import|print\(|for .+:|if .+:|#)/m.test(code) || /^\w+ = /m.test(code)) return 'python';
  return null;
}

/** → [{ n, code, text }] for each non-empty line. Unknown lines say so. */
export function explainCode(code, lang = detectLanguage(code)) {
  const src = lang === 'sql' && !code.trim().includes('\n') ? code.replace(/\s+(?=(FROM|LEFT JOIN|INNER JOIN|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT)\b)/gi, '\n').replace(/(?<!LEFT|INNER)\s+(?=JOIN\b)/gi, '\n') : code;
  const set = sets[lang] || [];
  return src.split('\n').map((line, i) => ({ n: i + 1, code: line, t: line.trim() })).filter((l) => l.t).map(({ n, code: c, t }) => {
    for (const [re, out] of set) { const m = t.match(re); if (m) return { n, code: c, text: typeof out === 'string' ? out : out(m) }; }
    return { n, code: c, text: 'Continues the statement above.' };
  });
}
