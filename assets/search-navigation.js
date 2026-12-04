(() => {
  const input = document.getElementById("book-search-input");
  const results = document.getElementById("book-search-results");
  if (!input || !results) return;

  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", results.id);
  results.setAttribute("role", "listbox");
  results.setAttribute("aria-label", input.getAttribute("aria-label"));

  let selected = -1;
  const syncResults = () => {
    selected = -1;
    input.removeAttribute("aria-activedescendant");
    input.setAttribute("aria-expanded", String(results.children.length > 0));
    Array.from(results.children).forEach((item, index) => {
      item.id = `book-search-result-${index}`;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", "false");
    });
  };
  syncResults();
  new MutationObserver(syncResults).observe(results, { childList: true });

  const navigationKeys = ["ArrowDown", "ArrowUp", "Enter"];
  input.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    const items = results.children;
    if (!items.length || !navigationKeys.includes(event.key)) return;

    if (event.key === "Enter") {
      if (selected < 0) return;
      event.preventDefault();
      items[selected].querySelector("a")?.click();
      return;
    }

    event.preventDefault();
    const direction = event.key === "ArrowDown" ? 1 : -1;
    items[selected]?.setAttribute("aria-selected", "false");
    selected = selected < 0 && direction < 0
      ? items.length - 1
      : (selected + direction + items.length) % items.length;
    const item = items[selected];
    item.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", item.id);
    item.scrollIntoView({ block: "nearest" });
  });

  // The theme rebuilds the result list on keyup.
  input.addEventListener("keyup", (event) => {
    if (!event.isComposing && navigationKeys.includes(event.key)) {
      event.stopImmediatePropagation();
    }
  }, true);
})();
