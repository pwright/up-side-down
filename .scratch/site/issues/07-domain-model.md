Type: grilling
Status: resolved

## Question

What is the data model for the gap browser?

## Answer

Three JSON collections (see `CONTEXT.md` for full definitions, `docs/adr/0001` for the grain decision):

- `topicRelations[]` — topic-grain records. Each has: state, upstreamPath?, downstreamPath?, title, description, reason?, policyId?, isReal.
- `findings[]` — finding-grain quality issues within matched TopicRelations. Each has: topicRelationId, checkGroup, severity, description, isReal.
- `exclusionPolicies[]` — lookup table. Each has: id, pathPattern, direction, reason.

Key terms: TopicRelation, Finding, CheckGroup, ExclusionPolicy, gap (state only), isReal — all defined in `CONTEXT.md`.
