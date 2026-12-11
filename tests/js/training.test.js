// DOM-wiring tests for the training session script (RVW-134, TST-038).
//
// training.js only wires the DOM-free session.js logic to the page; until now nothing exercised
// that wiring (the pure logic, the API shape and the static policy scans were covered, and E2E
// is deferred to TASK-010). This suite loads the real training.js against a minimal DOM stub
// (tests/js/dom-stub.js — no jsdom, no package.json) and asserts the union fetch, the per-type
// render, the match-text submit/reveal, the open-text reveal + self-assessment, the revisit
// re-render and the partial sidebar mark. Run with: node --test tests/js/
"use strict";

const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const { createDocument } = require("./dom-stub.js");

const SESSION_PATH = require.resolve("../../src/static/session.js");
const PROGRESS_PATH = require.resolve("../../src/static/progress.js");
const TRAINING_PATH = require.resolve("../../src/static/training.js");

/**
 * The training labels the page hands to the script (sprint 5: BOTH language sets, DES-010),
 * built from the real FR/DE resources. `LABELS.de` / `LABELS.fr` are the per-language dicts.
 */
const LABELS = (() => {
  const out = {};
  for (const code of ["fr", "de"]) {
    const dict = JSON.parse(
      fs.readFileSync(path.join(__dirname, `../../src/i18n/${code}.json`), "utf8"),
    );
    const per = {};
    for (const [key, value] of Object.entries(dict)) {
      if (key.startsWith("training.")) per[key.split(".").pop()] = value;
    }
    per.area_label = dict["area.amateurfunk"];
    out[code] = per;
  }
  return out;
})();

/** Three question fixtures, one of each type, with recognisable text and solutions. */
function questionFixtures() {
  return {
    mcsa: [
      {
        number: 101,
        type: "mcsa",
        text_fr: "Question FR",
        text_de: "Question DE",
        figure_url: null,
        answers: [
          { text_fr: "a1 fr", text_de: "a1 de", image_url: null, correct: false },
          { text_fr: "a2 fr", text_de: "a2 de", image_url: null, correct: true },
        ],
      },
    ],
    "match-text": [
      {
        number: 102,
        type: "match-text",
        text_fr: "Match FR",
        text_de: "Match DE",
        figure_url: null,
        answers: [],
        solution: { text_fr: "LIMA X-RAY", text_de: "LIMA X-RAY" },
      },
    ],
    "open-text": [
      {
        number: 103,
        type: "open-text",
        text_fr: "Open FR",
        text_de: "Open DE",
        figure_url: null,
        answers: [],
        solution: { text_fr: "une réponse", text_de: "eine Antwort" },
      },
    ],
  };
}

/** Register the page's element ids on a fresh document, as training.html renders them. */
function makeDom(document, { level = "HAREC", lang = "de", categories = "" } = {}) {
  const app = document.createElement("section");
  app.dataset.level = level;
  app.dataset.lang = lang;
  app.dataset.api = "/api/questions";
  app.dataset.categories = categories;
  app.dataset.area = "amateurfunk";
  document.register(app, "training-app");

  const labelsScript = document.createElement("script");
  labelsScript.textContent = JSON.stringify(LABELS);
  document.register(labelsScript, "training-labels");

  for (const [id, tag] of [
    ["training-status", "p"],
    ["training-heading", "h1"],
    ["progress", "p"],
    ["progress-summary", "p"],
    ["question-container", "div"],
    ["answers", "div"],
    ["feedback", "p"],
    ["submit-btn", "button"],
    ["next-btn", "button"],
    ["retry-btn", "button"],
    ["question-sidebar", "nav"],
    ["reset-progress", "button"],
    ["practice-again", "button"],
    ["reset-dialog", "div"],
    ["reset-dialog-title", "h2"],
    ["reset-dialog-body", "p"],
    ["reset-cancel", "button"],
    ["reset-confirm", "button"],
    ["lang-status", "p"],
  ]) {
    document.register(document.createElement(tag), id);
  }
  // Mirror the live-region attributes training.html renders (TST-040, RVW-200): role="status"
  // alone is the live region (RVW-216 dropped the redundant aria-live).
  const summary = document.getElementById("progress-summary");
  summary.setAttribute("role", "status");

  // The header navigation links the runtime switch must keep in step (RVW-205).
  const aboutLink = document.createElement("a");
  aboutLink.setAttribute("href", "/about?lang=" + lang);
  document.register(aboutLink, "about-link");

  // The in-place language switch: two buttons in a role="group" (REQ-010, RVW-190).
  const langSwitch = document.createElement("div");
  langSwitch.className = "lang-switch";
  langSwitch.setAttribute("role", "group");
  langSwitch.setAttribute("aria-label", LABELS[lang].lang_group);
  document.register(langSwitch, "lang-switch");
  for (const code of ["fr", "de"]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lang-btn";
    button.dataset.lang = code;
    button.setAttribute("aria-pressed", code === lang ? "true" : "false");
    button.textContent = code.toUpperCase();
    langSwitch.appendChild(button);
  }
}

