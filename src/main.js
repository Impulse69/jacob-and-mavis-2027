import "@fontsource/jost/300.css";
import "@fontsource/jost/500.css";
import "@fontsource/cormorant-garamond/300-italic.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/pinyon-script/400.css";
import "./style.css";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ----------------------------------------------------------------
   1. 3D Wax-Sealed Pocket Envelope Gate (tap seal or swipe up)
   ---------------------------------------------------------------- */
const gate = document.getElementById("gate");
const envelope = document.getElementById("envelope");
const openGateBtn = document.getElementById("openGateBtn");
let gateOpened = false;

function finishGateReveal() {
  if (!gate) return;
  document.body.classList.remove("locked");
  document.body.classList.add("revealed");
  gate.classList.add("is-leaving");
  window.setTimeout(() => {
    gate.remove();
  }, 850);
}

function openEnvelopeGate() {
    if (gateOpened || !gate) return;
  gateOpened = true;

  const bgAudio = document.getElementById("bgMusic");
  if (bgAudio) bgAudio.play().catch(() => {});

  if (reduceMotion) {
    finishGateReveal();
    return;
  }

  envelope?.classList.remove("is-dragging");
  envelope?.style.removeProperty("--flap-deg");
  envelope?.style.removeProperty("--seal-y");
  envelope?.style.removeProperty("--seal-scale");
  gate.classList.add("is-opening");

  // Wait for the flap to unfold and inner card to glide up, then reveal hero
  window.setTimeout(finishGateReveal, 1150);
}

if (gate && openGateBtn && envelope) {
  openGateBtn.addEventListener("click", openEnvelopeGate);

  // Support swipe-up / drag-up on the envelope or seal
  let startY = 0;
  let dragging = false;
  let maxPull = 0;

     let startX = 0;
  let downOnSeal = false;

  const onPointerDown = (e) => {
    if (gateOpened) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    downOnSeal = openGateBtn.contains(e.target);
    maxPull = 0;
    envelope.classList.add("is-dragging");
  };

  const onPointerMove = (e) => {
    if (!dragging || gateOpened) return;
    const dy = Math.max(0, startY - e.clientY);
    maxPull = Math.max(maxPull, dy);
    const progress = Math.min(1, dy / 110);
    envelope.style.setProperty("--flap-deg", `${progress * 115}deg`);
    envelope.style.setProperty("--seal-y", `${-progress * 32}px`);
    envelope.style.setProperty("--seal-scale", `${1 - progress * 0.12}`);
    if (progress >= 0.65) {
      dragging = false;
      openEnvelopeGate();
    }
  };

     const onPointerUp = (e) => {
    if (!dragging || gateOpened) return;
    dragging = false;
    const moved = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (e.type === "pointerup" && downOnSeal && moved < 12) {
      openEnvelopeGate();
      return;
    }
    envelope.classList.remove("is-dragging");
    envelope.style.removeProperty("--flap-deg");
    envelope.style.removeProperty("--seal-y");
    envelope.style.removeProperty("--seal-scale");
  };

  gate.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
} else {
  document.body.classList.remove("locked");
  document.body.classList.add("revealed");
}

/* ----------------------------------------------------------------
   2. Live Countdown to Saturday, 02 January 2027, 9:00 AM GMT
   ---------------------------------------------------------------- */
const countdownEl = document.getElementById("countdownText");
const targetTime = Date.parse("2027-01-02T09:00:00Z");

function updateCountdown() {
  if (!countdownEl) return;
  const diff = targetTime - Date.now();
  if (diff <= 0) {
    countdownEl.textContent = "Today is the day — 02 January 2027!";
    return;
  }
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  countdownEl.textContent = `${plural(days, "day")}, ${plural(hours, "hour")}, ${plural(mins, "minute")} and ${plural(secs, "second")}`;
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

/* ----------------------------------------------------------------
   3. Add to Calendar (.ics download)
   ---------------------------------------------------------------- */
const addToCalBtn = document.getElementById("addToCalendarBtn");
if (addToCalBtn) {
  addToCalBtn.addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//JaVis 2027//Jacob and Mavis//EN",
      "BEGIN:VEVENT",
      "UID:javis-2027-jacob-mavis@accra",
      "DTSTAMP:20260101T000000Z",
      "DTSTART:20270102T090000Z",
      "DTEND:20270102T140000Z",
      "SUMMARY:Jacob & Mavis — Holy Matrimony (JaVis 2027)",
      "DESCRIPTION:Holy Matrimony of Jacob Leonard Ago & Mavis Sersuwa Ntsiful.#JMForever",
      "LOCATION:St. James Catholic Church, Adzotse St., Osu, Accra",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Jacob-and-Mavis-Wedding-2027.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

/* ----------------------------------------------------------------
   4. One-Click Copy RSVP Phone Numbers
   ---------------------------------------------------------------- */
document.querySelectorAll(".copy-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const value = btn.getAttribute("data-copy");
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      const original = btn.textContent;
      btn.textContent = "Copied";
      btn.classList.add("is-copied");
      window.setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove("is-copied");
      }, 1800);
    } catch {
      // Clipboard API unavailable; fallback silently
    }
  });
});

/* ----------------------------------------------------------------
   5. Dense Overlapping Floral Growth Garden in Invitation Section
   ---------------------------------------------------------------- */
const inviteSection = document.getElementById("inviteSection");
const inviteGarden = document.getElementById("inviteGarden");

