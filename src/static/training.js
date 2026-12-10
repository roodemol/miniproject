// Exam Navigator — client-side mcsa training session (REQ-005, DES-005).
//
// Fetches the level's mcsa questions from the JSON questions API, shuffles the session once,
// renders one question at a time with its answers shuffled once, and drives the
// select → submit → green/red feedback (not colour-only) → next flow. Vanilla JS, no build step.
//
// The DOM-free session logic lives in src/static/session.js and is unit-tested with
// `node --test` (tests/js/session.test.js), so this file only wires that logic to the page.
// The session survives a page reload (e.g. a FR/DE language switch) via sessionStorage: the
// question order, the current index, the sidebar statuses and the answer order are persisted
// (S2-005, RVW-042). The chosen topic categories travel in the page URL, and the language
// switch preserves the query string, so no category needs to be remembered separately (RVW-037).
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

  // The chosen topic categories (REQ-006) come from the page URL only. The language switch
  // preserves the query string (base.html), so the choice survives it; an entry with no
  // category (the levels page, or "all topics") is a deliberate unrestricted session, never
  // a stale filter (RVW-037). Any category key stored by an older version is dropped.
  var categories = (app.dataset.categories || "").split(",").filter(Boolean);
  try { window.sessionStorage.removeItem("training-categories:" + level); } catch (error) { /* ignore */ }

  var questions = [];
  var statuses = []; // per-question status: "neutral" | "correct" | "wrong" (REQ-006)
  var results = {};  // index → { chosen } for answered questions, so a revisit keeps its result (RVW-039)
  var answerOrders = {}; // question number → the answer index order shown, so a reload keeps it (RVW-042)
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

  /** Persist the session so a reload keeps its order, index, sidebar statuses and answer order. */
  function saveSession() {
    try {
      window.sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          order: questions.map(function (q) { return q.number; }),
          index: index,
          statuses: statuses,
          results: results,
          answerOrders: answerOrders,
        })
      );
    } catch (error) {
      /* sessionStorage may be unavailable (private mode) — the session simply restarts */
    }
  }

  /**
   * Order the fetched questions and their answers: reuse the stored session (question order,
   * index, answer order, sidebar statuses) when it is complete, otherwise shuffle once. The
   * session order and the per-question answer order must stay stable across a reload / language
   * switch (S2-005), so the stored permutation is reapplied rather than re-shuffled (RVW-042).
   * @param {Array} fetched — the questions returned by the API (answers in catalogue order)
   * @returns {Array} the ordered questions, with their answers shuffled/restored
   */
  function orderSession(fetched) {
    var saved = null;
    try {
      saved = JSON.parse(window.sessionStorage.getItem(storageKey) || "null");
    } catch (error) {
      saved = null;
    }

    var restored = Boolean(saved) && Array.isArray(saved.order) && saved.order.length === fetched.length;
    var ordered = [];
    if (restored) {
      var byNumber = {};
      fetched.forEach(function (q) { byNumber[q.number] = q; });
      ordered = saved.order.map(function (n) { return byNumber[n]; }).filter(Boolean);
      restored = ordered.length === fetched.length;
    }
    if (restored) {
      index = Math.max(0, Math.min(saved.index || 0, ordered.length - 1));
    } else {
      index = 0;
      ordered = session.shuffle(fetched);
    }

    // Shuffle each question's answers once at session start, or reapply the stored order.
    ordered.forEach(function (question) {
      var base = question.answers || [];
      var stored = restored && saved.answerOrders ? saved.answerOrders[question.number] : null;
      var permutation = Array.isArray(stored) && stored.length === base.length
        ? stored
        : session.shuffle(base.map(function (_answer, i) { return i; }));
      answerOrders[question.number] = permutation;
      question.answers = permutation.map(function (original) { return base[original]; });
    });

    if (restored && Array.isArray(saved.statuses) && saved.statuses.length === ordered.length) {
      statuses = saved.statuses.slice();
    } else {
      statuses = session.createSession(ordered).statuses;
    }
    results = restored && saved.results && typeof saved.results === "object" ? saved.results : {};
    return ordered;
  }

  /**
   * Build the question sidebar (REQ-006): one numbered button per session question. Each
   * button carries its status as text in the aria-label and as a visible mark, never colour
   * alone (REQ-103, RVW-038).
   */
  function renderSidebar() {
    if (!sidebarEl) return;
    sidebarEl.textContent = "";
    questions.forEach(function (question, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "sidebar-item";
      button.dataset.index = String(i);
      var number = document.createElement("span");
      number.className = "sidebar-num";
      number.textContent = String(i + 1);
      var mark = document.createElement("span");
      mark.className = "sidebar-mark";
      mark.setAttribute("aria-hidden", "true");
      button.appendChild(number);
      button.appendChild(mark);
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

  /** Repaint the sidebar: each button shows its status (colour + a visible mark); current is marked. */
  function updateSidebar() {
    if (!sidebarEl) return;
    sidebarEl.querySelectorAll(".sidebar-item").forEach(function (button) {
      var i = Number(button.dataset.index);
      button.classList.toggle("is-correct", statuses[i] === "correct");
      button.classList.toggle("is-wrong", statuses[i] === "wrong");
      button.classList.toggle("is-current", i === index);
      var mark = button.querySelector(".sidebar-mark");
      if (mark) mark.textContent = session.statusMark(statuses[i]);
      if (i === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      button.setAttribute("aria-label", sidebarLabel(i));
    });
  }

  /**
   * Jump to a question from the sidebar (REQ-006). The statuses are left untouched, and focus
   * stays on the sidebar button so a keyboard user does not lose their place (RVW-061).
   */
  function jump(target) {
    var next = session.jumpTo({ questions: questions, index: index, statuses: statuses }, target);
    if (next.index === index) return;
    index = next.index;
    renderQuestion({ focusSidebar: true });
  }

  /**
   * Render the current question: its text, its optional figure and its answers. An already
   * answered question is re-rendered with its recorded result — the inputs stay disabled and the
   * feedback is restored, so a revisit can never overwrite its status (RVW-039). Moves focus to
   * the question so a keyboard user does not re-tab through the header (S2-010), unless the jump
   * came from the sidebar (RVW-061).
   * @param {object} [opts]
   * @param {boolean} [opts.focusSidebar] — keep focus on the sidebar button instead of the heading
   */
  function renderQuestion(opts) {
    opts = opts || {};
    var question = questions[index];
    var answered = Object.prototype.hasOwnProperty.call(results, index);
    selection = null;
    submitted = answered;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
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
      input.disabled = answered;
      input.addEventListener("change", function () {
        if (submitted) return;
        selection = input;
        submitBtn.disabled = false;
      });

      var span = document.createElement("span");
      span.className = "answer-text";
      var text = pick(answer.text_fr, answer.text_de);
      if (text) span.textContent = text;
      if (answer.image_url) {
        // Picture answer (REQ-005, TASK-015): show the image with a lettered alternative text
        // ("Antwort A".."D"), so a screen reader announces it. A text answer that also carries a
        // picture keeps its text as the primary label (TST-023, RVW-058).
        var image = document.createElement("img");
        image.className = "answer-figure";
        image.src = answer.image_url;
        image.alt = labels.answer_word + " " + session.answerLetter(i);
        span.appendChild(image);
      }

      row.appendChild(input);
      row.appendChild(span);
      answersEl.appendChild(row);
    });

    if (answered) {
      paintResult(question, results[index].chosen);
    } else {
      submitBtn.disabled = true;
      submitBtn.hidden = false;
      nextBtn.hidden = true;
    }

    if (opts.focusSidebar && sidebarEl) {
      var button = sidebarEl.querySelector('.sidebar-item[data-index="' + index + '"]');
      if (button) button.focus();
    } else {
      heading.focus();
    }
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
   * Paint the result of a chosen answer: colour the rows (correct green, a wrong choice red),
   * add the non-colour row cues, write the result line and reveal the correct answer. Shared by
   * the live submit and by the re-render of an already answered question (RVW-039).
   * @param {object} question — the current question
   * @param {number} chosenIndex — the index of the answer the candidate chose
   */
  function paintResult(question, chosenIndex) {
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
        ? labels.answer_word + " " + session.answerLetter(result.correctIndex)
        : pick(correct.text_fr, correct.text_de);
      feedbackEl.textContent =
        "\u274C " + labels.wrong + " — " + labels.correct_answer + ": " + correctText;
      feedbackEl.classList.add("is-wrong");
    }

    submitBtn.hidden = true;
    nextBtn.hidden = false;
  }

  /** Evaluate the candidate's selection, record it in the sidebar and reveal the result. */
  function submit() {
    if (submitted || !selection) return;
    submitted = true;

    var question = questions[index];
    var chosenIndex = Number(selection.value);
    var result = session.evaluate(question.answers, chosenIndex);

    paintResult(question, chosenIndex);

    statuses = session.recordAnswer(
      { questions: questions, index: index, statuses: statuses }, index, result.isCorrect
    ).statuses;
    results[index] = { chosen: chosenIndex };
    updateSidebar();
    saveSession();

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
        questions = orderSession(body.questions || []);
        if (!questions.length) {
          showEmpty();
          return;
        }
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
