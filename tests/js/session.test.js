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

// --- TST-024 edge cases and the shared helpers (RVW-057, RVW-038, RVW-046) ---

test("createSession handles an empty question list (TST-024 edge case)", () => {
  const s = session.createSession([]);
  assert.strictEqual(s.index, 0);
  assert.deepStrictEqual(s.statuses, []);
});

test("jumpTo the current index leaves the state unchanged (TST-024 edge case)", () => {
  const s = session.createSession([{}, {}, {}]);
  const after = session.jumpTo(s, 0);
  assert.strictEqual(after.index, 0);
  assert.deepStrictEqual(after.statuses, ["neutral", "neutral", "neutral"]);
});

test("recordAnswer twice on the same index keeps the last status (TST-024 edge case)", () => {
  let s = session.createSession([{}, {}, {}]);
  s = session.recordAnswer(s, 1, false);
  s = session.recordAnswer(s, 1, true);
  assert.strictEqual(s.statuses[1], "correct");
});

test("answerLetter maps an answer position to its A–D letter (RVW-046)", () => {
  assert.strictEqual(session.answerLetter(0), "A");
  assert.strictEqual(session.answerLetter(3), "D");
});

test("statusMark gives a non-colour mark for an answered question (RVW-038)", () => {
  assert.strictEqual(session.statusMark("correct"), "\u2713");
  assert.strictEqual(session.statusMark("wrong"), "\u2717");
  assert.strictEqual(session.statusMark("neutral"), "");
});

// --- Sprint 4 — match-text and open-text answering (REQ-007, DES-008, TST-028/029/030) ---

test("TST-028 match-text accepts a normalised answer", () => {
  const solution = "LIMA X-RAY ONE ROMEO TANGO GOLF YANKEE";
  assert.strictEqual(
    session.matchTextCorrect("lima xray one romeo tango golf yankee", solution),
    true,
  );
});

test("TST-028 normalisation ignores case, duplicated whitespace and hyphens on both sides", () => {
  assert.strictEqual(session.normalizeText("  LIMA X-RAY\tONE  "), "lima xray one");
  assert.strictEqual(session.matchTextCorrect("  lima   xray one ", "LIMA X-RAY ONE"), true);
});

test("TST-028 normalisation folds diacritics (NFD + combining marks, OQ-003)", () => {
  assert.strictEqual(session.normalizeText("Café Ünïcode"), "cafe unicode");
  assert.strictEqual(session.matchTextCorrect("cafe", "Café"), true);
});

test("TST-029 match-text rejects a different answer", () => {
  const solution = "LIMA X-RAY ONE ROMEO TANGO GOLF YANKEE";
  assert.strictEqual(
    session.matchTextCorrect("lima xray one romeo tango golf zulu", solution),
    false,
  );
});

test("TST-029 an empty match-text answer is wrong", () => {
  assert.strictEqual(session.matchTextCorrect("", "LIMA X-RAY"), false);
  assert.strictEqual(session.matchTextCorrect("   ", "LIMA X-RAY"), false);
});

test("TST-030 the open-text result follows the self-assessment, with no scoring", () => {
  // No automatic scoring: the recorded status is exactly the candidate's own choice.
  assert.strictEqual(session.assessmentStatus("correct"), "correct");
  assert.strictEqual(session.assessmentStatus("partial"), "partial");
  assert.strictEqual(session.assessmentStatus("wrong"), "wrong");
  // An unexpected / missing choice is not silently accepted as correct.
  assert.strictEqual(session.assessmentStatus(""), "wrong");
  assert.strictEqual(session.assessmentStatus(undefined), "wrong");
});

test("TST-030 the self-assessment is recorded in the sidebar status", () => {
  let s = session.createSession([{}, {}, {}]);
  s = session.recordResult(s, 0, session.assessmentStatus("partial"));
  assert.strictEqual(s.statuses[0], "partial");
  assert.notStrictEqual(s.statuses[0], "correct"); // partial counts as not correct
});

test("TST-030 recordResult stores the given status without mutating the previous state", () => {
  const s = session.createSession([{}, {}, {}]);
  const before = s.statuses.slice();
  const after = session.recordResult(s, 2, "partial");
  assert.strictEqual(after.statuses[2], "partial");
  assert.deepStrictEqual(s.statuses, before);
});

test("TST-030 the sidebar partial mark is a non-colour glyph (REQ-103, RVW-124)", () => {
  assert.strictEqual(session.statusMark("partial"), "\u2248");
});

// --- Sprint 4 FIX — decisions moved out of the DOM layer (RVW-135, REQ-007 AC2/AC3/AC4) ---

test("RVW-135 solutionText resolves the expected solution in the UI language", () => {
  const q = { solution: { text_fr: "LIMA", text_de: "LIMA X-RAY" } };
  assert.strictEqual(session.solutionText(q, "fr"), "LIMA");
  assert.strictEqual(session.solutionText(q, "de"), "LIMA X-RAY");
});

