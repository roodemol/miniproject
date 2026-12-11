// Unit tests for the DOM-free progress module (REQ-009, DES-009).
//
// progress.js owns the per-area localStorage record; it is deliberately DOM-free so it can be
// unit-tested with `node --test` (no browser, no jsdom). Each test gets a fresh module instance
// (delete require.cache) so the in-memory fallback of one test never leaks into the next.
// Run with: node --test
"use strict";

const test = require("node:test");
const assert = require("node:assert");

const PROGRESS_PATH = require.resolve("../../src/static/progress.js");

/** A Map-backed localStorage double. */
function fakeStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    _map: map,
  };
}

/**
 * Load a fresh progress module. Pass a storage double, or `undefined` to simulate an
 * environment where localStorage is unavailable (private mode).
 */
function loadProgress(storage) {
  delete require.cache[PROGRESS_PATH];
  if (storage === undefined) {
    delete globalThis.localStorage;
  } else {
    globalThis.localStorage = storage;
  }
  return require(PROGRESS_PATH);
}

const ISO = "2026-12-11T12:00:00.000Z";

// --- TST-041 — the record holds attempts, correct, last answer and timestamp (REQ-009 AC2) ---

test("TST-041 a question answered twice keeps attempts=2, correct=1, the last answer and an ISO-8601 UTC timestamp", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);

  progress.record("amateurfunk", 12, { answer: 2, correct: false, at: "2026-12-11T12:00:00.000Z" });
  const record = progress.record("amateurfunk", 12, { answer: 1, correct: true, at: "2026-12-11T12:05:00.000Z" });

  const entry = record.questions["12"];
  assert.strictEqual(entry.attempts, 2, "two answers means two attempts");
  assert.strictEqual(entry.correct, 1, "one of the two answers was correct");
  assert.strictEqual(entry.last_answer, 1, "the last answer's option is kept");
  assert.match(entry.last_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/, "an ISO-8601 UTC timestamp");
});

test("TST-041 a match-text answer keeps the typed text as its language-neutral record", () => {
  const progress = loadProgress(fakeStorage());
  const record = progress.record("amateurfunk", 7, { answer: "lima xray", correct: true, at: ISO });
  assert.strictEqual(record.questions["7"].last_answer, "lima xray");
});

test("TST-041 the record is versioned (v = 1)", () => {
  const progress = loadProgress(fakeStorage());
  const record = progress.record("amateurfunk", 1, { answer: 0, correct: true, at: ISO });
  assert.strictEqual(record.v, 1);
});

// --- TST-043 — progress is isolated per exam area (REQ-009 AC4) ---

test("TST-043 progress recorded in one area never appears in another", () => {
  const progress = loadProgress(fakeStorage());

  progress.record("amateurfunk", 1, { answer: 0, correct: true, at: ISO });

  assert.strictEqual(progress.summary("amateurfunk").answered, 1);
  assert.strictEqual(progress.summary("binnenfunk").answered, 0);
  assert.strictEqual(progress.load("binnenfunk").questions["1"], undefined);
});

test("TST-043 each area is stored under its own key", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);

  progress.record("amateurfunk", 1, { answer: 0, correct: true, at: ISO });
  progress.record("binnenfunk", 2, { answer: 3, correct: false, at: ISO });

  assert.ok(storage._map.has("progress:amateurfunk"));
  assert.ok(storage._map.has("progress:binnenfunk"));
  assert.strictEqual(progress.summary("amateurfunk").answered, 1);
  assert.strictEqual(progress.summary("binnenfunk").answered, 1);
});

// --- TST-044 — graceful degradation when storage is unavailable (REQ-009 AC5) ---

test("TST-044 with no localStorage the app still records, in memory, per area", () => {
  const progress = loadProgress(undefined);

  assert.doesNotThrow(() => progress.record("amateurfunk", 5, { answer: 1, correct: true, at: ISO }));
  assert.strictEqual(progress.summary("amateurfunk").answered, 1);
  assert.strictEqual(progress.summary("binnenfunk").answered, 0, "the fallback stays per area");
});

test("TST-044 a write failure (storage full) does not crash and keeps the record in memory", () => {
  const storage = fakeStorage();
  storage.setItem = () => {
    throw new Error("QuotaExceededError");
  };
  const progress = loadProgress(storage);

  assert.doesNotThrow(() => progress.record("amateurfunk", 5, { answer: 1, correct: true, at: ISO }));
  assert.strictEqual(progress.summary("amateurfunk").answered, 1);
});

// --- TST-045 — the untrusted record is validated and the rate is guarded (DES-009, RVW-185) ---

test("TST-045 bad JSON yields the empty record", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);
  storage.setItem("progress:amateurfunk", "{not json");
  assert.deepStrictEqual(progress.load("amateurfunk").questions, {});
});

test("TST-045 a record whose version is not 1 is rejected", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);
  storage.setItem(
    "progress:amateurfunk",
    JSON.stringify({ v: 2, questions: { "1": { attempts: 1, correct: 1 } } }),
  );
  assert.deepStrictEqual(progress.load("amateurfunk").questions, {});
});

test("TST-045 entries with non-numeric or negative counts are dropped", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);
  storage.setItem(
    "progress:amateurfunk",
    JSON.stringify({
      v: 1,
      questions: {
        "1": { attempts: -1, correct: 0 },
        "2": { attempts: "many", correct: 1 },
        "3": { attempts: 1, correct: 1 },
      },
    }),
  );
  const loaded = progress.load("amateurfunk");
  assert.deepStrictEqual(Object.keys(loaded.questions), ["3"], "only the valid entry survives");
});

