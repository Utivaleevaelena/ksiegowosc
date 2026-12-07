(function () {
  "use strict";
  var form = document.getElementById("contact-form");
  if (!form) return;

  var contact = document.getElementById("cf-contact");
  var error = document.getElementById("cf-contact-error");
  var status = document.getElementById("cf-status");
  var submit = form.querySelector(".cf-submit");
  var temat = document.getElementById("cf-temat");
  var pakiet = document.getElementById("cf-pakiet");

  var MSG_INVALID = "Podaj adres e-mail lub numer telefonu.";
  var MSG_PREVIEW = "Tryb podglądu. Zgłoszenie możesz wysłać po uruchomieniu formularza.";

  // Prefill the two independent lists from known URL values only.
  function prefill(select, value) {
    if (!value) return;
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value === value && value !== "") {
        select.value = value;
        return;
      }
    }
  }
  try {
    var params = new URLSearchParams(window.location.search);
    prefill(temat, params.get("temat"));
    prefill(pakiet, params.get("pakiet"));
  } catch (e) { /* older browsers: lists keep their empty first option */ }

  function markEmpty(select) {
    select.classList.toggle("is-empty", select.value === "");
  }
  [temat, pakiet].forEach(function (sel) {
    markEmpty(sel);
    sel.addEventListener("change", function () { markEmpty(sel); });
  });

  function isEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  }
  function isPhone(v) {
    // Optional +/00 country code, digits with space, dot, dash, parentheses.
    if (!/^(\+|00)?[\d\s().\-]+$/.test(v)) return false;
    var digits = v.replace(/\D/g, "");
    if (/^00/.test(v.replace(/[^\d+]/g, ""))) digits = digits.replace(/^00/, "");
    return digits.length >= 9 && digits.length <= 15;
  }
  function validContact(v) {
    v = v.trim();
    return v !== "" && (isEmail(v) || isPhone(v));
  }

  function showError() {
    error.textContent = MSG_INVALID;
    error.hidden = false;
    contact.setAttribute("aria-invalid", "true");
    status.hidden = true;
    status.textContent = "";
    contact.focus();
  }
  function clearError() {
    error.hidden = true;
    error.textContent = "";
    contact.removeAttribute("aria-invalid");
  }

  contact.addEventListener("input", function () {
    if (contact.getAttribute("aria-invalid") === "true" && validContact(contact.value)) clearError();
  });

  var MSG_PENDING = "Wysyłamy zgłoszenie…";
  var MSG_ERROR = "Nie udało się wysłać zgłoszenia. Spróbuj ponownie.";
  var MSG_SUCCESS = "Dziękujemy za wiadomość. Skontaktujemy się w sprawie Twojego zgłoszenia.";
  var submitLabel = submit.querySelector("span");
  var LABEL = submitLabel.textContent;
  var busy = false;
  var requestKey = null; // same key on retry so the server drops duplicates

  function makeKey() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {}
    return "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }
  function setBusy(on) {
    busy = on;
    submit.disabled = on;
    submit.setAttribute("aria-busy", on ? "true" : "false");
    submitLabel.textContent = on ? MSG_PENDING : LABEL;
  }
  function showStatus(text, isError) {
    status.textContent = text;
    status.hidden = !text;
    status.classList.toggle("is-error", !!isError);
  }
  function val(id) { return document.getElementById(id).value; }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (busy) return;
    if (!validContact(contact.value)) {
      showError();
      return;
    }
    clearError();
    var endpoint = form.getAttribute("data-endpoint") || "";
    if (!endpoint) {
      showStatus(MSG_PREVIEW, false);
      return;
    }
    if (!requestKey) requestKey = makeKey();
    setBusy(true);
    showStatus("", false);
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "contact",
        contact: contact.value.trim(),
        temat: temat.value,
        pakiet: pakiet.value,
        name: val("cf-name"),
        company: val("cf-company"),
        message: val("cf-message"),
        website: (form.elements.website || {}).value || "",
        key: requestKey
      })
    }).then(function (res) {
      if (!res.ok) throw new Error("http " + res.status);
      setBusy(false);
      requestKey = null;
      form.reset();
      markEmpty(temat);
      markEmpty(pakiet);
      showStatus(MSG_SUCCESS, false);
    }).catch(function () {
      setBusy(false);
      showStatus(MSG_ERROR, true); // fields and chosen topic stay for a retry
    });
  });

  // Enable the button only once the handler is in place.
  submit.disabled = false;
})();
