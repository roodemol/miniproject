// Exam Navigator — DOM-free learning-progress store (REQ-009, DES-009).
//
// Persists per-question progress per exam area in localStorage under a single key per area
// (`progress:<area>`), as a versioned record `{v:1, questions:{<qn>:{attempts, correct, last_at,
// last_answer}}}`. It is deliberately DOM-free so it is unit-tested with `node --test`
// (tests/js/progress.test.js) and reused by the training page (src/static/training.js).
//
// The stored value is UNTRUSTED (client-writable, OWASP A08): load() parses inside try/catch,
// requires v === 1 and a plain-object `questions`, and drops entries whose attempts/correct are
// not finite non-negative integers (RVW-185). Every localStorage access is wrapped; on failure
// the module falls back to an in-memory record keyed PER AREA, so areas never mix (RVW-187).
// reset() removes exactly one key — never a prefix scan (RVW-186).
(function (root) {
  "use strict";

  var VERSION = 1;
  var PREFIX = "progress:";
  var memory = {}; // per-area fallback when localStorage is unavailable or a write fails

  /**
   * The single storage key of an exam area.
   * @param {string} area — the exam area id (server-validated, e.g. "amateurfunk")
   * @returns {string} "progress:<area>"
   */
  function key(area) {
    return PREFIX + area;
  }

  /** The localStorage object, or null when it is unavailable (private mode, disabled). */
  function storage() {
    try {
      return root.localStorage || null;
    } catch (error) {
      return null;
    }
  }

  /** A fresh, empty, versioned record. */
  function emptyRecord() {
    return { v: VERSION, questions: {} };
  }

  /** A finite, non-negative integer (the only counts the record accepts). */
  function isCount(value) {
    return typeof value === "number" && isFinite(value) && value >= 0 && Math.floor(value) === value;
  }

  /** A shallow, independent copy of a record (so callers cannot mutate the fallback store). */
  function clone(record) {
    var questions = {};
    Object.keys(record.questions).forEach(function (qn) {
      var entry = record.questions[qn];
      questions[qn] = {
        attempts: entry.attempts,
        correct: entry.correct,
        last_at: entry.last_at,
        last_answer: entry.last_answer,
      };
    });
    return { v: VERSION, questions: questions };
  }

  /**
   * Validate a parsed value as a v1 record, dropping anything that is not a well-formed entry.
   * @param {*} raw — the parsed localStorage value (untrusted)
   * @returns {object|null} a clean record, or null when the shape/version is wrong
   */
  function sanitize(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (raw.v !== VERSION) return null;
    var source = raw.questions;
    if (!source || typeof source !== "object" || Array.isArray(source)) return null;
    var questions = {};
    Object.keys(source).forEach(function (qn) {
      var entry = source[qn];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) return;
      if (!isCount(entry.attempts) || !isCount(entry.correct)) return;
      var clean = { attempts: entry.attempts, correct: entry.correct };
      if (typeof entry.last_at === "string") clean.last_at = entry.last_at;
      if (typeof entry.last_answer === "string" || typeof entry.last_answer === "number") {
        clean.last_answer = entry.last_answer;
      }
      questions[qn] = clean;
    });
    return { v: VERSION, questions: questions };
  }

  /**
   * The area's record, or an empty record when none exists / storage is unavailable.
   * @param {string} area
   * @returns {{v:number, questions:object}}
   */
  function load(area) {
    if (Object.prototype.hasOwnProperty.call(memory, area)) return clone(memory[area]);
    var store = storage();
    if (!store) return emptyRecord();
    var raw;
    try {
      raw = store.getItem(key(area));
    } catch (error) {
      return emptyRecord();
    }
    if (raw == null) return emptyRecord();
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      return emptyRecord();
    }
    return sanitize(parsed) || emptyRecord();
  }

  /** Persist a record, falling back to the per-area in-memory store on any storage failure. */
  function save(area, record) {
    var store = storage();
    if (!store) {
      memory[area] = clone(record);
      return;
    }
    try {
      store.setItem(key(area), JSON.stringify(record));
      delete memory[area];
    } catch (error) {
      memory[area] = clone(record);
    }
  }

  /**
   * Upsert one question's record: attempts += 1, correct += 1 when correct, set last_at and
   * last_answer. `answer` is language-neutral — the answer's position for mcsa, the typed text
   * otherwise (REQ-009 AC2).
   * @param {string} area
   * @param {number} qn — the question number
   * @param {{answer: (number|string), correct: boolean, at: string}} entry
   * @returns {{v:number, questions:object}} the updated record
   */
  function record(area, qn, entry) {
    var current = load(area);
    var id = String(qn);
    var previous = current.questions[id] || { attempts: 0, correct: 0 };
    var updated = {
      attempts: previous.attempts + 1,
      correct: previous.correct + (entry && entry.correct ? 1 : 0),
    };
    if (entry && entry.at) updated.last_at = entry.at;
    if (entry && entry.answer !== undefined) updated.last_answer = entry.answer;
    current.questions[id] = updated;
    save(area, current);
    return current;
  }

  /**
   * Remove the area's progress. A single removeItem of that area's key — never a prefix scan
   * (RVW-186).
   * @param {string} area
   */
  function reset(area) {
    var store = storage();
    if (store) {
      try {
        store.removeItem(key(area));
      } catch (error) {
        /* a failing remove is a no-op for the caller — the fallback below still clears */
      }
    }
    delete memory[area];
  }

  /**
   * The aggregate shown by the summary line: distinct answered questions, distinct questions
   * answered correctly at least once, and the rate (guarded against a zero denominator).
   * @param {string} area
   * @returns {{answered:number, correct:number, rate:number}}
   */
  function summary(area) {
    var questions = load(area).questions;
    var answered = 0;
    var correct = 0;
    Object.keys(questions).forEach(function (qn) {
      answered += 1;
      if (questions[qn].correct > 0) correct += 1;
    });
    var rate = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return { answered: answered, correct: correct, rate: rate };
  }

  var api = {
    load: load,
    record: record,
    reset: reset,
    summary: summary,
    key: key,
    VERSION: VERSION,
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api; // Node (unit tests)
  }
  root.Progress = api; // browser
})(typeof globalThis !== "undefined" ? globalThis : this);
