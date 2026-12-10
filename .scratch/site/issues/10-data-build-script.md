Type: grilling
Status: resolved

## Question

How is the data JSON generated and kept in sync with aem-dita?

## Answer

A Node build script (`scripts/build-data.js`) runs as `npm run build:data`:
1. Reads `../aem-dita/excluded-downstream.md` and `../aem-dita/todo.md`.
2. Parses them to extract real TopicRelations (setting `isReal: true`).
3. Merges with hand-authored `data/examples.json` (invented examples, `isReal: false`).
4. Writes `data/generated/topic-relations.js` as a classic script (a global variable assignment, not an ES module export).

The generated file is committed (like nis2's `data/generated/*.js`) so the site works offline without running the build step.

The aem-dita path is a sibling directory assumption: `../aem-dita/` relative to the up-side-down repo root.