test("RVW-135 solutionText falls back to the other language when one is empty", () => {
  assert.strictEqual(session.solutionText({ solution: { text_fr: "", text_de: "Antwort" } }, "fr"), "Antwort");
  assert.strictEqual(session.solutionText({ solution: { text_fr: "réponse", text_de: "" } }, "de"), "réponse");
});

test("RVW-135 solutionText shows an em dash when the catalogue has no solution", () => {
  // qn 482 is empty in both languages upstream — the reveal must not show an empty line.
  assert.strictEqual(session.solutionText({ solution: { text_fr: "", text_de: "" } }, "de"), "\u2014");
  assert.strictEqual(session.solutionText({}, "de"), "\u2014");
});

test("RVW-135 matchVerdict maps a recorded match-text answer to correct or wrong", () => {
  assert.strictEqual(session.matchVerdict({ correct: true }), "correct");
  assert.strictEqual(session.matchVerdict({ correct: false }), "wrong");
  assert.strictEqual(session.matchVerdict(undefined), "wrong"); // an absent record is not correct
});

test("RVW-135 assessmentFeedbackLabel picks the shown feedback key per self-assessment", () => {
  assert.strictEqual(session.assessmentFeedbackLabel("correct"), "assess_correct");
  assert.strictEqual(session.assessmentFeedbackLabel("partial"), "assess_partial");
  assert.strictEqual(session.assessmentFeedbackLabel("wrong"), "assess_wrong");
  assert.strictEqual(session.assessmentFeedbackLabel(""), "assess_wrong"); // never silently correct
});

// --- Sprint 4 FIX — three-type union and type→renderer selection (RVW-136, REQ-006 AC1, REQ-007 AC5) ---

test("RVW-136 mergeQuestions unions the three type lists with every type present", () => {
  const mcsa = [{ number: 1, type: "mcsa" }];
  const match = [{ number: 2, type: "match-text" }];
  const open = [{ number: 3, type: "open-text" }];
  const merged = session.mergeQuestions([mcsa, match, open]);
  assert.strictEqual(merged.length, 3, "no type is dropped from the union");
  assert.deepStrictEqual(merged.map((q) => q.type), ["mcsa", "match-text", "open-text"]);
});

test("RVW-136 mergeQuestions keeps the fetch order and tolerates empties", () => {
  const a = [{ number: 1 }, { number: 2 }];
  const c = [{ number: 3 }];
  assert.deepStrictEqual(session.mergeQuestions([a, [], c]).map((q) => q.number), [1, 2, 3]);
  assert.deepStrictEqual(session.mergeQuestions([]), []);
});

test("RVW-136 rendererFor routes each type to its answering interaction", () => {
  assert.strictEqual(session.rendererFor("mcsa"), "mcsa");
  assert.strictEqual(session.rendererFor("match-text"), "match-text");
  assert.strictEqual(session.rendererFor("open-text"), "open-text");
  assert.strictEqual(session.rendererFor(undefined), "mcsa"); // an unknown type is not a blank screen
});

// --- Sprint 5 — DOM-free runtime language decisions (REQ-010, DES-010, TST-047/048) ---

test("TST-048 pickText returns the chosen language, falling back to the other when one is missing", () => {
  assert.strictEqual(session.pickText("FR", "DE", "fr"), "FR");
  assert.strictEqual(session.pickText("FR", "DE", "de"), "DE");
  // REQ-010 AC3 — a text missing in the chosen language shows the other available language.
  assert.strictEqual(session.pickText("", "DE", "fr"), "DE");
  assert.strictEqual(session.pickText("FR", "", "de"), "FR");
  assert.strictEqual(session.pickText("FR", null, "de"), "FR");
});

test("TST-048 pickText never returns an empty string when one language has text", () => {
  assert.strictEqual(session.pickText("", "", "de"), "");
  assert.strictEqual(session.pickText(null, "DE", "fr"), "DE");
});

test("TST-047 resolveLanguage accepts only fr/de and falls back otherwise (RVW-188)", () => {
  assert.strictEqual(session.resolveLanguage("fr", "de"), "fr");
  assert.strictEqual(session.resolveLanguage("de", "fr"), "de");
  // a stored value outside the enum is never trusted (RVW-188).
  assert.strictEqual(session.resolveLanguage("en", "de"), "de");
  assert.strictEqual(session.resolveLanguage(null, "de"), "de");
  assert.strictEqual(session.resolveLanguage("fr<script>", "de"), "de");
  assert.strictEqual(session.resolveLanguage(undefined, "fr"), "fr");
});

test("TST-047 switching language preserves the session (index, statuses, recorded answers)", () => {
  let state = session.createSession([{ number: 1 }, { number: 2 }, { number: 3 }]);
  state = session.recordAnswer(state, 1, true);
  state = session.jumpTo(state, 2);

  const switched = session.switchLanguage(state, "fr");

  assert.strictEqual(switched.lang, "fr");
  assert.strictEqual(switched.index, 2, "the current question index is preserved");
  assert.deepStrictEqual(switched.statuses, state.statuses, "the recorded answers are preserved");
  assert.strictEqual(switched.questions, state.questions);
  // the switch is a pure re-render decision: the previous state is never mutated.
  assert.strictEqual(state.lang, undefined);
});
