// Exam Navigator — client-side mcsa training session (REQ-005, DES-005).
//
// Fetches the level's mcsa questions from the JSON questions API, shuffles the session once,
// renders one question at a time with its answers shuffled once, and drives the
// select → submit → green/red feedback (not colour-only) → next flow. Vanilla JS, no build step.
//
// The DOM-free session logic lives in src/static/session.js and is unit-tested with
// `node --test` (tests/js/session.test.js), so this file only wires that logic to the page.
(function () {
  "use strict";

  var app = document.getElementById("training-app");
  if (!app) return;

  var session = window.TrainingSession;
  var level = app.dataset.level;
  var api = app.dataset.api || "/api/questions";
  var uiLang = app.dataset.lang || "de";
  var labels = JSON.parse(document.getElementById("training-labels").textContent);

  var statusEl = document.getElementById("training-status");
  var progressEl = document.getElementById("progress");
  var questionEl = document.getElementById("question-container");
  var answersEl = document.getElementById("answers");
  var feedbackEl = document.getElementById("feedback");
  var submitBtn = document.getElementById("submit-btn");
  var nextBtn = document.getElementById("next-btn");

  var questions = [];
  var index = 0;
  var selection = null; // the selected radio input
  var submitted = false;

  /**
   * Pick the text of the active UI language.
   * @param {string} textFr
   * @param {string} textDe
   * @returns {string} the FR text in French UI, the DE text otherwise (falling back)
   */
  function pick(textFr, textDe) {
    return uiLang === "fr" ? (textFr || textDe) : (textDe || textFr);
  }

  /**
   * Render the current question: its text, its optional figure and its answers, and reset
   * the per-question state (selection, feedback, which button is shown).
   * @returns {void}
   */
  function renderQuestion() {
    var question = questions[index];
    selection = null;
    submitted = false;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    submitBtn.disabled = true;
    submitBtn.hidden = false;
    nextBtn.hidden = true;
    progressEl.textContent =
      labels.question_word + " " + (index + 1) + " " + labels.of_word + " " + questions.length;

    questionEl.textContent = "";
    var heading = document.createElement("p");
    heading.className = "question-text";
    heading.textContent = pick(question.text_fr, question.text_de);
    questionEl.appendChild(heading);
    if (question.figure_url) {
      var figure = document.createElement("img");
      figure.className = "question-figure";
      figure.src = question.figure_url;
      figure.alt = "";
      questionEl.appendChild(figure);
    }

    answersEl.textContent = "";
    question.answers.forEach(function (answer, i) {
      var row = document.createElement("label");
      row.className = "answer-row";
      row.dataset.index = String(i);

      var input = document.createElement("input");
      input.type = "radio";
      input.name = "answer";
      input.value = String(i);
      input.addEventListener("change", function () {
        if (submitted) return;
        selection = input;
        submitBtn.disabled = false;
      });

      var span = document.createElement("span");
      span.className = "answer-text";
      span.textContent = pick(answer.text_fr, answer.text_de);

      row.appendChild(input);
      row.appendChild(span);
      answersEl.appendChild(row);
    });
  }

  /**
   * Evaluate the candidate's selection: colour the rows (correct green, a wrong choice red),
   * write the result line and reveal the correct answer when wrong.
   * @returns {void}
   */
  function submit() {
    if (submitted || !selection) return;
    submitted = true;

    var question = questions[index];
    var chosenIndex = Number(selection.value);
    var result = session.evaluate(question.answers, chosenIndex);

    answersEl.querySelectorAll(".answer-row").forEach(function (row) {
      row.querySelector("input").disabled = true;
      var i = Number(row.dataset.index);
      if (i === result.correctIndex) row.classList.add("correct");
      if (i === chosenIndex && !result.isCorrect) row.classList.add("wrong");
    });

    if (result.isCorrect) {
      feedbackEl.textContent = "\u2705 " + labels.correct;
      feedbackEl.classList.add("is-correct");
    } else {
      var correctText = pick(
        question.answers[result.correctIndex].text_fr,
        question.answers[result.correctIndex].text_de
      );
      feedbackEl.textContent =
        "\u274C " + labels.wrong + " — " + labels.correct_answer + ": " + correctText;
      feedbackEl.classList.add("is-wrong");
    }

    submitBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.focus();
  }

  /** Show the end-of-session state (no more questions). */
  function showFinished() {
    progressEl.textContent = "";
    answersEl.textContent = "";
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    questionEl.textContent = labels.finished;
    submitBtn.hidden = true;
    nextBtn.hidden = true;
  }

  /** Advance to the next question, or finish the session. */
  function next() {
    var state = session.advance(index, questions.length);
    if (state.finished) {
      showFinished();
      return;
    }
    index = state.index;
    renderQuestion();
  }

  /** Fetch the level's mcsa questions, shuffle them once, and start the session. */
  function load() {
    var url = api + "?level=" + encodeURIComponent(level) + "&type=mcsa";
    fetch(url, { headers: { Accept: "application/json" } })
      .then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.json();
      })
      .then(function (body) {
        // Shuffle the questions AND each question's answers once, at session start.
        questions = session.shuffle(body.questions || []).map(function (question) {
          return Object.assign({}, question, { answers: session.shuffle(question.answers || []) });
        });
        statusEl.hidden = true;
        if (!questions.length) {
          showFinished();
          return;
        }
        renderQuestion();
      })
      .catch(function (error) {
        statusEl.hidden = false;
        statusEl.textContent = labels.error;
        if (window.console) window.console.error("training session load failed:", error);
      });
  }

  submitBtn.addEventListener("click", submit);
  nextBtn.addEventListener("click", next);
  load();
})();
