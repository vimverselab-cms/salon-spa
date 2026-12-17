/* ==========================================================================
   VELVET BLUSH — shared store & site engine
   Used by every page. Keeps the bag, badges, drawer, theme, mobile menu,
   toasts, WhatsApp bubble and saved client details in sync.
   ========================================================================== */
(function () {
  "use strict";
  if (window.__VB_STORE__) return;
  window.__VB_STORE__ = true;

  var CONFIG = window.CONFIG || {};
  var KEYS = CONFIG.storageKeys || {};
  var root = document.documentElement;
  var bag = [];
  var listeners = [];
  var activeOverlay = null;
  var lastFocus = null;
  var elements = {};
  var io = null;

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  var TOUCH = window.matchMedia("(hover: none)");

  /* ------------------------------------------------------------------------
     Safe storage & helpers
     ------------------------------------------------------------------------ */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {}
  }

  function removeKey(key) {
    try {
      localStorage.removeItem(key);
    } catch (err) {}
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(n) {
    if (n === null || n === undefined || isNaN(n)) return "";
    var value = Math.round(Number(n));
    var grouped;
    try {
      grouped = value.toLocaleString("en-IN");
    } catch (err) {
      grouped = String(value);
    }
    return CONFIG.currency + grouped;
  }

  function duration(mins) {
    var m = Math.max(0, Math.round(Number(mins) || 0));
    var h = Math.floor(m / 60);
    var rest = m % 60;
    if (h && rest) return h + " h " + rest + " min";
    if (h) return h + " h";
    return rest + " min";
  }

  function durationLong(mins) {
    var m = Math.max(0, Math.round(Number(mins) || 0));
    var h = Math.floor(m / 60);
    var rest = m % 60;
    if (h && rest) return h + " hour" + (h > 1 ? "s" : "") + " " + rest + " min";
    if (h) return h + " hour" + (h > 1 ? "s" : "");
    return rest + " min";
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function catalogue() {
    var data = window.DATA || {};
    return [].concat(data.services || [], data.packages || []);
  }

  function find(id) {
    var list = catalogue();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function kindOf(item) {
    return item && String(item.id).indexOf("pkg-") === 0 ? "package" : "service";
  }

  function categoryIcon(item) {
    if (!item) return "sparkles";
    if (kindOf(item) === "package") return "gift";
    var map = {
      hair: "scissors", skin: "sparkles", nails: "hand",
      makeup: "brush", spa: "flower-2", mens: "scissors"
    };
    return map[item.category] || "sparkles";
  }

  function categoryName(item) {
    if (!item) return "";
    if (kindOf(item) === "package") return item.type + " package";
    var data = window.DATA || {};
    var cats = data.categories || [];
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === item.category) return cats[i].name;
    }
    return item.category || "";
  }

  /* ------------------------------------------------------------------------
     Bag load / persist
     ------------------------------------------------------------------------ */
  function loadBag() {
    var stored = read(KEYS.cart, []);
    if (!Array.isArray(stored)) stored = [];
    var seen = {};
    bag = [];
    stored.forEach(function (id) {
      if (typeof id !== "string") return;
      if (seen[id] || !find(id)) return;
      seen[id] = true;
      bag.push(id);
    });
    write(KEYS.cart, bag);
  }

  function persistBag() {
    write(KEYS.cart, bag);
  }

  function entries() {
    return bag.map(find).filter(Boolean).map(function (item) {
      return Object.assign({}, item, { kind: kindOf(item) });
    });
  }

  function count() {
    return bag.length;
  }

  function subtotal() {
    return entries().reduce(function (sum, item) {
      return sum + Number(item.price || 0);
    }, 0);
  }

  function totalDuration() {
    return entries().reduce(function (sum, item) {
      return sum + Number(item.durationMin || 0);
    }, 0);
  }

  function notify(source) {
    listeners.forEach(function (fn) {
      try { fn(entries()); } catch (err) {}
    });
    renderBagUI();
    if (source) return;
  }

  function syncAddButtons() {
    document.querySelectorAll("[data-add]").forEach(function (btn) {
      var id = btn.getAttribute("data-add");
      var inBag = bag.indexOf(id) > -1;
      btn.classList.toggle("in-bag", inBag);
      btn.setAttribute("aria-pressed", inBag ? "true" : "false");
      if (inBag) btn.setAttribute("title", "Already in your booking bag");
      else btn.removeAttribute("title");
    });
  }

  function add(id, sourceEl) {
    var item = find(id);
    if (!item) return false;

    if (bag.indexOf(id) > -1) {
      toast(item.name + " is already in your bag", "info");
      if (sourceEl) syncAddButtons();
      return false;
    }

    bag.push(id);
    persistBag();
    notify();
    toast(item.name + " added to your bag", "success");

    if (sourceEl) {
      petalBurst(sourceEl);
      flyToBag(sourceEl);
      var label = sourceEl.dataset.defaultLabel;
      if (!label) {
        label = sourceEl.innerHTML;
        sourceEl.dataset.defaultLabel = label;
      }
      sourceEl.classList.add("is-added");
      sourceEl.innerHTML = '<i data-lucide="check"></i><span>Added</span>';
      if (window.lucide) window.lucide.createIcons();
      clearTimeout(sourceEl._addedTimer);
      sourceEl._addedTimer = setTimeout(function () {
        sourceEl.classList.remove("is-added");
        sourceEl.innerHTML = sourceEl.dataset.defaultLabel;
        if (window.lucide) window.lucide.createIcons();
        syncAddButtons();
      }, 1700);
    }
    return true;
  }

  function removeItem(id) {
    var index = bag.indexOf(id);
    if (index < 0) return;
    bag.splice(index, 1);
    persistBag();
    notify();
    syncAddButtons();
    toast("Removed from your bag", "info");
  }

  function clearBag() {
    if (!bag.length) return;
    bag = [];
    persistBag();
    notify();
    syncAddButtons();
  }

  /* ------------------------------------------------------------------------
     Micro-interactions
     ------------------------------------------------------------------------ */
  function bagIconRect() {
    var icon = document.querySelector("[data-bag-icon]");
    if (!icon) return { left: window.innerWidth - 48, top: 30, width: 20, height: 20 };
    return icon.getBoundingClientRect();
  }

  function flyToBag(sourceEl) {
    if (REDUCED.matches) return;
    var from = sourceEl.getBoundingClientRect();
    var to = bagIconRect();
    if (!from.width || !to.width) return;
    var dot = document.createElement("span");
    dot.className = "fly-dot";
    dot.style.left = (from.left + from.width / 2 - 7) + "px";
    dot.style.top = (from.top + from.height / 2 - 7) + "px";
    document.body.appendChild(dot);
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    if (dot.animate) {
      var anim = dot.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + (dx * 0.45) + "px," + (dy * 0.45 - 40) + "px) scale(.8)", opacity: 1, offset: 0.55 },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.25)", opacity: 0.2 }
      ], { duration: 680, easing: "cubic-bezier(.22,1,.36,1)" });
      anim.onfinish = function () { dot.remove(); };
      setTimeout(function () { if (dot.parentNode) dot.remove(); }, 900);
    } else {
      setTimeout(function () { dot.remove(); }, 60);
    }
  }

  function petalBurst(btn) {
    if (REDUCED.matches) return;
    btn.classList.add("petal-burst");
    for (var i = 0; i < 6; i++) {
      var p = document.createElement("span");
      p.className = "burst-petal";
      var angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      var dist = 26 + Math.random() * 22;
      p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      p.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      p.style.setProperty("--dr", Math.round(Math.random() * 140 - 70) + "deg");
      p.style.animationDelay = (i * 12) + "ms";
      btn.appendChild(p);
      (function (node) {
        setTimeout(function () { if (node.parentNode) node.remove(); }, 820);
      })(p);
    }
  }

  function bumpBadges() {
    document.querySelectorAll("[data-bag-badge]").forEach(function (badge) {
      badge.classList.remove("bump");
      void badge.offsetWidth;
      badge.classList.add("bump");
    });
  }

  /* ------------------------------------------------------------------------
     Bag UI
     ------------------------------------------------------------------------ */
  function emptyBagHTML() {
    return '' +
      '<div class="empty-state" style="border:0;background:transparent;padding:3.5rem 1rem">' +
        '<span class="empty-icon"><i data-lucide="calendar-days"></i></span>' +
        '<h3 class="display text-[27px] mt-1">Your bag is empty</h3>' +
        '<p class="mt-2 max-w-[30ch] text-[13px] leading-relaxed text-muted">Choose a service or a package and it will wait here until you pick a time.</p>' +
        '<a href="/#services" data-close-bag class="btn btn-primary btn-sm mt-5">Browse the service menu <i data-lucide="arrow-right"></i></a>' +
        '<a href="/bridal" data-close-bag class="link-line mt-4 text-[12px]">See bridal packages</a>' +
      '</div>';
  }

  function bagRowHTML(item) {
    var thumb = item.img
      ? '<img src="' + esc(item.img) + '" alt="" width="56" height="56" loading="lazy" class="h-14 w-14 rounded-[12px] object-cover" onerror="this.onerror=null;this.src=\'' + esc(item.fallback || "/assets/img/fallback-salon.svg") + '\'">'
      : '<span class="grid h-14 w-14 place-items-center rounded-[12px] border border-line bg-surface2 text-primary"><i data-lucide="' + categoryIcon(item) + '"></i></span>';

    return '' +
      '<article class="flex gap-3 border-b border-line py-4 last:border-0">' +
        thumb +
        '<div class="min-w-0 flex-1">' +
          '<p class="text-[9.5px] font-extrabold uppercase tracking-[.16em] text-muted">' + esc(categoryName(item)) + '</p>' +
          '<p class="mt-0.5 text-[13.5px] font-semibold leading-snug">' + esc(item.name) + '</p>' +
          '<div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">' +
            '<span class="inline-flex items-center gap-1"><i data-lucide="clock-3" class="h-3 w-3"></i>' + duration(item.durationMin) + '</span>' +
            '<span class="font-semibold text-ink">' + money(item.price) + '</span>' +
          '</div>' +
        '</div>' +
        '<button type="button" data-remove="' + esc(item.id) + '" aria-label="Remove ' + esc(item.name) + ' from bag" class="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface2 hover:text-danger">' +
          '<i data-lucide="trash-2" class="h-3.5 w-3.5"></i>' +
        '</button>' +
      '</article>';
  }

  function renderBagUI() {
    if (!elements.drawer) return;

    var list = entries();
    var total = subtotal();
    var mins = totalDuration();
    var badgeCount = document.querySelectorAll("[data-bag-badge]");

    badgeCount.forEach(function (badge) {
      badge.textContent = count();
      badge.classList.toggle("hidden", count() === 0);
    });

    var titleCount = document.getElementById("bag-title-count");
    if (titleCount) titleCount.textContent = count() ? "(" + count() + ")" : "";

    var items = elements.bagItems;
    if (items) {
      items.innerHTML = list.length ? list.map(bagRowHTML).join("") : emptyBagHTML();
    }

    var totalEl = document.getElementById("bag-total");
    if (totalEl) totalEl.textContent = money(total);
    var durationEl = document.getElementById("bag-duration");
    if (durationEl) durationEl.textContent = mins ? durationLong(mins) : "—";
    var foot = document.getElementById("bag-foot");
    if (foot) foot.classList.toggle("hidden", list.length === 0);

    var countLabel = document.getElementById("bag-count-label");
    if (countLabel) countLabel.textContent = count() + (count() === 1 ? " treatment" : " treatments");

    syncAddButtons();
    if (window.lucide) window.lucide.createIcons();
    bumpBadges();
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  function toast(message, type) {
    if (!elements.toast) return;
    var toastEl = elements.toast;
    var icon = type === "error" ? "alert-circle" : type === "info" ? "info" : "check";
    toastEl.setAttribute("data-type", type || "success");
    toastEl.innerHTML = '<i data-lucide="' + icon + '"></i><span class="toast-msg"></span>';
    toastEl.querySelector(".toast-msg").textContent = message;
    toastEl.classList.add("show");
    if (window.lucide) window.lucide.createIcons();
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */
  function themeIsDark() {
    return root.classList.contains("dark");
  }

  function applyThemeLabels() {
    var label = themeIsDark() ? "Switch to light theme" : "Switch to dark theme";
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.setAttribute("aria-pressed", themeIsDark() ? "true" : "false");
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", themeIsDark() ? "#171014" : "#FBF7F4");
  }

  function setTheme(mode, animate) {
    var dark = mode === "dark";
    root.classList.toggle("dark", dark);
    root.dataset.theme = dark ? "dark" : "light";
    write(KEYS.theme, dark ? "dark" : "light");

    if (animate && !REDUCED.matches) {
      root.classList.add("theme-fade");
      setTimeout(function () { root.classList.remove("theme-fade"); }, 320);
    }
    applyThemeLabels();
  }

  function toggleTheme() {
    setTheme(themeIsDark() ? "light" : "dark", true);
  }

  /* ------------------------------------------------------------------------
     Overlays: drawer, mobile menu, shared scrim
     ------------------------------------------------------------------------ */
  function focusable(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      return el.offsetParent !== null || el === document.activeElement;
    });
  }

  function lockScroll() {
    var open = (elements.drawer && elements.drawer.classList.contains("is-open")) ||
      (elements.menu && elements.menu.classList.contains("is-open"));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) document.body.style.paddingRight = "0px";
  }

  function closeOther(except) {
    [elements.drawer, elements.menu].forEach(function (el) {
      if (!el || el === except) return;
      el.classList.remove("is-open");
      el.setAttribute("aria-hidden", "true");
    });
  }

  function openOverlay(el) {
    if (!el) return;
    lastFocus = document.activeElement;
    closeOther(el);
    if (elements.scrim) elements.scrim.classList.add("is-open");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    activeOverlay = el;
    lockScroll();
    setTimeout(function () {
      var first = el.querySelector("[data-autofocus]") || focusable(el)[0];
      if (first) first.focus({ preventScroll: true });
    }, 40);
  }

  function closeOverlay(el, restoreFocus) {
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    if (activeOverlay === el) activeOverlay = null;
    var anyOpen = (elements.drawer && elements.drawer.classList.contains("is-open")) ||
      (elements.menu && elements.menu.classList.contains("is-open"));
    if (elements.scrim && !anyOpen) elements.scrim.classList.remove("is-open");
    lockScroll();
    if (restoreFocus !== false && lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
  }

  function closeAllOverlays(restoreFocus) {
    [elements.drawer, elements.menu].forEach(function (el) {
      if (el) {
        el.classList.remove("is-open");
        el.setAttribute("aria-hidden", "true");
      }
    });
    if (elements.scrim) elements.scrim.classList.remove("is-open");
    activeOverlay = null;
    lockScroll();
    if (restoreFocus !== false && lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
  }

  function trapFocus(e) {
    if (e.key !== "Tab" || !activeOverlay) return;
    var list = focusable(activeOverlay);
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------------
     Global overlays markup
     ------------------------------------------------------------------------ */
  function injectChrome() {
    if (!elements.scrim) {
      var scrim = document.createElement("div");
      scrim.className = "scrim";
      scrim.id = "scrim";
      scrim.setAttribute("data-close-overlay", "");
      document.body.appendChild(scrim);
      elements.scrim = scrim;
    }

    if (!document.getElementById("bag-drawer")) {
      var drawer = document.createElement("aside");
      drawer.id = "bag-drawer";
      drawer.className = "drawer";
      drawer.setAttribute("role", "dialog");
      drawer.setAttribute("aria-modal", "true");
      drawer.setAttribute("aria-labelledby", "bag-title");
      drawer.setAttribute("aria-hidden", "true");
      drawer.innerHTML = '' +
        '<div class="drawer-head">' +
          '<div>' +
            '<p class="eyebrow" style="font-size:.6rem">Your appointment</p>' +
            '<h2 id="bag-title" class="display mt-1 text-[27px]">Booking bag <span id="bag-title-count" class="text-primary"></span></h2>' +
            '<p id="bag-count-label" class="mt-1 text-[11px] text-muted">0 treatments</p>' +
          '</div>' +
          '<button type="button" data-close-bag class="icon-btn" aria-label="Close booking bag" data-autofocus><i data-lucide="x"></i></button>' +
        '</div>' +
        '<div id="bag-items" class="drawer-body"></div>' +
        '<div id="bag-foot" class="drawer-foot hidden">' +
          '<div class="flex items-center justify-between text-[12px] text-muted"><span class="inline-flex items-center gap-1.5"><i data-lucide="clock-3" class="h-3.5 w-3.5"></i>Total time</span><span id="bag-duration" class="font-semibold text-ink">—</span></div>' +
          '<div class="mt-2 flex items-baseline justify-between"><span class="text-[12px] text-muted">Total</span><span id="bag-total" class="display text-[28px] text-primary">৳0</span></div>' +
          '<a href="/booking" class="btn btn-primary btn-block mt-3.5" data-close-bag>Continue to booking <i data-lucide="arrow-right"></i></a>' +
          '<p class="mt-2.5 text-center text-[10.5px] leading-relaxed text-muted">No payment is taken here. We confirm your slot on WhatsApp.</p>' +
        '</div>';
      document.body.appendChild(drawer);
      elements.drawer = drawer;
      elements.bagItems = drawer.querySelector("#bag-items");
    }

    if (!document.getElementById("site-menu")) {
      var menu = document.createElement("div");
      menu.id = "site-menu";
      menu.className = "menu-panel";
      menu.setAttribute("role", "dialog");
      menu.setAttribute("aria-modal", "true");
      menu.setAttribute("aria-label", "Site menu");
      menu.setAttribute("aria-hidden", "true");
      menu.innerHTML = '' +
        '<div class="flex items-center justify-between border-b border-line px-5 py-4">' +
          '<a href="/" class="flex items-center gap-2.5" data-close-menu>' +
            '<img src="/assets/img/logo-light.svg" alt="" width="28" height="34" loading="lazy" decoding="async" class="logo-light">' +
            '<img src="/assets/img/logo-dark.svg" alt="" width="28" height="34" loading="lazy" decoding="async" class="logo-dark">' +
            '<span class="display text-[24px]" data-brand>Velvet Blush</span>' +
          '</a>' +
          '<div class="flex items-center gap-1">' +
            '<button type="button" class="theme-toggle" data-theme-toggle><i data-lucide="sun" class="t-icon icon-sun"></i><i data-lucide="moon" class="t-icon icon-moon"></i></button>' +
            '<button type="button" data-close-menu class="icon-btn" aria-label="Close menu" data-autofocus><i data-lucide="x"></i></button>' +
          '</div>' +
        '</div>' +
        '<nav class="flex-1 px-5 py-6" aria-label="Mobile">' +
          '<a href="/" class="menu-link" data-close-menu style="--i:0"><span>Home</span><span class="idx">01</span></a>' +
          '<a href="/#services" class="menu-link" data-close-menu style="--i:1"><span>Services</span><span class="idx">02</span></a>' +
          '<a href="/bridal" class="menu-link" data-close-menu style="--i:2"><span>Bridal</span><span class="idx">03</span></a>' +
          '<a href="/#spa" class="menu-link" data-close-menu style="--i:3"><span>Spa</span><span class="idx">04</span></a>' +
          '<a href="/#stylists" class="menu-link" data-close-menu style="--i:4"><span>Stylists</span><span class="idx">05</span></a>' +
          '<a href="/#gallery" class="menu-link" data-close-menu style="--i:5"><span>Gallery</span><span class="idx">06</span></a>' +
          '<a href="/#offers" class="menu-link" data-close-menu style="--i:6"><span>Offers</span><span class="idx">07</span></a>' +
          '<a href="/booking" class="menu-link" data-close-menu style="--i:7"><span>Book now</span><span class="idx">08</span></a>' +
        '</nav>' +
        '<div class="mt-auto border-t border-line px-5 py-5">' +
          '<p class="text-[10px] font-extrabold uppercase tracking-[.18em] text-muted">Gulshan 1, Dhaka</p>' +
          '<p class="mt-2 text-[12.5px] text-muted" data-address>House 42, Road 11, Gulshan 1</p>' +
          '<p class="mt-1 text-[12.5px] text-muted" data-hours>10:00 AM – 8:00 PM</p>' +
          '<a href="#" data-wa-link class="btn btn-outline btn-sm mt-4 w-full"><i data-lucide="message-circle"></i> WhatsApp us</a>' +
        '</div>';
      document.body.appendChild(menu);
      elements.menu = menu;
    }

    if (!document.getElementById("toast")) {
      var t = document.createElement("div");
      t.id = "toast";
      t.className = "toast";
      t.setAttribute("role", "status");
      t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
      elements.toast = t;
    }

    if (!document.querySelector(".wa-bubble")) {
      var number = CONFIG.whatsappNumber || "";
      var greeting = CONFIG.whatsappGreeting || "Hi, I want to book an appointment";
      var bubble = document.createElement("a");
      bubble.className = "wa-bubble";
      bubble.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(greeting);
      bubble.target = "_blank";
      bubble.rel = "noopener";
      bubble.setAttribute("aria-label", "Chat with Velvet Blush on WhatsApp");
      bubble.innerHTML = '<span class="wa-tip">' + esc(CONFIG.whatsappBubbleText || "Book your appointment") + '</span>' +
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.45 1.33 4.95L2 22l5.2-1.36a9.9 9.9 0 0 0 4.84 1.25c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm0 18.13c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.09.81.83-3.01-.2-.31a8.14 8.14 0 0 1-1.25-4.32c0-4.5 3.66-8.16 8.16-8.16 4.5 0 8.16 3.66 8.16 8.16 0 4.5-3.66 8.17-8.16 8.17Zm4.47-6.11c-.24-.12-1.45-.71-1.67-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.24-.12-1.03-.38-1.96-1.21-.72-.64-1.21-1.44-1.35-1.68-.14-.24-.02-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.75-1.82-.2-.48-.4-.41-.55-.42-.14-.01-.3-.01-.46-.01-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.16 1.51.1.46-.07 1.45-.59 1.65-1.17.2-.57.2-1.06.14-1.17-.06-.11-.22-.17-.46-.29Z"/></svg>';
      document.body.appendChild(bubble);
      elements.waBubble = bubble;

      try {
        if (!read(KEYS.waTip, false)) {
          setTimeout(function () {
            bubble.classList.add("tip-show");
            setTimeout(function () { bubble.classList.remove("tip-show"); }, 4200);
            write(KEYS.waTip, true);
          }, 4000);
        }
      } catch (err) {}
    }

    if (!document.querySelector(".back-top")) {
      var top = document.createElement("button");
      top.type = "button";
      top.className = "back-top";
      top.setAttribute("aria-label", "Back to top");
      top.innerHTML = '<i data-lucide="arrow-up"></i>';
      document.body.appendChild(top);
      elements.backTop = top;
    }
  }

  /* ------------------------------------------------------------------------
     Config injection
     ------------------------------------------------------------------------ */
  function timeLabel(hhmm) {
    var parts = String(hhmm || "00:00").split(":");
    var h = Number(parts[0]) || 0;
    var m = Number(parts[1]) || 0;
    var ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + ":" + pad(m) + " " + ampm;
  }

  function hoursText() {
    var hours = CONFIG.openHours || {};
    var closed = (hours.closedDays || []).join(", ");
    return timeLabel(hours.start) + " – " + timeLabel(hours.end) + (closed ? " · Closed " + closed : "");
  }

  function openHoursShort() {
    var hours = CONFIG.openHours || {};
    return timeLabel(hours.start) + " – " + timeLabel(hours.end);
  }

  function dayCode(date) {
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()];
  }

  function isClosed(date) {
    var closed = (CONFIG.openHours && CONFIG.openHours.closedDays) || [];
    return closed.indexOf(dayCode(date)) > -1;
  }

  function formatDate(date) {
    try {
      return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    } catch (err) {
      return dayCode(date) + " " + date.getDate();
    }
  }

  function formatDateLong(date) {
    try {
      return date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (err) {
      return formatDate(date);
    }
  }

  function dateKey(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function openStatus() {
    var hours = CONFIG.openHours || {};
    var now = new Date();
    var minutes = now.getHours() * 60 + now.getMinutes();
    var start = Number(String(hours.start || "10:00").split(":")[0]) * 60 + Number(String(hours.start || "10:00").split(":")[1] || 0);
    var end = Number(String(hours.end || "20:00").split(":")[0]) * 60 + Number(String(hours.end || "20:00").split(":")[1] || 0);
    var todayClosed = isClosed(now);

    if (!todayClosed && minutes >= start && minutes < end) {
      return { open: true, short: "Open now · until " + timeLabel(hours.end), detail: "Open now, until " + timeLabel(hours.end) };
    }
    if (!todayClosed && minutes < start) {
      return { open: false, short: "Opens today at " + timeLabel(hours.start), detail: "Opens today at " + timeLabel(hours.start) };
    }

    var probe = new Date(now);
    for (var i = 1; i <= 7; i++) {
      probe.setDate(now.getDate() + i);
      if (!isClosed(probe)) {
        var label = i === 1 ? "tomorrow" : dayCode(probe);
        return {
          open: false,
          short: "Closed · opens " + label + " at " + timeLabel(hours.start),
          detail: "Opens " + label + " at " + timeLabel(hours.start)
        };
      }
    }
    return { open: false, short: "Closed today", detail: "Closed today" };
  }

  function fillConfig() {
    function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

    all("[data-brand]").forEach(function (el) { el.textContent = CONFIG.brandName || "Velvet Blush"; });
    all("[data-tagline]").forEach(function (el) { el.textContent = CONFIG.brandTagline || ""; });
    all("[data-phone]").forEach(function (el) { el.textContent = (CONFIG.contact || {}).phoneDisplay || ""; });
    all("[data-phone-link]").forEach(function (el) {
      el.href = "tel:" + ((CONFIG.contact || {}).phoneRaw || "");
      el.setAttribute("aria-label", "Call " + (CONFIG.brandName || "the salon") + " on " + ((CONFIG.contact || {}).phoneDisplay || ""));
    });
    all("[data-email]").forEach(function (el) { el.textContent = (CONFIG.contact || {}).email || ""; });
    all("[data-email-link]").forEach(function (el) { el.href = "mailto:" + ((CONFIG.contact || {}).email || ""); });
    all("[data-address]").forEach(function (el) { el.textContent = (CONFIG.contact || {}).address || ""; });
    all("[data-map-link]").forEach(function (el) { el.href = (CONFIG.contact || {}).mapUrl || "#"; });
    all("[data-hours]").forEach(function (el) { el.textContent = hoursText(); });
    all("[data-hours-short]").forEach(function (el) { el.textContent = openHoursShort(); });
    var status = openStatus();
    all("[data-open-status]").forEach(function (el) { el.textContent = status.short; });
    all("[data-open-dot]").forEach(function (el) {
      el.classList.toggle("bg-ok", status.open);
      el.classList.toggle("bg-gold", !status.open);
    });
    all("[data-founded]").forEach(function (el) { el.textContent = CONFIG.foundedYear || new Date().getFullYear(); });
    all("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
    all("[data-trial-fee]").forEach(function (el) { el.textContent = money(CONFIG.trialSessionFee || 0); });
    all("[data-home-fee]").forEach(function (el) { el.textContent = money(CONFIG.homeServiceFee || 0); });

    all("[data-wa-link]").forEach(function (el) {
      var text = el.getAttribute("data-wa-text") || CONFIG.whatsappGreeting || "Hi, I want to book an appointment";
      el.href = waURL(text);
      el.target = "_blank";
      el.rel = "noopener";
    });

    all("[data-social]").forEach(function (el) {
      var key = el.getAttribute("data-social");
      var url = (CONFIG.social || {})[key];
      if (url) el.href = url;
      el.target = "_blank";
      el.rel = "noopener";
    });

    all("[data-map-query]").forEach(function (el) {
      el.textContent = (CONFIG.contact || {}).mapQuery || "";
    });

    all("[data-brand-alt]").forEach(function (el) {
      el.setAttribute("alt", CONFIG.brandName || "Salon");
    });
  }

  /* ------------------------------------------------------------------------
     Reference IDs & WhatsApp
     ------------------------------------------------------------------------ */
  function refId() {
    var d = new Date();
    var y = String(d.getFullYear()).slice(-2);
    var m = pad(d.getMonth() + 1);
    var day = pad(d.getDate());
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var code = "";
    for (var i = 0; i < 4; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    return (CONFIG.refPrefix || "VB") + "-" + y + m + day + "-" + code;
  }

  function waURL(message) {
    var text = String(message == null ? "" : message);
    var encoded = encodeURIComponent(text);
    if (encoded.length > 1800) {
      while (encoded.length > 1780 && text.length > 40) {
        text = text.slice(0, -40);
        encoded = encodeURIComponent(text + "…");
      }
    }
    var number = String(CONFIG.whatsappNumber || "").replace(/[^0-9]/g, "");
    return "https://wa.me/" + number + "?text=" + encoded;
  }

  /* ------------------------------------------------------------------------
     Saved client & local history
     ------------------------------------------------------------------------ */
  function getClient() {
    var data = read(KEYS.client, {});
    return data && typeof data === "object" ? data : {};
  }

  function saveClient(data) {
    var current = getClient();
    var next = Object.assign({}, current, data);
    write(KEYS.client, next);
    return next;
  }

  function clearClient() {
    removeKey(KEYS.client);
  }

  function getHistory() {
    var list = read(KEYS.history, []);
    return Array.isArray(list) ? list : [];
  }

  function addHistory(entry) {
    var list = getHistory();
    list.unshift(entry);
    write(KEYS.history, list.slice(0, 20));
  }

  function getRecent() {
    var list = read(KEYS.recent, []);
    return Array.isArray(list) ? list.filter(function (id) { return !!find(id); }) : [];
  }

  function addRecent(id) {
    var list = getRecent().filter(function (x) { return x !== id; });
    list.unshift(id);
    write(KEYS.recent, list.slice(0, 8));
  }

  /* ------------------------------------------------------------------------
     Images & reveal
     ------------------------------------------------------------------------ */
  function initImages(scope) {
    (scope || document).querySelectorAll("img.img-fade").forEach(function (img) {
      if (img.complete) {
        img.classList.add("is-loaded");
      } else {
        if (img.dataset.fadeBound) return;
        img.dataset.fadeBound = "1";
        img.addEventListener("load", function () { img.classList.add("is-loaded"); });
      }
    });
  }

  function reveal(scope) {
    if (REDUCED.matches || !("IntersectionObserver" in window)) {
      (scope || document).querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (items) {
        items.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.07 });
    }
    (scope || document).querySelectorAll("[data-reveal]:not(.is-in)").forEach(function (el) {
      io.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Global wiring
     ------------------------------------------------------------------------ */
  function wire() {
    document.addEventListener("click", function (e) {
      var addBtn = e.target.closest("[data-add]");
      if (addBtn) {
        e.preventDefault();
        add(addBtn.getAttribute("data-add"), addBtn);
        return;
      }

      if (e.target.closest("[data-open-bag]") || e.target.closest("[data-open-drawer]")) {
        e.preventDefault();
        openOverlay(elements.drawer);
        return;
      }

      var closeBag = e.target.closest("[data-close-bag]");
      if (closeBag) {
        closeOverlay(elements.drawer, closeBag.tagName !== "A");
        if (closeBag.tagName !== "A") e.preventDefault();
        return;
      }

      if (e.target.closest("[data-menu-open]")) {
        e.preventDefault();
        openOverlay(elements.menu);
        return;
      }

      var closeMenu = e.target.closest("[data-close-menu]");
      if (closeMenu) {
        closeOverlay(elements.menu, closeMenu.tagName !== "A");
        if (closeMenu.tagName !== "A") e.preventDefault();
        return;
      }

      if (e.target.closest("[data-close-overlay]")) {
        closeAllOverlays();
        return;
      }

      if (e.target.closest("[data-theme-toggle]")) {
        e.preventDefault();
        toggleTheme();
        return;
      }

      var rem = e.target.closest("[data-remove]");
      if (rem) {
        e.preventDefault();
        removeItem(rem.getAttribute("data-remove"));
        return;
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && activeOverlay) {
        closeAllOverlays();
        return;
      }
      trapFocus(e);
    });

    var backTop = document.querySelector(".back-top");
    if (backTop) {
      backTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: REDUCED.matches ? "auto" : "smooth" });
      });
      var onScroll = function () {
        backTop.classList.toggle("is-visible", window.scrollY > 640);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    window.addEventListener("storage", function (e) {
      if (e.key === KEYS.cart) {
        loadBag();
        renderBagUI();
      }
      if (e.key === KEYS.theme && e.newValue) {
        var next = String(e.newValue).replace(/"/g, "");
        if (next === "dark" || next === "light") setTheme(next, false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  function init() {
    loadBag();
    injectChrome();
    fillConfig();
    renderBagUI();
    applyThemeLabels();
    wire();
    initImages(document);
    reveal(document);

    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      if (REDUCED.matches) el.classList.add("is-in");
    });

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  window.Store = {
    config: CONFIG,
    money: money,
    duration: duration,
    durationLong: durationLong,
    esc: esc,
    find: find,
    kindOf: kindOf,
    categoryName: categoryName,
    categoryIcon: categoryIcon,
    entries: entries,
    count: count,
    subtotal: subtotal,
    totalDuration: totalDuration,
    add: add,
    remove: removeItem,
    clear: clearBag,
    toast: toast,
    renderBagUI: renderBagUI,
    syncAddButtons: syncAddButtons,
    openBag: function () { openOverlay(elements.drawer); },
    closeBag: function () { closeOverlay(elements.drawer); },
    openMenu: function () { openOverlay(elements.menu); },
    closeMenu: function () { closeOverlay(elements.menu); },
    closeAll: closeAllOverlays,
    onChange: function (fn) { listeners.push(fn); },
    theme: { get: themeIsDark, set: setTheme, toggle: toggleTheme },
    refId: refId,
    waURL: waURL,
    getClient: getClient,
    saveClient: saveClient,
    clearClient: clearClient,
    getHistory: getHistory,
    addHistory: addHistory,
    getRecent: getRecent,
    addRecent: addRecent,
    dayCode: dayCode,
    isClosed: isClosed,
    formatDate: formatDate,
    formatDateLong: formatDateLong,
    formatDateKey: dateKey,
    timeLabel: timeLabel,
    hoursText: hoursText,
    openHours: openHoursShort,
    openStatus: openStatus,
    initImages: initImages,
    reveal: reveal
  };

  if (document.body) {
    init();
  } else {
    document.addEventListener("DOMContentLoaded", init);
  }
})();
