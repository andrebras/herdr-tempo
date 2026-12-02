// How often the panel reads, looks and waits. Knows nothing about Herdr, so the tests run
// it under Node.js.

// How often to read the questions while the window shows, and while it is hidden, when
// nothing else says they changed. Each read starts tempo twice.
export const SHOWN_MS = 4000;
export const HIDDEN_MS = 30000;
// How often while the watch on Tempo's database works and the window shows: it reads at
// once on every change, so the timer is only a safety net. Herdr can drop an idle watch
// without saying so, so the net stays short enough that a missed question shows within
// seconds, not a minute. While the window is hidden it reads as often as without a watch.
export const WATCHED_MS = 8000;
// How long to wait before watching again after a watch ended or couldn't start, and how
// long one watch lasts before it is started afresh, in case Herdr dropped it.
export const REWATCH_MS = 60000;
// How often to look for the tempo command again while it's missing, so the panel works
// once you install Tempo, without a restart.
export const FIND_MS = 30000;
// How often to look for another shown space. Cheap (no program runs), and it keeps the count
// on the Tempo button right while the panel is hidden, when it never draws.
export const SPACE_MS = 300;
// How long any tempo command may run before it's stopped and counts as failed.
export const TEMPO_TIMEOUT_MS = 15000;
// A timer tick can come a little early; a read this close to due counts as due, so it
// isn't put off by a whole tick.
export const DUE_SLACK_MS = 100;
// How long a toast shows: one about a new question, and a short one that only confirms.
export const NEW_TOAST_MS = 8000;
export const BRIEF_TOAST_MS = 3000;

// How long to wait between timed reads: while the window shows, less often while the
// watch reports every change; while it is hidden, rarely either way.
/**
 * @param {boolean} watched
 * @param {boolean} visible
 */
export function readEvery(watched, visible) {
  if (!visible) return HIDDEN_MS;
  return watched ? WATCHED_MS : SHOWN_MS;
}
