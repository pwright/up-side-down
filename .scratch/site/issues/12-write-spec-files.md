Type: task
Status: closed

## Resolution

Written and committed to repo root:

- `SPEC.md` — full product specification covering purpose, architecture, data contracts (TopicRelation/Finding/ExclusionPolicy schemas, examples.json format, IIFE global USD_DATA), four UI tabs, build script parsing rules (concrete rules for excluded-downstream.md and todo.md formats), GitHub Actions workflow, NFRs, and attribution.
- `AGENTS.md` — sources of truth, working rules, commands (build:data, lint, test, gate), definition of done, and when-stuck protocol.
- `BACKLOG.md` — 12 ordered tasks across 4 epics (E0 Foundations, E1 Data Model, E2 App Shell, E3 Tab Content, E4 Quality & Hosting); each row has an id (USD-NNN), size, priority, and concrete acceptance criteria. An agent loop can begin at USD-001 immediately.

## Question

Write `SPEC.md`, `AGENTS.md`, and `BACKLOG.md` for the `up-side-down` repo.

These files are the destination of the wayfinding effort. They must be complete enough that an agent loop can implement the site without further decisions.

**Inputs**:
- All settled decisions from `.scratch/site/issues/01` through `10`.
- Domain model: `CONTEXT.md`, `docs/adr/0001-topic-relation-and-finding-grain.md`.
- nis2 patterns surfaced in issue `11`.
- Reference repo: `/home/paulwright/repos/aem/nis2-assessment-main/` (for structure and style).

**SPEC.md must cover**:
- Purpose and scope (audience, goals, non-goals)
- Architecture (stack, principles, offline-first, vendored deps)
- Repo layout
- Data model (three JSON collections, schema per type)
- UI sections (four tabs, what each contains)
- Build script spec (`build:data`: inputs, outputs, merge logic)
- Hosting (GitHub Actions workflow for Pages)
- Branding (methodology-first naming, Skupper/RHSI as case study)
- Attribution and licence notice

**AGENTS.md** must cover (matching nis2's structure):
- Sources of truth
- Working rules (one task per session, no invented facts, etc.)
- Commands (`npm test`, `npm run lint`, `npm run build:data`, `npm run gate`)
- Definition of done
- Gate

**BACKLOG.md**: ordered task table with one row per implementation unit (checkbox, task id, description, acceptance criteria).
