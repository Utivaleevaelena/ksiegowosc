(function () {
  "use strict";
  var track = document.getElementById("pearls-track");
  if (!track) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var prev = document.querySelector('.pearls-arrow[data-dir="-1"]');
  var next = document.querySelector('.pearls-arrow[data-dir="1"]');

  /* ---------- Carousel arrows ---------- */
  function step() {
    var items = track.children;
    return items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth;
  }
  function sync() {
    var max = track.scrollWidth - track.clientWidth;
    if (prev) prev.disabled = track.scrollLeft <= 1;
    if (next) next.disabled = track.scrollLeft >= max - 1;
  }
  function go(dir) {
    track.scrollBy({ left: dir * step(), behavior: reduce.matches ? "auto" : "smooth" });
  }
  if (prev) prev.addEventListener("click", function () { go(-1); });
  if (next) next.addEventListener("click", function () { go(1); });
  track.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  sync();

  /* ---------- Full list ---------- */
  var all = document.querySelector(".pearls-all");
  var list = document.getElementById("pearls-list");
  if (all && list) {
    var label = all.querySelector("span");
    all.addEventListener("click", function () {
      var open = all.getAttribute("aria-expanded") !== "true";
      all.setAttribute("aria-expanded", open ? "true" : "false");
      list.hidden = !open;
      label.textContent = open ? all.getAttribute("data-hide") : all.getAttribute("data-show");
    });
  }

  /* ---------- Service dialog ---------- */
  var dialog = document.getElementById("svc-dialog");
  if (!dialog || typeof dialog.showModal !== "function") return;
  var title = document.getElementById("svc-title");
  var desc = document.getElementById("svc-desc");
  var cta = dialog.querySelector(".svc-cta");
  var closeBtn = dialog.querySelector(".svc-close");
  var opener = null;

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-service]");
    if (!b) return;
    opener = b;
    title.textContent = b.getAttribute("data-title");
    desc.textContent = b.getAttribute("data-desc");
    cta.setAttribute("href", dialog.getAttribute("data-cta-base") + encodeURIComponent(b.getAttribute("data-service")) + dialog.getAttribute("data-cta-hash"));
    dialog.showModal();
    dialog.scrollTop = 0;
    closeBtn.focus();
  });
  closeBtn.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", function () {
    if (opener && document.contains(opener)) opener.focus();
    opener = null;
  });
})();
