(() => {
const NS = 'http://www.w3.org/2000/svg';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.append(e); return e; };
const curve = (x1, y1, x2, y2) => { const m = (x1 + x2) / 2; return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; };
const both = (de, en) => `<span lang="de">${de}</span><span lang="en">${en}</span>`;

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
  chips.forEach((chip, n) => {
    const c = chip.getBoundingClientRect(), left = chip.dataset.side === 'l';
    for (let s = 0; s < 3; s++) {
      const x1 = (left ? p.left + 10 : p.right - 10) - box.left;
      const y1 = p.top - box.top + p.height * (0.14 + (n % 3) * 0.27 + s * 0.05);
      const x2 = (left ? c.right : c.left) - box.left;
      const y2 = c.top - box.top + c.height / 2 + (s - 1) * 6;
      const d = curve(x1, y1, x2, y2), color = chip.style.getPropertyValue('--c');
      const path = el(wires, 'path', {d, pathLength: 1, 'data-n': n});
      path.style.stroke = color;
      path.style.animationDelay = (n * 0.12 + s * 0.08) + 's';
      el(wires, 'circle', {cx: x1, cy: y1, r: 3.5, 'data-n': n}).style.fill = color;
    }
  });
}
chips.forEach((chip, n) => {
  const on = v => { wires.classList.toggle('focus', v); wires.querySelectorAll(`[data-n="${n}"]`).forEach(x => x.classList.toggle('hot', v)); };
  const link = chip.firstElementChild;
  link.onmouseenter = link.onfocus = () => on(true);
  link.onmouseleave = link.onblur = () => on(false);
  // Ein Begriff springt ins Netz unten und wählt ihn dort aus.
  if (link.dataset.tag) link.addEventListener('click', () => { picked.clear(); picked.add(link.dataset.tag); peek = null; paint(); });
});
if (!still) {
  const v = Object.assign(document.createElement('video'), {src: 'media/assign.mp4?v=5', muted: true, loop: true, playsInline: true, autoplay: true, poster: 'media/board.webp?v=3'});
  v.setAttribute('aria-label', 'List++');
  const hold = document.createElement('button');
  hold.type = 'button'; hold.className = 'hold';
  const show = () => {
    hold.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${v.paused ? 'M4 2l10 6-10 6z' : 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z'}"/></svg><span class="sr">${v.paused ? both('Video abspielen', 'Play video') : both('Video anhalten', 'Pause video')}</span>`;
  };
  hold.onclick = () => { v.paused ? v.play().catch(() => {}) : v.pause(); };
  v.onplay = v.onpause = show;
  phone.replaceChildren(v, hold); show();
  v.play().catch(() => {});
}

/* 2 · Netz: Begriffe links, Stationen rechts, bedient wie List++ */
const tags = [['kotlin','Kotlin','Kotlin','var(--t1)'],['java','Java','Java','var(--t2)'],['auto','Android Automotive','Android Automotive','var(--t3)'],['arch','Architektur','Architecture','var(--t4)'],['test','Tests','Testing','var(--t5)'],['ci','CI &amp; Releases','CI &amp; releases','var(--t6)'],['compose','Jetpack Compose','Jetpack Compose','var(--t7)'],['flow','Coroutines &amp; Flow','Coroutines &amp; Flow','var(--t8)'],['ux','Usability','Usability','var(--t9)'],['team','Mentoring','Mentoring','var(--t10)']];
const items = [
  ['Digitaler Fahrzeugschlüssel','Digital car key',['kotlin','auto','arch','test','ci'],'#fahrzeugschluessel'],
  ['Sprachassistent im Auto','In-car voice assistant',['kotlin','java','auto','arch','test','ci'],'#sprachassistent'],
  ['Screenshot-Prüfung','Screenshot checks',['auto','test','ci'],'#screenshots'],
  ['Mentoring in Indien','Mentoring in India',['team'],'#mentoring'],
  ['List++','List++',['kotlin','compose','flow','arch','test','ux'],'#listpp'],
  ['Praktikum Webshop','Web shop internship',['java','ux'],'#praktikum'],
  ['Studium Mensch-Computer-Systeme','Human-Computer Systems studies',['ux'],'#studium']
];
const net = document.querySelector('.net'), svg = net.querySelector('svg'), tagList = net.querySelector('.tags'), itemList = net.querySelector('.items');
const color = Object.fromEntries(tags.map(x => [x[0], x[3]]));
const picked = new Set(); let peek = null, peekItem = null;
tags.forEach(([id, de, en, c]) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" aria-pressed="false" style="--c:${c}">${both(de, en)}</button>`;
  const b = li.firstChild; b.dataset.id = id;
  b.onclick = () => { picked.has(id) ? picked.delete(id) : picked.add(id); peek = null; paint(); };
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

/* 3 · Faden, der beim Scrollen mitwächst */
const thread = document.querySelector('.thread');
const scrolled = () => thread.style.setProperty('--p', Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)));
addEventListener('scroll', scrolled, {passive: true});

const redraw = () => { drawWires(); drawNet(); scrolled(); };
new ResizeObserver(redraw).observe(document.body);
document.fonts.ready.then(redraw);
document.querySelectorAll('.langs button').forEach(b => b.addEventListener('click', redraw));
})();
