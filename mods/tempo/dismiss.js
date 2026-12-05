// Dismissing a question that no longer matters: it closes without an answer, and Claude is
// told. Knows nothing about Herdr, so the tests run it under Node.js.

// The arguments for `tempo dismiss`. The note goes as one word, so a note that starts with
// a dash, such as --force, isn't read as an option.
/**
 * @param {{ number: number, project: string, note: string }} dismissal
 * @returns {string[]}
 */
export function dismissArgs({ number, project, note }) {
  const args = ["dismiss", String(number), "--project", project];
  if (note.trim()) args.push(`--note=${note.trim()}`);
  return args;
}

// True when this Tempo has no `tempo dismiss` (0.14.0 and older): its own error then lists
// the commands it has, which the person doesn't need to read.
/**
 * @param {string} stderr
 * @returns {boolean}
 */
export function dismissTooOld(stderr) {
  return /invalid choice: 'dismiss'/.test(stderr);
}

// What to say instead of that error.
export const TOO_OLD =
  "Dismissing a question needs a newer Tempo, one with the tempo dismiss command. Update Tempo, then try again.";
