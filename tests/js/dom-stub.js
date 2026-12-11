// Minimal DOM stub for the training.js wiring tests (RVW-134, TST-038).
//
// The project has no build step and no runtime dependency (no jsdom / package.json), so
// training.js cannot be exercised in a browser under `node --test`. This stub implements just
// enough of the DOM — elements, text nodes, classList, dataset, attributes, events and a small
// CSS-selector matcher (tag / .class / #id / [data-*="…"] / descendant) — to run the script
// unmodified and assert the rendered result. It is a test double, not a browser: layout, real
// focus and live-region behaviour are out of scope (E2E stays deferred to TASK-010).
"use strict";

const { EventEmitter } = require("node:events");

// The element that currently holds focus (RVW-203/RVW-301/RVW-212): the stub does not lay out
// or move focus itself, so training.js's focus handling is only observable if focus() records
// the active element. Shared per process; tests inspect it right after the interaction.
let activeElement = null;

class TextNode {
  constructor(data) {
    this.nodeType = 3;
    this.data = String(data);
    this.childNodes = [];
    this.parentNode = null;
  }
  get textContent() {
    return this.data;
  }
  set textContent(value) {
    this.data = String(value);
  }
}

class Element {
  constructor(tagName) {
    this.nodeType = 1;
    this.tagName = String(tagName).toUpperCase();
    this.childNodes = [];
    this.parentNode = null;
    this._attributes = Object.create(null);
    this._events = new EventEmitter();
    this._classes = new Set();
    this._text = "";
    this.dataset = {};
    this.id = undefined;
    this.value = "";
    this.disabled = false;
    this.hidden = false;
    this._focused = false;
  }

  get className() {
    return [...this._classes].join(" ");
  }
  set className(value) {
    this._classes = new Set(String(value || "").split(/\s+/).filter(Boolean));
  }

  get classList() {
    const classes = this._classes;
    return {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
      contains: (name) => classes.has(name),
      toggle: (name, force) => {
        if (force === undefined) {
          if (classes.has(name)) {
            classes.delete(name);
            return false;
          }
          classes.add(name);
          return true;
        }
        if (force) classes.add(name);
        else classes.delete(name);
        return Boolean(force);
      },
    };
  }

  get textContent() {
    if (this.childNodes.length) return this.childNodes.map((node) => node.textContent).join("");
    return this._text;
  }
  set textContent(value) {
    this.childNodes = [];
    this._text = value == null ? "" : String(value);
  }

  appendChild(node) {
    node.parentNode = this;
    this.childNodes.push(node);
    return node;
  }

  setAttribute(name, value) {
    this._attributes[String(name)] = String(value);
  }
  getAttribute(name) {
    const key = String(name);
    return Object.prototype.hasOwnProperty.call(this._attributes, key)
      ? this._attributes[key]
      : null;
  }
  removeAttribute(name) {
    delete this._attributes[String(name)];
  }

  addEventListener(type, listener) {
    this._events.on(type, listener);
  }
  dispatchEvent(event) {
    const e = event || {};
    e.target = e.target || this;
    if (typeof e.preventDefault !== "function") e.preventDefault = () => { e.defaultPrevented = true; };
    this._events.emit(e.type, e);
    return !e.defaultPrevented;
  }
  /** Test helper: dispatch a bare event of the given type at this element. */
  fire(type) {
    return this.dispatchEvent({ type });
  }

  focus() {
    activeElement = this;
    this._focused = true;
  }

  querySelector(selector) {
    return queryAll(this, selector)[0] || null;
  }
  querySelectorAll(selector) {
    return queryAll(this, selector);
  }
}

/** Match one compound selector part (tag / #id / .class / [data-*="…"]) against an element. */
function matchesSimple(el, part) {
  if (!el || el.nodeType !== 1) return false;

  const attributes = [];
  const core = part.replace(/\[([^\]=]+)(?:="([^"]*)")?\]/g, (_all, name, value) => {
    attributes.push([name, value]);
    return "";
  });
  for (const [name, value] of attributes) {
    if (name.startsWith("data-")) {
      const key = name.slice(5).replace(/-([a-z])/g, (_m, ch) => ch.toUpperCase());
      const actual = el.dataset[key] === undefined ? "" : el.dataset[key];
      if (value === undefined ? el.dataset[key] === undefined : String(actual) !== value) return false;
    } else {
      const actual = el.getAttribute(name);
      if (value === undefined) {
        if (actual === null) return false; // presence selector, e.g. [href]
      } else if (String(actual === null ? "" : actual) !== value) {
        return false;
      }
    }
  }

  const tag = core.match(/^[A-Za-z][\w-]*/);
  if (tag && el.tagName !== tag[0].toUpperCase()) return false;

  const id = core.match(/#([\w-]+)/);
  if (id && String(el.id || el.getAttribute("id") || "") !== id[1]) return false;

  for (const cls of core.match(/\.([\w-]+)/g) || []) {
    if (!el.classList.contains(cls.slice(1))) return false;
  }
  return true;
}

/**
 * Match an element against a full selector, including descendant combinators: the element must
 * match the last part, with an ancestor chain matching the preceding parts (e.g. ".answer-row
 * input" matches the input, not the row).
 */
function matchesSelector(el, selector) {
  const parts = String(selector).trim().split(/\s+/);
  // the element itself must match the last part; preceding parts must match strict ancestors.
  if (!matchesSimple(el, parts[parts.length - 1])) return false;
  let node = el;
  for (let i = parts.length - 2; i >= 0; i--) {
    node = node.parentNode;
    while (node && !(node.nodeType === 1 && matchesSimple(node, parts[i]))) {
      node = node.parentNode;
    }
    if (!node) return false;
  }
  return true;
}

function queryAll(root, selector) {
  const out = [];
  const walk = (el) => {
    for (const child of el.childNodes) {
      if (child.nodeType !== 1) continue;
      if (matchesSelector(child, selector)) out.push(child);
      walk(child);
    }
  };
  walk(root);
  return out;
}

/** Create an empty document with getElementById / createElement / createTextNode. */
function createDocument() {
  const byId = Object.create(null);
  const all = []; // every element created via this document, for a flat querySelectorAll
  return {
    get activeElement() {
      return activeElement;
    },
    getElementById(id) {
      return byId[id] || null;
    },
    createElement(tag) {
      const element = new Element(tag);
      all.push(element);
      return element;
    },
    createTextNode(data) {
      return new TextNode(data);
    },
    /** Flat scan of every created element (enough for the "a[href]" link query, RVW-205). */
    querySelectorAll(selector) {
      return all.filter((element) => matchesSimple(element, String(selector).trim()));
    },
    /** Register an element under an id (test setup helper — mirrors `id="…"` in the page). */
    register(element, id) {
      element.id = id;
      byId[id] = element;
      return element;
    },
  };
}

module.exports = { Element, TextNode, createDocument };
