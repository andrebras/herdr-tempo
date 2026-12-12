// What the panel does with Tempo's list of questions: group them, and pick the new ones to
// toast. Knows nothing about Herdr, so the tests run it under Node.js.

/**
 * An open question, as `tempo list --json` gives it: the fields the panel reads.
 * start_here: why to answer it first in its goal (as "unlocks Q5"), or null. quick: easy to
 * answer (a recommended option, at most three options, never reworded), as Tempo works it out.
 * activity: when Claude last asked, reworded or added to it (missing from an older Tempo).
 * @typedef {{ number: number, project: string, label: string, title: string, goal?: string | null,
 *   start_here?: string | null, quick?: boolean, waiting?: boolean | null, created_at: string,
 *   updated_at?: string, activity?: string }} Question
 */

/**
 * A toast, as Herdr's notify() takes it. A click runs action, a Herdr command.
 * @typedef {{ name: string, args?: Record<string, unknown> }} Action
 * @typedef {{ title: string, body: string, level: "info", timeout: number, action?: Action }} Toast
 */

import { NEW_TOAST_MS } from "./timing.js";

// The newest few new questions get a toast each; one more toast counts the rest.
export const TOASTS = 3;

// The questions of all (every open one) not in mark, oldest first, and the mark to keep:
// every open question, so it never grows past them. A question is its project and
// number: two asked in the same second are both new. A mark that isn't a list (the first
// read, or the newest time an older panel kept) announces nothing, so no old question
// toasts after an update.
/**
 * @param {Question[]} all
 * @param {unknown} mark
 * @returns {{ fresh: Question[], keys: string[] }}
 */
export function unannounced(all, mark) {
  /** @param {Question} q */
  const key = (q) => `${q.number}:${q.project}`;
  const keys = all.map(key).sort();
  if (!Array.isArray(mark)) return { fresh: [], keys };
  const known = new Set(mark);
  const fresh = all
    .filter((q) => !known.has(key(q)))
    .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0));
  return { fresh, keys };
}

// Which questions get the dot for something new, as on Tempo's page: Claude asked,
// reworded or added to it since the person last opened it here. mark keeps, per question
// ("number:project"), its activity when last opened; the open question (open) counts as
// opened on every read. A mark that isn't an object (the first read, or a panel from before
// the dot) takes every question as opened, so only what changes later gets a dot. A question
// waiting on Claude shows that instead, as on the page. The mark keeps only open questions,
// so it never grows past them.
/**
 * @param {Question[]} all every project's open questions
 * @param {unknown} mark
 * @param {{ project: string, number: number } | null | undefined} open the question shown in full
 * @returns {{ fresh: Set<string>, projects: Set<string>, mark: Record<string, string> }}
 */
export function news(all, mark, open) {
  const first = !mark || typeof mark !== "object" || Array.isArray(mark);
  const before = /** @type {Record<string, unknown>} */ (first ? {} : mark);
  /** @type {Record<string, string>} */
  const next = {};
  const fresh = new Set();
  const projects = new Set();
  for (const q of all) {
    const key = `${q.number}:${q.project}`;
    if (!q.activity) continue;
    const now = first || (open?.project === q.project && open.number === q.number);
    const at = now ? q.activity : before[key];
    if (typeof at === "string") next[key] = at;
    if (!q.waiting && !(typeof at === "string" && at >= q.activity)) {
      fresh.add(key);
      projects.add(q.project);
    }
  }
  return { fresh, projects, mark: next };
}

// The toasts for the new questions, as notify() takes them, one per project's new
// question; a click opens it in the panel, whichever project it is in. A command reaches the
// panel only while it shows (shown), so a hidden one is shown instead (reveal, Herdr's
// command that shows it).
/**
 * @param {Question[]} fresh
 * @param {{ shown: boolean, reveal: Action }} where
 * @returns {Toast[]}
 */
