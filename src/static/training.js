// Exam Navigator — client-side training session (REQ-005, REQ-006, REQ-007, REQ-009, REQ-010,
// DES-005, DES-008, DES-009, DES-010).
//
// Fetches the level's questions of every type (mcsa, match-text, open-text — REQ-006 AC1) from
// the JSON questions API, keeps them in catalogue order (only the answer options are shuffled,
// REQ-005 AC2), renders one question at a time, and drives
// each type's answering interaction: mcsa select → submit → green/red feedback; match-text a
// typed answer compared to the solution after normalisation (DES-008); open-text a free answer,
// then the solution revealed and self-assessed correct / partial / wrong (no AI scoring). The
// sidebar (REQ-006) shows every question's status for all three types. Vanilla JS, no build step.
//
// The DOM-free logic lives in src/static/session.js and src/static/progress.js and is unit-tested
// with `node --test` (tests/js/), so this file only wires that logic to the page. The session
// survives a page reload (e.g. the runtime language switch) via sessionStorage: the question
// order, the current index, the sidebar statuses and the answer order are persisted (S2-005,
// RVW-042). The chosen topic categories travel in the page URL (RVW-037).
//
// Sprint 5 adds two things on this page (REQ-009, REQ-010):
//   - progress persistence: each answer is recorded per exam area in localStorage (progress.js);
//     the sidebar statuses are seeded from it on load and a summary line is shown;
//   - a runtime FR ⇄ DE switch that re-renders the current view in place, without a reload.
// Rendering safety (RVW-184): the re-render uses textContent / createElement / property
// assignment ONLY — catalogue- and label-derived values never go through an HTML string sink.
(function () {
  "use strict";

  var app = document.getElementById("training-app");
  if (!app) return;

  var session = window.TrainingSession;
  var progress = window.Progress;
  var level = app.dataset.level;
  var area = app.dataset.area || "";
  var api = app.dataset.api || "/api/questions";

  // Both languages' UI labels are embedded in the non-executable JSON block (DES-010, RVW-189):
  // the runtime switch re-renders from data already on the client, with no server round-trip.
  var labelsByLang = JSON.parse(document.getElementById("training-labels").textContent);
  var storageKey = "training-session:" + level;
  var LANG_KEY = "training-lang"; // the remembered language preference (its own key, never reset)
  var FRESH_KEY = "training-fresh:" + level; // set by "practise again" to suppress re-seeding (RVW-332)
  var OPEN_ANSWER_MAX = 2000; // an open-text answer is bounded like the match-text one (RVW-221)

  /** The label set of a language, falling back to DE when one is missing (RVW-214). */
  function labelsFor(lang) {
    return labelsByLang[lang] || labelsByLang.de;
  }

  // The chosen language: the remembered preference, validated to {fr, de}, else the server's
  // (REQ-010 AC4, RVW-188).
  var serverLang = app.dataset.lang === "fr" ? "fr" : "de";
  var storedLang = null;
  try { storedLang = window.localStorage.getItem(LANG_KEY); } catch (error) { storedLang = null; }
  var uiLang = session.resolveLanguage(storedLang, serverLang);
  var labels = labelsFor(uiLang);

  var statusEl = document.getElementById("training-status");
  var headingEl = document.getElementById("training-heading");
  var progressEl = document.getElementById("progress");
  var summaryEl = document.getElementById("progress-summary");
  var questionEl = document.getElementById("question-container");
  var answersEl = document.getElementById("answers");
  var feedbackEl = document.getElementById("feedback");
  var submitBtn = document.getElementById("submit-btn");
  var nextBtn = document.getElementById("next-btn");
  var retryBtn = document.getElementById("retry-btn");
  var sidebarEl = document.getElementById("question-sidebar");
  var resetBtn = document.getElementById("reset-progress");
  var practiceBtn = document.getElementById("practice-again");
  var dialogEl = document.getElementById("reset-dialog");
  var dialogTitleEl = document.getElementById("reset-dialog-title"); // cached once (RVW-213)
  var dialogBodyEl = document.getElementById("reset-dialog-body");
  var resetCancelBtn = document.getElementById("reset-cancel");
  var resetConfirmBtn = document.getElementById("reset-confirm");
  var langSwitchEl = document.getElementById("lang-switch");
  var langStatusEl = document.getElementById("lang-status");

  // The chosen topic categories (REQ-006) come from the page URL only. The language switch
  // preserves the query string (base.html), so the choice survives it; an entry with no
  // category (the levels page, or "all topics") is a deliberate unrestricted session, never
  // a stale filter (RVW-037). Any category key stored by an older version is dropped.
  var categories = (app.dataset.categories || "").split(",").filter(Boolean);
  try { window.sessionStorage.removeItem("training-categories:" + level); } catch (error) { /* ignore */ }

  var questions = [];
  var statuses = []; // per-question status: "neutral" | "correct" | "partial" | "wrong" (REQ-006, REQ-007)
  var results = {};  // index → the recorded answer: {chosen} (mcsa), {answer, correct} (match-text),
                     // {answer, assessment} (open-text) — so a revisit keeps its result (RVW-039)
  var answerOrders = {}; // question number → the answer index order shown, so a reload keeps it (RVW-042)
  var index = 0;
  var selection = null;      // the selected radio input
  var selectedIndex = null;  // its position, so a language switch preserves an unsubmitted selection
  var pendingText = null;    // an unsubmitted typed answer, preserved across a language switch (RVW-207)
  var submitted = false;
  var endedKind = null;      // null while a question is shown; "finished" | "empty" otherwise

  /**
   * Pick the text of the active UI language, falling back to the other when one is missing
   * (REQ-010 AC3). The decision itself is DOM-free and unit-tested in session.js.
   */
  function pick(textFr, textDe) {
    return session.pickText(textFr, textDe, uiLang);
  }

  /** The current instant as an ISO-8601 UTC timestamp (REQ-009 AC2). */
  function nowIso() {
    return new Date().toISOString();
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
   * index, answer order, sidebar statuses) when it is complete, otherwise keep the fetched
   * catalogue order (REQ-005 AC1, RVW-161 — "random questions" is a later mode, pool TASK-023).
   * The session order and the per-question answer order must stay stable across a reload /
   * language switch (S2-005), so the stored permutation is reapplied rather than recomputed
   * (RVW-042). Only the answer options are shuffled, once (REQ-005 AC2).
   * @param {Array} fetched — the questions returned by the API (in catalogue order)
   * @returns {Array} the ordered questions, with their answer options shuffled/restored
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
      // Keep the fetched (catalogue) order — topic training is not shuffled (REQ-005 AC1,
      // RVW-161). Only the answer options below are shuffled, once (REQ-005 AC2).
      ordered = fetched.slice();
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
   * Seed the sidebar statuses from the persisted per-area record (REQ-009, DES-009): a question
   * answered before (in an earlier tab / after the in-tab session was lost) is shown with its
   * **last verdict** (`last_status`, partial included) and rendered read-only with the recorded
   * answer, so it cannot be re-answered and inflate `attempts` (RVW-204). The in-tab statuses
   * (which also carry "partial") always win over the persisted record.
   */
  function seedStatusesFromProgress() {
    if (!progress) return;
    var persisted = progress.load(area).questions;
    questions.forEach(function (question, i) {
      if (statuses[i] !== "neutral") return;
      var entry = persisted[String(question.number)];
      if (!entry || !(entry.attempts > 0)) return;
      var status = entry.last_status === "correct" || entry.last_status === "partial" ||
        entry.last_status === "wrong"
        ? entry.last_status
        : (entry.correct > 0 ? "correct" : "wrong");
      statuses[i] = status;
      results[i] = seededResult(question, entry, status);
    });
  }

  /**
   * Rebuild a read-only session result for a question seeded from the persisted record
   * (RVW-204): the mcsa catalogue index is mapped back to its display position, so the recorded
   * choice is highlighted; the text types restore the typed answer and the verdict.
   */
  function seededResult(question, entry, status) {
    var renderer = session.rendererFor(question.type);
    if (renderer === "match-text") {
      return { answer: entry.last_answer, correct: status === "correct" };
    }
    if (renderer === "open-text") {
      return { answer: entry.last_answer, assessment: status };
    }
    var order = answerOrders[question.number] || [];
    var displayIndex = order.indexOf(entry.last_answer);
    return { chosen: displayIndex >= 0 ? displayIndex : 0 };
  }

  /**
   * The catalogue index of an mcsa answer chosen at display position `displayIndex` (RVW-202):
   * the persisted record must hold a stable identity, not the shuffled position. Falls back to
   * the display index when no order is known.
   */
  function catalogueIndexOf(question, displayIndex) {
    var order = answerOrders[question.number];
    if (Array.isArray(order) && displayIndex >= 0 && displayIndex < order.length) {
      return order[displayIndex];
    }
    return displayIndex;
  }

  /** Record one answer in the persisted progress and refresh the summary (REQ-009). */
  function recordProgress(question, answer, correct, status) {
    if (!progress) return;
    var updated = progress.record(area, question.number, {
      answer: answer, correct: correct, status: status, at: nowIso(),
    });
    renderSummary(updated);
    updateResetAvailability(updated);
  }

  /** Render the progress summary line from the persisted record (DEC-026). */
  function renderSummary(record) {
    if (!summaryEl) return;
    var aggregate = progress
      ? progress.summarize(record || progress.load(area))
      : { answered: 0, correct: 0, rate: 0 };
    var text = aggregate.answered + " " + labels.progress_answered + " \u00b7 " +
      aggregate.correct + " " + labels.progress_correct;
    // RVW-218 — no "— %" placeholder: the rate segment only appears once something is answered.
    if (aggregate.answered > 0) text += " (" + aggregate.rate + " %)";
    summaryEl.textContent = text;
  }

  /** The reset control is enabled only when there is progress to clear (RVW-195). */
  function updateResetAvailability(record) {
    if (!resetBtn || !progress) return;
    var questions = (record || progress.load(area)).questions;
    resetBtn.disabled = Object.keys(questions).length === 0;
  }

  /** The dialog body with the exam area named (RVW-201). */
  function dialogText() {
    return (labels.reset_dialog_body || "").replace("{area}", labels.area_label || area);
  }

  /**
   * Re-render the page-level labels in the active language: the heading, the shared buttons, the
   * reset control and its dialog, and the language switch (REQ-010 AC1). Called on load and on
   * every switch. Safe DOM APIs only (RVW-184).
   */
  function renderStaticLabels() {
    labels = labelsFor(uiLang);
    if (headingEl) headingEl.textContent = labels.title + " \u00b7 " + level;
    if (submitBtn) submitBtn.textContent = labels.submit;
    if (nextBtn) nextBtn.textContent = labels.next;
    if (retryBtn) retryBtn.textContent = labels.retry;
    if (resetBtn) resetBtn.textContent = labels.reset_button;
    if (practiceBtn) practiceBtn.textContent = labels.practice_again;
    if (dialogBodyEl) dialogBodyEl.textContent = dialogText();
    if (dialogTitleEl) dialogTitleEl.textContent = labels.reset_dialog_title;
    if (resetCancelBtn) resetCancelBtn.textContent = labels.reset_cancel;
    if (resetConfirmBtn) resetConfirmBtn.textContent = labels.reset_confirm;
    if (langSwitchEl) {
      langSwitchEl.setAttribute("aria-label", labels.lang_group);
      langSwitchEl.querySelectorAll(".lang-btn").forEach(function (button) {
        var on = button.dataset.lang === uiLang;
        button.setAttribute("aria-pressed", on ? "true" : "false");
        var mark = button.querySelector(".lang-mark");
        if (mark) mark.textContent = on ? " \u2713" : "";
        var name = button.querySelector(".visually-hidden");
        if (name) {
          name.textContent = " \u2014 " +
            (button.dataset.lang === "fr" ? labels.lang_fr : labels.lang_de);
        }
      });
    }
  }

  /** Apply the active language: static labels, sidebar labels and the document language (RVW-193). */
  function applyLanguage() {
    renderStaticLabels();
    updateSidebar();
    if (document.documentElement) document.documentElement.lang = uiLang;
  }

  /**
   * Switch the interface language at runtime (REQ-010): validate, remember, re-render in place,
   * preserving the session (question index, recorded answers, current selection, typed text).
   * The navigation links and the URL are brought in step (RVW-205) and focus stays on the switch
   * (RVW-212).
   */
  function setLanguage(code) {
    var next = session.resolveLanguage(code, uiLang);
    if (next === uiLang) return;
    uiLang = next;
    try { window.localStorage.setItem(LANG_KEY, uiLang); } catch (error) { /* not remembered */ }
    applyLanguage();
    propagateLanguage();
    if (langStatusEl) {
      langStatusEl.textContent = labels.lang_changed + " " +
        (uiLang === "fr" ? labels.lang_fr : labels.lang_de);
    }
    if (questions.length && !endedKind) {
      renderQuestion({ keepSelection: true, keepFocus: true });
    } else if (endedKind === "finished") {
      feedbackEl.textContent = labels.finished;
    } else if (endedKind === "empty") {
      feedbackEl.textContent = labels.empty;
    }
    renderSummary();
    focusLanguageSwitch();
  }

  /** Keep focus on the active language button after an in-place switch (RVW-212). */
  function focusLanguageSwitch() {
    if (!langSwitchEl) return;
    var active = langSwitchEl.querySelector('.lang-btn[data-lang="' + uiLang + '"]');
    if (active) active.focus();
  }

  /**
   * Bring the surrounding navigation in step with the runtime language (RVW-205): the
   * server-rendered header/footer links carry `?lang=` and would revert on the next navigation,
   * so their query string is rewritten and the current URL is updated in place. Safe DOM APIs
   * only; a missing history API is not fatal.
   */
  function propagateLanguage() {
    var anchors = document.querySelectorAll ? document.querySelectorAll("a[href]") : [];
    anchors.forEach(function (anchor) {
      var href = anchor.getAttribute("href");
      if (!href || href.indexOf("lang=") === -1) return;
      anchor.setAttribute("href", href.replace(/([?&]lang=)(fr|de)(?=&|$)/, "$1" + uiLang));
    });
    try {
      if (window.history && window.history.replaceState && window.location) {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", uiLang);
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    } catch (error) {
      /* history unavailable — the links above are still updated */
    }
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
      : statuses[i] === "partial" ? labels.status_partial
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
      button.classList.toggle("is-partial", statuses[i] === "partial");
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
   * Render the current question: its text and its optional figure, then the answering
   * interaction for its type (mcsa answers, a match-text input, or an open-text textarea).
   * An already answered question is re-rendered with its recorded result — the inputs stay
   * disabled and the feedback is restored, so a revisit can never overwrite its status
   * (RVW-039). Moves focus to the question so a keyboard user does not re-tab through the
   * header (S2-010), unless the jump came from the sidebar (RVW-061).
   * @param {object} [opts]
   * @param {boolean} [opts.focusSidebar] — keep focus on the sidebar button instead of the heading
   * @param {boolean} [opts.keepSelection] — a language switch keeps an unsubmitted selection
   * @param {boolean} [opts.keepFocus] — a language switch keeps focus where it is (the switch)
   */
  function renderQuestion(opts) {
    opts = opts || {};
    var question = questions[index];
    var answered = Object.prototype.hasOwnProperty.call(results, index);
    // A language switch must not discard an unsubmitted typed answer (RVW-207): capture it
    // before the answers area is cleared, then hand it to the text form.
    var preservedText = null;
    if (opts.keepSelection) {
      var previousField = answersEl.querySelector("#match-input") ||
        answersEl.querySelector("#open-input");
      if (previousField) preservedText = previousField.value;
    }
    if (!opts.keepSelection) selectedIndex = null;
    pendingText = preservedText;
    selection = null;
    submitted = answered;
    endedKind = null;
    feedbackEl.textContent = "";
    feedbackEl.className = "feedback";
    progressEl.textContent =
      labels.question_word + " " + (index + 1) + " " + labels.of_word + " " + questions.length;
    renderSummary();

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
    // Default state; the per-type renderer adjusts the buttons (the match/open forms carry
    // their own submit control, so the shared one stays hidden for them).
    submitBtn.disabled = true;
    submitBtn.hidden = false;
    nextBtn.hidden = true;

    var renderer = session.rendererFor(question.type);
    if (renderer === "match-text") {
      answersEl.setAttribute("role", "group");
      answersEl.setAttribute("aria-label", labels.answer_label);
      renderMatchText(question, answered);
    } else if (renderer === "open-text") {
      answersEl.setAttribute("role", "group");
      answersEl.setAttribute("aria-label", labels.answer_label);
      renderOpenText(question, answered);
    } else {
      answersEl.setAttribute("role", "radiogroup");
      answersEl.setAttribute("aria-label", labels.answers);
      renderMcsaAnswers(question, answered);
    }

    if (opts.keepFocus) {
      // a language switch leaves focus on the switch (RVW-212)
    } else if (opts.focusSidebar && sidebarEl) {
      var button = sidebarEl.querySelector('.sidebar-item[data-index="' + index + '"]');
      if (button) button.focus();
    } else {
      heading.focus();
    }
    saveSession();
    updateSidebar();
  }

  /**
   * Render the mcsa answering interaction (REQ-005): one labelled row per answer with a radio.
   * An already answered question is re-rendered with its recorded result (RVW-039).
   * @param {object} question — the current mcsa question
   * @param {boolean} answered — whether the session already holds a recorded result for it
   */
  function renderMcsaAnswers(question, answered) {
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
        selectedIndex = i;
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
      // A language switch re-renders the same question: restore an unsubmitted selection.
      if (selectedIndex !== null) {
        var inputs = answersEl.querySelectorAll(".answer-row input");
        if (selectedIndex >= 0 && selectedIndex < inputs.length) {
          inputs[selectedIndex].checked = true;
          selection = inputs[selectedIndex];
          submitBtn.disabled = false;
        }
      }
      submitBtn.hidden = false;
      nextBtn.hidden = true;
    }
  }

  /**
   * Render the shared text-answering form used by match-text and open-text (REQ-007, RVW-133):
   * a labelled input/textarea in a form, so Enter submits. Match-text and open-text differ only
   * in the element, the i18n keys, the submit callback and the answered branch — all passed in
   * via `options`, so the structure lives in one place and the two types cannot drift apart.
   * An already answered question restores the recorded answer and the per-type answered view.
   * @param {object} question — the current question
   * @param {boolean} answered — whether the session already holds a recorded result
   * @param {object} options — the per-type parts:
   *   formClass/labelClass/hintId/hintClass/hintText (styling + i18n), inputId, multiline
   *   (textarea vs input), submitText, onSubmit(question, value), onAnswered(question, recorded)
   */
  function renderTextForm(question, answered, options) {
    var recorded = results[index] || {};
    var form = document.createElement("form");
    form.className = options.formClass;
    form.noValidate = true;

    var label = document.createElement("label");
    label.className = options.labelClass;
    label.htmlFor = options.inputId;
    label.textContent = labels.answer_label;
    form.appendChild(label);

    var hint = document.createElement("p");
    hint.className = "muted " + options.hintClass;
    hint.id = options.hintId;
    hint.textContent = options.hintText;
    form.appendChild(hint);

    var field;
    if (options.multiline) {
      field = document.createElement("textarea");
      field.rows = 3;
      field.maxLength = OPEN_ANSWER_MAX; // bounded like the match-text input (RVW-221)
    } else {
      field = document.createElement("input");
      field.type = "text";
      field.maxLength = 512; // well above any real solution (DES-008, RVW-117)
      field.autocomplete = "off";
    }
    field.id = options.inputId;
    field.className = "text-answer" + (options.multiline ? " open-input" : "");
    field.setAttribute("aria-describedby", options.hintId);
    if (answered) {
      if (recorded.answer != null) field.value = recorded.answer;
    } else if (pendingText != null) {
      field.value = pendingText; // a language switch keeps the unsubmitted text (RVW-207)
    }
    field.disabled = answered;
    form.appendChild(field);

    var send = document.createElement("button");
    send.type = "submit";
    send.className = "action-primary";
    send.textContent = options.submitText;
    send.disabled = answered;
    form.appendChild(send);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (submitted) return;
      options.onSubmit(question, field.value);
    });
    answersEl.appendChild(form);

    submitBtn.hidden = true; // the form owns the submit action (RVW-127)
    if (answered) {
      options.onAnswered(question, recorded);
      nextBtn.hidden = false;
    } else {
      nextBtn.hidden = true;
    }
  }

  /** Render a match-text question (REQ-007): a labelled text input; the typed answer is compared. */
  function renderMatchText(question, answered) {
    renderTextForm(question, answered, {
      formClass: "match-form",
      labelClass: "match-label",
      hintId: "match-hint",
      hintClass: "match-hint",
      hintText: labels.match_hint,
      inputId: "match-input",
      multiline: false,
      submitText: labels.submit,
      onSubmit: submitMatch,
      onAnswered: function (question, recorded) {
        paintMatchResult(recorded);
        showSolution(question);
      },
    });
  }

  /**
   * Render an open-text question (REQ-007): a labelled textarea; submitting reveals the solution
   * and the self-assessment buttons. A revisit restores its recorded answer and assessment
   * (RVW-039, RVW-125).
   */
  function renderOpenText(question, answered) {
    renderTextForm(question, answered, {
      formClass: "open-form",
      labelClass: "open-label",
      hintId: "open-hint",
      hintClass: "open-hint",
      hintText: labels.open_hint,
      inputId: "open-input",
      multiline: true,
      submitText: labels.reveal,
      onSubmit: submitOpen,
      onAnswered: function (question, recorded) {
        revealOpen(question, recorded.assessment || null);
      },
    });
  }

  /**
   * Show the expected solution under the question (REQ-007 AC2/AC3), preserving line breaks.
   * `role="status"` makes the revealed solution a live region, so assistive tech announces the
   * learning payload (not only the "correct/wrong" verdict) for match-text and open-text alike,
   * before focus moves on (RVW-139). The text (language fallback + em dash) is decided DOM-free
   * in session.js, not here (RVW-135).
   */
  function showSolution(question) {
    var block = document.createElement("p");
    block.className = "solution-block";
    block.setAttribute("role", "status");
    var label = document.createElement("strong");
    label.textContent = labels.solution + ": ";
    block.appendChild(label);
    block.appendChild(document.createTextNode(session.solutionText(question, uiLang)));
    answersEl.appendChild(block);
  }

  /** Paint the match-text verdict: correct (green) or wrong (red) — never colour alone (REQ-103). */
  function paintMatchResult(recorded) {
    if (session.matchVerdict(recorded) === "correct") {
      feedbackEl.textContent = "\u2705 " + labels.correct;
      feedbackEl.classList.add("is-correct");
    } else {
      feedbackEl.textContent = "\u274C " + labels.wrong;
      feedbackEl.classList.add("is-wrong");
    }
  }

  /**
   * Build the open-text self-assessment block (REQ-007 AC3/AC4, DES-008): three buttons marked
   * with a glyph + `aria-pressed`, plus a confirmation line. No scoring — the candidate decides.
   * @param {object} question — the current open-text question
   * @param {string|null} chosen — the previously recorded assessment ("correct"/"partial"/"wrong")
   */
  function revealOpen(question, chosen) {
    if (!answersEl.querySelector(".solution-block")) showSolution(question);
    if (!answersEl.querySelector(".assess")) {
      var group = document.createElement("div");
      group.className = "assess";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", labels.assess_question);

      var ask = document.createElement("p");
      ask.className = "assess-question";
      ask.textContent = labels.assess_question;
      group.appendChild(ask);

      [
        { choice: "correct", text: "\u2713 " + labels.assess_correct, cls: "assess-correct" },
        { choice: "partial", text: "\u2248 " + labels.assess_partial, cls: "assess-partial" },
        { choice: "wrong", text: "\u2717 " + labels.assess_wrong, cls: "assess-wrong" },
      ].forEach(function (item) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "assess-btn " + item.cls;
        button.dataset.choice = item.choice;
        button.setAttribute("aria-pressed", "false");
        button.textContent = item.text;
        button.addEventListener("click", function () { assessOpen(question, item.choice); });
        group.appendChild(button);
      });
      answersEl.appendChild(group);

      var confirm = document.createElement("p");
      confirm.className = "assess-confirm";
      confirm.setAttribute("role", "status");
      answersEl.appendChild(confirm);
    }
    markAssessment(chosen);
  }

  /** Reflect the chosen self-assessment: `aria-pressed` + `is-chosen` class + a confirmation line. */
  function markAssessment(status) {
    answersEl.querySelectorAll(".assess-btn").forEach(function (button) {
      var on = button.dataset.choice === status;
      button.setAttribute("aria-pressed", on ? "true" : "false");
      button.classList.toggle("is-chosen", on);
    });
    var confirm = answersEl.querySelector(".assess-confirm");
    if (!confirm) return;
    if (!status) {
      confirm.textContent = "";
      return;
    }
    var word = labels[session.assessmentFeedbackLabel(status)];
    confirm.textContent = labels.assess_recorded + " " + word;
  }

  /** Record a question's status in the sidebar and persist (REQ-006, REQ-007). */
  function recordStatus(status) {
    statuses = session.recordResult(
      { questions: questions, index: index, statuses: statuses }, index, status
    ).statuses;
    updateSidebar();
    saveSession();
  }

  /** Submit a match-text answer (REQ-007 AC1/AC2): normalise, compare, reveal the solution. */
  function submitMatch(question, rawAnswer) {
    if (submitted) return;
    submitted = true;
    var correct = session.matchTextCorrect(rawAnswer, session.solutionText(question, uiLang));
    results[index] = { answer: rawAnswer, correct: correct };
    paintMatchResult(results[index]);
    showSolution(question);
    var input = answersEl.querySelector("#match-input");
    if (input) input.disabled = true;
    var send = answersEl.querySelector(".match-form button");
    if (send) send.disabled = true;
    recordStatus(correct ? "correct" : "wrong");
    recordProgress(question, rawAnswer, correct, correct ? "correct" : "wrong");
    nextBtn.hidden = false;
    nextBtn.focus();
  }

  /** Submit an open-text answer (REQ-007 AC3): record one attempt and reveal the solution. */
  function submitOpen(question, rawAnswer) {
    if (submitted) return;
    submitted = true;
    var answer = String(rawAnswer == null ? "" : rawAnswer).slice(0, OPEN_ANSWER_MAX); // RVW-221
    var recorded = results[index] || {};
    recorded.answer = answer;
    results[index] = recorded;
    var openInput = answersEl.querySelector("#open-input");
    if (openInput) {
      openInput.value = answer;
      openInput.disabled = true;
    }
    var send = answersEl.querySelector(".open-form button");
    if (send) send.disabled = true;
    revealOpen(question, recorded.assessment || null);
    saveSession();
    // The attempt is counted once, here at submit; re-assessment only updates the outcome (RVW-206).
    if (progress) {
      var updated = progress.record(area, question.number, {
        answer: answer, correct: false, at: nowIso(),
      });
      renderSummary(updated);
      updateResetAvailability(updated);
    }
    var first = answersEl.querySelector(".assess-btn");
    if (first) first.focus();
  }

  /** Record an open-text self-assessment (REQ-007 AC3/AC4); re-selectable until "next" (RVW-125). */
  function assessOpen(question, choice) {
    var recorded = results[index] || {};
    var status = session.assessmentStatus(choice);
    recorded.answer = recorded.answer || "";
    recorded.assessment = status;
    results[index] = recorded;
    recordStatus(status);
    markAssessment(status);
    // No new attempt — only the outcome changes on re-assessment (RVW-206).
    if (progress) {
      var updated = progress.assess(area, question.number, {
        answer: recorded.answer, status: status, at: nowIso(),
      });
      renderSummary(updated);
      updateResetAvailability(updated);
    }
    nextBtn.hidden = false;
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
    var chosenIndex = Number(selection.value); // the display position (for paint/evaluate)
    var result = session.evaluate(question.answers, chosenIndex);

    paintResult(question, chosenIndex);

    results[index] = { chosen: chosenIndex };
    recordStatus(result.isCorrect ? "correct" : "wrong");
    // Persist the stable catalogue identity, not the shuffled display position (RVW-202).
    recordProgress(
      question,
      catalogueIndexOf(question, chosenIndex),
      result.isCorrect,
      result.isCorrect ? "correct" : "wrong"
    );

    nextBtn.focus();
  }

  /** Show the end-of-session state in the live region so it is announced (S2-010). */
  function showFinished() {
    endedKind = "finished";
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
    endedKind = "empty";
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

  // --- Reset control and its confirmation dialog (REQ-009 AC3, OQ-006, RVW-194/195/196) ---

  /** Open the confirmation dialog; focus the safe (cancel) action and make the page behind inert. */
  function openResetDialog() {
    if (!dialogEl) return;
    if (dialogBodyEl) dialogBodyEl.textContent = dialogText();
    dialogEl.hidden = false;
    if (app) app.inert = true; // the background is not reachable while the dialog is open (RVW-203)
    if (resetCancelBtn) resetCancelBtn.focus();
  }

  /**
   * Close the dialog without clearing. Focus returns to the trigger when it is still enabled,
   * otherwise to a still-focusable target (the heading), so focus is never lost (RVW-301).
   */
  function closeResetDialog() {
    if (!dialogEl) return;
    dialogEl.hidden = true;
    if (app) app.inert = false;
    if (resetBtn && !resetBtn.disabled) resetBtn.focus();
    else if (headingEl) headingEl.focus();
  }

  /** Keep Tab inside the dialog panel: wrap from the last control to the first and back (RVW-203). */
  function trapDialogTab(event) {
    var focusables = [resetCancelBtn, resetConfirmBtn].filter(function (element) {
      return element && !element.disabled;
    });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    var active = document.activeElement;
    if (event.shiftKey && (active === first || !active)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /**
   * Clear the current exam area's progress (REQ-009 AC3): remove the area's key, reset the
   * session view to a fresh state and recompute the summary. Other areas are never touched.
   * The end-of-session message is cleared too, so a reset after the last question shows the
   * session again (RVW-219).
   */
  function confirmReset() {
    if (progress) progress.reset(area);
    statuses = session.createSession(questions).statuses;
    results = {};
    index = 0;
    endedKind = null;
    saveSession();
    if (questions.length) {
      renderQuestion();
    } else {
      showEmpty();
    }
    renderSummary();
    updateResetAvailability();
    closeResetDialog();
  }

  /**
   * Start a fresh practice session without losing the statistics (RVW-332): clear only the
   * in-tab session (sessionStorage), not the `progress:<area>` record, and mark the tab so a
   * reload does not immediately re-seed the answered questions.
   */
  function practiceAgain() {
    try {
      window.sessionStorage.removeItem(storageKey);
      window.sessionStorage.setItem(FRESH_KEY, "1");
    } catch (error) {
      /* sessionStorage unavailable — the in-memory state is still reset below */
    }
    statuses = session.createSession(questions).statuses;
    results = {};
    index = 0;
    selectedIndex = null;
    endedKind = null;
    renderSidebar();
    if (questions.length) renderQuestion();
    else showEmpty();
    renderSummary();
    updateResetAvailability();
  }

  /**
   * Fetch the level's questions of every type and start the session (REQ-005, REQ-006 AC1,
   * REQ-007 AC5). One request per type (the API serves one type at a time, DES-008); the
   * responses are unioned and then ordered (stored or shuffled) in one pass.
   */
  function load() {
    statusEl.hidden = false;
    statusEl.textContent = labels.loading;
    if (retryBtn) retryBtn.hidden = true;
    var base = api + "?level=" + encodeURIComponent(level);
    var filter = categories.map(function (c) { return "&category=" + encodeURIComponent(c); }).join("");
    var types = ["mcsa", "match-text", "open-text"];
    Promise.all(types.map(function (type) {
      return fetch(base + "&type=" + type + filter, { headers: { Accept: "application/json" } })
        .then(function (resp) {
          if (!resp.ok) throw new Error("HTTP " + resp.status);
          return resp.json();
        })
        .then(function (body) { return body.questions || []; });
    }))
      .then(function (lists) {
        statusEl.hidden = true;
        var merged = session.mergeQuestions(lists);
        questions = orderSession(merged);
        if (!questions.length) {
          showEmpty();
          return;
        }
        // After "practise again" the tab asked for a fresh session, so the persisted statuses
        // are not re-seeded (the statistics still show) — RVW-332.
        var fresh = false;
        try { fresh = window.sessionStorage.getItem(FRESH_KEY) === "1"; } catch (error) { fresh = false; }
        if (!fresh) seedStatusesFromProgress();
        renderSidebar();
        renderQuestion();
        updateResetAvailability();
      })
      .catch(function (error) {
        showError();
        if (window.console) window.console.error("training session load failed:", error);
      });
  }

  submitBtn.addEventListener("click", submit);
  nextBtn.addEventListener("click", next);
  if (retryBtn) retryBtn.addEventListener("click", load);
  if (resetBtn) resetBtn.addEventListener("click", openResetDialog);
  if (practiceBtn) practiceBtn.addEventListener("click", practiceAgain);
  if (resetCancelBtn) resetCancelBtn.addEventListener("click", closeResetDialog);
  if (resetConfirmBtn) resetConfirmBtn.addEventListener("click", confirmReset);
  if (dialogEl) {
    dialogEl.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeResetDialog();
      } else if (event.key === "Tab") {
        trapDialogTab(event); // keep Tab inside the panel (RVW-203)
      }
    });
  }
  if (langSwitchEl) {
    langSwitchEl.querySelectorAll(".lang-btn").forEach(function (button) {
      button.addEventListener("click", function () { setLanguage(button.dataset.lang); });
    });
  }

  applyLanguage();
  renderSummary();
  updateResetAvailability();
  load();
})();
