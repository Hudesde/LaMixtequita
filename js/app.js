/* La Mixtequita · prototipo navegable
   Vistas: #inicio #menu #nosotros #contacto #pedido #confirmacion */
(() => {
  'use strict';

  /* ---------- Datos ---------- */
  // Fotos disponibles por sabor (carpetas img/bola, img/cono, img/copa, img/vaso)
  const FLAVORS = [
    { id: 'nopal', n: 'Nopal', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'mezcal', n: 'Mezcal', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'pitaya', n: 'Pitaya', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'mandarina', n: 'Mandarina', fotos: ['vaso', 'cono', 'copa'] },  // sin foto de bola: en el menú se muestra el vaso
    { id: 'pitahaya', n: 'Pitahaya', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'chocolate', n: 'Chocolate', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'quelite', n: 'Quelite', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'guanabana', n: 'Guanábana', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'nanche', n: 'Nanche rojo', fotos: ['bola', 'cono', 'copa', 'vaso'] },
    { id: 'cempasuchil', n: 'Cempasúchil', tag: 'Temporada', fotos: ['vaso'] }
  ];
  const SIZES = [
    { id: 'chica', n: 'Chica', d: '8 oz · 1 sabor', p: 35, max: 1, tipo: 'vaso', label: 'Vaso chico', color: '#EF7E90' },
    { id: 'mediana', n: 'Mediana', d: '12 oz · 2 sabores', p: 50, max: 2, tipo: 'vaso', label: 'Vaso mediano', color: '#8DB255' },
    { id: 'grande', n: 'Grande', d: '16 oz · 3 sabores', p: 65, max: 3, tipo: 'vaso', label: 'Vaso grande', color: '#FDC44C' },
    { id: 'copa', n: 'Copa', d: '220 ml · vidrio', p: 55, max: 1, tipo: 'copa', label: 'Copa', color: '#D6336C' },
    { id: 'cono', n: 'Cono', d: '220 ml', p: 55, max: 1, tipo: 'cono', label: 'Cono', color: '#EF7E90' }
  ];
  // Carrusel de Inicio: todas las fotos de vaso, cono y copa, alternando formato y sabor
  const TIPO_N = { vaso: 'Vaso', cono: 'Cono', copa: 'Copa' };
  const HERO = (() => {
    const ids = ['nopal', 'pitaya', 'mandarina', 'mezcal', 'chocolate', 'guanabana', 'pitahaya', 'quelite', 'nanche'];
    const out = [{ id: 'cempasuchil', tipo: 'vaso' }];
    ids.forEach((_, k) => {
      out.push({ id: ids[k], tipo: 'vaso' });
      out.push({ id: ids[(k + 3) % ids.length], tipo: 'cono' });
      out.push({ id: ids[(k + 5) % ids.length], tipo: 'copa' });
    });
    return out;
  })();
  const SEED = [
    { size: 'cono', flavors: ['nopal'] },
    { size: 'copa', flavors: ['pitaya'] },
    { size: 'chica', flavors: ['mandarina'] }
  ];
  const ROUTES = { inicio: 'Inicio', menu: 'Menú', nosotros: 'Nosotros', contacto: 'Contacto', pedido: 'Mi pedido', confirmacion: 'Pedido confirmado' };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fl = id => FLAVORS.find(f => f.id === id);
  const sz = id => SIZES.find(s => s.id === id);
  const money = n => '$' + n.toLocaleString('es-MX');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Ruta de la foto de un sabor en un formato; si no existe devuelve null
  function foto(id, tipo) {
    const f = fl(id);
    if (!f) return null;
    if (f.fotos.includes(tipo)) return `img/${tipo}/${id}.webp`;
    return null;
  }
  // Placeholder con el nombre del archivo esperado
  const placeholder = (id, tipo) => `<span class="ph"><span><b>${esc(fl(id)?.n || id)}</b>Falta: img/${tipo}/${id}.webp</span></span>`;
  const imgOrPh = (id, tipo, alt) => {
    const src = foto(id, tipo);
    return src ? `<img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async">` : placeholder(id, tipo);
  };

  /* ---------- Almacenamiento (carrito persistente) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento: queda en memoria */ } }
  };
  let uid = 1;
  let cart = store.get('lm-cart', null);
  if (Array.isArray(cart)) cart = cart.filter(i => sz(i.size) && i.flavors?.length && i.flavors.every(fl));
  if (!Array.isArray(cart)) cart = SEED.map(i => ({ ...i, uid: uid++ }));
  else uid = cart.reduce((m, i) => Math.max(m, i.uid || 0), 0) + 1;
  const save = () => store.set('lm-cart', cart);

  /* ---------- Aviso ---------- */
  const toastEl = $('#toast');
  let toastT;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  /* ---------- Contador ---------- */
  const badge = $('#badge');
  function renderBadge(bump) {
    badge.textContent = cart.length;
    badge.classList.toggle('zero', cart.length === 0);
    $('.cart-btn').setAttribute('aria-label', `Mi pedido, ${cart.length} ${cart.length === 1 ? 'producto' : 'productos'}`);
    if (bump) { badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump'); }
  }

  /* ---------- Router ---------- */
  const nav = $('#nav'), burger = $('#burger');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    burger.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  function route() {
    let r = location.hash.slice(1);
    if (!ROUTES[r]) r = 'inicio';
    if (r === 'confirmacion' && !lastOrder) r = 'inicio';
    $$('.view').forEach(v => { v.hidden = v.dataset.view !== r; });
    $$('[data-route]').forEach(a => a.dataset.route === r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = `${ROUTES[r]} · La Mixtequita`;
    setMenu(false);
    if (r === 'pedido') renderCart();
    if (r === 'menu') syncMenu();
    window.scrollTo(0, 0);
    if (!first) $(`[data-view="${r}"] [tabindex="-1"]`)?.focus({ preventScroll: true });
    first = false;
    updateArrows();
  }
  let first = true;
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });

  /* ---------- Carruseles ---------- */
  function updateArrows() {
    $$('.car').forEach(c => {
      const t = $('.car-track', c);
      const prev = $('.prev', c), next = $('.next', c);
      if (!t || !prev) return;
      const max = t.scrollWidth - t.clientWidth - 2;
      prev.disabled = t.scrollLeft <= 2;
      next.disabled = t.scrollLeft >= max;
    });
  }
  $$('.car').forEach(c => {
    const t = $('.car-track', c);
    const step = dir => {
      const kid = t.firstElementChild;
      const w = c.classList.contains('hero-car') ? t.clientWidth : Math.max((kid?.offsetWidth || 200) + 16, t.clientWidth * 0.6);
      t.scrollBy({ left: dir * w, behavior: 'smooth' });
    };
    $('.prev', c)?.addEventListener('click', () => step(-1));
    $('.next', c)?.addEventListener('click', () => step(1));
    t.addEventListener('keydown', e => {
      if (e.target !== t) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    });
    t.addEventListener('scroll', () => { updateArrows(); if (t.id === 'heroTrack') heroDots(); }, { passive: true });
  });
  window.addEventListener('resize', updateArrows);

  /* ---------- 1. Inicio: carrusel de productos ---------- */
  const heroTrack = $('#heroTrack'), dotsEl = $('#heroDots');
  heroTrack.innerHTML = HERO.map(({ id, tipo }, i) => {
    const f = fl(id), what = `${TIPO_N[tipo]} de ${f.n.toLowerCase()}`;
    return `<figure class="slide slide-${tipo}" role="group" aria-roledescription="diapositiva" aria-label="${i + 1} de ${HERO.length}: ${esc(what)}">
      <img src="img/${tipo}/${id}.webp" alt="${esc(what)} de La Mixtequita" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>
      <figcaption>${esc(TIPO_N[tipo])} · ${esc(f.n)}${f.tag ? `<small>${esc(f.tag)}</small>` : ''}</figcaption></figure>`;
  }).join('');
  function heroDots() {
    const i = Math.round(heroTrack.scrollLeft / Math.max(heroTrack.clientWidth, 1));
    dotsEl.textContent = `${Math.min(i + 1, HERO.length)} / ${HERO.length}`;
  }
  heroDots();

  /* ---------- 2. Menú ---------- */
  const state = { size: null, flavors: [] };
  // La foto de cada sabor cambia según el tamaño elegido: bola, vaso, copa o cono
  function cardImg(f, tipo) {
    const t = f.fotos.includes(tipo) ? tipo : (f.fotos.includes('bola') ? 'bola' : (f.fotos[0] || tipo));
    const alt = (t === 'bola' ? 'Bola de nieve de ' : TIPO_N[t] + ' de nieve de ') + f.n.toLowerCase();
    return imgOrPh(f.id, t, alt);
  }
  let shownTipo = 'bola';
  const flavorsEl = $('#flavors'), sizesEl = $('#sizes');
  flavorsEl.innerHTML = FLAVORS.map(f => `
    <button class="fcard" type="button" data-id="${f.id}" aria-pressed="false">
      <span class="ph-box">${cardImg(f, 'bola')}</span>
      <span class="name">${esc(f.n)}</span>
      ${f.tag ? `<span class="tag">${esc(f.tag)}</span>` : ''}
      <span class="num" aria-hidden="true"></span>
    </button>`).join('');
  sizesEl.innerHTML = SIZES.map(s => `
    <button class="scard" type="button" role="radio" data-id="${s.id}" aria-checked="false">
      <svg viewBox="0 0 100 110" style="color:${s.color}" aria-hidden="true"><use href="#s-${s.tipo}"/></svg>
      <b>${esc(s.n)}</b><span>${esc(s.d)}</span><span class="price">${money(s.p)}</span>
    </button>`).join('');

  function syncMenu() {
    const s = sz(state.size);
    const tipo = s ? s.tipo : 'bola';
    if (tipo !== shownTipo) {
      shownTipo = tipo;
      $$('.fcard', flavorsEl).forEach(b => { $('.ph-box', b).innerHTML = cardImg(fl(b.dataset.id), tipo); });
    }
    $$('.fcard', flavorsEl).forEach(b => {
      const i = state.flavors.indexOf(b.dataset.id);
      b.setAttribute('aria-pressed', i > -1);
      $('.num', b).textContent = i > -1 && s && s.max > 1 ? i + 1 : '✓';
    });
    $$('.scard', sizesEl).forEach(b => {
      const on = b.dataset.id === state.size;
      b.setAttribute('aria-checked', on);
      b.tabIndex = on || (!state.size && b === sizesEl.firstElementChild) ? 0 : -1;
    });
    const hint = $('#hint'), sel = $('#sel');
    if (!s) hint.textContent = 'Elige un tamaño y tu sabor favorito.';
    else hint.textContent = s.max > 1 ? `${s.n}: elige hasta ${s.max} sabores.` : `${s.n}: elige 1 sabor.`;
    const names = state.flavors.map(id => fl(id).n).join(', ');
    sel.innerHTML = s
      ? `<b>${esc(s.n)}</b> · ${state.flavors.length} de ${s.max} ${s.max === 1 ? 'sabor' : 'sabores'}${names ? ': ' + esc(names) : ''} · <b>${money(s.p)}</b>`
      : (names ? `Sabor: <b>${esc(names)}</b> · ahora elige tu tamaño` : 'Aún no eliges nada');
  }

  flavorsEl.addEventListener('click', e => {
    const b = e.target.closest('.fcard'); if (!b) return;
    const id = b.dataset.id, s = sz(state.size), max = s ? s.max : 3;
    const i = state.flavors.indexOf(id);
    if (i > -1) state.flavors.splice(i, 1);
    else if (max === 1) state.flavors = [id];
    else if (state.flavors.length < max) state.flavors.push(id);
    else toast(`La <b>${esc(s ? s.n : 'Grande')}</b> permite hasta ${max} sabores`);
    syncMenu();
  });
  sizesEl.addEventListener('click', e => {
    const b = e.target.closest('.scard'); if (!b) return;
    state.size = b.dataset.id;
    const s = sz(state.size);
    if (state.flavors.length > s.max) {
      state.flavors = state.flavors.slice(0, s.max);
      toast(`La <b>${esc(s.n)}</b> lleva ${s.max} ${s.max === 1 ? 'sabor' : 'sabores'}; ajustamos tu selección`);
    }
    syncMenu();
  });
  sizesEl.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key) || !e.target.closest('.scard')) return;
    e.preventDefault();
    const list = $$('.scard', sizesEl), i = list.indexOf(e.target);
    const n = list[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length];
    n.click(); n.focus(); n.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  });

  function addCurrent() {
    const s = sz(state.size);
    if (!s) { toast('Primero elige un <b>tamaño</b>'); sizesEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; }
    if (!state.flavors.length) { toast('Elige al menos <b>un sabor</b>'); flavorsEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); return false; }
    cart.push({ uid: uid++, size: s.id, flavors: [...state.flavors] });
    save(); renderBadge(true);
    toast(`Añadido: <b>${esc(s.label)}</b> · ${esc(state.flavors.map(id => fl(id).n).join(', '))}`);
    state.flavors = []; syncMenu();
    return true;
  }
  $('#addBtn').addEventListener('click', addCurrent);
  $('#buyBtn').addEventListener('click', () => { if (addCurrent()) location.hash = 'pedido'; });

  /* ---------- 5. Mi pedido ---------- */
  const itemsEl = $('#items');
  function itemImg(it) {
    const s = sz(it.size), id = it.flavors[0];
    const src = foto(id, s.tipo) || foto(id, 'bola') || foto(id, 'vaso');
    return src ? `<img src="${src}" alt="${esc(s.label)} de ${esc(fl(id).n.toLowerCase())}" loading="lazy">` : placeholder(id, s.tipo);
  }
  function renderCart() {
    itemsEl.innerHTML = cart.map(it => {
      const s = sz(it.size), names = it.flavors.map(id => fl(id).n).join(', ');
      return `<li class="item" data-uid="${it.uid}">
        <div class="thumb">${itemImg(it)}</div>
        <div class="body">
          <p class="info"><b>${esc(s.label)}</b><span>${it.flavors.length > 1 ? 'Sabores' : 'Sabor'}: ${esc(names)}</span></p>
          <p class="price">${money(s.p)}</p>
          <button class="del" type="button" aria-label="Eliminar ${esc(s.label)} de ${esc(names)}"><svg aria-hidden="true"><use href="#i-trash"/></svg></button>
        </div></li>`;
    }).join('');
    const total = cart.reduce((t, it) => t + sz(it.size).p, 0);
    $('#total').textContent = money(total);
    $('#empty').hidden = cart.length > 0;
    itemsEl.hidden = cart.length === 0;
    $('#totalBox').classList.toggle('empty-cart', cart.length === 0);
  }
  itemsEl.addEventListener('click', e => {
    const b = e.target.closest('.del'); if (!b) return;
    const li = b.closest('.item'), u = +li.dataset.uid;
    const next = li.nextElementSibling?.querySelector('.del') || li.previousElementSibling?.querySelector('.del');
    li.classList.add('out');
    setTimeout(() => {
      cart = cart.filter(i => i.uid !== u); save(); renderBadge(true); renderCart();
      const n = next && $(`[data-uid="${next.closest('.item').dataset.uid}"] .del`);
      (n || $('#empty a')).focus?.();
      toast('Producto eliminado');
    }, 260);
  });

  let lastOrder = null;
  $('#payBtn').addEventListener('click', () => {
    if (!cart.length) return;
    const total = cart.reduce((t, it) => t + sz(it.size).p, 0);
    lastOrder = { num: 'LM-' + String(Math.floor(1000 + Math.random() * 9000)), total };
    $('#okNum').textContent = lastOrder.num;
    $('#okTot').textContent = money(total);
    cart = []; save(); renderBadge(false);
    location.hash = 'confirmacion';
  });

  /* ---------- 4. Contacto ---------- */
  const form = $('#form');
  const rules = {
    'f-nom': v => v.trim().length > 0,
    'f-ape': v => v.trim().length > 0,
    'f-mail': v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    'f-msg': v => v.trim().length > 0
  };
  const check = el => {
    const ok = rules[el.id](el.value);
    el.closest('.field').classList.toggle('bad', !ok);
    el.setAttribute('aria-invalid', !ok);
    el.setAttribute('aria-describedby', 'e-' + el.id.slice(2));
    return ok;
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const els = Object.keys(rules).map(id => $('#' + id));
    const bad = els.filter(el => !check(el));
    if (bad.length) { bad[0].focus(); return; }
    form.hidden = true;
    $('#formOk').hidden = false;
    $('#formOk').focus();
  });
  form.addEventListener('input', e => { if (e.target.closest('.field.bad')) check(e.target); });
  $('#again').addEventListener('click', () => {
    form.reset();
    $$('.field', form).forEach(f => f.classList.remove('bad'));
    $('#formOk').hidden = true; form.hidden = false; $('#f-nom').focus();
  });

  /* ---------- Inicio ---------- */
  window.addEventListener('hashchange', route);
  renderBadge(false);
  syncMenu();
  route();
})();
