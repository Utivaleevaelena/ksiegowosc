(function () {
  "use strict";
  var root = document.getElementById("callback");
  if (!root) { return; }

  var launch = root.querySelector(".callback-launch");
  var panel = document.getElementById("callback-panel");
  var closeBtn = root.querySelector(".callback-close");
  var form = panel.querySelector("form");
  var input = document.getElementById("callback-phone");
  var error = document.getElementById("callback-error");
  var status = document.getElementById("callback-status");
  var submit = form.querySelector(".callback-submit");
  var submitLabel = submit.querySelector("span");
  var done = panel.querySelector(".callback-done");

  var LABEL = submitLabel.textContent;
  var MSG = {
    invalid: "Podaj poprawny numer telefonu.",
    pending: "Wysyłamy zgłoszenie…",
    error: "Nie udało się wysłać zgłoszenia. Spróbuj ponownie.",
    preview: "Tryb podglądu. Zgłoszenie możesz wysłać po uruchomieniu formularza."
  };

  // Server endpoint is set by the hosting step (data-endpoint on #callback).
  // Without it the widget runs in local preview mode and sends nothing.
  var endpoint = root.getAttribute("data-endpoint") || "";
  var busy = false;
  var requestKey = null; // reused on retry so the server can drop duplicates

  function makeKey() {
    try { if (window.crypto && crypto.randomUUID) { return crypto.randomUUID(); } } catch (e) {}
    return "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  function isPhone(v) {
    v = v.trim();
    if (!/^(\+|00)?[\d\s().\-]+$/.test(v)) { return false; }
    var digits = v.replace(/\D/g, "");
    if (/^00/.test(v.replace(/[^\d+]/g, ""))) { digits = digits.replace(/^00/, ""); }
    return digits.length >= 9 && digits.length <= 15;
  }

  function showStatus(text) {
    status.textContent = text;
    status.hidden = !text;
  }
  function showError(text) {
    error.textContent = text;
    error.hidden = !text;
    if (text) { input.setAttribute("aria-invalid", "true"); }
    else { input.removeAttribute("aria-invalid"); }
  }

  function setOpen(open, returnFocus) {
    launch.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      panel.removeAttribute("hidden");
      if (!form.hidden) { input.focus(); }
      else { done.focus(); }
    } else {
      panel.setAttribute("hidden", "");
      if (returnFocus) { launch.focus(); }
    }
  }

  function setBusy(on) {
    busy = on;
    submit.disabled = on;
    submit.setAttribute("aria-busy", on ? "true" : "false");
    submitLabel.textContent = on ? MSG.pending : LABEL;
  }

  function onSuccess() {
    setBusy(false);
    form.hidden = true;
    done.hidden = false;
    done.setAttribute("tabindex", "-1");
    done.focus();
    requestKey = null;
  }

  function send(phone) {
    setBusy(true);
    showStatus("");
    if (!requestKey) { requestKey = makeKey(); }
    return fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "callback", phone: phone, key: requestKey, website: (form.elements.website || {}).value || "" })
    }).then(function (res) {
      if (!res.ok) { throw new Error("http " + res.status); }
      onSuccess();
    }).catch(function () {
      setBusy(false);
      showStatus(MSG.error); // number stays in the field for a retry
      input.focus();
    });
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

  input.addEventListener("input", function () {
    if (input.getAttribute("aria-invalid") === "true" && isPhone(input.value)) { showError(""); }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) { return; }
    var phone = input.value.trim();
    if (!isPhone(phone)) {
      showStatus("");
      showError(MSG.invalid);
      input.focus();
      return;
    }
    showError("");
    endpoint = root.getAttribute("data-endpoint") || "";
    if (!endpoint) { showStatus(MSG.preview); return; }
    send(phone);
  });

  submit.disabled = false;
})();