/** A fetch double that serves one list per `type=` and records the requested types. */
function fetchStub(byType, calls) {
  return (url) => {
    const type = decodeURIComponent(/type=([^&]+)/.exec(url)[1]);
    calls.push(type);
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ questions: byType[type] || [] }),
    });
  };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

/** A Map-backed storage double, shared between the sessionStorage and localStorage slots. */
function memoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    _map: map,
  };
}

/**
 * Load the real training.js against a fresh document and its stub globals.
 * `opts.localStore` reuses a persisted localStorage (simulating a reload); `opts.sessionStore`
 * likewise for the in-tab session.
 */
async function load(fixtures, opts = {}) {
  const document = createDocument();
  makeDom(document, opts);
  document.documentElement = { lang: opts.lang || "de" };
  const calls = [];
  const historyCalls = [];
  const sessionStorage = opts.sessionStore || memoryStorage();
  const localStorage = opts.localStore || memoryStorage();

  globalThis.localStorage = localStorage;
  globalThis.document = document;
  globalThis.window = {
    TrainingSession: require(SESSION_PATH),
    sessionStorage,
    localStorage,
    console,
    location: { href: "http://localhost/amateurfunk/harec/training?lang=" + (opts.lang || "de") },
    history: { replaceState: (_state, _title, url) => historyCalls.push(url) },
  };
  globalThis.fetch = fetchStub(fixtures, calls);

  delete require.cache[PROGRESS_PATH];
  globalThis.window.Progress = require(PROGRESS_PATH);

  delete require.cache[TRAINING_PATH];
  require(TRAINING_PATH); // runs the IIFE
  await tick();
  return {
    document,
    el: (id) => document.getElementById(id),
    calls,
    historyCalls,
    localStore: localStorage,
    sessionStore: sessionStorage,
  };
}

const buttons = (el) => el("question-sidebar").querySelectorAll(".sidebar-item");
const heading = (el) => {
  const node = el("question-container").querySelector(".question-text");
  return node ? node.textContent : null;
};

/** Click sidebar buttons until the rendered question's text matches; return whether it was found. */
function gotoText(el, text) {
  for (const button of buttons(el)) {
    button.fire("click");
    if (heading(el) === text) return true;
  }
  return false;
}

// --- TST-038 — union fetch and per-type render (REQ-006 AC1, REQ-007 AC5) ---

test("TST-038 load requests all three types and unions them into the sidebar", async () => {
  const { el, calls } = await load(questionFixtures());
  assert.deepStrictEqual([...calls].sort(), ["match-text", "mcsa", "open-text"]);
  assert.strictEqual(buttons(el).length, 3, "the union of the three lists builds the sidebar");
});

test("TST-038 a topic session keeps the fetch (catalogue) order — not shuffled", async () => {
  // REQ-005 AC1 (amended, RVW-161): topic training shows the questions in catalogue order; only
  // the answer options are shuffled (AC2). The union is mcsa → match-text → open-text.
  const { el } = await load(questionFixtures());
  const order = buttons(el).map((button) => {
    button.fire("click");
    return heading(el);
  });
  assert.deepStrictEqual(order, ["Question DE", "Match DE", "Open DE"]);
});

