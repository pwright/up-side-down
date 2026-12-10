(function (root) {
  "use strict";

  // ---- colour palette (matches layout.css tokens) ----
  var STATE_COLORS = {
    matched:              { bg: "#d1e7dd", border: "#198754" },
    "excluded-downstream": { bg: "#cfe2ff", border: "#0d6efd" },
    gap:                  { bg: "#ffe8d1", border: "#fd7e14" },
    "downstream-only":    { bg: "#e2d9f3", border: "#6f42c1" },
  };
  var STATE_ORDER = ["matched", "gap", "excluded-downstream", "downstream-only"];
  var STATE_LABELS = {
    matched:              "matched",
    "excluded-downstream": "excluded-downstream",
    gap:                  "gap",
    "downstream-only":    "downstream-only",
  };

  var SEVERITY_COLORS = {
    major: { bg: "#f8d7da", border: "#dc3545" },
    minor: { bg: "#ffe8d1", border: "#fd7e14" },
    info:  { bg: "#e2e3e5", border: "#6c757d" },
  };
  var SEVERITIES = ["major", "minor", "info"];

  var CHECK_GROUPS = [
    "Navigation integrity",
    "Content completeness",
    "Structural integrity",
    "Links and cross-references",
    "Conversion artifacts",
    "Technical accuracy",
  ];

  // ---- shared chart defaults ----
  var BASE_FONT = { family: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif", size: 12 };

  function applyDefaults() {
    if (!root.Chart) return;
    root.Chart.defaults.font = BASE_FONT;
    root.Chart.defaults.color = "#6c757d";
    root.Chart.defaults.plugins.legend.display = false;
    root.Chart.defaults.plugins.tooltip.enabled = true;
  }

  // ---- count helpers ----
  function countByState(topicRelations) {
    var counts = {};
    STATE_ORDER.forEach(function (s) { counts[s] = 0; });
    topicRelations.forEach(function (tr) {
      if (counts[tr.state] !== undefined) counts[tr.state]++;
    });
    return counts;
  }

  function countFindingsByCG(findings) {
    // { checkGroup: { major: n, minor: n, info: n } }
    var out = {};
    CHECK_GROUPS.forEach(function (g) {
      out[g] = { major: 0, minor: 0, info: 0 };
    });
    findings.forEach(function (f) {
      if (out[f.checkGroup]) out[f.checkGroup][f.severity]++;
    });
    return out;
  }

  // ---- doughnut: state distribution ----
  function buildStateDoughnut(canvas, topicRelations, onStateClick) {
    var counts = countByState(topicRelations);
    var labels = STATE_ORDER.map(function (s) { return STATE_LABELS[s]; });
    var values = STATE_ORDER.map(function (s) { return counts[s]; });
    var bgs     = STATE_ORDER.map(function (s) { return STATE_COLORS[s].bg; });
    var borders = STATE_ORDER.map(function (s) { return STATE_COLORS[s].border; });

    var chart = new root.Chart(canvas, {
      type: "doughnut",
      data: {
        labels: labels,
        datasets: [{
          data: values,
          backgroundColor: bgs,
          borderColor: borders,
          borderWidth: 2,
          hoverOffset: 6,
        }],
      },
      options: {
        cutout: "60%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (ctx) {
                var total = ctx.dataset.data.reduce(function (a, b) { return a + b; }, 0);
                var pct = total > 0 ? Math.round(ctx.parsed / total * 100) : 0;
                return " " + ctx.parsed + " (" + pct + "%)";
              },
            },
          },
        },
        onClick: function (evt, elements) {
          if (!elements || elements.length === 0) {
            onStateClick("all");
            return;
          }
          var idx = elements[0].index;
          onStateClick(STATE_ORDER[idx]);
        },
      },
    });
    return chart;
  }

  // ---- horizontal bar: findings by CheckGroup ----
  function buildGroupBar(canvas, findings, onGroupClick) {
    var cgCounts = countFindingsByCG(findings);
    var labels = CHECK_GROUPS.map(function (g) {
      return g.length > 22 ? g.slice(0, 20) + "…" : g;
    });
    var fullLabels = CHECK_GROUPS.slice(); // for click mapping

    var datasets = SEVERITIES.map(function (sev) {
      return {
        label: sev,
        data: CHECK_GROUPS.map(function (g) { return cgCounts[g][sev]; }),
        backgroundColor: SEVERITY_COLORS[sev].bg,
        borderColor: SEVERITY_COLORS[sev].border,
        borderWidth: 1,
        borderRadius: 2,
      };
    });

    var chart = new root.Chart(canvas, {
      type: "bar",
      data: { labels: labels, datasets: datasets },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            stacked: true,
            ticks: { stepSize: 1, font: BASE_FONT },
            grid: { color: "#dee2e6" },
          },
          y: {
            stacked: true,
            ticks: { font: BASE_FONT },
            grid: { display: false },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: function (items) { return fullLabels[items[0].dataIndex]; },
              label: function (ctx) { return " " + ctx.dataset.label + ": " + ctx.parsed.x; },
            },
          },
        },
        onClick: function (evt, elements) {
          if (!elements || elements.length === 0) {
            onGroupClick("all");
            return;
          }
          var idx = elements[0].index;
          onGroupClick(CHECK_GROUPS[idx]);
        },
      },
    });
    return chart;
  }

  // ---- linked-text legend row ----
  function buildLegend(container, topicRelations, findings, onStateClick, onGroupClick) {
    var ul = document.createElement("ul");
    ul.className = "chart-legend";

    STATE_ORDER.forEach(function (s) {
      var count = topicRelations.filter(function (tr) { return tr.state === s; }).length;
      var li = document.createElement("li");
      li.className = "chart-legend-item";

      var swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.background = STATE_COLORS[s].bg;
      swatch.style.borderColor = STATE_COLORS[s].border;
      li.appendChild(swatch);

      var link = document.createElement("a");
      link.href = "#examples";
      link.className = "legend-link";
      link.setAttribute("aria-label", "Filter to " + s + " topics (" + count + ")");
      link.appendChild(document.createTextNode(s + " (" + count + ")"));
      link.addEventListener("click", function (e) {
        e.preventDefault();
        onStateClick(s);
      });
      li.appendChild(link);
      ul.appendChild(li);
    });

    // Findings summary
    if (findings.length > 0) {
      var sep = document.createElement("li");
      sep.className = "chart-legend-sep";
      sep.setAttribute("aria-hidden", "true");
      sep.appendChild(document.createTextNode("·"));
      ul.appendChild(sep);

      var fiLi = document.createElement("li");
      fiLi.className = "chart-legend-item";
      var fiLink = document.createElement("a");
      fiLink.href = "#examples";
      fiLink.className = "legend-link";
      fiLink.setAttribute("aria-label", "Show matched topics with findings (" + findings.length + " findings)");
      fiLink.appendChild(document.createTextNode(findings.length + " finding" + (findings.length !== 1 ? "s" : "") + " across matched topics"));
      fiLink.addEventListener("click", function (e) {
        e.preventDefault();
        onStateClick("matched");
      });
      fiLi.appendChild(fiLink);
      ul.appendChild(fiLi);
    }

    container.appendChild(ul);
  }

  // ---- public API ----
  root.USD_CHARTS = {
    init: function (data, onStateClick, onGroupClick) {
      if (!root.Chart) return;
      applyDefaults();

      var doughnutCanvas = document.getElementById("usd-state-chart");
      var barCanvas = document.getElementById("usd-group-chart");
      var legendContainer = document.getElementById("usd-chart-legend");

      if (doughnutCanvas && data.topicRelations) {
        buildStateDoughnut(doughnutCanvas, data.topicRelations, onStateClick);
      }
      if (barCanvas && data.findings && data.findings.length > 0) {
        buildGroupBar(barCanvas, data.findings, onGroupClick);
      }
      if (legendContainer) {
        buildLegend(legendContainer, data.topicRelations || [], data.findings || [], onStateClick, onGroupClick);
      }
    },
  };

})(typeof window !== "undefined" ? window : globalThis);
