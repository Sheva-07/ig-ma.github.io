// Erzeugt en/index.html aus index.html. Nach jeder Änderung an index.html ausführen: node build-en.js
const fs = require("fs");
let page = fs.readFileSync("index.html", "utf8").replace(/\r\n/g, "\n");
const swap = (from, to) => {
  if (page.split(from).length !== 2) throw new Error("Nicht genau einmal gefunden: " + from);
  page = page.replace(from, () => to);
};
const between = (start, end, to) => {
  const a = page.indexOf(start) + start.length, b = page.indexOf(end, a);
  if (a < start.length || b < 0) throw new Error("Nicht gefunden: " + start);
  page = page.slice(0, a) + to + page.slice(b);
};
swap('<html lang="de">', '<html lang="en">');
between("<title>", "</title>", "Ignat Makarenko · Android Engineer (Kotlin, Java) · Würzburg");
between('<meta name="description" content="', '"', "Android engineer with over 8 years of Android, 6 of them professional in automotive: Alexa for a German premium manufacturer and the digital car key. Own Compose app List++ with video demos.");
swap('<link rel="canonical" href="https://ig-ma.com/">', '<link rel="canonical" href="https://ig-ma.com/en/">');
swap('<meta property="og:url" content="https://ig-ma.com/">', '<meta property="og:url" content="https://ig-ma.com/en/">\n<meta property="og:locale" content="en_GB">');
between('<meta property="og:description" content="', '"', "Over 8 years of Android, 6 of them professional. Alexa for a German premium manufacturer, a digital car key for 6 brands and my own Compose app List++.");
swap('<button lang="de" aria-pressed="true"', '<button lang="de" aria-pressed="false"');
swap('<button lang="en" aria-pressed="false"', '<button lang="en" aria-pressed="true"');
swap('content="Ignat Makarenko · Android-Entwickler">', 'content="Ignat Makarenko · Android Software Engineer">');
swap('"jobTitle":"Android-Entwickler"', '"jobTitle":"Android Software Engineer"');
swap("media/og.png?v=5", "media/og-en.png?v=3");
// Nur noch englischer Text
page = page.replace(/<span lang="de">((?!<span)[\s\S])*?<\/span>/g, "");
if (page.includes('<span lang="de">')) throw new Error("Deutscher Text ist übrig");
// Die Seite liegt eine Ebene tiefer
page = page.replace(/(href|src|poster)="(?!https?:|mailto:|data:|#)([^"]+)"/g, '$1="../$2"');
page = page.replace(/"\.\.\/(impressum|datenschutz)\.html"/g, '"../$1.html?lang=en"');
fs.mkdirSync("en", {recursive: true});
fs.writeFileSync("en/index.html", page);
console.log("en/index.html geschrieben");