test("TST-038 each question type renders its own answering interaction", async () => {
  const { el } = await load(questionFixtures());
  assert.ok(gotoText(el, "Question DE"), "the mcsa question was not found in the session");
  assert.strictEqual(el("answers").querySelectorAll(".answer-row").length, 2);
  assert.ok(gotoText(el, "Match DE"), "the match-text question was not found");
  assert.ok(el("answers").querySelector("#match-input"), "match-text input missing");
  assert.ok(gotoText(el, "Open DE"), "the open-text question was not found");
  assert.ok(el("answers").querySelector("#open-input"), "open-text textarea missing");
});

test("TST-038 mcsa select-then-submit paints the result and enables next", async () => {
  const { el } = await load(questionFixtures());
  assert.ok(gotoText(el, "Question DE"));
  const rows = el("answers").querySelectorAll(".answer-row");
  rows[1].querySelector("input").fire("change"); // the correct answer
  assert.strictEqual(el("submit-btn").disabled, false);
  el("submit-btn").fire("click");
  assert.ok(el("feedback").textContent.includes(LABELS.de.correct));
  assert.strictEqual(el("next-btn").hidden, false);
});

// --- TST-038 — match-text submit/reveal (REQ-007 AC1/AC2) ---

test("TST-038 match-text submit reveals the solution and marks the sidebar", async () => {
  const { el } = await load(questionFixtures());
  assert.ok(gotoText(el, "Match DE"));
  el("answers").querySelector("#match-input").value = "lima xray";
  el("answers").querySelector(".match-form").fire("submit");

  const solution = el("answers").querySelector(".solution-block");
  assert.ok(solution, "the expected solution is revealed");
  assert.match(solution.textContent, /LIMA X-RAY/);
  assert.ok(el("feedback").textContent.includes(LABELS.de.correct));
  assert.strictEqual(el("answers").querySelector("#match-input").disabled, true);
  assert.strictEqual(el("next-btn").hidden, false);

  const current = el("question-sidebar").querySelector(".sidebar-item.is-current");
  assert.ok(current.classList.contains("is-correct"));
  assert.strictEqual(current.querySelector(".sidebar-mark").textContent, "\u2713");
});

// --- TST-038 — open-text reveal + self-assessment (REQ-007 AC3/AC4) ---

test("TST-038 open-text submit reveals the solution then records the self-assessment", async () => {
  const { el } = await load(questionFixtures());
  assert.ok(gotoText(el, "Open DE"));
  el("answers").querySelector("#open-input").value = "eine Antwort";
  el("answers").querySelector(".open-form").fire("submit");

  assert.match(el("answers").querySelector(".solution-block").textContent, /eine Antwort/);
  const assessButtons = el("answers").querySelectorAll(".assess-btn");
  assert.strictEqual(assessButtons.length, 3);

  const partial = assessButtons.find((button) => button.dataset.choice === "partial");
  partial.fire("click");
  assert.strictEqual(partial.getAttribute("aria-pressed"), "true");
  assert.ok(el("answers").querySelector(".assess-confirm").textContent.includes(LABELS.de.assess_partial));

  const current = el("question-sidebar").querySelector(".sidebar-item.is-current");
  assert.ok(current.classList.contains("is-partial"));
  assert.strictEqual(current.querySelector(".sidebar-mark").textContent, "\u2248"); // the partial glyph
});

// --- TST-038 — revisit re-render (REQ-006 AC4) ---

test("TST-038 a revisit re-renders the recorded result read-only", async () => {
  const { el } = await load(questionFixtures());
  assert.ok(gotoText(el, "Match DE"));
  el("answers").querySelector("#match-input").value = "definitely wrong";
  el("answers").querySelector(".match-form").fire("submit");

  assert.ok(gotoText(el, "Question DE"), "could not navigate away");
  assert.ok(gotoText(el, "Match DE"), "could not navigate back");

  const revisited = el("answers").querySelector("#match-input");
  assert.strictEqual(revisited.disabled, true, "an answered input stays disabled on revisit");
  assert.strictEqual(revisited.value, "definitely wrong");
  assert.ok(el("answers").querySelector(".solution-block"), "the solution is restored on revisit");
  assert.strictEqual(el("next-btn").hidden, false);

  const current = el("question-sidebar").querySelector(".sidebar-item.is-current");
  assert.ok(current.classList.contains("is-wrong"), "the recorded status survives the revisit");
});

