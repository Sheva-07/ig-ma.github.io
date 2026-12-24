const buttons = document.querySelectorAll(".langs button");
function language(lang) {
  document.documentElement.lang = lang;
  buttons.forEach(b => b.setAttribute("aria-pressed", b.lang === lang));
}
let saved;
try { saved = localStorage.lang; } catch {}
language(saved === "en" || saved === "de" ? saved : navigator.language.startsWith("de") ? "de" : "en");
buttons.forEach(b => b.onclick = () => {
  language(b.lang);
  try { localStorage.lang = b.lang; } catch {}
});
