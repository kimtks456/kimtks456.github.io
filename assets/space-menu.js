(() => {
  const switcher = document.querySelector(".book-space-switch");
  if (!switcher) return;

  switcher.addEventListener("click", (event) => {
    const selected = event.target.closest("button[data-space]");
    if (!selected || selected.getAttribute("aria-pressed") === "true") return;
    for (const button of switcher.querySelectorAll("button[data-space]")) {
      const active = button === selected;
      button.setAttribute("aria-pressed", String(active));
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      if (panel) panel.hidden = !active;
    }
    switcher.dispatchEvent(new Event("book-space-change"));
  });
})();
