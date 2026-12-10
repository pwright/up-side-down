Type: grilling
Status: resolved

## Question

What does the interactive Examples tab do?

## Answer

A filterable table/list of TopicRelations. Readers can filter by:
- State (matched / excluded-downstream / gap / downstream-only)
- CheckGroup (for matched-state entries with Findings)

Each row shows: state badge, upstream path (if any), downstream path (if any), title, description, reason (for exclusions and gaps).

The four-state model is the core teaching concept — showing "matched" alongside the gap states teaches writers what success looks like, not just what failure looks like.

The `downstream-only` state (downstream topic with no upstream equivalent) is a new concept not currently modelled in `aem-dita` — the site makes it explicit as the fourth state.
