const projects = [
  { title: "Project One",   type: "Group",      desc: "Short description of the project." },
  { title: "Project Two",   type: "Individual", desc: "Short description of the project." },
  { title: "Project Three", type: "Group",      desc: "Short description of the project." },
  { title: "Project Four",  type: "Individual", desc: "Short description of the project." },
  { title: "Project Five",  type: "Group",      desc: "Short description of the project." }
];

const SLIDE_DELAY = 5000;
const ANIM_TIME   = 600;
const OFFSET      = 200;

let current = 0;
let timer = null;
let animating = false;

const carousel  = document.querySelector(".carousel");
const prevSlide = document.getElementById("slide-prev");
const mainSlide = document.getElementById("slide-main");
const nextSlide = document.getElementById("slide-next");
const dotsBox   = document.getElementById("dots");

function wrap(i) {
  return (i + projects.length) % projects.length;
}

function fill(el, project) {
  el.innerHTML =
    '<span class="tag">' + project.type + '</span>' +
    '<h3>' + project.title + '</h3>' +
    '<p>' + project.desc + '</p>';
}

function render() {
  fill(prevSlide, projects[wrap(current - 1)]);
  fill(mainSlide, projects[current]);
  fill(nextSlide, projects[wrap(current + 1)]);

  dotsBox.innerHTML = "";
  projects.forEach(function (_, i) {
    const dot = document.createElement("button");
    dot.className = "dot" + (i === current ? " active" : "");
    dot.setAttribute("aria-label", "Go to project " + (i + 1));
    dot.onclick = function () {
      if (i !== current) change(i, i > current ? 1 : -1);
    };
    dotsBox.appendChild(dot);
  });
}

function rect(el) {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

function shift(r, dx) {
  return { left: r.left + dx, top: r.top, width: r.width, height: r.height };
}

function flip(el, from, fromOpacity) {
  const to = el.getBoundingClientRect();
  if (!to.width) return;
  const start =
    "translate(" + (from.left - to.left) + "px," + (from.top - to.top) + "px) " +
    "scale(" + (from.width / to.width) + "," + (from.height / to.height) + ")";
  el.animate(
    [
      { transform: start, transformOrigin: "0 0", opacity: fromOpacity },
      { transform: "none", transformOrigin: "0 0" }
    ],
    { duration: ANIM_TIME, easing: "ease-in-out" }
  );
}

function exitClone(html, cls, from, dx) {
  const c = carousel.getBoundingClientRect();
  const clone = document.createElement("div");
  clone.className = "slide " + cls;
  clone.innerHTML = html;
  clone.style.cssText =
    "position:absolute; pointer-events:none;" +
    "left:" + (from.left - c.left - carousel.clientLeft) + "px;" +
    "top:" + (from.top - c.top - carousel.clientTop) + "px;" +
    "width:" + from.width + "px; height:" + from.height + "px;";
  carousel.appendChild(clone);

  const anim = clone.animate(
    [
      { transform: "none" },
      { transform: "translateX(" + dx + "px)", opacity: 0 }
    ],
    { duration: ANIM_TIME, easing: "ease-in-out" }
  );
  anim.onfinish = function () { clone.remove(); };
}

function startTimer() {
  clearTimeout(timer);
  timer = setTimeout(function () { go(1); }, SLIDE_DELAY);
}

function change(index, dir) {
  if (animating) return;
  clearTimeout(timer);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const before = {
    prev: rect(prevSlide), main: rect(mainSlide), next: rect(nextSlide),
    prevHTML: prevSlide.innerHTML, mainHTML: mainSlide.innerHTML, nextHTML: nextSlide.innerHTML
  };

  const sidesHidden = before.prev.width === 0;
  let off = OFFSET;
  if (sidesHidden) {
    off = carousel.clientWidth;
    before.prev = shift(before.main, -off);
    before.next = shift(before.main, off);
  }

  current = wrap(index);
  render();

  if (reduce) {
    startTimer();
    return;
  }

  animating = true;

  if (dir > 0) {
    flip(mainSlide, before.next, sidesHidden ? 1 : 0.55);
    flip(prevSlide, before.main, 1);
    flip(nextSlide, shift(before.next, off), 0);
    if (sidesHidden) exitClone(before.mainHTML, "main", before.main, -off);
    else exitClone(before.prevHTML, "side", before.prev, -off);
  } else {
    flip(mainSlide, before.prev, sidesHidden ? 1 : 0.55);
    flip(nextSlide, before.main, 1);
    flip(prevSlide, shift(before.prev, -off), 0);
    if (sidesHidden) exitClone(before.mainHTML, "main", before.main, off);
    else exitClone(before.nextHTML, "side", before.next, off);
  }

  setTimeout(function () {
    animating = false;
    startTimer();
  }, ANIM_TIME);
}

function go(step) {
  change(current + step, step);
}

document.getElementById("prev").onclick = function () { go(-1); };
document.getElementById("next").onclick = function () { go(1); };
prevSlide.onclick = function () { go(-1); };
nextSlide.onclick = function () { go(1); };

document.addEventListener("keydown", function (e) {
  if (e.key === "ArrowLeft") go(-1);
  if (e.key === "ArrowRight") go(1);
});

render();
startTimer();

function comingSoon(e) {
  e.preventDefault();
  alert("Feature coming soon");
}

document.querySelectorAll(".soon").forEach(function (el) {
  el.addEventListener("click", comingSoon);
});

mainSlide.style.cursor = "pointer";
mainSlide.addEventListener("click", comingSoon);

const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const isDusk = theme === "dusk";
  themeBtn.innerHTML = isDusk ? "&#9728;" : "&#9790;";
  themeBtn.setAttribute("aria-label", isDusk ? "Switch to morning mode" : "Switch to dusk mode");
  try { localStorage.setItem("agosto-theme", theme); } catch (e) {}
}

