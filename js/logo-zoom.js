/* Click the navbar logo → the logo opens big in the middle of the screen. Click anywhere / Esc to close. */
(() => {
  "use strict";
  const trigger = document.querySelector(".brand-logo");
  if (!trigger) return;

  const box = document.createElement("div");
  box.className = "logo-zoom";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Kasturi Park Maghi Ganeshotsav logo");
  box.innerHTML = '<div class="lz-logo"><img src="assets/img/logo-900.jpg" alt="Kasturi Parkcha Icchapurti logo"></div>' +
                  '<p class="lz-name">Kasturi Park Maghi Ganeshotsav</p>' +
                  '<button class="lz-close" type="button" aria-label="Close">✕</button>';
  document.body.appendChild(box);

  const open = e => {
    e.preventDefault();               // the logo sits inside the "home" link – zoom instead of navigating
    e.stopPropagation();
    box.classList.add("open");
    document.body.style.overflow = "hidden";
    box.querySelector(".lz-close").focus();
  };
  const close = () => {
    box.classList.remove("open");
    document.body.style.overflow = "";
    trigger.closest("a")?.focus();
  };

  trigger.style.cursor = "zoom-in";
  trigger.addEventListener("click", open);
  box.addEventListener("click", close);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box.classList.contains("open")) close(); });
})();
