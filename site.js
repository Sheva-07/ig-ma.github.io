const root = document.documentElement;
const video = document.querySelector("video");
const languages = document.querySelectorAll(".langs button");
const clips = document.querySelectorAll("[data-clip]");
const steps = document.querySelector(".steps");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let pausedByUser = false;

function labelVideo() {
  const active = document.querySelector('[data-clip][aria-pressed=true]');
  video.setAttribute("aria-label", "List++ · " + active.innerText);
}
const description = document.querySelector('meta[name=description]');
const heads = {
  [root.lang]: [document.title, description.content],
  en: ["Ignat Makarenko · Android Developer (Kotlin, Java) · Würzburg", "Android developer with over 8 years of Android, 6 of them professional in automotive: Alexa for a German premium manufacturer and the digital car key. Own Compose app List++ with video demos."]
};
// Die deutsche Seite liegt unter /, die englische unter /en/ (erzeugt von build-en.js). Beide nutzen diese Datei.
const home = root.lang;
const media = new URL("media/", document.currentScript.src).href;
const clip = name => media + name + ".mp4?v=9";
function language(lang) {
  root.lang = lang;
  [document.title, description.content] = heads[lang];
  languages.forEach(b => b.setAttribute("aria-pressed", b.lang === lang));
  labelVideo();
}
let saved;
try { saved = localStorage.lang; } catch {}
// ig-ma.com/?lang=en steht schon in verschickten Unterlagen und bleibt gültig.
const asked = new URLSearchParams(location.search).get("lang");
// Suchmaschinen sollen unter / immer die deutsche Seite sehen, die englische finden sie unter /en/.
const machine = /bot|crawl|spider/i.test(navigator.userAgent);
language(home === "en" ? "en" : [asked, machine ? "de" : saved].find(l => l === "en" || l === "de") || (navigator.language.startsWith("de") ? "de" : "en"));
languages.forEach(b => b.onclick = () => {
  try { localStorage.lang = b.lang; } catch {}
  if (b.lang === home) {
    history.replaceState(null, "", location.pathname + location.hash);
    return language(b.lang);
  }
  // Auf der anderen Seite geht es beim selben Abschnitt weiter.
  const here = [...document.querySelectorAll("section[id]")].filter(e => e.getBoundingClientRect().top < innerHeight / 2).pop();
  location.href = (home === "en" ? "../" : "en/") + (here && here.id !== "profil" ? "#" + here.id : "");
});

function play() {
  video.play().catch(() => { video.controls = true; });
}
// Rundgang: Die fünf wichtigsten Demos laufen nacheinander, bis jemand selbst eine wählt.
const main = [...document.querySelectorAll(".choices.main [data-clip]")];
let tour = true;
function setTour(on) {
  tour = on;
  video.loop = !on;
  // Von selbst wechselnde Texte liest ein Vorlesegerät nicht vor, selbst gewählte schon.
  document.querySelector(".explain").setAttribute("aria-live", on ? "off" : "polite");
  document.querySelector(".tour").classList.toggle("off", !on);
}
const nextStep = () => main[(main.findIndex(b => b.getAttribute("aria-pressed") === "true") + 1) % main.length];
video.onended = () => { if (tour) selectClip(nextStep(), true); };
document.querySelector(".again").onclick = () => { selectClip(nextStep(), true); setTour(true); };
function selectClip(button, auto) {
  if (!auto) setTour(false);
  const more = button.closest("details");
  if (more) more.open = true;
  clips.forEach(b => {
    b.setAttribute("aria-pressed", b === button);
    document.getElementById(b.dataset.clip).hidden = b !== button;
  });
  video.removeAttribute("poster");
  video.src = clip(button.dataset.clip);
  steps.classList.toggle("off", button.dataset.clip !== "assign");
  const position = Array.from(clips).indexOf(button) + 1;
  document.querySelector(".pager strong").textContent = String(position).padStart(2,"0") + " / " + clips.length;
  pausedByUser = false;
  labelVideo();
  play();
  if (!auto && matchMedia("(max-width:850px)").matches) {
    document.querySelector(".stage").scrollIntoView({block:"start"});
  }
}
// Unter dem ersten Video leuchtet der Schritt auf, der gerade läuft.
const starts = [0.9, 2.25, 5.0];
video.ontimeupdate = () => {
  const active = main.find(b => b.getAttribute("aria-pressed") === "true");
  if (active) active.style.setProperty("--q", video.currentTime / (video.duration || 1) * 100 + "%");
  const now = starts.filter(t => video.currentTime >= t).length - 1;
  [...steps.children].forEach((li, n) => li.classList.toggle("on", n === now));
};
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
// Am Handy sind die langen Skill-Listen zugeklappt, die Grafik darüber zeigt die wichtigsten Begriffe.
const skillLists = document.querySelector("#alle");
const narrow = matchMedia("screen and (max-width:720px)");
skillLists.open = !narrow.matches;
narrow.onchange = () => { if (!narrow.matches) skillLists.open = true; };
const technicalDetails = document.querySelector("#listpp details:not(.more)");
let wasOpen;
window.addEventListener("beforeprint", () => {
  wasOpen = [technicalDetails.open, skillLists.open];
  technicalDetails.open = skillLists.open = true;
});
window.addEventListener("afterprint", () => { [technicalDetails.open, skillLists.open] = wasOpen; });