export function toasts(fresh, { shown, reveal }) {
  /** @type {Toast[]} */
  const list = fresh.slice(-TOASTS).map((q) => {
    /** @type {Action} */
    const action = shown ? { name: `tempo.open:${q.number}:${q.project}` } : reveal;
    return {
      title: `Tempo: ${q.label} in ${q.project}`,
      body: q.title,
      level: "info",
      timeout: NEW_TOAST_MS,
      action,
    };
  });
  const more = fresh.length - TOASTS;
  if (more > 0) {
    list.push({
      title: `Tempo: and ${more} more new question${more === 1 ? "" : "s"}`,
      body: "The Tempo panel lists them by project.",
      level: "info",
      timeout: NEW_TOAST_MS,
      ...(shown ? {} : { action: reveal }),
    });
  }
  return list;
}

// Questions by goal, each group with the heading to show above it. The groups keep tempo's
// order (the goal with the newest question first), "Other" included, as on Tempo's page: the
// questions without a goal go under "Other" wherever tempo puts them. When no question has
// a goal there is one group and no heading ("").
/**
 * @param {Question[]} questions
 * @returns {[string, Question[]][]}
 */
export function goals(questions) {
  const groups = groupBy(questions, (q) => q.goal ?? "");
  const named = groups.some(([g]) => g);
  return groups.map(([g, qs]) => /** @type {[string, Question[]]} */ ([g || (named ? "Other" : ""), qs]));
}

/**
 * @template T
 * @param {T[]} items
 * @param {(item: T) => string} key
 * @returns {[string, T[]][]}
 */
function groupBy(items, key) {
  /** @type {Map<string, T[]>} */
  const groups = new Map();
  for (const item of items) {
    const k = key(item);
    const group = groups.get(k);
    if (group) group.push(item);
    else groups.set(k, [item]);
  }
  return [...groups.entries()];
}

// Whether the open question closes after a read. It closes when another project shows. An
// empty list names no project (project null): then it closes only if the space changed
// (moved); in the same space the question was answered elsewhere, and follow() handles it.
/**
 * @param {string} open the open question's project
 * @param {string | null | undefined} project the shown list's project
 * @param {boolean} moved the shown space changed since the last read
 */
export function closes(open, project, moved) {
  return project ? open !== project : moved;
}

// The project picked in the bar (viewing), kept while it has open questions or while one of its
// questions is open (open), so a note typed there survives that question leaving; null
// lists the shown space's project again.
/**
 * @param {Question[]} all every project's open questions
 * @param {string | null} viewing
 * @param {string | null | undefined} open the open question's project
 */
export function stillViewing(all, viewing, open) {
  if (!viewing || open === viewing || all.some((q) => q.project === viewing)) return viewing;
  return null;
}

// The project bar above the list, as the TUI's sidebar has it, so it stays two lines
// however many projects wait: the listed project (current) with its open count and arrows
// to the previous and next project, round the list; then the other projects with open
// questions. The projects are those with open questions, plus the shown space's (here) and
// the listed one, by name, as the TUI orders them. No bar while every open question is
// here's and here lists: it would say nothing the list doesn't. With no listed project (the
// shown space still reads, or isn't on this computer), only the other projects' line.
/**
 * @param {Question[]} all every project's open questions
 * @param {string | null | undefined} here the shown space's project, or its folder's name
 * @param {string | null | undefined} current the listed project
 * @param {Set<string>} [fresh] the projects with a question that has something new: a dot
 * @returns {{ current: string | null, count: number, previous: string, next: string,
 *   others: { project: string, count: number, fresh: boolean }[] } | null}
 */
export function projectBar(all, here, current, fresh = new Set()) {
  /** @type {Map<string, number>} */
  const counts = new Map();
  for (const q of all) counts.set(q.project, (counts.get(q.project) ?? 0) + 1);
  if (counts.size === 0 || (current === here && [...counts.keys()].every((p) => p === here))) return null;
  const names = [...new Set([...counts.keys(), ...(here ? [here] : []), ...(current ? [current] : [])])].sort((a, b) =>
    a.toLowerCase().localeCompare(b.toLowerCase()),
  );
  const at = current ? names.indexOf(current) : 0;
  return {
    current: current ?? null,
    count: current ? (counts.get(current) ?? 0) : 0,
    previous: names[(at - 1 + names.length) % names.length],
    next: names[(at + 1) % names.length],
    others: names
      .filter((p) => p !== current && counts.has(p))
      .map((p) => ({ project: p, count: counts.get(p) ?? 0, fresh: fresh.has(p) })),
  };
}
