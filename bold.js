(() => {
const NS = 'http://www.w3.org/2000/svg';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
const curve = (x1, y1, x2, y2) => { const m = (x1 + x2) / 2; return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; };
const both = (de, en) => `<span lang="de">${de}</span><span lang="en">${en}</span>`;
/** Runder Knopf, der ein Video anhält und fortsetzt. */
function holdButton(v, toggle) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'hold'; button.onclick = toggle;
  const show = () => {
    button.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${v.paused ? 'M4 2l10 6-10 6z' : 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z'}"/></svg><span class="sr">${v.paused ? both('Video abspielen', 'Play video') : both('Video anhalten', 'Pause video')}</span>`;
  };
  v.addEventListener('play', show); v.addEventListener('pause', show); show();
  return button;
}

/* 1 · Linien, die aus der App herauskommen */
const hero = document.querySelector('.hero');
const phone = hero.querySelector('.phone');
const chips = [...hero.querySelectorAll('.burst li')];
const wires = document.createElementNS(NS, 'svg');
wires.setAttribute('class', 'wires'); wires.setAttribute('aria-hidden', 'true');
hero.querySelector('.burst').prepend(wires);
function drawWires() {
  const box = wires.getBoundingClientRect(), p = phone.getBoundingClientRect();
  wires.replaceChildren();
  // Am Rechner liegen alle Begriffe unter dem Gerät, auf schmalen Bildschirmen auch darüber.
  const above = chips.filter(c => c.getBoundingClientRect().bottom <= p.top), below = chips.filter(c => !above.includes(c));
  [above, below].forEach(row => row.forEach((chip, k) => {
    const c = chip.getBoundingClientRect(), up = row === above, n = chips.indexOf(chip);
    for (let s = 0; s < 3; s++) {
      const x1 = p.left - box.left + p.width * (0.1 + 0.8 * (k * 3 + s) / (row.length * 3 - 1));
      const y1 = (up ? p.top + 1 : p.bottom - 1) - box.top;
      const x2 = c.left - box.left + c.width / 2 + (s - 1) * 7;
      const y2 = (up ? c.bottom : c.top) - box.top, m = (y1 + y2) / 2;
      const path = el(wires, 'path', {d: `M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}`, pathLength: 1, 'data-n': n});
      path.style.stroke = chip.style.getPropertyValue('--c');
      path.style.animationDelay = (n * 0.12 + s * 0.08) + 's';
    }
  }));
}
chips.forEach((chip, n) => {
  const on = v => { wires.classList.toggle('focus', v); wires.querySelectorAll(`[data-n="${n}"]`).forEach(x => x.classList.toggle('hot', v)); };
  const link = chip.firstElementChild;
  link.onmouseenter = link.onfocus = () => on(true);
  link.onmouseleave = link.onblur = () => on(false);
  // Ein Begriff springt ins Netz unten und wählt ihn dort aus.
  if (link.dataset.tag) link.addEventListener('click', () => { preset = false; picked.clear(); picked.add(link.dataset.tag); peek = null; paint(); });
});
if (!still) {
  const v = Object.assign(document.createElement('video'), {src: clip('assign'), muted: true, loop: true, playsInline: true, autoplay: true, poster: media + 'board.webp?v=4'});
  v.setAttribute('aria-label', 'List++');
  phone.replaceChildren(v);
  phone.after(holdButton(v, () => { v.paused ? v.play().catch(() => {}) : v.pause(); }));
  v.play().catch(() => {});
}

/* 2 · Netz: Begriffe links, Stationen rechts, bedient wie List++ */
const tags = [['kotlin','Kotlin','Kotlin','var(--t1)'],['java','Java','Java','var(--t2)'],['auto','Android Automotive','Android Automotive','var(--t3)'],['arch','Architektur','Architecture','var(--t4)'],['test','Tests','Testing','var(--t5)'],['ci','CI &amp; Releases','CI &amp; releases','var(--t6)'],['compose','Jetpack Compose','Jetpack Compose','var(--t7)'],['flow','Coroutines &amp; Flow','Coroutines &amp; Flow','var(--t8)'],['ux','Usability','Usability','var(--t9)'],['team','Mentoring','Mentoring','var(--t10)']];
const items = [
  ['Sprachassistent im Auto','In-car voice assistant',['kotlin','java','auto','arch','test','ci'],'#sprachassistent'],
  ['Digitaler Fahrzeugschlüssel','Digital car key',['kotlin','auto','arch','test','ci'],'#fahrzeugschluessel'],
  ['Screenshot-Prüfung','Screenshot checks',['auto','test','ci'],'#screenshots'],
  ['Mentoring in Indien','Mentoring in India',['team'],'#mentoring'],
  ['List++','List++',['kotlin','compose','flow','arch','test','ux'],'#listpp'],
  ['Praktikum Webshop','Web shop internship',['java','ux'],'#praktikum'],
  ['Studium Mensch-Computer-Systeme','Human-Computer Systems studies',['ux'],'#studium']
];
const net = document.querySelector('.net'), svg = net.querySelector('svg'), tagList = net.querySelector('.tags'), itemList = net.querySelector('.items');
const color = Object.fromEntries(tags.map(x => [x[0], x[3]]));
// Kotlin ist beim Öffnen schon gewählt. Der erste Tipp auf einen anderen Begriff ersetzt es, danach wird kombiniert.
const picked = new Set(['kotlin']); let preset = true, peek = null, peekItem = null;
tags.forEach(([id, de, en, c]) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" aria-pressed="false" style="--c:${c}">${both(de, en)}</button>`;
  const b = li.firstChild; b.dataset.id = id;
  b.onclick = () => { if (preset && id !== 'kotlin') picked.clear(); preset = false; picked.has(id) ? picked.delete(id) : picked.add(id); peek = null; paint(); };
  b.onpointerenter = e => { if (e.pointerType === 'mouse') { peek = id; paint(); } };
  b.onpointerleave = () => { peek = null; paint(); };
  tagList.append(li);
});
items.forEach(([de, en, own, target], n) => {
  const li = document.createElement('li');
  li.innerHTML = `<a href="${target}">${both(de, en)}</a>`;
  li.firstChild.onpointerenter = e => { if (e.pointerType === 'mouse') { peekItem = n; paint(); } };
  li.firstChild.onpointerleave = () => { peekItem = null; paint(); };
  itemList.append(li);
});
function paint() {
  const want = [...picked]; if (peek && !picked.has(peek)) want.push(peek);
  const match = items.map((i, n) => peekItem !== null ? n === peekItem : want.every(id => i[2].includes(id)));
  const active = id => peekItem !== null ? items[peekItem][2].includes(id) : want.length === 0 || want.includes(id);
  const idle = peekItem === null && want.length === 0;
  tagList.querySelectorAll('button').forEach(b => { b.setAttribute('aria-pressed', picked.has(b.dataset.id)); b.classList.toggle('dim', !idle && !active(b.dataset.id)); b.classList.toggle('lit', !idle && active(b.dataset.id)); });
  [...itemList.children].forEach((li, n) => { li.classList.toggle('dim', !match[n]); li.classList.toggle('lit', !idle && match[n]); });
  svg.querySelectorAll('[data-tag]').forEach(p => {
    const hot = !idle && match[p.dataset.item] && active(p.dataset.tag);
    p.classList.toggle('hot', hot); p.classList.toggle('dim', !idle && !hot);
    if (hot) svg.append(p);
  });
}
function drawNet() {
  const box = svg.getBoundingClientRect();
  svg.replaceChildren();
  const rows = [...tagList.querySelectorAll('button')], cards = [...itemList.querySelectorAll('a')];
  const used = cards.map(() => 0);
  tags.forEach(([id], t) => {
    const linked = items.map((i, n) => n).filter(n => items[n][2].includes(id));
    const a = rows[t].getBoundingClientRect();
    linked.forEach((n, k) => {
      const b = cards[n].getBoundingClientRect();
      const y1 = a.top - box.top + a.height / 2 + (k - (linked.length - 1) / 2) * 5;
      const y2 = b.top - box.top + b.height / 2 + (used[n]++ - (items[n][2].length - 1) / 2) * 7;
      el(svg, 'path', {d: curve(0, y1, box.width, y2), 'data-tag': id, 'data-item': n}).style.stroke = color[id];
    });
  });
  paint();
}

/* 3 · Berufserfahrung: drei Linien von der Firma zu ihren Projekten, die beim Scrollen mitlaufen */
const job = document.querySelector('#erfahrung .row'), firm = job.querySelector('.side'), projects = [...job.querySelectorAll('.card')];
const field = el(job, 'svg', {class: 'lines', 'aria-hidden': 'true'});
const lines = projects.map((card, n) => {
  const g = el(field, 'g', {style: `--c:var(${['--t1', '--t2', '--t5'][n]})`});
  return [card, el(g, 'path', {}), el(g, 'circle', {r: 4}), el(g, 'circle', {r: 5})];
});
function drawLines() {
  const box = job.getBoundingClientRect(), name = firm.querySelector('h3').getBoundingClientRect(), x1 = firm.getBoundingClientRect().right - box.left + 6;
  lines.forEach(([card, path, from, to], n) => {
    const title = card.querySelector('h3').getBoundingClientRect(), x2 = card.getBoundingClientRect().left - box.left;
    const y1 = name.top - box.top + name.height / 2 + (n - 1) * 9, y2 = title.top - box.top + title.height / 2;
    path.setAttribute('d', curve(x1, y1, x2, y2));
    from.setAttribute('cx', x1); from.setAttribute('cy', y1); to.setAttribute('cx', x2); to.setAttribute('cy', y2);
  });
}
// Am Handy stehen zuerst zwei Stichpunkte je Projekt, der Rest kommt auf Wunsch.
projects.forEach(card => {
  const list = card.querySelector('ul'), rest = list ? list.children.length - 2 : 0;
  if (rest < 1) return;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'rest';
  const label = () => {
    const open = list.classList.contains('all');
    button.setAttribute('aria-expanded', open);
    button.innerHTML = open ? both('Weniger zeigen −', 'Show less −') : both(rest + (rest > 1 ? ' weitere Punkte +' : ' weiterer Punkt +'), rest + ' more +');
  };
  button.onclick = () => { list.classList.toggle('all'); label(); };
  list.after(button); label();
});

/* 4 · List++: eigener Pausenknopf neben dem Gerät, Bilder groß auf der Seite */
const toggle = () => { video.paused ? play() : video.pause(); };
video.controls = false; // Nur ohne JavaScript bleibt die Leiste des Browsers.
video.onclick = toggle;
video.after(holdButton(video, toggle));
const big = document.createElement('dialog');
big.className = 'big';
big.innerHTML = `<img alt=""><button type="button">${both('Schließen', 'Close')}</button>`;
big.onclick = () => big.close();
document.body.append(big);
document.querySelectorAll('.screens a').forEach(a => a.onclick = e => {
  e.preventDefault();
  const picture = big.querySelector('img');
  picture.src = a.href; picture.alt = a.querySelector(`span[lang=${root.lang}]`).textContent;
  big.showModal();
});

/* 5 · Faden, der beim Scrollen mitwächst */
const thread = document.querySelector('.thread');
const scrolled = () => {
  thread.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
  thread.classList.toggle('start', scrollY < 8);
  drawLines();
};
addEventListener('scroll', scrolled, {passive: true});

const redraw = () => { drawWires(); drawNet(); scrolled(); };
new ResizeObserver(redraw).observe(document.body);
document.fonts.ready.then(redraw);
document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', redraw));
})();