if (inviteGarden) {
  const assets = [
    "./bloom-foliage.png",
    "./bloom-royal.png",
    "./bloom-pink.png",
    "./bloom-foliage.png",
    "./bloom-pink.png",
    "./bloom-royal.png",
  ];

  const isMobile = window.innerWidth <= 640;
  const cols = isMobile ? 4 : 8;
  const rows = isMobile ? 5 : 5;
  let idx = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const src = assets[(r * 3 + c * 5) % assets.length];
      const jitterX = (((r * 17 + c * 31) % 9) - 4) * 1.1;
      const jitterY = (((r * 23 + c * 13) % 9) - 4) * 1.2;
      const x = (c / (cols - 1)) * 104 - 2 + jitterX;
      const y = (r / (rows - 1)) * 104 - 2 + jitterY;
      const baseSize = isMobile ? 135 : 210;
      const size = src.includes("foliage")
        ? baseSize + 20 + ((idx * 19) % 45)
        : baseSize + ((idx * 23) % 55);
      const rot = ((idx * 53) % 360) - 180;

      // Radial delay: blooms nearest the card center grow first and spread outward
      const dist = Math.hypot(x - 50, y - 50) / 70;
      const delay = (0.12 + dist * 1.35 + ((idx % 4) * 0.08)).toFixed(2);

      const img = document.createElement("img");
      img.src = src;
      img.alt = "";
      img.className = "garden-bloom";
      img.loading = "lazy";
      img.style.setProperty("--x", `${x.toFixed(1)}%`);
      img.style.setProperty("--y", `${y.toFixed(1)}%`);
      img.style.setProperty("--size", `${size}px`);
      img.style.setProperty("--rot", `${rot}deg`);
      img.style.setProperty("--fd", `${delay}s`);
      inviteGarden.appendChild(img);
      idx++;
    }
  }
}
if (!reduceMotion && "IntersectionObserver" in window) {
  const groups = [
    ".countdown .wrap > *",
    ".invite .card",
    ".verse .verse__photo, .verse blockquote",
    ".details .wrap > .eyebrow, .details h2, .details .info, .details .details__actions, .details .map",
    ".colours .wrap > *:not(.swatches), .colours .swatches li",
    ".rsvp .wrap > *:not(.team), .rsvp .team li",
    ".foot .wrap > *",
  ];

  const items = [];
  groups.forEach((selector) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--delay", `${Math.min(i, 6) * 90}ms`);
      items.push(el);
    });
  });

  document.documentElement.classList.add("anim");

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px", threshold: 0.1 }
  );

  items.forEach((el) => io.observe(el));
  if (inviteSection) io.observe(inviteSection);

  const hero = document.getElementById("top");
  if (hero) {
    const updateParallax = () => {
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.max(1, hero.offsetHeight)));
      hero.style.setProperty("--hp", progress.toFixed(3));
    };
    window.addEventListener("scroll", updateParallax, { passive: true });
    updateParallax();
  }
}


/* Background music: starts on the first tap, with a mute button */
(function () {
  const audio = document.getElementById("bgMusic");
  const btn = document.getElementById("musicToggle");
  if (!audio || !btn) return;

  audio.volume = 0.5;
  const events = ["click", "touchend", "keydown"];

  function tryStart() {
    audio.play().then(() => {
      events.forEach((e) => document.removeEventListener(e, tryStart , true));
    }).catch(() => {});
  }
  events.forEach((e) => document.addEventListener(e, tryStart , true));

  audio.addEventListener("play", () => {
    btn.hidden = false;
    btn.classList.remove("is-muted");
    btn.setAttribute("aria-label", "Mute music");
  });
  audio.addEventListener("pause", () => {
    btn.classList.add("is-muted");
    btn.setAttribute("aria-label", "Play music");
  });
  btn.addEventListener("click", () => {
    if (audio.paused) audio.play(); else audio.pause();
  });
})();

 /* Gallery: tap a photo to view it large, swipe or use the arrows to move between photos */
(function () {
  const grid = document.querySelector(".gallery__grid");
  const box = document.getElementById("lightbox");
  const big = document.getElementById("lightboxImg");
  if (!grid || !box || !big) return;

  const photos = Array.from(grid.querySelectorAll("img"));
  const closeBtn = box.querySelector(".lightbox__close");
  const prevBtn = box.querySelector(".lightbox__prev");
  const nextBtn = box.querySelector(".lightbox__next");
  let current = 0;

  function show(i) {
    current = (i + photos.length) % photos.length;
    big.src = photos[current].src;
    big.alt = photos[current].alt;
  }
  function step(d) {
    show(current + d);
  }

  grid.addEventListener("click", (e) => {
    const img = e.target.closest("img");
    if (!img) return;
    show(photos.indexOf(img));
    box.showModal();
  });

  closeBtn.addEventListener("click", () => box.close());
  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
  box.addEventListener("click", (e) => {
    if (e.target === box) box.close();
  });

  document.addEventListener("keydown", (e) => {
    if (!box.open) return;
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  let startX = 0;
  let startY = 0;
  box.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].clientX;
    startY = e.changedTouches[0].clientY;
  }, { passive: true });
  box.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }, { passive: true });
})();

/* Photo-sharing section: appears from 02 January 2027 (Accra time, GMT).
   Add ?showshare to the address to preview it earlier. */
(function () {
  const share = document.getElementById("share");
  if (!share) return;
  const opensAt = Date.parse("2027-01-02T00:00:00Z");
  const preview = window.location.search.includes("showshare");

  function check() {
    if (preview || Date.now() >= opensAt) share.hidden = false;
  }
  check();
  window.setInterval(check, 60000);
})();