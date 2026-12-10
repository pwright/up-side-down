Type: grilling
Status: resolved

## Question

Should examples use real aem-dita content or illustrative invented examples?

## Answer

Both, with an `isReal` boolean marking the distinction:
- **Real anchors**: entries sourced from `aem-dita/excluded-downstream.md` and `aem-dita/todo.md`. Currently: `kube-yaml/custom-labels.md` (gap — new feature) and `overview/migrating.md` (gap — v1→v2 migration), plus `install/` and `refdog/` (excluded-downstream by policy).
- **Invented examples**: illustrative entries covering the remaining CheckGroups and states, using fictional topic names and content.

The site may surface the `isReal` distinction to readers (e.g. a badge: "Real example from RHSI 2.2").
