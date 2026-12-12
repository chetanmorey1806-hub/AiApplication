// Plain-language explanations for common Python, SQL and JavaScript errors (pattern matching, not AI).
const rules = [
  // Python
  [/NameError: name '(.+?)' is not defined/, (m) => [`Python does not know the name “${m[1]}”.`, `Check the spelling and capital letters, and make sure ${m[1]} is created on an earlier line. Text needs quotes.`]],
  [/ZeroDivisionError/, () => ['The code divided by zero.', 'Check the divisor first, for example: return total / n if n else 0. Empty lists often cause this.']],
  [/IndexError/, () => ['The code asked for a position that does not exist in the list.', 'Positions start at 0, so the last one is len(list) - 1.']],
  [/KeyError: (.+)/, (m) => [`The dictionary or DataFrame has no key ${m[1]}.`, 'Print the available keys or df.columns. Hidden spaces and capitals matter. dict.get(key) avoids the error.']],
  [/IndentationError|TabError/, () => ['The spaces at the start of a line are wrong.', 'Use 4 spaces inside def, if, for and while blocks, and do not mix tabs with spaces.']],
  [/TypeError: can only concatenate str|unsupported operand type/, () => ['Two values of different types were combined, such as text and a number.', 'Convert first: int("5") + 2 or str(5) + " items".']],
  [/TypeError: (.+) missing \d+ required positional/, () => ['The function was called with too few values.', 'Compare the call with the def line and pass every required argument.']],
  [/ValueError: invalid literal for int/, () => ['This text cannot be turned into a whole number.', 'Remove symbols and spaces first, and handle empty text separately.']],
  [/ModuleNotFoundError: No module named '(.+?)'/, (m) => [`The package “${m[1]}” is not available here.`, 'Check the name. The browser lab supports the standard library, NumPy, pandas and other Pyodide packages.']],
  [/AttributeError: '(.+?)' object has no attribute '(.+?)'/, (m) => [`A ${m[1]} has no “${m[2]}”.`, m[1] === 'NoneType' ? 'The value is None. A function probably returned nothing.' : 'Check the type with type(value) and look up the methods it supports.']],
  [/TimeoutError/, () => ['The program ran for too long.', 'Look for a while loop whose condition never becomes False.']],
  // SQL
  [/no such column: (\S+)/i, (m) => [`The column ${m[1]} is not in the tables you used.`, 'Check the schema. Text values need single quotes; without them SQL reads the word as a column name.']],
  [/no such table: (\S+)/i, (m) => [`The table ${m[1]} does not exist.`, 'Compare with the table list, and check singular or plural.']],
  [/ambiguous column name: (\S+)/i, (m) => [`Both tables have a column called ${m[1]}.`, `Add the table alias, for example o.${m[1]}.`]],
  [/misuse of aggregate/i, () => ['SUM, COUNT or AVG was used where single rows are filtered.', 'Filter groups with HAVING after GROUP BY, not with WHERE.']],
  [/near "(.+?)": syntax error/i, (m) => [`SQL could not understand the query near “${m[1]}”.`, 'The mistake is usually just before this word: a missing comma, bracket or keyword. Clause order is SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.']],
  // JavaScript
  [/ReferenceError: (\S+) is not defined/, (m) => [`JavaScript does not know “${m[1]}”.`, `Declare it with const or let before using it, and check the spelling.`]],
  [/TypeError: Cannot read propert(?:y|ies) (?:of (undefined|null))/, (m) => [`The code read a property of ${m[1]}.`, 'A variable is empty at that moment. Log it one line earlier, or use optional chaining: user?.name.']],
  [/TypeError: (.+) is not a function/, (m) => [`${m[1]} was called like a function but is not one.`, 'Check the spelling, and that the value really is a function or that an array has this method.']],
  [/TypeError: Assignment to constant variable/, () => ['A const variable was given a new value.', 'Use let if the value has to change.']],
  [/RangeError: Maximum call stack/, () => ['A function keeps calling itself.', 'Add or fix the stopping condition of the recursion.']],
  [/SyntaxError: Unexpected end of input/, () => ['The code ended too early.', 'A closing bracket }, ) or ] is missing.']],
  [/SyntaxError: (?:Unexpected (?:token|identifier)|missing)(.*)/, () => ['JavaScript could not read the code.', 'Look at the line before the error for a missing comma, bracket or quote.']],
  [/SyntaxError/, () => ['The code breaks a grammar rule of the language.', 'Check for a missing colon after def, if or for, and for unclosed brackets or quotes near the reported line.']],
];

/** Returns { what, fix, line? } or null when the message is not recognised. */
export function explainError(message) {
  const text = String(message || '');
  for (const [re, fn] of rules) {
    const m = text.match(re);
    if (m) {
      const [what, fix] = fn(m);
      const lines = [...text.matchAll(/line (\d+)/gi)];
      return { what, fix, line: lines.length ? Number(lines.at(-1)[1]) : null };
    }
  }
  return null;
}