test("TST-045 summary never divides by zero", () => {
  const progress = loadProgress(fakeStorage());
  const empty = progress.summary("amateurfunk");
  assert.deepStrictEqual(empty, { answered: 0, correct: 0, rate: 0 });
  assert.ok(Number.isFinite(empty.rate), "the rate must be a finite number");
});

test("TST-045 summary counts distinct answered questions and their rate", () => {
  const progress = loadProgress(fakeStorage());
  progress.record("amateurfunk", 1, { answer: 0, correct: true, at: ISO });
  progress.record("amateurfunk", 2, { answer: 1, correct: false, at: ISO });
  progress.record("amateurfunk", 2, { answer: 0, correct: true, at: ISO }); // retried, now correct
  const summary = progress.summary("amateurfunk");
  assert.strictEqual(summary.answered, 2);
  assert.strictEqual(summary.correct, 2);
  assert.strictEqual(summary.rate, 100);
});

// --- TST-051 (behavioural half) — reset removes only the area's key (DEC-024, DES-009) ---

test("TST-051 reset removes only the current area's key", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);
  progress.record("amateurfunk", 1, { answer: 0, correct: true, at: ISO });
  progress.record("binnenfunk", 1, { answer: 0, correct: true, at: ISO });

  progress.reset("amateurfunk");

  assert.strictEqual(storage._map.has("progress:amateurfunk"), false);
  assert.strictEqual(storage._map.has("progress:binnenfunk"), true);
  assert.strictEqual(progress.summary("amateurfunk").answered, 0);
});

// --- Sprint 5 FIX — review findings (RVW-204…330) ---

test("RVW-204 the record keeps the last verdict (last_status), partial included", () => {
  const progress = loadProgress(fakeStorage());
  progress.record("amateurfunk", 3, { answer: "x", correct: false, status: "partial", at: ISO });
  const entry = progress.load("amateurfunk").questions["3"];
  assert.strictEqual(entry.last_status, "partial", "the last verdict is persisted, not derived from correct");
});

test("RVW-206 assess updates the outcome without counting a new attempt", () => {
  const progress = loadProgress(fakeStorage());
  progress.record("amateurfunk", 9, { answer: "x", correct: false, at: ISO }); // submit = one attempt
  progress.assess("amateurfunk", 9, { answer: "x", status: "correct", at: ISO });
  progress.assess("amateurfunk", 9, { answer: "x", status: "partial", at: ISO });

  const entry = progress.load("amateurfunk").questions["9"];
  assert.strictEqual(entry.attempts, 1, "re-assessment never adds an attempt");
  assert.strictEqual(entry.last_status, "partial");
  assert.strictEqual(entry.correct, 0, "a partial self-assessment is not a correct answer");
});

test("RVW-206 assess on an unknown question still counts one attempt", () => {
  const progress = loadProgress(fakeStorage());
  progress.assess("amateurfunk", 9, { answer: "x", status: "correct", at: ISO });
  const entry = progress.load("amateurfunk").questions["9"];
  assert.strictEqual(entry.attempts, 1);
  assert.strictEqual(entry.correct, 1);
});

test("RVW-208 summarize derives the aggregate from a record without a storage read", () => {
  const progress = loadProgress(fakeStorage());
  const record = progress.record("amateurfunk", 1, { answer: 0, correct: true, at: ISO });
  assert.deepStrictEqual(progress.summarize(record), { answered: 1, correct: 1, rate: 100 });
  assert.deepStrictEqual(progress.summarize({ v: 1, questions: {} }), { answered: 0, correct: 0, rate: 0 });
});

test("RVW-220 a __proto__ key in the untrusted record cannot pollute the map's prototype", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);
  storage.setItem(
    "progress:amateurfunk",
    '{"v":1,"questions":{"__proto__":{"attempts":1,"correct":1},"5":{"attempts":1,"correct":0}}}',
  );
  const loaded = progress.load("amateurfunk");
  assert.strictEqual({}.attempts, undefined, "the Object prototype is untouched");
  assert.deepStrictEqual(Object.keys(loaded.questions), ["5"], "the reserved key is dropped");
});

test("RVW-285 malformed records of every shape degrade to the empty record", () => {
  const storage = fakeStorage();
  const progress = loadProgress(storage);
  const cases = [
    null,
    [],
    "a string",
    42,
    { questions: {} }, // no version
    { v: 2, questions: {} },
    { v: 1, questions: [] },
    { v: 1, questions: { "1": null } },
    { v: 1, questions: { "1": [] } },
    { v: 1, questions: { "1": { attempts: 1 } } }, // correct missing
  ];
  for (const value of cases) {
    storage.setItem("progress:amateurfunk", JSON.stringify(value));
    assert.deepStrictEqual(
      progress.summarize(progress.load("amateurfunk")).answered,
      0,
      `expected an empty record for ${JSON.stringify(value)}`,
    );
  }
});

test("TST-042 reset clears the whole area record (all its licence levels at once)", () => {
  const progress = loadProgress(fakeStorage());
  // two questions of different licence levels share the one per-area record.
  progress.record("amateurfunk", 1, { answer: 0, correct: true, at: ISO });
  progress.record("amateurfunk", 2, { answer: 1, correct: false, at: ISO });
  assert.strictEqual(progress.summary("amateurfunk").answered, 2);

  progress.reset("amateurfunk");

  assert.strictEqual(progress.summary("amateurfunk").answered, 0, "every level's progress is cleared");
});
