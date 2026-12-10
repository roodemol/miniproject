// Unit tests for the DOM-free client-session logic (REQ-005, S2-002).
// Run with: node --test
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const session = require("../../src/static/session.js");

test("shuffle keeps the length and the elements", () => {
  const input = [1, 2, 3, 4, 5, 6, 7, 8];
  const out = session.shuffle(input);
  assert.strictEqual(out.length, input.length);
  assert.deepStrictEqual([...out].sort((a, b) => a - b), [...input].sort((a, b) => a - b));
});

test("shuffle does not mutate the input", () => {
  const input = [1, 2, 3, 4, 5];
  const copy = input.slice();
  session.shuffle(input);
  assert.deepStrictEqual(input, copy);
});

test("shuffle actually reorders (with enough items, over several tries)", () => {
  const input = [...Array(20).keys()];
  let reordered = false;
  for (let i = 0; i < 20 && !reordered; i++) {
    const out = session.shuffle(input);
    if (out.some((v, idx) => v !== input[idx])) reordered = true;
  }
  assert.ok(reordered, "shuffle should change the order at least once across tries");
});

test("evaluate flags a correct choice and finds the correct index", () => {
  const answers = [{ correct: false }, { correct: true }, { correct: false }];
  const result = session.evaluate(answers, 1);
  assert.strictEqual(result.correctIndex, 1);
  assert.strictEqual(result.isCorrect, true);
});

test("evaluate flags a wrong choice but still finds the correct index", () => {
  const answers = [{ correct: false }, { correct: true }, { correct: false }];
  const result = session.evaluate(answers, 0);
  assert.strictEqual(result.correctIndex, 1);
  assert.strictEqual(result.isCorrect, false);
});

test("advance moves to the next index while questions remain", () => {
  assert.deepStrictEqual(session.advance(0, 3), { finished: false, index: 1 });
  assert.deepStrictEqual(session.advance(1, 3), { finished: false, index: 2 });
});

test("advance reports finished on the last question", () => {
  assert.deepStrictEqual(session.advance(2, 3), { finished: true, index: 2 });
});

// --- Sprint 3 — question sidebar session model (REQ-006, TST-024) ---

test("createSession marks every question neutral and starts at the first", () => {
  const s = session.createSession([{}, {}, {}]);
  assert.strictEqual(s.index, 0);
  assert.deepStrictEqual(s.statuses, ["neutral", "neutral", "neutral"]);
});

test("recordAnswer marks a question correct or wrong", () => {
  let s = session.createSession([{}, {}, {}]);
  s = session.recordAnswer(s, 1, true);
  s = session.recordAnswer(s, 2, false);
  assert.deepStrictEqual(s.statuses, ["neutral", "correct", "wrong"]);
});

test("recordAnswer does not mutate the previous session state", () => {
  const s = session.createSession([{}, {}, {}]);
  const before = s.statuses.slice();
  session.recordAnswer(s, 0, true);
  assert.deepStrictEqual(s.statuses, before);
});

test("jumpTo moves the current index and leaves the statuses untouched", () => {
  let s = session.createSession([{}, {}, {}]);
  s = session.recordAnswer(s, 0, true);
  s = session.jumpTo(s, 2);
  assert.strictEqual(s.index, 2);
  assert.deepStrictEqual(s.statuses, ["correct", "neutral", "neutral"]);
});

test("jumpTo clamps out-of-range targets", () => {
  const s = session.createSession([{}, {}, {}]);
  assert.strictEqual(session.jumpTo(s, -5).index, 0);
  assert.strictEqual(session.jumpTo(s, 99).index, 2);
});
