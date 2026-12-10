(function () {
  "use strict";

  var TAB_IDS = ["why", "how", "examples", "apply"];

  function activateTab(panelId) {
    TAB_IDS.forEach(function (id) {
      var btn = document.getElementById("tab-" + id);
      var panel = document.getElementById(id);
      var isActive = id === panelId;
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
      btn.setAttribute("tabindex", isActive ? "0" : "-1");
      if (isActive) {
        panel.removeAttribute("hidden");
      } else {
        panel.setAttribute("hidden", "");
      }
    });
    history.replaceState(null, "", "#" + panelId);
  }

  function handleTabKeydown(e, idx) {
    var newIdx = idx;
    if (e.key === "ArrowRight") newIdx = (idx + 1) % TAB_IDS.length;
    else if (e.key === "ArrowLeft") newIdx = (idx - 1 + TAB_IDS.length) % TAB_IDS.length;
    else if (e.key === "Home") newIdx = 0;
    else if (e.key === "End") newIdx = TAB_IDS.length - 1;
    else return;
    e.preventDefault();
    activateTab(TAB_IDS[newIdx]);
    document.getElementById("tab-" + TAB_IDS[newIdx]).focus();
  }

  document.addEventListener("DOMContentLoaded", function () {
    TAB_IDS.forEach(function (id, idx) {
      var btn = document.getElementById("tab-" + id);
      btn.addEventListener("click", function () {
        activateTab(id);
      });
      btn.addEventListener("keydown", function (e) {
        handleTabKeydown(e, idx);
      });
    });

    var hash = location.hash.replace("#", "");
    if (TAB_IDS.indexOf(hash) !== -1) {
      activateTab(hash);
    } else {
      activateTab("why");
    }
  });
})();
