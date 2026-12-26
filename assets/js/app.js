const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const som = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + " so'm";
const params = new URLSearchParams(location.search);
const ICON = {
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  pin: '<path d="M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const icon = (n, c = 'h-5 w-5') => `<svg viewBox="0 0 24 24" class="${c}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
// Mahsulot surati; yuklanmasa o'rniga SVG chizma chiqadi
const pic = (p, cls = '') => `<img src="assets/img/products/${p.id}.webp" alt="${p.name}" width="800" height="800" loading="lazy" decoding="async" class="h-full w-full object-cover ${cls}" onerror="this.outerHTML=art(byId('${p.id}'),'h-full w-full p-4')">`;
const catOf = (id) => CATEGORIES.find((c) => c.id === id);
const byId = (id) => PRODUCTS.find((p) => p.id === String(id));

/* Savat: localStorage ichida saqlanadi */
const Cart = {
  data: (() => { try { return JSON.parse(localStorage.getItem('zarra-cart')) || {}; } catch { return {}; } })(),
  set(id, n) { if (n > 0) this.data[id] = Math.min(n, 99); else delete this.data[id]; try { localStorage.setItem('zarra-cart', JSON.stringify(this.data)); } catch {} renderCart(); },
  add(id, n = 1) { this.set(id, (this.data[id] || 0) + n); toast(`${byId(id).name} savatga qo'shildi`); },
  get items() { return Object.entries(this.data).map(([id, n]) => ({ p: byId(id), n })).filter((x) => x.p); },
};
function renderCart() {
  const it = Cart.items, count = it.reduce((s, x) => s + x.n, 0), total = it.reduce((s, x) => s + x.n * x.p.price, 0);
  $$('[data-cart-count]').forEach((e) => { e.textContent = count; e.classList.toggle('hidden', !count); });
  $('#cart-total').textContent = som(total); $('#cart-order').disabled = !count;
  $('#cart-items').innerHTML = it.length ? it.map(({ p, n }) => `<li class="flex items-center gap-3 border-b border-ink/10 py-4">
    <div class="h-16 w-16 shrink-0 overflow-hidden rounded-xl" style="background:${catOf(p.cat).bg}">${pic(p)}</div>
    <div class="min-w-0 flex-1"><p class="truncate font-semibold">${p.name}</p><p class="text-sm text-ink/70">${som(p.price * n)}</p></div>
    <div class="flex items-center"><button class="icon-btn" data-set="${p.id}" data-n="${n - 1}" aria-label="Kamaytirish">${icon(n > 1 ? 'minus' : 'trash')}</button><span class="w-6 text-center font-semibold">${n}</span><button class="icon-btn" data-set="${p.id}" data-n="${n + 1}" aria-label="Ko'paytirish">${icon('plus')}</button></div></li>`).join('')
    : `<li class="py-14 text-center text-ink/70"><div class="mx-auto mb-4 w-32">${art(PRODUCTS[20])}</div>Savat hozircha bo'sh.<br><a class="link" href="catalog.html">Katalogni ochish</a></li>`;
}
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('is-on'), 2400); }

const card = (p) => `<article class="group flex flex-col">
  <a href="product.html?id=${p.id}" class="relative block aspect-square overflow-hidden rounded-3xl" style="background:${catOf(p.cat).bg}">${p.tag ? `<span class="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1 text-xs font-semibold">${p.tag}</span>` : ''}${pic(p, 'transition-transform duration-500 group-hover:scale-105')}</a>
  <div class="flex flex-1 flex-col px-1 pt-4"><h3 class="font-semibold leading-snug"><a href="product.html?id=${p.id}" class="hover:text-berry">${p.name}</a></h3><p class="mt-1 text-sm text-ink/70">${p.weight}</p>
  <div class="mt-auto flex items-center justify-between gap-2 pt-3"><span class="font-display text-[15px] font-semibold sm:text-base">${som(p.price)}</span><button class="add-btn" data-add="${p.id}" aria-label="${p.name}: savatga qo'shish">${icon('plus')}</button></div></div></article>`;
const newsCard = (n) => `<a href="article.html?id=${n.id}" class="group block"><div class="aspect-[4/3] overflow-hidden rounded-3xl" style="background:${n.bg}">${pic(PRODUCTS[n.p], 'transition-transform duration-500 group-hover:scale-105')}</div><p class="mt-4 text-sm text-ink/70">${n.tag}, ${n.date}</p><h3 class="mt-1 font-display text-lg font-semibold leading-snug group-hover:text-berry">${n.title}</h3></a>`;
const fill = (sel, html) => { const e = $(sel); if (e) e.innerHTML = html; };

