(function () {
  "use strict";
  // Home page: shows the newest Baza wiedzy articles from /baza-wiedzy/articles.json.
  // The static list in the HTML is the fallback; it is replaced when the data loads.
  var list = document.getElementById("kb-home-cards");
  if (!list || !window.fetch) return;
  var ARROW = '<svg class="arrow" viewBox="0 0 28 16" width="28" height="16" aria-hidden="true" focusable="false"><path d="M1 8h25M19 1.5 26 8l-7 6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function card(a) {
    var li = el("li", "bz-card");
    var im = a.image || {};
    var img = el("img", "bz-card-img");
    img.src = im.src; img.width = im.width; img.height = im.height; img.alt = im.alt || "";
    img.loading = "lazy"; img.decoding = "async";
    if (im.position) img.style.objectPosition = im.position;
    var body = el("div", "bz-card-body");
    body.appendChild(el("p", "bz-topic", a.topic));
    var h = el("h3", "bz-card-title");
    var t = el("a", "", a.title); t.href = a.route; h.appendChild(t);
    body.appendChild(h);
    body.appendChild(el("p", "bz-card-desc", a.description));
    var btn = el("a", "bz-btn"); btn.href = a.route;
    btn.setAttribute("aria-label", "Przeczytaj artykuł: " + a.title);
    var sp = el("span", "", "Przeczytaj artykuł"); btn.appendChild(sp);
    btn.insertAdjacentHTML("beforeend", ARROW);
    body.appendChild(btn);
    li.appendChild(img); li.appendChild(body);
    return li;
  }

  fetch("/baza-wiedzy/articles.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
    .then(function (data) {
      var items = (data && data.articles || [])
        .filter(function (a) { return a && a.route && a.title && a.image; })
        .sort(function (a, b) { return (b.order || 0) - (a.order || 0); })
        .slice(0, 3);
      if (!items.length) return;
      list.textContent = "";
      items.forEach(function (a) { list.appendChild(card(a)); });
    })
    .catch(function () { /* keep the static fallback */ });
})();
