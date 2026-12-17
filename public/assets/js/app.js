/* ==========================================================================
   VELVET BLUSH — landing page
   Renders the menu, packages, offers, stylists, gallery, reviews and FAQ,
   then wires the 3D hero, tabs, search, filters and comparison sliders.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.DATA || {};
  var Store = window.Store;
  if (!Store) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var money = Store.money;
  var esc = Store.esc;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hover = window.matchMedia("(hover: hover)");

  var state = { tab: "hair", query: "", sort: "recommended", shown: 6 };
  var perPage = 6;

  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons();
  }

  function afterRender(scope) {
    Store.initImages(scope || document);
    Store.reveal(scope || document);
    Store.syncAddButtons();
    icons();
  }

  function price(item) {
    return (item.priceFrom ? '<span class="text-[9.5px] font-semibold uppercase tracking-[.1em] text-muted">from </span>' : "") + money(item.price);
  }

  function categoryNameOf(id) {
    var found = (DATA.categories || []).filter(function (c) { return c.id === id; })[0];
    return found ? found.name : id;
  }

  function catCount(id) {
    return (DATA.services || []).filter(function (s) { return s.category === id; }).length;
  }

  function reviewsFor(id) {
    return (DATA.services || []).filter(function (s) { return s.category === id && s.popular; });
  }

  /* ------------------------------------------------------------------------
     Categories — 3D flip cards
     ------------------------------------------------------------------------ */
  function renderCategories() {
    var grid = $("#category-grid");
    if (!grid) return;

    grid.innerHTML = (DATA.categories || []).map(function (cat) {
      var count = catCount(cat.id);
      var tops = reviewsFor(cat.id);
      if (tops.length < 3) {
        tops = tops.concat((DATA.services || []).filter(function (s) {
          return s.category === cat.id && tops.indexOf(s) === -1;
        })).slice(0, 3);
      }
      tops = tops.slice(0, 3);

      return '' +
        '<article class="flip-card snap-start" data-flip tabindex="0" aria-expanded="false" aria-label="' + esc(cat.name) + ' services. Activate to see details.">' +
          '<div class="flip-inner">' +
            '<div class="flip-face flip-front">' +
              '<img src="' + esc(cat.img) + '" alt="' + esc(cat.name) + ' services at Velvet Blush" width="720" height="900" loading="lazy" class="img-fade" onerror="this.onerror=null;this.src=\'' + esc(cat.fallback) + '\'">' +
              '<span class="flip-tap-hint"><i data-lucide="refresh-cw" class="h-3 w-3"></i>Tap for details</span>' +
              '<div class="flip-caption p-5 sm:p-6">' +
                '<div class="flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[.18em]">' +
                  '<i data-lucide="' + esc(cat.icon) + '" class="h-3.5 w-3.5 text-accent"></i>' + count + ' rituals' +
                '</div>' +
                '<h3 class="display mt-1 text-[32px] leading-none sm:text-[36px]">' + esc(cat.name) + '</h3>' +
                '<p class="mt-1.5 text-[11px] font-medium">' + esc(cat.label) + ' · from ' + money(cat.from) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="flip-face flip-back">' +
              '<div>' +
                '<p class="eyebrow" style="font-size:.55rem">' + esc(cat.name) + '</p>' +
                '<h3 class="display mt-1 text-[27px] leading-tight">' + esc(cat.label) + '</h3>' +
                '<p class="mt-2 text-[11.5px] leading-relaxed text-muted">' + esc(cat.blurb) + '</p>' +
                '<ul class="mt-4 space-y-2 border-t border-line pt-3">' +
                  tops.map(function (s) {
                    return '<li class="flex items-baseline justify-between gap-3 text-[11px]"><span>' + esc(s.name) + '</span><span class="shrink-0 font-semibold">' + money(s.price) + '</span></li>';
                  }).join('') +
                '</ul>' +
              '</div>' +
              '<a href="#services" data-tab-link="' + esc(cat.id) + '" class="btn btn-outline btn-sm mt-4 w-full">Explore ' + esc(cat.name) + ' <i data-lucide="arrow-right"></i></a>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join('');

    afterRender(grid);
  }

  /* ------------------------------------------------------------------------
     Tabs
     ------------------------------------------------------------------------ */
  function renderTabs() {
    var tabs = $("#menu-tabs");
    if (!tabs) return;
    tabs.innerHTML = (DATA.categories || []).map(function (cat, i) {
      return '<button type="button" role="tab" id="tab-' + esc(cat.id) + '" aria-controls="service-list" aria-selected="' + (i === 0 ? "true" : "false") + '" tabindex="' + (i === 0 ? "0" : "-1") + '" data-tab="' + esc(cat.id) + '" class="menu-tab">' +
        esc(cat.name) +
        '<span class="ml-1.5 text-[9px] font-bold opacity-60">' + catCount(cat.id) + '</span>' +
      '</button>';
    }).join('');
    icons();
  }

  function syncTabs() {
    $$("#menu-tabs [role=tab]").forEach(function (btn) {
      var active = btn.getAttribute("data-tab") === state.tab;
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.setAttribute("tabindex", active ? "0" : "-1");
    });
    var list = $("#service-list");
    if (list) list.setAttribute("aria-labelledby", "tab-" + state.tab);
  }

  function setTab(id, keepQuery) {
    if (!id || !(DATA.categories || []).some(function (c) { return c.id === id; })) return;
    state.tab = id;
    state.shown = perPage;
    if (!keepQuery) {
      state.query = "";
      var input = $("#menu-search");
      if (input) input.value = "";
    }
    syncTabs();
    renderServices();
  }

  /* ------------------------------------------------------------------------
     Services menu
     ------------------------------------------------------------------------ */
  function matches(item, query) {
    var hay = [
      item.name, item.description, item.gender, categoryNameOf(item.category), item.category
    ].join(" ").toLowerCase();
    return hay.indexOf(query) > -1;
  }

  function serviceRow(item) {
    return '' +
      '<article class="service-row group" data-service="' + esc(item.id) + '">' +
        '<div class="min-w-0">' +
          '<div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">' +
            '<h3 class="service-name font-display text-[19px] leading-tight sm:text-[21px]">' + esc(item.name) + '</h3>' +
            '<span class="leader hidden sm:block"></span>' +
            '<span class="shrink-0 pl-1 font-display text-[20px] leading-none sm:text-[22px]">' + price(item) + '</span>' +
          '</div>' +
          '<p class="mt-1.5 max-w-[62ch] text-[11.5px] leading-relaxed text-muted">' + esc(item.description) + '</p>' +
          '<div class="mt-2.5 flex flex-wrap items-center gap-1.5">' +
            '<span class="duration-chip"><i data-lucide="clock-3" class="h-3 w-3"></i>' + Store.duration(item.durationMin) + '</span>' +
            (item.gender !== "Unisex" ? '<span class="duration-chip">' + esc(item.gender) + '</span>' : '') +
            (item.homeService ? '<span class="duration-chip"><i data-lucide="house" class="h-3 w-3"></i>Home available</span>' : '') +
            (item.popular ? '<span class="badge badge-gold">Most loved</span>' : '') +
          '</div>' +
        '</div>' +
        '<button type="button" data-add="' + esc(item.id) + '" aria-label="Add ' + esc(item.name) + ' to your booking bag" class="add-service mt-0.5 group-hover:border-primary/50">' +
          '<i data-lucide="plus"></i><span class="hidden sm:inline">Add</span>' +
        '</button>' +
      '</article>';
  }

  function renderServices() {
    var list = $("#service-list");
    if (!list) return;
    var query = state.query.trim().toLowerCase();

    var pool = (DATA.services || []).slice();
    if (query) {
      pool = pool.filter(function (item) { return matches(item, query); });
    } else {
      pool = pool.filter(function (item) { return item.category === state.tab; });
    }

    if (state.sort === "price-asc") pool.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "price-desc") pool.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "duration") pool.sort(function (a, b) { return a.durationMin - b.durationMin; });
    else pool.sort(function (a, b) { return Number(!!b.popular) - Number(!!a.popular); });

    var visible = pool.slice(0, state.shown);
    list.innerHTML = visible.map(serviceRow).join('');

    var empty = $("#menu-empty");
    if (empty) empty.classList.toggle("hidden", pool.length > 0);

    var countEl = $("#menu-count");
    if (countEl) {
      if (query) {
        countEl.textContent = pool.length + (pool.length === 1 ? " result" : " results") + " for “" + state.query + "” across the menu";
      } else {
        countEl.textContent = pool.length + (pool.length === 1 ? " service" : " services") + " in " + categoryNameOf(state.tab);
      }
    }

    var showMore = $("#show-more");
    if (showMore) {
      var remaining = pool.length - visible.length;
      showMore.classList.toggle("hidden", remaining <= 0);
      if (remaining > 0) {
        showMore.innerHTML = 'Show ' + Math.min(remaining, perPage) + ' more' + (remaining > perPage ? '' : ' service' + (remaining === 1 ? '' : 's')) + ' <i data-lucide="chevron-down"></i>';
      }
    }

    var chip = $("#menu-query-chip");
    var chipText = $("#menu-query-text");
    if (chip) chip.classList.toggle("hidden", !query);
    chip.classList.toggle("inline-flex", !!query);
    if (chipText) chipText.textContent = state.query;

    var reset = $("#menu-reset");
    if (reset) reset.classList.toggle("opacity-40", !query && state.tab === "hair" && state.sort === "recommended");

    afterRender(list);
  }

  /* ------------------------------------------------------------------------
     Packages & memberships
     ------------------------------------------------------------------------ */
  function packageCard(pkg, index) {
    var featured = index === 0;
    var includes = (pkg.serviceIds || []).length;
    var href = pkg.type === "Bridal" ? "/bridal" : Store.waURL("Hi, I would like to ask about the " + pkg.name + " package at Velvet Blush.");
    var linkLabel = pkg.type === "Bridal" ? "See what is included" : "Ask about this package";

    return '' +
      '<article class="group overflow-hidden rounded-[20px] border border-line bg-surface shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift ' + (featured ? "sm:col-span-2 lg:col-span-2 lg:grid lg:grid-cols-[.94fr_1.06fr]" : "") + '">' +
        '<div class="relative ' + (featured ? "h-[260px] lg:h-full lg:min-h-[360px]" : "h-[220px]") + ' overflow-hidden bg-surface2">' +
          '<img src="' + esc(pkg.img) + '" alt="' + esc(pkg.name) + ' package at Velvet Blush" width="900" height="700" loading="lazy" class="img-fade h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" onerror="this.onerror=null;this.src=\'' + esc(pkg.fallback) + '\'">' +
          '<span class="absolute left-3 top-3 badge badge-dark">' + esc(pkg.badge || pkg.type) + '</span>' +
          '<span class="absolute bottom-3 right-3 rounded-full bg-black/35 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[.12em] text-white backdrop-blur">' + esc(pkg.type) + '</span>' +
        '</div>' +
        '<div class="flex flex-col p-5 ' + (featured ? "sm:p-7 lg:p-8" : "") + '">' +
          '<p class="eyebrow" style="font-size:.55rem">' + esc(pkg.type) + ' package</p>' +
          '<h3 class="display mt-1.5 ' + (featured ? "text-[32px] sm:text-[38px]" : "text-[27px]") + ' leading-none">' + esc(pkg.name) + '</h3>' +
          '<p class="mt-2.5 max-w-[46ch] text-[11.5px] leading-relaxed text-muted">' + esc(pkg.blurb) + '</p>' +
          '<div class="mt-4 flex flex-wrap items-center gap-1.5">' +
            '<span class="duration-chip"><i data-lucide="clock-3" class="h-3 w-3"></i>' + Store.duration(pkg.durationMin) + '</span>' +
            '<span class="duration-chip">' + includes + ' treatments</span>' +
          '</div>' +
          (pkg.note ? '<p class="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-muted"><i data-lucide="info" class="mt-0.5 h-3 w-3 shrink-0 text-gold"></i>' + esc(pkg.note) + '</p>' : '') +
          '<div class="mt-auto flex items-end justify-between gap-4 border-t border-line pt-4 ' + (featured ? "mt-6" : "mt-5") + '">' +
            '<div>' +
              '<span class="text-[10.5px] text-muted line-through">' + money(pkg.oldPrice) + '</span>' +
              '<p class="display text-[28px] leading-none">' + money(pkg.price) + '</p>' +
            '</div>' +
            '<button type="button" data-add="' + esc(pkg.id) + '" aria-label="Add ' + esc(pkg.name) + ' to your booking bag" class="add-service"><i data-lucide="plus"></i><span class="hidden sm:inline">Add</span></button>' +
          '</div>' +
          '<a href="' + esc(href) + '"' + (href.indexOf("http") === 0 ? ' target="_blank" rel="noopener"' : "") + ' class="link-line mt-4 text-[10.5px]">' + linkLabel + ' <i data-lucide="arrow-up-right" class="h-3 w-3"></i></a>' +
        '</div>' +
      '</article>';
  }

  function renderPackages() {
    var grid = $("#package-grid");
    if (!grid) return;
    grid.innerHTML = (DATA.packages || []).map(packageCard).join('');
    afterRender(grid);
  }

  function membershipCard(mem, index) {
    var href = Store.waURL("Hi, I would like to know more about the " + mem.name + " membership at Velvet Blush.");
    return '' +
      '<article class="relative flex flex-col rounded-[20px] border p-6 ' + (mem.popular ? "border-primary bg-primary/[.045] shadow-glow lg:-translate-y-2" : "border-line bg-surface") + '">' +
        (mem.popular ? '<span class="absolute -top-3 left-6 badge badge-primary">Most chosen</span>' : '') +
        '<div class="flex items-start justify-between gap-3">' +
          '<div><h3 class="display text-[26px] leading-none">' + esc(mem.name) + '</h3><p class="mt-1.5 text-[10px] font-bold uppercase tracking-[.14em] text-muted">Monthly club</p></div>' +
          '<span class="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-primary"><i data-lucide="' + (index === 2 ? "crown" : "gem") + '" class="h-4 w-4"></i></span>' +
        '</div>' +
        '<div class="mt-4 flex items-baseline gap-2">' +
          '<span class="display text-[30px]">' + money(mem.price) + '</span>' +
          '<span class="text-[10.5px] text-muted">/ ' + esc(mem.period) + '</span>' +
          '<span class="ml-auto text-[10.5px] text-muted line-through">' + money(mem.oldPrice) + '</span>' +
        '</div>' +
        '<ul class="mt-5 space-y-2.5 border-t border-line pt-4">' +
          mem.perks.map(function (perk) {
            return '<li class="flex gap-2 text-[11px] leading-relaxed text-muted"><i data-lucide="check" class="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok"></i>' + esc(perk) + '</li>';
          }).join('') +
        '</ul>' +
        '<a href="' + esc(href) + '" target="_blank" rel="noopener" class="btn ' + (mem.popular ? "btn-primary" : "btn-outline") + ' btn-sm mt-6 w-full">Ask about this club <i data-lucide="arrow-up-right"></i></a>' +
      '</article>';
  }

  function renderMemberships() {
    var grid = $("#membership-grid");
    if (!grid) return;
    grid.innerHTML = (DATA.memberships || []).map(membershipCard).join('');
    afterRender(grid);
  }

  /* ------------------------------------------------------------------------
     Offers
     ------------------------------------------------------------------------ */
  function offerCard(offer) {
    var href = Store.waURL("Hi, I would like to claim the " + offer.title + " offer (" + offer.code + ") at Velvet Blush.");
    return '' +
      '<article class="offer-card p-5 sm:p-6">' +
        '<div class="flex items-start justify-between gap-3">' +
          '<div><p class="text-[9px] font-extrabold uppercase tracking-[.16em] text-white/65">' + esc(offer.tag) + '</p>' +
          '<h3 class="display mt-1 text-[23px] leading-tight text-white">' + esc(offer.title) + '</h3></div>' +
          '<span class="shrink-0 rounded-full border border-accent/40 px-2.5 py-1 text-[9px] font-extrabold tracking-[.1em] text-accent">' + esc(offer.code) + '</span>' +
        '</div>' +
        '<p class="mt-2.5 text-[11.5px] leading-relaxed text-white/60">' + esc(offer.text) + '</p>' +
        '<div class="mt-4 flex items-center justify-between gap-3">' +
          '<a href="' + esc(href) + '" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 text-[9.5px] font-extrabold uppercase tracking-[.14em] text-accent transition hover:text-white">Claim on WhatsApp <i data-lucide="arrow-up-right" class="h-3.5 w-3.5"></i></a>' +
          '<span class="text-[9px] text-white/55">T&amp;Cs apply</span>' +
        '</div>' +
      '</article>';
  }

  function renderOffers() {
    var list = $("#offer-list");
    if (!list) return;
    list.innerHTML = (DATA.offers || []).map(offerCard).join('');
    afterRender(list);
  }

  function offerDeadline() {
    if (window.CONFIG && window.CONFIG.offersEnd) {
      var parsed = new Date(window.CONFIG.offersEnd);
      if (!isNaN(parsed.getTime()) && parsed.getTime() > Date.now()) return parsed;
    }
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  }

  function tickCountdown() {
    var deadline = offerDeadline();
    var diff = Math.max(0, deadline.getTime() - Date.now());
    var days = Math.floor(diff / 864e5);
    var hours = Math.floor((diff % 864e5) / 36e5);
    var mins = Math.floor((diff % 36e5) / 6e4);
    var secs = Math.floor((diff % 6e4) / 1000);
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var d = $("#offer-d"), h = $("#offer-h"), m = $("#offer-m"), s = $("#offer-s");
    if (d) d.textContent = pad(days);
    if (h) h.textContent = pad(hours);
    if (m) m.textContent = pad(mins);
    if (s) s.textContent = pad(secs);
  }

  /* ------------------------------------------------------------------------
     Stylists
     ------------------------------------------------------------------------ */
  function renderStylists() {
    var grid = $("#stylist-grid");
    if (!grid) return;
    grid.innerHTML = (DATA.stylists || []).map(function (person) {
      return '' +
        '<article class="stylist-card group snap-start">' +
          '<div class="relative">' +
            '<div class="portrait aspect-[4/5]">' +
              '<img src="' + esc(person.photo) + '" alt="' + esc(person.name) + ', ' + esc(person.role) + ' at Velvet Blush" width="520" height="640" loading="lazy" class="img-fade" onerror="this.onerror=null;this.src=\'' + esc(person.fallback) + '\'">' +
            '</div>' +
            '<span class="absolute right-3 top-3 badge badge-dark">★ ' + esc(person.rating.toFixed(1)) + '</span>' +
          '</div>' +
          '<div class="mt-3.5">' +
            '<div class="flex items-start justify-between gap-3">' +
              '<div><h3 class="display text-[25px] leading-none">' + esc(person.name) + '</h3><p class="mt-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-primary">' + esc(person.role) + '</p></div>' +
              '<span class="shrink-0 text-[9px] text-muted">Since ' + esc(person.since) + '</span>' +
            '</div>' +
            '<div class="mt-2.5 flex flex-wrap gap-1">' +
              person.specialities.map(function (sp) { return '<span class="duration-chip">' + esc(sp) + '</span>'; }).join('') +
            '</div>' +
            '<p class="mt-2.5 text-[10.5px] leading-relaxed text-muted">' + esc(person.bio) + '</p>' +
            '<p class="mt-2 flex items-center gap-1.5 text-[9.5px] text-muted"><i data-lucide="calendar-days" class="h-3 w-3"></i>Works ' + person.days.join(" · ") + '</p>' +
            '<a href="/booking?stylist=' + encodeURIComponent(person.id) + '" class="link-line mt-3 text-[10.5px]">Book with ' + esc(person.name.split(" ")[0]) + ' <i data-lucide="arrow-right" class="h-3 w-3"></i></a>' +
          '</div>' +
        '</article>';
    }).join('');
    afterRender(grid);
  }

  /* ------------------------------------------------------------------------
     Before / after
     ------------------------------------------------------------------------ */
  function renderTransforms() {
    var list = $("#compare-list");
    if (!list) return;
    list.innerHTML = (DATA.transforms || []).map(function (item) {
      return '' +
        '<article>' +
          '<div class="compare aspect-[4/3]" data-compare>' +
            '<img class="after" src="' + esc(item.img) + '" alt="' + esc(item.title) + ' result at Velvet Blush" width="1200" height="800" loading="lazy" onerror="this.onerror=null;this.src=\'' + esc(item.fallback) + '\'">' +
            '<div class="before"><img src="' + esc(item.img) + '" alt="" width="1200" height="800" loading="lazy" onerror="this.onerror=null;this.src=\'' + esc(item.fallback) + '\'"></div>' +
            '<span class="tag tag-l">Before</span>' +
            '<span class="tag tag-r">After</span>' +
            '<span class="divider"></span>' +
            '<input type="range" min="0" max="100" value="50" step="1" data-compare-range aria-label="Compare before and after: ' + esc(item.title) + '">' +
          '</div>' +
          '<div class="mt-3 flex items-start justify-between gap-3">' +
            '<div><h3 class="display text-[21px] leading-none">' + esc(item.title) + '</h3><p class="mt-1.5 text-[10px] text-muted">' + esc(item.meta) + '</p></div>' +
            '<p class="max-w-[17ch] text-right text-[9.5px] leading-relaxed text-muted">' + esc(item.note) + '</p>' +
          '</div>' +
        '</article>';
    }).join('');
    afterRender(list);
  }

  /* ------------------------------------------------------------------------
     Instagram strip
     ------------------------------------------------------------------------ */
  function renderInstagram() {
    var strip = $("#ig-strip");
    if (!strip) return;
    strip.innerHTML = (DATA.gallery || []).slice(0, 8).map(function (item) {
      return '' +
        '<a href="https://www.instagram.com/" data-social="instagram" target="_blank" rel="noopener" class="tile" aria-label="Velvet Blush on Instagram: ' + esc(item.caption) + '">' +
          '<img src="' + esc(item.img) + '" alt="' + esc(item.caption) + '" width="900" height="1200" loading="lazy" class="img-fade" onerror="this.onerror=null;this.src=\'' + esc(item.fallback) + '\'">' +
          '<span class="tile-meta"><span class="block text-[8px] font-extrabold uppercase tracking-[.16em] text-accent">' + esc(item.tag) + '</span><span class="mt-1 block text-[10.5px] font-semibold leading-snug">' + esc(item.caption) + '</span></span>' +
        '</a>';
    }).join('');
    afterRender(strip);
  }

  /* ------------------------------------------------------------------------
     Reviews
     ------------------------------------------------------------------------ */
  var reviewIndex = 0;
  var reviews = DATA.reviews || [];
  var reviewsRendered = false;

  function starRow(rating) {
    var html = '<div class="stars" aria-label="Rated ' + rating + ' out of 5">';
    for (var i = 0; i < 5; i++) {
      html += '<i data-lucide="star" class="' + (i < rating ? "" : "opacity-25") + '"></i>';
    }
    return html + '</div>';
  }

  function renderReview(index, animate) {
    var feature = $("#review-feature");
    if (!feature || !reviews.length) return;
    reviewIndex = ((index % reviews.length) + reviews.length) % reviews.length;
    var r = reviews[reviewIndex];

    function paint() {
      feature.innerHTML = '' +
        starRow(r.rating) +
        '<blockquote class="mt-4"><p class="font-display text-[clamp(1.45rem,2.9vw,2.1rem)] leading-snug">“' + esc(r.quote) + '”</p></blockquote>' +
        '<div class="mt-6 flex items-center gap-3 border-t border-line pt-5">' +
          '<img src="' + esc(r.avatar) + '" alt="' + esc(r.name) + '" width="44" height="44" loading="lazy" class="h-11 w-11 rounded-full object-cover" onerror="this.onerror=null;this.src=&#39;assets/img/fallback-avatar.svg&#39;">' +
          '<div><p class="text-[12px] font-bold">' + esc(r.name) + '</p><p class="mt-0.5 text-[10px] text-muted">' + esc(r.area) + ' · ' + esc(r.service) + '</p></div>' +
          '<span class="ml-auto self-start text-[9px] text-muted">' + esc(r.date) + '</span>' +
        '</div>';
      var idx = $("#review-index");
      if (idx) idx.textContent = String(reviewIndex + 1).padStart(2, "0") + " / " + String(reviews.length).padStart(2, "0");
      renderDots();
      icons();
      feature.style.opacity = "1";
      feature.style.transform = "none";
    }

    var dots = $("#review-dots");
    if (dots) {
      dots.innerHTML = reviews.map(function (_, i) {
        return '<button type="button" data-review-dot="' + i + '" aria-label="Show review ' + (i + 1) + '" class="h-1.5 rounded-full transition-all ' + (i === reviewIndex ? "w-6 bg-primary" : "w-1.5 bg-line hover:bg-muted") + '"></button>';
      }).join('');
    }

    if (animate && !reduce.matches) {
      feature.style.transition = "opacity .28s ease, transform .28s ease";
      feature.style.opacity = "0";
      feature.style.transform = "translateY(7px)";
      setTimeout(paint, 160);
    } else {
      paint();
    }
  }

  function renderDots() {
    $$("#review-dots [data-review-dot]").forEach(function (dot, i) {
      var active = i === reviewIndex;
      dot.className = "h-1.5 rounded-full transition-all " + (active ? "w-6 bg-primary" : "w-1.5 bg-line hover:bg-muted");
    });
  }

  function reviewCard(r) {
    return '' +
      '<article class="rounded-[16px] border border-line bg-surface p-5">' +
        starRow(r.rating) +
        '<p class="mt-3 text-[11.5px] leading-relaxed text-muted">“' + esc(r.quote) + '”</p>' +
        '<div class="mt-4 flex items-center gap-2.5 border-t border-line pt-3.5">' +
          '<img src="' + esc(r.avatar) + '" alt="' + esc(r.name) + '" width="34" height="34" loading="lazy" class="h-8 w-8 rounded-full object-cover" onerror="this.onerror=null;this.src=&#39;assets/img/fallback-avatar.svg&#39;">' +
          '<div><p class="text-[11px] font-bold">' + esc(r.name) + '</p><p class="text-[9px] text-muted">' + esc(r.service) + '</p></div>' +
        '</div>' +
      '</article>';
  }

  function wireReviews() {
    renderReview(0, false);
    var prev = $("#review-prev"), next = $("#review-next");
    if (prev) prev.addEventListener("click", function () { renderReview(reviewIndex - 1, true); });
    if (next) next.addEventListener("click", function () { renderReview(reviewIndex + 1, true); });

    var dots = $("#review-dots");
    if (dots) dots.addEventListener("click", function (e) {
      var dot = e.target.closest("[data-review-dot]");
      if (dot) renderReview(Number(dot.getAttribute("data-review-dot")), true);
    });

    var load = $("#load-reviews");
    var grid = $("#review-grid");
    if (load && grid) {
      load.addEventListener("click", function () {
        if (!reviewsRendered) {
          grid.innerHTML = reviews.map(reviewCard).join('');
          reviewsRendered = true;
          afterRender(grid);
        }
        var open = grid.classList.toggle("hidden") === false;
        load.setAttribute("aria-expanded", open ? "true" : "false");
        load.innerHTML = open ? 'Show fewer reviews <i data-lucide="chevron-up" class="h-3.5 w-3.5"></i>' : 'Load more reviews <i data-lucide="plus" class="h-3.5 w-3.5"></i>';
        icons();
      });
    }
  }

  /* ------------------------------------------------------------------------
     FAQ
     ------------------------------------------------------------------------ */
  function renderFaqs() {
    var list = $("#faq-list");
    if (!list) return;
    list.innerHTML = (DATA.faqs || []).map(function (item, i) {
      return '' +
        '<div class="acc-item' + (i === 0 ? " is-open" : "") + '">' +
          '<button type="button" class="acc-trigger" data-acc aria-expanded="' + (i === 0 ? "true" : "false") + '" aria-controls="faq-panel-' + i + '" id="faq-trigger-' + i + '">' +
            '<span>' + esc(item.q) + '</span>' +
            '<span class="acc-icon"><i data-lucide="plus"></i></span>' +
          '</button>' +
          '<div class="acc-panel" id="faq-panel-' + i + '" role="region" aria-labelledby="faq-trigger-' + i + '">' +
            '<div><p>' + esc(item.a) + '</p></div>' +
          '</div>' +
        '</div>';
    }).join('');
    icons();
  }

  function wireFaqs() {
    var list = $("#faq-list");
    if (!list) return;
    list.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-acc]");
      if (!btn) return;
      var item = btn.closest(".acc-item");
      var open = item.classList.contains("is-open");
      $$(".acc-item", list).forEach(function (node) {
        node.classList.remove("is-open");
        var trigger = $("[data-acc]", node);
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      });
      if (!open) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  }

  /* ------------------------------------------------------------------------
     Hero parallax
     ------------------------------------------------------------------------ */
  function wireParallax() {
    var stage = $("#hero-stage");
    if (!stage || !hover.matches || reduce.matches) return;
    var raf = null;
    var tx = 0, ty = 0;

    function apply() {
      stage.style.setProperty("--px", tx.toFixed(3));
      stage.style.setProperty("--py", ty.toFixed(3));
      raf = null;
    }

    stage.addEventListener("pointermove", function (e) {
      var rect = stage.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!raf) raf = window.requestAnimationFrame(apply);
    });

    stage.addEventListener("pointerleave", function () {
      tx = 0; ty = 0;
      if (!raf) raf = window.requestAnimationFrame(apply);
    });
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */
  function wireMenu() {
    var tabs = $("#menu-tabs");
    if (tabs) {
      tabs.addEventListener("click", function (e) {
        var tab = e.target.closest("[data-tab]");
        if (tab) setTab(tab.getAttribute("data-tab"));
      });
      tabs.addEventListener("keydown", function (e) {
        var keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
        if (keys.indexOf(e.key) < 0) return;
        var items = $$("[role=tab]", tabs);
        var current = items.indexOf(document.activeElement);
        if (current < 0) current = 0;
        e.preventDefault();
        if (e.key === "ArrowRight") current = (current + 1) % items.length;
        else if (e.key === "ArrowLeft") current = (current - 1 + items.length) % items.length;
        else if (e.key === "Home") current = 0;
        else if (e.key === "End") current = items.length - 1;
        items[current].focus();
        setTab(items[current].getAttribute("data-tab"));
      });
    }

    var input = $("#menu-search");
    if (input) {
      input.addEventListener("input", function () {
        state.query = input.value;
        state.shown = perPage;
        renderServices();
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          input.value = "";
          state.query = "";
          state.shown = perPage;
          renderServices();
        }
      });
    }

    var sort = $("#menu-sort");
    if (sort) sort.addEventListener("change", function () {
      state.sort = sort.value;
      state.shown = perPage;
      renderServices();
    });

    var reset = $("#menu-reset");
    if (reset) reset.addEventListener("click", function () {
      state.query = "";
      state.sort = "recommended";
      state.shown = perPage;
      if (input) input.value = "";
      if (sort) sort.value = "recommended";
      setTab("hair", true);
      renderServices();
    });

    var emptyReset = $("#menu-empty-reset");
    if (emptyReset) emptyReset.addEventListener("click", function () {
      state.query = "";
      if (input) input.value = "";
      renderServices();
      if (input) input.focus();
    });

    var chip = $("#menu-query-chip");
    if (chip) chip.addEventListener("click", function () {
      state.query = "";
      if (input) input.value = "";
      renderServices();
    });

    var showMore = $("#show-more");
    if (showMore) showMore.addEventListener("click", function () {
      state.shown += perPage;
      renderServices();
    });
  }

  function wireGlobalLinks() {
    document.addEventListener("click", function (e) {
      var link = e.target.closest("[data-tab-link]");
      if (!link) return;
      if (!$("#service-list")) return;
      e.preventDefault();
      var id = link.getAttribute("data-tab-link");
      setTab(id);
      var section = $("#services");
      if (section) section.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    });

    document.addEventListener("click", function (e) {
      var card = e.target.closest("[data-flip]");
      if (!card) return;
      if (e.target.closest("a, button")) return;
      var flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-expanded", flipped ? "true" : "false");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest("[data-flip]");
      if (!card || e.target !== card) return;
      e.preventDefault();
      var flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-expanded", flipped ? "true" : "false");
    });

    document.addEventListener("input", function (e) {
      var range = e.target.closest("[data-compare-range]");
      if (!range) return;
      var wrap = range.closest("[data-compare]");
      if (wrap) wrap.style.setProperty("--pos", range.value + "%");
    });

    document.addEventListener("click", function (e) {
      var dot = e.target.closest("[data-review-dot]");
      if (dot) renderReview(Number(dot.getAttribute("data-review-dot")), true);
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  renderCategories();
  renderTabs();
  renderServices();
  renderPackages();
  renderMemberships();
  renderOffers();
  renderStylists();
  renderTransforms();
  renderInstagram();
  wireReviews();
  renderFaqs();
  wireFaqs();
  wireMenu();
  wireGlobalLinks();
  wireParallax();
  tickCountdown();
  setInterval(tickCountdown, 1000);
  afterRender(document);
})();
