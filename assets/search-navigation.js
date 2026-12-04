(() => {
  const input = document.getElementById("book-search-input");
  const results = document.getElementById("book-search-results");
  if (!input || !results) return;

  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", results.id);
  results.setAttribute("role", "listbox");
  results.setAttribute("aria-label", input.getAttribute("aria-label"));

  const status = document.createElement("p");
  status.className = "book-search-status";
  status.setAttribute("role", "status");
  results.after(status);

  let selected = -1;
  let dismissed = false;
  const errorMessages = new Map([
    ["network", "네트워크 연결 문제로 검색 데이터를 가져오지 못했습니다."],
    ["unavailable", "검색 데이터 파일을 사용할 수 없습니다."],
    ["invalid", "검색 데이터 형식을 읽을 수 없습니다."],
    ["setup", "검색을 준비하는 중 문제가 발생했습니다."],
  ]);
  const syncResults = () => {
    selected = -1;
    input.removeAttribute("aria-activedescendant");
    results.hidden = dismissed;
    input.setAttribute("aria-expanded", String(!dismissed && results.children.length > 0));
    status.textContent = dismissed || !input.value.trim() || results.children.length
      ? ""
      : input.getAttribute("aria-busy") === "true" ? "검색 준비 중…"
        : errorMessages.get(input.dataset.searchError) ?? "검색 결과가 없습니다.";
    Array.from(results.children).forEach((item, index) => {
      item.id = `book-search-result-${index}`;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", "false");
    });
  };
  syncResults();
  new MutationObserver(syncResults).observe(results, { childList: true });
  new MutationObserver(syncResults).observe(input, { attributeFilter: ["aria-busy"] });
  input.addEventListener("input", () => {
    dismissed = false;
    syncResults();
  });
  const searchBox = input.closest(".book-search");
  document.addEventListener("pointerdown", (event) => {
    if (!dismissed && input.value.trim() && searchBox && !searchBox.contains(event.target)) {
      dismissed = true;
      syncResults();
    }
  });

  const navigationKeys = ["ArrowDown", "ArrowUp", "Enter"];
  input.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape" && !dismissed && input.value.trim()) {
      event.preventDefault();
      dismissed = true;
      syncResults();
      return;
    }
    const items = results.children;
    if (!items.length || !navigationKeys.includes(event.key)) return;
    if (dismissed && event.key !== "Enter") {
      dismissed = false;
      syncResults();
    }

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

})();
