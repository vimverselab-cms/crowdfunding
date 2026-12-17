/* ==========================================================================
   SHOKTI — SHARED STORE + UI
   One module for: contribution bag, saved supporter, local history, theme,
   mobile menu, bag drawer, toasts, WhatsApp bubble, copy buttons and motion.
   Every page loads this after config.js and campaigns.js.
   ========================================================================== */
(function () {
  "use strict";

  var C = window.CONFIG || {};
  var K = C.storageKeys || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hoverFine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var listeners = [];
  var locks = 0;
  var activeOverlay = null;
  var lastFocus = null;
  var themeMedia = window.matchMedia("(prefers-color-scheme: dark)");

  /* ---------------------------------------------------------------- basics */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) {}
  }
  function drop(key) {
    try { localStorage.removeItem(key); } catch (err) {}
  }
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function num(value) {
    var n = Number(value);
    return isFinite(n) ? n : 0;
  }
  function formatNumber(n) {
    try {
      return new Intl.NumberFormat(C.locale || "en-IN", { maximumFractionDigits: 0 }).format(Math.round(num(n)));
    } catch (err) { return String(Math.round(num(n))); }
  }
  function money(n) {
    if (n === null || n === undefined || isNaN(n)) return "";
    return (C.currency || "৳") + formatNumber(n);
  }
  function nowISO() { return new Date().toISOString(); }

  /* -------------------------------------------------------- campaign helpers */
  function all() { return Array.isArray(window.CAMPAIGNS) ? window.CAMPAIGNS : []; }
  function campaign(id) {
    for (var i = 0; i < all().length; i++) if (all()[i].id === id) return all()[i];
    return null;
  }
  function pct(c) {
    if (!c || !c.goal) return 0;
    return Math.max(0, Math.min(100, Math.round((num(c.raised) / num(c.goal)) * 100)));
  }
  function isEnded(c) {
    return !!(c && c.endsAt && new Date(c.endsAt).getTime() < Date.now());
  }
  function isFunded(c) {
    return !!(c && num(c.raised) >= num(c.goal));
  }
  function daysLeft(c) {
    if (!c || !c.endsAt) return 0;
    var diff = new Date(c.endsAt).getTime() - Date.now();
    return diff <= 0 ? 0 : Math.ceil(diff / 86400000);
  }
  function status(c) {
    if (isEnded(c)) return "ended";
    if (isFunded(c)) return "funded";
    return "active";
  }
  function firstCategoryName(id) {
    var list = window.CATEGORIES || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].name;
    return "Campaign";
  }
  function refId() {
    var d = new Date();
    var y = String(d.getFullYear()).slice(-2);
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var tail = "";
    for (var i = 0; i < 4; i++) tail += chars.charAt(Math.floor(Math.random() * chars.length));
    return (C.refPrefix || "CF") + "-" + y + m + day + "-" + tail;
  }
  function dateLabel() {
    try {
      return new Date().toLocaleString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: true
      });
    } catch (err) { return new Date().toString(); }
  }
  function queryParam(name) {
    try { return new URLSearchParams(window.location.search).get(name); } catch (err) { return null; }
  }
  function wa(text) {
    return "https://wa.me/" + (C.whatsappNumber || "") + "?text=" + encodeURIComponent(text);
  }

  /* ---------------------------------------------------------------- storage */
  var cart = {};

  function loadCart() {
    var stored = read(K.cart, {});
    var next = {};
    if (stored && typeof stored === "object" && !Array.isArray(stored)) {
      Object.keys(stored).forEach(function (id) {
        var amount = Math.round(num(stored[id]));
        var active = campaign(id);
        if (active && !isEnded(active) && amount >= (C.minContribution || 100)) next[id] = amount;
      });
    }
    cart = next;
  }
  function persistCart() { write(K.cart, cart); }

  function entries() {
    var list = [];
    Object.keys(cart).forEach(function (id) {
      var c = campaign(id);
      if (c) list.push({ campaign: c, amount: cart[id] });
    });
    return list;
  }
  function count() { return Object.keys(cart).length; }
  function subtotal() {
    return Object.keys(cart).reduce(function (sum, id) { return sum + (campaign(id) ? cart[id] : 0); }, 0);
  }
  function notify() {
    listeners.forEach(function (fn) { try { fn(); } catch (err) {} });
    renderBag();
  }
  function add(id, amount, silent) {
    var c = campaign(id);
    if (!c || isEnded(c)) {
      toast("This campaign has ended. Please support an active one.");
      return false;
    }
    var value = Math.round(num(amount));
    if (value < (C.minContribution || 100)) {
      toast("The minimum contribution is " + money(C.minContribution || 100));
      return false;
    }
    cart[id] = (cart[id] || 0) + value;
    persistCart();
    notify();
    bumpBadge();
    if (!silent) toast(money(value) + " added to your bag");
    return true;
  }
  function setAmount(id, amount) {
    var c = campaign(id);
    if (!c) return;
    var value = Math.round(num(amount));
    if (value < (C.minContribution || 100)) { remove(id); return; }
    cart[id] = value;
    persistCart();
    notify();
  }
  function remove(id) {
    delete cart[id];
    persistCart();
    notify();
  }
  function clear() {
    cart = {};
    persistCart();
    notify();
  }

  /* --------------------------------------------------------------- supporter */
  function supporterData() {
    var data = read(K.supporter, null);
    if (!data || typeof data !== "object") return { profile: null, contacts: [] };
    var contacts = Array.isArray(data.contacts) ? data.contacts.filter(function (p) {
      return p && typeof p.phone === "string" && p.phone.trim();
    }).slice(0, 6) : [];
    return { profile: data.profile && typeof data.profile === "object" ? data.profile : null, contacts: contacts };
  }
  function saveSupporter(profile, save) {
    if (!profile) return;
    var data = supporterData();
    if (save) {
      data.profile = {
        name: profile.name || "", phone: profile.phone || "",
        email: profile.email || "", message: profile.message || "",
        anonymous: !!profile.anonymous
      };
      if (profile.phone) {
        var key = String(profile.phone).replace(/\s+/g, "");
        data.contacts = data.contacts.filter(function (p) {
          return String(p.phone).replace(/\s+/g, "") !== key;
        });
        data.contacts.unshift({
          name: data.profile.name, phone: data.profile.phone,
          email: data.profile.email, at: nowISO()
        });
        data.contacts = data.contacts.slice(0, 6);
      }
      write(K.supporter, data);
    }
  }
  function clearSupporter() { drop(K.supporter); }
  function removeContact(phone) {
    var data = supporterData();
    var key = String(phone || "").replace(/\s+/g, "");
    data.contacts = data.contacts.filter(function (p) {
      return String(p.phone).replace(/\s+/g, "") !== key;
    });
    write(K.supporter, data);
  }

  /* ---------------------------------------------------------------- history */
  function history() {
    var list = read(K.history, []);
    return Array.isArray(list) ? list : [];
  }
  function addHistory(entry) {
    var list = history();
    list.unshift(entry);
    write(K.history, list.slice(0, 20));
  }

  /* ------------------------------------------------------------------- tip */
  function tipPreference() {
    var raw = read(K.tip, 0);
    var value = Number(raw);
    return isFinite(value) && value >= 0 && value <= 100 ? value : 0;
  }
  function setTip(value) {
    write(K.tip, Math.max(0, Math.min(100, Math.round(Number(value) || 0))));
  }

  /* --------------------------------------------------------------- recently */
  function pushRecent(id) {
    if (!campaign(id)) return;
    var list = read(K.recent, []);
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (x) { return x !== id; });
    list.unshift(id);
    write(K.recent, list.slice(0, 6));
  }
  function recent() {
    var list = read(K.recent, []);
    if (!Array.isArray(list)) return [];
    return list.map(campaign).filter(Boolean);
  }
  function clearRecent() { drop(K.recent); }

  /* ---------------------------------------------------------------- toast */
  var toastTimer;
  function toast(message) {
    var el = document.getElementById("toast");
    var text = document.getElementById("toast-text");
    if (!el || !text) return;
    text.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  /* ---------------------------------------------------------------- icons */
  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      try { window.lucide.createIcons(); } catch (err) {}
    }
  }

  /* ------------------------------------------------------------- image fade */
  function hydrateImages(root) {
    var scope = root || document;
    var imgs = scope.querySelectorAll("img:not([data-no-fade])");
    imgs.forEach(function (img) {
      if (img.dataset.fadeBound === "1") return;
      img.dataset.fadeBound = "1";
      if (!img.classList.contains("img-fade") && !img.classList.contains("img-in")) img.classList.add("img-fade");
      if (img.complete && img.naturalWidth > 0) img.classList.add("img-in");
      img.addEventListener("load", function () { img.classList.add("img-in"); });
      img.addEventListener("error", function () {
        img.classList.add("img-in");
        if (img.getAttribute("src") !== "/assets/img/fallback.svg" && !img.dataset.fallbackDone) {
          img.dataset.fallbackDone = "1";
          img.src = "/assets/img/fallback.svg";
        }
      });
    });
  }

  /* ---------------------------------------------------------------- reveal */
  var revealObserver = null;
  function watchReveal() {
    var items = document.querySelectorAll("[data-reveal]:not(.is-in)");
    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (rows) {
        rows.forEach(function (row) {
          if (row.isIntersecting) {
            row.target.classList.add("is-in");
            revealObserver.unobserve(row.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    items.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ------------------------------------------------------------- scroll lock */
  function lockScroll() {
    locks += 1;
    if (locks === 1) document.body.style.overflow = "hidden";
  }
  function unlockScroll() {
    if (locks > 0) locks -= 1;
    if (locks === 0) document.body.style.overflow = "";
  }

  /* ------------------------------------------------------------- focus trap */
  function focusables(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
  }
  function openOverlay(el) {
    lastFocus = document.activeElement;
    activeOverlay = el;
    lockScroll();
    if (el.id === "bag-drawer") {
      el.classList.add("is-open");
      el.setAttribute("aria-hidden", "false");
      var scrim = document.getElementById("scrim");
      if (scrim) { scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add("is-open"); }); }
    }
    requestAnimationFrame(function () {
      var first = focusables(el)[0];
      if (first) first.focus({ preventScroll: true });
    });
  }
  function closeOverlay(el, returnFocus) {
    if (!el) return;
    if (el.id === "bag-drawer") {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
      var scrim = document.getElementById("scrim");
      if (scrim) {
        scrim.classList.remove("is-open");
        setTimeout(function () { if (!scrim.classList.contains("is-open")) scrim.hidden = true; }, 320);
      }
    }
    if (el.id === "mobile-menu") {
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
      var opener = document.querySelector("[data-menu-open]");
      if (opener) opener.setAttribute("aria-expanded", "false");
    }
    if (activeOverlay === el) activeOverlay = null;
    unlockScroll();
    if (returnFocus && lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }
  function topOverlay() {
    var menu = document.getElementById("mobile-menu");
    var drawer = document.getElementById("bag-drawer");
    if (drawer && drawer.classList.contains("is-open")) return drawer;
    if (menu && menu.classList.contains("is-open")) return menu;
    return null;
  }

  /* ---------------------------------------------------------------- theme */
  function metaTheme(dark) {
    var meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", dark ? "#070B16" : "#FFFFFF");
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }
  function applyTheme(dark, save, animate) {
    var root = document.documentElement;
    if (animate && !reduceMotion.matches) {
      root.classList.add("theme-anim");
      setTimeout(function () { root.classList.remove("theme-anim"); }, 280);
    }
    root.classList.toggle("dark", dark);
    metaTheme(dark);
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    });
    if (save) {
      try { localStorage.setItem(K.theme || "cf.theme.v1", dark ? "dark" : "light"); } catch (err) {}
    }
  }
  function currentTheme() { return document.documentElement.classList.contains("dark"); }
  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(K.theme || "cf.theme.v1"); } catch (err) {}
    var dark = saved ? saved === "dark" : themeMedia.matches;
    applyTheme(dark, false, false);
    if (themeMedia.addEventListener) {
      themeMedia.addEventListener("change", function (e) {
        try {
          var stored = localStorage.getItem(K.theme || "cf.theme.v1");
          if (!stored) applyTheme(e.matches, false, true);
        } catch (err) {}
      });
    }
  }

  /* ---------------------------------------------------------------- drawer */
  function drawerHTML() {
    var brand = esc(C.brandName || "Shokti");
    return '' +
      '<div id="scrim" class="scrim" hidden></div>' +
      '<aside id="bag-drawer" class="bag-drawer" role="dialog" aria-modal="true" aria-labelledby="bag-title" aria-hidden="true">' +
        '<div class="bag-drawer-head">' +
          '<div>' +
            '<p class="eyebrow">Your contribution bag</p>' +
            '<h2 id="bag-title">Give together</h2>' +
            '<p>Support several campaigns in one WhatsApp message.</p>' +
          '</div>' +
          '<div class="flex items-center gap-1">' +
            '<button type="button" class="bag-clear" data-bag-clear hidden>Clear</button>' +
            '<button type="button" class="icon-btn" data-bag-close aria-label="Close contribution bag"><i data-lucide="x"></i></button>' +
          '</div>' +
        '</div>' +
        '<div class="bag-items" id="bag-items"></div>' +
        '<div class="bag-foot" id="bag-foot">' +
          '<div class="bag-total"><span>Total to contribute</span><strong id="bag-total">' + esc(money(0)) + '</strong></div>' +
          '<p class="bag-note">Nothing is charged here. You pay the organiser directly and send the transaction ID on WhatsApp.</p>' +
          '<a href="/contribute" class="btn btn-primary btn-block">Continue to contribute <i data-lucide="arrow-right"></i></a>' +
        '</div>' +
      '</aside>' +
      '<div id="toast" role="status" aria-live="polite"><span class="toast-dot"></span><span id="toast-text"></span></div>';
  }

  function bagRowHTML(entry) {
    var c = entry.campaign;
    return '' +
      '<div class="bag-row">' +
        '<img src="' + esc(c.cover) + '" alt="' + esc(c.title) + '" width="62" height="62" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
        '<div class="bag-row-main">' +
          '<h3>' + esc(c.title) + '</h3>' +
          '<p class="bag-meta">' + esc(firstCategoryName(c.category)) + ' · ' + esc(c.location) + '</p>' +
          '<div class="bag-row-foot">' +
            '<label class="amount-inline"><span>' + esc(C.currency || "৳") + '</span>' +
              '<input type="number" inputmode="numeric" min="' + (C.minContribution || 100) + '" step="50" value="' + entry.amount + '" data-bag-amount="' + esc(c.id) + '" aria-label="Contribution amount for ' + esc(c.title) + '">' +
            '</label>' +
            '<button type="button" class="bag-remove" data-bag-remove="' + esc(c.id) + '" aria-label="Remove ' + esc(c.title) + '"><i data-lucide="trash-2"></i></button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function bagEmptyHTML() {
    return '' +
      '<div class="bag-empty">' +
        '<span class="bag-empty-icon"><i data-lucide="hand-heart" class="h-7 w-7"></i></span>' +
        '<h3>Your bag is waiting</h3>' +
        '<p>Choose an amount on any campaign and it will stay here until you are ready to send.</p>' +
        '<a href="/#explore" class="btn btn-primary btn-sm mt-5">Explore campaigns</a>' +
      '</div>';
  }

  function renderBag() {
    var items = document.getElementById("bag-items");
    var foot = document.getElementById("bag-foot");
    var totalEl = document.getElementById("bag-total");
    var list = entries();
    document.querySelectorAll("[data-bag-badge]").forEach(function (badge) {
      badge.textContent = String(count());
      badge.hidden = count() === 0;
    });
    if (!items) return;
    items.innerHTML = list.length ? list.map(bagRowHTML).join("") : bagEmptyHTML();
    if (foot) foot.hidden = list.length === 0;
    if (totalEl) totalEl.textContent = money(subtotal());
    var clearBtn = document.querySelector("[data-bag-clear]");
    if (clearBtn) clearBtn.hidden = list.length === 0;
    icons();
    hydrateImages(items);
  }

  function bumpBadge() {
    document.querySelectorAll("[data-bag-badge]").forEach(function (badge) {
      if (badge.hidden) badge.hidden = false;
      badge.classList.remove("bump");
      void badge.offsetWidth;
      badge.classList.add("bump");
      setTimeout(function () { badge.classList.remove("bump"); }, 500);
    });
  }

  function flyToBag(source) {
    if (reduceMotion.matches || !source) { bumpBadge(); return; }
    var target = document.querySelector("[data-bag-open]");
    if (!target) return;
    var from = source.getBoundingClientRect();
    var to = target.getBoundingClientRect();
    var img = source.tagName === "IMG" ? source : source.querySelector("img");
    var ghost = document.createElement("div");
    ghost.style.cssText = "position:fixed;z-index:140;pointer-events:none;border-radius:10px;overflow:hidden;width:38px;height:38px;left:" +
      (from.left + from.width / 2 - 19) + "px;top:" + (from.top + from.height / 2 - 19) + "px;";
    if (img) {
      var copy = document.createElement("img");
      copy.src = img.currentSrc || img.src;
      copy.alt = "";
      copy.style.cssText = "width:100%;height:100%;object-fit:cover";
      ghost.appendChild(copy);
    } else {
      ghost.style.background = "rgb(var(--accent))";
    }
    document.body.appendChild(ghost);
    if (ghost.animate) {
      ghost.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + (to.left - from.left) + "px," + (to.top - from.top) + "px) scale(.16)", opacity: .2 }
      ], { duration: 620, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = function () {
        ghost.remove();
        bumpBadge();
      };
    } else {
      setTimeout(function () { ghost.remove(); bumpBadge(); }, 40);
    }
  }

  function openDrawer() {
    var drawer = document.getElementById("bag-drawer");
    if (!drawer) return;
    renderBag();
    openOverlay(drawer);
  }
  function closeDrawer() {
    var drawer = document.getElementById("bag-drawer");
    if (drawer) closeOverlay(drawer, true);
  }

  /* ----------------------------------------------------------- mobile menu */
  function openMenu() {
    var menu = document.getElementById("mobile-menu");
    var opener = document.querySelector("[data-menu-open]");
    if (!menu) return;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    if (opener) opener.setAttribute("aria-expanded", "true");
    openOverlay(menu);
  }
  function closeMenu(returnFocus) {
    var menu = document.getElementById("mobile-menu");
    if (menu) closeOverlay(menu, returnFocus !== false);
  }

  /* -------------------------------------------------- keep links in sync */
  function syncConfig() {
    document.querySelectorAll(".brand-text").forEach(function (el) {
      el.innerHTML = esc(C.brandName || "Shokti") + '<span class="brand-dot">.</span>';
    });
    document.querySelectorAll("[data-tagline]").forEach(function (el) {
      if (C.brandTagline) el.textContent = C.brandTagline;
    });
    document.querySelectorAll("[data-cfg-phone]").forEach(function (el) {
      if (C.phoneDisplay) el.textContent = C.phoneDisplay;
    });
    document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
      var text = "";
      try {
        var url = new URL(a.getAttribute("href"));
        text = url.searchParams.get("text") || "";
      } catch (err) {
        var raw = a.getAttribute("href").split("?text=")[1];
        if (raw) { try { text = decodeURIComponent(raw); } catch (e) {} }
      }
      a.setAttribute("href", "https://wa.me/" + (C.whatsappNumber || "") + (text ? "?text=" + encodeURIComponent(text) : ""));
    });
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      a.setAttribute("href", "tel:+" + (C.whatsappNumber || ""));
      if (!a.children.length) a.textContent = C.phoneDisplay || a.textContent;
    });
    document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
      a.setAttribute("href", "mailto:" + (C.email || ""));
      if (!a.children.length) a.textContent = C.email || a.textContent;
    });
  }

  /* ------------------------------------------------------------- whatsapp */
  function mountBubble() {
    if (document.getElementById("wa-bubble")) return;
    var brand = esc(C.brandName || "Shokti");
    var link = wa("Hi, I want to know about fundraising");
    var el = document.createElement("aside");
    el.id = "wa-bubble";
    el.setAttribute("aria-label", "WhatsApp support");
    el.className = "wa-bubble" + (document.body.classList.contains("has-mobile-bar") ? " compact" : "");
    el.innerHTML = '' +
      '<span class="wa-tip" id="wa-tip">Need help raising funds? Chat with the ' + brand + ' team.</span>' +
      '<a href="' + link + '" target="_blank" rel="noopener" aria-label="Chat with ' + brand + ' on WhatsApp">' +
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.45 1.33 4.95L2 22l5.2-1.36a9.9 9.9 0 0 0 4.84 1.25c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm0 18.13c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.09.81.83-3.01-.2-.31a8.14 8.14 0 0 1-1.25-4.32c0-4.5 3.66-8.16 8.16-8.16 4.5 0 8.16 3.66 8.16 8.16 0 4.5-3.66 8.17-8.16 8.17Zm4.47-6.11c-.24-.12-1.45-.71-1.67-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.24-.12-1.03-.38-1.96-1.21-.72-.64-1.21-1.44-1.35-1.68-.14-.24-.02-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.75-1.82-.2-.48-.4-.41-.55-.42-.14-.01-.3-.01-.46-.01-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.51.1.46-.07 1.45-.59 1.65-1.17.2-.57.2-1.06.14-1.17-.06-.11-.22-.17-.46-.29Z"/></svg>' +
      '</a>';
    document.body.appendChild(el);
    if (!read(K.bubble, false)) {
      setTimeout(function () {
        var tip = document.getElementById("wa-tip");
        if (tip) tip.classList.add("is-visible");
        write(K.bubble, true);
        setTimeout(function () { if (tip) tip.classList.remove("is-visible"); }, 9000);
      }, 4000);
    }
  }

  /* ---------------------------------------------------------------- copy */
  function copyText(text, btn) {
    function done() {
      toast("Copied to clipboard");
      if (btn) {
        var original = btn.innerHTML;
        btn.innerHTML = '<i data-lucide="check"></i> Copied';
        icons();
        setTimeout(function () { btn.innerHTML = original; icons(); }, 1500);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0;left:-9999px";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); done(); } catch (err) { toast("Could not copy. Please select and copy manually."); }
    area.remove();
  }

  /* --------------------------------------------------------------- confetti */
  function confetti() {
    if (reduceMotion.matches) return;
    var colors = ["#4F46E5", "#10B981", "#FACC15", "#FB7185", "#818CF8"];
    var layer = document.createElement("div");
    layer.className = "confetti-layer";
    for (var i = 0; i < 70; i++) {
      var piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.background = colors[i % colors.length];
      piece.style.animationDuration = (2.4 + Math.random() * 2.2) + "s";
      piece.style.animationDelay = (Math.random() * 0.8) + "s";
      piece.style.setProperty("--dx", (Math.random() * 180 - 90) + "px");
      piece.style.setProperty("--rot", (Math.random() * 900 - 450) + "deg");
      layer.appendChild(piece);
    }
    document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 6000);
  }

  /* --------------------------------------------------------------- theme toggle */
  document.addEventListener("click", function (e) {
    var toggle = e.target.closest("[data-theme-toggle]");
    if (toggle) {
      applyTheme(!currentTheme(), true, true);
      return;
    }

    if (e.target.closest("[data-bag-open]")) { e.preventDefault(); openDrawer(); return; }
    if (e.target.closest("[data-bag-close]") || e.target.closest("#scrim")) { closeDrawer(); return; }
    if (e.target.closest("[data-menu-open]")) { e.preventDefault(); openMenu(); return; }
    if (e.target.closest("[data-menu-close]")) { e.preventDefault(); closeMenu(); return; }
    if (e.target.closest("[data-menu-close-link]")) { closeMenu(false); return; }

    var removeBtn = e.target.closest("[data-bag-remove]");
    if (removeBtn) {
      remove(removeBtn.getAttribute("data-bag-remove"));
      toast("Removed from your bag");
      return;
    }

    if (e.target.closest("[data-bag-clear]")) {
      clear();
      toast("Contribution bag cleared");
      return;
    }

    var addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      e.preventDefault();
      var id = addBtn.getAttribute("data-add");
      var amount = num(addBtn.getAttribute("data-amount")) || 1000;
      var source = addBtn.closest(".campaign-card, .hero-stack, .recent-item") || addBtn;
      if (add(id, amount)) {
        flyToBag(source);
        if (addBtn.classList.contains("add-btn")) {
          if (!addBtn.dataset.label) addBtn.dataset.label = addBtn.innerHTML;
          addBtn.classList.add("is-added");
          addBtn.innerHTML = '<i data-lucide="check"></i> Added ✓';
          icons();
          clearTimeout(addBtn._addedTimer);
          addBtn._addedTimer = setTimeout(function () {
            addBtn.classList.remove("is-added");
            addBtn.innerHTML = addBtn.dataset.label;
            icons();
          }, 1700);
        }
      }
      return;
    }

    var copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      e.preventDefault();
      var value = copyBtn.getAttribute("data-copy");
      if (!value && copyBtn.getAttribute("data-copy-target")) {
        var target = document.querySelector(copyBtn.getAttribute("data-copy-target"));
        value = target ? (target.textContent || "").trim() : "";
      }
      copyText(value || "", copyBtn);
      return;
    }

    var topBtn = e.target.closest("[data-to-top]");
    if (topBtn) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    }
  });

  document.addEventListener("change", function (e) {
    var input = e.target.closest("[data-bag-amount]");
    if (input) {
      var id = input.getAttribute("data-bag-amount");
      var value = Math.round(num(input.value));
      if (value < (C.minContribution || 100)) {
        remove(id);
        toast("Minimum is " + money(C.minContribution || 100) + ". Item removed.");
      } else {
        setAmount(id, value);
      }
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var top = topOverlay();
      if (top) {
        e.preventDefault();
        if (top.id === "bag-drawer") closeDrawer();
        else closeMenu();
      }
      return;
    }
    if (e.key === "Tab" && activeOverlay) {
      var items = focusables(activeOverlay);
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth >= 1024) {
      var menu = document.getElementById("mobile-menu");
      if (menu && menu.classList.contains("is-open")) closeMenu(false);
    }
  });

  /* ---------------------------------------------------------------- API */
  window.Store = {
    money: money,
    number: formatNumber,
    esc: esc,
    campaign: campaign,
    campaigns: all,
    pct: pct,
    daysLeft: daysLeft,
    isEnded: isEnded,
    isFunded: isFunded,
    status: status,
    categoryName: firstCategoryName,
    refId: refId,
    dateLabel: dateLabel,
    queryParam: queryParam,
    wa: wa,
    add: add,
    setAmount: setAmount,
    remove: remove,
    clear: clear,
    entries: entries,
    count: count,
    subtotal: subtotal,
    supporter: supporterData,
    saveSupporter: saveSupporter,
    clearSupporter: clearSupporter,
    removeContact: removeContact,
    history: history,
    addHistory: addHistory,
    pushRecent: pushRecent,
    recent: recent,
    clearRecent: clearRecent,
    tip: tipPreference,
    setTip: setTip,
    toast: toast,
    icons: icons,
    hydrateImages: hydrateImages,
    watchReveal: watchReveal,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    openMenu: openMenu,
    closeMenu: closeMenu,
    closeOverlay: closeOverlay,
    copy: copyText,
    confetti: confetti,
    flyToBag: flyToBag,
    theme: { current: currentTheme, apply: applyTheme },
    reduceMotion: function () { return reduceMotion.matches; },
    finePointer: function () { return hoverFine.matches; },
    onChange: function (fn) { listeners.push(fn); }
  };

  /* Load the bag before page modules run. Some pages (contribute) read it
     immediately; waiting for DOMContentLoaded would render an empty state. */
  loadCart();

  /* ---------------------------------------------------------------- boot */
  function boot() {
    initTheme();
    syncConfig();
    if (!document.getElementById("bag-drawer")) {
      document.body.insertAdjacentHTML("beforeend", drawerHTML());
    }
    var menu = document.getElementById("mobile-menu");
    if (menu) menu.setAttribute("aria-hidden", "true");
    mountBubble();
    renderBag();
    hydrateImages(document);
    watchReveal();
    icons();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
