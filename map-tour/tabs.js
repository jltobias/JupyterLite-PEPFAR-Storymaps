(() => {
  "use strict";

  const names = ["tour", "news", "statistics"];
  const tabs = Object.fromEntries(names.map(name => [name, document.getElementById("tab-" + name)]));
  const panels = Object.fromEntries(names.map(name => [name, document.getElementById(name + "-view")]));

  function activate(name, updateHash = true) {
    if (!names.includes(name)) name = "tour";
    names.forEach(candidate => {
      const selected = candidate === name;
      tabs[candidate].setAttribute("aria-selected", String(selected));
      tabs[candidate].tabIndex = selected ? 0 : -1;
      panels[candidate].hidden = !selected;
    });
    if (updateHash) {
      if (name === "tour") {
        const stopId = document.querySelector("#timeline button[aria-current='step']")?.dataset.stopId;
        history.replaceState(null, "", stopId ? "#stop=" + encodeURIComponent(stopId) : location.pathname + location.search);
      } else {
        history.replaceState(null, "", "#" + name);
      }
    }
    window.dispatchEvent(new Event(name + ":shown"));
  }

  function fromHash() {
    const name = location.hash === "#news" ? "news" : location.hash === "#statistics" ? "statistics" : "tour";
    activate(name, false);
  }

  names.forEach(name => tabs[name].addEventListener("click", () => activate(name)));
  document.querySelector(".site-tabs").addEventListener("keydown", event => {
    const current = names.findIndex(name => tabs[name] === document.activeElement);
    if (current < 0) return;
    let next;
    if (event.key === "ArrowRight") next = (current + 1) % names.length;
    else if (event.key === "ArrowLeft") next = (current + names.length - 1) % names.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = names.length - 1;
    else return;
    event.preventDefault();
    tabs[names[next]].focus();
    activate(names[next]);
  });
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
