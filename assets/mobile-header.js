(() => {
  const header = document.querySelector(".book-page > .book-header");
  const menu = document.getElementById("menu-control");
  const toc = document.getElementById("toc-control");
  if (!header || !menu || !toc) return;

  const threshold = 12;
  let reference = Math.max(0, window.scrollY);
  let frame = 0;
  let previousWidth = window.innerWidth;

  const showHeader = () => {
    header.classList.remove("book-header-offscreen");
    reference = Math.max(0, window.scrollY);
  };

  const update = () => {
    frame = 0;
    const current = Math.max(0, window.scrollY);
    if (!header.offsetHeight || current <= threshold || menu.checked || toc.checked) {
      showHeader();
      return;
    }

    const delta = current - reference;
    if (Math.abs(delta) < threshold) return;
    header.classList.toggle("book-header-offscreen", delta > 0);
    reference = current;
  };

  window.addEventListener("scroll", () => {
    if (!frame) frame = window.requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener("resize", () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    reference = Math.max(0, window.scrollY);
    if (window.innerWidth !== previousWidth) {
      previousWidth = window.innerWidth;
      showHeader();
    }
  });
  for (const control of [menu, toc]) {
    for (const label of control.labels) {
      label.addEventListener("click", (event) => {
        event.preventDefault();
        control.checked = !control.checked;
        control.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }
  }

  menu.addEventListener("change", () => {
    if (menu.checked) toc.checked = false;
    showHeader();
  });
  toc.addEventListener("change", () => {
    if (toc.checked) menu.checked = false;
    showHeader();
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toc.checked) {
      toc.checked = false;
      showHeader();
    }
  });
})();
