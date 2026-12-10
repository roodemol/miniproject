// Exam Navigator — client-side mcsa training session (REQ-005, DES-005).
//
// Fetches the level's mcsa questions from the JSON questions API, shuffles the session once,
// renders one question at a time with its answers shuffled once, and drives the
// select → submit → green/red feedback (not colour-only) → next flow. Vanilla JS, no build step.
//
// The DOM-free session logic lives in src/static/session.js and is unit-tested with
// `node --test` (tests/js/session.test.js), so this file only wires that logic to the page.
// The session survives a page reload (e.g. a FR/DE language switch) via sessionStorage (S2-005).
(function () {
  "use strict";

  var app = document.getElementById("training-app");
  if (!app) return;

  var session = window.TrainingSession;
  var level = app.dataset.level;
  var api = app.dataset.api || "/api/questions";
  var uiLang = app.dataset.lang || "de";
  var labels = JSON.parse(document.getElementById("training-labels").textContent);
  var storageKey = "training-session:" + level;

  var statusEl = document.getElementById("training-status");
  var progressEl = document.getElementById("progress");
  var questionEl = document.getElementById("question-container");
  var answersEl = document.getElementById("answers");
  var feedbackEl = document.getElementById("feedback");
  var submitBtn = document.getElementById("submit-btn");
  var nextBtn = document.getElementById("next-btn");
  var retryBtn = document.getElementById("retry-btn");
  var sidebarEl = document.getElementById("question-sidebar");

  // The chosen topic categories (REQ-006): from the page URL, or remembered across a reload
  // (e.g. a FR/DE language switch, which drops the query string) via sessionStorage.
  var catKey = "training-categories:" + level;
  var categories = (app.dataset.categories || "").split(",").filter(Boolean);
  if (!categories.length) {
    try { categories = JSON.parse(window.sessionStorage.getItem(catKey) || "[]"); } catch (error) { categories = []; }
  } else {
    try { window.sessionStorage.setItem(catKey, JSON.stringify(categories)); } catch (error) { /* ignore */ }
  }

  var questions = [];
  var statuses = []; // per-question status: "neutral" | "correct" | "wrong" (REQ-006)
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

  /** Persist the session (question order + current index) so a reload keeps it (S2-005). */
  function saveSession() {
    try {
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({ order: questions.map(function (q) { return q.number; }), index: index })
      );
    } catch (error) {
      /* sessionStorage may be unavailable (private mode) — the session simply restarts */
    }
  }

  /**
   * Order the fetched questions: reuse the stored session order + index when it is complete,
   * otherwise shuffle once (the session order must stay stable across a language switch).
   * @param {Array} fetched — the questions returned by the API
   * @returns {Array} the ordered questions
   */
  function orderSession(fetched) {
    var saved = null;
    try {
      saved = JSON.parse(window.sessionStorage.getItem(storageKey) || "null");
    } catch (error) {
      saved = null;
    }
    if (saved && Array.isArray(saved.order) && saved.order.length === fetched.length) {
      var byNumber = {};
      fetched.forEach(function (q) { byNumber[q.number] = q; });
      var ordered = saved.order.map(function (n) { return byNumber[n]; }).filter(Boolean);
      if (ordered.length === fetched.length) {
        index = Math.max(0, Math.min(saved.index || 0, ordered.length - 1));
        return ordered;
      }
    }
    index = 0;
    return session.shuffle(fetched);
  }

  /**
   * Build the question sidebar (REQ-006): one numbered button per session question. The
   * buttons carry their status as text in the aria-label, never colour alone (REQ-103).
   */
  function renderSidebar() {
    if (!sidebarEl) return;
    sidebarEl.textContent = "";
    questions.forEach(function (question, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sidebar-item";
      button.dataset.index = String(i);
      button.textContent = String(i + 1);
      button.addEventListener("click", function () { jump(i); });
      sidebarEl.appendChild(button);
    });
    updateSidebar();
  }

  /** The accessible label of a sidebar button: "Frage 3, richtig" (status in words, not colour). */
  function sidebarLabel(i) {
    var word = statuses[i] === "correct" ? labels.status_correct
      : statuses[i] === "wrong" ? labels.status_wrong
        : labels.status_neutral;
    return labels.question_word + " " + (i + 1) + ", " + word;
  }

  /** Repaint the sidebar: each button shows its status; the current question is marked. */
  function updateSidebar() {
    if (!sidebarEl) return;
    sidebarEl.querySelectorAll(".sidebar-item").forEach(function (button) {
      var i = Number(button.dataset.index);
      button.classList.toggle("is-correct", statuses[i] === "correct");
      button.classList.toggle("is-wrong", statuses[i] === "wrong");
      button.classList.toggle("is-current", i === index);
      if (i === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.setAttribute("aria-label", sidebarLabel(i));
    });
  }

  /** Jump to a question from the sidebar (REQ-006); the statuses are left untouched. */
  function jump(target) {
    var next = session.jumpTo({ questions: questions, index: index, statuses: statuses }, target);
    if (next.index === index) return;
    index = next.index;
    renderQuestion();
  }

  /**
   * Render the current question: its text, its optional figure and its answers, and reset
   * the per-question state (selection, feedback, which button is shown). Moves focus to the
   * question so a keyboard user does not re-tab through the header each question (S2-010).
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
    heading.tabIndex = -1;
    heading.textContent = pick(question.text_fr, question.text_de);
    questionEl.appendChild(heading);
    if (question.figure_url) {
      var figure = document.createElement("img");
      figure.className = "question-figure";
      figure.src = question.figure_url;
      figure.alt = labels.figure_alt;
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
      if (answer.image_url) {
        // Picture answer (REQ-005, TASK-015): show the image with a lettered alternative text
        // ("Antwort A".."D"), so a screen reader announces it.
        var image = document.createElement("img");
        image.className = "answer-figure";
        image.src = answer.image_url;
        image.alt = labels.answer_word + " " + String.fromCharCode(65 + i);
        span.appendChild(image);
      } else {
        span.textContent = pick(answer.text_fr, answer.text_de);
      }

      row.appendChild(input);
      row.appendChild(span);
      answersEl.appendChild(row);
    });

    heading.focus();
    saveSession();
    updateSidebar();
  }

  /**
   * Add a non-colour cue to an answer row (S2-012): a visible ✓/✗ badge plus a
   * visually-hidden label, so the correct/wrong rows are not distinguished by colour alone.
   */
  function markRow(row, symbol, text) {
    var badge = document.createElement("span");
    badge.className = "row-badge";
    badge.setAttribute("aria-hidden", "true");
    badge.textContent = symbol;
    var spoken = document.createElement("span");
    spoken.className = "visually-hidden";
    spoken.textContent = text;
    row.appendChild(badge);
    row.appendChild(spoken);
  }

  /**
   * Evaluate the candidate's selection: colour the rows (correct green, a wrong choice red),
   * add the non-colour row cues, write the result line and reveal the correct answer.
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
      if (i === result.correctIndex) {
        row.classList.add("correct");
        markRow(row, "\u2713", labels.correct);
      }
      if (i === chosenIndex && !result.isCorrect) {
        row.classList.add("wrong");
        markRow(row, "\u2717", labels.wrong);
      }
    });

    if (result.isCorrect) {
      feedbackEl.textContent = "\u2705 " + labels.correct;
      feedbackEl.classList.add("is-correct");
    } else {
      var correct = question.answers[result.correctIndex];
      var correctText = correct.image_url
        ? labels.answer_word + " " + String.fromCharCode(65 + result.correctIndex)
        : pick(correct.text_fr, correct.text_de);
      feedbackEl.textContent =
        "\u274C " + labels.wrong + " — " + labels.correct_answer + ": " + correctText;
      feedbackEl.classList.add("is-wrong");
    }

    statuses = session.recordAnswer(
      { questions: questions, index: index, statuses: statuses }, index, result.isCorrect
    ).statuses;
    updateSidebar();

    submitBtn.hidden = true;
    nextBtn.hidden = false;
    nextBtn.focus();
  }

  /** Show the end-of-session state in the live region so it is announced (S2-010). */
  function showFinished() {
    progressEl.textContent = "";
    answersEl.textContent = "";
    questionEl.textContent = "";
    submitBtn.hidden = true;
    nextBtn.hidden = true;
    feedbackEl.className = "feedback";
    feedbackEl.textContent = labels.finished;
    saveSession();
  }

  /** Show an empty state distinct from "finished": the level has no questions (S2-011). */
  function showEmpty() {
    progressEl.textContent = "";
    answersEl.textContent = "";
    questionEl.textContent = "";
    if (sidebarEl) sidebarEl.textContent = "";
    submitBtn.hidden = true;
    nextBtn.hidden = true;
    feedbackEl.className = "feedback";
    feedbackEl.textContent = labels.empty;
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

  /** Show a recoverable load error: a live message and a retry button (S2-011). */
  function showError() {
    statusEl.hidden = false;
    statusEl.textContent = labels.error;
    if (retryBtn) retryBtn.hidden = false;
  }

  /** Fetch the level's mcsa questions, order them (stored or shuffled), and start the session. */
  function load() {
    statusEl.hidden = false;
    statusEl.textContent = labels.loading;
    if (retryBtn) retryBtn.hidden = true;
    var url = api + "?level=" + encodeURIComponent(level) + "&type=mcsa";
    categories.forEach(function (c) { url += "&category=" + encodeURIComponent(c); });
    fetch(url, { headers: { Accept: "application/json" } })
      .then(function (resp) {
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        return resp.json();
      })
      .then(function (body) {
        statusEl.hidden = true;
        var fetched = (body.questions || []).map(function (question) {
          // Shuffle each question's answers once, at session start.
          return Object.assign({}, question, { answers: session.shuffle(question.answers || []) });
        });
        questions = orderSession(fetched);
        if (!questions.length) {
          showEmpty();
          return;
        }
        statuses = questions.map(function () { return "neutral"; });
        renderSidebar();
        renderQuestion();
      })
      .catch(function (error) {
        showError();
        if (window.console) window.console.error("training session load failed:", error);
      });
  }

  submitBtn.addEventListener("click", submit);
  nextBtn.addEventListener("click", next);
  if (retryBtn) retryBtn.addEventListener("click", load);
  load();
})();
