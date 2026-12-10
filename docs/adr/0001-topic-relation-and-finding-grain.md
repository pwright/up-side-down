# ADR-0001: Separate TopicRelation (topic-grain) from Finding (finding-grain)

**Status**: accepted

## Context

The gap browser needs a JSON data model. The initial proposal was a single `GapEntry` type with a `state` field and an optional `checkGroup` field — one entry per topic, covering all four states (matched, excluded-downstream, gap, downstream-only).

The alternative is two types at different grains: `TopicRelation` at topic-grain and `Finding` at finding-grain.

## Decision

Use two separate types.

A `TopicRelation` records the correspondence state for one upstream/downstream path pair. A `Finding` records a specific quality issue within a matched pair, belonging to exactly one `CheckGroup`. A matched `TopicRelation` has zero or many `Finding`s.

## Consequences

- A single matched topic can produce multiple `Finding`s (e.g., a content-completeness issue and a conversion artifact) without duplicating the topic-level record.
- The `checkGroup` field is unambiguous: it belongs to `Finding`, never to `TopicRelation`.
- The word "gap" is reserved for the `TopicRelation` state, not overloaded to mean "quality issue."
- The JSON has three collections: `topicRelations[]`, `findings[]`, `exclusionPolicies[]`.
- The build script reads aem-dita outputs and populates `topicRelations[]` and `findings[]` separately.

## Alternatives considered

**Single-grain GapEntry**: one entry per topic, `checkGroup` nullable (only set for matched-state quality issues). Simpler to query but forces `checkGroup` to be absent for all non-matched states, makes multi-finding topics awkward (requires array of checkGroups on one entry), and conflates topic-level state with finding-level detail.
