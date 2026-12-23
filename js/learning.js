/* Smartup Learning: motion, site search, media viewer, filters, forms (they reach the Smart Up team) and the progress of a request. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var G = !reduce && window.gsap ? window.gsap : null;
  if (G && window.ScrollTrigger) G.registerPlugin(window.ScrollTrigger);
  var PAGE = document.body.getAttribute("data-page") || "";

  function toast(t) { var el = $("#toast"); if (!el) return; el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove("on"); }, 3200); }
  function hop(svg) { if (!svg) return; svg.classList.remove("is-hop"); void svg.getBoundingClientRect(); svg.classList.add("is-hop"); }

  /* ---------------- small interactions ---------------- */
  function depth() {
    var host = $(".hero, .phero"); if (!host || !fine || reduce) return;
    var items = $$("[data-depth]", host); if (!items.length) return;
    host.addEventListener("pointermove", function (e) {
      var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      items.forEach(function (el) { var d = +el.dataset.depth; el.style.translate = (x * d).toFixed(1) + "px " + (y * d).toFixed(1) + "px"; });
    });
  }
  function parallax() {
    if (!G || !window.ScrollTrigger) return;
    $$("[data-parallax] img").forEach(function (im) {
      G.fromTo(im, { yPercent: -8 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
    });
    $$(".collage .cph--main, .phero__art").forEach(function (el) {
      G.to(el, { yPercent: 8, ease: "none", scrollTrigger: { trigger: el, start: "top top+=80", end: "bottom top", scrub: true } });
    });
  }

  /* ---------------- text splitting + reveals ---------------- */
  function split() {
    $$(".split").forEach(function (h) {
      var out = "";
      [].slice.call(h.childNodes).forEach(function (n) {
        if (n.nodeType === 3) out += n.textContent.split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) || !w ? w : '<span class="w"><span>' + w + "</span></span>"; }).join("");
        else if (n.nodeType === 1) {
          var tag = n.tagName.toLowerCase();
          out += n.textContent.split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) || !w ? w : '<span class="w"><span><' + tag + ">" + w + "</" + tag + "></span></span>"; }).join("");
        }
      });
      h.innerHTML = out;
    });
  }
  var io;
  function reveals() {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var sibs = $$("[data-r]", e.target.parentNode).filter(function (x) { return !x.classList.contains("is-in"); });
        var i = Math.max(0, sibs.indexOf(e.target));
        e.target.style.transitionDelay = Math.min(i, 6) * 70 + "ms";
        e.target.classList.add("is-in"); io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: .08 });
    $$("[data-r]").forEach(function (el) { io.observe(el); });
    if (G) $$(".split").forEach(function (h) { G.from($$(".w > span", h), { yPercent: 115, duration: 1, stagger: .045, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%" } }); });
  }
  function fmt(n, f) { return f === "in" ? n.toLocaleString("en-IN") : String(n); }
  function counters() {
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; o.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, f = el.dataset.fmt, t0 = performance.now(), d = 1100;
        if (reduce || to < 50 || (to > 1900 && to < 2100)) return; // small numbers and years are simply there
        var from = Math.round(to * .6);
        (function step(t) { var k = Math.min(1, (t - t0) / d), v = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(from + (to - from) * v), f); if (k < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: .6 });
    $$("[data-count]").forEach(function (el) { o.observe(el); });
  }
  function timeline() {
    var p = $(".tl__line path"); if (!p) return;
    if (G && window.ScrollTrigger) G.to(p, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".tl", start: "top 70%", end: "bottom 70%", scrub: .5 } });
    else p.style.strokeDashoffset = 0;
  }

  /* ---------------- nav, progress, drawer, mega, to-top ---------------- */
  function nav() {
    var n = $("#nav"), cta = $(".mcta"), top = $(".totop"), last = 0;
    function on() {
      var y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      n.classList.toggle("is-scrolled", y > 20);
      n.classList.toggle("is-hidden", y > 400 && y > last + 2 && !document.body.classList.contains("menu-open") && $("#mega").hidden);
      last = y;
      var form = $(".form"), inForm = form && (function (r) { return r.top < innerHeight && r.bottom > 0; })(form.getBoundingClientRect());
      if (cta) cta.classList.toggle("is-on", y > innerHeight * .6 && !inForm && PAGE !== "demo");
      if (top) top.classList.toggle("is-on", y > innerHeight * 1.2);
    }
    addEventListener("scroll", on, { passive: true }); on();
    if (top) top.addEventListener("click", function () { hop($("svg", top)); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
    var btn = $(".nav__menu"), dr = $("#drawer");
    function close() { dr.hidden = true; document.body.classList.remove("menu-open"); btn.setAttribute("aria-expanded", "false"); btn.innerHTML = '<svg width="22" height="22"><use href="#i-menu"/></svg>'; }
    btn.addEventListener("click", function () {
      if (!dr.hidden) return close();
      dr.hidden = false; document.body.classList.add("menu-open"); btn.setAttribute("aria-expanded", "true"); btn.innerHTML = '<svg width="22" height="22"><use href="#i-x"/></svg>';
     
      if (G) G.from($$("#drawer a"), { x: 30, opacity: 0, duration: .5, stagger: .025, ease: "power3.out" });
    });
    addEventListener("keydown", function (e) { if (e.key === "Escape") { if (!dr.hidden) close(); megaClose(); } });
    var mb = $(".more__btn"), mega = $("#mega");
    function megaClose() { if (!mega.hidden) { mega.hidden = true; mb.setAttribute("aria-expanded", "false"); } }
    mb.addEventListener("click", function (e) { e.stopPropagation(); var open = mega.hidden; mega.hidden = !open; mb.setAttribute("aria-expanded", open ? "true" : "false"); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".more")) megaClose(); });
  }
  function intro() {
    if (!G) return;
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__t .ln > span, .phero__t .ln > span", { yPercent: 115, duration: 1.3, stagger: .1 }, .05)
      .from("[data-in]", { y: 26, opacity: 0, duration: 1, stagger: .07 }, .3);
    if ($(".collage")) tl.from(".cph", { y: 40, opacity: 0, duration: 1.1, stagger: .12 }, .2).from(".collage__owl, .chip", { y: 16, opacity: 0, duration: .8, stagger: .12 }, .7);
    if ($(".phero__art")) tl.from(".phero__art > *", { y: 36, opacity: 0, duration: 1.1, stagger: .1 }, .25);
  }

  /* ---------------- tabs ---------------- */
  function tabs() {
    $$("[data-tabs]").forEach(function (t) {
      var pill = $(".seg__pill", t), btns = $$(".seg button", t);
      function place(b) { pill.style.width = b.offsetWidth + "px"; pill.style.transform = "translateX(" + b.offsetLeft + "px)"; }
      function sel(b, anim) {
        btns.forEach(function (x) { x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        place(b);
        $$(".tabpanel", t).forEach(function (p) { p.hidden = p.dataset.panel !== b.dataset.tab; });
        var shown = $('.tabpanel[data-panel="' + b.dataset.tab + '"]', t);
        $$("[data-r]", shown).forEach(function (x) { x.classList.add("is-in"); });
        if (anim && G) G.from($$(".prog, .state > *, .cgrp, .incl", shown), { y: 30, opacity: 0, duration: .7, stagger: .07, ease: "power3.out" });
      }
      btns.forEach(function (b) { b.addEventListener("click", function () { if (b.getAttribute("aria-selected") !== "true") sel(b, true); }); });
      place(btns[0]);
      addEventListener("resize", function () { place($('[aria-selected="true"]', t)); });
    });
  }

  /* ---------------- filters ---------------- */
  function chipset(name, onPick) {
    var box = $('[data-filter="' + name + '"]'); if (!box) return;
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".chip2"); if (!b) return;
      $$(".chip2", box).forEach(function (x) { x.classList.toggle("on", x === b); });
      onPick(b);
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  }
  function popIn(els) { els.forEach(function (x) { x.classList.add("is-in"); }); if (G) G.fromTo(els.slice(0, 24), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .03, ease: "power3.out", clearProps: "transform,opacity" }); }
  function filters() {
    var y = "all", b = "all";
    function results() {
      $$(".ygrp").forEach(function (g) {
        var showY = y === "all" || g.dataset.year === y, any = false;
        $$(".exam, .sum", g).forEach(function (x) { var ok = showY && (b === "all" || x.dataset.board === b); x.classList.toggle("is-hide", !ok); any = any || ok; });
        g.classList.toggle("is-hide", !any);
      });
      var nr = $(".nores"); if (nr) nr.hidden = !!$(".ygrp:not(.is-hide)");
      popIn($$(".ygrp:not(.is-hide) .pst, .ygrp:not(.is-hide) .sum"));
    }
    chipset("year", function (c) { y = c.dataset.y; results(); });
    chipset("board", function (c) { b = c.dataset.b; results(); });
    chipset("group", function (c) { var g = c.dataset.g; var shown = []; $$(".tch").forEach(function (t) { var ok = g === "all" || t.dataset.g === g; t.classList.toggle("is-hide", !ok); if (ok) shown.push(t); }); popIn(shown); });
    chipset("cat", function (c) { var k = c.dataset.c; var shown = []; $$(".ev").forEach(function (t) { var ok = k === "all" || t.dataset.c === k; t.classList.toggle("is-hide", !ok); if (ok) shown.push(t); }); popIn(shown); });
    chipset("vcat", function (c) { var k = c.dataset.v; var shown = []; $$(".vgrp").forEach(function (t) { var ok = k === "all" || t.dataset.v === k; t.classList.toggle("is-hide", !ok); if (ok) shown.push.apply(shown, $$(".yt", t)); }); popIn(shown); });
    // Ask Smartup: topic chips + live search with highlight
    var topic = "all", s = $("#qSearch");
    function faq() {
      var q = s ? s.value.trim().toLowerCase() : "", hits = 0;
      $$(".qgrp").forEach(function (g) {
        var okT = topic === "all" || g.dataset.t === topic, any = false;
        $$(".q", g).forEach(function (d) {
          var sum = $("summary", d), a = $(".q__a p", d);
          if (!d.dataset.raw) { d.dataset.raw = sum.firstChild.textContent; d.dataset.ans = a.innerHTML; }
          var txt = (d.dataset.raw + " " + a.textContent).toLowerCase(), ok = okT && (!q || txt.indexOf(q) > -1);
          d.classList.toggle("is-hide", !ok); any = any || ok; if (ok) hits++;
          sum.firstChild.textContent = d.dataset.raw;
          if (q && ok) { d.open = true; mark(sum, q); } else if (!q) d.open = false;
        });
        g.classList.toggle("is-hide", !any);
      });
      var nq = $(".noq"); if (nq) nq.hidden = hits > 0;
    }
    function mark(sum, q) {
      var t = sum.firstChild, i = t.textContent.toLowerCase().indexOf(q); if (i < 0) return;
      var span = document.createElement("span"); span.innerHTML = esc(t.textContent.slice(0, i)) + "<mark>" + esc(t.textContent.slice(i, i + q.length)) + "</mark>" + esc(t.textContent.slice(i + q.length));
      sum.replaceChild(span, t);
    }
    chipset("topic", function (c) { topic = c.dataset.t; faq(); });
    if (s) s.addEventListener("input", function () { faq(); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------------- media viewer: photos, MP4s, YouTube, articles ---------------- */
  function modal() {
    var m = $("#modal"), stage = $(".modal__stage", m), cap = $(".modal__cap", m), list = [], idx = 0, lastFocus;
    function open(kind) { lastFocus = document.activeElement; m.hidden = false; m.className = "modal" + (kind ? " is-" + kind : ""); document.body.style.overflow = "hidden"; setTimeout(function () { $(".modal__x", m).focus(); }, 30); }
    function close() { m.hidden = true; stage.innerHTML = ""; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); if (location.hash && /^#[a-z0-9-]+$/.test(location.hash) && $("#post-" + location.hash.slice(1))) history.replaceState(null, "", location.pathname); }
    function show(i) {
      idx = (i + list.length) % list.length; var a = list[idx];
      stage.innerHTML = '<img src="' + a.getAttribute("href") + '" alt="' + esc(a.dataset.cap || "") + '">';
      cap.textContent = (a.dataset.cap || "") + (list.length > 1 ? "  ·  " + (idx + 1) + " / " + list.length : "");
      if (G) G.from($("img", stage), { opacity: 0, scale: .96, duration: .45, ease: "power3.out" });
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-lb]");
      if (a) { e.preventDefault(); var g = a.dataset.lb; list = $$('[data-lb="' + g + '"]').filter(function (x) { return !x.hasAttribute("aria-hidden"); }); if (list.indexOf(a) < 0) list = [a]; open(list.length > 1 ? "gallery" : ""); show(list.indexOf(a)); return; }
      var v = e.target.closest("[data-video]");
      if (v) { open("video"); stage.innerHTML = '<video controls autoplay playsinline src="' + v.dataset.video + '"></video>'; cap.textContent = v.dataset.title || ""; return; }
      var y = e.target.closest("[data-yt]");
      if (y) { open("video"); var short = !!y.closest(".yt--short"); stage.innerHTML = '<iframe class="' + (short ? "is-short" : "") + '" src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(y.dataset.yt) + '?autoplay=1&rel=0" title="' + esc(y.dataset.title || "YouTube video") + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; cap.textContent = y.dataset.title || ""; return; }
      var p = e.target.closest("[data-post]");
      if (p) { e.preventDefault(); article(p.dataset.post); return; }
      if (e.target.closest("[data-close]")) close();
    });
    function article(slug) { var t = $("#post-" + slug); if (!t) return; open("article"); stage.innerHTML = ""; stage.appendChild(t.content.cloneNode(true)); history.replaceState(null, "", "#" + slug); }
    $(".modal__prev", m).addEventListener("click", function () { show(idx - 1); });
    $(".modal__next", m).addEventListener("click", function () { show(idx + 1); });
    addEventListener("keydown", function (e) {
      if (m.hidden) return;
      if (e.key === "Escape") close();
      if (m.classList.contains("is-gallery")) { if (e.key === "ArrowLeft") show(idx - 1); if (e.key === "ArrowRight") show(idx + 1); }
    });
    var sx = 0; m.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    m.addEventListener("touchend", function (e) { if (!m.classList.contains("is-gallery")) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });
    if (PAGE === "blog" && /^#[a-z0-9-]+$/.test(location.hash) && $("#post-" + location.hash.slice(1))) setTimeout(function () { article(location.hash.slice(1)); }, 300);
  }
  function hscroll() {
    $$("[data-hs]").forEach(function (b) { b.addEventListener("click", function () { var h = $(".hs"); h.scrollBy({ left: (+b.dataset.hs) * Math.min(560, h.clientWidth * .8), behavior: reduce ? "auto" : "smooth" }); }); });
  }

  /* ---------------- forms → Smart Up portal (marketing inbox) ---------------- */
  var PROGRAMS = { pro: "Smartup Pro", trio: "Smartup Trio", power: "Smartup Power", state: "State Board programme" };
  function sendLead(lead) {
    lead.id = "ld_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    lead.at = Date.now();
    try {
      var box = JSON.parse(localStorage.getItem("su-leads-inbox") || "[]");
      box.push(lead); localStorage.setItem("su-leads-inbox", JSON.stringify(box.slice(-200)));
      if ("BroadcastChannel" in window) { var bc = new BroadcastChannel("smartup-portal"); bc.postMessage({ type: "lead" }); setTimeout(function () { bc.close(); }, 400); }
      localStorage.setItem("sul-my-request", JSON.stringify({ id: lead.id, at: lead.at, what: lead.source.split(" · ")[1] || "Request" }));
      setTimeout(progress, 0);
      return true;
    } catch (ex) { return false; }
  }
  function forms() {
    $$("form[data-form]").forEach(function (f) {
      var kind = f.dataset.form, err = $(".form__err", f);
      function fld(el) { return el.closest(".fld"); }
      function bad(el, on) { fld(el).classList.toggle("is-err", on); }
      $$("input, select, textarea", f).forEach(function (el) { el.addEventListener("input", function () { if (fld(el)) bad(el, false); }); el.addEventListener("change", function () { if (fld(el)) bad(el, false); }); });
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = function (n) { var el = f.elements[n]; return el ? String(el.value || "").trim() : ""; };
        var checks = [], first = null;
        function need(n, ok) { var el = f.elements[n]; if (!el) return; bad(el, !ok); if (!ok && !first) first = el; checks.push(ok); }
        var digits = v("phone").replace(/\D/g, ""), email = v("email");
        need("name", v("name").length >= 2);
        need("phone", digits.length >= 10 && digits.length <= 13);
        if (kind === "demo") { need("cls", !!v("cls")); need("board", !!v("board")); need("mode", !!v("mode")); }
        if (kind === "careers") { need("email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)); need("role", !!v("role")); }
        if (kind === "ask") { need("email", !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)); need("q", v("q").length >= 3); }
        if (first) { err.textContent = "Please check the highlighted fields."; err.hidden = false; first.focus(); return; }
        err.hidden = true;
        var name = v("name").slice(0, 80), phone = v("phone").replace(/[^\d+]/g, "").slice(0, 16), ok = true;
        if (!v("website")) { // honeypot empty: a person, not a bot
          if (kind === "demo") {
            var prog = (f.querySelector('input[name="program"]:checked') || {}).value || "";
            var interest = [v("cls"), v("board"), PROGRAMS[prog]].filter(Boolean).join(" · ");
            var q = ["Free demo class request", "Mode: " + v("mode"), v("centre") ? "Centre: " + v("centre") : "", v("time") ? "Preferred time: " + v("time") : "", prog ? "" : "Program: not sure yet — please suggest one"].filter(Boolean).join(" · ");
            ok = sendLead({ source: "Smart Up Learning website · Free demo", name: name, phone: phone, email: "", interest: interest.slice(0, 80), question: q.slice(0, 800), studentName: name, dob: "", school: "" });
            var wa = $("[data-wa]", f); if (wa) wa.href = "https://wa.me/918891910919?text=" + encodeURIComponent("Hi Smartup, I just booked a free demo class for " + name + " (" + interest + "). " + q + ".");
          } else if (kind === "ask") {
            ok = sendLead({ source: "Smart Up Learning website · Ask Smartup", name: name, phone: phone, email: email.slice(0, 120), interest: "Question from Ask Smartup", question: v("q").slice(0, 800), studentName: "", dob: "", school: "" });
          } else if (kind === "careers") {
            ok = sendLead({ source: "Smart Up Learning website · Careers", name: name, phone: phone, email: email.slice(0, 120), interest: ("Job application · " + v("role")).slice(0, 80), question: ["Teaching experience: " + (v("exp") || "—"), "CV: " + (v("cv") || "—"), v("msg")].filter(Boolean).join(" · ").slice(0, 800), studentName: "", dob: "", school: "" });
          }
        }
        f.classList.add("is-sent");
        hop($(".form__owl svg", f));
        if (G) G.from($$(".form__done > *", f), { y: 16, opacity: 0, duration: .6, stagger: .06, ease: "power3.out" });
        toast(ok ? "Sent to the Smart Up team." : "Saved — please also call us, this browser blocked storage.");
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
      var again = $("[data-again]", f); if (again) again.addEventListener("click", function () { f.reset(); f.classList.remove("is-sent"); var n = f.elements.name; if (n) n.focus(); });
    });
    // prefill the demo form from ?program= and ?centre=
    var df = $("#demoForm");
    if (df) {
      var p = new URLSearchParams(location.search), pr = p.get("program"), ce = p.get("centre");
      if (pr && PROGRAMS[pr]) { var r = df.querySelector('input[name="program"][value="' + pr + '"]'); if (r) r.checked = true; df.elements.board.value = pr === "state" ? "State Board" : "CBSE"; }
      if (ce) { var o = [].slice.call(df.elements.centre.options).filter(function (x) { return x.text.toLowerCase() === ce.toLowerCase(); })[0]; if (o) { df.elements.centre.value = o.value; df.elements.mode.value = "At a centre"; } }
      df.elements.centre.addEventListener("change", function () { if (df.elements.centre.value) df.elements.mode.value = "At a centre"; });
    }
    $$("[data-role]").forEach(function (a) { a.addEventListener("click", function () { var s = $("#cRole"); if (s) { s.value = a.dataset.role; s.dispatchEvent(new Event("change")); } setTimeout(function () { var n = $("#cName"); if (n) n.focus({ preventScroll: true }); }, 900); }); });
  }

  /* ---------------- site search ---------------- */
  function finder() {
    var d = $("#find"), inp = $("#findQ"), out = $("#findR"), at = 0, wait = null;
    function open() {
      if (!window.SUL_INDEX && !wait) { wait = document.createElement("script"); wait.src = "js/search-index.js"; wait.onload = draw; document.head.appendChild(wait); }
      if (!d.open) d.showModal(); inp.select(); draw();
    }
    function draw() {
      var q = inp.value.trim().toLowerCase(), all = window.SUL_INDEX || [], words = q.split(/\s+/), hits;
      hits = !q ? all.filter(function (x) { return x[0] === "Page"; }).slice(0, 8) : all.map(function (x) {
        var t = x[1].toLowerCase(), a = (x[1] + " " + x[2]).toLowerCase();
        if (!words.every(function (w) { return a.indexOf(w) > -1; })) return null;
        return { x: x, s: t.indexOf(q) === 0 ? 0 : t.indexOf(q) > -1 ? 1 : 2 };
      }).filter(Boolean).sort(function (a, b) { return a.s - b.s; }).slice(0, 12).map(function (h) { return h.x; });
      at = 0;
      out.innerHTML = hits.map(function (x, i) { return '<a href="' + esc(x[3]) + '"' + (i ? "" : ' class="on"') + '><b>' + esc(x[1]) + "</b><small>" + esc(x[2]) + "</small><i>" + esc(x[0]) + "</i></a>"; }).join("") ||
        (window.SUL_INDEX ? '<p>Nothing matches “' + esc(inp.value.trim()) + '”. Try a teacher, a centre or a word like “fees”, or <a href="ask.html#askForm">ask us</a>.</p>' : "<p>Loading…</p>");
    }
    $$("[data-find]").forEach(function (b) { b.addEventListener("click", open); });
    inp.addEventListener("input", draw);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("a, [data-shut]")) d.close(); });
    d.addEventListener("keydown", function (e) {
      var a = $$("a[href]", out); if (!a.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); a[at].classList.remove("on"); at = (at + (e.key === "ArrowDown" ? 1 : a.length - 1)) % a.length; a[at].classList.add("on"); a[at].scrollIntoView({ block: "nearest" }); }
      if (e.key === "Enter" && e.target === inp) { e.preventDefault(); a[at].click(); }
    });
    addEventListener("keydown", function (e) {
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); open(); }
    });
  }
  function arrive() { // ?find=name opens the page at that teacher, video or question
    var q = new URLSearchParams(location.search).get("find"); if (!q) return;
    q = q.toLowerCase();
    var el = $$(".tch, .yt, .q, .cgrp li, .rgrp li").filter(function (x) { return x.textContent.toLowerCase().indexOf(q) > -1; })[0]; if (!el) return;
    if (el.tagName === "DETAILS") el.open = true;
    el.classList.add("is-in", "is-found");
    setTimeout(function () { el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); }, 350);
  }

  /* ---------------- where my request is (moves as the team works on it) ---------------- */
  var step = 0;
  function progress() {
    var box = $("#mine"), me, db;
    try { me = JSON.parse(localStorage.getItem("sul-my-request") || "null"); db = JSON.parse(localStorage.getItem("su-portal-db-v7") || "null"); } catch (e) { return; }
    if (!box || !me || Date.now() - me.at > 30 * 864e5) { if (box) box.hidden = true; return; }
    var l = ((db && db.leads) || []).filter(function (x) { return x.id === me.id; })[0] || {}, h = l.history || [];
    var n = l.status === "completed" ? 4 : l.calls || h.some(function (x) { return /call/i.test(x.action); }) ? 3 : l.status === "review" || l.claimedBy || l.shared ? 2 : 1;
    var names = ["Received", "With the team", "We called you", "Answered"];
    $("ol", box).innerHTML = names.map(function (t, i) { return "<li" + (i < n ? ' class="is-done"' : "") + ">" + t + "</li>"; }).join("");
    $("b", box).textContent = "Your request: " + me.what.toLowerCase();
    box.hidden = false;
    if (step && n > step) { toast(names[n - 1] + "."); box.classList.remove("is-new"); void box.offsetWidth; box.classList.add("is-new"); }
    step = n;
  }
  function live() {
    addEventListener("storage", function (e) { if (!e.key || e.key === "su-portal-db-v7" || e.key === "sul-my-request") progress(); });
    if ("BroadcastChannel" in window) new BroadcastChannel("smartup-portal").onmessage = function () { setTimeout(progress, 60); };
    var x = $("#mine [data-hide]"); if (x) x.addEventListener("click", function () { try { localStorage.removeItem("sul-my-request"); } catch (e) { /* ignore */ } $("#mine").hidden = true; step = 0; });
  }

  function start() {
    $$(".yr").forEach(function (y) { y.textContent = new Date().getFullYear(); });
    split(); depth(); nav(); finder(); arrive(); tabs(); filters(); modal(); hscroll(); forms(); counters();
    intro(); reveals(); timeline(); parallax(); progress(); live();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
