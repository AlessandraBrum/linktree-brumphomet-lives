(function () {
  const STORAGE_KEY = "brumphomet-motion";
  const root = document.documentElement;

  function readPreference() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function savePreference(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {}
  }

  if (readPreference() === "off") {
    root.classList.add("no-motion");
  }

  document.addEventListener("DOMContentLoaded", function () {
    const button = document.querySelector(".motion-toggle");
    if (!button) return;

    const label = button.querySelector(".motion-label");
    const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    function render() {
      const lockedBySystem = systemReduce.matches;
      const paused = lockedBySystem || root.classList.contains("no-motion");
      button.classList.toggle("is-paused", paused);
      button.setAttribute("aria-disabled", String(lockedBySystem));
      if (lockedBySystem) {
        label.textContent = "Animações pausadas pelo sistema";
      } else {
        label.textContent = paused ? "Retomar animações" : "Pausar animações";
      }
    }

    systemReduce.addEventListener("change", render);

    button.addEventListener("click", function () {
      if (systemReduce.matches) return;
      root.classList.toggle("no-motion");
      savePreference(root.classList.contains("no-motion") ? "off" : "on");
      render();
    });

    button.hidden = false;
    render();
  });

  document.addEventListener("DOMContentLoaded", function () {
    const toTop = document.querySelector(".to-top");
    const firstSection = document.querySelector("#links");
    const heading = document.querySelector("#topo");
    if (!toTop || !firstSection || !heading) return;

    const systemReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ticking = false;

    function update() {
      ticking = false;
      const reachedEnd = firstSection.getBoundingClientRect().bottom <= window.innerHeight;
      const nearTop = window.scrollY < 120;
      toTop.classList.toggle("is-visible", reachedEnd && !nearTop);
    }

    const targets = Array.from(document.querySelectorAll("a, button:not(.to-top)"));

    function dodge() {
      const base = toTop.getBoundingClientRect();
      const covers = targets.some(function (target) {
        const r = target.getBoundingClientRect();
        return r.width && r.left < base.right + 8 && r.right > base.left - 8 && r.top < base.bottom + 8 && r.bottom > base.top - 8;
      });
      toTop.classList.toggle("is-dodging", covers);
    }

    window.addEventListener("scroll", dodge, { passive: true });
    window.addEventListener("resize", dodge);

    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });

    toTop.addEventListener("click", function () {
      const smooth = !systemReduce.matches && !root.classList.contains("no-motion");
      window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      heading.focus({ preventScroll: true });
    });

    update();
    dodge();
  });
})();
