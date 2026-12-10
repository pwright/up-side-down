# CONTEXT.md — up-side-down domain glossary

## Terms

### upstream
Documentation produced in the open-source Skupper project. Source format is Markdown. Lives in `skupper-docs/` (fetched from `skupperproject/skupper-docs`, `input/` branch).

### downstream
Documentation produced for Red Hat Service Interconnect (RHSI) in AEM Guides. Source format is DITA 1.3 XML. Lives in `content/` (mirroring the AEM DAM structure).

### TopicRelation
A topic-grain record of the correspondence between an upstream path and a downstream path. Every topic in scope has exactly one TopicRelation. Has four mutually exclusive states:

| State | Meaning |
|---|---|
| `matched` | An upstream topic has a downstream equivalent. The pair has been cross-checked. |
| `excluded-downstream` | An upstream topic is deliberately not ported to downstream. An ExclusionPolicy explains why. |
| `gap` | An upstream topic exists with no downstream equivalent and no ExclusionPolicy covers it. Requires a decision. |
| `downstream-only` | A downstream topic has no upstream equivalent. May be an intentional RHSI-specific addition or an orphan. |

### Finding
A finding-grain record of a specific quality issue discovered within a `matched` TopicRelation. A matched TopicRelation has zero or many Findings. Each Finding belongs to exactly one CheckGroup. The word "gap" is **not** used for Findings — it refers only to the TopicRelation state.

### CheckGroup
One of six cross-check categories applied to matched TopicRelations:
1. Navigation integrity
2. Content completeness
3. Structural integrity
4. Links and cross-references
5. Conversion artifacts
6. Technical accuracy

### ExclusionPolicy
A standing decision to exclude a path pattern from downstream (direction: `excluded-downstream`) or to accept a downstream path with no upstream equivalent (direction: `downstream-only`). Referenced by TopicRelations of the corresponding state. Multiple TopicRelations may reference the same ExclusionPolicy.

### gap (state)
Specifically: the TopicRelation state where an upstream topic exists, has no downstream equivalent, and no ExclusionPolicy covers it. Not synonymous with "quality issue" or "Finding."

### ChecklistItem
An actionable step in the Apply checklist. Belongs to exactly one CheckGroup. Used in the Apply tab (print-to-PDF checklist).

### isReal
A boolean property on TopicRelation and Finding. `true` = sourced from real aem-dita analysis output (`excluded-downstream.md`, `todo.md`). `false` = an illustrative invented example. Both appear in the gap browser; the site may surface this distinction to readers.
