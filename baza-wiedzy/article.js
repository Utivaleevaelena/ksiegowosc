(function () {
  "use strict";
  // "Na tej stronie": open on first visit; on wide screens it is a fixed side list.
  var toc = document.querySelector(".bz-toc");
  if (!toc) return;
  var wide = window.matchMedia("(min-width: 960px)");
  function sync() { if (wide.matches) toc.open = true; }
  sync();
  toc.addEventListener("toggle", sync);
  if (wide.addEventListener) wide.addEventListener("change", sync); else wide.addListener(sync);
})();
