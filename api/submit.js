// Vercel serverless function: receives the Kontakt form and the consultation
// widget, validates on the server and sends one e-mail through Resend.
//
// Environment variables (set in Vercel, never in the repository):
//   RESEND_API_KEY  required  API key from resend.com
//   MAIL_FROM       required  verified sender, e.g. "Strona WWW <formularz@kancelariarachunkowa.net>"
//   MAIL_TO         optional  recipient, defaults to the office address (DEC-080)
"use strict";

const DEFAULT_TO = "biuro@kancelariarachunkowa.net";
const TEMAT = {
  ksiegowosc: "Obsługa księgowa",
  "zmiana-biura": "Zmiana biura",
  przeglad: "Płatny przegląd",
  "estonski-cit": "Księgowość spółek na estońskim CIT",
  "przeglad-ksiag": "Przegląd ksiąg rachunkowych",
  "raporty-zarzadu": "Raporty dla zarządu",
  "odtwarzanie-ksiag": "Odtwarzanie ksiąg i wyprowadzanie zaległości",
  "ksiegowosc-deweloperow": "Księgowość spółek deweloperskich",
  "ksiegowosc-produkcji": "Księgowość firm produkcyjnych",
  "ecommerce-vat-oss": "Księgowość e-commerce i VAT OSS",
  "wsparcie-audytu": "Wsparcie księgowe przy badaniu sprawozdania finansowego",
  "przeksztalcenia-spolek": "Księgowość przy przekształceniach spółek",
  "rozliczanie-dotacji": "Księgowe rozliczanie dotacji i grantów",
  "koszty-br": "Ewidencja kosztów prac B+R",
  "raporty-grup-kapitalowych": "Pakiety raportowe dla grup kapitałowych",
  "zewnetrzny-cfo": "Zewnętrzny dyrektor finansowy",
};
const PAKIET = { standard: "Standard", pro: "Pro", prestige: "Prestige" };

function clean(v, max) {
  return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";
}
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254; }
function isPhone(v) {
  if (!/^(\+|00)?[\d\s().\-]+$/.test(v)) return false;
  let digits = v.replace(/\D/g, "");
  if (/^00/.test(v.replace(/[^\d+]/g, ""))) digits = digits.replace(/^00/, "");
  return digits.length >= 9 && digits.length <= 15;
}

function build(body) {
  const type = body.type === "callback" ? "callback" : "contact";
  if (type === "callback") {
    const phone = clean(body.phone, 40);
    if (!isPhone(phone)) return { error: "phone" };
    return {
      type,
      subject: "Prośba o bezpłatną konsultację telefoniczną (15 minut)",
      text: "Typ zgłoszenia: prośba o bezpłatną konsultację telefoniczną (15 minut)\nNumer telefonu: " + phone + "\n",
    };
  }
  const contact = clean(body.contact, 254);
  if (!(isEmail(contact) || isPhone(contact))) return { error: "contact" };
  const temat = Object.prototype.hasOwnProperty.call(TEMAT, clean(body.temat, 40)) ? TEMAT[clean(body.temat, 40)] : "";
  const pakiet = PAKIET[clean(body.pakiet, 40)] || "";
  const name = clean(body.name, 120);
  const company = clean(body.company, 160);
  const message = clean(body.message, 4000);
  const lines = [
    "Typ zgłoszenia: formularz Kontakt",
    "Kontakt: " + contact,
    "Temat: " + (temat || "—"),
    "Pakiet: " + (pakiet || "—"),
    "Imię: " + (name || "—"),
    "Nazwa spółki: " + (company || "—"),
    "",
    "Opis:",
    message || "—",
    "",
  ];
  return {
    type,
    subject: "Nowe zgłoszenie z formularza Kontakt",
    text: lines.join("\n"),
    replyTo: isEmail(contact) ? contact : undefined,
  };
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return Promise.resolve(req.body);
  if (typeof req.body === "string") { try { return Promise.resolve(JSON.parse(req.body)); } catch (e) { return Promise.resolve(null); } }
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => { raw += c; if (raw.length > 20000) { req.destroy(); } });
    req.on("end", () => { try { resolve(JSON.parse(raw)); } catch (e) { resolve(null); } });
    req.on("error", () => resolve(null));
  });
}

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, 405, { ok: false }); }

  // Same-origin only.
  const origin = req.headers.origin;
  if (origin) {
    let host = "";
    try { host = new URL(origin).host; } catch (e) { /* fall through */ }
    if (host !== req.headers.host) return send(res, 403, { ok: false });
  }

  const body = await readBody(req);
  if (!body || typeof body !== "object") return send(res, 400, { ok: false, error: "body" });

  // Honeypot: bots fill the hidden field. Pretend success, send nothing.
  if (clean(body.website, 200)) return send(res, 200, { ok: true });

  const mail = build(body);
  if (mail.error) return send(res, 400, { ok: false, error: mail.error });

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!apiKey || !from) return send(res, 503, { ok: false, error: "not_configured" });

  const key = clean(body.key, 80).replace(/[^\w.-]/g, "");
  const headers = { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" };
  // Resend drops a repeated request with the same key, so a retry never duplicates the mail.
  if (key) headers["Idempotency-Key"] = mail.type + "-" + key;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers,
      body: JSON.stringify({
        from,
        to: [process.env.MAIL_TO || DEFAULT_TO],
        subject: mail.subject,
        text: mail.text,
        reply_to: mail.replyTo,
      }),
    });
    if (!r.ok) return send(res, 502, { ok: false, error: "mail" });
    return send(res, 200, { ok: true });
  } catch (e) {
    return send(res, 502, { ok: false, error: "mail" });
  }
};
