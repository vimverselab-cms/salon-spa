/* ==========================================================================
   VELVET BLUSH — bridal page
   Renders bridal/party packages, the comparison table, portfolio and FAQ.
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

  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons();
  }

  function afterRender(scope) {
    Store.initImages(scope || document);
    Store.reveal(scope || document);
    Store.syncAddButtons();
    icons();
  }

  function includedNames(pkg) {
    return (pkg.serviceIds || []).map(function (id) {
      var s = Store.find(id);
      return s ? s.name : null;
    }).filter(Boolean);
  }

  /* ------------------------------------------------------------------------
     Packages
     ------------------------------------------------------------------------ */
  function packageCard(pkg, index) {
    var includes = includedNames(pkg);
    var shown = includes.slice(0, 5);
    var extra = includes.length - shown.length;
    var featured = index === 0;
    var ask = Store.waURL("Hi, I would like to speak about the " + pkg.name + " bridal package at Velvet Blush.");

    return '' +
      '<article class="group flex flex-col overflow-hidden rounded-[22px] border border-line bg-surface shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">' +
        '<div class="relative overflow-hidden bg-surface2 ' + (featured ? "h-[320px] sm:h-[360px]" : "h-[250px]") + '">' +
          '<img src="' + esc(pkg.img) + '" alt="' + esc(pkg.name) + ' bridal look at Velvet Blush" width="900" height="700" loading="lazy" class="img-fade h-full w-full object-cover transition duration-700 group-hover:scale-[1.035]" onerror="this.onerror=null;this.src=\'' + esc(pkg.fallback) + '\'">' +
          '<span class="absolute left-4 top-4 badge badge-dark">' + esc(pkg.badge || pkg.type) + '</span>' +
          (featured ? '<span class="absolute bottom-4 right-4 rounded-full border border-white/25 bg-black/30 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.14em] text-white backdrop-blur">The signature</span>' : '') +
        '</div>' +
        '<div class="flex flex-1 flex-col ' + (featured ? "p-6 sm:p-8" : "p-6") + '">' +
          '<div class="flex items-start justify-between gap-4">' +
            '<div>' +
              '<p class="eyebrow" style="font-size:.55rem">' + esc(pkg.type) + ' package</p>' +
              '<h3 class="display mt-1.5 ' + (featured ? "text-[34px] sm:text-[40px]" : "text-[28px]") + ' leading-none">' + esc(pkg.name) + '</h3>' +
            '</div>' +
            '<div class="shrink-0 text-right">' +
              '<span class="text-[10px] text-muted line-through">' + money(pkg.oldPrice) + '</span>' +
              '<p class="display text-[26px] leading-none">' + money(pkg.price) + '</p>' +
            '</div>' +
          '</div>' +
          '<p class="mt-3 max-w-[52ch] text-[11.5px] leading-relaxed text-muted">' + esc(pkg.blurb) + '</p>' +
          '<div class="mt-3.5 flex flex-wrap items-center gap-1.5">' +
            '<span class="duration-chip"><i data-lucide="clock-3" class="h-3 w-3"></i>' + Store.duration(pkg.durationMin) + '</span>' +
            '<span class="duration-chip">' + includes.length + ' treatments</span>' +
            '<span class="duration-chip"><i data-lucide="house" class="h-3 w-3"></i>Home available</span>' +
          '</div>' +
          '<ul class="mt-4 grid gap-x-5 gap-y-1.5 border-t border-line pt-4 sm:grid-cols-2">' +
            shown.map(function (name) {
              return '<li class="flex gap-1.5 text-[10.5px] leading-relaxed text-muted"><i data-lucide="check" class="mt-0.5 h-3 w-3 shrink-0 text-ok"></i>' + esc(name) + '</li>';
            }).join('') +
            (extra > 0 ? '<li class="text-[10px] font-semibold text-primary">+ ' + extra + ' more finishes</li>' : '') +
          '</ul>' +
          '<p class="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-muted"><i data-lucide="info" class="mt-0.5 h-3 w-3 shrink-0 text-gold"></i>' + esc(pkg.note) + '</p>' +
          '<div class="mt-auto flex flex-col gap-2 pt-5 sm:flex-row">' +
            '<button type="button" data-add="' + esc(pkg.id) + '" class="btn btn-primary btn-sm flex-1"><i data-lucide="plus"></i>Add package</button>' +
            '<a href="' + esc(ask) + '" target="_blank" rel="noopener" class="btn btn-outline btn-sm flex-1">Ask first <i data-lucide="message-circle"></i></a>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderPackages() {
    var grid = $("#bridal-packages");
    if (!grid) return;
    var list = (DATA.packages || []).filter(function (p) {
      return p.type === "Bridal" || p.type === "Party";
    });
    grid.innerHTML = list.map(packageCard).join('');
    afterRender(grid);
  }

  /* ------------------------------------------------------------------------
     Comparison table
     ------------------------------------------------------------------------ */
  function cell(value) {
    if (value === "Yes") return '<span class="inline-flex items-center gap-1.5 text-ok"><i data-lucide="check" class="h-3.5 w-3.5"></i><span class="text-[11px] font-semibold">Yes</span></span>';
    if (value === "—") return '<span class="text-muted/60">—</span>';
    return esc(value);
  }

  function renderCompare() {
    var wrap = $("#bridal-compare");
    if (!wrap || !DATA.bridalCompare) return;
    var c = DATA.bridalCompare;
    var highlight = 1;

    wrap.innerHTML = '' +
      '<div class="overflow-x-auto no-scrollbar">' +
        '<table class="w-full min-w-[760px] border-collapse text-left text-[11.5px]">' +
          '<thead>' +
            '<tr class="border-b border-line">' +
              '<th scope="col" class="sticky left-0 z-10 bg-paper px-4 py-4 text-[9px] font-extrabold uppercase tracking-[.16em] text-muted">What is included</th>' +
              c.columns.map(function (name, i) {
                return '<th scope="col" class="px-4 py-4 ' + (i === highlight ? "bg-primary/[.06]" : "") + '">' +
                  '<span class="block font-display text-[17px] leading-tight">' + esc(name) + '</span>' +
                  (i === highlight ? '<span class="mt-1 inline-block text-[8px] font-extrabold uppercase tracking-[.12em] text-primary">Most booked</span>' : '') +
                '</th>';
              }).join('') +
            '</tr>' +
          '</thead>' +
          '<tbody>' +
            c.rows.map(function (row, idx) {
              return '<tr class="border-b border-line/70 ' + (idx % 2 ? "bg-surface/45" : "") + '">' +
                '<th scope="row" class="sticky left-0 z-10 ' + (idx % 2 ? "bg-surface" : "bg-paper") + ' px-4 py-3 text-left text-[10.5px] font-semibold text-muted">' + esc(row.label) + '</th>' +
                row.values.map(function (value, i) {
                  return '<td class="px-4 py-3 ' + (i === highlight ? "bg-primary/[.045]" : "") + '">' + cell(value) + '</td>';
                }).join('') +
              '</tr>';
            }).join('') +
            '<tr>' +
              '<th scope="row" class="sticky left-0 z-10 bg-paper px-4 py-4 text-left text-[9px] font-extrabold uppercase tracking-[.14em] text-muted">Add to bag</th>' +
              c.columns.map(function (name) {
                var pkg = (DATA.packages || []).filter(function (p) { return p.name === name; })[0];
                return '<td class="px-4 py-4">' + (pkg ? '<button type="button" data-add="' + esc(pkg.id) + '" class="add-service"><i data-lucide="plus"></i><span>Add</span></button>' : '') + '</td>';
              }).join('') +
            '</tr>' +
          '</tbody>' +
        '</table>' +
      '</div>';

    afterRender(wrap);
  }

  /* ------------------------------------------------------------------------
     Portfolio
     ------------------------------------------------------------------------ */
  function renderPortfolio() {
    var grid = $("#bridal-portfolio");
    if (!grid) return;
    grid.innerHTML = (DATA.bridalPortfolio || []).map(function (item, i) {
      var wide = i === 0 || i === 5;
      return '' +
        '<figure class="group relative overflow-hidden rounded-[16px] border border-line bg-surface2 ' + (wide ? "sm:col-span-2" : "") + '">' +
          '<div class="' + (wide ? "aspect-[16/10]" : "aspect-[4/5]") + ' overflow-hidden">' +
            '<img src="' + esc(item.img) + '" alt="' + esc(item.caption) + ' at Velvet Blush" width="800" height="1000" loading="lazy" class="img-fade h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" onerror="this.onerror=null;this.src=\'' + esc(item.fallback) + '\'">' +
          '</div>' +
          '<figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">' +
            '<p class="text-[10px] font-bold uppercase tracking-[.12em] text-accent">' + esc(item.meta) + '</p>' +
            '<p class="mt-0.5 text-[12px] font-semibold">' + esc(item.caption) + '</p>' +
          '</figcaption>' +
        '</figure>';
    }).join('');
    afterRender(grid);
  }

  /* ------------------------------------------------------------------------
     FAQ
     ------------------------------------------------------------------------ */
  function renderFaqs() {
    var list = $("#bridal-faq");
    if (!list) return;
    list.innerHTML = (DATA.bridalFaqs || []).map(function (item, i) {
      return '' +
        '<div class="acc-item' + (i === 0 ? " is-open" : "") + '">' +
          '<button type="button" class="acc-trigger" data-bacc aria-expanded="' + (i === 0 ? "true" : "false") + '" aria-controls="bridal-faq-panel-' + i + '" id="bridal-faq-trigger-' + i + '">' +
            '<span>' + esc(item.q) + '</span><span class="acc-icon"><i data-lucide="plus"></i></span>' +
          '</button>' +
          '<div class="acc-panel" id="bridal-faq-panel-' + i + '" role="region" aria-labelledby="bridal-faq-trigger-' + i + '"><div><p>' + esc(item.a) + '</p></div></div>' +
        '</div>';
    }).join('');
    icons();
  }

  function wireFaqs() {
    var list = $("#bridal-faq");
    if (!list) return;
    list.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-bacc]");
      if (!btn) return;
      var item = btn.closest(".acc-item");
      var open = item.classList.contains("is-open");
      $$(".acc-item", list).forEach(function (node) {
        node.classList.remove("is-open");
        var trigger = $("[data-bacc]", node);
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
    var stage = $("#bridal-stage");
    if (!stage || !window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var raf = null, tx = 0, ty = 0;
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
     Boot
     ------------------------------------------------------------------------ */
  renderPackages();
  renderCompare();
  renderPortfolio();
  renderFaqs();
  wireFaqs();
  wireParallax();
  afterRender(document);
})();
