/* ==========================================================================
   SHOKTI — CONTRIBUTE PAGE
   Editable bag, supporter details, optional tip, manual payment tabs,
   required TrxID, reference ID, local history and WhatsApp handoff.
   ========================================================================== */
(function () {
  "use strict";

  var Store = window.Store;
  var C = window.CONFIG;
  var esc = Store.esc;
  var app = document.getElementById("contribute-app");
  if (!app) return;

  var state = {
    tip: 0,
    payment: "bkash"
  };

  var tipOptions = C.platformTipPercents || [0, 5, 10];
  var tipParam = Store.queryParam("tip");
  if (tipParam !== null && tipParam !== "" && tipOptions.indexOf(Number(tipParam)) !== -1) {
    state.tip = Number(tipParam);
  } else if (tipOptions.indexOf(Store.tip()) !== -1) {
    state.tip = Store.tip();
  }

  var methods = [
    { id: "bkash", label: (C.payment.bkash && C.payment.bkash.label) || "bKash", icon: "smartphone" },
    { id: "nagad", label: (C.payment.nagad && C.payment.nagad.label) || "Nagad", icon: "wallet" },
    { id: "rocket", label: (C.payment.rocket && C.payment.rocket.label) || "Rocket", icon: "rocket" },
    { id: "bank", label: (C.payment.bank && C.payment.bank.label) || "Bank transfer", icon: "landmark" }
  ];

  /* ---------------------------------------------------------------- helpers */
  function normalizePhone(value) {
    var d = String(value || "").replace(/\D/g, "");
    if (d.indexOf("880") === 0) d = d.slice(3);
    if (d.length === 10 && d.charAt(0) !== "0") d = "0" + d;
    return d;
  }
  function validPhone(value) { return /^01[3-9]\d{8}$/.test(normalizePhone(value)); }
  function tipAmount(subtotal) { return Math.round(subtotal * state.tip / 100); }
  function tipLabel() { return state.tip ? state.tip + "%" : "0%"; }

  function totals() {
    var subtotal = Store.subtotal();
    var tip = tipAmount(subtotal);
    return { subtotal: subtotal, tip: tip, total: subtotal + tip };
  }

  function currentPayment() {
    for (var i = 0; i < methods.length; i++) if (methods[i].id === state.payment) return methods[i];
    return methods[0];
  }

  /* ------------------------------------------------------------- empty state */
  function renderEmpty() {
    var recent = Store.recent().slice(0, 4);
    app.innerHTML = '' +
      '<div class="page-empty">' +
        '<span class="pe-icon"><i data-lucide="hand-heart" class="h-7 w-7"></i></span>' +
        '<h1>Your bag is empty.</h1>' +
        '<p>Choose a campaign and an amount first. You can add several and support them all in one message.</p>' +
        '<div class="mt-6 flex flex-wrap justify-center gap-2">' +
          '<a href="/#explore" class="btn btn-primary">Explore campaigns <i data-lucide="arrow-right"></i></a>' +
          '<a href="/start" class="btn btn-ghost">Start a campaign</a>' +
        '</div>' +
      '</div>' +
      (recent.length ? '<section class="mt-10" aria-labelledby="recent-title"><h2 id="recent-title" class="text-[11px] font-bold uppercase tracking-[.14em] text-muted">Recently viewed</h2><div class="recent-strip mt-3">' + recent.map(function (x) {
        return '<a class="recent-item" href="/campaign?id=' + encodeURIComponent(x.id) + '"><img src="' + esc(x.cover) + '" alt="" width="360" height="136" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'"><span>' + esc(x.title) + '</span></a>';
      }).join("") + '</div></section>' : "");
    Store.icons();
    Store.hydrateImages(app);
  }

  /* ------------------------------------------------------------- saved people */
  function savedPeopleHTML() {
    var contacts = Store.supporter().contacts;
    if (!contacts.length) return "";
    return '' +
      '<div class="mb-5" id="saved-wrap">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<p class="field-label mb-0">Saved details</p>' +
          '<button type="button" class="text-[10px] font-semibold text-muted underline decoration-line underline-offset-2 hover:text-danger" id="clear-saved">Clear saved details</button>' +
        '</div>' +
        '<div class="mt-2 grid gap-2 sm:grid-cols-2">' +
          contacts.map(function (p) {
            return '<div class="relative">' +
              '<button type="button" class="saved-pick w-full pr-9" data-use-contact="' + esc(p.phone) + '">' +
                '<span><strong>' + esc(p.name || "Saved supporter") + '</strong><span>' + esc(p.phone) + (p.email ? " · " + esc(p.email) : "") + '</span></span>' +
                '<span class="saved-use">Use this <i data-lucide="user-check"></i></span>' +
              '</button>' +
              '<button type="button" class="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-danger/10 hover:text-danger" data-drop-contact="' + esc(p.phone) + '" aria-label="Remove saved details for ' + esc(p.name || "this supporter") + '"><i data-lucide="x" class="h-3 w-3"></i></button>' +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>';
  }

  function paymentPanelHTML(method) {
    var pay = C.payment || {};
    if (method === "bank") {
      var bank = pay.bank || {};
      return '' +
        '<div class="pay-panel">' +
          '<p class="step-marker"><span>1</span> Transfer to the account below</p>' +
          '<div class="mt-2">' +
            copyRow("Account holder", bank.holder) +
            copyRow("Account number", bank.account) +
            copyRow("Bank", bank.name) +
            copyRow("Branch", bank.branch) +
            (bank.routing ? copyRow("Routing number", bank.routing) : "") +
          '</div>' +
          '<p class="step-marker mt-5"><span>2</span> Then send us the proof</p>' +
          '<ol class="pay-steps">' +
            '<li>Open your bank app or visit the branch and transfer exactly the amount shown above.</li>' +
            '<li>Save the transfer confirmation or note the reference number.</li>' +
            '<li>Enter the reference number below and send this page to WhatsApp.</li>' +
          '</ol>' +
          '<div class="alert-line mt-4"><i data-lucide="info"></i><span>Bank transfers can take up to one working day. The organiser will confirm once the money arrives.</span></div>' +
        '</div>';
    }
    var m = pay[method] || {};
    var dial = method === "bkash" ? "*247#" : method === "nagad" ? "*167#" : "*322#";
    return '' +
      '<div class="pay-panel">' +
        '<p class="step-marker"><span>1</span> Send the money</p>' +
        '<div class="mt-2">' + copyRow("Number", m.number) + copyRow("Account type", m.type || "Personal") + '</div>' +
        '<p class="step-marker mt-5"><span>2</span> Copy the transaction ID</p>' +
        '<ol class="pay-steps">' +
          '<li>Open ' + esc(m.label || method) + ' or dial ' + dial + ' from your phone.</li>' +
          '<li>Choose “Send money”, enter the number above and the exact amount.</li>' +
          '<li>Copy the TrxID from the confirmation SMS or the app history.</li>' +
          '<li>Paste it below and send this page to WhatsApp.</li>' +
        '</ol>' +
        '<div class="alert-line mt-4"><i data-lucide="shield-check"></i><span>We never ask for your PIN, OTP, card number or password. Only the TrxID is needed.</span></div>' +
      '</div>';
  }

  function copyRow(label, value) {
    if (!value) return "";
    return '<div class="copy-row"><span><span class="copy-label">' + esc(label) + '</span><br><strong>' + esc(value) + '</strong></span>' +
      '<button type="button" class="copy-btn" data-copy="' + esc(value) + '"><i data-lucide="copy"></i> Copy</button></div>';
  }

  function itemRowHTML(entry) {
    var c = entry.campaign;
    return '' +
      '<div class="checkout-item" data-ci="' + esc(c.id) + '">' +
        '<img src="' + esc(c.cover) + '" alt="' + esc(c.title) + '" width="66" height="54" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
        '<div class="ci-main">' +
          '<h3>' + esc(c.title) + '</h3>' +
          '<p class="ci-meta">' + esc(Store.categoryName(c.category)) + ' · ' + esc(c.location) + ' · ID ' + esc(c.id) + '</p>' +
          '<div class="ci-controls">' +
            '<label class="ci-amount"><span>' + esc(C.currency) + '</span><input type="number" inputmode="numeric" min="' + (C.minContribution || 100) + '" step="50" value="' + entry.amount + '" data-ci-amount="' + esc(c.id) + '" aria-label="Amount for ' + esc(c.title) + '"></label>' +
            '<button type="button" class="ci-remove" data-ci-remove="' + esc(c.id) + '" aria-label="Remove ' + esc(c.title) + ' from your bag"><i data-lucide="trash-2"></i></button>' +
          '</div>' +
        '</div>' +
        '<p class="text-[12px] font-semibold tabular">' + Store.money(entry.amount) + '</p>' +
      '</div>';
  }

  function renderItems() {
    var box = document.getElementById("ci-list");
    if (!box) return;
    var entries = Store.entries();
    box.innerHTML = entries.length ? entries.map(itemRowHTML).join("") : '<p class="py-4 text-[12px] text-muted">Your bag is empty.</p>';
    Store.icons();
    Store.hydrateImages(box);
  }

  function summaryHTML() {
    var t = totals();
    return '' +
      '<aside aria-label="Contribution summary">' +
        '<div class="card p-5 sm:p-6 lg:sticky lg:top-[calc(var(--header-h)+20px)]">' +
          '<p class="eyebrow">Your contribution</p>' +
          '<h2 class="h-card mt-2">One message, every campaign.</h2>' +
          '<div class="mt-4" id="summary-items"></div>' +
          '<div class="mt-3 border-t border-line pt-3">' +
            '<div class="summary-line"><span>Subtotal</span><strong id="summary-subtotal">' + Store.money(t.subtotal) + '</strong></div>' +
            '<div class="summary-line"><span>Platform tip <span id="summary-tip-label">(' + tipLabel() + ')</span></span><strong id="summary-tip">' + Store.money(t.tip) + '</strong></div>' +
            '<div class="summary-total"><span>Total</span><strong id="summary-total">' + Store.money(t.total) + '</strong></div>' +
          '</div>' +
          '<div class="mt-4">' +
            '<p class="field-label">Add an optional tip</p>' +
            '<div class="tip-options" role="group" aria-label="Optional platform tip">' +
              tipOptions.map(function (p) {
                return '<button type="button" data-summary-tip="' + p + '" class="' + (p === state.tip ? "is-active" : "") + '">' + (p === 0 ? "No tip" : p + "%") + '</button>';
              }).join("") +
            '</div>' +
            '<p class="field-hint">The tip supports verification. It never comes out of the campaign gift.</p>' +
          '</div>' +
          '<div class="mt-4 rounded-xl border border-line bg-surface p-3">' +
            '<div class="flex items-center justify-between gap-2 text-[10px]"><span class="text-muted">Paying with</span><strong id="summary-method">' + esc(currentPayment().label) + '</strong></div>' +
            '<div class="mt-2 h-px bg-line"></div>' +
            '<ul class="mt-3 grid gap-2 text-[10px] leading-relaxed text-muted">' +
              '<li class="flex gap-2"><i data-lucide="banknote" class="mt-0.5 h-3.5 w-3.5 flex-none text-accent"></i> Paid directly to the organiser</li>' +
              '<li class="flex gap-2"><i data-lucide="lock" class="mt-0.5 h-3.5 w-3.5 flex-none text-accent"></i> No card, PIN or password collected</li>' +
              '<li class="flex gap-2"><i data-lucide="receipt-text" class="mt-0.5 h-3.5 w-3.5 flex-none text-accent"></i> Receipt posted in campaign updates</li>' +
            '</ul>' +
          '</div>' +
          '<p class="mt-4 text-[9.5px] leading-relaxed text-muted">Nothing is charged on this website. Your contribution is confirmed by the organiser on WhatsApp after they receive the payment.</p>' +
        '</div>' +
      '</aside>';
  }

  function renderSummary() {
    var entries = Store.entries();
    if (!entries.length) { renderEmpty(); return; }
    var t = totals();
    var items = document.getElementById("summary-items");
    if (items) {
      items.innerHTML = entries.map(function (entry) {
        return '<div class="summary-line gap-3"><span class="min-w-0 flex-1 truncate">' + esc(entry.campaign.title) + '</span><strong>' + Store.money(entry.amount) + '</strong></div>';
      }).join("");
    }
    var sub = document.getElementById("summary-subtotal");
    var tip = document.getElementById("summary-tip");
    var total = document.getElementById("summary-total");
    var tipLabelEl = document.getElementById("summary-tip-label");
    var method = document.getElementById("summary-method");
    if (sub) sub.textContent = Store.money(t.subtotal);
    if (tip) tip.textContent = Store.money(t.tip);
    if (total) total.textContent = Store.money(t.total);
    if (tipLabelEl) tipLabelEl.textContent = "(" + tipLabel() + ")";
    if (method) method.textContent = currentPayment().label;

    document.querySelectorAll("[data-summary-tip]").forEach(function (btn) {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-summary-tip")) === state.tip);
    });
    document.querySelectorAll("#pay-amount").forEach(function (el) { el.textContent = Store.money(t.total); });
    document.querySelectorAll("#pay-tip-note").forEach(function (el) {
      el.textContent = t.tip > 0 ? "Includes an optional " + Store.money(t.tip) + " tip to Shokti." : "No platform tip added.";
    });
    var submit = document.getElementById("send-contribution");
    if (submit) submit.innerHTML = 'Send ' + Store.money(t.total) + ' on WhatsApp <i data-lucide="send"></i>';
    Store.icons();
  }

  /* ------------------------------------------------------------------ render */
  function headerHTML() {
    return '' +
      '<div class="max-w-[64ch] pb-6 pt-2">' +
        '<span class="eyebrow">Contribution bag</span>' +
        '<h1 class="h-section mt-2">Give with a clear paper trail.</h1>' +
        '<p class="lead mt-3">Pick your campaigns, choose how you want to pay, and send one clean message. The organiser confirms the TrxID — you get a reference ID for your records.</p>' +
      '</div>';
  }

  function renderPage() {
    var entries = Store.entries();
    if (!entries.length) { renderEmpty(); return; }
    var support = Store.supporter();
    var profile = support.profile || {};
    var t = totals();

    app.innerHTML = headerHTML() +
      '<div class="contribute-layout" id="contribute-layout">' +
        '<form id="contribute-form" novalidate>' +
          '<section class="card p-5 sm:p-6" aria-labelledby="campaigns-title">' +
            '<div class="flex flex-wrap items-start justify-between gap-2">' +
              '<div><p class="eyebrow">Step 1</p><h2 id="campaigns-title" class="h-card mt-1">Your campaigns</h2></div>' +
              '<span class="badge badge-soft"><i data-lucide="hand-heart"></i> ' + entries.length + ' selected</span>' +
            '</div>' +
            '<div id="ci-list" class="mt-3"></div>' +
            '<p class="mt-2 text-[10.5px] leading-relaxed text-muted">You can change any amount or remove a campaign. The minimum is ' + Store.money(C.minContribution || 100) + ' per campaign.</p>' +
          '</section>' +

          '<section class="card mt-5 p-5 sm:p-6" aria-labelledby="supporter-title">' +
            '<div class="flex flex-wrap items-start justify-between gap-2">' +
              '<div><p class="eyebrow">Step 2</p><h2 id="supporter-title" class="h-card mt-1">About you</h2></div>' +
              '<span class="text-[10px] text-muted">Only the organiser sees your phone number</span>' +
            '</div>' +
            '<div class="mt-4">' + savedPeopleHTML() + '</div>' +
            '<div class="form-grid two">' +
              '<div>' +
                '<label for="sup-name" class="field-label">Full name</label>' +
                '<input id="sup-name" class="field" type="text" autocomplete="name" maxlength="80" placeholder="Nusrat Jahan" value="' + esc(profile.name || "") + '" required>' +
              '</div>' +
              '<div>' +
                '<label for="sup-phone" class="field-label">Phone number</label>' +
                '<input id="sup-phone" class="field" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="01712 345 678" value="' + esc(profile.phone || "") + '" required>' +
                '<p class="field-hint">Bangladeshi mobile number, e.g. 01712345678.</p>' +
              '</div>' +
            '</div>' +
            '<div class="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">' +
              '<label class="check-line"><input type="checkbox" id="sup-anon"' + (profile.anonymous ? " checked" : "") + '> Show me as anonymous in the public supporter list</label>' +
            '</div>' +
            '<div class="mt-4">' +
              '<label for="sup-email" class="field-label">Email <span class="opt">(optional — for a receipt copy)</span></label>' +
              '<input id="sup-email" class="field" type="email" autocomplete="email" inputmode="email" maxlength="120" placeholder="you@example.com" value="' + esc(profile.email || "") + '">' +
            '</div>' +
            '<div class="mt-4">' +
              '<label for="sup-message" class="field-label">Public message of support <span class="opt">(optional)</span> <span class="char-count" id="message-count">0 / 200</span></label>' +
              '<textarea id="sup-message" class="field" rows="3" maxlength="200" placeholder="Sending strength to the whole family.">' + esc(profile.message || "") + '</textarea>' +
            '</div>' +
            '<div class="mt-4 flex flex-wrap items-center justify-between gap-3">' +
              '<label class="check-line"><input type="checkbox" id="sup-save" checked> Save these details for next time. Stays in this browser only.</label>' +
              '<button type="button" class="text-[10px] font-semibold text-muted underline decoration-line underline-offset-2 hover:text-danger" id="clear-saved-bottom">Clear saved details</button>' +
            '</div>' +
          '</section>' +

          '<section class="card mt-5 p-5 sm:p-6" aria-labelledby="payment-title">' +
            '<div class="flex flex-wrap items-start justify-between gap-2">' +
              '<div><p class="eyebrow">Step 3</p><h2 id="payment-title" class="h-card mt-1">Payment</h2></div>' +
              '<span class="badge badge-soft"><i data-lucide="shield-check"></i> Manual, verified</span>' +
            '</div>' +
            '<div class="mt-4 rounded-xl border border-line bg-surface px-4 py-3">' +
              '<p class="text-[10px] font-semibold uppercase tracking-[.12em] text-muted">Send exactly</p>' +
              '<p class="mt-1 font-display text-[28px] font-bold tracking-tight"><span id="pay-amount">' + Store.money(t.total) + '</span></p>' +
              '<p class="mt-1 text-[10px] text-muted" id="pay-tip-note">' + (t.tip > 0 ? "Includes an optional " + Store.money(t.tip) + " tip to Shokti." : "No platform tip added.") + '</p>' +
            '</div>' +
            '<div class="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Payment method">' +
              methods.map(function (m) {
                return '<button type="button" class="pay-tab" role="tab" id="pay-tab-' + m.id + '" aria-controls="pay-panel-' + m.id + '" aria-selected="' + (m.id === state.payment) + '" tabindex="' + (m.id === state.payment ? 0 : -1) + '" data-pay-method="' + m.id + '"><i data-lucide="' + m.icon + '"></i> ' + esc(m.label) + '</button>';
              }).join("") +
            '</div>' +
            '<div class="mt-3">' +
              methods.map(function (m) {
                return '<div id="pay-panel-' + m.id + '" role="tabpanel" aria-labelledby="pay-tab-' + m.id + '"' + (m.id === state.payment ? "" : " hidden") + '>' + paymentPanelHTML(m.id) + '</div>';
              }).join("") +
            '</div>' +
            '<div class="form-grid two mt-5">' +
              '<div id="paid-from-wrap">' +
                '<label for="paid-from" class="field-label" id="paid-from-label">Number you paid from <span class="opt">(optional)</span></label>' +
                '<input id="paid-from" class="field" type="tel" inputmode="tel" maxlength="20" placeholder="01712 345 678">' +
                '<p class="field-hint">Helps the organiser match your payment quickly.</p>' +
              '</div>' +
              '<div>' +
                '<label for="trxid" class="field-label">Transaction ID (TrxID)</label>' +
                '<input id="trxid" class="field" type="text" autocomplete="off" spellcheck="false" maxlength="40" placeholder="e.g. 9X7A2B1C4D" required>' +
                '<p class="field-hint">From the confirmation SMS or app history. Required.</p>' +
              '</div>' +
            '</div>' +
            '<div id="form-error" class="form-error mt-4" role="alert"></div>' +
            '<div class="mt-5 border-t border-line pt-4">' +
              '<button type="submit" id="send-contribution" class="btn btn-whatsapp btn-lg btn-block">Send ' + Store.money(t.total) + ' on WhatsApp <i data-lucide="send"></i></button>' +
              '<p class="mt-3 text-center text-[10px] leading-relaxed text-muted">Nothing is charged or published on this page. By sending you agree to our <a href="/policy#terms" class="underline decoration-line underline-offset-2 hover:text-ink">terms</a> and <a href="/policy#privacy" class="underline decoration-line underline-offset-2 hover:text-ink">privacy policy</a>.</p>' +
            '</div>' +
          '</section>' +
        '</form>' +
        summaryHTML() +
      '</div>';

    renderItems();
    renderSummary();
    updateMessageCount();
    Store.icons();
    Store.hydrateImages(app);
    bindPage();
  }

  /* ------------------------------------------------------------------ events */
  function updateMessageCount() {
    var msg = document.getElementById("sup-message");
    var count = document.getElementById("message-count");
    if (msg && count) count.textContent = msg.value.length + " / 200";
  }

  function setPayment(id) {
    state.payment = id;
    document.querySelectorAll("[data-pay-method]").forEach(function (btn) {
      var active = btn.getAttribute("data-pay-method") === id;
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");
    });
    methods.forEach(function (m) {
      var panel = document.getElementById("pay-panel-" + m.id);
      if (panel) panel.hidden = m.id !== id;
    });
    var wrap = document.getElementById("paid-from-wrap");
    var label = document.getElementById("paid-from-label");
    var input = document.getElementById("paid-from");
    if (wrap) wrap.hidden = id === "bank";
    if (label) label.innerHTML = (id === "bank" ? "Reference" : "Number you paid from") + ' <span class="opt">(optional)</span>';
    if (input) {
      input.placeholder = id === "bank" ? "Transfer reference" : "01712 345 678";
      input.setAttribute("inputmode", id === "bank" ? "text" : "tel");
    }
    renderSummary();
    Store.icons();
  }

  function fillFromContact(phone) {
    var contacts = Store.supporter().contacts;
    var found = null;
    contacts.forEach(function (p) { if (String(p.phone) === String(phone)) found = p; });
    if (!found) return;
    var name = document.getElementById("sup-name");
    var tel = document.getElementById("sup-phone");
    var email = document.getElementById("sup-email");
    if (name) name.value = found.name || "";
    if (tel) tel.value = found.phone || "";
    if (email) email.value = found.email || "";
    Store.toast("Saved details filled in");
    if (name) name.focus();
  }

  function bindPage() {
    var form = document.getElementById("contribute-form");
    var errorEl = document.getElementById("form-error");
    var msg = document.getElementById("sup-message");

    if (msg) msg.addEventListener("input", updateMessageCount);

    app.addEventListener("change", function (e) {
      var input = e.target.closest("[data-ci-amount]");
      if (!input) return;
      var id = input.getAttribute("data-ci-amount");
      var value = Math.round(Number(input.value));
      var min = C.minContribution || 100;
      if (!isFinite(value) || value < min) {
        value = min;
        input.value = value;
        Store.toast("Minimum contribution is " + Store.money(min));
      }
      Store.setAmount(id, value);
      var row = input.closest("[data-ci]");
      var amountLabel = row ? row.querySelector(".tabular") : null;
      if (amountLabel) amountLabel.textContent = Store.money(value);
      renderSummary();
    });

    document.querySelectorAll("[data-summary-tip]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.tip = Number(btn.getAttribute("data-summary-tip"));
        Store.setTip(state.tip);
        renderSummary();
      });
    });

    document.querySelectorAll("[data-pay-method]").forEach(function (btn) {
      btn.addEventListener("click", function () { setPayment(btn.getAttribute("data-pay-method")); });
      btn.addEventListener("keydown", function (e) {
        var list = Array.prototype.slice.call(document.querySelectorAll("[data-pay-method]"));
        var i = list.indexOf(btn);
        var next = null;
        if (e.key === "ArrowRight") next = list[(i + 1) % list.length];
        if (e.key === "ArrowLeft") next = list[(i - 1 + list.length) % list.length];
        if (next) { e.preventDefault(); next.focus(); setPayment(next.getAttribute("data-pay-method")); }
      });
    });

    app.addEventListener("click", function (e) {
      var removeItem = e.target.closest("[data-ci-remove]");
      if (removeItem) {
        Store.remove(removeItem.getAttribute("data-ci-remove"));
        Store.toast("Removed from your bag");
        if (!Store.entries().length) { renderEmpty(); return; }
        renderItems();
        renderSummary();
        return;
      }
      var use = e.target.closest("[data-use-contact]");
      if (use) { e.preventDefault(); fillFromContact(use.getAttribute("data-use-contact")); return; }
      var drop = e.target.closest("[data-drop-contact]");
      if (drop) {
        Store.removeContact(drop.getAttribute("data-drop-contact"));
        var wrap = document.getElementById("saved-wrap");
        if (wrap) wrap.outerHTML = savedPeopleHTML();
        Store.icons();
        Store.toast("Saved contact removed");
        return;
      }
      if (e.target.closest("#clear-saved") || e.target.closest("#clear-saved-bottom")) {
        Store.clearSupporter();
        var saved = document.getElementById("saved-wrap");
        if (saved) saved.remove();
        Store.toast("Saved details cleared from this browser");
      }
    });

    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); submitForm(); });

    function showError(message, focusEl) {
      if (!errorEl) return;
      errorEl.textContent = message;
      errorEl.classList.add("is-visible");
      errorEl.scrollIntoView({ behavior: Store.reduceMotion() ? "auto" : "smooth", block: "center" });
      if (focusEl) setTimeout(function () { focusEl.focus({ preventScroll: true }); }, 200);
    }

    function submitForm() {
      if (errorEl) { errorEl.classList.remove("is-visible"); errorEl.textContent = ""; }
      var entries = Store.entries();
      if (!entries.length) { renderEmpty(); return; }

      var nameEl = document.getElementById("sup-name");
      var phoneEl = document.getElementById("sup-phone");
      var emailEl = document.getElementById("sup-email");
      var msgEl = document.getElementById("sup-message");
      var anonEl = document.getElementById("sup-anon");
      var saveEl = document.getElementById("sup-save");
      var paidEl = document.getElementById("paid-from");
      var trxEl = document.getElementById("trxid");

      var name = nameEl ? nameEl.value.trim() : "";
      var phone = normalizePhone(phoneEl ? phoneEl.value : "");
      var email = emailEl ? emailEl.value.trim() : "";
      var message = msgEl ? msgEl.value.trim() : "";
      var trxid = trxEl ? trxEl.value.replace(/\s+/g, "").trim() : "";
      var paidFrom = (state.payment !== "bank" && paidEl) ? normalizePhone(paidEl.value) : "";

      if (!name) { showError("Please add your name. We share it only with the organiser.", nameEl); return; }
      if (!validPhone(phone)) { showError("Please add a valid Bangladeshi mobile number, for example 01712345678.", phoneEl); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError("That email address does not look right. Leave it blank if you do not want a receipt copy.", emailEl); return; }
      if (message.length > 200) { showError("Please keep your public message under 200 characters.", msgEl); return; }
      if (state.payment !== "bank" && paidFrom && !validPhone(paidFrom)) { showError("The number you paid from should be a valid Bangladeshi mobile number, or leave it blank.", paidEl); return; }
      if (!trxid || !/^[A-Za-z0-9._\/-]{4,40}$/.test(trxid)) { showError("Please add the TrxID from your payment confirmation. It is required.", trxEl); return; }

      var t = totals();
      var ref = Store.refId();
      var payment = currentPayment();
      var paidVia = payment.label + (payment.id === "bank" ? " (" + (C.payment.bank.name || "bank") + ")" : "") + (paidFrom ? " from " + paidFrom : "");
      var order = {
        ref: ref,
        type: "contribution",
        at: new Date().toISOString(),
        atLabel: Store.dateLabel(),
        supporter: { name: name, phone: phone, email: email, anonymous: !!(anonEl && anonEl.checked), message: message },
        items: entries.map(function (entry) {
          return { id: entry.campaign.id, title: entry.campaign.title, amount: entry.amount };
        }),
        subtotal: t.subtotal,
        tipPct: state.tip,
        tipAmount: t.tip,
        total: t.total,
        payment: payment.id,
        paymentLabel: payment.label,
        paidFrom: paidFrom,
        paidVia: paidVia,
        trxid: trxid
      };

      var text = buildMessage(order);
      var url = Store.wa(text);

      if (saveEl && saveEl.checked) {
        Store.saveSupporter({
          name: name, phone: phone, email: email,
          message: message, anonymous: !!(anonEl && anonEl.checked)
        }, true);
      }

      Store.addHistory({
        ref: ref, type: "contribution", at: order.at, total: order.total,
        tip: order.tipAmount, campaigns: order.items.map(function (i) { return i.id; }),
        payment: payment.label, trxid: trxid
      });

      var win = null;
      try { win = window.open(url, "_blank"); } catch (err) {}
      if (win) win.opener = null;

      Store.clear();
      Store.setTip(0);
      showSuccess(order, url, !!win);
    }
  }

  /* --------------------------------------------------------------- message */
  function buildMessage(order) {
    var lines = [];
    lines.push("💚 NEW CONTRIBUTION — Ref: " + order.ref);
    lines.push("");
    lines.push("👤 Supporter: " + order.supporter.name + " (Anonymous: " + (order.supporter.anonymous ? "yes" : "no") + ")");
    lines.push("📞 Phone: " + order.supporter.phone);
    if (order.supporter.email) lines.push("📧 Email: " + order.supporter.email);
    if (order.supporter.message) lines.push("💬 Message: " + order.supporter.message);
    lines.push("");
    lines.push("🎯 Campaigns:");

    var linesBudget = 780;
    var used = 0;
    var skipped = 0;
    order.items.forEach(function (item, i) {
      var line = (i + 1) + ". " + item.title + " [ID: " + item.id + "] — " + Store.money(item.amount);
      if (used + line.length > linesBudget) { skipped += 1; return; }
      used += line.length;
      lines.push(line);
    });
    if (skipped) lines.push("…and " + skipped + " more campaign" + (skipped === 1 ? "" : "s") + " (see total)");
    if (order.tipAmount > 0) lines.push("Platform tip (" + order.tipPct + "%): " + Store.money(order.tipAmount));
    lines.push("Total: " + Store.money(order.total));
    lines.push("");
    lines.push("💳 Paid via: " + order.paidVia);
    lines.push("🔢 TrxID: " + order.trxid);
    lines.push("Time: " + order.atLabel);
    var text = lines.join("\n");
    if (text.length > 1780) text = text.slice(0, 1770) + "\n…";
    return text;
  }

  /* ---------------------------------------------------------------- success */
  function showSuccess(order, url, opened) {
    app.innerHTML = '' +
      headerHTML() +
      '<div class="card success-panel" role="status" aria-live="polite">' +
        '<span class="success-check"><i data-lucide="check"></i></span>' +
        '<h2>Your contribution is ready for WhatsApp.</h2>' +
        '<p>' + (opened ? "We opened WhatsApp in a new tab. Press send there and the organiser will confirm your payment." : "WhatsApp did not open automatically. Tap the button below and press send there.") + '</p>' +
        '<div class="ref-box"><i data-lucide="ticket"></i> ' + esc(order.ref) + ' <button type="button" class="copy-btn" data-copy="' + esc(order.ref) + '" aria-label="Copy reference ID"><i data-lucide="copy"></i> Copy</button></div>' +
        '<div class="mt-5 flex flex-wrap justify-center gap-2">' +
          '<a href="' + url + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg" id="success-wa"><i data-lucide="message-circle"></i> Open WhatsApp again</a>' +
          '<a href="/#explore" class="btn btn-ghost btn-lg">Continue browsing</a>' +
        '</div>' +
        '<div class="success-steps">' +
          '<div><span>1</span> Send the prepared message to the organiser on WhatsApp.</div>' +
          '<div><span>2</span> The organiser checks the TrxID and confirms your contribution — usually within 2 hours.</div>' +
          '<div><span>3</span> Your name appears in the campaign’s supporter list unless you chose anonymous.</div>' +
          '<div><span>4</span> A receipt is posted in the campaign updates once the money is spent.</div>' +
        '</div>' +
        '<p class="mt-5 text-[10px] text-muted">Reference saved in this browser only. Keep it for your records: <strong class="text-ink">' + esc(order.ref) + '</strong></p>' +
      '</div>';

    Store.icons();
    Store.hydrateImages(app);
    Store.watchReveal();
    Store.confetti();
    Store.toast("Contribution ready — send it on WhatsApp");
    var wa = document.getElementById("success-wa");
    if (wa) wa.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: Store.reduceMotion() ? "auto" : "smooth" });
  }

  /* -------------------------------------------------------------------- boot */
  renderPage();

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
