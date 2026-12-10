// Exam Navigator — client-side mcsa training session (REQ-005, DES-005).
// Fetches the level's mcsa questions from the JSON questions API, shuffles the session once,
// renders one question at a time with its answers shuffled once, and drives the
// select → submit → green/red feedback (not colour-only) → next flow. Vanilla JS, no build step.
(function () {
  "use strict";

  var app = document.getElementById("training-app");
  if (!app) return;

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

  // Pick the FR text in French UI, the DE text otherwise (the app default is German).
  function pick(textFr, textDe) {
    return uiLang === "fr" ? (textFr || textDe) : (textDe || textFr);
  }

  // Fisher–Yates shuffle on a copy (the session order must be fixed once and stay stable).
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

  function submit() {
    if (submitted || !selection) return;
    submitted = true;

    var question = questions[index];
    var chosenIndex = Number(selection.value);
    var chosen = question.answers[chosenIndex];
    var correctIndex = question.answers.findIndex(function (a) {
      return a.correct;
    });

    answersEl.querySelectorAll(".answer-row").forEach(function (row) {
      row.querySelector("input").disabled = true;
      var i = Number(row.dataset.index);
      if (i === correctIndex) row.classList.add("correct");
      if (i === chosenIndex && !chosen.correct) row.classList.add("wrong");
    });

    if (chosen.correct) {
      feedbackEl.textContent = "\u2705 " + labels.correct;
      feedbackEl.classList.add("is-correct");
    } else {
      var correctText = pick(
        question.answers[correctIndex].text_fr,
        question.answers[correctIndex].text_de
      );
      feedbackEl.textContent =
        "\u274C " + labels.wrong + " — " + labels.correct_answer + ": " + correctText;
      feedbackEl.classList.add("is-wrong");
    }

    submitBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.focus();
  }

  function showFinished() {
    progressEl.textContent = "";
    answersEl.textContent = "";
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    questionEl.textContent = labels.finished;
    submitBtn.hidden = true;
    nextBtn.hidden = true;
  }

  function next() {
    index += 1;
    if (index >= questions.length) {
      showFinished();
      return;
    }
    renderQuestion();
  }

  function load() {
    var url = api + "?level=" + encodeURIComponent(level) + "&type=mcsa";
    fetch(url, { headers: { Accept: "application/json" } })
      .then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.json();
      })
      .then(function (body) {
        // Shuffle the questions AND each question's answers once, at session start.
        questions = shuffle(body.questions || []).map(function (question) {
          return Object.assign({}, question, { answers: shuffle(question.answers || []) });
        });
        statusEl.hidden = true;
        if (!questions.length) {
          showFinished();
          return;
        }
        renderQuestion();
      })
      .catch(function () {
        statusEl.hidden = false;
        statusEl.textContent = labels.error;
      });
  }

  submitBtn.addEventListener("click", submit);
  nextBtn.addEventListener("click", next);
  load();
})();