const pages = {
  home() {
    fill('#home-cats', CATEGORIES.map((c) => `<a href="catalog.html?cat=${c.id}" class="group flex items-center gap-3 rounded-2xl p-3 transition-colors hover:bg-white"><span class="h-16 w-16 shrink-0 rounded-xl p-1.5" style="background:${c.bg}">${art(c)}</span><span class="font-semibold leading-tight">${c.name}</span></a>`).join(''));
    const show = (t) => { fill('#home-products', PRODUCTS.filter((p) => p.tag === t).slice(0, 4).map(card).join('')); $$('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === t)); };
    $$('[data-tab]').forEach((b) => b.onclick = () => show(b.dataset.tab)); show('Xit');
    fill('#home-news', NEWS.map(newsCard).join(''));
  },
  catalog() {
    const PER = 12, st = { cat: catOf(params.get('cat')) ? params.get('cat') : '', q: params.get('q') || '', sort: '', n: PER };
    $('#q').value = st.q;
    const draw = () => {
      const norm = (s) => s.toLowerCase().replace(/[ʻʼ‘’`]/g, "'");
      let l = PRODUCTS.filter((p) => (!st.cat || p.cat === st.cat) && norm(p.name + ' ' + p.desc).includes(norm(st.q.trim())));
      if (st.sort) l = [...l].sort((a, b) => st.sort === 'asc' ? a.price - b.price : b.price - a.price);
      $('#cat-title').textContent = st.cat ? catOf(st.cat).name : 'Katalog'; $('#cat-count').textContent = `${l.length} ta mahsulot`;
      fill('#cats', [{ id: '', name: 'Hammasi' }, ...CATEGORIES].map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${c.id === st.cat}">${c.name}</button>`).join(''));
      fill('#grid', l.slice(0, st.n).map(card).join('') || `<p class="col-span-full py-16 text-center text-ink/70">Bunday mahsulot topilmadi. Boshqa so'z yoki kategoriyani sinab ko'ring.</p>`);
      $('#more').classList.toggle('hidden', l.length <= st.n);
      const u = new URLSearchParams(); if (st.cat) u.set('cat', st.cat); if (st.q) u.set('q', st.q);
      try { history.replaceState(null, '', location.pathname + (u.size ? '?' + u : '')); } catch {}
    };
    $('#cats').onclick = (e) => { const b = e.target.closest('[data-cat]'); if (b) { st.cat = b.dataset.cat; st.n = PER; draw(); } };
    $('#q').oninput = (e) => { st.q = e.target.value; st.n = PER; draw(); };
    $('#sort').onchange = (e) => { st.sort = e.target.value; draw(); };
    $('#more').onclick = () => { st.n += PER; draw(); }; draw();
  },
  product() {
    const p = byId(params.get('id') || 1);
    if (!p) return fill('#product', `<div class="py-20 text-center"><h1 class="h2">Mahsulot topilmadi</h1><a class="btn mt-6" href="catalog.html">Katalogga qaytish</a></div>`);
    const c = catOf(p.cat); let n = 1; document.title = `${p.name} | Zarra`;
    fill('#product', `<nav class="mb-6 text-sm text-ink/70" aria-label="Yo'l"><a class="hover:text-berry" href="catalog.html">Katalog</a> / <a class="hover:text-berry" href="catalog.html?cat=${c.id}">${c.name}</a></nav>
      <div class="grid gap-8 lg:grid-cols-2 lg:gap-16"><div class="aspect-square overflow-hidden rounded-[2rem]" style="background:${c.bg}">${pic(p)}</div>
      <div class="self-center"><h1 class="h1">${p.name}</h1><p class="mt-5 max-w-md text-lg text-ink/80">${p.desc}</p><dl class="mt-6 grid max-w-md grid-cols-2 gap-y-3 border-y border-ink/15 py-5"><dt class="text-ink/70">Hajmi</dt><dd class="font-semibold">${p.weight}</dd><dt class="text-ink/70">Saqlash</dt><dd class="font-semibold">${{ pechenye: '14 kun, xona haroratida', non: '2 kun, xona haroratida', qatlama: '1 kun, xona haroratida', ichimlik: 'Darhol iching' }[p.cat] || '72 soat, +2…+6 °C'}</dd></dl>
      <p class="mt-6 font-display text-3xl font-semibold">${som(p.price)}</p><div class="mt-6 flex flex-wrap items-center gap-3"><div class="flex items-center rounded-full bg-white p-1"><button class="icon-btn" id="dec" aria-label="Kamaytirish">${icon('minus')}</button><span id="n" class="w-8 text-center font-semibold" aria-live="polite">1</span><button class="icon-btn" id="inc" aria-label="Ko'paytirish">${icon('plus')}</button></div><button class="btn" id="buy">Savatga qo'shish</button></div></div></div>`);
    const upd = (d) => { n = Math.max(1, Math.min(99, n + d)); $('#n').textContent = n; };
    $('#dec').onclick = () => upd(-1); $('#inc').onclick = () => upd(1); $('#buy').onclick = () => Cart.add(p.id, n);
    fill('#related', PRODUCTS.filter((x) => x.cat === p.cat && x !== p).slice(0, 4).map(card).join(''));
  },
  locations() {
    const cities = ['Hammasi', ...new Set(LOCATIONS.map((l) => l.city))];
    const draw = (c) => { fill('#cities', cities.map((x) => `<button class="chip" data-city="${x}" aria-pressed="${x === c}">${x}</button>`).join(''));
      fill('#places', LOCATIONS.filter((l) => c === 'Hammasi' || l.city === c).map((l) => `<li class="grid gap-3 border-t border-ink/15 py-6 md:grid-cols-[1.2fr_1.5fr_1fr_1fr] md:items-center"><h2 class="font-display text-xl font-semibold">${l.name}</h2><p class="flex gap-2">${icon('pin', 'mt-0.5 h-5 w-5 shrink-0 text-berry')}${l.city}, ${l.addr}</p><p class="flex gap-2">${icon('clock', 'mt-0.5 h-5 w-5 shrink-0 text-berry')}${l.hours}</p><p class="text-ink/70 md:text-right">${l.tags.join(', ')}</p></li>`).join('')); };
    $('#cities').onclick = (e) => { const b = e.target.closest('[data-city]'); if (b) draw(b.dataset.city); }; draw('Hammasi');
  },
  news() { fill('#news', NEWS.map(newsCard).join('')); },
  article() {
    const n = NEWS.find((x) => x.id === (params.get('id') || '1')) || NEWS[0]; document.title = `${n.title} | Zarra`;
    fill('#article', `<p class="text-ink/70">${n.tag}, ${n.date}</p><h1 class="h1 mt-3">${n.title}</h1><div class="my-10 aspect-[16/9] overflow-hidden rounded-[2rem]" style="background:${n.bg}">${pic(PRODUCTS[n.p])}</div><div class="max-w-[65ch] space-y-5 text-lg">${n.body.map((b) => `<p>${b}</p>`).join('')}</div><a class="link mt-10 inline-block" href="news.html">Barcha yangiliklar</a>`);
  },
};

document.addEventListener('DOMContentLoaded', () => {
  $$('[data-art]').forEach((e) => { const p = byId(e.dataset.art); if (p) e.innerHTML = pic(p); });
  renderCart(); pages[document.body.dataset.page]?.();
  const cart = $('#cart'), menu = $('#menu');
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-set],[data-open],[data-close]');
    if (t?.dataset.add) Cart.add(t.dataset.add);
    else if (t?.dataset.set) Cart.set(t.dataset.set, +t.dataset.n);
    else if (t?.dataset.open) $('#' + t.dataset.open).showModal();
    else if (t?.hasAttribute('data-close')) t.closest('dialog').close();
    else if (e.target === cart || e.target === menu) e.target.close();
  });
  $('#cart-order').onclick = () => { cart.close(); $('#order').showModal(); };
  // Demo: formalar hech qayerga yuborilmaydi. Haqiqiy backend uchun shu yerga fetch() qo'shing.
  $$('form[data-form]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault(); if (f.dataset.form === 'order') { Object.keys(Cart.data).forEach((id) => delete Cart.data[id]); Cart.set('0', 0); }
    f.innerHTML = `<div class="py-8" role="status"><p class="font-display text-2xl font-semibold">Rahmat!</p><p class="mt-2 text-ink/80">Forma to'g'ri to'ldirildi. Bu demo versiya: ma'lumot hech qayerga yuborilmadi.</p></div>`;
  }));
});