themeBtn.addEventListener("click", function () {
  applyTheme(root.getAttribute("data-theme") === "dusk" ? "morning" : "dusk");
});

(function () {
  const isDusk = root.getAttribute("data-theme") === "dusk";
  themeBtn.innerHTML = isDusk ? "&#9728;" : "&#9790;";
  themeBtn.setAttribute("aria-label", isDusk ? "Switch to morning mode" : "Switch to dusk mode");
})();

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const updateSun = function () {
    const max = document.body.scrollHeight - window.innerHeight;
    root.style.setProperty("--p", max > 0 ? Math.min(window.scrollY / max, 1) : 0);
  };
  window.addEventListener("scroll", updateSun, { passive: true });
  updateSun();
}

const siteNav = document.querySelector("nav");
const NAV_HIDE_DELAY = 2000;
const NAV_TOP_ZONE   = 60;
const NAV_HOVER_ZONE = 80;

let navTimer = null;
let lastScrollY = window.scrollY;

function showNav() {
  siteNav.classList.remove("nav-hidden");
  clearTimeout(navTimer);
}

function showNavThenHide() {
  showNav();
  if (window.scrollY <= NAV_TOP_ZONE) return;
  navTimer = setTimeout(function () {
    if (siteNav.matches(":hover") || siteNav.contains(document.activeElement)) return;
    siteNav.classList.add("nav-hidden");
  }, NAV_HIDE_DELAY);
}

window.addEventListener("scroll", function () {
  const y = window.scrollY;
  if (y <= NAV_TOP_ZONE) {
    showNav();
  } else if (y < lastScrollY) {
    showNavThenHide();
  } else if (y > lastScrollY && !siteNav.classList.contains("nav-hidden")) {
    showNavThenHide();
  }
  lastScrollY = y;
}, { passive: true });

document.addEventListener("mousemove", function (e) {
  if (e.clientY < NAV_HOVER_ZONE) showNavThenHide();
});

const stepsList = document.querySelector(".steps");
if (stepsList && "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  stepsList.classList.add("reveal-ready");
  const stepObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        stepObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });
  stepsList.querySelectorAll(".step").forEach(function (s) { stepObserver.observe(s); });
}