// --- Sprint 5 — R4 progress persistence + runtime language switch (REQ-009, REQ-010) ---
// The DOM harness exercises the real training.js wiring: it answers questions, "reloads" by
// re-running the script against the same persisted localStorage, and switches language in place.
// The Playwright E2E layer stays deferred (TASK-010, DEC-008).

/** Answer the currently rendered mcsa question, selecting the correct/wrong row by its text
 *  (the answer order is shuffled, so positions are not stable). */
function answerMcsa(el, correct = true) {
  const rows = el("answers").querySelectorAll(".answer-row");
  const row = rows.find((r) => r.textContent.includes(correct ? "a2" : "a1"));
  assert.ok(row, `no ${correct ? "correct" : "wrong"} answer row found`);
  row.querySelector("input").fire("change");
  el("submit-btn").fire("click");
}

/** Click the language-switch button for `code`. */
function switchTo(el, code) {
  const button = el("lang-switch")
    .querySelectorAll(".lang-btn")
    .find((b) => b.dataset.lang === code);
  assert.ok(button, `no language button for ${code}`);
  button.fire("click");
}

// --- TST-040 — progress survives a reload (REQ-009 AC1) ---

test("TST-040 two answers survive a reload and the summary shows 2 answered / 1 correct (50 %)", async () => {
  const first = await load(questionFixtures());
  assert.ok(gotoText(first.el, "Question DE"));
  answerMcsa(first.el, true); // correct
  assert.ok(gotoText(first.el, "Match DE"));
  first.el("answers").querySelector("#match-input").value = "definitely wrong";
  first.el("answers").querySelector(".match-form").fire("submit"); // wrong

  // "reload": a fresh document and script, same persisted localStorage (new tab / reload).
  const second = await load(questionFixtures(), { localStore: first.localStore });
  const summary = second.el("progress-summary").textContent;
  assert.ok(summary.includes("2 " + LABELS.de.progress_answered), summary);
  assert.ok(summary.includes("1 " + LABELS.de.progress_correct), summary);
  assert.ok(summary.includes("50"), summary);

  // the sidebar statuses are seeded from the persisted record on load.
  const buttons = second.el("question-sidebar").querySelectorAll(".sidebar-item");
  assert.ok(buttons[0].classList.contains("is-correct"), "the correct answer is restored green");
  assert.ok(buttons[1].classList.contains("is-wrong"), "the wrong answer is restored red");
});

test("TST-040 the summary line is a polite live region that updates after each answer", async () => {
  const { el } = await load(questionFixtures());
  const summary = el("progress-summary");
  assert.strictEqual(summary.getAttribute("role"), "status");
  // RVW-216 — role="status" already implies aria-live=polite; the redundant attribute is gone.
  assert.strictEqual(summary.getAttribute("aria-live"), null, "no redundant aria-live");
  assert.ok(summary.textContent.includes("0 "), "the empty state shows 0 answered");
  // RVW-218 — no "— %" placeholder when nothing has been answered yet.
  assert.ok(!summary.textContent.includes("%"), "the empty summary omits the rate segment");

  assert.ok(gotoText(el, "Question DE"));
  answerMcsa(el, true);
  assert.ok(el("progress-summary").textContent.includes("1 "), "the line updates in place");
  assert.ok(el("progress-summary").textContent.includes("100 %"), "the rate appears once answered");
});

// --- TST-042 — reset clears only the current area (REQ-009 AC3) ---

test("TST-042 reset clears the current area's progress and leaves another area untouched", async () => {
  const { el, localStore } = await load(questionFixtures());
  // another exam area's progress, seeded directly.
  localStore.setItem(
    "progress:binnenfunk",
    JSON.stringify({ v: 1, questions: { "9": { attempts: 1, correct: 1, last_at: "2026-12-11T12:00:00.000Z", last_answer: 0 } } }),
  );

  assert.ok(gotoText(el, "Question DE"));
  answerMcsa(el, true);
  assert.ok(el("progress-summary").textContent.includes("1 "));

  el("reset-progress").fire("click"); // opens the confirmation dialog
  assert.strictEqual(el("reset-dialog").hidden, false, "the dialog is shown");

  el("reset-confirm").fire("click"); // confirm

  assert.strictEqual(localStore._map.has("progress:amateurfunk"), false, "the area key is removed");
  assert.strictEqual(localStore._map.has("progress:binnenfunk"), true, "another area is untouched");
  assert.ok(el("progress-summary").textContent.includes("0 "), "the summary is recomputed");
  assert.strictEqual(el("reset-dialog").hidden, true, "the dialog is closed");
  assert.strictEqual(el("reset-progress").disabled, true, "nothing left to reset (RVW-195)");
});

