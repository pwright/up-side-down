# Wayfinder map: up-side-down site
Label: wayfinder:map

## Destination

A `SPEC.md` + `AGENTS.md` + `BACKLOG.md` for the `up-side-down` repo — a complete handoff that an agent loop can implement without further decisions. The site educates any technical writer on the upstream/downstream doc cross-check methodology, using Skupper/RHSI as the worked example.

## Notes

Domain: upstream/downstream documentation management; DITA/AEM; static web applications.
Consult skills: `grilling`, `domain-modeling`.
Stack constraint: identical to `nis2-assessment-main` — vanilla HTML5/CSS3, classic scripts, no ES modules, no fetch for data, zero backend, vendored deps, offline-first, GitHub Pages.
Reference repo for patterns: `/home/paulwright/repos/aem/nis2-assessment-main/`.
Source content: `/home/paulwright/repos/aem/aem-dita/`.
Domain model: `CONTEXT.md` and `docs/adr/0001-topic-relation-and-finding-grain.md`.

## Decisions so far

- [Audience and purpose](issues/01-audience-and-purpose.md): Any technical writer; Skupper/RHSI is the worked example of a general methodology, not an internal tool. Methodology leads, Skupper/RHSI secondary.
- [Site form](issues/02-site-form.md): Hybrid — short narrative intro on each tab leading into interactive/data-driven content. Four tabs: Why, How, Examples (gap browser), Apply (printable checklist).
- [Content approach](issues/03-content-approach.md): Mix of real aem-dita anchor entries (from `excluded-downstream.md` and `todo.md`) and invented illustrative examples. `isReal` boolean marks the distinction.
- [Technical constraints](issues/04-technical-constraints.md): Identical stack to nis2-assessment-main. Build script (like nis2's `build:data`) reads aem-dita files and generates data JSON.
- [Destination shape](issues/05-destination-shape.md): Wayfinding produces SPEC.md + AGENTS.md + BACKLOG.md. Building the site is a separate effort driven by those files.
- [Gap browser design](issues/06-gap-browser-design.md): Filterable table/list. Shows all four TopicRelation states: matched, excluded-downstream, gap, downstream-only. The four-state model is the core teaching concept.
- [Domain model](issues/07-domain-model.md): TopicRelation (topic-grain) + Finding (finding-grain) + ExclusionPolicy (lookup). Three JSON collections. See ADR-0001.
- [Hosting](issues/08-hosting.md): Local `index.html` works by double-click; GitHub Pages workflow included in BACKLOG.
- [Apply tab](issues/09-apply-tab.md): Printable checklist styled for print-to-PDF. No interactivity. Covers all six CheckGroups.
- [Data build script](issues/10-data-build-script.md): Node script reads aem-dita `excluded-downstream.md` and `todo.md`; generates `data/generated/topic-relations.js`. Hand-authored invented examples live in `data/examples.json`.
- [nis2 pattern research](issues/11-nis2-pattern-research.md): Surfaced repo layout, data format (IIFE + global variable pattern), build script (zero-dep Node, `JSON.stringify` → IIFE wrapper), GitHub Actions workflow (build+deploy jobs, `dist/` assembly), tab wiring (aria-selected + hidden, roving tabindex), print stylesheet (A4, `break-inside: avoid`, closed `<details>` forced open), and vendored Chart.js 4.6.2.
- [Write spec files](issues/12-write-spec-files.md): `SPEC.md`, `AGENTS.md`, and `BACKLOG.md` written to the repo root. 12 tasks across 4 epics; agent loop can begin at USD-001.

## Not yet specified

None — all decisions are settled. The frontier is the spec-writing task.

## Out of scope

- Building or deploying the actual website (this effort ends at the spec handoff).
- Extending the methodology to doc sets other than Skupper/RHSI (future effort).
- An `excluded-upstream.md` file in aem-dita (noted as a gap in the existing repo; the site will describe the concept, but creating the file is not in scope here).
