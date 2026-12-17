/* ==========================================================================
   SHOKTI — CAMPAIGN PAGE
   Reads ?id= from the URL, renders the story, gallery, tabs and sticky
   contribution panel, and hands the chosen amount to the bag.
   ========================================================================== */
(function () {
  "use strict";

  var Store = window.Store;
  var esc = Store.esc;
  var id = Store.queryParam("id");
  var c = id ? Store.campaign(id) : null;
  var app = document.getElementById("campaign-app");
  var crumb = document.getElementById("crumb");

  var state = { amount: 1000, tip: 0, gallery: 0 };
  var lightboxIndex = 0;
  var lightboxTrigger = null;

  if (!app) return;

  var tipOptions = (window.CONFIG && window.CONFIG.platformTipPercents) || [0, 5, 10];
  if (tipOptions.indexOf(Store.tip()) !== -1) state.tip = Store.tip();

  /* ---------------------------------------------------------------- meta */
  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute("content", value);
  }
  function updateMeta(campaign) {
    document.title = campaign.title + " — Shokti";
    setMeta('meta[name="description"]', campaign.summary);
    setMeta('meta[property="og:title"]', campaign.title + " — Shokti");
    setMeta('meta[property="og:description"]', campaign.summary);
    setMeta('meta[property="og:image"]', campaign.cover);
    setMeta('meta[name="twitter:title"]', campaign.title + " — Shokti");
    setMeta('meta[name="twitter:description"]', campaign.summary);
    setMeta('meta[name="twitter:image"]', campaign.cover);
    setMeta('meta[property="og:url"]', window.location.href.split("#")[0]);

    var old = document.getElementById("campaign-schema");
    if (old) old.remove();
    var schema = document.createElement("script");
    schema.type = "application/ld+json";
    schema.id = "campaign-schema";
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      "name": campaign.title,
      "description": campaign.summary,
      "image": campaign.cover,
      "inLanguage": "en-BD",
      "isPartOf": { "@type": "WebSite", "name": "Shokti" },
      "potentialAction": {
        "@type": "DonateAction",
        "name": "Contribute to " + campaign.title,
        "target": { "@type": "EntryPoint", "urlTemplate": "/contribute", "actionPlatform": "http://schema.org/DesktopWebPlatform" },
        "recipient": { "@type": "Person", "name": campaign.beneficiary }
      }
    });
    document.head.appendChild(schema);
  }

  /* --------------------------------------------------------------- helpers */
  function endsLabel(campaign) {
    try {
      return new Date(campaign.endsAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    } catch (err) { return "—"; }
  }
  function statusBanner(campaign) {
    if (Store.isEnded(campaign)) {
      return '<div class="campaign-banner banner-ended"><i data-lucide="circle-slash-2"></i><span><strong>This campaign has ended.</strong> It closed on ' + esc(endsLabel(campaign)) + ' with ' + Store.money(campaign.raised) + ' raised — ' + Store.pct(campaign) + '% of its goal. You can still read the full record below, or support a similar campaign.</span></div>';
    }
    if (Store.isFunded(campaign)) {
      return '<div class="campaign-banner banner-funded"><i data-lucide="party-popper"></i><span><strong>Goal reached — thank you.</strong> The campaign is still open for extra support until ' + esc(endsLabel(campaign)) + '. Any additional gifts go to the same verified budget.</span></div>';
    }
    if (campaign.urgent) {
      return '<div class="campaign-banner banner-ended" style="background:rgb(var(--sun-soft) / .5);border-color:rgb(var(--sun) / .4);color:rgb(var(--text))"><i data-lucide="siren"></i><span><strong>Urgent:</strong> this campaign closes on ' + esc(endsLabel(campaign)) + '. The organiser is spending as money arrives.</span></div>';
    }
    return "";
  }
  function ringHTML(campaign, size) {
    var p = Store.pct(campaign);
    var r = (size || 120) / 2 - 10;
    var circ = 2 * Math.PI * r;
    var offset = circ * (1 - p / 100);
    return '' +
      '<div class="ring" style="width:' + size + 'px;height:' + size + 'px" role="img" aria-label="' + p + '% of the goal funded">' +
        '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
          '<circle class="track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '"></circle>' +
          '<circle class="value" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + circ.toFixed(1) + '" data-ring-target="' + offset.toFixed(1) + '"></circle>' +
        '</svg>' +
        '<span class="ring-center"><strong style="font-size:' + (size > 100 ? 26 : 17) + 'px">' + p + '%</strong><span>funded</span></span>' +
      '</div>';
  }
  function galleryHTML(campaign) {
    var photos = campaign.gallery && campaign.gallery.length ? campaign.gallery : [campaign.cover];
    return '' +
      '<div class="gallery">' +
        '<button type="button" class="gallery-main" data-gallery-open aria-label="View campaign photos larger">' +
          '<img id="gallery-main-img" src="' + esc(photos[0]) + '" alt="' + esc(campaign.title) + ' — campaign photo 1" width="1200" height="750" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
          '<span class="zoom-lens" id="gallery-lens" aria-hidden="true"></span>' +
          '<span class="gallery-zoom"><i data-lucide="expand"></i> View larger</span>' +
        '</button>' +
        '<div class="gallery-thumbs">' +
          photos.slice(0, 3).map(function (src, i) {
            return '<button type="button" class="gallery-thumb" data-gallery-thumb="' + i + '" aria-label="Show photo ' + (i + 1) + '" aria-current="' + (i === 0) + '">' +
              '<img src="' + esc(src) + '" alt="" width="400" height="225" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
            '</button>';
          }).join("") +
        '</div>' +
      '</div>';
  }
  function budgetHTML(campaign) {
    var total = campaign.budget.reduce(function (sum, row) { return sum + Number(row.amount || 0); }, 0);
    var colors = ["#4F46E5", "#10B981", "#FACC15", "#818CF8", "#34D399", "#FB7185"];
    var bar = campaign.budget.map(function (row, i) {
      var w = total ? (row.amount / total) * 100 : 0;
      return '<span style="width:' + w.toFixed(2) + '%;background:' + colors[i % colors.length] + '"></span>';
    }).join("");
    var legend = campaign.budget.map(function (row, i) {
      return '<span><i style="background:' + colors[i % colors.length] + '"></i>' + esc(row.item) + '</span>';
    }).join("");
    return '' +
      '<div class="flex flex-wrap items-end justify-between gap-3">' +
        '<div><span class="eyebrow">Where the money goes</span><h2 class="h-card mt-2">A budget you can read line by line.</h2></div>' +
        '<span class="text-[10.5px] text-muted">Prepared by the organiser · checked by Shokti</span>' +
      '</div>' +
      '<div class="budget-bar" aria-hidden="true">' + bar + '</div>' +
      '<div class="budget-legend">' + legend + '</div>' +
      '<div class="mt-6 overflow-x-auto">' +
        '<table class="budget-table">' +
          '<thead><tr><th scope="col">Budget item</th><th scope="col">Amount</th></tr></thead>' +
          '<tbody>' + campaign.budget.map(function (row) {
            return '<tr><td>' + esc(row.item) + '</td><td>' + Store.money(row.amount) + '</td></tr>';
          }).join("") +
          '</tbody>' +
          '<tfoot><tr><td class="font-semibold text-ink">Total budget</td><td class="font-semibold">' + Store.money(total) + '</td></tr></tfoot>' +
        '</table>' +
      '</div>' +
      '<p class="mt-5 max-w-[68ch] text-[11px] leading-relaxed text-muted">This is the organiser\'s spending plan, not a receipt. As money is spent, receipts and photographs are posted in the Updates tab. If the campaign raises less than the goal, the organiser will tell supporters here which items were prioritised.</p>';
  }
  function updatesHTML(campaign) {
    if (!campaign.updates || !campaign.updates.length) {
      return '<div class="empty-state"><span class="empty-icon"><i data-lucide="newspaper" class="h-6 w-6"></i></span><h3>No updates yet</h3><p>The organiser has just been verified. The first update usually arrives within a week.</p></div>';
    }
    return '' +
      '<div class="flex flex-wrap items-end justify-between gap-3">' +
        '<div><span class="eyebrow">Organiser updates</span><h2 class="h-card mt-2">Receipts, photos and the small stuff.</h2></div>' +
        '<a href="' + esc(Store.wa("Hi, I would like updates about " + campaign.title)) + '" target="_blank" rel="noopener" class="link-arrow"><i data-lucide="message-circle"></i> Get updates on WhatsApp</a>' +
      '</div>' +
      '<div class="mt-4">' + campaign.updates.map(function (update) {
        return '<div class="update-item">' +
          '<span class="update-date">' + esc(update.date) + '</span>' +
          '<div class="update-body"><p>' + esc(update.text) + '</p>' +
            (update.image ? '<img src="' + esc(update.image) + '" alt="Update from ' + esc(campaign.title) + '" width="600" height="338" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' : "") +
          '</div>' +
        '</div>';
      }).join("") + '</div>' +
      '<p class="mt-4 flex items-start gap-2 text-[10.5px] leading-relaxed text-muted"><i data-lucide="badge-check" class="mt-0.5 h-3.5 w-3.5 flex-none text-accent"></i> Updates are posted by the organiser and reviewed by the Shokti team. We do not edit amounts or receipts.</p>';
  }
  function supportersHTML(campaign) {
    var list = campaign.recentSupporters || [];
    return '' +
      '<div class="flex flex-wrap items-end justify-between gap-3">' +
        '<div><span class="eyebrow">Recent supporters</span><h2 class="h-card mt-2">' + Store.number(campaign.supporters) + ' people have given.</h2></div>' +
        '<span class="badge badge-soft">' + Store.pct(campaign) + '% funded</span>' +
      '</div>' +
      '<div class="mt-4 grid gap-x-10 sm:grid-cols-2">' +
        (list.length ? list.map(function (person) {
          var initial = person.name && person.name !== "Anonymous" ? person.name.charAt(0).toUpperCase() : "A";
          return '<div class="supporter-row">' +
            '<span class="supporter-avatar" aria-hidden="true">' + esc(initial) + '</span>' +
            '<div><strong>' + esc(person.name) + '</strong><span>' + esc(person.time) + '</span></div>' +
            '<span class="sup-amount">' + Store.money(person.amount) + '</span>' +
          '</div>';
        }).join("") : '<p class="text-[12px] text-muted">The first supporters will appear here after the campaign is shared.</p>') +
      '</div>' +
      '<p class="mt-5 max-w-[64ch] text-[11px] leading-relaxed text-muted">Names appear as supporters chose. Anonymous contributions are counted in the total but never listed. The organiser can see a phone number for payment confirmation and will not publish it.</p>' +
      '<a href="#panel-story" class="link-arrow mt-4" data-tab-link="story">Why this campaign exists <i data-lucide="arrow-up-right"></i></a>';
  }
  function documentsHTML(campaign) {
    return '' +
      '<div class="flex flex-wrap items-end justify-between gap-3">' +
        '<div><span class="eyebrow">Verification record</span><h2 class="h-card mt-2">What our team checked.</h2></div>' +
        '<span class="badge badge-funded"><i data-lucide="shield-check"></i> Verified</span>' +
      '</div>' +
      '<div class="doc-note mt-4"><i data-lucide="file-check-2"></i><p><strong class="text-ink">Documents note:</strong> ' + esc(campaign.documentsNote) + '</p></div>' +
      '<div class="check-list mt-4">' +
        '<div class="check-item"><span class="tick"><i data-lucide="user-check"></i></span><div><strong>Identity</strong><p>The organiser\'s name and phone number were checked against the beneficiary\'s family or institution.</p></div></div>' +
        '<div class="check-item"><span class="tick"><i data-lucide="file-text"></i></span><div><strong>Need</strong><p>Supporting papers were read by a member of our team — not scanned by software.</p></div></div>' +
        '<div class="check-item"><span class="tick"><i data-lucide="calculator"></i></span><div><strong>Budget</strong><p>Each line in the spending plan was compared with a quote, fee schedule or hospital estimate.</p></div></div>' +
        '<div class="check-item"><span class="tick"><i data-lucide="phone-call"></i></span><div><strong>Follow-up</strong><p>We call the organiser after the first week and ask for at least one receipt update.</p></div></div>' +
      '</div>' +
      '<p class="mt-5 max-w-[66ch] text-[11px] leading-relaxed text-muted">For privacy, identity numbers, medical files and phone numbers are never published. The full record is held by Shokti and can be reviewed by a supporter on request. Read our <a href="/policy#privacy" class="underline decoration-line underline-offset-2 hover:text-ink">privacy policy</a>.</p>';
  }

  /* --------------------------------------------------------------- side card */
  function sideHTML(campaign) {
    var ended = Store.isEnded(campaign);
    var p = Store.pct(campaign);
    var min = window.CONFIG.minContribution || 100;
    var tips = (window.CONFIG.platformTipPercents || [0, 5, 10]);
    return '' +
      '<aside class="side-card" id="contribute-panel" aria-label="Contribute to this campaign">' +
        '<div class="side-top">' +
          ringHTML(campaign, 116) +
          '<div class="side-stats">' +
            '<div class="stat-line"><span>Supporters</span><strong>' + Store.number(campaign.supporters) + '</strong></div>' +
            '<div class="stat-line"><span>Days left</span><strong>' + (ended ? "Closed" : Store.daysLeft(campaign)) + '</strong></div>' +
            '<div class="stat-line"><span>Location</span><strong>' + esc(campaign.location) + '</strong></div>' +
          '</div>' +
        '</div>' +
        '<div class="side-raised"><strong>' + Store.money(campaign.raised) + '</strong><span>raised of ' + Store.money(campaign.goal) + '</span></div>' +
        '<p class="side-goal">' + (ended ? "Campaign closed " + esc(endsLabel(campaign)) : "Ends " + esc(endsLabel(campaign)) + " · " + (Store.isFunded(campaign) ? "goal reached" : p + "% funded")) + '</p>' +
        (ended ? '' : '<span class="side-countdown' + (campaign.urgent ? ' is-urgent' : '') + '" id="campaign-countdown" data-ends="' + esc(campaign.endsAt) + '"><i data-lucide="timer"></i><span>Calculating time left…</span></span>') +
        '<div class="progress progress-primary mt-3" role="progressbar" aria-label="' + p + '% funded" aria-valuenow="' + p + '" aria-valuemin="0" aria-valuemax="100"><span style="--p:0" data-fill="' + (p / 100) + '"></span></div>' +
        (ended ? '' :
          '<div class="amount-grid" role="group" aria-label="Choose an amount">' +
            [500, 1000, 2500, 5000].map(function (a) {
              return '<button type="button" class="amount-chip' + (a === state.amount ? " is-active" : "") + '" data-amount-chip="' + a + '">' + Store.money(a) + '</button>';
            }).join("") +
          '</div>' +
          '<div class="amount-custom"><span>' + esc(window.CONFIG.currency) + '</span>' +
            '<input id="side-amount" class="field" type="number" inputmode="numeric" min="' + min + '" step="100" value="' + state.amount + '" aria-label="Custom contribution amount">' +
          '</div>' +
          '<p class="field-hint">Minimum ' + Store.money(min) + '. You choose a tip only if you want to.</p>' +
          '<div class="tip-row">' +
            '<span class="tip-label"><i data-lucide="info" class="h-3 w-3"></i> Optional tip</span>' +
            '<div class="tip-choice" role="group" aria-label="Optional platform tip">' +
              tips.map(function (t) {
                return '<button type="button" data-tip="' + t + '" class="' + (t === 0 ? "is-active" : "") + '">' + (t === 0 ? "None" : t + "%") + '</button>';
              }).join("") +
            '</div>' +
          '</div>' +
          '<div class="side-total"><span>At checkout <span id="side-tip-note">· no tip</span></span><strong id="side-total">' + Store.money(state.amount) + '</strong></div>' +
          '<div class="side-actions">' +
            '<button type="button" class="btn btn-primary btn-lg" id="contribute-now">Contribute <span id="cta-amount">' + Store.money(state.amount) + '</span> <i data-lucide="arrow-right"></i></button>' +
            '<button type="button" class="btn btn-ghost" id="add-to-bag"><i data-lucide="hand-heart"></i> Add to bag</button>' +
          '</div>') +
        '<div class="share-row">' +
          '<button type="button" class="share-btn" data-share="copy"><i data-lucide="link-2"></i> Copy link</button>' +
          '<button type="button" class="share-btn" data-share="whatsapp"><i data-lucide="message-circle"></i> WhatsApp</button>' +
          '<button type="button" class="share-btn" data-share="facebook"><i data-lucide="facebook"></i> Facebook</button>' +
        '</div>' +
        '<p class="side-note">Nothing is charged on this site. You pay the organiser directly and send the TrxID on WhatsApp. Read our <a href="/policy#terms">terms</a> and <a href="/policy#privacy">privacy policy</a>.</p>' +
      '</aside>';
  }

  function mobileBarHTML(campaign) {
    var ended = Store.isEnded(campaign);
    return '' +
      '<div class="mobile-bar" id="mobile-bar">' +
        '<div class="bar-amount">' +
          '<strong id="mobile-amount">' + (ended ? Store.money(campaign.raised) : Store.money(state.amount)) + '</strong>' +
          '<span>' + (ended ? "campaign ended" : "your contribution") + '</span>' +
        '</div>' +
        (ended
          ? '<a href="/#explore" class="btn btn-ghost btn-sm">Similar campaigns</a>'
          : '<button type="button" class="btn btn-primary" id="mobile-contribute">Contribute <i data-lucide="arrow-right"></i></button>') +
      '</div>';
  }

  /* ---------------------------------------------------------------- related */
  function relatedCard(campaign) {
    var href = "/campaign?id=" + encodeURIComponent(campaign.id);
    return '' +
      '<a href="' + href + '" class="card card-hover overflow-hidden">' +
        '<span class="media block" style="aspect-ratio:16/10">' +
          '<img src="' + esc(campaign.cover) + '" alt="' + esc(campaign.title) + '" width="800" height="500" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
          '<span class="media-grad"></span>' +
        '</span>' +
        '<div class="relative p-4">' +
          '<span class="badge badge-soft">' + esc(Store.categoryName(campaign.category)) + '</span>' +
          '<h3 class="campaign-title mt-2">' + esc(campaign.title) + '</h3>' +
          '<p class="mt-1 text-[10.5px] text-muted">' + esc(campaign.location) + ' · ' + esc(campaign.beneficiary) + '</p>' +
          '<div class="progress mt-3" role="progressbar" aria-label="' + Store.pct(campaign) + '% funded" aria-valuenow="' + Store.pct(campaign) + '" aria-valuemin="0" aria-valuemax="100"><span style="--p:0" data-fill="' + (Store.pct(campaign) / 100) + '"></span></div>' +
          '<div class="fund-row mt-2"><span class="fund-raised">' + Store.money(campaign.raised) + '</span><span class="fund-goal">of ' + Store.money(campaign.goal) + '</span></div>' +
        '</div>' +
      '</a>';
  }

  function relatedSection(campaign) {
    var list = Store.campaigns().filter(function (x) {
      return x.id !== campaign.id && x.category === campaign.category && !Store.isEnded(x);
    });
    if (list.length < 3) {
      Store.campaigns().forEach(function (x) {
        if (list.length < 3 && x.id !== campaign.id && list.indexOf(x) === -1 && !Store.isEnded(x)) list.push(x);
      });
    }
    list = list.slice(0, 3);
    if (!list.length) return "";
    return '' +
      '<section class="mt-12" aria-labelledby="related-title">' +
        '<div class="flex flex-wrap items-end justify-between gap-3">' +
          '<div><span class="eyebrow">Keep going</span><h2 id="related-title" class="h-card mt-2">Other campaigns that need a push.</h2></div>' +
          '<a href="/#explore" class="link-arrow">Explore all <i data-lucide="arrow-up-right"></i></a>' +
        '</div>' +
        '<div class="grid-campaigns">' + list.map(relatedCard).join("") + '</div>' +
      '</section>';
  }

  function recentSection(campaign) {
    var list = Store.recent().filter(function (x) { return x.id !== campaign.id; }).slice(0, 4);
    if (!list.length) return "";
    return '' +
      '<section class="mt-10" aria-labelledby="recent-title">' +
        '<div class="flex items-center justify-between gap-3">' +
          '<h2 id="recent-title" class="text-[11px] font-bold uppercase tracking-[.14em] text-muted">Recently viewed</h2>' +
          '<div class="flex items-center gap-3">' +
            '<a href="/#explore" class="inline-flex min-h-[44px] items-center text-[10.5px] font-semibold text-primary">Explore all</a>' +
            '<button type="button" class="inline-flex min-h-[44px] items-center text-[10.5px] font-semibold text-muted hover:text-danger" data-clear-recent>Clear</button>' +
          '</div>' +
        '</div>' +
        '<div class="recent-strip mt-3">' + list.map(function (x) {
          return '<a class="recent-item" href="/campaign?id=' + encodeURIComponent(x.id) + '">' +
            '<img src="' + esc(x.cover) + '" alt="" width="360" height="136" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback.svg\'">' +
            '<span>' + esc(x.title) + '</span>' +
          '</a>';
        }).join("") + '</div>' +
      '</section>';
  }

  /* ------------------------------------------------------------- page render */
  function renderCampaign(campaign) {
    document.body.classList.add("has-mobile-bar");
    if (crumb) {
      crumb.innerHTML = '<a href="/">Home</a><i data-lucide="chevron-right"></i>' +
        '<a href="/?category=' + encodeURIComponent(campaign.category) + '#explore">' + esc(Store.categoryName(campaign.category)) + '</a>' +
        '<i data-lucide="chevron-right"></i><span>' + esc(campaign.title) + '</span>';
    }
    Store.pushRecent(campaign.id);
    updateMeta(campaign);

    var badges = '<span class="badge badge-soft">' + esc(Store.categoryName(campaign.category)) + '</span>' +
      (campaign.urgent && !Store.isEnded(campaign) ? '<span class="badge badge-urgent"><i data-lucide="siren"></i> Urgent</span>' : "") +
      (Store.isFunded(campaign) ? '<span class="badge badge-funded"><i data-lucide="check"></i> Funded</span>' : "") +
      (Store.isEnded(campaign) ? '<span class="badge badge-soft">Ended</span>' : "");

    var tabs = [
      { id: "story", label: "Story" },
      { id: "budget", label: "Budget" },
      { id: "updates", label: "Updates" },
      { id: "supporters", label: "Supporters" },
      { id: "documents", label: "Documents" }
    ];
    var selected = (window.location.hash || "").replace("#", "");
    if (!tabs.some(function (t) { return t.id === selected; })) selected = "story";

    app.innerHTML = '' +
      '<div class="campaign-layout">' +
        '<div>' +
          galleryHTML(campaign) +
          '<div class="campaign-title-block">' +
            '<div class="flex flex-wrap items-center gap-2">' + badges + '</div>' +
            '<h1>' + esc(campaign.title) + '</h1>' +
            '<p class="mt-3 max-w-[62ch] text-[13.5px] leading-relaxed text-muted">' + esc(campaign.summary) + '</p>' +
            '<div class="campaign-sub">' +
              '<span><i data-lucide="map-pin"></i> ' + esc(campaign.location) + '</span>' +
              '<span><i data-lucide="user-round"></i> ' + esc(campaign.beneficiary) + '</span>' +
              '<span><i data-lucide="calendar-clock"></i> ' + (Store.isEnded(campaign) ? "Ended " + esc(endsLabel(campaign)) : "Ends " + esc(endsLabel(campaign))) + '</span>' +
              '<span><i data-lucide="users-round"></i> ' + Store.number(campaign.supporters) + ' supporters</span>' +
            '</div>' +
          '</div>' +
          statusBanner(campaign) +
          '<div class="organiser-card">' +
            '<img src="' + esc(campaign.organiser.avatar) + '" alt="" width="42" height="42" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/avatar.svg\'">' +
            '<div><p class="org-name">' + esc(campaign.organiser.name) + ' <span class="verified"><i data-lucide="badge-check"></i> Verified</span></p><p class="org-rel">' + esc(campaign.organiser.relation) + ' · Campaign organiser</p></div>' +
            '<span class="org-docs"><i data-lucide="file-check-2"></i> Documents checked</span>' +
          '</div>' +
          '<div class="tabs" role="tablist" aria-label="Campaign details">' +
            tabs.map(function (tab) {
              return '<button type="button" class="tab-btn" role="tab" id="tab-' + tab.id + '" aria-controls="panel-' + tab.id + '" aria-selected="' + (tab.id === selected) + '" tabindex="' + (tab.id === selected ? 0 : -1) + '">' + tab.label + '</button>';
            }).join("") +
          '</div>' +
          '<div id="panel-story" class="tab-panel' + (selected === "story" ? " is-active" : "") + '" role="tabpanel" aria-labelledby="tab-story" tabindex="0">' +
            '<div class="rich-text">' + campaign.story.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div>' +
            '<div class="doc-note mt-6"><i data-lucide="shield-check"></i><p>' + esc(campaign.documentsNote) + ' <button type="button" class="underline decoration-line underline-offset-2 hover:text-ink" data-tab-link="documents">See the verification tab</button>.</p></div>' +
          '</div>' +
          '<div id="panel-budget" class="tab-panel' + (selected === "budget" ? " is-active" : "") + '" role="tabpanel" aria-labelledby="tab-budget" tabindex="0">' + budgetHTML(campaign) + '</div>' +
          '<div id="panel-updates" class="tab-panel' + (selected === "updates" ? " is-active" : "") + '" role="tabpanel" aria-labelledby="tab-updates" tabindex="0">' + updatesHTML(campaign) + '</div>' +
          '<div id="panel-supporters" class="tab-panel' + (selected === "supporters" ? " is-active" : "") + '" role="tabpanel" aria-labelledby="tab-supporters" tabindex="0">' + supportersHTML(campaign) + '</div>' +
          '<div id="panel-documents" class="tab-panel' + (selected === "documents" ? " is-active" : "") + '" role="tabpanel" aria-labelledby="tab-documents" tabindex="0">' + documentsHTML(campaign) + '</div>' +
          relatedSection(campaign) +
          recentSection(campaign) +
        '</div>' +
        sideHTML(campaign) +
      '</div>' +
      mobileBarHTML(campaign);

    Store.icons();
    Store.hydrateImages(app);
    Store.watchReveal();
    animateRing();
    animateBars(app);
    bindAll(campaign);
    startCountdown();
    if (!Store.isEnded(campaign)) updateTotals();

    if (Store.isFunded(campaign) && !Store.isEnded(campaign)) {
      setTimeout(function () { Store.confetti(); }, 750);
    }
  }

  function startCountdown() {
    var el = document.getElementById("campaign-countdown");
    if (!el) return;
    var label = el.querySelector("span");
    var ends = new Date(el.getAttribute("data-ends")).getTime();
    if (!label || !isFinite(ends)) return;
    function tick() {
      var diff = ends - Date.now();
      if (diff <= 0) {
        label.textContent = "Time is up";
        el.classList.remove("is-urgent");
        return;
      }
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor(diff / 3600000) % 24;
      var minutes = Math.floor(diff / 60000) % 60;
      if (days > 0) label.textContent = days + "d " + hours + "h left";
      else if (hours > 0) label.textContent = hours + "h " + minutes + "m left";
      else label.textContent = Math.max(1, minutes) + "m left";
    }
    tick();
    var timer = setInterval(tick, 30000);
    window.addEventListener("pagehide", function () { clearInterval(timer); }, { once: true });
  }

  function animateRing() {
    var rings = document.querySelectorAll("[data-ring-target]");
    if (!rings.length) return;
    function run() {
      rings.forEach(function (circle) {
        circle.style.strokeDashoffset = circle.getAttribute("data-ring-target");
      });
    }
    if (Store.reduceMotion() || !("IntersectionObserver" in window)) {
      run();
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          requestAnimationFrame(function () { requestAnimationFrame(run); });
          io.disconnect();
        }
      });
    }, { threshold: 0.25 });
    var wrap = rings[0].closest(".ring");
    if (wrap) io.observe(wrap);
    else run();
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

  /* ----------------------------------------------------------------- totals */
  function updateTotals() {
    var input = document.getElementById("side-amount");
    var raw = input ? Number(input.value) : Number(state.amount);
    if (!isFinite(raw) || raw < 0) raw = 0;
    var tip = Math.round(raw * state.tip / 100);
    var total = raw + tip;
    var totalEl = document.getElementById("side-total");
    var noteEl = document.getElementById("side-tip-note");
    var ctaAmount = document.getElementById("cta-amount");
    var mobile = document.getElementById("mobile-amount");
    if (totalEl) totalEl.textContent = Store.money(total);
    if (noteEl) noteEl.textContent = state.tip ? "· " + state.tip + "% tip (" + Store.money(tip) + ")" : "· no tip";
    if (ctaAmount) ctaAmount.textContent = Store.money(total);
    if (mobile) mobile.textContent = Store.money(total);
    document.querySelectorAll("[data-amount-chip]").forEach(function (btn) {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-amount-chip")) === Math.round(raw));
    });
    document.querySelectorAll("[data-tip]").forEach(function (btn) {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-tip")) === state.tip);
    });
  }

  function commitAmount() {
    var input = document.getElementById("side-amount");
    if (!input) return;
    var min = window.CONFIG.minContribution || 100;
    var value = Math.round(Number(input.value));
    if (!isFinite(value) || value < min) value = min;
    state.amount = value;
    input.value = value;
    state.tip = Number(document.querySelector("[data-tip].is-active") ? document.querySelector("[data-tip].is-active").getAttribute("data-tip") : state.tip);
    updateTotals();
  }

  /* ------------------------------------------------------------- interactions */
  function bindAll(campaign) {
    var appEl = document.getElementById("campaign-app");

    /* gallery + hover magnifier */
    appEl.querySelectorAll("[data-gallery-thumb]").forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        var i = Number(thumb.getAttribute("data-gallery-thumb"));
        state.gallery = i;
        var main = document.getElementById("gallery-main-img");
        var photos = campaign.gallery && campaign.gallery.length ? campaign.gallery : [campaign.cover];
        if (main) main.src = photos[i];
        appEl.querySelectorAll("[data-gallery-thumb]").forEach(function (t) {
          t.setAttribute("aria-current", String(Number(t.getAttribute("data-gallery-thumb")) === i));
        });
      });
    });
    var mainBtn = appEl.querySelector("[data-gallery-open]");
    if (mainBtn) mainBtn.addEventListener("click", function () { openLightbox(state.gallery, mainBtn); });

    var lens = document.getElementById("gallery-lens");
    if (lens && mainBtn && Store.finePointer() && !Store.reduceMotion()) {
      var moveLens = function (e) {
        if (e.pointerType === "touch") return;
        var img = document.getElementById("gallery-main-img");
        if (!img) return;
        var rect = mainBtn.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var lensSize = 148;
        var scale = 2.15;
        lens.style.left = (x - lensSize / 2) + "px";
        lens.style.top = (y - lensSize / 2) + "px";
        lens.style.backgroundImage = 'url("' + (img.currentSrc || img.src) + '")';
        lens.style.backgroundSize = (rect.width * scale) + "px " + (rect.height * scale) + "px";
        lens.style.backgroundPosition = (-(x * scale) + lensSize / 2) + "px " + (-(y * scale) + lensSize / 2) + "px";
      };
      mainBtn.addEventListener("pointermove", moveLens);
      mainBtn.addEventListener("pointerenter", moveLens);
    }

    /* tabs */
    var tabButtons = appEl.querySelectorAll('[role="tab"]');
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectTab(btn.getAttribute("aria-controls").replace("panel-", ""));
      });
      btn.addEventListener("keydown", function (e) {
        var list = Array.prototype.slice.call(tabButtons);
        var i = list.indexOf(btn);
        var next = null;
        if (e.key === "ArrowRight") next = list[(i + 1) % list.length];
        if (e.key === "ArrowLeft") next = list[(i - 1 + list.length) % list.length];
        if (e.key === "Home") next = list[0];
        if (e.key === "End") next = list[list.length - 1];
        if (next) { e.preventDefault(); next.focus(); selectTab(next.getAttribute("aria-controls").replace("panel-", "")); }
      });
    });
    appEl.addEventListener("click", function (e) {
      var link = e.target.closest("[data-tab-link]");
      if (link) {
        e.preventDefault();
        selectTab(link.getAttribute("data-tab-link"));
        var tabs = appEl.querySelector(".tabs");
        if (tabs) tabs.scrollIntoView({ behavior: Store.reduceMotion() ? "auto" : "smooth", block: "start" });
        return;
      }
      if (e.target.closest("[data-clear-recent]")) {
        e.preventDefault();
        Store.clearRecent();
        var section = e.target.closest("section");
        if (section) section.remove();
        Store.toast("Recently viewed cleared");
      }
    });

    /* amounts */
    var input = document.getElementById("side-amount");
    appEl.querySelectorAll("[data-amount-chip]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.amount = Number(btn.getAttribute("data-amount-chip"));
        if (input) input.value = state.amount;
        updateTotals();
      });
    });
    if (input) {
      input.addEventListener("input", updateTotals);
      input.addEventListener("change", commitAmount);
    }
    appEl.querySelectorAll("[data-tip]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.tip = Number(btn.getAttribute("data-tip"));
        Store.setTip(state.tip);
        updateTotals();
      });
    });

    var contribute = document.getElementById("contribute-now");
    if (contribute) contribute.addEventListener("click", function () { goContribute(campaign); });
    var mobileContribute = document.getElementById("mobile-contribute");
    if (mobileContribute) mobileContribute.addEventListener("click", function () { goContribute(campaign); });
    var addBag = document.getElementById("add-to-bag");
    if (addBag) addBag.addEventListener("click", function () {
      commitAmount();
      if (Store.add(campaign.id, state.amount)) {
        Store.flyToBag(document.getElementById("gallery-main-img"));
        if (!addBag.dataset.label) addBag.dataset.label = addBag.innerHTML;
        addBag.innerHTML = '<i data-lucide="check"></i> Added to bag';
        Store.icons();
        setTimeout(function () {
          addBag.innerHTML = addBag.dataset.label;
          Store.icons();
        }, 1700);
      }
    });

    /* share */
    appEl.querySelectorAll("[data-share]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var kind = btn.getAttribute("data-share");
        var url = window.location.href.split("#")[0];
        if (kind === "copy") Store.copy(url, btn);
        if (kind === "whatsapp") {
          var waWin = window.open(Store.wa('I am supporting "' + campaign.title + '" on Shokti.\n' + url + "\n\nVerified documents and receipts are on the campaign page."), "_blank");
          if (waWin) waWin.opener = null;
        }
        if (kind === "facebook") {
          var fbWin = window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url), "_blank");
          if (fbWin) fbWin.opener = null;
        }
      });
    });

    /* lightbox */
    bindLightbox(campaign);
  }

  function selectTab(name) {
    document.querySelectorAll('[role="tab"]').forEach(function (btn) {
      var active = btn.getAttribute("aria-controls") === "panel-" + name;
      btn.setAttribute("aria-selected", String(active));
      btn.setAttribute("tabindex", active ? "0" : "-1");
    });
    document.querySelectorAll(".tab-panel").forEach(function (panel) {
      panel.classList.toggle("is-active", panel.id === "panel-" + name);
    });
    try { history.replaceState(null, "", "#" + name); } catch (err) { window.location.hash = name; }
  }

  function goContribute(campaign) {
    commitAmount();
    if (!Store.add(campaign.id, state.amount)) return;
    window.location.href = "/contribute?tip=" + state.tip;
  }

  /* ----------------------------------------------------------------- lightbox */
  function photos(campaign) {
    return campaign.gallery && campaign.gallery.length ? campaign.gallery : [campaign.cover];
  }
  function renderLightbox(campaign) {
    var list = photos(campaign);
    var img = document.getElementById("lightbox-img");
    var count = document.getElementById("lightbox-count");
    if (img) {
      img.src = list[lightboxIndex];
      img.alt = campaign.title + " — campaign photo " + (lightboxIndex + 1);
    }
    if (count) count.textContent = (lightboxIndex + 1) + " / " + list.length;
  }
  function openLightbox(index, trigger) {
    var box = document.getElementById("lightbox");
    if (!box) return;
    lightboxIndex = index || 0;
    lightboxTrigger = trigger || null;
    renderLightbox(c);
    box.classList.add("is-open");
    box.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    var close = document.getElementById("lightbox-close");
    if (close) close.focus({ preventScroll: true });
  }
  function closeLightbox() {
    var box = document.getElementById("lightbox");
    if (!box) return;
    box.classList.remove("is-open");
    box.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lightboxTrigger) lightboxTrigger.focus({ preventScroll: true });
  }
  function moveLightbox(dir) {
    var list = photos(c);
    lightboxIndex = (lightboxIndex + dir + list.length) % list.length;
    renderLightbox(c);
  }
  function bindLightbox(campaign) {
    var box = document.getElementById("lightbox");
    if (!box) return;
    var close = document.getElementById("lightbox-close");
    var prev = document.getElementById("lightbox-prev");
    var next = document.getElementById("lightbox-next");
    if (close) close.addEventListener("click", closeLightbox);
    if (prev) prev.addEventListener("click", function () { moveLightbox(-1); });
    if (next) next.addEventListener("click", function () { moveLightbox(1); });
    box.addEventListener("click", function (e) {
      if (e.target === box) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") { e.preventDefault(); closeLightbox(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); moveLightbox(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); moveLightbox(1); }
      if (e.key === "Tab") {
        var items = [close, prev, next].filter(Boolean);
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var startX = null;
    box.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    box.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 45) moveLightbox(dx < 0 ? 1 : -1);
    });
  }

  /* ------------------------------------------------------------------ not found */
  function renderNotFound() {
    document.body.classList.remove("has-mobile-bar");
    var bubble = document.getElementById("wa-bubble");
    if (bubble) bubble.classList.remove("compact");
    var list = Store.campaigns().filter(function (x) { return !Store.isEnded(x); }).slice(0, 3);
    app.innerHTML = '' +
      '<div class="page-empty">' +
        '<span class="pe-icon"><i data-lucide="unlink" class="h-7 w-7"></i></span>' +
        '<h1>This campaign has moved.</h1>' +
        '<p>The link may be old, or the campaign may have been removed. Nothing has been charged.</p>' +
        '<div class="mt-6 flex flex-wrap justify-center gap-2">' +
          '<a href="/#explore" class="btn btn-primary">Explore live campaigns <i data-lucide="arrow-right"></i></a>' +
          '<a href="/start" class="btn btn-ghost">Start a campaign</a>' +
        '</div>' +
      '</div>' +
      '<section class="mt-12" aria-labelledby="suggest-title">' +
        '<h2 id="suggest-title" class="text-[11px] font-bold uppercase tracking-[.14em] text-muted">A few campaigns that are live now</h2>' +
        '<div class="grid-campaigns mt-4">' + list.map(relatedCard).join("") + '</div>' +
      '</section>';
    Store.icons();
    Store.hydrateImages(app);
    animateBars(app);
    if (crumb) {
      crumb.innerHTML = '<a href="/">Home</a><i data-lucide="chevron-right"></i><a href="/#explore">Explore</a><i data-lucide="chevron-right"></i><span>Not found</span>';
      Store.icons();
    }
  }

  /* -------------------------------------------------------------------- boot */
  if (!c) {
    renderNotFound();
  } else {
    renderCampaign(c);
  }

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
