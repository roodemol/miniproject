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

  var api = { shuffle: shuffle, evaluate: evaluate, advance: advance };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api; // Node (unit tests)
  }
  root.TrainingSession = api; // browser
})(typeof globalThis !== "undefined" ? globalThis : this);
