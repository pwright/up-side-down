/* flow.js: Interactive architecture diagram — aem-dita upstream/downstream process. */
/* Classic script: no fetch, no ES modules, textContent only for data values.       */
(function (root) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  // ---- node hue → colours ----
  var HUES = {
    source:     { fill: "#cfe2ff", stroke: "#0d6efd", text: "#084298" },
    mirror:     { fill: "#e2e3e5", stroke: "#6c757d", text: "#343a40" },
    analysis:   { fill: "#fff3cd", stroke: "#ffc107", text: "#664d03" },
    matched:    { fill: "#d1e7dd", stroke: "#198754", text: "#0a3622" },
    gap:        { fill: "#ffe8d1", stroke: "#fd7e14", text: "#6e2d00" },
    excluded:   { fill: "#cfe2ff", stroke: "#0d6efd", text: "#084298" },
    downstream: { fill: "#e2d9f3", stroke: "#6f42c1", text: "#3d1b79" },
    review:     { fill: "#d2f4ea", stroke: "#20c997", text: "#0a3622" },
    action:     { fill: "#f8d7da", stroke: "#dc3545", text: "#58151c" },
  };

  // ---- edge kind → stroke ----
  var EDGE_STROKES = {
    flow:    "#adb5bd",
    state:   "#6c757d",
    matched: "#198754",
    gap:     "#fd7e14",
  };

  // ---- data ----
  var NODES = [
    {
      id: "skupper-docs",
      step: 1,
      x: 20,  y: 50,  w: 150, h: 75,
      hue: "source",
      shortTitle: "skupper-docs/",
      stack: "fetch-skupper-docs.sh · GitHub input/ branch",
      tagline: "Mirrored upstream Skupper documentation",
      narration: "Step 1: The upstream open-source Skupper docs are mirrored into skupper-docs/ by running fetch-skupper-docs.sh. This is your left-hand side of the comparison.",
      whatHappens:
        "fetch-skupper-docs.sh clones or pulls the skupperproject/skupper-docs repository (input/ branch) into the skupper-docs/ directory of the aem-dita repo. The script excludes directories already covered by standing exclusion policies — currently install/ and refdog/ — so the mirror reflects only the content that is in scope for comparison.",
      significance:
        "The mirror is the authoritative source of what the upstream says right now. Running it before each gap-analysis cycle ensures you are comparing against current upstream content, not a stale snapshot. Upstream evolves weekly; a stale mirror produces false negatives (gaps that have already been fixed upstream).",
      actions: [
        "Run bash fetch-skupper-docs.sh before each analysis cycle to refresh skupper-docs/.",
        "Check the script's exclude list when new upstream directories appear — decide whether to add them to excluded-downstream.md before the mirror runs.",
        "Do not edit files in skupper-docs/; the next fetch will overwrite any manual changes.",
      ],
      checkItems: [
        "Confirm skupper-docs/ reflects the current upstream commit (check the git log inside the mirrored directory).",
        "Verify that excluded directories (install/, refdog/) are absent from skupper-docs/.",
        "Note any new top-level directories that did not exist in the previous cycle — each needs a classification decision.",
      ],
    },
    {
      id: "content",
      step: 2,
      x: 20,  y: 245, w: 150, h: 75,
      hue: "action",
      shortTitle: "content/",
      stack: "DITA 1.3 XML · AEM Guides · rhsi-2-2-navigation.ditamap",
      tagline: "Downstream RHSI 2.2 documentation in AEM",
      narration: "Step 2: content/ is the downstream DITA source, exported from AEM Guides. This is your right-hand side of the comparison — what RHSI 2.2 currently documents.",
      whatHappens:
        "content/ contains DITA 1.3 XML topics and ditamaps exported from Adobe Experience Manager (AEM) Guides, mirroring the AEM DAM structure. The root navigation map is rhsi-2-2-navigation.ditamap. The authoritative source of truth lives in AEM; this export is read-only — changes must be made in AEM Guides, not by editing files here.",
      significance:
        "content/ is what your downstream users actually read. Any topic present in skupper-docs/ but absent here is a potential gap. Any topic present here but absent in skupper-docs/ is a potential downstream-only addition — either intentional (RHSI-specific) or an orphan (upstream was restructured and content/ was not updated).",
      actions: [
        "Never edit .dita or .ditamap files directly — changes are overwritten on the next AEM export.",
        "Use dita-nav.py to generate nav.md, a human-readable topic tree, for easier comparison.",
        "Use content-metadata.json to look up AEM DAM paths for any topic you need to propose a change to.",
      ],
      checkItems: [
        "Confirm the content/ export is current with the AEM DAM for the RHSI 2.2 release you are auditing.",
        "Check rhsi-2-2-navigation.ditamap to understand the downstream topic hierarchy before comparing with upstream.",
        "Use python3 dita-nav.py > nav.md to produce a readable outline of the downstream navigation.",
      ],
    },
    {
      id: "gap-analysis",
      step: 3,
      x: 220, y: 148, w: 140, h: 75,
      hue: "analysis",
      shortTitle: "Gap analysis",
      stack: "Two-way comparison · excluded-downstream.md · todo.md",
      tagline: "Compare skupper-docs/ ↔ content/ in both directions",
      narration: "Step 3: Gap analysis compares the upstream mirror against the downstream export, in both directions, to classify every topic into one of four states.",
      whatHappens:
        "The gap analysis runs two passes. The primary pass (upstream → downstream) identifies every topic in skupper-docs/ and checks whether a downstream equivalent exists in content/. The secondary pass (downstream → upstream) checks whether every topic in content/ has an upstream equivalent — detecting orphaned downstream topics. Before flagging any topic as a gap, check excluded-downstream.md; topics listed there are intentionally absent and should not be reported.",
      significance:
        "Without the two-way check you will miss orphaned downstream topics — content that was ported from an upstream topic that was later removed or restructured. These create maintenance debt: downstream describes a feature that no longer exists upstream, or uses terminology the upstream project has abandoned.",
      actions: [
        "Run the upstream → downstream pass first: for each file in skupper-docs/, look for a matching topic in content/ using path and title.",
        "Run the downstream → upstream pass: for each topic in content/, verify an upstream source exists in skupper-docs/ or is accounted for in excluded-downstream.md.",
        "Check excluded-downstream.md before flagging any missing upstream topic — it may be intentionally absent.",
        "Record new gaps in todo.md; record intentional exclusions with a written reason in excluded-downstream.md.",
      ],
      checkItems: [
        "Every topic in skupper-docs/ is classified into exactly one state: matched, gap, or excluded-downstream.",
        "Every topic in content/ is classified: matched or downstream-only.",
        "No topic is flagged as a gap if it appears in excluded-downstream.md.",
        "todo.md contains only unresolved gaps (topics that should be ported but have not been).",
      ],
    },
    {
      id: "matched",
      step: 4,
      x: 420, y: 20,  w: 150, h: 65,
      hue: "matched",
      shortTitle: "matched",
      stack: "Cross-check required · 6 CheckGroups",
      tagline: "An upstream topic has a downstream equivalent",
      narration: "State: matched — an upstream topic in skupper-docs/ has a corresponding topic in content/. The pair must now be cross-checked for quality across six dimensions.",
      whatHappens:
        "A matched pair has an upstream topic in skupper-docs/ and a downstream topic in content/ covering the same subject. The existence of the downstream topic does not mean it is accurate or complete — it may be outdated, missing sections, or carrying conversion artifacts from the Markdown-to-DITA conversion. Each matched pair must be reviewed across the six CheckGroups (A–F) to surface quality issues called Findings.",
      significance:
        "Matched is the highest-volume state and the most work-intensive. A downstream topic that exists but is stale, incomplete, or technically inaccurate is often worse than a gap — users find it, trust it, and act on wrong information.",
      actions: [
        "For each matched pair, open both the upstream file (skupper-docs/) and the downstream topic (content/) side-by-side.",
        "Work through CheckGroups A–F systematically: Navigation, Completeness, Structure, Links, Conversion, Technical accuracy.",
        "Record each quality issue as a Finding with: upstream path, downstream AEM DAM path, what the issue is, why it matters, and the AEM authoring instruction to fix it.",
      ],
      checkItems: [
        "A. Navigation integrity: upstream topic appears in rhsi-2-2-navigation.ditamap at the correct depth and position.",
        "B. Content completeness: all paragraphs, steps, lists, tables, code blocks, and shortdescs are present.",
        "C. Structural integrity: list types correct, admonitions preserved, tables complete.",
        "D. Links: internal xrefs resolve in content/, external URLs are current.",
        "E. Conversion artifacts: no Markdown fence syntax, formatting intact, no doubled spaces.",
        "F. Technical accuracy: product names, version references, commands match RHSI 2.2.",
      ],
    },
    {
      id: "gap",
      step: 5,
      x: 420, y: 115, w: 150, h: 65,
      hue: "gap",
      shortTitle: "gap",
      stack: "todo.md · Port or exclude decision",
      tagline: "No downstream equivalent and no exclusion policy",
      narration: "State: gap — an upstream topic exists in skupper-docs/ with no equivalent in content/ and no entry in excluded-downstream.md. A decision is needed: port it or exclude it.",
      whatHappens:
        "A gap is an upstream topic that is not covered downstream and whose absence is not explained by excluded-downstream.md. It may represent a feature the upstream project documented that RHSI has not yet reflected, or a topic that was ported but then removed from content/ without a corresponding exclusion decision. Each gap entry in todo.md records the upstream path, title, what the topic covers, and why it is missing.",
      significance:
        "Gaps are silent — users who look for the topic in RHSI docs find nothing. If the upstream topic covers a feature that RHSI ships, the gap leaves enterprise users without documentation for a feature they paid for. If the topic covers something RHSI intentionally does not ship, the gap record should become an exclusion rather than staying open in todo.md indefinitely.",
      actions: [
        "For each gap, determine whether RHSI ships the feature the upstream topic covers.",
        "If yes: add the topic to todo.md with a port priority and assign to a writer.",
        "If no: add an ExclusionPolicy entry to excluded-downstream.md with a written reason, and remove from todo.md.",
        "If uncertain: flag for writer review and leave open in todo.md with a dated note.",
      ],
      checkItems: [
        "todo.md entry has: upstream file path, title, what it covers, why it is missing.",
        "No gap entry in todo.md is also listed in excluded-downstream.md (the two are mutually exclusive).",
        "Each open gap has a port priority or an escalation note if the decision is uncertain.",
      ],
    },
    {
      id: "excluded",
      step: 6,
      x: 420, y: 210, w: 150, h: 65,
      hue: "excluded",
      shortTitle: "excluded-downstream",
      stack: "excluded-downstream.md · ExclusionPolicy",
      tagline: "Upstream topic deliberately not ported — policy explains why",
      narration: "State: excluded-downstream — a topic from skupper-docs/ is intentionally not reflected in content/. An ExclusionPolicy records the decision and the reason.",
      whatHappens:
        "excluded-downstream.md contains two kinds of records. The first is a Markdown table of path patterns excluded by the fetch script itself (install/, refdog/) with a reason. The second is a per-topic section for individual upstream files that are in scope for the mirror but should not be ported — each with a title, what it covers, and why it is missing from downstream. These records prevent the topic from being reported as a gap in every future analysis cycle.",
      significance:
        "Without documented exclusions, every gap-analysis cycle re-reports the same intentional absences as fresh gaps, burning writer time. The exclusion record is also the institutional memory: when a writer joins six months later and wonders why RHSI has no CLI reference page, the reason is in excluded-downstream.md rather than lost in someone's head.",
      actions: [
        "Add a path-pattern entry to the table section of excluded-downstream.md for whole directories (e.g. a new CLI reference directory).",
        "Add a per-topic section entry for individual files, with Title, What it covers, and Why it is missing.",
        "Review existing exclusion entries periodically — if the upstream project changes scope, a previous exclusion may no longer apply.",
      ],
      checkItems: [
        "Every excluded-downstream entry has a written reason (not just 'not applicable').",
        "Path-pattern entries in the table match what fetch-skupper-docs.sh actually excludes.",
        "No excluded topic appears in todo.md — if it does, remove it from todo.md.",
      ],
    },
    {
      id: "downstream-only",
      step: 7,
      x: 420, y: 305, w: 150, h: 65,
      hue: "downstream",
      shortTitle: "downstream-only",
      stack: "content/ only · Intentional or orphaned",
      tagline: "A content/ topic with no skupper-docs/ equivalent",
      narration: "State: downstream-only — a topic exists in content/ but has no equivalent in skupper-docs/. Determine whether it is an intentional RHSI addition or an orphan.",
      whatHappens:
        "The downstream-only state arises from the secondary (downstream → upstream) analysis pass. For each topic in content/ that has no upstream equivalent in skupper-docs/, the analysis must determine: (a) intentional RHSI-specific addition — install instructions, operator content, branding, support matrix; expected and correct; or (b) orphaned — the upstream topic it was ported from was removed or restructured, and content/ was not updated; or (c) unknown — flag for writer review.",
      significance:
        "Orphaned downstream-only topics are a maintenance liability. They describe features or procedures that the upstream project no longer documents — often because the feature was removed, renamed, or superseded. Left in place, they confuse users who follow the downstream docs and cannot find the equivalent upstream behaviour.",
      actions: [
        "For each downstream-only topic, check the skupper-docs/ git history: did the upstream topic exist previously?",
        "If the upstream removed the topic due to a feature change, assess whether the downstream topic is still accurate for RHSI 2.2.",
        "If the topic is intentionally RHSI-specific, note it as such in the analysis output.",
        "If orphaned, raise an AEM authoring instruction to update or remove the downstream topic.",
      ],
      checkItems: [
        "Each downstream-only topic is classified: intentional RHSI addition, orphan, or unknown.",
        "Orphaned topics have a proposed action (update, archive, or remove in AEM).",
        "Intentional additions are documented so they are not re-flagged in future analysis cycles.",
      ],
    },
    {
      id: "cross-check",
      step: 8,
      x: 625, y: 20,  w: 150, h: 65,
      hue: "review",
      shortTitle: "Cross-check",
      stack: "CheckGroups A–F · Findings · AEM authoring instruction",
      tagline: "Six-dimension quality review for matched pairs",
      narration: "Step 8: For each matched pair, the cross-check runs through six CheckGroups (A–F) and records any Findings as specific, actionable AEM authoring instructions.",
      whatHappens:
        "The cross-check is a systematic review of a matched upstream/downstream pair across six dimensions: (A) Navigation integrity, (B) Content completeness, (C) Structural integrity, (D) Links and cross-references, (E) Conversion artifacts, and (F) Technical accuracy. Each issue found is a Finding — documented with the upstream file path, the downstream AEM DAM path, what the specific problem is, why it matters to users, and an AEM authoring instruction precise enough for a writer to act on without further research.",
      significance:
        "The cross-check is what transforms a matched record from 'we have something' to 'we know the quality.' Without it, the downstream documentation may technically exist but be outdated, incomplete, or structurally broken — a false sense of coverage.",
      actions: [
        "Open the upstream file and the downstream DITA topic side by side.",
        "Work through A–F in order: navigation, completeness, structure, links, conversion, accuracy.",
        "For each issue found, write an AEM authoring instruction: what to change, where in AEM, and why.",
        "Classify each Finding by severity: major (user impact), minor (quality), or info (note for future).",
      ],
      checkItems: [
        "Every Finding cites both the upstream path and the downstream AEM DAM path.",
        "Every Finding includes the exact text or structure that is wrong (not just 'section is missing').",
        "Every Finding includes an AEM authoring instruction specifying the DITA element type, position, and content.",
        "Findings are classified by severity so writers can prioritise major issues first.",
      ],
    },
    {
      id: "aem-action",
      step: 9,
      x: 625, y: 130, w: 150, h: 65,
      hue: "action",
      shortTitle: "AEM authoring",
      stack: "AEM Guides · DAM path · DITA element",
      tagline: "Writer acts on Findings and gaps in AEM Guides",
      narration: "Step 9: The writer opens AEM Guides, navigates to the DAM path specified in the Finding or gap record, and applies the documented change. The result flows back into content/ on the next export.",
      whatHappens:
        "All content changes are made in Adobe Experience Manager (AEM) Guides — never by editing .dita files directly in the repository. A good AEM authoring instruction specifies: (1) the topic or map title and its AEM DAM path, (2) what the change is (add, remove, reorder, reword, restructure), (3) the specific content including element type (shortdesc, step, codeblock), and (4) why — the user need or quality reason. After authoring, the AEM DAM export is re-run, updating content/ with the fixed topics.",
      significance:
        "AEM is the system of record. Bypassing it by editing .dita files directly creates a divergence that the next export will silently overwrite, losing the fix. Every improvement must flow through AEM so it persists in the authoritative system.",
      actions: [
        "Look up the AEM DAM path in content-metadata.json for the topic you are fixing.",
        "Open AEM Guides and navigate to the DAM path.",
        "Apply the change exactly as specified in the authoring instruction: element type, position, content.",
        "After saving, trigger an AEM export to update content/ and verify the fix appears in the exported DITA.",
      ],
      checkItems: [
        "The AEM DAM path in the authoring instruction matches the actual file location in AEM.",
        "The change uses the correct DITA element type (shortdesc, step, codeblock, note, etc.).",
        "After authoring, the updated content/ export no longer triggers the same Finding in a re-run of the cross-check.",
        "New or updated topics are referenced in the appropriate ditamap so they appear in the navigation.",
      ],
    },
  ];

  var EDGES = [
    // skupper-docs → gap-analysis
    { from: "skupper-docs", to: "gap-analysis", kind: "flow",
      d: "M 170 87 C 200 87 200 185 220 185" },
    // content → gap-analysis
    { from: "content", to: "gap-analysis", kind: "flow",
      d: "M 170 282 C 200 282 200 196 220 196" },
    // gap-analysis → matched
    { from: "gap-analysis", to: "matched", kind: "matched",
      d: "M 360 185 C 395 185 395 52 420 52" },
    // gap-analysis → gap
    { from: "gap-analysis", to: "gap", kind: "gap",
      d: "M 360 190 C 395 190 395 147 420 147" },
    // gap-analysis → excluded
    { from: "gap-analysis", to: "excluded", kind: "flow",
      d: "M 360 195 C 395 195 395 242 420 242" },
    // gap-analysis → downstream-only
    { from: "gap-analysis", to: "downstream-only", kind: "flow",
      d: "M 360 198 C 395 198 395 337 420 337" },
    // matched → cross-check
    { from: "matched", to: "cross-check", kind: "matched",
      d: "M 570 52 L 625 52" },
    // gap → aem-action
    { from: "gap", to: "aem-action", kind: "gap",
      d: "M 570 147 C 600 147 600 162 625 162" },
    // cross-check → aem-action
    { from: "cross-check", to: "aem-action", kind: "flow",
      d: "M 700 85 C 700 100 700 130 700 130" },
  ];

  var activeIndex = 0;
  var totalSteps = NODES.length;

  // ---- helpers ----
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  }

  function svgEl(tag, attrs) {
    var n = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          n.setAttribute(k, attrs[k]);
        }
      }
    }
    return n;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  // ---- SVG diagram ----
  function buildSvg(container, onSelect) {
    var svg = svgEl("svg", {
      viewBox: "0 0 790 400",
      "aria-label": "aem-dita architecture diagram",
      role: "img",
      class: "usd-flow-svg",
    });

    // defs: arrowhead marker
    var defs = svgEl("defs");
    var marker = svgEl("marker", {
      id: "arrow", markerWidth: "8", markerHeight: "8",
      refX: "7", refY: "3", orient: "auto",
    });
    var poly = svgEl("polygon", {
      points: "0 0, 8 3, 0 6",
      fill: "#adb5bd",
    });
    marker.appendChild(poly);
    defs.appendChild(marker);
    svg.appendChild(defs);

    // edges (drawn first, behind nodes)
    EDGES.forEach(function (edge) {
      var stroke = EDGE_STROKES[edge.kind] || EDGE_STROKES.flow;
      var path = svgEl("path", {
        d: edge.d,
        fill: "none",
        stroke: stroke,
        "stroke-width": "1.5",
        "marker-end": "url(#arrow)",
        opacity: "0.7",
      });
      svg.appendChild(path);
    });

    // nodes
    NODES.forEach(function (node, idx) {
      var hue = HUES[node.hue] || HUES.mirror;
      var g = svgEl("g", {
        class: "usd-flow-node" + (idx === activeIndex ? " usd-flow-node--active" : ""),
        "data-idx": String(idx),
        tabindex: "0",
        role: "button",
        "aria-label": "Step " + node.step + ": " + node.shortTitle,
        "aria-pressed": idx === activeIndex ? "true" : "false",
      });

      var rect = svgEl("rect", {
        x: node.x, y: node.y, width: node.w, height: node.h,
        rx: "6", ry: "6",
        fill: hue.fill,
        stroke: idx === activeIndex ? hue.stroke : hue.stroke,
        "stroke-width": idx === activeIndex ? "2.5" : "1.5",
        class: "usd-flow-rect",
      });
      g.appendChild(rect);

      // step badge
      var badge = svgEl("text", {
        x: node.x + 8, y: node.y + 14,
        fill: hue.text,
        "font-size": "9",
        "font-weight": "700",
        "font-family": "system-ui, sans-serif",
      });
      badge.textContent = node.step.toString();
      g.appendChild(badge);

      // title
      var titleLines = wrapText(node.shortTitle, 18);
      titleLines.forEach(function (line, li) {
        var t = svgEl("text", {
          x: node.x + node.w / 2,
          y: node.y + (node.h / 2) - ((titleLines.length - 1) * 7) + (li * 14),
          fill: hue.text,
          "text-anchor": "middle",
          "dominant-baseline": "middle",
          "font-size": "11",
          "font-weight": "600",
          "font-family": "system-ui, sans-serif",
        });
        t.textContent = line;
        g.appendChild(t);
      });

      // tagline (small, below title)
      var tagLines = wrapText(node.tagline, 22);
      tagLines.slice(0, 2).forEach(function (line, li) {
        var tl = svgEl("text", {
          x: node.x + node.w / 2,
          y: node.y + (node.h / 2) + 12 + (li * 11),
          fill: hue.text,
          "text-anchor": "middle",
          "font-size": "8",
          "font-family": "system-ui, sans-serif",
          opacity: "0.8",
        });
        tl.textContent = line;
        g.appendChild(tl);
      });

      g.addEventListener("click", function () { onSelect(idx); });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(idx); }
      });
      svg.appendChild(g);
    });

    container.appendChild(svg);
    return svg;
  }

  function wrapText(str, maxChars) {
    if (str.length <= maxChars) return [str];
    var words = str.split(" ");
    var lines = [];
    var current = "";
    words.forEach(function (w) {
      if ((current + (current ? " " : "") + w).length > maxChars) {
        if (current) lines.push(current);
        current = w;
      } else {
        current = current ? current + " " + w : w;
      }
    });
    if (current) lines.push(current);
    return lines;
  }

  // ---- active node highlighting ----
  function updateSvgActive(svg, idx) {
    var groups = svg.querySelectorAll(".usd-flow-node");
    groups.forEach(function (g, i) {
      var isActive = i === idx;
      g.setAttribute("aria-pressed", isActive ? "true" : "false");
      var rect = g.querySelector(".usd-flow-rect");
      if (rect) {
        rect.setAttribute("stroke-width", isActive ? "2.5" : "1.5");
        rect.setAttribute("filter", isActive ? "url(#glow)" : "");
      }
      if (isActive) {
        g.classList.add("usd-flow-node--active");
      } else {
        g.classList.remove("usd-flow-node--active");
      }
    });
  }

  // ---- inspector rail ----
  function updateRail(rail, idx) {
    clear(rail);
    var node = NODES[idx];
    var kicker = el("p", "usd-rail-kicker", "Step " + node.step + " of " + totalSteps + " · " + node.stack);
    rail.appendChild(kicker);

    var title = el("h3", "usd-rail-title", node.shortTitle);
    rail.appendChild(title);

    var tagline = el("p", "usd-rail-tagline", node.tagline);
    rail.appendChild(tagline);

    var secWhat = el("div", "usd-rail-sec");
    secWhat.appendChild(el("h4", null, "What happens here"));
    secWhat.appendChild(el("p", null, node.whatHappens));
    rail.appendChild(secWhat);

    var secSig = el("div", "usd-rail-sec usd-rail-sig");
    secSig.appendChild(el("h4", null, "Why this matters"));
    secSig.appendChild(el("p", null, node.significance));
    rail.appendChild(secSig);

    var secAct = el("div", "usd-rail-sec");
    secAct.appendChild(el("h4", null, "Actions"));
    var actUl = el("ul", "usd-rail-list");
    node.actions.forEach(function (a) { actUl.appendChild(el("li", null, a)); });
    secAct.appendChild(actUl);
    rail.appendChild(secAct);

    var secCheck = el("div", "usd-rail-sec");
    secCheck.appendChild(el("h4", null, "What to verify"));
    var checkUl = el("ul", "usd-rail-list");
    node.checkItems.forEach(function (c) { checkUl.appendChild(el("li", null, c)); });
    secCheck.appendChild(checkUl);
    rail.appendChild(secCheck);
  }

  // ---- nav controls ----
  function buildControls(container, onPrev, onNext) {
    var bar = el("div", "usd-flow-controls");

    var prevBtn = el("button", "usd-ctrl-btn", "← Prev");
    prevBtn.setAttribute("type", "button");
    prevBtn.addEventListener("click", onPrev);

    var nextBtn = el("button", "usd-ctrl-btn usd-ctrl-btn--primary", "Next →");
    nextBtn.setAttribute("type", "button");
    nextBtn.addEventListener("click", onNext);

    var playBtn = el("button", "usd-ctrl-btn", "▶ Play");
    playBtn.setAttribute("type", "button");
    var playing = false;
    var timer = null;
    playBtn.addEventListener("click", function () {
      if (playing) {
        clearInterval(timer);
        playing = false;
        playBtn.textContent = "▶ Play";
      } else {
        playing = true;
        playBtn.textContent = "■ Stop";
        timer = setInterval(function () {
          if (activeIndex >= totalSteps - 1) {
            clearInterval(timer);
            playing = false;
            playBtn.textContent = "▶ Play";
          } else {
            onNext();
          }
        }, 3500);
      }
    });

    var counter = el("span", "usd-ctrl-counter", "");
    function updateCounter() {
      counter.textContent = (activeIndex + 1) + " / " + totalSteps;
    }
    updateCounter();

    bar.appendChild(prevBtn);
    bar.appendChild(counter);
    bar.appendChild(nextBtn);
    bar.appendChild(playBtn);
    container.appendChild(bar);

    return { updateCounter: updateCounter };
  }

  // ---- mount ----
  function mount(host) {
    if (!host) return;
    clear(host);

    var intro = el("p", "usd-flow-intro",
      "The aem-dita architecture: how upstream Skupper documentation is mirrored, compared against the RHSI downstream, classified into one of four states, and acted on. Click any stage or use Prev / Next to step through.");
    host.appendChild(intro);

    var studio = el("div", "usd-flow-studio");
    host.appendChild(studio);

    var diagramWrap = el("div", "usd-flow-diagram");
    var rail = el("div", "usd-flow-rail");
    studio.appendChild(diagramWrap);
    studio.appendChild(rail);

    var ctrlWrap = el("div");
    host.appendChild(ctrlWrap);

    var svg = buildSvg(diagramWrap, function (idx) {
      activeIndex = idx;
      updateSvgActive(svg, activeIndex);
      updateRail(rail, activeIndex);
      controls.updateCounter();
    });

    updateRail(rail, activeIndex);

    var controls = buildControls(ctrlWrap,
      function () {
        if (activeIndex > 0) {
          activeIndex--;
          updateSvgActive(svg, activeIndex);
          updateRail(rail, activeIndex);
          controls.updateCounter();
        }
      },
      function () {
        if (activeIndex < totalSteps - 1) {
          activeIndex++;
          updateSvgActive(svg, activeIndex);
          updateRail(rail, activeIndex);
          controls.updateCounter();
        }
      }
    );
  }

  document.addEventListener("DOMContentLoaded", function () {
    mount(document.getElementById("usd-flow-root"));
  });

})(typeof window !== "undefined" ? window : globalThis);
