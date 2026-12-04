'use strict';

{{ $searchConfig := i18n "bookSearchConfig" | default "{}" }}

(function () {
  const searchDataURL = document.querySelector('meta[name="book-search-data"]')?.content;
  const indexConfig = Object.assign({{ $searchConfig }}, {
    includeScore: true,
    useExtendedSearch: true,
    fieldNormWeight: 1.5,
    threshold: 0.2,
    ignoreLocation: true,
    keys: [
      {
        name: 'title',
        weight: 0.7
      },
      {
        name: 'content',
        weight: 0.3
      }
    ]
  });

  const input = document.querySelector('#book-search-input');
  const results = document.querySelector('#book-search-results');

  if (!input) {
    return
  }

  input.addEventListener('focus', init);
  const personalRoot = document.querySelector(".book-space-switch a:last-child")?.pathname;
  const personal = personalRoot && window.location.pathname.startsWith(personalRoot);
  const scopeLabel = personal ? "개인 글 검색" : "기술 문서 검색";
  input.placeholder = "검색";
  input.setAttribute("aria-label", scopeLabel);
  input.addEventListener('input', () => {
    if (window.bookSearchIndex) search();
    else if (input.value.trim()) init();
  });

  document.addEventListener('keypress', focusSearchFieldOnKeyPress);

  /**
   * @param {Event} event
   */
  function focusSearchFieldOnKeyPress(event) {
    if (event.target.value !== undefined) {
      return;
    }

    if (input === document.activeElement) {
      return;
    }

    const characterPressed = String.fromCharCode(event.charCode);
    if (!isHotkey(characterPressed)) {
      return;
    }

    input.focus();
    event.preventDefault();
  }

  /**
   * @param {String} character
   * @returns {Boolean} 
   */
  function isHotkey(character) {
    const dataHotkeys = input.getAttribute('data-hotkeys') || '';
    return dataHotkeys.indexOf(character) >= 0;
  }

  function init() {
    if (!searchDataURL || window.bookSearchIndex || input.hasAttribute('aria-busy')) return;
    input.setAttribute('aria-busy', 'true');
    delete input.dataset.searchError;

    let failure = "network";
    fetch(searchDataURL)
      .then(response => {
        failure = "unavailable";
        if (!response.ok) {
          throw new Error("Search data request failed");
        }
        failure = "invalid";
        return response.json();
      })
      .then(pages => {
        failure = "invalid";
        if (!Array.isArray(pages)) throw new Error("Invalid search data");
        failure = "setup";
        const scoped = personalRoot
          ? pages.filter(page => new URL(page.href, location.href).pathname.startsWith(personalRoot) === personal)
          : pages;
        window.bookSearchIndex = new Fuse(scoped, indexConfig);
      })
      .catch(() => {
        input.dataset.searchError = failure;
      })
      .finally(() => {
        input.removeAttribute('aria-busy');
        search();
      });
  }

  function search() {
    while (results.firstChild) {
      results.removeChild(results.firstChild);
    }

    if (!input.value.trim() || !window.bookSearchIndex) {
      return;
    }

    const searchHits = window.bookSearchIndex.search(input.value).slice(0,10);
    searchHits.forEach(function (page) {
      const li = element('<li><a href></a><small></small></li>');
      const a = li.querySelector('a'), small = li.querySelector('small');

      a.href = page.item.href;
      a.textContent = page.item.title;
      small.textContent = page.item.section;

      results.appendChild(li);
    });
  }

  /**
   * @param {String} content
   * @returns {Node}
   */
  function element(content) {
    const div = document.createElement('div');
    div.innerHTML = content;
    return div.firstChild;
  }
})();
