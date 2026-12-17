/* ==========================================================================
   SHOKTI — START A CAMPAIGN
   Five-step request form with per-step validation, an auto-saved draft,
   budget builder and a complete WhatsApp handoff.
   ========================================================================== */
(function () {
  "use strict";

  var Store = window.Store;
  var C = window.CONFIG;
  var esc = Store.esc;
  var form = document.getElementById("start-form");
  var layout = document.getElementById("start-layout");
  var successBox = document.getElementById("start-success");
  if (!form) return;

  var DRAFT_KEY = C.storageKeys.draft || "cf.startDraft.v1";
  var state = { step: 1 };
  var draftTimer = null;
  var restoring = true;
  var sent = false;

  var CATEGORIES = window.CATEGORIES || [];
  var DISTRICTS = [
    "Dhaka", "Chattogram", "Rajshahi", "Khulna", "Barishal", "Sylhet", "Rangpur", "Mymensingh",
    "Cumilla", "Narayanganj", "Gazipur", "Bogura", "Jashore", "Cox's Bazar", "Noakhali", "Feni",
    "Chandpur", "Brahmanbaria", "Kishoreganj", "Tangail", "Manikganj", "Munshiganj", "Narsingdi",
    "Faridpur", "Gopalganj", "Madaripur", "Shariatpur", "Rajbari", "Pabna", "Sirajganj", "Natore",
    "Naogaon", "Chapainawabganj", "Joypurhat", "Dinajpur", "Thakurgaon", "Panchagarh", "Nilphamari",
    "Lalmonirhat", "Kurigram", "Gaibandha", "Sherpur", "Jamalpur", "Netrokona", "Sunamganj",
    "Habiganj", "Moulvibazar", "Bagerhat", "Satkhira", "Jhenaidah", "Magura", "Narail", "Kushtia",
    "Chuadanga", "Meherpur", "Barguna", "Patuakhali", "Bhola", "Pirojpur", "Jhalokathi",
    "Bandarban", "Khagrachhari", "Rangamati"
  ];

  var DOC_LABELS = {
    nid: "NID copy",
    medical: "Medical papers",
    school: "School or university letter",
    emergency: "Emergency report",
    photos: "Recent photos",
    bills: "Bills, quotes or estimates",
    payment: "Bank or mobile banking details"
  };

  /* --------------------------------------------------------------- utilities */
  function $(selector) { return document.querySelector(selector); }
  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
  function numVal(id) { var el = document.getElementById(id); return el ? Number(el.value) : 0; }
  function normalizePhone(value) {
    var d = String(value || "").replace(/\D/g, "");
    if (d.indexOf("880") === 0) d = d.slice(3);
    if (d.length === 10 && d.charAt(0) !== "0") d = "0" + d;
    return d;
  }
  function validPhone(value) { return /^01[3-9]\d{8}$/.test(normalizePhone(value)); }
  function isoDate(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, "0");
    var d = String(date.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }
  function parseDate(value) {
    if (!value) return null;
    var parts = value.split("-");
    if (parts.length !== 3) return null;
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12);
  }
  function dateLabel(value) {
    var d = parseDate(value);
    if (!d) return "—";
    try { return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }); }
    catch (err) { return value; }
  }
  function tomorrow() {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + 1);
    return d;
  }
  function defaultDeadline() {
    var d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + 45);
    return isoDate(d);
  }

  /* --------------------------------------------------------------- populate */
  function populateSelects() {
    var cat = document.getElementById("f-category");
    if (cat) {
      cat.innerHTML = '<option value="">Choose a category</option>' + CATEGORIES.map(function (category) {
        return '<option value="' + esc(category.id) + '">' + esc(category.name) + '</option>';
      }).join("");
    }
    var district = document.getElementById("f-district");
    if (district) {
      district.innerHTML = '<option value="">Choose a district</option>' + DISTRICTS.map(function (name) {
        return '<option value="' + esc(name) + '">' + esc(name) + '</option>';
      }).join("");
    }
    var deadline = document.getElementById("f-deadline");
    if (deadline) {
      deadline.min = isoDate(tomorrow());
      var max = new Date();
      max.setDate(max.getDate() + 730);
      deadline.max = isoDate(max);
      if (!deadline.value) deadline.value = defaultDeadline();
    }
  }

  /* ---------------------------------------------------------------- budget */
  function budgetRowHTML(item, amount) {
    return '' +
      '<div class="budget-row">' +
        '<input class="field" type="text" data-budget-item maxlength="90" placeholder="Chemotherapy — 4 cycles" value="' + esc(item || "") + '" aria-label="Budget item">' +
        '<input class="field" type="number" data-budget-amount min="0" step="100" inputmode="numeric" placeholder="Amount" value="' + (amount ? esc(amount) : "") + '" aria-label="Budget amount in taka">' +
        '<button type="button" class="icon-square" data-budget-remove aria-label="Remove budget line"><i data-lucide="trash-2"></i></button>' +
      '</div>';
  }

  function renderBudgetRows(rows) {
    var box = document.getElementById("budget-rows");
    if (!box) return;
    var data = Array.isArray(rows) && rows.length ? rows : [{ item: "", amount: "" }, { item: "", amount: "" }];
    box.innerHTML = data.map(function (row) { return budgetRowHTML(row.item, row.amount); }).join("");
    Store.icons();
    updateBudget();
  }

  function budgetData() {
    var rows = [];
    document.querySelectorAll("#budget-rows .budget-row").forEach(function (row) {
      var item = row.querySelector("[data-budget-item]");
      var amount = row.querySelector("[data-budget-amount]");
      rows.push({
        item: item ? item.value.trim() : "",
        amount: amount ? Math.round(Number(amount.value) || 0) : 0
      });
    });
    return rows;
  }

  function updateBudget() {
    var rows = budgetData();
    var total = rows.reduce(function (sum, row) { return sum + (row.amount || 0); }, 0);
    var goal = Math.round(Number(val("f-goal")) || 0);
    var totalEl = document.getElementById("budget-total");
    var hint = document.getElementById("budget-hint");
    if (totalEl) totalEl.textContent = Store.money(total);
    if (hint) {
      if (!total) {
        hint.textContent = "Add at least one line. The total should be close to your goal.";
        hint.style.color = "";
      } else if (goal && total > goal * 1.15) {
        hint.textContent = "Your budget is " + Store.money(total - goal) + " above the goal. Either lower the budget or raise the goal — supporters notice the gap.";
        hint.style.color = "rgb(var(--danger))";
      } else if (goal && total < goal * 0.85) {
        hint.textContent = "Your budget is " + Store.money(goal - total) + " below the goal. Explain the difference, or lower the goal so it matches the plan.";
        hint.style.color = "rgb(var(--danger))";
      } else if (goal) {
        hint.textContent = "Budget and goal are within 15% of each other. That is a healthy plan.";
        hint.style.color = "rgb(var(--accent-deep))";
      } else {
        hint.textContent = "Add the budget lines, then set your goal above.";
        hint.style.color = "";
      }
    }
    var count = document.getElementById("story-count");
    if (count) {
      var story = document.getElementById("f-story");
      count.textContent = (story ? story.value.length : 0) + " / 1000";
    }
  }

  function updateGoalPreview() {
    var el = document.getElementById("goal-preview");
    var goal = Math.round(Number(val("f-goal")) || 0);
    if (!el) return;
    if (!goal) {
      el.textContent = "Minimum ৳5,000. Set a goal you can explain line by line.";
    } else if (goal < 5000) {
      el.textContent = "The minimum goal is ৳5,000.";
    } else {
      el.textContent = "You are asking for " + Store.money(goal) + ". Keep this within reach.";
    }
    updateBudget();
  }

  /* ------------------------------------------------------------------ draft */
  function collect() {
    var docs = {};
    document.querySelectorAll("[data-doc]").forEach(function (box) {
      docs[box.getAttribute("data-doc")] = box.checked;
    });
    return {
      step: state.step,
      name: val("f-name"),
      phone: val("f-phone"),
      email: val("f-email"),
      relation: val("f-relation"),
      title: val("f-title"),
      category: val("f-category"),
      goal: Math.round(Number(val("f-goal")) || 0),
      deadline: val("f-deadline"),
      district: val("f-district"),
      area: val("f-area"),
      story: val("f-story"),
      budget: budgetData(),
      docs: docs,
      agree: !!(document.getElementById("doc-agree") && document.getElementById("doc-agree").checked),
      savedAt: new Date().toISOString()
    };
  }

  function writeDraft() {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(collect())); } catch (err) {}
  }

  function saveDraft() {
    if (restoring) return;
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () {
      writeDraft();
      var status = document.getElementById("draft-status");
      if (status) {
        status.innerHTML = '<i data-lucide="cloud"></i> Saved just now';
        Store.icons();
      }
    }, 400);
  }

  function readDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return data && typeof data === "object" ? data : null;
    } catch (err) { return null; }
  }

  function restore(data) {
    if (!data) {
      renderBudgetRows([]);
      updateGoalPreview();
      restoring = false;
      return;
    }
    function fill(id, value) {
      var el = document.getElementById(id);
      if (el && value !== undefined && value !== null) el.value = value;
    }
    fill("f-name", data.name);
    fill("f-phone", data.phone);
    fill("f-email", data.email);
    fill("f-relation", data.relation);
    fill("f-title", data.title);
    fill("f-category", data.category);
    fill("f-goal", data.goal || "");
    fill("f-deadline", data.deadline);
    fill("f-district", data.district);
    fill("f-area", data.area);
    fill("f-story", data.story);
    if (data.docs && typeof data.docs === "object") {
      document.querySelectorAll("[data-doc]").forEach(function (box) {
        box.checked = !!data.docs[box.getAttribute("data-doc")];
      });
    }
    var agree = document.getElementById("doc-agree");
    if (agree) agree.checked = !!data.agree;
    renderBudgetRows(data.budget);

    var status = document.getElementById("draft-status");
    if (status && (data.name || data.title || data.story)) {
      status.innerHTML = '<i data-lucide="cloud"></i> Draft restored from this browser';
      Store.icons();
      setTimeout(function () {
        if (status) {
          status.innerHTML = '<i data-lucide="cloud"></i> Draft saves automatically';
          Store.icons();
        }
      }, 6500);
    }
    restoring = false;
    var step = Math.min(5, Math.max(1, Number(data.step) || 1));
    state.step = step;
    updateGoalPreview();
    updateBudget();
  }

  /* ------------------------------------------------------------------ steps */
  function showStep(step, focus) {
    step = Math.min(5, Math.max(1, step));
    state.step = step;
    document.querySelectorAll(".wizard-step").forEach(function (el) {
      var active = Number(el.getAttribute("data-step")) === step;
      el.classList.toggle("is-active", active);
      el.hidden = !active;
    });
    var count = document.getElementById("step-count");
    if (count) count.textContent = "Step " + step + " of 5";
    document.querySelectorAll("#step-track .seg").forEach(function (seg, i) {
      seg.classList.toggle("done", i < step - 1);
      seg.classList.toggle("active", i === step - 1);
    });
    var error = document.getElementById("wizard-error");
    if (error) { error.classList.remove("is-visible"); error.textContent = ""; }
    if (step === 5) renderReview();
    saveDraft();
    var card = document.getElementById("start-form-card");
    if (focus !== false && card) {
      try { card.scrollIntoView({ behavior: Store.reduceMotion() ? "auto" : "smooth", block: "start" }); } catch (err) { window.scrollTo(0, card.offsetTop); }
      setTimeout(function () {
        var active = document.querySelector('.wizard-step.is-active');
        var first = active ? active.querySelector('input:not([type="hidden"]), select, textarea') : null;
        if (first) first.focus({ preventScroll: true });
      }, 260);
    }
  }

  function showError(message, focusEl) {
    var error = document.getElementById("wizard-error");
    if (error) {
      error.textContent = message;
      error.classList.add("is-visible");
      error.scrollIntoView({ behavior: Store.reduceMotion() ? "auto" : "smooth", block: "center" });
    }
    if (focusEl) setTimeout(function () { focusEl.focus({ preventScroll: true }); }, 160);
  }

  function checkStep(step) {
    if (step === 1) {
      if (val("f-name").length < 2) return { msg: "Please add your full name so we know who to call.", el: document.getElementById("f-name") };
      if (!validPhone(val("f-phone"))) return { msg: "Please add a valid Bangladeshi mobile number, for example 01712345678.", el: document.getElementById("f-phone") };
      if (val("f-email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("f-email"))) return { msg: "That email address does not look right. Leave it blank if you do not have one.", el: document.getElementById("f-email") };
      if (!val("f-relation")) return { msg: "Please tell us how you are connected to the beneficiary.", el: document.getElementById("f-relation") };
      return null;
    }
    if (step === 2) {
      if (val("f-title").length < 8) return { msg: "A campaign title should be at least 8 characters. Name the person and the need.", el: document.getElementById("f-title") };
      if (!val("f-category")) return { msg: "Please choose the category that fits best.", el: document.getElementById("f-category") };
      var goal = Math.round(Number(val("f-goal")) || 0);
      if (!goal || goal < 5000) return { msg: "The goal must be at least ৳5,000. You can raise it later if needed.", el: document.getElementById("f-goal") };
      if (goal > 100000000) return { msg: "That goal is above ৳10 crore. Please contact us on WhatsApp before submitting.", el: document.getElementById("f-goal") };
      var date = parseDate(val("f-deadline"));
      if (!date) return { msg: "Please choose a deadline for the campaign.", el: document.getElementById("f-deadline") };
      var min = tomorrow();
      min.setHours(0, 0, 0, 0);
      if (date.getTime() < min.getTime()) return { msg: "The deadline must be tomorrow or later.", el: document.getElementById("f-deadline") };
      if (!val("f-district")) return { msg: "Please choose the district where the need is.", el: document.getElementById("f-district") };
      return null;
    }
    if (step === 3) {
      var story = val("f-story");
      if (story.length < 120) return { msg: "Please write at least 120 characters. Tell us who is affected and what the money will change.", el: document.getElementById("f-story") };
      if (story.length > 1000) return { msg: "Please keep the story under 1,000 characters so it fits in the WhatsApp request.", el: document.getElementById("f-story") };
      var rows = budgetData();
      var complete = rows.filter(function (row) { return row.item && row.amount > 0; });
      var partial = rows.filter(function (row) { return (row.item && !row.amount) || (!row.item && row.amount); });
      if (partial.length) return { msg: "One budget line is incomplete. Add both the item and the amount, or remove the line.", el: document.querySelector("[data-budget-item]") };
      if (!complete.length) return { msg: "Add at least one budget line so supporters know where the money goes.", el: document.querySelector("[data-budget-item]") };
      return null;
    }
    if (step === 4) {
      if (!(document.getElementById("doc-nid") && document.getElementById("doc-nid").checked)) return { msg: "Please confirm you can send a copy of the organiser's NID.", el: document.getElementById("doc-nid") };
      var docs = document.querySelectorAll("[data-doc]:checked");
      var supporting = Array.prototype.filter.call(docs, function (box) { return box.getAttribute("data-doc") !== "nid"; });
      if (!supporting.length) return { msg: "Choose at least one supporting document — medical papers, a school letter, an emergency report, photos or bills.", el: document.querySelector("[data-doc='medical']") };
      if (!(document.getElementById("doc-agree") && document.getElementById("doc-agree").checked)) return { msg: "Please confirm that the information is true and that you have permission to raise funds.", el: document.getElementById("doc-agree") };
      return null;
    }
    return null;
  }

  function validateStep(step) {
    var error = checkStep(step);
    if (error) { showError(error.msg, error.el); return false; }
    return true;
  }

  /* ----------------------------------------------------------------- review */
  function docsList(data) {
    return Object.keys(data.docs || {}).filter(function (key) { return data.docs[key]; }).map(function (key) {
      return DOC_LABELS[key] || key;
    });
  }

  function categoryLabel(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
    return id || "—";
  }

  function reviewBlock(title, step, rows) {
    return '' +
      '<div class="review-block">' +
        '<div class="review-head"><span>' + esc(title) + '</span><button type="button" data-edit="' + step + '">Edit</button></div>' +
        '<div class="review-body">' + rows.map(function (row) {
          return '<div><b>' + esc(row[0]) + '</b><span>' + esc(row[1]) + '</span></div>';
        }).join("") + '</div>' +
      '</div>';
  }

  function renderReview() {
    var data = collect();
    var box = document.getElementById("review-blocks");
    if (!box) return;
    var budgetTotal = data.budget.reduce(function (sum, row) { return sum + (row.amount || 0); }, 0);
    var docs = docsList(data);
    var location = data.district + (data.area ? ", " + data.area : "");
    box.innerHTML = '' +
      reviewBlock("About you", 1, [
        ["Name", data.name || "—"],
        ["Phone", data.phone || "—"],
        ["Email", data.email || "Not provided"],
        ["Relationship", data.relation || "—"]
      ]) +
      reviewBlock("Campaign", 2, [
        ["Title", data.title || "—"],
        ["Category", categoryLabel(data.category)],
        ["Goal", data.goal ? Store.money(data.goal) : "—"],
        ["Deadline", dateLabel(data.deadline)],
        ["Location", location || "—"]
      ]) +
      '<div class="review-block">' +
        '<div class="review-head"><span>The story</span><button type="button" data-edit="3">Edit</button></div>' +
        '<div class="review-body"><p class="whitespace-pre-wrap leading-relaxed">' + esc(data.story || "—") + '</p></div>' +
      '</div>' +
      '<div class="review-block">' +
        '<div class="review-head"><span>Budget</span><button type="button" data-edit="3">Edit</button></div>' +
        '<div class="review-body">' +
          data.budget.filter(function (row) { return row.item; }).map(function (row, i) {
            return '<div><b>' + (i + 1) + '. ' + esc(row.item) + '</b><span class="ml-auto tabular">' + Store.money(row.amount) + '</span></div>';
          }).join("") +
          '<div class="mt-1 border-t border-line pt-2"><b>Total</b><span class="ml-auto font-semibold text-ink tabular">' + Store.money(budgetTotal) + '</span></div>' +
        '</div>' +
      '</div>' +
      reviewBlock("Documents to send", 4, [
        ["Selected", docs.length ? docs.join(", ") : "None"],
        ["Permission", data.agree ? "Confirmed" : "Not confirmed"]
      ]);

    Store.icons();
    box.querySelectorAll("[data-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () { showStep(Number(btn.getAttribute("data-edit"))); });
    });
  }

  /* ---------------------------------------------------------------- message */
  function message(data, ref, story) {
    var lines = [];
    lines.push("🌱 NEW CAMPAIGN REQUEST — Ref: " + ref);
    lines.push("");
    lines.push("👤 Organiser: " + data.name);
    lines.push("📞 Phone: " + normalizePhone(data.phone));
    if (data.email) lines.push("📧 Email: " + data.email);
    lines.push("🤝 Relationship: " + data.relation);
    lines.push("");
    lines.push("🎯 Campaign: " + data.title);
    lines.push("📂 Category: " + categoryLabel(data.category));
    lines.push("💰 Goal: " + Store.money(data.goal));
    lines.push("📅 Deadline: " + dateLabel(data.deadline));
    lines.push("📍 Location: " + data.district + (data.area ? ", " + data.area : ""));
    lines.push("");
    lines.push("📝 Story:");
    lines.push(story);
    lines.push("");
    lines.push("🧾 Budget:");
    var budgetTotal = 0;
    data.budget.filter(function (row) { return row.item && row.amount; }).slice(0, 8).forEach(function (row, i) {
      budgetTotal += row.amount;
      lines.push((i + 1) + ". " + row.item + " — " + Store.money(row.amount));
    });
    lines.push("Budget total: " + Store.money(budgetTotal));
    lines.push("");
    lines.push("📎 Documents I will send: " + (docsList(data).join(", ") || "To be discussed"));
    lines.push("✅ Truth and permission confirmed: " + (data.agree ? "yes" : "no"));
    lines.push("Time: " + Store.dateLabel());
    return lines.join("\n");
  }

  /* ---------------------------------------------------------------- success */
  function showSuccess(data, ref, url, opened) {
    if (layout) layout.hidden = true;
    if (!successBox) return;
    successBox.hidden = false;
    successBox.innerHTML = '' +
      '<div class="card success-panel mt-2" role="status" aria-live="polite">' +
        '<span class="success-check"><i data-lucide="check"></i></span>' +
        '<h2>Your request is ready for WhatsApp.</h2>' +
        '<p>' + (opened ? "We opened WhatsApp in a new tab. Press send there, and a team member will call you within 48 hours." : "WhatsApp did not open automatically. Tap the button below and press send.") + '</p>' +
        '<div class="ref-box"><i data-lucide="ticket"></i> ' + esc(ref) + ' <button type="button" class="copy-btn" data-copy="' + esc(ref) + '" aria-label="Copy reference ID"><i data-lucide="copy"></i> Copy</button></div>' +
        '<div class="mt-5 flex flex-wrap justify-center gap-2">' +
          '<a href="' + url + '" target="_blank" rel="noopener" class="btn btn-whatsapp btn-lg" id="request-wa"><i data-lucide="message-circle"></i> Open WhatsApp again</a>' +
          '<a href="/#explore" class="btn btn-ghost btn-lg">Back to explore</a>' +
        '</div>' +
        '<div class="success-steps">' +
          '<div><span>1</span> Send the message and any documents to Shokti on WhatsApp.</div>' +
          '<div><span>2</span> We call ' + esc(normalizePhone(data.phone)) + ' to confirm the details.</div>' +
          '<div><span>3</span> We check the NID, reports and budget, then help you tighten the page.</div>' +
          '<div><span>4</span> Your campaign goes live with a share kit. Nothing is published before verification.</div>' +
        '</div>' +
        '<p class="mt-5 text-[10px] text-muted">Draft cleared. Reference <strong class="text-ink">' + esc(ref) + '</strong> is saved in this browser only.</p>' +
      '</div>';

    Store.icons();
    Store.hydrateImages(successBox);
    Store.confetti();
    Store.toast("Campaign request ready — send it on WhatsApp");
    var link = document.getElementById("request-wa");
    if (link) link.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: Store.reduceMotion() ? "auto" : "smooth" });
  }

  /* ----------------------------------------------------------------- events */
  form.addEventListener("input", function (event) {
    var target = event.target;
    if (target.id === "f-story") {
      var count = document.getElementById("story-count");
      if (count) count.textContent = target.value.length + " / 1000";
    }
    if (target.id === "f-goal") updateGoalPreview();
    if (target.hasAttribute("data-budget-amount") || target.hasAttribute("data-budget-item")) updateBudget();
    saveDraft();
  });

  form.addEventListener("change", function (event) {
    if (event.target.hasAttribute("data-doc") || event.target.id === "doc-agree") saveDraft();
    if (event.target.id === "f-category" || event.target.id === "f-district") saveDraft();
  });

  form.addEventListener("click", function (event) {
    var next = event.target.closest("[data-next]");
    if (next) {
      if (validateStep(state.step)) showStep(state.step + 1);
      return;
    }
    var back = event.target.closest("[data-back]");
    if (back) {
      showStep(state.step - 1);
      return;
    }
    var remove = event.target.closest("[data-budget-remove]");
    if (remove) {
      var row = remove.closest(".budget-row");
      var rows = document.querySelectorAll("#budget-rows .budget-row");
      if (rows.length <= 1) {
        row.querySelectorAll("input").forEach(function (i) { i.value = ""; });
      } else {
        row.remove();
      }
      updateBudget();
      saveDraft();
      Store.icons();
    }
  });

  form.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && event.target.tagName !== "TEXTAREA" && event.target.tagName !== "BUTTON") {
      event.preventDefault();
      if (state.step < 5 && validateStep(state.step)) showStep(state.step + 1);
    }
  });

  var clearDraftBtn = document.getElementById("clear-draft");
  if (clearDraftBtn) clearDraftBtn.addEventListener("click", function () {
    if (!window.confirm("Clear this saved draft and start again?")) return;
    restoring = true;
    clearTimeout(draftTimer);
    try { localStorage.removeItem(DRAFT_KEY); } catch (err) {}
    form.reset();
    populateSelects();
    document.querySelectorAll("[data-doc]").forEach(function (box) { box.checked = false; });
    var agree = document.getElementById("doc-agree");
    if (agree) agree.checked = false;
    renderBudgetRows([]);
    state.step = 1;
    showStep(1, false);
    updateGoalPreview();
    updateBudget();
    var status = document.getElementById("draft-status");
    if (status) status.innerHTML = '<i data-lucide="cloud"></i> Draft saves automatically';
    Store.icons();
    restoring = false;
    Store.toast("Draft cleared");
  });

  var addBudget = document.getElementById("add-budget");
  if (addBudget) addBudget.addEventListener("click", function () {
    var box = document.getElementById("budget-rows");
    if (!box) return;
    if (box.querySelectorAll(".budget-row").length >= 8) {
      Store.toast("You can add up to 8 budget lines");
      return;
    }
    box.insertAdjacentHTML("beforeend", budgetRowHTML("", ""));
    Store.icons();
    var inputs = box.querySelectorAll("[data-budget-item]");
    if (inputs.length) inputs[inputs.length - 1].focus();
    saveDraft();
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    for (var step = 1; step <= 4; step++) {
      var error = checkStep(step);
      if (error) {
        if (state.step !== step) showStep(step, false);
        showError(error.msg, error.el);
        return;
      }
    }
    var data = collect();
    data.phone = normalizePhone(data.phone);
    var ref = Store.refId();
    var text = message(data, ref, data.story);
    if (text.length > 1770) {
      var keep = Math.max(180, data.story.length - (text.length - 1660));
      text = message(data, ref, data.story.slice(0, keep) + "…");
    }
    var url = Store.wa(text);

    Store.addHistory({
      ref: ref,
      type: "campaign",
      at: new Date().toISOString(),
      title: data.title,
      goal: data.goal,
      category: data.category,
      district: data.district
    });

    sent = true;
    try { localStorage.removeItem(DRAFT_KEY); } catch (err) {}

    var win = null;
    try { win = window.open(url, "_blank"); } catch (err) {}
    if (win) win.opener = null;

    showSuccess(data, ref, url, !!win);
  });

  /* ------------------------------------------------------------------- boot */
  populateSelects();
  var initialDraft = readDraft();
  restore(initialDraft);
  if (!initialDraft) restoring = true;
  showStep(state.step, false);
  restoring = false;
  updateGoalPreview();
  updateBudget();
  Store.icons();
  Store.hydrateImages(document);
  Store.watchReveal();

  window.addEventListener("pagehide", function () {
    if (sent || restoring) return;
    var current = collect();
    if (current.name || current.title || current.story) writeDraft();
  });

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
