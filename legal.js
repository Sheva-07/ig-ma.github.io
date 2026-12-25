const buttons = document.querySelectorAll(".langs button");
function language(lang) {
  document.documentElement.lang = lang;
  buttons.forEach(b => b.setAttribute("aria-pressed", b.lang === lang));
  document.querySelectorAll("[data-home]").forEach(a => { a.href = lang === "en" ? "/en/" : "/"; });
}
let saved;
try { saved = localStorage.lang; } catch {}
const asked = new URLSearchParams(location.search).get("lang");
if (asked === "en" || asked === "de") saved = asked;
language(saved === "en" || saved === "de" ? saved : navigator.language.startsWith("de") ? "de" : "en");
buttons.forEach(b => b.onclick = () => {
  language(b.lang);
  try { localStorage.lang = b.lang; } catch {}
});
