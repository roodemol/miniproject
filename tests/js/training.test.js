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
const TRAINING_PATH = require.resolve("../../src/static/training.js");

/** The training labels the page hands to the script, built from the real DE resources. */
const LABELS = (() => {
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, "../../src/i18n/de.json"), "utf8"));
  const out = {};
  for (const [key, value] of Object.entries(de)) {
    if (key.startsWith("training.")) out[key.split(".").pop()] = value;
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
  document.register(app, "training-app");

  const labelsScript = document.createElement("script");
  labelsScript.textContent = JSON.stringify(LABELS);
  document.register(labelsScript, "training-labels");

  for (const [id, tag] of [
    ["training-status", "p"],
    ["progress", "p"],
    ["question-container", "div"],
    ["answers", "div"],
    ["feedback", "p"],
    ["submit-btn", "button"],
    ["next-btn", "button"],
    ["retry-btn", "button"],
    ["question-sidebar", "nav"],
  ]) {
    document.register(document.createElement(tag), id);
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

/** Load the real training.js against a fresh document and its stub globals. */
async function load(fixtures, opts = {}) {
  const document = createDocument();
  makeDom(document, opts);
  const calls = [];
  const storage = new Map();

  globalThis.document = document;
  globalThis.window = {
    TrainingSession: require(SESSION_PATH),
    sessionStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: (key) => storage.delete(key),
    },
    console,
  };
  globalThis.fetch = fetchStub(fixtures, calls);

  delete require.cache[TRAINING_PATH];
  require(TRAINING_PATH); // runs the IIFE
  await tick();
  return { document, el: (id) => document.getElementById(id), calls };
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
  assert.ok(el("feedback").textContent.includes(LABELS.correct));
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
  assert.ok(el("feedback").textContent.includes(LABELS.correct));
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
  assert.ok(el("answers").querySelector(".assess-confirm").textContent.includes(LABELS.assess_partial));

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
