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
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && Math.floor(value) === value;
  }

  // Keys that would pollute an object's prototype if assigned from the untrusted record
  // (OWASP A08, RVW-220). Checked as an array so `__proto__` is a real entry, not a prototype set.
  var RESERVED_KEYS = ["__proto__", "constructor", "prototype"];

  /** Whether a record key is reserved and must never be assigned into the questions map. */
  function isReservedKey(key) {
    return RESERVED_KEYS.indexOf(key) !== -1;
  }

  /** A shallow, independent copy of a record (so callers cannot mutate the fallback store). */
  function clone(record) {
    var questions = {};
    Object.keys(record.questions).forEach(function (qn) {
      if (isReservedKey(qn)) return;
      var entry = record.questions[qn];
      questions[qn] = {
        attempts: entry.attempts,
        correct: entry.correct,
        last_at: entry.last_at,
        last_answer: entry.last_answer,
        last_status: entry.last_status,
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
      if (isReservedKey(qn)) return;
      var entry = source[qn];
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) return;
      if (!isCount(entry.attempts) || !isCount(entry.correct)) return;
      var clean = { attempts: entry.attempts, correct: entry.correct };
      if (typeof entry.last_at === "string") clean.last_at = entry.last_at;
      if (typeof entry.last_answer === "string" || typeof entry.last_answer === "number") {
        clean.last_answer = entry.last_answer;
      }
      if (typeof entry.last_status === "string") clean.last_status = entry.last_status;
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
   * Upsert one question's record: attempts += 1, correct += 1 when correct, set last_at,
   * last_answer and last_status. `answer` is language-neutral — the answer's catalogue position
   * for mcsa, the typed text otherwise (REQ-009 AC2). Concurrent tabs are out of scope: the
   * record is read-modify-written within one tab (RVW-324).
   * @param {string} area
   * @param {number} qn — the question number
   * @param {{answer: (number|string), correct: boolean, status?: string, at: string}} entry
   * @returns {{v:number, questions:object}} the updated record
   */
  function record(area, qn, entry) {
    var current = load(area);
    var id = String(qn);
    if (isReservedKey(id)) return current;
    var previous = current.questions[id] || { attempts: 0, correct: 0 };
    var updated = {
      attempts: previous.attempts + 1,
      correct: previous.correct + (entry && entry.correct ? 1 : 0),
    };
    if (entry && entry.at) updated.last_at = entry.at;
    if (entry && entry.answer !== undefined) updated.last_answer = entry.answer;
    if (entry && typeof entry.status === "string") updated.last_status = entry.status;
    current.questions[id] = updated;
    save(area, current);
    return current;
  }

  /**
   * Update one question's outcome **without** counting a new attempt (RVW-206): the open-text
   * self-assessment is recorded once at submit, and re-assessment only changes its outcome
   * (`last_status`, and whether the question counts as correct). Concurrent tabs are out of
   * scope (RVW-324).
   * @param {string} area
   * @param {number} qn — the question number
   * @param {{answer: (number|string), status: string, at: string}} entry
   * @returns {{v:number, questions:object}} the updated record
   */
  function assess(area, qn, entry) {
    var current = load(area);
    var id = String(qn);
    if (isReservedKey(id)) return current;
    var previous = current.questions[id] || { attempts: 0, correct: 0 };
    var status = entry && entry.status;
    var updated = {
      attempts: Math.max(previous.attempts, 1),
      correct: status === "correct" ? 1 : 0,
    };
    if (entry && entry.at) updated.last_at = entry.at;
    if (entry && entry.answer !== undefined) updated.last_answer = entry.answer;
    if (typeof status === "string") updated.last_status = status;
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
   * The aggregate of a record: distinct answered questions, distinct questions answered
   * correctly at least once, and the rate (guarded against a zero denominator). Pure, so a
   * caller that already holds the record avoids a second storage read (RVW-208).
   * @param {{questions:object}} record
   * @returns {{answered:number, correct:number, rate:number}}
   */
  function summarize(record) {
    var questions = (record && record.questions) || {};
    var answered = 0;
    var correct = 0;
    Object.keys(questions).forEach(function (qn) {
      answered += 1;
      if (questions[qn].correct > 0) correct += 1;
    });
    var rate = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    return { answered: answered, correct: correct, rate: rate };
  }

  /**
   * The aggregate shown by the summary line, read from the area's record.
   * @param {string} area
   * @returns {{answered:number, correct:number, rate:number}}
   */
  function summary(area) {
    return summarize(load(area));
  }

  // Public contract (DES-009): load / record / assess / reset / summary / summarize.
  var api = {
    load: load,
    record: record,
    assess: assess,
    reset: reset,
    summary: summary,
    summarize: summarize,
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api; // Node (unit tests)
  }
  root.Progress = api; // browser
})(typeof globalThis !== "undefined" ? globalThis : this);
