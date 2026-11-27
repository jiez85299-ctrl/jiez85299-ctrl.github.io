(function () {
  "use strict";

  const panels = Array.from(document.querySelectorAll(".tabPanel"));
  const buttons = Array.from(document.querySelectorAll(".tabBtn"));
  let activation = 0;

  function findTarget(hash) {
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch (_) {
      return null;
    }
  }

  function activate(name, targetId) {
    if (!panels.some(panel => panel.dataset.panel === name)) {
      name = "home";
    }

    const current = ++activation;
    panels.forEach(panel => {
      panel.hidden = panel.dataset.panel !== name;
    });
    buttons.forEach(button => {
      const selected = button.dataset.tab === name;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-selected", String(selected));
    });

    if (!targetId) {
      window.scrollTo(0, 0);
      return;
    }

    const target = document.getElementById(targetId);
    if (!target) return;

    let scrolled = false;
    function scroll() {
      if (scrolled || current !== activation) return;
      scrolled = true;
      target.scrollIntoView({ block: "start" });
    }
    requestAnimationFrame(scroll);
    setTimeout(scroll, 120);
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.tab;
      activate(name);
      history.replaceState(null, "", "#panel-" + name);
    });
  });

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute("download") ||
        (link.target && link.target !== "_self")) return;

    const href = link.getAttribute("href");
    const panelMatch = /^#panel-(.+)$/.exec(href);
    const target = panelMatch ? null : findTarget(href);
    const panel = target && target.closest(".tabPanel");
    if (!panelMatch && !panel) return;

    event.preventDefault();
    activate(panelMatch ? panelMatch[1] : panel.dataset.panel,
      panelMatch ? undefined : target.id);
    history.replaceState(null, "", href);
  });

  const hash = location.hash;
  const target = findTarget(hash);
  const panel = target && target.closest(".tabPanel");
  const panelMatch = /^#panel-(.+)$/.exec(hash);

  if (panel) {
    activate(panel.dataset.panel, target.id);
  } else if (panelMatch) {
    activate(panelMatch[1]);
  } else {
    activate("home");
  }
})();
