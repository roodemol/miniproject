// Exam Navigator — pure client-session logic (REQ-005, DES-005).
//
// These functions are deliberately DOM-free: the browser script (src/static/training.js)
// uses them, and they are unit-tested with `node --test` (tests/js/session.test.js) so the
// session behaviour is verified without a browser (S2-002).
(function (root) {
  "use strict";

  /**
   * Fisher–Yates shuffle on a copy of the list.
   * The session order must be fixed once and stay stable, so the input is never mutated.
   * @param {Array} items
   * @returns {Array} a new array with the same elements in a (possibly) different order
   */
  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  /**
   * Evaluate the candidate's selection against a question's answers.
   * @param {Array<{correct: boolean}>} answers — the question's answers (any order)
   * @param {number} chosenIndex — the index of the selected answer
   * @returns {{correctIndex: number, isCorrect: boolean}} the correct answer's index and
   *          whether the chosen answer is that one
   */
  function evaluate(answers, chosenIndex) {
    var correctIndex = answers.findIndex(function (answer) {
      return answer.correct;
    });
    return { correctIndex: correctIndex, isCorrect: chosenIndex === correctIndex };
  }

  /**
   * Advance to the next question, or report that the session is finished.
   * @param {number} index — the current question index
   * @param {number} total — the number of questions in the session
   * @returns {{finished: boolean, index: number}} the next state
   */
  function advance(index, total) {
    var nextIndex = index + 1;
    if (nextIndex >= total) {
      return { finished: true, index: index };
    }
    return { finished: false, index: nextIndex };
  }

  /**
   * Create a fresh sidebar session for a list of questions (REQ-006).
   * Every question starts neutral; the current index starts at the first.
   * @param {Array} questions
   * @returns {{questions: Array, index: number, statuses: Array<string>}}
   */
  function createSession(questions) {
    var list = questions.slice();
    return {
      questions: list,
      index: 0,
      statuses: list.map(function () { return "neutral"; }),
    };
  }

  /**
   * Record the result of an answered question in the sidebar (REQ-006).
   * Returns a new state; the previous one is never mutated.
   * @param {object} state — a state from createSession
   * @param {number} index — the answered question's index
   * @param {boolean} isCorrect
   * @returns {object} the updated state
   */
  function recordAnswer(state, index, isCorrect) {
    return recordResult(state, index, isCorrect ? "correct" : "wrong");
  }

  /**
   * Record a question's status in the sidebar (REQ-006, REQ-007). Any of the four statuses is
   * accepted, so an open-text self-assessment can be stored as "partial" rather than being
   * forced to correct/wrong. Returns a new state; the previous one is never mutated.
   * @param {object} state — a state from createSession
   * @param {number} index — the answered question's index
   * @param {string} status — "neutral" | "correct" | "partial" | "wrong"
   * @returns {object} the updated state
   */
  function recordResult(state, index, status) {
    var statuses = state.statuses.slice();
    if (index >= 0 && index < statuses.length) {
      statuses[index] = status;
    }
    return { questions: state.questions, index: state.index, statuses: statuses };
  }

  /**
   * Move the current question (sidebar jump, REQ-006). Returns a new state; the statuses
   * are left untouched so a jump never changes a result. Out-of-range targets are clamped.
   * @param {object} state — a state from createSession
   * @param {number} index — the target question index
   * @returns {object} the updated state
   */
  function jumpTo(state, index) {
    var target = index;
    if (target < 0) target = 0;
    if (state.statuses.length && target > state.statuses.length - 1) {
      target = state.statuses.length - 1;
    }
    if (state.statuses.length === 0) target = 0;
    return { questions: state.questions, index: target, statuses: state.statuses };
  }

  /**
   * The letter shown for an answer by its position: 0 → "A", 1 → "B", … (REQ-005).
   * Used for the picture-answer alternative text ("Antwort A") and the feedback line, so the
   * "which answer" mapping is defined once (RVW-046).
   * @param {number} index — the answer's position in the question
   * @returns {string} the upper-case letter
   */
  function answerLetter(index) {
    return String.fromCharCode(65 + index);
  }

  /**
   * The visible non-colour marker for a sidebar/status value (REQ-103, RVW-038): a tick for a
   * correct answer, a cross for a wrong one, an "almost equal" glyph for a partial one, and
   * nothing while neutral — so an answered button is distinguishable without relying on its
   * colour.
   * @param {string} status — "neutral" | "correct" | "partial" | "wrong"
   * @returns {string} "\u2713", "\u2248", "\u2717" or ""
   */
  function statusMark(status) {
    if (status === "correct") return "\u2713";
    if (status === "partial") return "\u2248";
    if (status === "wrong") return "\u2717";
    return "";
  }

  /**
   * Normalise a text answer for the match-text comparison (REQ-007, DES-008, OQ-003): Unicode
   * NFD decomposition with the combining marks stripped (diacritics folded), lower-cased,
   * hyphens removed, then whitespace collapsed and trimmed. Both the typed answer and the
   * expected solution go through it, so the rule lives in one place. The steps are linear and
   * non-backtracking (no regex with nested quantifiers) — a pathological paste cannot stall it
   * (RVW-117).
   * @param {string} text
   * @returns {string} the folded form used for the comparison
   */
  function normalizeText(text) {
    var value = String(text == null ? "" : text);
    // decompose (é → e + combining acute), then drop the combining marks (U+0300–U+036F).
    var folded = value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return folded
      .replace(/-/g, "")        // hyphens are ignored ("X-RAY" = "XRAY")
      .toLowerCase()
      .replace(/\s+/g, " ")     // collapse runs of whitespace (incl. NBSP/tabs/newlines)
      .trim();
  }

  /**
   * Whether a typed match-text answer is accepted (REQ-007 AC1/AC2). Both sides are normalised;
   * an empty (or whitespace-only) answer is always wrong.
   * @param {string} answer — what the candidate typed
   * @param {string} solution — the expected solution
   * @returns {boolean}
   */
  function matchTextCorrect(answer, solution) {
    var typed = normalizeText(answer);
    if (!typed) return false;
    return typed === normalizeText(solution);
  }

  /**
   * Map an open-text self-assessment to a sidebar status (REQ-007 AC3/AC4, DES-008). There is
   * no scoring: the candidate's choice is recorded as-is, and "partial" counts as not correct.
   * An unexpected or missing choice is treated as wrong rather than silently as correct.
   * @param {string} choice — "correct" | "partial" | "wrong"
   * @returns {string} "correct" | "partial" | "wrong"
   */
  function assessmentStatus(choice) {
    if (choice === "correct") return "correct";
    if (choice === "partial") return "partial";
    return "wrong";
  }

  /**
   * The expected solution text of a non-mcsa question, in the requested UI language
   * (REQ-007 AC2/AC3): the language's text, else the other language, else an em dash when the
   * catalogue has none. This is a DOM-free decision, so it is unit-tested here (RVW-135).
   * @param {object} question — a match-text / open-text question (may carry `solution`)
   * @param {string} lang — "fr" | "de" (any other value falls back to the DE-first preference)
   * @returns {string} the solution text to reveal, never empty (em dash when the catalogue has none)
   */
  function solutionText(question, lang) {
    var solution = (question && question.solution) || {};
    var text = lang === "fr"
      ? (solution.text_fr || solution.text_de)
      : (solution.text_de || solution.text_fr);
    return text || "\u2014";
  }

  /**
   * The match-text verdict of a recorded answer (REQ-007 AC2): "correct" or "wrong". DOM-free,
   * so the DOM layer only maps it to the right label/class. An absent record counts as wrong.
   * @param {object} recorded — the recorded result ({correct: boolean}) or undefined
   * @returns {string} "correct" | "wrong"
   */
  function matchVerdict(recorded) {
    return recorded && recorded.correct ? "correct" : "wrong";
  }

  /**
   * The i18n label key of an open-text self-assessment, shown as feedback (REQ-007 AC4). DOM-free,
   * so the DOM layer only looks the key up. An unexpected / missing choice is treated as wrong.
   * @param {string} status — "correct" | "partial" | "wrong"
   * @returns {string} "assess_correct" | "assess_partial" | "assess_wrong"
   */
  function assessmentFeedbackLabel(status) {
    if (status === "correct") return "assess_correct";
    if (status === "partial") return "assess_partial";
    return "assess_wrong";
  }

  /**
   * Union the per-type question lists fetched from the API into one session list (REQ-006 AC1,
   * REQ-007 AC5). Order is preserved: the lists are concatenated as given, so a type cannot be
   * dropped and the session order follows the fetch order. DOM-free (RVW-136).
   * @param {Array<Array>} lists — one question list per requested type
   * @returns {Array} every question of every list, concatenated in order
   */
  function mergeQuestions(lists) {
    return (lists || []).reduce(function (all, list) {
      return all.concat(list || []);
    }, []);
  }

  /**
   * The renderer key for a question type (REQ-007 AC5): the DOM layer maps it to the matching
   * answering interaction. An unknown type falls back to "mcsa". DOM-free (RVW-136).
   * @param {string} type — "mcsa" | "match-text" | "open-text"
   * @returns {string} "mcsa" | "match-text" | "open-text"
   */
  function rendererFor(type) {
    if (type === "match-text") return "match-text";
    if (type === "open-text") return "open-text";
    return "mcsa";
  }

  /**
   * The text of a catalogue field in the chosen UI language, falling back to the other available
   * language of the exam area when the chosen one is missing (REQ-010 AC3). DOM-free, so the
   * runtime FR ⇄ DE re-render is unit-tested here (DES-010).
   * @param {string} textFr
   * @param {string} textDe
   * @param {string} lang — "fr" | "de"
   * @returns {string} the chosen language's text, the other language's text, or "" if both are empty
   */
  function pickText(textFr, textDe, lang) {
    var chosen = lang === "fr" ? textFr : textDe;
    var other = lang === "fr" ? textDe : textFr;
    if (chosen) return chosen;
    if (other) return other;
    return "";
  }

  /**
   * Constrain a requested language to the supported enum {fr, de}, defaulting otherwise
   * (REQ-010, RVW-188): a stored preference outside the enum is never trusted.
   * @param {*} requested
   * @param {string} fallback — "fr" | "de"
   * @returns {string} "fr" | "de"
   */
  function resolveLanguage(requested, fallback) {
    if (requested === "fr" || requested === "de") return requested;
    return fallback === "fr" ? "fr" : "de";
  }

  /**
   * The session state after a language switch: a pure re-render decision that preserves the
   * question index, the sidebar statuses and the recorded answers (REQ-010 AC2). The previous
   * state is never mutated. DOM-free, so the "switch preserves the session" rule is unit-tested.
   * @param {object} state — a session state (createSession / recordResult)
   * @param {string} lang — "fr" | "de"
   * @returns {object} the same session with the new language attached
   */
  function switchLanguage(state, lang) {
    return {
      questions: state.questions,
      index: state.index,
      statuses: state.statuses,
      results: state.results,
      lang: lang,
    };
  }

  var api = { shuffle: shuffle, evaluate: evaluate, advance: advance, createSession: createSession, recordAnswer: recordAnswer, recordResult: recordResult, jumpTo: jumpTo, answerLetter: answerLetter, statusMark: statusMark, normalizeText: normalizeText, matchTextCorrect: matchTextCorrect, assessmentStatus: assessmentStatus, solutionText: solutionText, matchVerdict: matchVerdict, assessmentFeedbackLabel: assessmentFeedbackLabel, mergeQuestions: mergeQuestions, rendererFor: rendererFor, pickText: pickText, resolveLanguage: resolveLanguage, switchLanguage: switchLanguage };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api; // Node (unit tests)
  }
  root.TrainingSession = api; // browser
})(typeof globalThis !== "undefined" ? globalThis : this);
