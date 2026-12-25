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
const description = document.querySelector('meta[name=description]');
const heads = {
  de: [document.title, description.content],
  en: ["Ignat Makarenko · Android Engineer (Kotlin, Java) · Würzburg", "Android engineer with over 8 years of Android, 6 of them professional in automotive: Alexa for a German premium manufacturer and the digital car key. Own Compose app List++ with video demos."]
};
function language(lang) {
  root.lang = lang;
  [document.title, description.content] = heads[lang];
  languages.forEach(b => b.setAttribute("aria-pressed", b.lang === lang));
  labelVideo();
}
let saved;
try { saved = localStorage.lang; } catch {}
// ig-ma.com/?lang=en ist der Link für englischsprachige Kontakte.
const asked = new URLSearchParams(location.search).get("lang");
language([asked, saved].find(l => l === "en" || l === "de") || (navigator.language.startsWith("de") ? "de" : "en"));
languages.forEach(b => b.onclick = () => {
  language(b.lang);
  try { localStorage.lang = b.lang; } catch {}
});

function play() {
  video.play().catch(() => { video.controls = true; });
}
function selectClip(button) {
  const more = button.closest("details");
  if (more) more.open = true;
  clips.forEach(b => {
    b.setAttribute("aria-pressed", b === button);
    document.getElementById(b.dataset.clip).hidden = b !== button;
  });
  video.removeAttribute("poster");
  video.src = "media/" + button.dataset.clip + ".mp4?v=5";
  const position = Array.from(clips).indexOf(button) + 1;
  document.querySelector(".pager strong").textContent = String(position).padStart(2,"0") + " / " + clips.length;
  pausedByUser = false;
  labelVideo();
  play();
  if (matchMedia("(max-width:720px)").matches) {
    document.querySelector(".explain").scrollIntoView({block:"start"});
  }
}
clips.forEach(button => button.onclick = () => selectClip(button));
function step(delta) {
  const active = Array.from(clips).findIndex(b => b.getAttribute("aria-pressed") === "true");
  selectClip(clips[(active + delta + clips.length) % clips.length]);
}
document.querySelector("#prev").onclick = () => step(-1);
document.querySelector("#next").onclick = () => step(1);
let visible = false;
video.onpause = () => { if (visible && video.readyState >= 2) pausedByUser = true; };
video.onplay = () => { pausedByUser = false; };
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) video.pause();
  else if (!motion.matches && !pausedByUser) play();
}, {threshold: 0.35}).observe(video);
const technicalDetails = document.querySelector("#listpp details:not(.more)");
let wasOpen;
window.addEventListener("beforeprint", () => {
  wasOpen = technicalDetails.open;
  technicalDetails.open = true;
});
window.addEventListener("afterprint", () => { technicalDetails.open = wasOpen; });
