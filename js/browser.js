(function () {
  "use strict";

  var STATE_LABELS = {
    matched: "matched",
    "excluded-downstream": "excluded-downstream",
    gap: "gap",
    "downstream-only": "downstream-only",
  };

  var STATE_BADGE_CLASS = {
    matched: "badge badge-matched",
    "excluded-downstream": "badge badge-excluded",
    gap: "badge badge-gap",
    "downstream-only": "badge badge-downstream",
  };

  var SEVERITY_BADGE_CLASS = {
    major: "badge badge-major",
    minor: "badge badge-minor",
    info: "badge badge-info",
  };

  var CHECK_GROUPS = [
    "Navigation integrity",
    "Content completeness",
    "Structural integrity",
    "Links and cross-references",
    "Conversion artifacts",
    "Technical accuracy",
  ];

  var activeState = "all";
  var activeGroup = "all";

  function el(tag, className) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    return e;
  }

  function text(str) {
    return document.createTextNode(str == null ? "" : str);
  }

  function makeBadge(label, className) {
    var span = el("span", className);
    span.appendChild(text(label));
    return span;
  }

  function buildFilters(onStateChange, onGroupChange) {
    var wrapper = el("div", "browser-filters");

    // State filter
    var stateGroup = el("div", "filter-group");
    var stateLabel = el("label");
    stateLabel.setAttribute("id", "state-filter-label");
    stateLabel.appendChild(text("State"));
    stateGroup.appendChild(stateLabel);

    var stateButtons = el("div", "state-buttons");
    stateButtons.setAttribute("role", "group");
    stateButtons.setAttribute("aria-labelledby", "state-filter-label");

    var stateOptions = ["all", "matched", "excluded-downstream", "gap", "downstream-only"];
    stateOptions.forEach(function (s) {
      var btn = el("button");
      btn.setAttribute("type", "button");
      btn.setAttribute("aria-pressed", s === activeState ? "true" : "false");
      btn.appendChild(text(s === "all" ? "All" : s));
      stateButtonEls[s] = btn;
      btn.addEventListener("click", function () {
        activeState = s;
        Object.keys(stateButtonEls).forEach(function (k) {
          stateButtonEls[k].setAttribute("aria-pressed", k === s ? "true" : "false");
        });
        onStateChange();
      });
      stateButtons.appendChild(btn);
    });
    stateGroup.appendChild(stateButtons);
    wrapper.appendChild(stateGroup);

    // CheckGroup filter
    var groupFilter = el("div", "filter-group");
    var groupLabel = el("label");
    groupLabel.setAttribute("for", "checkgroup-filter");
    groupLabel.appendChild(text("CheckGroup"));
    groupFilter.appendChild(groupLabel);

    var select = el("select", "checkgroup-filter");
    select.setAttribute("id", "checkgroup-filter");

    var allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.appendChild(text("All CheckGroups"));
    select.appendChild(allOpt);

    CHECK_GROUPS.forEach(function (g) {
      var opt = document.createElement("option");
      opt.value = g;
      opt.appendChild(text(g));
      select.appendChild(opt);
    });

    groupSelectEl = select;
    select.addEventListener("change", function () {
      activeGroup = select.value;
      onGroupChange();
    });
    groupFilter.appendChild(select);
    wrapper.appendChild(groupFilter);

    return wrapper;
  }

  function getVisibleTopicRelations(topicRelations, findingsByTR) {
    return topicRelations.filter(function (tr) {
      if (activeState !== "all" && tr.state !== activeState) return false;
      if (activeGroup !== "all") {
        // CheckGroup filter only applies to matched rows
        if (tr.state !== "matched") return false;
        var findings = findingsByTR[tr.id] || [];
        var hasGroup = findings.some(function (f) { return f.checkGroup === activeGroup; });
        if (!hasGroup) return false;
      }
      return true;
    });
  }

  function makeTopicRow(tr, findingsByTR) {
    var rows = [];
    var trRow = el("tr");

    // State badge
    var tdState = el("td");
    tdState.appendChild(makeBadge(STATE_LABELS[tr.state], STATE_BADGE_CLASS[tr.state]));
    trRow.appendChild(tdState);

    // Upstream path
    var tdUp = el("td", "path-cell");
    if (tr.upstreamPath) {
      tdUp.appendChild(text(tr.upstreamPath));
    } else {
      var em = el("span", "path-em");
      em.appendChild(text("—"));
      tdUp.appendChild(em);
    }
    trRow.appendChild(tdUp);

    // Downstream path
    var tdDown = el("td", "path-cell");
    if (tr.downstreamPath) {
      tdDown.appendChild(text(tr.downstreamPath));
    } else {
      var em2 = el("span", "path-em");
      em2.appendChild(text("—"));
      tdDown.appendChild(em2);
    }
    trRow.appendChild(tdDown);

    // Title
    var tdTitle = el("td");
    tdTitle.appendChild(text(tr.title));
    trRow.appendChild(tdTitle);

    // Description / reason
    var tdDesc = el("td");
    if (tr.description) tdDesc.appendChild(text(tr.description));
    if ((tr.state === "gap" || tr.state === "excluded-downstream") && tr.reason) {
      var secondary = el("div");
      secondary.style.cssText = "font-size:0.75rem;color:var(--color-text-secondary);margin-top:0.25rem";
      secondary.appendChild(text("Why: " + tr.reason));
      tdDesc.appendChild(secondary);
    }
    trRow.appendChild(tdDesc);

    // isReal badge
    var tdReal = el("td");
    if (tr.isReal) {
      tdReal.appendChild(makeBadge("Real example", "badge badge-real"));
    }
    trRow.appendChild(tdReal);

    rows.push(trRow);

    // Finding sub-rows (only for matched state)
    if (tr.state === "matched") {
      var findings = findingsByTR[tr.id] || [];
      var visibleFindings = activeGroup !== "all"
        ? findings.filter(function (f) { return f.checkGroup === activeGroup; })
        : findings;
      visibleFindings.forEach(function (f) {
        var fRow = el("tr", "finding-row");

        var tdEmpty = el("td"); // state column (indent cue)
        fRow.appendChild(tdEmpty);

        var tdFindingLeft = el("td"); // upstream path column — blank
        fRow.appendChild(tdFindingLeft);

        var tdGroup = el("td");
        tdGroup.appendChild(text(f.checkGroup));
        fRow.appendChild(tdGroup);

        var tdSev = el("td");
        tdSev.appendChild(makeBadge(f.severity, SEVERITY_BADGE_CLASS[f.severity]));
        fRow.appendChild(tdSev);

        var tdFDesc = el("td", "finding-desc");
        tdFDesc.setAttribute("colspan", "2");
        tdFDesc.appendChild(text(f.description));
        fRow.appendChild(tdFDesc);

        rows.push(fRow);
      });
    }

    return rows;
  }

  function buildTable() {
    var table = el("table");
    var thead = el("thead");
    var headerRow = el("tr");
    var headers = ["State", "Upstream path", "Downstream path", "Title", "Description / Reason", ""];
    headers.forEach(function (h) {
      var th = el("th");
      th.setAttribute("scope", "col");
      th.appendChild(text(h));
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    var tbody = el("tbody");
    table.appendChild(tbody);

    return { table: table, tbody: tbody };
  }

  function updateTable(tbody, topicRelations, findingsByTR, countEl) {
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
    var visible = getVisibleTopicRelations(topicRelations, findingsByTR);
    countEl.textContent = visible.length + " topic relation" + (visible.length !== 1 ? "s" : "");
    visible.forEach(function (tr) {
      var rows = makeTopicRow(tr, findingsByTR);
      rows.forEach(function (row) { tbody.appendChild(row); });
    });
  }

  // Exposed so charts.js callbacks can drive filters programmatically
  var stateButtonEls = {};
  var groupSelectEl = null;
  var tbodyRef = null;
  var trDataRef = null;
  var findingsByTRRef = null;
  var countElRef = null;

  function applyState(s) {
    activeState = s;
    Object.keys(stateButtonEls).forEach(function (k) {
      stateButtonEls[k].setAttribute("aria-pressed", k === s ? "true" : "false");
    });
    if (tbodyRef) updateTable(tbodyRef, trDataRef, findingsByTRRef, countElRef);
  }

  function applyGroup(g) {
    activeGroup = g;
    if (groupSelectEl) groupSelectEl.value = g;
    if (tbodyRef) updateTable(tbodyRef, trDataRef, findingsByTRRef, countElRef);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var panel = document.getElementById("examples");
    if (!panel) return;

    var data = (typeof USD_DATA !== "undefined") ? USD_DATA : { topicRelations: [], findings: [], exclusionPolicies: [] };

    // Index findings by topicRelationId
    var findingsByTR = {};
    data.findings.forEach(function (f) {
      if (!findingsByTR[f.topicRelationId]) findingsByTR[f.topicRelationId] = [];
      findingsByTR[f.topicRelationId].push(f);
    });
    findingsByTRRef = findingsByTR;
    trDataRef = data.topicRelations;

    var countEl = el("p", "result-count");
    countEl.setAttribute("aria-live", "polite");
    countEl.appendChild(text(""));
    countElRef = countEl;

    var tableResult = buildTable();
    var tbody = tableResult.tbody;
    var table = tableResult.table;
    tbodyRef = tbody;

    var filters = buildFilters(
      function () { updateTable(tbody, data.topicRelations, findingsByTR, countEl); },
      function () { updateTable(tbody, data.topicRelations, findingsByTR, countEl); }
    );

    panel.appendChild(filters);
    panel.appendChild(countEl);
    panel.appendChild(table);

    updateTable(tbody, data.topicRelations, findingsByTR, countEl);

    // Wire chart callbacks once charts.js has had a chance to init
    if (typeof USD_CHARTS !== "undefined") {
      USD_CHARTS.init(data, applyState, applyGroup);
    }
  });
})();
