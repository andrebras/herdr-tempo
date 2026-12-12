// Tests for questions.js: which questions are new, and how the list groups them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { closes, news, projectBar, stillViewing, goals, TOASTS, toasts, unannounced } from "../mods/tempo/questions.js";
import { NEW_TOAST_MS } from "../mods/tempo/timing.js";

const q = (number, project, created_at = "2026-01-31T09:05:00Z") => ({ number, project, created_at });

test("the first read, or a mark from an older panel, announces nothing", () => {
  const all = [q(1, "alpha"), q(2, "beta")];
  assert.deepEqual(unannounced(all, null), { fresh: [], keys: ["1:alpha", "2:beta"] });
  assert.deepEqual(unannounced(all, "2026-01-31T09:05:00Z").fresh, []);
});

test("two questions asked in the same second are both new", () => {
  const all = [q(1, "alpha"), q(2, "alpha"), q(3, "alpha")];
  const { fresh } = unannounced(all, ["1:alpha"]);
  assert.deepEqual(
    fresh.map((x) => x.number),
    [2, 3],
  );
});

test("the same number in another project is another question", () => {
  const { fresh } = unannounced([q(1, "alpha"), q(1, "beta")], ["1:alpha"]);
  assert.deepEqual(fresh, [q(1, "beta")]);
});

test("new questions come oldest first, and the mark keeps only open ones", () => {
  const all = [q(5, "beta", "2026-01-31T10:00:00Z"), q(4, "alpha", "2026-01-31T11:00:00Z")];
  const { fresh, keys } = unannounced(all, ["9:gone"]);
  assert.deepEqual(
    fresh.map((x) => x.number),
    [5, 4],
  );
  assert.deepEqual(keys, ["4:alpha", "5:beta"]);
});

const reveal = { name: "layout.select", args: { child: "panel-tempo", show: true } };
const fresh = (n, project = "alpha") =>
  Array.from({ length: n }, (_, i) => ({ number: i + 1, project, label: `Q${i + 1}`, title: `Title ${i + 1}` }));

test("a new question of the shown project opens it when the panel shows", () => {
  const [toast] = toasts(fresh(1), { shown: true, reveal });
  assert.deepEqual(toast, {
    title: "Tempo: Q1 in alpha",
    body: "Title 1",
    level: "info",
    timeout: NEW_TOAST_MS,
    action: { name: "tempo.open:1:alpha" },
  });
});

test("while the panel is hidden, a click shows it instead", () => {
  const [toast] = toasts(fresh(1), { shown: false, reveal });
  assert.deepEqual(toast.action, reveal);
});

test("another project's question opens on a click too", () => {
  const [toast] = toasts(fresh(1, "beta"), { shown: true, reveal });
  assert.equal(toast.title, "Tempo: Q1 in beta");
  assert.deepEqual(toast.action, { name: "tempo.open:1:beta" });
});

test("the newest few toast each, and one more counts the rest", () => {
  const list = toasts(fresh(TOASTS + 2), { shown: true, reveal });
  assert.equal(list.length, TOASTS + 1);
  assert.deepEqual(
    list.slice(0, TOASTS).map((t) => t.body),
    ["Title 3", "Title 4", "Title 5"],
  );
  assert.equal(list[TOASTS].title, "Tempo: and 2 more new questions");
  assert.equal("action" in list[TOASTS], false);
  const one = toasts(fresh(TOASTS + 1), { shown: false, reveal });
  assert.equal(one[TOASTS].title, "Tempo: and 1 more new question");
  assert.deepEqual(one[TOASTS].action, reveal);
});

test("no new questions, no toasts", () => {
  assert.deepEqual(toasts([], { shown: true, reveal }), []);
});

test("questions group by goal in tempo's order, Other included, wherever it comes", () => {
  const q5 = { number: 5 };
  const q4 = { number: 4, goal: "Ship" };
  const q2 = { number: 2, goal: "Ship" };
  const q1 = { number: 1, goal: null };
  const q3 = { number: 3, goal: "Fix" };
  // Tempo lists the newest question first: here the questions without a goal lead.
  assert.deepEqual(goals([q5, q1, q4, q2, q3]), [
    ["Other", [q5, q1]],
    ["Ship", [q4, q2]],
    ["Fix", [q3]],
  ]);
  assert.deepEqual(goals([]), []);
});

test("with no goal at all, the questions get no heading, as on the page", () => {
  const q1 = { number: 1, goal: null };
  const q2 = { number: 2 };
  assert.deepEqual(goals([q1, q2]), [["", [q1, q2]]]);
});

test("the open question closes when another project shows", () => {
  assert.equal(closes("alpha", "beta", false), true);
  assert.equal(closes("alpha", "alpha", true), false);
});