test("TST-042 cancelling the dialog leaves the progress in place", async () => {
  const { el, localStore } = await load(questionFixtures());
  assert.ok(gotoText(el, "Question DE"));
  answerMcsa(el, true);

  el("reset-progress").fire("click");
  el("reset-cancel").fire("click");

  assert.strictEqual(el("reset-dialog").hidden, true);
  assert.strictEqual(localStore._map.has("progress:amateurfunk"), true, "cancel does not clear");
});

// --- TST-046 — the language switch re-renders in place, without a reload (REQ-010 AC1) ---

test("TST-046 switching to FR changes the labels, question and answers in the same view", async () => {
  const { el, calls, document } = await load(questionFixtures(), { lang: "de" });
  assert.ok(gotoText(el, "Question DE"));

  switchTo(el, "fr");

  assert.strictEqual(heading(el), "Question FR", "the question text changed in place");
  assert.strictEqual(el("submit-btn").textContent, LABELS.fr.submit, "the UI labels changed");
  const answerTexts = el("answers")
    .querySelectorAll(".answer-row")
    .map((row) => row.textContent)
    .sort();
  assert.deepStrictEqual(answerTexts, ["a1 fr", "a2 fr"], "the answers changed language in place");
  assert.strictEqual(document.documentElement.lang, "fr", "the document language is updated (RVW-193)");
  assert.strictEqual(calls.length, 3, "the switch does not re-fetch (no reload)");
  assert.strictEqual(
    el("lang-switch").querySelectorAll(".lang-btn").find((b) => b.dataset.lang === "fr").getAttribute("aria-pressed"),
    "true",
  );
});

// --- TST-047 — the switch preserves the session (REQ-010 AC2) ---

test("TST-047 a mid-question switch keeps the question index and the recorded answers", async () => {
  const { el } = await load(questionFixtures(), { lang: "de" });
  assert.ok(gotoText(el, "Question DE"));
  answerMcsa(el, true); // answer the first question
  el("next-btn").fire("click"); // move to the second (match-text)
  assert.strictEqual(heading(el), "Match DE");

  const before = el("question-sidebar").querySelector(".sidebar-item.is-current").dataset.index;
  switchTo(el, "fr");

  assert.strictEqual(
    el("question-sidebar").querySelector(".sidebar-item.is-current").dataset.index,
    before,
    "the same question stays current",
  );
  assert.strictEqual(heading(el), "Match FR");
  assert.ok(
    el("question-sidebar").querySelectorAll(".sidebar-item")[0].classList.contains("is-correct"),
    "the recorded answer of the first question is preserved",
  );
});

// --- TST-049 — the chosen language is remembered across a reload (REQ-010 AC4) ---

test("TST-049 the chosen language is re-applied on reload", async () => {
  const first = await load(questionFixtures(), { lang: "de" });
  switchTo(first.el, "fr");

  const second = await load(questionFixtures(), { lang: "de", localStore: first.localStore });
  assert.strictEqual(second.document.documentElement.lang, "fr", "the stored preference wins");
  assert.strictEqual(
    second.el("lang-switch").querySelectorAll(".lang-btn").find((b) => b.dataset.lang === "fr").getAttribute("aria-pressed"),
    "true",
  );
  assert.strictEqual(second.el("submit-btn").textContent, LABELS.fr.submit);
});

test("TST-049 an out-of-enum stored language falls back to the default (RVW-188)", async () => {
  const first = await load(questionFixtures(), { lang: "de" });
  first.localStore.setItem("training-lang", "en");
  const second = await load(questionFixtures(), { lang: "de", localStore: first.localStore });
  assert.strictEqual(second.document.documentElement.lang, "de");
});

