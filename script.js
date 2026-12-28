const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 1600);
}

// copy email / phone from the hero pills
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.getAttribute("data-copy");

    try {
      await navigator.clipboard.writeText(value);
      showToast("Copied to clipboard");
    } catch {
      showToast("Unable to copy. Please copy manually.");
    }
  });
});

// mobile nav
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  const setMenuState = (open) => {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mainNav.classList.toggle("open", open);
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!isOpen);
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mainNav.classList.contains("open")) {
      setMenuState(false);
      menuToggle.focus();
    }
  });
}

// active nav link
const navLinks = document.querySelectorAll(".nav a");
const navSections = document.querySelectorAll(
  "#about, #skills, #experience, #projects, #education, #achievements, #contact"
);

const setActiveLink = (id) => {
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
  });
};

if (navSections.length && navLinks.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveLink(entry.target.id);
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  navSections.forEach((section) => navObserver.observe(section));
}

// close resume dropdowns on outside click / escape
const resumeDropdowns = document.querySelectorAll(".resume-dropdown");

if (resumeDropdowns.length) {
  document.addEventListener("click", (event) => {
    resumeDropdowns.forEach((dropdown) => {
      if (!dropdown.contains(event.target)) {
        dropdown.removeAttribute("open");
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      resumeDropdowns.forEach((dropdown) => dropdown.removeAttribute("open"));
    }
  });
}

// footer year
const yearEl = document.getElementById("currentYear");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// scroll reveal
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

const revealTargets = document.querySelectorAll(
  ".metrics, .content-section, .projects-section, .education-section, .timeline-card, .contact-panel"
);

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));
}


// mailto fallback: if browser can't open a mail client, copy instead
document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const email = link.getAttribute("href").replace("mailto:", "").split("?")[0];
    // Let the browser try to open the mail client.
    // If nothing happens within 1.5s (no focus loss), copy the address.
    let didBlur = false;
    const onBlur = () => { didBlur = true; };
    window.addEventListener("blur", onBlur, { once: true });

    window.setTimeout(() => {
      window.removeEventListener("blur", onBlur);
      if (!didBlur) {
        navigator.clipboard?.writeText(email).then(() => {
          showToast(`Email copied: ${email}`);
        }).catch(() => {
          showToast(`Email: ${email}`);
        });
      }
    }, 1200);
  });
});


// snowfall background
(() => {
  const canvas = document.getElementById("snow");
  if (!canvas) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let flakes = [];
  let rafId = null;
  let isVisible = true;

  const FLAKE_COUNT_BASE = 70;
  const FLAKE_COLORS = [
    "rgba(255, 255, 255, 0.85)",
    "rgba(196, 181, 253, 0.8)",
    "rgba(165, 243, 252, 0.8)",
  ];

  const random = (min, max) => Math.random() * (max - min) + min;

  function makeFlake() {
    const depth = Math.random();
    return {
      x: random(0, width),
      y: random(-height, 0),
      r: 0.6 + depth * 2.2,
      speedY: 0.4 + depth * 1.6,
      speedX: random(-0.4, 0.4),
      drift: random(0, Math.PI * 2),
      driftSpeed: random(0.005, 0.015),
      opacity: 0.35 + depth * 0.55,
      color: FLAKE_COLORS[Math.floor(Math.random() * FLAKE_COLORS.length)],
    };
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const targetCount = Math.round((width / 1440) * FLAKE_COUNT_BASE);
    if (flakes.length < targetCount) {
      while (flakes.length < targetCount) flakes.push(makeFlake());
    } else if (flakes.length > targetCount) {
      flakes.length = targetCount;
    }
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (const f of flakes) {
      f.y += f.speedY;
      f.drift += f.driftSpeed;
      f.x += Math.sin(f.drift) * 0.6 + f.speedX;

      if (f.y > height + f.r) {
        f.y = -f.r;
        f.x = random(0, width);
      }
      if (f.x < -f.r) f.x = width + f.r;
      if (f.x > width + f.r) f.x = -f.r;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.color;
      ctx.globalAlpha = f.opacity;
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(tick);
  }

  function start() {
    if (rafId === null) rafId = window.requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  resize();
  start();

  window.addEventListener("resize", resize);

  document.addEventListener("visibilitychange", () => {
    isVisible = !document.hidden;
    if (isVisible) start();
    else stop();
  });
})();