/* ==========================================================================
   VELVET BLUSH — booking
   Services from the shared bag, stylist availability, date rail, slots that
   respect opening hours and total duration, home service, saved client
   details, then a WhatsApp handoff with a reference ID.
   ========================================================================== */
(function () {
  "use strict";

  var CONFIG = window.CONFIG || {};
  var DATA = window.DATA || {};
  var Store = window.Store;
  if (!Store) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.esc;
  var money = Store.money;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var state = {
    date: null,
    slot: null,
    stylist: "any",
    method: "salon",
    done: false,
    ref: null,
    waUrl: null
  };

  var els = {};
  var preferred = new URLSearchParams(window.location.search).get("stylist");

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function icons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons();
  }

  function afterRender() {
    Store.initImages(document);
    icons();
  }

  /* ------------------------------------------------------------------------
     Time helpers
     ------------------------------------------------------------------------ */
  function parseTime(value) {
    var parts = String(value || "00:00").split(":");
    return Number(parts[0] || 0) * 60 + Number(parts[1] || 0);
  }

  function hhmm(minutes) {
    return pad(Math.floor(minutes / 60)) + ":" + pad(minutes % 60);
  }

  function labelFor(minutes) {
    return Store.timeLabel(hhmm(minutes));
  }

  function sameDay(a, b) {
    return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function dateFromKey(key) {
    var parts = String(key || "").split("-");
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 0, 0, 0, 0);
  }

  function midnight(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function daysAhead() {
    return Number(CONFIG.bookingDaysAhead) || 21;
  }

  /* ------------------------------------------------------------------------
     Bag helpers
     ------------------------------------------------------------------------ */
  function items() {
    return Store.entries();
  }

  function supportsHome() {
    var list = items();
    if (!list.length) return false;
    return list.every(function (item) {
      return item.kind === "package" ? true : !!item.homeService;
    });
  }

  function homeFee() {
    return Number(CONFIG.homeServiceFee) || 0;
  }

  function grandTotal() {
    return Store.subtotal() + (state.method === "home" ? homeFee() : 0);
  }

  function stylistById(id) {
    return (DATA.stylists || []).filter(function (p) { return p.id === id; })[0] || null;
  }

  function stylistLabel() {
    if (state.stylist === "any") return "Any available";
    var person = stylistById(state.stylist);
    return person ? person.name : "Any available";
  }

  function worksOn(person, date) {
    return !!person && date && (person.days || []).indexOf(Store.dayCode(date)) > -1;
  }

  /* ------------------------------------------------------------------------
     Slots & dates
     ------------------------------------------------------------------------ */
  function openBounds() {
    return {
      start: parseTime(CONFIG.openHours && CONFIG.openHours.start),
      end: parseTime(CONFIG.openHours && CONFIG.openHours.end),
      step: Number(CONFIG.openHours && CONFIG.openHours.slotMinutes) || 30
    };
  }

  function slotsFor(date) {
    if (!date) return [];
    var duration = Store.totalDuration();
    if (!duration) return [];
    var bounds = openBounds();
    var last = bounds.end - duration;
    if (last < bounds.start) return [];

    var now = new Date();
    var isToday = sameDay(date, now);
    var earliest = now.getHours() * 60 + now.getMinutes() + (Number(CONFIG.bookingLeadMinutes) || 0);

    var list = [];
    for (var m = bounds.start; m <= last; m += bounds.step) {
      if (isToday && m < earliest) continue;
      list.push(m);
    }
    return list;
  }

  function firstOpenDate(preferredId) {
    var start = midnight(new Date());
    var person = preferredId && preferredId !== "any" ? stylistById(preferredId) : null;
    if (preferredId && preferredId !== "any" && !person) return null;

    for (var i = 0; i < daysAhead(); i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      if (Store.isClosed(d)) continue;
      if (person && !worksOn(person, d)) continue;
      if (slotsFor(d).length) return d;
    }
    return null;
  }

  function firstOpenDay(preferredId) {
    var start = midnight(new Date());
    var person = preferredId && preferredId !== "any" ? stylistById(preferredId) : null;
    for (var i = 0; i < daysAhead(); i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      if (Store.isClosed(d)) continue;
      if (person && !worksOn(person, d)) continue;
      return d;
    }
    return null;
  }

  function nextAvailableDate(after) {
    if (!after) return null;
    var start = midnight(after);
    for (var i = 1; i <= daysAhead() + 7; i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      if (Store.isClosed(d)) continue;
      if (slotsFor(d).length) return d;
    }
    return null;
  }

  /* ------------------------------------------------------------------------
     Stylists
     ------------------------------------------------------------------------ */
  function renderStylists() {
    var box = els.stylists;
    if (!box) return;

    var dayName = state.date ? Store.dayCode(state.date) : "this day";
    var anyPicked = state.stylist === "any";
    var html = '<button type="button" data-stylist="any" aria-pressed="' + (anyPicked ? "true" : "false") + '" class="choice-card ' + (anyPicked ? "is-picked" : "") + '">' +
      '<span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><i data-lucide="users" class="h-4 w-4"></i></span>' +
      '<span class="min-w-0"><span class="block text-[12px] font-semibold">Any available</span><span class="mt-0.5 block text-[10px] leading-relaxed text-muted">We match you with the best person for the treatment.</span></span>' +
    '</button>';

    html += (DATA.stylists || []).map(function (person) {
      var available = worksOn(person, state.date);
      var picked = state.stylist === person.id;
      return '<button type="button" data-stylist="' + esc(person.id) + '" aria-pressed="' + (picked ? "true" : "false") + '"' +
        (available ? "" : ' disabled aria-disabled="true" title="Not in on ' + esc(dayName) + '"') +
        ' class="choice-card ' + (picked ? "is-picked" : "") + '">' +
        '<img src="' + esc(person.photo) + '" alt="" width="44" height="44" loading="lazy" class="h-11 w-11 shrink-0 rounded-full object-cover" onerror="this.onerror=null;this.src=\'' + esc(person.fallback) + '\'">' +
        '<span class="min-w-0">' +
          '<span class="block truncate text-[12px] font-semibold">' + esc(person.name) + '</span>' +
          '<span class="mt-0.5 block truncate text-[9.5px] text-muted">' + esc(person.role) + '</span>' +
          '<span class="mt-0.5 block text-[9px] text-muted">' + (available ? "Works " + esc(dayName) : "Off " + esc(dayName) + " · not in") + '</span>' +
        '</span>' +
        '<span class="ml-auto shrink-0 text-[9px] font-bold text-gold">★ ' + esc(person.rating.toFixed(1)) + '</span>' +
      '</button>';
    }).join('');

    box.innerHTML = html;
    icons();
  }

  function syncStylists() {
    $$("[data-stylist]", els.stylists).forEach(function (btn) {
      var picked = btn.getAttribute("data-stylist") === state.stylist;
      btn.classList.toggle("is-picked", picked);
      btn.setAttribute("aria-pressed", picked ? "true" : "false");
    });
  }

  /* ------------------------------------------------------------------------
     Dates
     ------------------------------------------------------------------------ */
  function renderDates() {
    var rail = els.dates;
    if (!rail) return;

    var start = midnight(new Date());
    var html = "";

    for (var i = 0; i < daysAhead(); i++) {
      var d = new Date(start);
      d.setDate(start.getDate() + i);
      var closed = Store.isClosed(d);
      var slots = slotsFor(d);
      var available = !closed && slots.length > 0;
      var picked = sameDay(d, state.date);
      var dow = Store.dayCode(d);
      var mon = "";
      try { mon = d.toLocaleDateString("en-GB", { month: "short" }); } catch (err) { mon = ""; }
      var bottom = closed ? "Closed" : slots.length ? mon : "Full";

      html += '<button type="button" class="date-card ' + (picked ? "is-picked" : "") + '" data-date="' + esc(Store.formatDateKey(d)) + '"' +
        (available ? "" : " disabled") +
        ' aria-pressed="' + (picked ? "true" : "false") + '"' +
        ' aria-label="' + esc(Store.formatDateLong(d)) + (closed ? ", closed" : slots.length ? ", available" : ", no start times left") + '">' +
        '<span class="dow">' + esc(dow) + '</span>' +
        '<span class="day">' + d.getDate() + '</span>' +
        '<span class="mon">' + esc(bottom) + '</span>' +
      '</button>';
    }

    rail.innerHTML = html;
    icons();
  }

  function scrollSelectedDate() {
    var rail = els.dates;
    if (!rail) return;
    var picked = $(".is-picked", rail);
    if (!picked) return;
    window.requestAnimationFrame(function () {
      rail.scrollLeft = picked.offsetLeft - rail.clientWidth / 2 + picked.clientWidth / 2;
    });
  }

  /* ------------------------------------------------------------------------
     Slots
     ------------------------------------------------------------------------ */
  function renderSlots() {
    var box = els.slots;
    if (!box) return;

    if (!state.date) {
      box.innerHTML = '<div class="empty-state" style="padding:2rem 1rem"><span class="empty-icon"><i data-lucide="calendar-days"></i></span><p class="text-[13px] font-semibold">Choose a date above</p><p class="mt-1 text-[11px] text-muted">Start times appear once a date is selected.</p></div>';
      if (els.slotNote) els.slotNote.innerHTML = "";
      icons();
      return;
    }

    var duration = Store.totalDuration();
    var bounds = openBounds();
    var slots = slotsFor(state.date);

    if (!duration) {
      box.innerHTML = '<p class="text-[11.5px] text-muted">Add a treatment to see start times.</p>';
      if (els.slotNote) els.slotNote.innerHTML = "";
      return;
    }

    if (duration > bounds.end - bounds.start) {
      var longMsg = 'This visit takes ' + Store.durationLong(duration) + ', which is longer than one working day. Send it on WhatsApp and we will split it across two visits or arrange a home team.';
      box.innerHTML = '<div class="empty-state" style="padding:2rem 1rem"><span class="empty-icon"><i data-lucide="calendar-x"></i></span><p class="text-[13px] font-semibold">This needs more than one day</p><p class="mx-auto mt-1.5 max-w-[40ch] text-[11px] leading-relaxed text-muted">' + longMsg + '</p><a href="' + esc(Store.waURL("Hi, my booking needs more time than one day. Can we split it across two visits?")) + '" target="_blank" rel="noopener" class="btn btn-outline btn-sm mt-4">Message us <i data-lucide="message-circle"></i></a></div>';
      if (els.slotNote) els.slotNote.innerHTML = "";
      icons();
      return;
    }

    if (!slots.length) {
      var next = nextAvailableDate(state.date);
      var nextLabel = next ? Store.formatDate(next) : "";
      box.innerHTML = '<div class="empty-state" style="padding:2rem 1rem">' +
        '<span class="empty-icon"><i data-lucide="calendar-x"></i></span>' +
        '<p class="text-[13px] font-semibold">No start times left on ' + esc(Store.formatDate(state.date)) + '</p>' +
        '<p class="mx-auto mt-1.5 max-w-[38ch] text-[11px] leading-relaxed text-muted">Your visit takes ' + Store.durationLong(duration) + '. The last start would be ' + labelFor(bounds.end - duration) + ', and that has already passed.</p>' +
        (next ? '<button type="button" data-next-day="' + esc(Store.formatDateKey(next)) + '" class="btn btn-outline btn-sm mt-4">Try ' + esc(nextLabel) + ' <i data-lucide="arrow-right"></i></button>' : '<a href="' + esc(Store.waURL("Hi, I could not find a slot on the website. Can you help?")) + '" target="_blank" rel="noopener" class="btn btn-outline btn-sm mt-4">Message us <i data-lucide="message-circle"></i></a>') +
      '</div>';
      if (els.slotNote) els.slotNote.innerHTML = '<i data-lucide="info" class="mt-0.5 h-3 w-3 shrink-0 text-gold"></i><span>Closed days are skipped. Ask us about a waitlist on WhatsApp.</span>';
      icons();
      return;
    }

    var groups = [
      { label: "Morning", range: "10 AM – 12 PM", items: [] },
      { label: "Afternoon", range: "12 – 5 PM", items: [] },
      { label: "Evening", range: "5 – 8 PM", items: [] }
    ];
    slots.forEach(function (m) {
      if (m < 720) groups[0].items.push(m);
      else if (m < 1020) groups[1].items.push(m);
      else groups[2].items.push(m);
    });

    box.innerHTML = groups.filter(function (g) { return g.items.length; }).map(function (g) {
      return '<div class="slot-group">' +
        '<div class="flex items-center justify-between gap-3"><p class="field-label mb-0">' + g.label + '</p><span class="text-[9px] text-muted">' + labelFor(g.items[0]) + ' – ' + labelFor(g.items[g.items.length - 1]) + '</span></div>' +
        '<div class="slot-grid mt-2">' +
          g.items.map(function (m) {
            var picked = state.slot === m;
            return '<button type="button" class="slot ' + (picked ? "is-picked" : "") + '" data-slot="' + m + '" aria-pressed="' + (picked ? "true" : "false") + '">' + labelFor(m) + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');

    if (els.slotNote) {
      els.slotNote.innerHTML = '<i data-lucide="info" class="mt-0.5 h-3 w-3 shrink-0 text-gold"></i><span>Your visit takes <strong class="text-ink">' + Store.durationLong(duration) + '</strong>. The last start on this date is <strong class="text-ink">' + labelFor(bounds.end - duration) + '</strong>.</span>';
    }
    icons();
  }

  function setDate(date, notify) {
    state.date = date;
    state.slot = null;

    var person = stylistById(state.stylist);
    if (state.stylist !== "any" && !worksOn(person, date)) {
      state.stylist = "any";
      if (notify) Store.toast(person.name + " is not in on " + Store.dayCode(date) + " — set to Any available.", "info");
    }

    renderDates();
    renderStylists();
    renderSlots();
    updateSummary();
    scrollSelectedDate();
  }

  /* ------------------------------------------------------------------------
     Methods
     ------------------------------------------------------------------------ */
  function renderMethods() {
    var available = supportsHome();
    var homeBtn = els.homeOption;

    if (state.method === "home" && !available) state.method = "salon";

    $$("[data-method]", els.methods).forEach(function (btn) {
      var picked = btn.getAttribute("data-method") === state.method;
      btn.classList.toggle("is-picked", picked);
      btn.setAttribute("aria-pressed", picked ? "true" : "false");
    });

    if (homeBtn) {
      homeBtn.disabled = !available;
      homeBtn.setAttribute("aria-disabled", available ? "false" : "true");
      homeBtn.title = available ? "" : "One treatment in your bag is salon-only";
    }

    if (els.address) {
      els.address.classList.toggle("hidden", state.method !== "home");
      els.address.style.display = state.method === "home" ? "grid" : "none";
    }

    if (els.homeNote) {
      if (!items().length) {
        els.homeNote.innerHTML = "Home service adds <span class='font-semibold text-ink'>" + money(homeFee()) + "</span> and is available inside our Dhaka zones.";
      } else if (!available) {
        els.homeNote.innerHTML = "One treatment in your bag is salon-only. Remove it to book at home, or continue at the salon.";
      } else {
        els.homeNote.innerHTML = "Home service adds <span class='font-semibold text-ink'>" + money(homeFee()) + "</span> and is available inside our Dhaka zones. Choose an area and add the full address below.";
      }
    }

    icons();
  }

  /* ------------------------------------------------------------------------
     Items, summary, sticky bar
     ------------------------------------------------------------------------ */
  function renderItems() {
    var box = els.items;
    if (!box) return;

    var list = items();
    box.innerHTML = list.map(function (item) {
      var thumb = item.img
        ? '<img src="' + esc(item.img) + '" alt="" width="40" height="40" loading="lazy" class="h-10 w-10 shrink-0 rounded-full object-cover" onerror="this.onerror=null;this.src=\'' + esc(item.fallback || "/assets/img/fallback-salon.svg") + '\'">'
        : '<span class="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface2 text-primary"><i data-lucide="' + Store.categoryIcon(item) + '" class="h-4 w-4"></i></span>';

      return '<article class="flex items-center gap-3 border-b border-line py-3.5 last:border-0">' +
        thumb +
        '<div class="min-w-0 flex-1"><p class="text-[12px] font-semibold leading-snug">' + esc(item.name) + '</p>' +
          '<p class="mt-0.5 text-[9.5px] text-muted">' + esc(Store.categoryName(item)) + ' · ' + Store.duration(item.durationMin) + '</p></div>' +
        '<span class="shrink-0 text-[12px] font-semibold">' + money(item.price) + '</span>' +
        '<button type="button" data-remove="' + esc(item.id) + '" aria-label="Remove ' + esc(item.name) + ' from your booking" class="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface2 hover:text-danger"><i data-lucide="trash-2" class="h-3.5 w-3.5"></i></button>' +
      '</article>';
    }).join('');

    if (els.stepDuration) els.stepDuration.textContent = Store.durationLong(Store.totalDuration());
    icons();
  }

  function summaryRows() {
    return items().map(function (item) {
      return '<div class="flex items-start justify-between gap-3 py-2.5">' +
        '<div class="min-w-0"><p class="text-[10.5px] font-semibold leading-snug">' + esc(item.name) + '</p><p class="mt-0.5 text-[9px] text-muted">' + Store.duration(item.durationMin) + '</p></div>' +
        '<span class="shrink-0 text-[10.5px] font-semibold">' + money(item.price) + '</span>' +
      '</div>';
    }).join('');
  }

  function updateSummary() {
    var list = items();
    var count = list.length;
    var total = grandTotal();
    var mins = Store.totalDuration();

    if (els.sumCount) els.sumCount.textContent = count;
    if (els.sumItems) els.sumItems.innerHTML = summaryRows();
    if (els.sumEmpty) els.sumEmpty.classList.toggle("hidden", count > 0);
    if (els.sumDuration) els.sumDuration.textContent = mins ? Store.durationLong(mins) : "—";
    if (els.sumSubtotal) els.sumSubtotal.textContent = money(Store.subtotal());
    if (els.sumFeeRow) {
      els.sumFeeRow.style.display = state.method === "home" ? "flex" : "none";
      els.sumFeeRow.classList.remove("hidden");
    }
    if (els.sumFee) els.sumFee.textContent = money(homeFee());
    if (els.sumTotal) els.sumTotal.textContent = money(total);

    var choice = els.sumChoice;
    if (choice) {
      choice.classList.toggle("hidden", !state.date);
      if (state.date) {
        if (els.sumDate) els.sumDate.textContent = Store.formatDate(state.date);
        if (els.sumTime) els.sumTime.textContent = state.slot !== null ? labelFor(state.slot) : "Choose a time";
        if (els.sumStylist) els.sumStylist.textContent = stylistLabel();
      }
    }

    if (els.sumCta) {
      els.sumCta.classList.toggle("hidden", count === 0 || state.done);
    }

    if (els.barTotal) els.barTotal.textContent = money(total);
    if (els.barDuration) els.barDuration.textContent = mins ? Store.durationLong(mins) : "0 min";
    if (els.barItems) els.barItems.textContent = count + (count === 1 ? " treatment" : " treatments");

    var sticky = els.sticky;
    if (sticky) {
      var show = count > 0 && !state.done;
      sticky.classList.toggle("hidden", !show);
      document.body.classList.toggle("has-sticky-bar", show);
    }

    icons();
  }

  /* ------------------------------------------------------------------------
     Suggested services (empty bag)
     ------------------------------------------------------------------------ */
  function renderSuggested() {
    var box = els.suggested;
    if (!box) return;
    var ids = ["svc-radiance", "svc-hairspa", "svc-gel-mani", "svc-swedish"];
    var picks = ids.map(Store.find).filter(Boolean);

    box.innerHTML = picks.map(function (item) {
      return '<article class="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-3.5">' +
        '<span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><i data-lucide="' + Store.categoryIcon(item) + '" class="h-4 w-4"></i></span>' +
        '<div class="min-w-0 flex-1"><p class="text-[11.5px] font-semibold leading-snug">' + esc(item.name) + '</p><p class="mt-0.5 text-[9.5px] text-muted">' + Store.duration(item.durationMin) + ' · ' + money(item.price) + '</p></div>' +
        '<button type="button" data-add="' + esc(item.id) + '" aria-label="Add ' + esc(item.name) + ' to your booking bag" class="add-service"><i data-lucide="plus"></i><span class="sr-only">Add</span></button>' +
      '</article>';
    }).join('');
    icons();
  }

  /* ------------------------------------------------------------------------
     Saved client
     ------------------------------------------------------------------------ */
  function hasSavedClient() {
    var c = Store.getClient();
    return !!(c && (c.name || c.phone || c.notes || c.address || c.area));
  }

  function fillClient() {
    var c = Store.getClient() || {};
    if (els.name) els.name.value = c.name || "";
    if (els.phone) els.phone.value = c.phone || "";
    if (els.notes) els.notes.value = c.notes || "";
    if (els.addressInput) els.addressInput.value = c.address || "";
    if (els.area) els.area.value = c.area || "";
    if (els.clearWrap) els.clearWrap.classList.toggle("hidden", !hasSavedClient());
  }

  function populateAreas() {
    if (!els.area) return;
    var areas = CONFIG.homeServiceAreas || [];
    els.area.innerHTML = '<option value="">Choose an area</option>' + areas.map(function (area) {
      return '<option value="' + esc(area) + '">' + esc(area) + '</option>';
    }).join("");
  }

  function normalisePhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    if (digits.indexOf("880") === 0) digits = digits.slice(3);
    else if (digits.indexOf("88") === 0) digits = digits.slice(2);
    if (digits.length === 10 && digits.charAt(0) !== "0") digits = "0" + digits;
    return digits;
  }

  /* ------------------------------------------------------------------------
     Validation & errors
     ------------------------------------------------------------------------ */
  function clearErrors() {
    $$(".field.error", els.form).forEach(function (el) { el.classList.remove("error"); });
    if (els.error) els.error.classList.add("hidden");
    if (els.errorText) els.errorText.innerHTML = "";
  }

  function showErrors(list, first) {
    if (!els.error || !els.errorText) return;
    els.errorText.innerHTML = '<ul class="space-y-1">' + list.map(function (msg) {
      return '<li>• ' + esc(msg) + '</li>';
    }).join("") + '</ul>';
    els.error.classList.remove("hidden");
    els.error.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
    if (first && typeof first.focus === "function") first.focus({ preventScroll: true });
  }

  function validate() {
    clearErrors();
    var errors = [];
    var first = null;
    var list = items();

    if (!list.length) {
      errors.push("Your booking bag is empty. Add at least one treatment.");
      first = first || $("#booking-empty");
    }

    if (!state.date) {
      errors.push("Choose a date for your visit.");
    } else if (state.slot === null) {
      errors.push("Choose a start time for your visit.");
    } else if (slotsFor(state.date).indexOf(state.slot) < 0) {
      errors.push("That start time is no longer available. Please choose another.");
      state.slot = null;
      renderSlots();
    }

    if (state.stylist !== "any" && !worksOn(stylistById(state.stylist), state.date)) {
      errors.push("That stylist is not in on the selected day. Choose another stylist.");
    }

    var name = els.name ? els.name.value.trim() : "";
    if (name.length < 2) {
      errors.push("Please add your name.");
      if (els.name) els.name.classList.add("error");
      first = first || els.name;
    }

    var phone = normalisePhone(els.phone ? els.phone.value : "");
    if (!/^01[3-9]\d{8}$/.test(phone)) {
      errors.push("Enter a valid Bangladeshi mobile number, for example 01712345678.");
      if (els.phone) els.phone.classList.add("error");
      first = first || els.phone;
    }

    if (state.method === "home") {
      var area = els.area ? els.area.value : "";
      var address = els.addressInput ? els.addressInput.value.trim() : "";
      if (!area) {
        errors.push("Choose your area for home service.");
        if (els.area) els.area.classList.add("error");
        first = first || els.area;
      }
      if (address.length < 10) {
        errors.push("Add the full address for home service, including a landmark.");
        if (els.addressInput) els.addressInput.classList.add("error");
        first = first || els.addressInput;
      }
    }

    if (errors.length) {
      showErrors(errors, first);
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------------
     WhatsApp message
     ------------------------------------------------------------------------ */
  function buildMessage(ref) {
    var list = items();
    var name = els.name.value.trim();
    var phone = normalisePhone(els.phone.value);
    var note = els.notes.value.trim();
    var home = state.method === "home";
    var total = grandTotal();
    var lines = [];

    lines.push("💅 SALON BOOKING — Ref: " + ref);
    lines.push("👤 " + name + " · 📞 " + phone);
    lines.push("📅 " + Store.formatDate(state.date) + ", " + labelFor(state.slot) + " · ⏱️ " + Store.duration(Store.totalDuration()));
    lines.push("💇 Stylist: " + stylistLabel());
    lines.push("✨ Services:");

    var max = 12;
    list.slice(0, max).forEach(function (item, i) {
      lines.push((i + 1) + ". " + item.name + " — " + money(item.price) + " (ID: " + item.id + ")");
    });
    if (list.length > max) {
      lines.push("…and " + (list.length - max) + " more treatments (see my bag)");
    }

    if (note) lines.push("📝 Note: " + note);
    lines.push("🏠 Home service: " + (home ? "Yes (+" + money(homeFee()) + ") · " + els.area.value : "No"));
    if (home) lines.push("📍 Address: " + els.area.value + ", " + els.addressInput.value.trim());
    lines.push("Total: " + money(total));
    lines.push("Time: " + submittedLabel());

    return lines.join("\n");
  }

  function submittedLabel() {
    try {
      return new Date().toLocaleString("en-GB", {
        day: "numeric", month: "short", year: "numeric",
        hour: "numeric", minute: "2-digit", hour12: true
      });
    } catch (err) {
      return new Date().toString();
    }
  }

  /* ------------------------------------------------------------------------
     Submit & success
     ------------------------------------------------------------------------ */
  function saveHistory(ref) {
    var entry = {
      ref: ref,
      at: new Date().toISOString(),
      date: Store.formatDateKey(state.date),
      time: labelFor(state.slot),
      stylist: stylistLabel(),
      method: state.method,
      name: els.name.value.trim(),
      phone: normalisePhone(els.phone.value),
      area: state.method === "home" ? els.area.value : "",
      address: state.method === "home" ? els.addressInput.value.trim() : "",
      items: items().map(function (item) { return { id: item.id, name: item.name, price: item.price, durationMin: item.durationMin }; }),
      subtotal: Store.subtotal(),
      homeFee: state.method === "home" ? homeFee() : 0,
      total: grandTotal(),
      status: "sent-to-whatsapp"
    };
    Store.addHistory(entry);
  }

  function showSuccess(ref, url, opened) {
    state.done = true;
    state.ref = ref;
    state.waUrl = url;

    if (els.form) els.form.classList.add("hidden");
    if (els.empty) els.empty.classList.add("hidden");
    if (els.sticky) {
      els.sticky.classList.add("hidden");
      document.body.classList.remove("has-sticky-bar");
    }
    if (els.success) {
      els.success.classList.remove("hidden");
      els.success.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    }

    if (els.ref) els.ref.textContent = ref;
    if (els.waAgain) els.waAgain.href = url;

    if (els.successSummary) {
      els.successSummary.innerHTML = '' +
        '<div class="flex justify-between gap-3 py-1"><span class="text-muted">Date</span><span class="text-right font-semibold">' + esc(Store.formatDate(state.date)) + '</span></div>' +
        '<div class="flex justify-between gap-3 py-1"><span class="text-muted">Time</span><span class="font-semibold">' + esc(labelFor(state.slot)) + '</span></div>' +
        '<div class="flex justify-between gap-3 py-1"><span class="text-muted">Duration</span><span class="font-semibold">' + esc(Store.durationLong(Store.totalDuration())) + '</span></div>' +
        '<div class="flex justify-between gap-3 py-1"><span class="text-muted">Stylist</span><span class="text-right font-semibold">' + esc(stylistLabel()) + '</span></div>' +
        '<div class="flex justify-between gap-3 py-1"><span class="text-muted">Where</span><span class="text-right font-semibold">' + (state.method === "home" ? "At home · " + esc(els.area.value) : "At the salon") + '</span></div>' +
        '<div class="mt-2 flex items-baseline justify-between gap-3 border-t border-line pt-2.5"><span class="text-muted">Total</span><span class="display text-[22px] text-primary">' + money(grandTotal()) + '</span></div>';
    }

    if (els.successTitle) {
      setTimeout(function () { els.successTitle.focus({ preventScroll: true }); }, 450);
    }

    Store.toast(opened ? "WhatsApp opened with your booking" : "Booking ready — tap Open WhatsApp", opened ? "success" : "info");
    icons();
  }

  function submitBooking() {
    if (state.done) return;
    if (!validate()) return;

    var ref = Store.refId();
    var message = buildMessage(ref);
    var url = Store.waURL(message);

    if (els.save && els.save.checked) {
      Store.saveClient({
        name: els.name.value.trim(),
        phone: normalisePhone(els.phone.value),
        notes: els.notes.value.trim(),
        address: els.addressInput ? els.addressInput.value.trim() : "",
        area: els.area ? els.area.value : "",
        method: state.method
      });
    }

    saveHistory(ref);

    var win = null;
    try { win = window.open(url, "_blank"); } catch (err) {}
    if (win) win.opener = null;

    showSuccess(ref, url, !!win);
  }

  /* ------------------------------------------------------------------------
     Refresh
     ------------------------------------------------------------------------ */
  function refresh(initial) {
    if (state.done) return;

    var list = items();
    var has = list.length > 0;
    var wasEmpty = els.form && els.form.classList.contains("hidden");

    if (els.empty) els.empty.classList.toggle("hidden", has);
    if (els.form) els.form.classList.toggle("hidden", !has);

    renderItems();

    if (!has) {
      state.date = null;
      state.slot = null;
      if (els.sticky) {
        els.sticky.classList.add("hidden");
        document.body.classList.remove("has-sticky-bar");
      }
      renderMethods();
      updateSummary();
      return;
    }

    if (state.method === "home" && !supportsHome()) {
      state.method = "salon";
    }

    if (!state.date) {
      state.date = firstOpenDate(state.stylist) || firstOpenDay(state.stylist) || firstOpenDay("any");
    }

    if (state.slot !== null && (!state.date || slotsFor(state.date).indexOf(state.slot) < 0)) {
      state.slot = null;
    }

    renderStylists();
    renderDates();
    renderSlots();
    renderMethods();
    updateSummary();

    if (initial) scrollSelectedDate();
    if (wasEmpty && !initial) {
      var target = $("#booking-form");
      if (target) target.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
    }
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function cache() {
    els.empty = $("#booking-empty");
    els.form = $("#booking-form");
    els.items = $("#bk-items");
    els.stepDuration = $("#bk-step-duration");
    els.suggested = $("#bk-suggested");
    els.stylists = $("#bk-stylists");
    els.dates = $("#bk-dates");
    els.slots = $("#bk-slots");
    els.slotNote = $("#bk-slot-note");
    els.daysCount = $("#bk-days-count");
    els.methods = $("#bk-methods");
    els.homeOption = $("#bk-home-option");
    els.homeNote = $("#bk-home-note");
    els.address = $("#bk-address-fields");
    els.area = $("#bk-area");
    els.addressInput = $("#bk-address-input");
    els.name = $("#bk-name");
    els.phone = $("#bk-phone");
    els.notes = $("#bk-notes");
    els.save = $("#bk-save");
    els.clearWrap = $("#bk-clear-wrap");
    els.clear = $("#bk-clear-client");
    els.error = $("#bk-error");
    els.errorText = $("#bk-error-text");
    els.send = $("#bk-send");
    els.success = $("#booking-success");
    els.successTitle = $("#bk-success-title");
    els.ref = $("#bk-ref");
    els.waAgain = $("#bk-wa-again");
    els.continue = $("#bk-continue");
    els.successSummary = $("#bk-success-summary");
    els.sumCount = $("#sum-count");
    els.sumItems = $("#sum-items");
    els.sumEmpty = $("#sum-empty");
    els.sumDuration = $("#sum-duration");
    els.sumSubtotal = $("#sum-subtotal");
    els.sumFeeRow = $("#sum-fee-row");
    els.sumFee = $("#sum-fee");
    els.sumTotal = $("#sum-total");
    els.sumChoice = $("#sum-choice");
    els.sumDate = $("#sum-date");
    els.sumTime = $("#sum-time");
    els.sumStylist = $("#sum-stylist");
    els.sumCta = $("#sum-cta");
    els.sticky = $("#sticky-bar");
    els.barTotal = $("#bar-total");
    els.barDuration = $("#bar-duration");
    els.barItems = $("#bar-items");
    els.barSend = $("#bar-send");
  }

  function wire() {
    if (els.dates) {
      els.dates.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-date]");
        if (!btn || btn.disabled) return;
        setDate(dateFromKey(btn.getAttribute("data-date")), true);
      });
    }

    if (els.slots) {
      els.slots.addEventListener("click", function (e) {
        var next = e.target.closest("[data-next-day]");
        if (next) {
          setDate(dateFromKey(next.getAttribute("data-next-day")), false);
          return;
        }
        var slot = e.target.closest("[data-slot]");
        if (!slot) return;
        state.slot = Number(slot.getAttribute("data-slot"));
        $$("[data-slot]", els.slots).forEach(function (btn) {
          var picked = Number(btn.getAttribute("data-slot")) === state.slot;
          btn.classList.toggle("is-picked", picked);
          btn.setAttribute("aria-pressed", picked ? "true" : "false");
        });
        updateSummary();
      });
    }

    if (els.stylists) {
      els.stylists.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-stylist]");
        if (!btn || btn.disabled) return;
        state.stylist = btn.getAttribute("data-stylist");
        syncStylists();
        updateSummary();
      });
    }

    if (els.methods) {
      els.methods.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-method]");
        if (!btn || btn.disabled) return;
        var next = btn.getAttribute("data-method");
        if (next === "home" && !supportsHome()) {
          Store.toast("One treatment in your bag is salon-only.", "info");
          return;
        }
        state.method = next;
        renderMethods();
        updateSummary();
      });
    }

    if (els.clear) {
      els.clear.addEventListener("click", function () {
        Store.clearClient();
        [els.name, els.phone, els.notes, els.addressInput].forEach(function (field) {
          if (field) field.value = "";
        });
        if (els.area) els.area.value = "";
        if (els.save) els.save.checked = true;
        if (els.clearWrap) els.clearWrap.classList.add("hidden");
        state.method = "salon";
        renderMethods();
        updateSummary();
        Store.toast("Saved details cleared", "info");
        if (els.name) els.name.focus();
      });
    }

    if (els.form) {
      els.form.addEventListener("submit", function (e) {
        e.preventDefault();
        submitBooking();
      });
    }

    if (els.barSend) {
      els.barSend.addEventListener("click", function () {
        if (els.form && typeof els.form.requestSubmit === "function") els.form.requestSubmit();
        else if (els.send) els.send.click();
      });
    }

    if (els.sumCta) {
      els.sumCta.addEventListener("click", function () {
        if (!els.send) return;
        els.send.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "center" });
        els.send.focus({ preventScroll: true });
      });
    }

    if (els.continue) {
      els.continue.addEventListener("click", function () {
        state.done = false;
        Store.clear();
        window.location.href = "/";
      });
    }

    [els.name, els.phone, els.notes, els.addressInput].forEach(function (field) {
      if (!field) return;
      field.addEventListener("input", function () {
        field.classList.remove("error");
        if (els.error) els.error.classList.add("hidden");
      });
    });
    if (els.area) {
      els.area.addEventListener("change", function () {
        els.area.classList.remove("error");
        if (els.error) els.error.classList.add("hidden");
      });
    }

    Store.onChange(function () {
      refresh(false);
    });
  }

  function boot() {
    cache();
    populateAreas();
    renderSuggested();

    var saved = Store.getClient() || {};
    var preferredPerson = preferred ? stylistById(preferred) : null;
    state.stylist = preferredPerson ? preferredPerson.id : "any";
    state.method = saved.method === "home" && supportsHome() ? "home" : "salon";

    state.date = firstOpenDate(state.stylist);
    if (!state.date && state.stylist !== "any") {
      state.stylist = "any";
      state.date = firstOpenDate("any") || firstOpenDay("any");
    }
    if (!state.date) state.date = firstOpenDay("any");

    fillClient();
    if (els.save) els.save.checked = true;
    if (els.daysCount) els.daysCount.textContent = daysAhead();

    wire();
    refresh(true);
    afterRender();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
