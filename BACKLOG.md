# Backlog: Up-Side-Down Site

Companion to [SPEC.md](SPEC.md). Size: S ≤ 2 h, M ≈ half-day, L ≈ 1 day. Priority: P0 = must ship, P1 = release 1.0.

## How this file is used

- A task is a table row starting with `[ ]` (open) or `[x]` (done).
- Take the **first open, unblocked row** in milestone order (M0, M1, M2), P0 before P1 within an epic.
- A row is ticked only when its acceptance criteria are met and tests pass.
- If a task is blocked, append a dated `Blocked (YYYY-MM-DD): reason` line below the row instead of ticking it.

## Milestones

| Milestone | Outcome | Epics |
|---|---|---|
| **M0 Foundations** | Repo scaffold, CI, npm scripts ready | E0 |
| **M1 Core** | Data model, build script, all four tabs working offline | E1, E2, E3 |
| **M2 Quality & Hosting** | Lint, accessibility, GitHub Pages deployment | E4 |

```mermaid
flowchart LR
  E0 --> E1
  E0 --> E2
  E1 --> E3
  E2 --> E3
  E3 --> E4
```

---

## E0: Foundations (M0)

| | ID | Task | Pri | Size | Acceptance criteria |
|---|---|---|---|---|---|
| [x] | USD-001 | Repo scaffold | P0 | S | `index.html` stub (single `<h1>`, four tab buttons, four empty panels), `package.json` with `name`, `version`, `scripts` stubs (all print "not yet implemented"), `css/`, `js/`, `data/`, `data/generated/`, `data/examples.json` (empty `{topicRelations:[],findings:[],exclusionPolicies:[]}`), `schemas/`, `scripts/`, `tests/`, `.github/workflows/`; `README.md` with attribution notice from SPEC §8; `LICENSE` (Apache-2.0); `.gitignore` (node_modules, dist); empty `CHANGELOG.md`. |
| [x] | USD-002 | CI pipeline and npm scripts | P0 | S | `npm test` runs `node --test tests/data.test.js` (even if the file is empty); `npm run lint` exits 0; `npm run build:data` prints "not yet implemented" and exits 0; `npm run gate` chains lint + test + build:data. `.github/workflows/pages.yml` exists with build job (checkout, Node 20, `npm install`, `npm run lint`, `npm test`, `npm run build:data`) and a deploy job stub. CI passes on push. |

---

## E1: Data Model and Build (M1)

Depends on E0.

