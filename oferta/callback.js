(function () {
  "use strict";
  var root = document.getElementById("callback");
  if (!root) { return; }
  var launch = root.querySelector(".callback-launch");
  var panel = document.getElementById("callback-panel");
  var closeBtn = root.querySelector(".callback-close");
  var input = document.getElementById("callback-phone");

  function setOpen(open, returnFocus) {
    launch.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      panel.removeAttribute("hidden");
      input.focus();
    } else {
      panel.setAttribute("hidden", "");
      if (returnFocus) { launch.focus(); }
    }
  }

  launch.addEventListener("click", function () {
    setOpen(launch.getAttribute("aria-expanded") !== "true", true);
  });
  closeBtn.addEventListener("click", function () { setOpen(false, true); });
  root.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && launch.getAttribute("aria-expanded") === "true") {
      e.stopPropagation();
      setOpen(false, true);
    }
  });
  // Preview only: the number stays in the field, nothing is sent (block-11-contact-form).
  panel.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); });
})();
