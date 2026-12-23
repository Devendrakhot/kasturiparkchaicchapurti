/* Aarti Live page: menu toggle + YouTube live player */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);

  // Menu (phones) and solid nav bar
  const nav = $("nav");
  nav.classList.add("scrolled");
  const toggle = nav.querySelector(".nav-toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });

  $("year").textContent = new Date().getFullYear() > 2027 ? new Date().getFullYear() : 2027;

  // Live player
  const player = $("live-player");
  const now = new Date();
  const onAir = player.dataset.force === "on" ||
    (now >= new Date(player.dataset.from) && now <= new Date(player.dataset.to));

  if (!onAir) {
    player.classList.add("offline");
    $("live-cap").innerHTML = "Evening aarti live from 10 February 2027<small>Subscribe on YouTube to get the live alert. Tap to visit our channel.</small>";
    return;
  }
  if (!location.protocol.startsWith("http")) return;   // YouTube players don't work from file:// – link opens YouTube instead

  $("live-start").addEventListener("click", e => {
    e.preventDefault();
    const f = document.createElement("iframe");
    f.src = `https://www.youtube.com/embed/live_stream?channel=${player.dataset.channel}&autoplay=1&rel=0`;
    f.title = "Kasturi Park Maghi Ganeshotsav – Aarti live";
    f.allow = "autoplay; encrypted-media; picture-in-picture";
    f.allowFullscreen = true;
    player.replaceChildren(f);
  }, { once: true });
})();
