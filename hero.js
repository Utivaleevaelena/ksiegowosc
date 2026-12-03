(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var list = document.getElementById("nav-list");
  var wide = window.matchMedia("(min-width: 960px)");

  function setMenu(open, returnFocus) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) { list.removeAttribute("hidden"); } else { list.setAttribute("hidden", ""); }
    if (!open && returnFocus) { toggle.focus(); }
  }

  if (toggle && list) {
    setMenu(false);
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    list.addEventListener("click", function (e) {
      if (e.target.closest("a")) { setMenu(false); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false, true);
      }
    });
    document.addEventListener("click", function (e) {
      if (toggle.getAttribute("aria-expanded") === "true" && !e.target.closest(".site-nav")) {
        setMenu(false);
      }
    });
    var onWide = function () { if (wide.matches) { setMenu(false); } };
    if (wide.addEventListener) { wide.addEventListener("change", onWide); } else { wide.addListener(onWide); }
  }

  /* ---------- Header state: navy at top, graphite after scrolling ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var syncHeader = function () {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      header.classList.toggle("is-scrolled", y > 8);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
    window.addEventListener("pageshow", syncHeader);
    window.addEventListener("hashchange", syncHeader);
    window.addEventListener("load", syncHeader);
  }

  /* ---------- Gold line: one pass on first view (wide screens) ---------- */
  var photo = document.getElementById("hero-photo");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!photo || reduce || !wide.matches || !("IntersectionObserver" in window)) { return; }

  photo.classList.add("trace-ready");
  var done = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting && !done) {
        done = true;
        photo.classList.add("trace-run");
        io.disconnect();
      }
    });
  }, { threshold: 0.35 });
  io.observe(photo);
})();