// --- Sprint 5 FIX — review findings (RVW-202…332) ---

test("RVW-202 the persisted mcsa answer is the catalogue index, not the shuffled position", async () => {
  const originalRandom = Math.random;
  Math.random = () => 0; // forces the shuffle to swap, so the correct answer shows first
  try {
    const { el, localStore } = await load(questionFixtures());
    assert.ok(gotoText(el, "Question DE"));
    answerMcsa(el, true); // "a2" is catalogue index 1
    const record = JSON.parse(localStore.getItem("progress:amateurfunk"));
    assert.strictEqual(
      record.questions["101"].last_answer,
      1,
      "the record must hold the catalogue index, not the display position",
    );
    assert.strictEqual(record.questions["101"].last_status, "correct");
  } finally {
    Math.random = originalRandom;
  }
});

test("RVW-203 the reset dialog traps Tab and makes the background inert", async () => {
  const { el, document } = await load(questionFixtures());
  assert.ok(gotoText(el, "Question DE"));
  answerMcsa(el, true);
  el("reset-progress").fire("click");

  assert.strictEqual(el("reset-dialog").hidden, false, "the dialog is shown");
  assert.strictEqual(el("training-app").inert, true, "the background is inert while open");
  assert.strictEqual(document.activeElement, el("reset-cancel"), "focus starts on the safe action");

  el("reset-confirm").focus(); // the last focusable
  el("reset-dialog").dispatchEvent({ type: "keydown", key: "Tab" });
  assert.strictEqual(document.activeElement, el("reset-cancel"), "Tab wraps to the first control");

  el("reset-cancel").focus(); // the first focusable
  el("reset-dialog").dispatchEvent({ type: "keydown", key: "Tab", shiftKey: true });
  assert.strictEqual(document.activeElement, el("reset-confirm"), "Shift+Tab wraps to the last");

  el("reset-cancel").fire("click");
  assert.strictEqual(el("training-app").inert, false, "the background is released on close");
});

test("RVW-204 a reload restores the last verdict (partial included) and renders read-only", async () => {
  const first = await load(questionFixtures());
  assert.ok(gotoText(first.el, "Open DE"));
  first.el("answers").querySelector("#open-input").value = "une réponse";
  first.el("answers").querySelector(".open-form").fire("submit");
  first.el("answers").querySelectorAll(".assess-btn").find((b) => b.dataset.choice === "partial").fire("click");

  const second = await load(questionFixtures(), { localStore: first.localStore });
  const buttons = second.el("question-sidebar").querySelectorAll(".sidebar-item");
  assert.ok(buttons[2].classList.contains("is-partial"), "the partial verdict is restored, not 'wrong'");

  assert.ok(gotoText(second.el, "Open DE"));
  const field = second.el("answers").querySelector("#open-input");
  assert.strictEqual(field.disabled, true, "a seeded question renders read-only");
  assert.strictEqual(field.value, "une réponse", "the recorded answer is restored");
});

test("RVW-206 open-text records one attempt at submit and only updates the outcome on re-assessment", async () => {
  const { el, localStore } = await load(questionFixtures());
  assert.ok(gotoText(el, "Open DE"));
  el("answers").querySelector("#open-input").value = "une réponse";
  el("answers").querySelector(".open-form").fire("submit");

  const assess = el("answers").querySelectorAll(".assess-btn");
  assess.find((b) => b.dataset.choice === "correct").fire("click");
  assess.find((b) => b.dataset.choice === "partial").fire("click");
  assess.find((b) => b.dataset.choice === "correct").fire("click");

  const entry = JSON.parse(localStore.getItem("progress:amateurfunk")).questions["103"];
  assert.strictEqual(entry.attempts, 1, "three assessments are still one attempt");
  assert.strictEqual(entry.last_status, "correct", "the outcome follows the last assessment");
});

test("RVW-207 a language switch keeps an unsubmitted typed answer", async () => {
  const { el } = await load(questionFixtures(), { lang: "de" });
  assert.ok(gotoText(el, "Match DE"));
  el("answers").querySelector("#match-input").value = "half typed";
  switchTo(el, "fr");
  assert.strictEqual(heading(el), "Match FR", "the question changed language");
  assert.strictEqual(
    el("answers").querySelector("#match-input").value,
    "half typed",
    "the unsubmitted text is preserved",
  );
});