test("an empty list in the same space keeps it, for follow() to see it leave", () => {
  assert.equal(closes("alpha", null, false), false);
});

test("an empty list in another space closes it", () => {
  assert.equal(closes("alpha", null, true), true);
});

test("the bar shows the listed project, its neighbours by name and the others", () => {
  const all = [q(1, "gamma"), q(2, "alpha"), q(3, "gamma"), q(4, "Beta")];
  assert.deepEqual(projectBar(all, "alpha", "alpha"), {
    current: "alpha",
    count: 1,
    previous: "gamma",
    next: "Beta",
    others: [
      { project: "Beta", count: 1, fresh: false },
      { project: "gamma", count: 2, fresh: false },
    ],
  });
});

test("the shown project stays in the round with none open, to step back to", () => {
  const bar = projectBar([q(1, "beta")], "alpha", "beta");
  assert.equal(bar?.count, 1);
  assert.equal(bar?.previous, "alpha");
  assert.deepEqual(bar?.others, []);
});

test("no bar when only the shown project has open questions and lists", () => {
  assert.equal(projectBar([q(1, "alpha"), q(2, "alpha")], "alpha", "alpha"), null);
  assert.equal(projectBar([], "alpha", "alpha"), null);
});

test("no shown project: the bar starts at the listed one", () => {
  const bar = projectBar([q(1, "beta"), q(2, "gamma")], null, "beta");
  assert.equal(bar?.next, "gamma");
});

test("nothing listed yet: only the projects with open questions", () => {
  const bar = projectBar([q(1, "beta")], null, null);
  assert.equal(bar?.current, null);
  assert.deepEqual(bar?.others, [{ project: "beta", count: 1, fresh: false }]);
  assert.equal(projectBar([], null, null), null);
});

test("a picked project lists while it has open questions", () => {
  assert.equal(stillViewing([q(1, "beta")], "beta", null), "beta");
});

test("a picked project with none left lists the shown one again", () => {
  assert.equal(stillViewing([q(1, "alpha")], "beta", null), null);
});

test("a picked project stays while its question is open, so its note isn't lost", () => {
  assert.equal(stillViewing([q(1, "alpha")], "beta", "beta"), "beta");
});

const at = (number, project, activity, extra = {}) => ({ ...q(number, project), activity, ...extra });
const T1 = "2026-01-31T09:05:00Z";
const T2 = "2026-01-31T10:00:00Z";

test("the first read, or a mark from an older panel, puts a dot on nothing", () => {
  const all = [at(1, "alpha", T1), at(2, "beta", T1)];
  for (const mark of [null, undefined, ["1:alpha"], "x"]) {
    const { fresh, projects, mark: next } = news(all, mark, null);
    assert.equal(fresh.size, 0);
    assert.equal(projects.size, 0);
    assert.deepEqual(next, { "1:alpha": T1, "2:beta": T1 });
  }
});

test("a question new since the last read, or changed since it was opened, gets the dot", () => {
  const all = [at(1, "alpha", T2), at(2, "alpha", T1), at(3, "beta", T1)];
  const { fresh, projects, mark } = news(all, { "1:alpha": T1, "2:alpha": T1 }, null);
  assert.deepEqual([...fresh], ["1:alpha", "3:beta"]);
  assert.deepEqual([...projects], ["alpha", "beta"]);
  // Not opened yet: the mark keeps what it had, so the dots stay.
  assert.deepEqual(mark, { "1:alpha": T1, "2:alpha": T1 });
});

test("opening a question clears its dot and keeps it clear while it is open", () => {
  const all = [at(1, "alpha", T2)];
  const { fresh, mark } = news(all, { "1:alpha": T1 }, { project: "alpha", number: 1 });
  assert.equal(fresh.size, 0);
  assert.deepEqual(mark, { "1:alpha": T2 });
  assert.equal(news(all, mark, null).fresh.size, 0);
});

test("a question waiting on Claude, or without activity, gets no dot", () => {
  const all = [at(1, "alpha", T2, { waiting: true }), q(2, "alpha")];
  assert.equal(news(all, {}, null).fresh.size, 0);
});

test("the mark keeps only open questions", () => {
  const { mark } = news([at(1, "alpha", T1)], { "1:alpha": T1, "9:gone": T1 }, null);
  assert.deepEqual(mark, { "1:alpha": T1 });
});

test("the bar marks the other projects with something new", () => {
  const bar = projectBar([q(1, "alpha"), q(2, "beta"), q(3, "gamma")], "alpha", "alpha", new Set(["beta"]));
  assert.deepEqual(bar?.others, [
    { project: "beta", count: 1, fresh: true },
    { project: "gamma", count: 1, fresh: false },
  ]);
});
