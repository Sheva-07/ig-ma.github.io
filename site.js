const root = document.documentElement;
const video = document.querySelector("video");
const languages = document.querySelectorAll(".langs button");
const clips = document.querySelectorAll("[data-clip]");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let pausedByUser = false;

function labelVideo() {
  const active = document.querySelector('[data-clip][aria-pressed=true]');
  video.setAttribute("aria-label", "List++ · " + active.innerText);
}
function language(lang) {
  root.lang = lang;
  languages.forEach(b => b.setAttribute("aria-pressed", b.lang === lang));
  labelVideo();
}
let saved;
try { saved = localStorage.lang; } catch {}
language(saved === "en" || saved === "de" ? saved : navigator.language.startsWith("de") ? "de" : "en");
languages.forEach(b => b.onclick = () => {
  language(b.lang);
  try { localStorage.lang = b.lang; } catch {}
});

function play() {
  video.play().catch(() => { video.controls = true; });
}
clips.forEach(button => button.onclick = () => {
  clips.forEach(b => {
    b.setAttribute("aria-pressed", b === button);
    document.getElementById(b.dataset.clip).hidden = b !== button;
  });
  video.removeAttribute("poster");
  video.src = button.dataset.clip + ".mp4";
  pausedByUser = false;
  labelVideo();
  play();
});
let visible = false;
video.onpause = () => { if (visible && video.readyState >= 2) pausedByUser = true; };
video.onplay = () => { pausedByUser = false; };
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) video.pause();
  else if (!motion.matches && !pausedByUser) play();
}, {threshold: 0.35}).observe(video);
const technicalDetails = document.querySelector("details");
let wasOpen;
window.addEventListener("beforeprint", () => {
  wasOpen = technicalDetails.open;
  technicalDetails.open = true;
});
window.addEventListener("afterprint", () => { technicalDetails.open = wasOpen; });