test("RVW-241 a revealed solution changes language on switch (REQ-010 AC1)", async () => {
  const { el } = await load(questionFixtures(), { lang: "de" });
  assert.ok(gotoText(el, "Open DE"));
  el("answers").querySelector("#open-input").value = "eine Antwort";
  el("answers").querySelector(".open-form").fire("submit");
  assert.match(el("answers").querySelector(".solution-block").textContent, /eine Antwort/);

  switchTo(el, "fr");
  assert.match(
    el("answers").querySelector(".solution-block").textContent,
    /une réponse/,
    "the revealed solution changed language in place (no re-fetch)",
  );
});

test("RVW-205 switching language updates the navigation links and the URL", async () => {
  const { el, historyCalls } = await load(questionFixtures(), { lang: "de" });
  assert.strictEqual(el("about-link").getAttribute("href"), "/about?lang=de");

  switchTo(el, "fr");

  assert.strictEqual(el("about-link").getAttribute("href"), "/about?lang=fr", "the nav link follows the switch");
  assert.ok(
    historyCalls.some((url) => url.includes("lang=fr")),
    "the URL is updated with history.replaceState",
  );
});

test("RVW-212 the language switch keeps focus on the switch", async () => {
  const { el, document } = await load(questionFixtures(), { lang: "de" });
  assert.ok(gotoText(el, "Question DE"));
  switchTo(el, "fr");
  assert.strictEqual(
    document.activeElement,
    el("lang-switch").querySelectorAll(".lang-btn").find((b) => b.dataset.lang === "fr"),
    "focus stays on the switch, not the heading",
  );
});

test("RVW-219 reset after the last question clears the stale end-state", async () => {
  const { el } = await load(questionFixtures());
  assert.ok(gotoText(el, "Question DE"));
  answerMcsa(el, true);
  assert.ok(gotoText(el, "Match DE"));
  el("answers").querySelector("#match-input").value = "x";
  el("answers").querySelector(".match-form").fire("submit");
  assert.ok(gotoText(el, "Open DE"));
  el("answers").querySelector("#open-input").value = "x";
  el("answers").querySelector(".open-form").fire("submit");
  el("answers").querySelectorAll(".assess-btn")[0].fire("click");
  el("next-btn").fire("click"); // finishes the session
  assert.ok(el("feedback").textContent.includes(LABELS.de.finished));

  el("reset-progress").fire("click");
  el("reset-confirm").fire("click");

  assert.notStrictEqual(el("feedback").textContent, LABELS.de.finished, "the stale end message is gone");
  assert.ok(el("answers").querySelector(".answer-row"), "the session is shown again");
});

test("RVW-301 after reset focus lands on a still-focusable target", async () => {
  const { el, document } = await load(questionFixtures());
  assert.ok(gotoText(el, "Question DE"));
  answerMcsa(el, true);
  el("reset-progress").fire("click");
  el("reset-confirm").fire("click");

  assert.strictEqual(el("reset-progress").disabled, true, "the trigger is disabled after reset");
  assert.notStrictEqual(document.activeElement, null, "focus is not lost to the body");
  assert.strictEqual(document.activeElement, el("training-heading"));
});

test("RVW-332 practise again makes questions answerable while keeping the statistics", async () => {
  const first = await load(questionFixtures());
  assert.ok(gotoText(first.el, "Question DE"));
  answerMcsa(first.el, true);

  const second = await load(questionFixtures(), { localStore: first.localStore });
  assert.ok(gotoText(second.el, "Question DE"));
  assert.strictEqual(
    second.el("answers").querySelectorAll(".answer-row input")[0].disabled,
    true,
    "on reload the answered question is seeded read-only",
  );

  second.el("practice-again").fire("click");

  assert.ok(second.el("progress-summary").textContent.includes("1 "), "the statistics are kept");
  const inputs = second.el("answers").querySelectorAll(".answer-row input");
  assert.strictEqual(inputs.some((input) => input.disabled), false, "the question is answerable again");
});
