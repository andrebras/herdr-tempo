// What Cmd+Enter (Ctrl+Enter off macOS) in the note box does. Knows nothing about Herdr, so
// the tests run it under Node.js.

// What to send: the answer when an option is picked, as Send answer; else the note, when
// it has text, as Ask for more context; else nothing. Nothing either while a send runs.
/**
 * @param {{ pick: string | null | undefined, note: string, sending: boolean }} state
 * @returns {"answer" | "more" | null}
 */
export function submitAction({ pick, note, sending }) {
  if (sending) return null;
  if (pick) return "answer";
  if (note.trim()) return "more";
  return null;
}

// The note box types a line break at Cmd+Enter before it reports the key, so the note
// would end with it. This is the text without that break, just before the cursor (an
// offset in UTF-16 code units, as JavaScript counts), or null when there is none there.
/**
 * @param {string} text
 * @param {number} cursor
 * @returns {string | null}
 */
export function withoutTypedBreak(text, cursor) {
  if (cursor < 1 || text[cursor - 1] !== "\n") return null;
  return text.slice(0, cursor - 1) + text.slice(cursor);
}

// What to say when the open question leaves the list while a note is typed: answered,
// dismissed or archived elsewhere (Tempo's page, the terminal, another panel), or withdrawn
// by Claude, by its status in Tempo. Who closed it without an answer (`dismissed.author` in
// `tempo show --json`: "user" or "claude") counts first, as such a question is archived
// too; a Tempo older than `tempo dismiss` doesn't say. The note stays on screen to copy, as
// on Tempo's page.
/**
 * @param {number} number
 * @param {string | null | undefined} status
 * @param {string | null} [dismissedBy]
 * @returns {string}
 */
export function leftNotice(number, status, dismissedBy = null) {
  const what =
    dismissedBy === "claude"
      ? "was withdrawn by Claude"
      : dismissedBy
        ? "was dismissed elsewhere"
        : status === "answered"
          ? "was answered elsewhere"
          : status === "archived"
            ? "was archived elsewhere"
            : "is no longer here";
  return `Q${number} ${what}, so it is no longer open. Your note is still here to copy.`;
}
