/* Portfolio motion. Only runs with JS and without prefers-reduced-motion:
   otherwise html.hm / html.rv are never set and the page is fully static,
   with every section, phone and number visible. */
(function () {
  var R = document.documentElement;
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var nav = document.getElementById("mainnav");
  var btn = document.querySelector(".menu");

  /* Assemble contact links so the address is not in the HTML */
  (function () {
    var u = ["roryrdilks", "gmail", "com"];
    var href = "mailto:" + u[0] + "@" + u[1] + "." + u[2] + "?subject=Hello%20Rory";
    document.querySelectorAll(".js-mail").forEach(function (el) { el.href = href; });
  })();

  /* Menu: label switches to Close while open */
  if (btn && nav) {
    var setMenu = function (open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("open", open);
      btn.textContent = open ? "Close" : "Menu";
    };
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* Swipe strips: keyboard focus only when they scroll; hide the peeked caption */
  var strips = [].slice.call(document.querySelectorAll(".strip"));
  function syncStrip(s) {
    s.querySelectorAll("figure").forEach(function (fig) {
      var c = fig.offsetLeft + fig.offsetWidth / 2;
      fig.classList.toggle("is-current", c >= s.scrollLeft && c < s.scrollLeft + s.clientWidth);
    });
  }
  function stripSetup() {
    strips.forEach(function (s) {
      var scrolls = s.scrollWidth > s.clientWidth + 2;
      s.classList.toggle("peek", scrolls);
      if (scrolls) { s.setAttribute("tabindex", "0"); syncStrip(s); }
      else { s.removeAttribute("tabindex"); s.querySelectorAll("figure").forEach(function (f) { f.classList.remove("is-current"); }); }
    });
  }
  strips.forEach(function (s) { s.addEventListener("scroll", function () { syncStrip(s); }, { passive: true }); });
  stripSetup();
  window.addEventListener("resize", stripSetup);

  /* Case studies: a sheet with JS (bottom sheet on a phone, side panel on a
     laptop). Without JS, or without <dialog>, the details open in place. */
  var sheet = document.getElementById("sheet");
  if (sheet && typeof sheet.showModal === "function") {
    var sBody = sheet.querySelector(".sheet-body");
    var sTitle = sheet.querySelector("#sheet-title");
    var lastSummary = null;
    var closeSheet = function () { if (sheet.open) sheet.close(); };
    document.querySelectorAll("details.case > summary").forEach(function (sum) {
      sum.setAttribute("aria-haspopup", "dialog");
      sum.addEventListener("click", function (e) {
        e.preventDefault();
        var d = sum.parentNode, app = d.closest(".app, .idea");
        var h = app && (app.querySelector("h3") || app.querySelector(".idea-title"));
        sTitle.textContent = h ? h.textContent : "Case study";
        sheet.style.setProperty("--accent", app ? getComputedStyle(app).getPropertyValue("--accent") : "");
        sBody.innerHTML = "";
        sBody.appendChild(d.querySelector(".case-body").cloneNode(true));
        sBody.scrollTop = 0;
        lastSummary = sum;
        sheet.showModal();
        R.classList.add("sheet-open");
        if (location.hash !== "#" + d.id && history.replaceState) history.replaceState(null, "", "#" + d.id);
      });
    });
    sheet.querySelector(".sheet-close").addEventListener("click", closeSheet);
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
    sheet.addEventListener("close", function () {
      R.classList.remove("sheet-open");
      if (history.replaceState && /^#(?:case|idea)-/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
      if (lastSummary) lastSummary.focus();
    });
    /* A shared link such as #case-fitness opens that case study */
    var m = /^#((?:case|idea)-[a-z-]+)$/.exec(location.hash);
    var target = m && document.getElementById(m[1]);
    if (target) { (target.querySelector("summary") || target.querySelector(".idea-case summary")).click(); }
  }
  /* Printing: every case study is printed open */
  window.addEventListener("beforeprint", function () { document.querySelectorAll("details").forEach(function (d) { d.setAttribute("data-was", d.open ? "1" : ""); d.open = true; }); });
  window.addEventListener("afterprint", function () { document.querySelectorAll("details").forEach(function (d) { d.open = d.getAttribute("data-was") === "1"; }); });

  if (reduced || !("IntersectionObserver" in window) || !window.requestAnimationFrame) return;

  R.classList.add("rv");
  var hero = document.querySelector(".hero");
  var stick = hero && hero.querySelector(".hero-stick");
  var text = hero && hero.querySelector(".hero-text");
  var phones = hero ? [].slice.call(hero.querySelectorAll(".ph")) : [];
  var N = phones.length;
  if (hero && stick && text && N >= 2) R.classList.add("hm");

  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeIO = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var easeIn = function (t) { return t * t * t; };

  // Fan poses for any number of phones: K is each phone's place from the
  // middle, outer phones tilt and drop more, the middle ones sit on top.
  var mid = (N - 1) / 2, K = [], ROT = [], ARC = [], Z = [];
  for (var q = 0; q < N; q++) {
    var u = mid ? (q - mid) / mid : 0;
    K.push(q - mid); ROT.push(u * (N > 4 ? 13 : 11)); ARC.push(N > 4 ? 40 * u * u : (Math.abs(u) < 0.5 ? 6 : 30));
    Z.push(1 + Math.round((1 - Math.abs(u)) * 2));
  }
  var FAN = N > 4 ? 0.52 : 0.64, STAG = 0.15 / Math.max(1, N - 1);
  // Phone grid: two rows, the top one takes the odd phone
  var COLS = Math.ceil(N / 2);
  var t0 = performance.now(), introMs = 1500, busy = false, geo = null;

  function measure() {
    var vw = R.clientWidth || window.innerWidth;
    var vh = stick.clientHeight || window.innerHeight;
    var anchor = text.offsetTop + text.offsetHeight + (vw <= 720 ? 26 : 34);
    var avail = vh - anchor;
    var cap = vw <= 720 ? vw * 0.3 : Math.min(vw * 0.18, 210);
    var W = Math.max(92, Math.min(cap, (avail + 50) / 1.703));
    var gap = Math.max(12, W * 0.14);
    var s = Math.min(vw <= 720 ? 1 : 1.12, Math.min(vw - 28, 1120) / (N * W + (N - 1) * gap));
    var H = W * 1.703;
    var rowTop = Math.max(70, (vh - H * s) / 2 - 18);
    // On a phone the phones line up in two rows, so they stay big enough to read
    var grid = vw <= 720;
    if (grid) {
      var tag = 44, avail2 = vh - 100;
      s = Math.min(1.25, (vw - 48 - (COLS - 1) * gap) / (COLS * W), (avail2 - gap - 2 * tag) / (2 * H));
      rowTop = Math.max(84, 64 + (vh - 64 - (2 * H * s + gap + 2 * tag)) / 2);
    }
    var kids = [].slice.call(text.children);
    var offIn = function (el) { var y = 0; while (el && el !== stick) { y += el.offsetTop; el = el.offsetParent; } return y; };
    var hdr = document.querySelector(".top");
    // where each line sits on screen while the hero is pinned (stick top = 0)
    geo = { vw: vw, vh: vh, anchor: anchor, W: W, gap: gap, s: s, H: H, rowTop: rowTop, grid: grid,
      kids: kids, kidTop: kids.map(offIn),
      headH: hdr ? hdr.offsetHeight + 4 : 70 };
    phones.forEach(function (ph) {
      ph.style.width = W.toFixed(1) + "px";
      ph.style.marginLeft = (-W / 2).toFixed(1) + "px";
    });
  }

  function drawHero(now) {
    var g = geo, r = hero.getBoundingClientRect();
    var p = clamp(-r.top / Math.max(1, r.height - g.vh));
    var a = easeIO(clamp(p / 0.5));
    hero.style.setProperty("--hp", p.toFixed(4));

    // The headline moves up in step with the phones, so a rising phone never
    // slides over the words or buttons; it has faded out before the row forms.
    // Each line fades only as it slides up under the header, so the buttons
    // stay solid while they are fully on screen.
    // (with smaller phones the row sits lower, so also lift the text clear of the header)
    var lift = Math.max(0, g.anchor - g.rowTop + 40, g.anchor - g.headH + 20);
    var shift = Math.max(p * 70, a * lift);
    text.style.opacity = "1";
    text.style.transform = "translate3d(0," + (-shift).toFixed(1) + "px,0)";
    var edge = g.headH, stickTop = stick.getBoundingClientRect().top;
    var anyVisible = false;
    for (var k = 0; k < g.kids.length; k++) {
      var kid = g.kids[k], top = stickTop + g.kidTop[k] - shift;
      // Buttons stay solid until they reach the header; other lines fade earlier.
      var zone = kid.classList.contains("hero-actions") ? 24 : 70;
      var ko = clamp((top - edge) / zone);
      if (ko > 0.01) anyVisible = true;
      kid.style.opacity = ko.toFixed(3);
      kid.style.pointerEvents = ko < 0.3 ? "none" : "";
    }
    text.style.visibility = anyVisible ? "" : "hidden";

    var introDone = true;
    phones.forEach(function (ph, i) {
      var ti = clamp((now - t0 - 260 - i * 120) / 950);
      if (ti < 1) introDone = false;
      var e = easeOut(ti);
      var sc = g.W / 190;
      // pose 0: hidden low; pose 1: fan behind the name; pose 2: a straight row; then drop out into the apps
      var fx = K[i] * g.W * FAN, fy = g.anchor + ARC[i] * sc, fr = ROT[i];
      var bx = lerp(0, fx, e), by = lerp(g.anchor + 140, fy, e), br = lerp(0, fr, e);
      var rx = K[i] * (g.W + g.gap) * g.s, ry = g.rowTop;
      if (g.grid) {
        var row = i < COLS ? 0 : 1, inRow = row ? N - COLS : COLS, col = row ? i - COLS : i;
        rx = (col - (inRow - 1) / 2) * (g.W * g.s + g.gap);
        ry = g.rowTop + (row ? g.H * g.s + g.gap + 44 : 0);
      }
      var x = lerp(bx, rx, a), y = lerp(by, ry, a), rot = lerp(br, 0, a), scale = lerp(1, g.s, a);
      var d = easeIn(clamp((p - 0.56 - i * STAG) / 0.3));
      y += d * (g.vh - g.rowTop + 60);
      var o = e * (1 - clamp((d - 0.7) / 0.3));
      ph.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg) scale(" + scale.toFixed(4) + ")";
      ph.style.opacity = o.toFixed(3);
      ph.style.zIndex = a > 0.5 ? 1 : Z[i];
      var tag = ph.querySelector(".ph-tag");
      if (tag) tag.style.opacity = (clamp((a - 0.65) / 0.35) * clamp(1 - d * 2.5)).toFixed(3);
    });
    return introDone;
  }

  /* Screenshot strips drift a little as they pass through the screen */
  function drift() {
    var vh = window.innerHeight;
    strips.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var f = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      var figs = s.querySelectorAll("figure");
      if (figs[0]) figs[0].style.transform = "translate3d(0," + (f * -10).toFixed(1) + "px,0)";
      if (figs[1]) figs[1].style.transform = "translate3d(0," + (f * 16).toFixed(1) + "px,0)";
    });
  }

  function frame(now) {
    busy = false;
    var more = false;
    if (R.classList.contains("hm")) {
      if (!geo) measure();
      var r = hero.getBoundingClientRect();
      if (r.bottom > -50 || now - t0 < introMs) more = !drawHero(now);
    }
    drift();
    if (more) req();
  }
  function req() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", function () { geo = null; req(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { geo = null; req(); });
  req();

  /* Reveals: headings fade up, app text and strips slide in from their own side */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal, .slide").forEach(function (el) { io.observe(el); });

  /* Each app's colour rule draws across as the section arrives */
  var ruleIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("drawn"); ruleIo.unobserve(en.target); }
    });
  }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".app").forEach(function (el) { ruleIo.observe(el); });

  /* Numbers count up once. The HTML already holds the final value. */
  var fmt = window.Intl ? new Intl.NumberFormat("en-GB") : { format: String };
  var countIo = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      countIo.unobserve(en.target);
      var el = en.target, raw = el.textContent, m = raw.match(/^(\D*)([\d,]+)(\D*)$/);
      if (!m) return;
      var to = parseInt(m[2].replace(/,/g, ""), 10), start = performance.now(), dur = 1100;
      el.style.minWidth = el.offsetWidth + "px";
      el.style.display = "inline-block";
      (function tick(now) {
        var t = clamp((now - start) / dur);
        el.textContent = m[1] + fmt.format(Math.round(to * easeOut(t))) + m[3];
        if (t < 1) requestAnimationFrame(tick); else { el.textContent = raw; el.style.minWidth = ""; el.style.display = ""; }
      })(start);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll(".count").forEach(function (el) { countIo.observe(el); });
})();
