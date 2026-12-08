/* =========================================================
   J216 Thesis Website — site script
   1. Shared header + footer (edit the markup here once)
   2. Floating image field (home hero)
   3. Pinned rotating statement
   4. Reveal-on-scroll, image parallax, scroll progress
   ========================================================= */

const SITE_NAME = "Lorem Ipsum";

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Multiplies every parallax movement on the site. 1 = original, 4/3 = a third more.
const PARALLAX = 4 / 3;

/* ---------- 1. Header + footer ---------- */
function renderChrome() {
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");

  if (header) {
    header.outerHTML = `
      <header class="site-header" id="top">
        <div class="wrap">
          <a class="brand" href="index.html" aria-label="${SITE_NAME}, home">
            <span>${SITE_NAME}</span>
          </a>
        </div>
      </header>
      <div class="progress" aria-hidden="true"><span></span></div>`;
  }

  if (footer) {
    const year = new Date().getFullYear();
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="wrap">
          <div>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          </div>
          <div class="legal">
            <span>&copy; ${year} ${SITE_NAME}.</span>
          </div>
        </div>
      </footer>`;
  }
}

/* ---------- 2. Video hero ----------
   The video autoplays muted on a loop. For visitors who ask for reduced
   motion it stays paused on its first frame. */
function initVideoHero() {
  const video = document.querySelector(".video-hero video");
  if (video && prefersReducedMotion) {
    video.removeAttribute("autoplay");
    video.pause();
  }
}

/* Fit text: each .fit-line gets the font size that makes it span
   FIT_WIDTH of the screen width (0.9 = 90%). Re-runs on resize and once
   the web fonts finish loading, since they change the text's width. */
const FIT_WIDTH = 0.9;
function initFitText() {
  const lines = [...document.querySelectorAll(".fit-line")];
  if (!lines.length) return;
  const fit = () => {
    const target = document.documentElement.clientWidth * FIT_WIDTH;
    lines.forEach((el) => {
      // letter-spacing leaves a gap after the last letter; leave it out of the measurement
      const measure = () => el.getBoundingClientRect().width - (parseFloat(getComputedStyle(el).letterSpacing) || 0);
      let size = 100;
      el.style.fontSize = size + "px";
      // two passes: text width isn't perfectly proportional to font size
      for (let i = 0; i < 2; i++) {
        const width = measure();
        if (width <= 0) return;
        size = (size * target) / width;
        el.style.fontSize = size + "px";
      }
    });
  };
  fit();
  window.addEventListener("resize", fit);
  if (document.fonts) document.fonts.ready.then(fit);
}

/* Letter reveal: wraps every letter of the title in a span, then turns
   them on one at a time in random order, finishing in data-reveal-seconds.
   Screen readers get the plain title through aria-label. */
function initLetterReveal() {
  const heading = document.querySelector("[data-reveal-seconds]");
  if (!heading) return;
  heading.setAttribute("aria-label", heading.textContent.replace(/\s+/g, " ").trim());

  const letters = [];
  heading.querySelectorAll(".fit-line").forEach((line) => {
    line.setAttribute("aria-hidden", "true");
    const text = line.textContent;
    line.textContent = "";
    for (const ch of text) {
      if (ch === " ") { line.append(" "); continue; }
      const span = document.createElement("span");
      span.className = "ltr";
      span.textContent = ch;
      line.append(span);
      letters.push(span);
    }
  });

  if (prefersReducedMotion) {
    letters.forEach((l) => (l.style.opacity = "1"));
    return;
  }

  // shuffle, then spread the start times across the reveal, leaving room
  // for the last letter's own 0.6 s fade to finish on time
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  const total = (parseFloat(heading.dataset.revealSeconds) || 4.5) * 1000;
  const window_ = Math.max(0, total - 600);
  const start = () =>
    letters.forEach((l, i) => {
      const t = (i / Math.max(1, letters.length - 1)) * window_ + (Math.random() - 0.5) * 120;
      setTimeout(() => l.classList.add("is-on"), Math.max(0, t));
    });
  // wait for the fonts so the letters don't jump when they swap in
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(start, 300));
}

/* ---------- 3. Pinned rotating statement ---------- */
function initRotator() {
  document.querySelectorAll(".rotator").forEach((section) => {
    const words = [...section.querySelectorAll(".rotator__word")];
    const dots = [...section.querySelectorAll(".rotator__dots span")];
    if (!words.length) return;
    let current = -1;

    const set = (i) => {
      if (i === current) return;
      current = i;
      words.forEach((w, j) => w.classList.toggle("is-active", j === i));
      dots.forEach((d, j) => d.classList.toggle("is-active", j === i));
    };
    set(0);
    if (prefersReducedMotion) return;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const travel = section.offsetHeight - window.innerHeight;
      const p = Math.min(0.999, Math.max(0, -rect.top / Math.max(1, travel)));
      set(Math.floor(p * words.length));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  });
}

/* ---------- 4. Reveal, parallax, header state, progress ---------- */
function initScrollEffects() {
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      }),
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  const header = document.querySelector(".site-header");
  const bar = document.querySelector(".progress span");
  const parallax = [...document.querySelectorAll(".parallax-img img")];
  const videoHero = document.querySelector(".video-hero");

  const onScroll = () => {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("is-scrolled", y > 40);
      // white, see-through header while the video is behind it
      const overVideo = videoHero && videoHero.getBoundingClientRect().bottom > header.offsetHeight;
      header.classList.toggle("is-over-video", !!overVideo);
    }
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleY(${max > 0 ? y / max : 0})`;
    }
    if (!prefersReducedMotion) {
      parallax.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        const center = r.top + r.height / 2 - window.innerHeight / 2;
        img.style.transform = `translateY(${center * -0.08 * PARALLAX}px) scale(1.16)`;
      });
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- 4b. What We Do cards ----------
   Highlights the program name on the left that matches the card on top. */
function initPrograms() {
  const cards = [...document.querySelectorAll(".program-card")];
  const items = [...document.querySelectorAll(".programs__index li")];
  if (!cards.length || !items.length) return;
  const update = () => {
    let active = 0;
    cards.forEach((card, i) => {
      const stickTop = parseFloat(getComputedStyle(card).top) || 0;
      if (card.getBoundingClientRect().top <= stickTop + window.innerHeight * 0.25) active = i;
    });
    items.forEach((li, i) => li.classList.toggle("is-active", i === active));
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}

renderChrome();
initVideoHero();
initLetterReveal(); // before initFitText, so the fit measures the final letters
initFitText();
initRotator();
initScrollEffects();
initPrograms();
