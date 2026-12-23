{ // intro (own block scope)
  /* ---------- Intro: logo spins, then the site starts ---------- */
  const intro = document.getElementById("intro");
  if (intro) {
    document.body.classList.add("intro-on");
    const started = Date.now();
    const finish = () => {
      const wait = Math.max(0, 2000 - (Date.now() - started));   // show the spin at least ~2s
      setTimeout(() => {
        intro.classList.add("done");
        document.body.classList.remove("intro-on");
        setTimeout(() => intro.remove(), 700);
      }, wait);
    };
    finish();                                                     // fixed ~2s: don't wait for maps/YouTube to load
  }

}
(() => {
  "use strict";

  // Maghi Ganesh Jayanti 2027: Magha Shukla Chaturthi, Wed 10 Feb 2027 (IST).
  const UTSAV_START = new Date("2027-02-10T06:00:00+05:30");

  const $ = id => document.getElementById(id);
  const tr = s => (window.I18N ? window.I18N.tr(s) : s);   // Marathi/English (js/i18n.js)
  const pad = n => String(n).padStart(2, "0");

  /* ---------- Nav: solid on scroll, mobile toggle, active link ---------- */
  const nav = $("nav");
  const toggle = nav.querySelector(".nav-toggle");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("#menu a").forEach(a =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  const links = [...nav.querySelectorAll("#menu a")];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(l => { const s = document.querySelector(l.getAttribute("href")); if (s) spy.observe(s); });

  /* ---------- Hero banner: photo options + auto-rotate ---------- */
  const archImgs = [...document.querySelectorAll("#arch img")];
  const opts = [...document.querySelectorAll(".banner-opts button")];
  let bannerIdx = 0, bannerTimer;
  function setBanner(i, user) {
    bannerIdx = (i + archImgs.length) % archImgs.length;
    archImgs.forEach((im, k) => im.classList.toggle("on", k === bannerIdx));
    opts.forEach((b, k) => b.setAttribute("aria-selected", k === bannerIdx));
    clearTimeout(bannerTimer);
    // Auto-rotate every 6s; after a manual pick, wait a little longer before moving on.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      bannerTimer = setTimeout(() => setBanner(bannerIdx + 1), user ? 12000 : 6000);
    }
  }
  opts.forEach((b, k) => b.addEventListener("click", () => setBanner(k, true)));
  if (archImgs.length) setBanner(0);

  /* ---------- Hero mosaic: each tile swaps photos on its own rhythm; tap opens viewer ---------- */
  const reduceMo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".hd-mosaic .tile").forEach(tile => {
    const list = [...tile.querySelectorAll("img")];
    let n = 0;
    tile.dataset.cap = list[0].alt;
    if (!reduceMo && list.length > 1) {
      setTimeout(() => setInterval(() => {
        list[n].classList.remove("on");
        n = (n + 1) % list.length;
        list[n].classList.add("on");
        tile.dataset.cap = list[n].alt;
      }, Number(tile.dataset.every || 6000)), Number(tile.dataset.delay || 0));
    }
    tile.addEventListener("click", () => {
      const src = list[n].getAttribute("src");
      const i = (window.GALLERY || []).findIndex(p => p.src === src);
      if (i >= 0 && typeof openLightbox === "function") openLightbox(i);
    });
  });

  /* ---------- Countdown ---------- */
  /**
   * What the countdown card should say once 10 Feb arrives.
   * Return a string to replace the countdown with that message,
   * or null to keep counting down.
   *
   * TODO (Devendra): decide the behaviour during and after the utsav.
   *   - During the utsav: e.g. "Bappa is here. Darshan is open!"
   *   - After visarjan: show a thank-you, or start counting to Maghi 2028?
   *   Hint: 2026 was a 2-day utsav (22 & 23 Jan), so 2027 is probably 10 & 11 Feb.
   */
  function festivalMessage(now, start) {
    if (now < start) return null;
    return tr("Ganpati Bappa Morya! 🙏 Darshan is open");
  }

  const countdown = $("countdown");
  let timer;
  function tick() {
    const now = new Date();
    const msg = festivalMessage(now, UTSAV_START);
    if (msg) {
      countdown.classList.add("live");
      $("cd-label").textContent = msg;
      clearInterval(timer);
      return;
    }
    let s = Math.max(0, Math.floor((UTSAV_START - now) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600);  s %= 3600;
    const m = Math.floor(s / 60);
    $("cd-d").textContent = d;
    $("cd-h").textContent = pad(h);
    $("cd-m").textContent = pad(m);
    $("cd-s").textContent = pad(s % 60);
  }
  tick();
  timer = setInterval(tick, 1000);

  /* ---------- Gallery: spotlight slideshow + moving reels ---------- */
  const photos = Array.isArray(window.GALLERY) ? window.GALLERY : [];
  let visible = photos;               // what the lightbox steps through
  const SLIDE_MS = 5000;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stage = $("sl-stage");
  const bar = $("sl-bar");
  const playBtn = $("sl-play");
  let slide = 0, playing = !reduceMotion, slTimer;

  // Spotlight uses the photos marked featured (or the first 8 if none are).
  const featured = photos.filter(p => p.featured);
  const spot = featured.length ? featured : photos.slice(0, 8);

  const slides = spot.map(p => {
    const el = document.createElement("div");
    el.className = "sl-slide";
    const bg = document.createElement("div");
    bg.className = "bg";
    bg.style.backgroundImage = `url("${p.src}")`;
    const img = document.createElement("img");
    img.src = p.src;
    img.alt = p.caption || "";
    img.decoding = "async";
    el.append(bg, img);
    el.addEventListener("click", () => openLightbox(photos.indexOf(p)));
    stage.appendChild(el);
    return el;
  });
  $("sl-total").textContent = pad(spot.length);

  function show(i) {
    if (!slides.length) return;
    slide = (i + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle("on", k === slide));
    $("sl-cur").textContent = pad(slide + 1);
    $("sl-cap").textContent = tr(spot[slide].caption || "");
    bar.classList.remove("run");
    void bar.offsetWidth;             // restart the progress animation
    if (playing) bar.classList.add("run");
    clearTimeout(slTimer);
    if (playing) slTimer = setTimeout(() => show(slide + 1), SLIDE_MS);
  }
  document.documentElement.style.setProperty("--sl-dur", SLIDE_MS + "ms");
  $("sl-prev").addEventListener("click", () => show(slide - 1));
  $("sl-next").addEventListener("click", () => show(slide + 1));
  playBtn.addEventListener("click", () => {
    playing = !playing;
    playBtn.textContent = playing ? "❚❚" : "▶";
    playBtn.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
    show(slide);
  });
  // Swipe on phones
  let x0 = null;
  stage.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(slide + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  show(0);

  // Two reels moving in opposite directions; each list is doubled so the loop is seamless.
  function fillReel(el, list) {
    [...list, ...list].forEach((p, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Open photo: " + (p.caption || "photo"));
      if (k >= list.length) { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }
      const img = document.createElement("img");
      img.src = p.src;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      b.appendChild(img);
      b.addEventListener("click", () => openLightbox(photos.indexOf(p)));
      el.appendChild(b);
    });
  }
  const half = Math.ceil(photos.length / 2);
  fillReel($("reel-a"), photos.slice(0, half));
  fillReel($("reel-b"), photos.slice(half));

  document.addEventListener("langchange", () => {
    if (spot.length) $("sl-cap").textContent = tr(spot[slide].caption || "");
  });

  /* ---------- Lightbox ---------- */
  const lb = $("lightbox");
  let current = 0;
  function showLb() {
    const p = visible[current];
    $("lb-img").src = p.src;
    $("lb-img").alt = p.caption || "";
    $("lb-cap").textContent = tr(p.caption || "");
  }
  function openLightbox(i) { current = i; showLb(); lb.showModal(); }
  document.addEventListener("langchange", () => { if (lb.open) showLb(); });
  const step = d => { current = (current + d + visible.length) % visible.length; showLb(); };
  lb.querySelector(".lb-close").addEventListener("click", () => lb.close());
  lb.querySelector(".lb-prev").addEventListener("click", () => step(-1));
  lb.querySelector(".lb-next").addEventListener("click", () => step(1));
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  /* ---------- YouTube: thumbnail first, real player on click ----------
     Embedded players only work when the site is served over http(s).
     Opened straight from disk (file://), the link simply opens YouTube in a new tab. */
  if (location.protocol.startsWith("http")) {
    document.querySelectorAll("[data-yt]").forEach(link => {
      link.addEventListener("click", e => {
        e.preventDefault();
        const id = link.dataset.yt;
        const frame = document.createElement("iframe");
        frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        frame.title = "YouTube video";
        frame.allow = "autoplay; encrypted-media; picture-in-picture";
        frame.allowFullscreen = true;
        const host = link.querySelector(".short-thumb") || link;
        if (link.classList.contains("short")) link.classList.add("playing");
        host.appendChild(frame);
      }, { once: true });
    });
  }

  /* ---------- Copy address ---------- */
  const copyBtn = $("copy-addr");
  if (copyBtn) copyBtn.addEventListener("click", async () => {
    const text = $("addr").innerText.replace(/\s*\n\s*/g, ", ").replace(/,\s*,/g, ",").trim();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    copyBtn.textContent = tr("✓ Address copied");
    copyBtn.classList.add("done");
    setTimeout(() => { copyBtn.textContent = tr("⧉ Copy address"); copyBtn.classList.remove("done"); }, 2500);
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: .12 });
  document.querySelectorAll(".section-head, .about-media, .about-text, .maghi-inner, .day, .spotlight, .w-item, .w-ig, .addr-card, .v-tiles li, .v-map, .social")
    .forEach(el => { el.classList.add("reveal"); io.observe(el); });

  $("year").textContent = Math.max(2027, new Date().getFullYear());
})();
