/* ==========================================================================
   SHOKTI — LANDING PAGE
   Renders the 3D hero stack, categories, featured rail, explore grid,
   success stories, testimonial slider and FAQ.
   ========================================================================== */
(function () {
  "use strict";

  var Store = window.Store;
  var CAMPAIGNS = window.CAMPAIGNS || [];
  var CATEGORIES = window.CATEGORIES || [];
  var esc = Store.esc;

  var state = {
    query: "",
    category: "",
    location: "",
    sort: "recommended",
    almost: false,
    ending: false,
    shown: 9
  };

  var totals = { raised: 0, supporters: 0, live: 0 };
  CAMPAIGNS.forEach(function (c) {
    totals.raised += Number(c.raised) || 0;
    totals.supporters += Number(c.supporters) || 0;
    if (!Store.isEnded(c)) totals.live += 1;
  });

  /* ------------------------------------------------------------- card HTML */
  function statusText(c) {
    if (Store.isEnded(c)) return "Campaign ended";
    if (Store.isFunded(c)) return "Goal reached";
    var d = Store.daysLeft(c);
    return d === 0 ? "Last day" : d + " day" + (d === 1 ? "" : "s") + " left";
  }

  function statusBadge(c) {
    if (Store.isEnded(c)) return '<span class="badge badge-soft">Ended</span>';
    if (Store.isFunded(c)) return '<span class="badge badge-funded"><i data-lucide="check"></i> Funded</span>';
    if (c.urgent) return '<span class="badge badge-urgent"><i data-lucide="siren"></i> Urgent</span>';
    return "";
  }

  function campaignCard(c) {
    var href = "/campaign?id=" + encodeURIComponent(c.id);
    var p = Store.pct(c);
    var badge = statusBadge(c);
    return '' +
      '<article class="campaign-card card card-hover" data-tilt data-id="' + esc(c.id) + '">' +
        '<a href="' + href + '" class="media block" aria-label="Open ' + esc(c.title) + '">' +
          '<img src="' + esc(c.cover) + '" alt="' + esc(c.title) + '" width="800" height="500" loading="lazy" ' +
            'onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
          '<span class="media-grad"></span>' +
          '<span class="badge badge-cat absolute left-3 top-3">' + esc(Store.categoryName(c.category)) + '</span>' +
          (badge ? '<span class="absolute right-3 top-3">' + badge + '</span>' : "") +
        '</a>' +
        '<span class="glare" aria-hidden="true"></span>' +
        '<div class="campaign-card-body">' +
          '<div class="campaign-meta"><i data-lucide="map-pin" class="h-3 w-3"></i> ' + esc(c.location) +
            '<span class="mx-1 text-line">·</span><span>' + esc(c.beneficiary) + '</span></div>' +
          '<h3 class="campaign-title"><a href="' + href + '">' + esc(c.title) + '</a></h3>' +
          '<div class="organiser">' +
            '<img src="' + esc(c.organiser.avatar) + '" alt="" width="25" height="25" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/avatar.svg\'">' +
            '<span>by ' + esc(c.organiser.name) + '</span>' +
            (c.organiser.verified ? '<span class="verified"><i data-lucide="badge-check"></i> Verified</span>' : "") +
          '</div>' +
          '<div class="mt-1">' +
            '<div class="progress" role="progressbar" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + p + '% funded">' +
              '<span style="--p:0" data-fill="' + (p / 100) + '"></span>' +
            '</div>' +
            '<div class="fund-row mt-2"><span class="fund-raised">' + Store.money(c.raised) + '</span><span class="fund-goal">of ' + Store.money(c.goal) + '</span></div>' +
            '<div class="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-muted"><span class="font-semibold text-accentDeep">' + p + '% funded</span><span>' + statusText(c) + '</span></div>' +
          '</div>' +
          '<div class="card-foot">' +
            '<span class="tiny">' + Store.number(c.supporters) + ' supporters</span>' +
            '<a href="' + href + '" class="mini-cta">' + (Store.isEnded(c) ? "Read the story" : "Contribute") + ' <i data-lucide="arrow-up-right"></i></a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function animateBars(root) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        (root || document).querySelectorAll("[data-fill]").forEach(function (bar) {
          bar.style.setProperty("--p", bar.getAttribute("data-fill"));
        });
      });
    });
  }

  /* ------------------------------------------------------------- hero stack */
  function ringSVG(pct, id) {
    var r = 20;
    var c = 2 * Math.PI * r;
    var offset = c * (1 - pct / 100);
    return '<svg viewBox="0 0 48 48" aria-hidden="true">' +
      '<circle class="track" cx="24" cy="24" r="' + r + '" stroke-width="4"></circle>' +
      '<circle class="value" data-hero-ring data-target="' + offset.toFixed(1) + '" cx="24" cy="24" r="' + r + '" stroke-width="4" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" style="stroke:' + (pct >= 100 ? "#10B981" : "#4F46E5") + '"></circle>' +
      '</svg>';
  }

  function heroStackCard(c) {
    var p = Store.pct(c);
    return '' +
      '<a class="stack-card" href="/campaign?id=' + encodeURIComponent(c.id) + '" aria-label="' + esc(c.title) + '">' +
        '<div class="media">' +
          '<img src="' + esc(c.cover) + '" alt="' + esc(c.title) + '" width="600" height="375" loading="eager" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
          '<span class="media-grad"></span>' +
          '<span class="stack-ring">' + ringSVG(p) + '<span class="ring-label">' + p + '%</span></span>' +
        '</div>' +
        '<div class="stack-body">' +
          '<p class="stack-title">' + esc(c.title) + '</p>' +
          '<div class="stack-meta"><span>' + Store.money(c.raised) + ' raised</span><span>' + (Store.isEnded(c) ? "Ended" : Store.daysLeft(c) + "d left") + '</span></div>' +
          '<div class="progress mt-2" aria-hidden="true"><span style="--p:' + (p / 100) + '"></span></div>' +
        '</div>' +
      '</a>';
  }

  function renderHero() {
    var featured = CAMPAIGNS.filter(function (c) { return c.featured && !Store.isEnded(c); });
    var picks = [];
    var usedCategories = {};
    featured.forEach(function (c) {
      if (picks.length < 3 && !usedCategories[c.category]) {
        picks.push(c);
        usedCategories[c.category] = true;
      }
    });
    featured.forEach(function (c) {
      if (picks.length < 3 && picks.indexOf(c) === -1) picks.push(c);
    });
    if (picks.length < 3) {
      CAMPAIGNS.filter(function (c) { return !Store.isEnded(c); }).forEach(function (c) {
        if (picks.length < 3 && picks.indexOf(c) === -1) picks.push(c);
      });
    }
    var stage = document.getElementById("hero-stack");
    if (!stage) return;
    stage.innerHTML = picks.map(heroStackCard).join("");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        stage.querySelectorAll("[data-hero-ring]").forEach(function (ring) {
          ring.style.strokeDashoffset = ring.getAttribute("data-target");
        });
      });
    });

    var heroCount = document.getElementById("hero-live-count");
    if (heroCount) heroCount.textContent = String(totals.live);

    if (!Store.finePointer() || Store.reduceMotion()) return;
    var hero = document.querySelector(".hero-stage");
    var stack = document.getElementById("hero-stack");
    if (!hero || !stack) return;
    var raf = 0;
    var targetX = -8, targetY = 4, curX = -8, curY = 4;
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      targetX = px * 16;
      targetY = -py * 12;
      if (!raf) loop();
    });
    hero.addEventListener("mouseleave", function () {
      targetX = -8;
      targetY = 4;
      if (!raf) loop();
    });
    function loop() {
      raf = requestAnimationFrame(function () {
        curX += (targetX - curX) * 0.08;
        curY += (targetY - curY) * 0.08;
        stack.style.setProperty("--sx", curX.toFixed(2) + "deg");
        stack.style.setProperty("--sy", curY.toFixed(2) + "deg");
        if (Math.abs(targetX - curX) > 0.05 || Math.abs(targetY - curY) > 0.05) loop();
        else raf = 0;
      });
    }
  }

  /* ------------------------------------------------------------- categories */
  function renderCategories() {
    var box = document.getElementById("cat-scroll");
    if (!box) return;
    box.innerHTML = CATEGORIES.map(function (cat) {
      var count = CAMPAIGNS.filter(function (c) { return c.category === cat.id; }).length;
      return '' +
        '<button type="button" class="cat-card" data-cat="' + esc(cat.id) + '" aria-label="Filter by ' + esc(cat.name) + '">' +
          '<span class="cat-icon"><i data-lucide="' + esc(cat.icon) + '"></i></span>' +
          '<span><strong>' + esc(cat.name) + '</strong><span>' + count + ' campaign' + (count === 1 ? "" : "s") + '</span></span>' +
        '</button>';
    }).join("") +
    '<a class="cat-card" href="/start" aria-label="Start a campaign">' +
      '<span class="cat-icon"><i data-lucide="plus"></i></span>' +
      '<span><strong>Start a campaign</strong><span>Free verification</span></span>' +
    '</a>';
  }

  /* --------------------------------------------------------------- featured */
  function renderFeatured() {
    var rail = document.getElementById("featured-rail");
    if (!rail) return;
    var list = CAMPAIGNS.filter(function (c) { return c.featured; }).sort(function (a, b) {
      if (Store.isEnded(a) !== Store.isEnded(b)) return Store.isEnded(a) ? 1 : -1;
      if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;
      return Store.pct(b) - Store.pct(a);
    });
    rail.innerHTML = list.map(campaignCard).join("");
    animateBars(rail);
    Store.icons();
    Store.hydrateImages(rail);
    initTilt(rail);
  }

  /* ---------------------------------------------------------------- explore */
  function optionHTML(value, label, selected) {
    return '<option value="' + esc(value) + '"' + (selected ? " selected" : "") + '>' + esc(label) + '</option>';
  }

  function buildFilters() {
    var cat = document.getElementById("filter-category");
    var loc = document.getElementById("filter-location");
    if (cat) cat.innerHTML = '<option value="">All categories</option>' + CATEGORIES.map(function (c) {
      return optionHTML(c.id, c.name);
    }).join("");
    if (loc) {
      var places = CAMPAIGNS.map(function (c) { return c.location; })
        .filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
      loc.innerHTML = '<option value="">All districts</option>' + places.map(function (p) {
        return optionHTML(p, p);
      }).join("");
    }
    var params = new URLSearchParams(window.location.search);
    var q = params.get("q") || "";
    var category = params.get("category") || "";
    var location = params.get("location") || "";
    if (category && !CATEGORIES.some(function (c) { return c.id === category; })) category = "";
    if (location && !CAMPAIGNS.some(function (c) { return c.location === location; })) location = "";
    state.query = q;
    state.category = category;
    state.location = location;
    if (cat) cat.value = category;
    if (loc) loc.value = location;
    var search = document.getElementById("search-input");
    if (search) search.value = q;
    if (q) {
      var chip = document.getElementById("query-chip");
      var text = document.getElementById("query-text");
      if (chip) chip.classList.remove("hidden");
      if (text) text.textContent = q;
      var clear = document.getElementById("search-clear");
      if (clear) clear.hidden = false;
    }
  }

  function matches(c) {
    var q = state.query.trim().toLowerCase();
    if (state.category && c.category !== state.category) return false;
    if (state.location && c.location !== state.location) return false;
    if (state.almost && (Store.isEnded(c) || Store.pct(c) < 80)) return false;
    if (state.ending && (Store.isEnded(c) || Store.daysLeft(c) > 14)) return false;
    if (!q) return true;
    var hay = [
      c.title, c.location, c.beneficiary, c.summary,
      c.organiser.name, Store.categoryName(c.category), c.story.join(" ")
    ].join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function sortList(list) {
    var copy = list.slice();
    if (state.sort === "funded") {
      copy.sort(function (a, b) { return Store.pct(b) - Store.pct(a); });
    } else if (state.sort === "ending") {
      copy.sort(function (a, b) {
        var ea = Store.isEnded(a), eb = Store.isEnded(b);
        if (ea !== eb) return ea ? 1 : -1;
        return Store.daysLeft(a) - Store.daysLeft(b);
      });
    } else if (state.sort === "goal") {
      copy.sort(function (a, b) { return b.goal - a.goal; });
    } else {
      copy.sort(function (a, b) {
        var ea = Store.isEnded(a), eb = Store.isEnded(b);
        if (ea !== eb) return ea ? 1 : -1;
        if (a.urgent !== b.urgent) return a.urgent ? -1 : 1;
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return Store.pct(b) - Store.pct(a);
      });
    }
    return copy;
  }

  function emptyState() {
    return '' +
      '<div class="empty-state">' +
        '<span class="empty-icon"><i data-lucide="search-x" class="h-6 w-6"></i></span>' +
        '<h3>No campaign matches that</h3>' +
        '<p>Try a different cause or district. If you know someone who needs help, you can start a campaign for them.</p>' +
        '<div class="mt-5 flex flex-wrap justify-center gap-2">' +
          '<button type="button" class="btn btn-ghost btn-sm" id="empty-reset">Clear filters</button>' +
          '<a href="/start" class="btn btn-primary btn-sm">Start a campaign</a>' +
        '</div>' +
      '</div>';
  }

  function renderExplore() {
    var grid = document.getElementById("campaign-grid");
    var countEl = document.getElementById("result-count");
    var showMore = document.getElementById("show-more");
    if (!grid) return;
    var list = sortList(CAMPAIGNS.filter(matches));
    var visible = list.slice(0, state.shown);

    grid.innerHTML = visible.length ? visible.map(campaignCard).join("") : emptyState();
    grid.classList.toggle("hidden", false);

    if (countEl) {
      var label = state.query
        ? list.length + ' result' + (list.length === 1 ? "" : "s") + ' for “' + state.query + '”'
        : 'Showing ' + visible.length + ' of ' + list.length + ' campaign' + (list.length === 1 ? "" : "s");
      countEl.textContent = label;
    }
    if (showMore) {
      var remaining = list.length - visible.length;
      showMore.hidden = remaining <= 0;
      showMore.innerHTML = 'Show ' + Math.min(6, remaining) + ' more campaign' + (Math.min(6, remaining) === 1 ? "" : "s") + ' <i data-lucide="chevron-down"></i>';
    }
    animateBars(grid);
    Store.icons();
    Store.hydrateImages(grid);
    initTilt(grid);
  }

  function refresh(resetShown) {
    if (resetShown) state.shown = 9;
    renderExplore();
  }

  function syncQuickUI() {
    document.querySelectorAll("[data-quick]").forEach(function (btn) {
      var key = btn.getAttribute("data-quick");
      btn.setAttribute("aria-pressed", (key === "almost" ? state.almost : state.ending) ? "true" : "false");
    });
    document.querySelectorAll("[data-cat]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-cat") === state.category);
    });
  }

  function setQuery(value) {
    state.query = value.trim();
    var chip = document.getElementById("query-chip");
    var text = document.getElementById("query-text");
    var clear = document.getElementById("search-clear");
    if (chip) chip.classList.toggle("hidden", !state.query);
    if (text) text.textContent = state.query;
    if (clear) clear.hidden = !state.query;
    refresh(true);
  }

  function bindExplore() {
    var search = document.getElementById("search-input");
    var form = document.getElementById("explore-form");
    var cat = document.getElementById("filter-category");
    var loc = document.getElementById("filter-location");
    var sort = document.getElementById("sort");
    var showMore = document.getElementById("show-more");
    var reset = document.getElementById("reset-filters");
    var searchClear = document.getElementById("search-clear");
    var queryClear = document.getElementById("query-clear");
    var timer;

    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); });
    if (search) search.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () { setQuery(search.value); }, 170);
    });
    if (searchClear) searchClear.addEventListener("click", function () {
      if (search) search.value = "";
      setQuery("");
      if (search) search.focus();
    });
    if (queryClear) queryClear.addEventListener("click", function () {
      if (search) search.value = "";
      setQuery("");
    });
    if (cat) cat.addEventListener("change", function () { state.category = cat.value; syncQuickUI(); refresh(true); });
    if (loc) loc.addEventListener("change", function () { state.location = loc.value; refresh(true); });
    if (sort) sort.addEventListener("change", function () { state.sort = sort.value; refresh(true); });
    if (showMore) showMore.addEventListener("click", function () {
      state.shown += 6;
      renderExplore();
    });
    if (reset) reset.addEventListener("click", function () { resetAll(); });

    document.querySelectorAll("[data-quick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-quick");
        if (key === "almost") state.almost = !state.almost;
        if (key === "ending") state.ending = !state.ending;
        syncQuickUI();
        refresh(true);
      });
    });

    document.addEventListener("click", function (e) {
      var catCard = e.target.closest("[data-cat]");
      if (catCard) {
        state.category = catCard.getAttribute("data-cat");
        if (cat) cat.value = state.category;
        syncQuickUI();
        refresh(true);
        var explore = document.getElementById("explore");
        if (explore) explore.scrollIntoView({ behavior: Store.reduceMotion() ? "auto" : "smooth", block: "start" });
      }
      if (e.target.closest("#empty-reset")) resetAll();
    });

    function resetAll() {
      state.query = "";
      state.category = "";
      state.location = "";
      state.sort = "recommended";
      state.almost = false;
      state.ending = false;
      state.shown = 9;
      if (search) search.value = "";
      if (cat) cat.value = "";
      if (loc) loc.value = "";
      if (sort) sort.value = "recommended";
      setQuery("");
      syncQuickUI();
    }
  }

  /* ------------------------------------------------------------------ tilt */
  function initTilt(root) {
    if (!Store.finePointer() || Store.reduceMotion()) return;
    (root || document).querySelectorAll("[data-tilt]").forEach(function (el) {
      if (el.dataset.tiltBound === "1") return;
      el.dataset.tiltBound = "1";
      var raf = 0;
      var targetX = 0, targetY = 0, curX = 0, curY = 0;

      el.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        targetX = (0.5 - py) * 7;
        targetY = (px - 0.5) * 9;
        el.classList.add("is-tilting");
        el.style.setProperty("--gx", (px * 100).toFixed(0) + "%");
        el.style.setProperty("--gy", (py * 100).toFixed(0) + "%");
        if (!raf) loop();
      });
      el.addEventListener("pointerleave", function () {
        targetX = 0;
        targetY = 0;
        el.classList.remove("is-tilting");
        if (!raf) loop();
      });
      function loop() {
        raf = requestAnimationFrame(function () {
          curX += (targetX - curX) * 0.12;
          curY += (targetY - curY) * 0.12;
          el.style.setProperty("--rx", curX.toFixed(2) + "deg");
          el.style.setProperty("--ry", curY.toFixed(2) + "deg");
          if (Math.abs(targetX - curX) > 0.02 || Math.abs(targetY - curY) > 0.02) loop();
          else raf = 0;
        });
      }
    });
  }

  /* --------------------------------------------------------------- counters */
  function animateCounter(el) {
    var key = el.getAttribute("data-counter");
    var target = key === "raised" ? totals.raised : key === "supporters" ? totals.supporters : totals.live;
    var prefix = el.getAttribute("data-prefix") || "";
    var duration = 1400;
    var start = null;
    function frame(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = prefix + Store.number(target * eased);
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = prefix + Store.number(target);
    }
    if (Store.reduceMotion()) { el.textContent = prefix + Store.number(target); return; }
    requestAnimationFrame(frame);
  }

  function initCounters() {
    var els = document.querySelectorAll("[data-counter]");
    if (!("IntersectionObserver" in window)) {
      els.forEach(animateCounter);
      return;
    }
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (row) {
        if (row.isIntersecting) {
          animateCounter(row.target);
          io.unobserve(row.target);
        }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------------- stories */
  function renderStories() {
    var grid = document.getElementById("story-grid");
    if (!grid) return;
    var stories = window.STORIES || [];
    grid.innerHTML = stories.map(function (s, i) {
      return '' +
        '<article class="flip-card" data-story="' + esc(s.id) + '">' +
          '<div class="flip-inner">' +
            '<div class="flip-face flip-front">' +
              '<img src="' + esc(s.front) + '" alt="Before support: ' + esc(s.title) + '" width="800" height="800" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
              '<span class="flip-grad"></span>' +
              '<button type="button" class="flip-flip-btn" data-flip aria-label="Show the after story" aria-pressed="false"><i data-lucide="refresh-cw"></i></button>' +
              '<div class="flip-copy">' +
                '<span><i data-lucide="sparkles" class="h-3 w-3"></i> ' + esc(s.category) + ' · ' + esc(s.stat) + '</span>' +
                '<h3>' + esc(s.title) + '</h3>' +
                '<p>' + esc(s.summary) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="flip-face flip-back" inert>' +
              '<button type="button" class="flip-flip-btn" data-flip aria-label="Show the before story" aria-pressed="true"><i data-lucide="refresh-cw"></i></button>' +
              '<img class="h-[86px] w-full rounded-[10px] object-cover" src="' + esc(s.after) + '" alt="After support: ' + esc(s.title) + '" width="800" height="400" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
              '<span class="flip-badge mt-3"><i data-lucide="check" class="h-3 w-3"></i> After</span>' +
              '<h3>' + esc(s.title) + '</h3>' +
              '<p>' + esc(s.summary) + '</p>' +
              '<div class="flip-quote">“' + esc(s.quote) + '”<span>— ' + esc(s.person) + '</span></div>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join("");
    Store.icons();
    Store.hydrateImages(grid);

    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-flip]");
      if (!btn) return;
      e.preventDefault();
      var card = btn.closest(".flip-card");
      var open = card.classList.toggle("is-flipped");
      card.querySelectorAll("[data-flip]").forEach(function (b) {
        b.setAttribute("aria-pressed", open ? "true" : "false");
      });
      var front = card.querySelector(".flip-front");
      var back = card.querySelector(".flip-back");
      if (front) front.inert = open;
      if (back) back.inert = !open;
      var nextFace = open ? back : front;
      if (nextFace) {
        var nextBtn = nextFace.querySelector("[data-flip]");
        if (nextBtn) setTimeout(function () { nextBtn.focus({ preventScroll: true }); }, 60);
      }
    });
  }

  /* ------------------------------------------------------------ testimonials */
  function initQuotes() {
    var quotes = window.TESTIMONIALS || [];
    var body = document.getElementById("quote-body");
    if (!quotes.length || !body) return;
    var index = 0;
    var dots = document.getElementById("quote-dots");

    if (dots) {
      dots.innerHTML = quotes.map(function (_, i) {
        return '<button type="button" class="quote-dot' + (i === 0 ? " is-active" : "") + '" data-quote="' + i + '" aria-label="Show testimonial ' + (i + 1) + '"></button>';
      }).join("");
    }

    function set(i, animate) {
      index = (i + quotes.length) % quotes.length;
      var q = quotes[index];
      function paint() {
        document.getElementById("quote-text").textContent = q.quote;
        document.getElementById("quote-name").textContent = q.name;
        document.getElementById("quote-role").textContent = q.role;
        var img = document.getElementById("quote-img");
        img.src = q.img;
        img.alt = q.name + ", a Shokti supporter";
        if (dots) {
          dots.querySelectorAll("[data-quote]").forEach(function (dot) {
            dot.classList.toggle("is-active", Number(dot.getAttribute("data-quote")) === index);
          });
        }
        body.classList.remove("swapping");
      }
      if (animate && !Store.reduceMotion()) {
        body.classList.add("swapping");
        setTimeout(paint, 180);
      } else paint();
    }
    var next = document.getElementById("quote-next");
    var prev = document.getElementById("quote-prev");
    if (next) next.addEventListener("click", function () { set(index + 1, true); });
    if (prev) prev.addEventListener("click", function () { set(index - 1, true); });
    if (dots) dots.addEventListener("click", function (e) {
      var dot = e.target.closest("[data-quote]");
      if (dot) set(Number(dot.getAttribute("data-quote")), true);
    });
    set(0, false);
  }

  /* ------------------------------------------------------------------- FAQ */
  function renderFAQ() {
    var list = document.getElementById("faq-list");
    if (!list) return;
    list.innerHTML = (window.FAQS || []).map(function (item, i) {
      var id = "faq-panel-" + i;
      return '' +
        '<div class="faq-item">' +
          '<button type="button" class="faq-btn" aria-expanded="false" aria-controls="' + id + '">' +
            '<span>' + esc(item.q) + '</span>' +
            '<span class="plus"><i data-lucide="plus"></i></span>' +
          '</button>' +
          '<div class="faq-panel" id="' + id + '" aria-hidden="true">' +
            '<div><p>' + esc(item.a) + '</p></div>' +
          '</div>' +
        '</div>';
    }).join("");
    Store.icons();
  }

  function bindFAQ() {
    var list = document.getElementById("faq-list");
    if (!list) return;
    list.addEventListener("click", function (e) {
      var btn = e.target.closest(".faq-btn");
      if (!btn) return;
      var item = btn.closest(".faq-item");
      var open = item.classList.contains("is-open");
      list.querySelectorAll(".faq-item").forEach(function (row) {
        row.classList.remove("is-open");
        var b = row.querySelector(".faq-btn");
        if (b) b.setAttribute("aria-expanded", "false");
        var panel = row.querySelector(".faq-panel");
        if (panel) panel.setAttribute("aria-hidden", "true");
      });
      if (!open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        var openPanel = item.querySelector(".faq-panel");
        if (openPanel) openPanel.setAttribute("aria-hidden", "false");
      }
    });
  }

  /* ------------------------------------------------------------------ steps */
  function initSteps() {
    var steps = document.getElementById("steps");
    if (!steps) return;
    if (!("IntersectionObserver" in window) || Store.reduceMotion()) {
      steps.classList.add("is-visible");
      return;
    }
    var io = new IntersectionObserver(function (rows) {
      rows.forEach(function (row) {
        if (row.isIntersecting) {
          steps.classList.add("is-visible");
          io.disconnect();
        }
      });
    }, { threshold: 0.2 });
    io.observe(steps);
  }

  /* ------------------------------------------------------------------- rail */
  function bindRail() {
    var rail = document.getElementById("featured-rail");
    var prev = document.querySelector("[data-rail-prev]");
    var next = document.querySelector("[data-rail-next]");
    if (!rail) return;
    function move(dir) {
      var amount = Math.max(300, rail.clientWidth * 0.85);
      rail.scrollBy({ left: dir * amount, behavior: Store.reduceMotion() ? "auto" : "smooth" });
    }
    if (prev) prev.addEventListener("click", function () { move(-1); });
    if (next) next.addEventListener("click", function () { move(1); });
  }

  /* ------------------------------------------------------------------- boot */
  function boot() {
    renderHero();
    renderCategories();
    renderFeatured();
    buildFilters();
    bindExplore();
    syncQuickUI();
    renderExplore();
    renderStories();
    initQuotes();
    renderFAQ();
    bindFAQ();
    initSteps();
    bindRail();
    initCounters();
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
    Store.icons();
    Store.hydrateImages(document);
    Store.watchReveal();
    initTilt(document);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
