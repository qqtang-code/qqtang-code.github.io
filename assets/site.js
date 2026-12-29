const root = document.documentElement;
const $ = (selector) => document.querySelector(selector);
const theme = $("#theme"),
  motion = $("#motion"),
  nav = $("#nav"),
  menu = $("#menu");
const scheme = matchMedia("(prefers-color-scheme: dark)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const narrow = matchMedia("(max-width: 760px)");
function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function store(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}
let paused = read("roadmapMotion")
  ? read("roadmapMotion") === "off"
  : reduced.matches;
function update() {
  const dark =
    read("theme") || root.dataset.theme || (scheme.matches ? "dark" : "light");
  root.dataset.theme = dark;
  theme.setAttribute("aria-pressed", dark === "dark");
  const src =
    "assets/research/" +
    (paused ? "still-" : "") +
    "research-" +
    (narrow.matches ? "mobile-" : "") +
    dark +
    ".svg";
  const img = $("#roadmap");
  if (img.getAttribute("src") !== src) img.src = src;
  motion.hidden = false;
  motion
    .querySelector("use")
    .setAttribute("href", paused ? "#i-play" : "#i-pause");
  motion.querySelector("span").textContent = paused
    ? "Play animation"
    : "Pause animation";
}
$(".map source").remove();
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  store("theme", root.dataset.theme);
  update();
};
motion.onclick = () => {
  paused = !paused;
  store("roadmapMotion", paused ? "off" : "on");
  update();
};
scheme.onchange = () => {
  if (!read("theme")) {
    root.dataset.theme = scheme.matches ? "dark" : "light";
    update();
  }
};
reduced.onchange = () => {
  paused = reduced.matches;
  store("roadmapMotion", paused ? "off" : "on");
  update();
};
narrow.onchange = update;
update();
function toggle(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});
matchMedia("(max-width:1050px)").onchange = () => toggle(false);
const items = [...nav.querySelectorAll("a")].map((a) => [a, $(a.hash)]);
function highlight() {
  const current =
    scrollY + innerHeight >= root.scrollHeight - 3
      ? items.at(-1)
      : items.filter(([, el]) => el.getBoundingClientRect().top < 120).at(-1) ||
        items[0];
  for (const pair of items) {
    if (pair === current) pair[0].setAttribute("aria-current", "location");
    else pair[0].removeAttribute("aria-current");
  }
}
addEventListener("scroll", highlight, { passive: true });
addEventListener("resize", highlight);
highlight();
