// Tests for dismiss.js: closing a question without an answer.
import assert from "node:assert/strict";
import { test } from "node:test";
import { dismissArgs, dismissTooOld } from "../mods/tempo/dismiss.js";

test("a dismissal without a note names only the question", () => {
  assert.deepEqual(dismissArgs({ number: 12, project: "alpha", note: " \n" }), ["dismiss", "12", "--project", "alpha"]);
});

test("a note goes as one word, trimmed, so a dash can't start an option", () => {
  assert.deepEqual(dismissArgs({ number: 3, project: "alpha", note: " --force \n" }), [
    "dismiss",
    "3",
    "--project",
    "alpha",
    "--note=--force",
  ]);
});

// The texts below are what Tempo printed when run against a scratch database.
test("a Tempo without tempo dismiss is told apart", () => {
  const usage = "usage: tempo [-h]\n             {add,show,list,answer,reply} ...\n";
  assert.equal(
    dismissTooOld(
      `${usage}tempo: error: argument command: invalid choice: 'dismiss' (choose from add, show, list, answer, reply)\n`,
    ),
    true,
  );
});

test("any other error is left to the usual notice", () => {
  assert.equal(dismissTooOld("tempo: Only open questions can be dismissed\n"), false);
  assert.equal(dismissTooOld("tempo: error: argument command: invalid choice: 'dismis'\n"), false);
  assert.equal(dismissTooOld(""), false);
});
