/* Goochee Studio – Shop-Logik (statisch, alle Prozesse simuliert).
   Es werden KEINE Daten an einen Server gesendet. */
(function () {
  "use strict";

  var PRODUCT = { id: "dscent", name: "D-SCENT – Vollversion", price: 3.99, vat: 0.2 };
  var MAX_QTY = 5;
  var CONSENT_KEY = "gs_consent";
  var CART_KEY = "gs_cart";
  var CONSENT_MAX_AGE_DAYS = 365;

  /* ---------- Hilfsfunktionen ---------- */
  function store(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* Speicher blockiert: Shop funktioniert dann nur ohne Merken */ }
  }
  function load(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function euro(n) {
    return n.toFixed(2).replace(".", ",") + " €";
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function randomBlock(len) {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    var arr = new Uint32Array(len);
    (window.crypto || window.msCrypto).getRandomValues(arr);
    for (var i = 0; i < len; i++) out += chars[arr[i] % chars.length];
    return out;
  }

  /* ---------- Warenkorb ---------- */
  function getQty() {
    var c = load(CART_KEY);
    return c && c.qty ? Math.min(MAX_QTY, Math.max(0, parseInt(c.qty, 10) || 0)) : 0;
  }
  function setQty(q) {
    q = Math.min(MAX_QTY, Math.max(0, q));
    store(CART_KEY, q ? { id: PRODUCT.id, qty: q } : null);
    updateBadge();
    return q;
  }
  function updateBadge() {
    var q = getQty();
    $all("[data-cart-count]").forEach(function (el) { el.textContent = q; });
    $all("[data-cart-count-label]").forEach(function (el) {
      el.textContent = q ? ", " + q + " Artikel" : ", leer";
    });
  }

  function initAddToCart() {
    var btn = $("[data-add-to-cart]");
    if (!btn) return;
    var status = $("#cart-status");
    btn.addEventListener("click", function () {
      var sel = $("#qty");
      var add = sel ? parseInt(sel.value, 10) : 1;
      var before = getQty();
      var after = setQty(before + add);
      var msg;
      if (after === before) {
        msg = "Maximal " + MAX_QTY + " Lizenzen pro Bestellung – dein Warenkorb ist bereits voll.";
      } else {
        msg = "D-SCENT wurde in den Warenkorb gelegt. Im Warenkorb: " + after + (after === 1 ? " Lizenz." : " Lizenzen.");
      }
      if (status) status.textContent = msg;
    });
  }

  /* ---------- Formular-Validierung (Kasse & Kontakt) ---------- */
  function validate(form) {
    var errors = [];
    $all("[data-validate]", form).forEach(function (field) {
      var msgEl = document.getElementById(field.id + "-error");
      var msg = "";
      var type = field.getAttribute("data-validate");
      var label = field.getAttribute("data-label") || field.name;
      if (field.type === "checkbox") {
        if (!field.checked) msg = field.getAttribute("data-msg") || ("Bitte bestätige: " + label + ".");
      } else if (field.type === "radio") {
        return; // Radiogruppen separat
      } else {
        var v = field.value.trim();
        if (!v) msg = "Bitte gib " + label + " an.";
        else if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Bitte gib eine gültige E-Mail-Adresse an, zum Beispiel name@beispiel.at.";
        else if (type === "min10" && v.length < 10) msg = "Bitte schreib mindestens 10 Zeichen, damit wir dir helfen können.";
      }
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (msgEl) msgEl.textContent = msg ? "Fehler: " + msg : "";
      if (msg) errors.push({ id: field.id, msg: msg });
    });
    $all("fieldset[data-validate-group]", form).forEach(function (fs) {
      var checked = $("input:checked", fs);
      var msgEl = $(".error-msg", fs);
      var first = $("input", fs);
      var msg = checked ? "" : (fs.getAttribute("data-msg") || "Bitte wähle eine Option.");
      $all("input", fs).forEach(function (i) { i.setAttribute("aria-invalid", msg ? "true" : "false"); });
      if (msgEl) msgEl.textContent = msg ? "Fehler: " + msg : "";
      if (msg) errors.push({ id: first.id, msg: msg });
    });
    // Reihenfolge wie im Formular (WCAG 1.3.2 / 2.4.3)
    errors.sort(function (a, b) {
      var ea = document.getElementById(a.id), eb = document.getElementById(b.id);
      return ea.compareDocumentPosition(eb) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });
    return errors;
  }

  function showErrorSummary(form, errors) {
    var box = $(".error-summary", form.parentNode) || $(".error-summary");
    if (!box) return;
    var list = $("ul", box);
    list.innerHTML = "";
    errors.forEach(function (e) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + e.id;
      a.textContent = e.msg;
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        var target = document.getElementById(e.id);
        if (target) target.focus();
      });
      li.appendChild(a);
      list.appendChild(li);
    });
    box.hidden = false;
    var h = $("h2", box);
    h.textContent = errors.length === 1 ? "Es gibt 1 Problem" : "Es gibt " + errors.length + " Probleme";
    box.focus();
  }

  /* ---------- Kasse ---------- */
  function initCheckout() {
    var root = $("[data-checkout]");
    if (!root) return;
    var empty = $("#cart-empty");
    var filled = $("#cart-filled");
    var qtySel = $("#cart-qty");
    var removeBtn = $("#cart-remove");
    var form = $("#checkout-form");
    var done = $("#order-done");
    var cartStatus = $("#cart-live");

    function render() {
      var q = getQty();
      empty.hidden = q > 0;
      filled.hidden = q === 0;
      if (!q) return;
      qtySel.value = String(q);
      var gross = PRODUCT.price * q;
      var net = gross / (1 + PRODUCT.vat);
      $("#sum-items").textContent = q + " × " + euro(PRODUCT.price);
      $("#sum-net").textContent = euro(net);
      $("#sum-vat").textContent = euro(gross - net);
      $("#sum-total").textContent = euro(gross);
      $("#line-total").textContent = euro(gross);
    }

    qtySel.addEventListener("change", function () {
      setQty(parseInt(qtySel.value, 10));
      render();
      cartStatus.textContent = "Menge geändert: " + qtySel.value + ". Neue Summe " + $("#sum-total").textContent + ".";
    });
    removeBtn.addEventListener("click", function () {
      setQty(0);
      render();
      cartStatus.textContent = "D-SCENT wurde aus dem Warenkorb entfernt. Dein Warenkorb ist leer.";
      var link = $("#cart-empty a");
      if (link) link.focus();
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var errors = validate(form);
      if (errors.length) { showErrorSummary(form, errors); return; }
      // Bestellung simulieren – nichts wird gesendet oder gespeichert
      var q = getQty();
      var keys = [];
      for (var i = 0; i < q; i++) keys.push("DSCN-" + randomBlock(4) + "-" + randomBlock(4) + "-" + randomBlock(4));
      $("#order-no").textContent = "GS-" + new Date().getFullYear() + "-" + randomBlock(6);
      $("#order-mail").textContent = $("#email").value.trim();
      var keyList = $("#order-keys");
      keyList.innerHTML = "";
      keys.forEach(function (k) {
        var li = document.createElement("li");
        var span = document.createElement("span");
        span.className = "license-key";
        span.textContent = k;
        li.appendChild(span);
        keyList.appendChild(li);
      });
      $("#order-total").textContent = $("#sum-total").textContent;
      setQty(0);
      form.reset();
      root.hidden = true;
      done.hidden = false;
      var h = $("h2", done);
      h.focus();
    });

    render();
  }

  /* ---------- Kontaktformular ---------- */
  function initContact() {
    var form = $("#contact-form");
    if (!form) return;
    var ok = $("#contact-done");
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var errors = validate(form);
      if (errors.length) { showErrorSummary(form, errors); return; }
      var box = $(".error-summary");
      if (box) box.hidden = true;
      form.hidden = true;
      ok.hidden = false;
      $("h2", ok).focus();
    });
    var again = $("#contact-again");
    if (again) again.addEventListener("click", function () {
      form.reset();
      $all("[aria-invalid]", form).forEach(function (f) { f.setAttribute("aria-invalid", "false"); });
      ok.hidden = true;
      form.hidden = false;
      $("input, select, textarea", form).focus();
    });
  }

  /* ---------- Einwilligung (Cookie-Banner) ---------- */
  function setStatsCookie(on) {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    if (on) {
      if (document.cookie.indexOf("_gs_stats=") === -1) {
        var maxAge = 60 * 60 * 24 * 395; // 13 Monate
        document.cookie = "_gs_stats=" + randomBlock(16) + "; Max-Age=" + maxAge + "; Path=/; SameSite=Lax" + secure;
      }
    } else {
      document.cookie = "_gs_stats=; Max-Age=0; Path=/; SameSite=Lax" + secure;
    }
  }
  function analyticsMock(consent) {
    if (!consent || !consent.stats) return;
    // Simulation: Ein echtes, selbst gehostetes Analyse-Tool würde hier den Seitenaufruf zählen.
    if (window.console && console.info) console.info("[Analyse-Mock] Seitenaufruf gezählt (simuliert):", location.pathname);
  }
  function getConsent() {
    var c = load(CONSENT_KEY);
    if (!c || !c.ts) return null;
    var ageDays = (Date.now() - c.ts) / 86400000;
    return ageDays > CONSENT_MAX_AGE_DAYS ? null : c;
  }
  function saveConsent(stats) {
    var c = { v: 1, stats: !!stats, ts: Date.now() };
    store(CONSENT_KEY, c);
    setStatsCookie(c.stats);
    analyticsMock(c);
    return c;
  }
  function initConsent() {
    var dlg = $("#consent");
    if (!dlg || typeof dlg.showModal !== "function") return;
    var statsBox = $("#c-stats", dlg);
    var form = $("form", dlg);
    var opener = null;

    function open(fromEl) {
      var c = getConsent();
      statsBox.checked = !!(c && c.stats);
      opener = fromEl || null;
      dlg.showModal();
    }
    form.addEventListener("submit", function (ev) {
      var choice = ev.submitter ? ev.submitter.value : "necessary";
      if (choice === "all") saveConsent(true);
      else if (choice === "save") saveConsent(statsBox.checked);
      else saveConsent(false);
    });
    // Escape = Ablehnen der optionalen Kategorie (datenschutzfreundlicher Standard)
    dlg.addEventListener("cancel", function () { if (!getConsent()) saveConsent(false); });
    dlg.addEventListener("close", function () { if (opener) opener.focus(); });

    $all("[data-open-consent]").forEach(function (b) {
      b.addEventListener("click", function () { open(b); });
    });

    var c = getConsent();
    if (!c) open(null);
    else { setStatsCookie(c.stats); analyticsMock(c); }
  }

  /* ---------- Start ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    updateBadge();
    initAddToCart();
    initCheckout();
    initContact();
    initConsent();
  });
})();