| | ID | Task | Pri | Size | Acceptance criteria |
|---|---|---|---|---|---|
| [x] | USD-010 | JSON Schema for `data/examples.json` | P0 | S | `schemas/data.schema.json` defines schemas for `TopicRelation`, `Finding`, and `ExclusionPolicy` matching SPEC §3.2–3.4; covers required fields, enum values (`state`, `severity`, `direction`, `checkGroup`). `npm test` runs `node --test tests/data.test.js` which validates `data/examples.json` against the schema using Node's built-in assert; test passes on the empty examples file. |
| [x] | USD-011 | Author `data/examples.json` | P0 | M | Covers all four `state` values across `topicRelations[]`; Findings cover all six CheckGroup names; at least 2 `matched` entries each with 1–3 Findings; at least 2 `gap` entries; at least 1 `excluded-downstream` entry with a matching ExclusionPolicy; at least 1 `downstream-only` entry. All entries have `isReal: false`. All ids use the `tr-ex-`, `f-ex-`, `ep-ex-` prefix convention. Schema test passes. |
| [x] | USD-012 | Build script `scripts/build-data.js` | P0 | M | Zero npm dependencies (Node built-ins only). Reads `../aem-dita/excluded-downstream.md` and `../aem-dita/todo.md` per the parsing rules in SPEC §5.3; if the sibling repo is absent, prints the error message from SPEC §5.2 and continues with examples only. Reads `data/examples.json`. Merges all three sources. Writes `data/generated/topic-relations.js` as the IIFE global `USD_DATA` (SPEC §3.6). Prints entry counts to stdout. `npm run build:data` exits 0; `data/generated/topic-relations.js` is valid JS that can be loaded with `<script>`. |
| [x] | USD-013 | Data tests | P1 | S | `tests/data.test.js` asserts: (1) all `Finding.topicRelationId` values reference an existing `TopicRelation.id` in the same dataset; (2) all `TopicRelation.policyId` values reference an existing `ExclusionPolicy.id`; (3) all ids are unique across each collection; (4) every `matched`-state TopicRelation has both `upstreamPath` and `downstreamPath`; (5) every `gap`-state TopicRelation has `reason`. Tests run against the generated `data/generated/topic-relations.js` data (loaded via `require` with the IIFE eval'd). `npm test` passes. |

---

## E2: App Shell (M1)

Depends on E0.

| | ID | Task | Pri | Size | Acceptance criteria |
|---|---|---|---|---|---|
| [x] | USD-020 | App shell: four tabs and CSS foundation | P0 | M | `index.html` has four tab buttons (`role="tab"`) and four panels (`role="tabpanel"`) wired with `aria-controls` / `aria-labelledby` per SPEC §4.1; loads `css/tokens.css`, `css/layout.css`, `data/generated/topic-relations.js` (via `<script>`), `js/app.js` (via `<script>`) in correct order. `js/app.js` implements `activateTab`, tab click handlers, and keyboard navigation (Arrow Left/Right/Home/End with roving tabindex) per SPEC §4.1. `css/tokens.css` defines colour, type, and spacing tokens. `css/layout.css` provides responsive layout (tabs at top, panel below, mobile-friendly). Opening `index.html` from `file://` shows the Why tab active; clicking any tab switches panels without a page load. |

---

## E3: Tab Content (M1)

Depends on E1 (Examples tab needs `USD_DATA`) and E2 (all tabs need the shell).

| | ID | Task | Pri | Size | Acceptance criteria |
|---|---|---|---|---|---|
| [x] | USD-030 | Why tab: static HTML narrative | P1 | S | The Why panel in `index.html` contains the three narrative sections from SPEC §4.2 (what upstream/downstream means; why gaps occur; what breaks). Skupper/RHSI named as the case study. No JS required. Readable and well-formatted. |
| [x] | USD-031 | How tab: static HTML methodology reference | P1 | M | The How panel in `index.html` contains: (1) four-state TopicRelation table from SPEC §4.3; (2) six-CheckGroup reference table from SPEC §4.3; each CheckGroup has a one-paragraph description matching SPEC §4.6. The word "gap" is used only for the TopicRelation state, not to mean quality issue (consistent with CONTEXT.md). |
| [x] | USD-032 | Examples tab: gap browser | P0 | L | `js/browser.js` reads `window.USD_DATA` on `DOMContentLoaded`; builds the filterable table in the Examples panel per SPEC §4.4; renders all columns (state badge, paths, title, description/reason, isReal badge) using `document.createElement` and `element.textContent` only; renders Finding sub-rows for matched entries; wires State button-group and CheckGroup dropdown filters; filter combinations update the table in place without a page reload. Opening `index.html` from `file://` and switching to Examples shows all entries; filters reduce the rows correctly. |
| [x] | USD-033 | Apply tab: printable checklist | P1 | M | The Apply panel in `index.html` contains six `<section>` elements, one per CheckGroup; each has a `<h2>` with the CheckGroup name and a `<ul>` of 4–6 ChecklistItems phrased as "Check that …"; items are based on the aem-dita AGENTS.md comparison check groups (A–F). No JS required. |
| [x] | USD-034 | Print stylesheet | P1 | S | `css/print.css` loaded in `index.html` with `media="print"`; covers `@page` A4 margins, hides nav and tab buttons, force-shows only the Apply panel (SPEC §4.6), hides all other panels, sets page-break strategy (SPEC §4.6), resets colours to black-on-white. Printing the page from any tab produces a clean Apply checklist at A4. |

---

## E4: Quality and Hosting (M2)

Depends on E3.

| | ID | Task | Pri | Size | Acceptance criteria |
|---|---|---|---|---|---|
| [x] | USD-040 | Lint: no CDN URLs | P0 | S | `npm run lint` runs a Node script (`scripts/lint.js` or inline in `package.json`) that searches all `.html`, `.css`, and `.js` files (excluding `node_modules/` and `dist/`) for external URL patterns (`https?://` not matching `localhost` or same-origin). Fails with a list of offending lines if any CDN URL is found. Passes on the current repo. |
| [x] | USD-041 | GitHub Pages deployment | P1 | S | `.github/workflows/pages.yml` fully implements the SPEC §6 build + deploy jobs (replace the stub from USD-002). The site deploys to `https://pwright.github.io/up-side-down/` on push to `main`. All relative paths work under the sub-path. |
| [x] | USD-042 | Accessibility pass | P1 | S | Tab keyboard navigation verified: Arrow Left/Right navigate between tabs; Home/End jump to first/last; Enter activates; focus is managed correctly on panel switch. The gap browser table has `scope="col"` on `<th>` elements. State badges have descriptive text (not colour alone): each badge's visible text names the state (e.g. "matched", "gap"). `npm run lint` or a separate accessibility test script (`scripts/a11y.js`) confirms no obvious violations. |

---

## Blocked / notes

_(Append dated lines here when a task is blocked.)_
