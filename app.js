/* ============================================================
   МАРГИНАЛИИ — логика
   Ванильный JS, без сборки. Состояние — в localStorage.
   ============================================================ */
(function () {
  'use strict';

  const STORE = 'marginalia.books.v1';
  const STORE_PLAN = 'marginalia.plan.v1';
  const STORE_DISMISSED = 'marginalia.dismissed.v1';
  const STORE_VER = 'marginalia.data.v';
  // Женщины-авторы на полке — нужны для счётчика «на полях».
  // Список ведётся вручную: в данных пола автора нет.
  const WOMEN_AUTHORS = new Set(['rand', 'rowling']);
  const STATUS_LABEL = { read: 'Прочитал', reading: 'Читаю', backlog: 'Беклог', paused: 'Отложил' };
  const STATUS_SHORT = { read: 'прочитано', reading: 'читаю', backlog: 'беклог', paused: 'отложено' };
  const GENRE_COLOR = {
    'ru-classic': '#6d8fc7',
    'existential': '#e0785a',
    'scifi': '#6fcdb6',
    'dystopia': '#e8995e',
    'postmodern': '#d98fb0',
    'nonfiction': '#cbb06a',
    'novel': '#94b57a',
    'thriller': '#c25454'
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- утилиты ---------- */
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const hash = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  };

  const hexToHsl = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return [h * 360, s * 100, l * 100];
  };

  const tune = (hex, dh, dl) => {
    const [h, s, l] = hexToHsl(hex);
    return `hsl(${((h + dh) % 360 + 360) % 360} ${Math.max(8, Math.min(70, s))}% ${Math.max(6, Math.min(42, l + dl))}%)`;
  };

  const nf = (n) => (Math.round(n * 100) / 100).toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  const ratingText = (v) => (v ? (Number.isInteger(v) ? v.toFixed(1) : String(v)) : '—');
  const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const fmtDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return '—';
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  };
  const year = (iso) => (iso ? iso.slice(0, 4) : '');

  /* ---------- мотивы обложек ---------- */
  const motif = (n, title) => {
    switch (n % 7) {
      case 0: return `<g fill="none" stroke="currentColor" stroke-width="1.1">
        <ellipse cx="100" cy="158" rx="82" ry="30" transform="rotate(-16 100 158)"/>
        <ellipse cx="100" cy="158" rx="56" ry="20" transform="rotate(24 100 158)"/>
        <circle cx="100" cy="158" r="30"/><circle cx="160" cy="130" r="3.4" fill="currentColor"/></g>`;
      case 1: return `<g stroke="currentColor" stroke-width="1" opacity=".9">${Array.from({ length: 13 }, (_, i) => `<line x1="100" y1="300" x2="${-6 + i * 18}" y2="58"/>`).join('')}<circle cx="100" cy="150" r="62" fill="none"/><circle cx="100" cy="150" r="40" fill="none"/></g>`;
      case 2: return `<g stroke="currentColor" stroke-width=".9" fill="none">${Array.from({ length: 10 }, (_, i) => `<line x1="${i * 22}" y1="0" x2="${i * 22}" y2="300"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 30}" x2="200" y2="${i * 30}"/>`).join('')}<rect x="44" y="90" width="112" height="112" fill="currentColor" fill-opacity=".14" stroke="none"/></g>`;
      case 3: return `<g fill="none" stroke="currentColor" stroke-width="1.2">
        <path d="M28 300V168a72 72 0 0 1 144 0v132"/><path d="M50 300V170a50 50 0 0 1 100 0v130"/>
        <path d="M72 300V172a28 28 0 0 1 56 0v128"/><circle cx="100" cy="112" r="4" fill="currentColor" stroke="none"/></g>`;
      case 4: return `<g fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="100" cy="150" r="86"/><circle cx="100" cy="150" r="58"/><circle cx="100" cy="150" r="10" fill="currentColor" stroke="none"/><line x1="0" y1="150" x2="200" y2="150"/><line x1="100" y1="40" x2="100" y2="260"/></g>`;
      case 5: return `<g fill="currentColor"><rect x="18" y="34" width="56" height="86" opacity=".55"/><rect x="92" y="76" width="42" height="42" opacity=".8"/><rect x="132" y="130" width="54" height="120" opacity=".4"/><rect x="40" y="196" width="76" height="14" opacity=".7"/></g>`;
      default: return `<g fill="none" stroke="currentColor" stroke-width="1.1">${Array.from({ length: 8 }, (_, i) => { const y = 26 + i * 34; return `<path d="M-10 ${y} C 46 ${y - 22}, 96 ${y + 24}, 150 ${y - 6} S 208 ${y + 10}, 220 ${y - 4}"/>`; }).join('')}</g>`;
    }
  };

  const coverHTML = (b, extra = '') => {
    const pal = GENRES[b.g[0]] || GENRES.novel;
    const seed = hash(b.id + b.t + b.a);
    const c1 = pal.c1, c2 = tune(pal.c2, (seed % 26) - 13, ((seed >> 3) % 9) - 4);
    const cls = ['cover', extra].filter(Boolean).join(' ');
    return `<div class="${cls}" style="--c1:${c1};--c2:${c2};--ink-c:${pal.ink};--acc:${pal.acc}">
      <svg class="cover__art" viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true">${motif(seed, b.t)}</svg>
      <span class="cover__top">${esc((b.a || '').split(' ').slice(-1)[0])}${b.y ? ' · ' + esc(String(b.y)) : ''}</span>
      <span class="cover__type"><b>${esc(b.t)}</b><span class="cover__rule"></span><i>${esc(b.a)}</i></span>
      <span class="cover__bot"><span>EX LIBRIS</span><span>${b.my ? '★ ' + ratingText(b.my) : 'М'}</span></span>
    </div>`;
  };

  /* ---------- состояние ---------- */
  const clone = (x) => JSON.parse(JSON.stringify(x));

  function seedBooks() {
    return clone(BOOKS).map((b, i) => ({
      ...b,
      finish: b.finish || '',
      order: i
    }));
  }

  function loadBooks() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) {
        const seeded = seedBooks();
        saveVersion();
        return seeded;
      }
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr) || !arr.length) return seedBooks();
      const books = arr.map((b, i) => ({
        id: b.id || 'b' + i,
        t: b.t || 'Без названия',
        a: b.a || '—',
        k: b.k || 'other',
        g: Array.isArray(b.g) && b.g.length ? b.g : ['novel'],
        c: b.c || '',
        y: b.y || 0,
        gr: Number(b.gr) || 0,
        gid: b.gid ? String(b.gid) : '',
        pages: Number(b.pages) || 0,
        my: Number(b.my) || 0,
        s: ['read', 'reading', 'backlog', 'paused'].includes(b.s) ? b.s : 'backlog',
        d: b.d || new Date().toISOString().slice(0, 10),
        finish: b.finish || '',
        n: b.n || ''
      }));
      return applySeedUpdates(books);
    } catch (e) { return seedBooks(); }
  }

  function saveVersion() {
    try { localStorage.setItem(STORE_VER, String(DATA_VERSION)); } catch (e) { /* приватный режим */ }
  }

  /* Правки снимка (SEED_UPDATES в data.js) доезжают и до тех, у кого полка
     уже лежит в localStorage: иначе новые статусы книг не появятся. */
  function applySeedUpdates(books) {
    let current = 1;
    try { current = Number(localStorage.getItem(STORE_VER)) || 1; } catch (e) { /* приватный режим */ }
    if (current >= DATA_VERSION) return books;
    const ids = new Set();
    Object.keys(SEED_UPDATES || {}).forEach((v) => {
      if (Number(v) > current) SEED_UPDATES[v].forEach((id) => ids.add(id));
    });
    const out = books.map((b) => {
      if (!ids.has(b.id)) return b;
      const seed = BOOKS.find((x) => x.id === b.id);
      if (!seed) return b;
      return { ...b, t: seed.t, s: seed.s, my: seed.my, y: seed.y, gid: seed.gid || '', pages: seed.pages || 0, finish: seed.finish || '', n: seed.n || '' };
    });
    // новые книги снимка, которых ещё нет в локальной полке
    const add = new Set();
    const have = new Set(out.map((b) => b.id));
    Object.keys(SEED_ADD || {}).forEach((v) => {
      if (Number(v) > current) SEED_ADD[v].forEach((id) => { if (!have.has(id)) add.add(id); });
    });
    add.forEach((id) => {
      const seed = BOOKS.find((x) => x.id === id);
      if (seed) out.push({ ...seed, finish: seed.finish || '', order: out.length });
    });
    try { localStorage.setItem(STORE, JSON.stringify(out)); } catch (e) { /* приватный режим */ }
    saveVersion();
    return out;
  }

  function loadDismissed() {
    try { return new Set(JSON.parse(localStorage.getItem(STORE_DISMISSED)) || []); }
    catch (e) { return new Set(); }
  }

  function loadPlan() {
    try { return new Set(JSON.parse(localStorage.getItem(STORE_PLAN)) || []); }
    catch (e) { return new Set(); }
  }

  const state = {
    books: loadBooks(),
    view: 'shelf',
    status: 'all',
    q: '',
    sort: 'added',
    planDone: loadPlan(),
    dismissed: loadDismissed(),
    armedDelete: null
  };

  const saveBooks = () => { try { localStorage.setItem(STORE, JSON.stringify(state.books)); } catch (e) { /* приватный режим */ } };
  const savePlan = () => { try { localStorage.setItem(STORE_PLAN, JSON.stringify([...state.planDone])); } catch (e) { /* приватный режим */ } };
  const saveDismissed = () => { try { localStorage.setItem(STORE_DISMISSED, JSON.stringify([...state.dismissed])); } catch (e) { /* приватный режим */ } };

  /* ---------- производные ---------- */
  const read = () => state.books.filter((b) => b.s === 'read' && b.my > 0);
  const avgMine = () => {
    const r = read();
    return r.length ? r.reduce((s, b) => s + b.my, 0) / r.length : 0;
  };

  function byKey(books, keyFn) {
    const map = new Map();
    books.forEach((b) => {
      const k = keyFn(b);
      if (!map.has(k)) map.set(k, { key: k, n: 0, sum: 0, rated: 0, name: b.k === k ? b.a : '' });
      const o = map.get(k); o.n++; o.sum += b.my; if (b.my) o.rated++;
    });
    return [...map.values()];
  }

  /* ---------- статистика в тексте ---------- */
  function renderStats() {
    const total = state.books.length;
    const readBooks = state.books.filter((b) => b.s === 'read');
    const rd = readBooks.length;
    const rated = readBooks.filter((b) => b.my > 0);
    const ratedCount = rated.length;
    const fives = rated.filter((b) => b.my === 5).length;
    const below45 = rated.filter((b) => b.my < 4.5).length;
    const below4 = rated.filter((b) => b.my < 4).length;
    const paused = state.books.filter((b) => b.s === 'paused').length;
    const a = avgMine();

    const authors = new Set(state.books.map((b) => b.k)).size;
    const women = new Set(state.books.filter((b) => WOMEN_AUTHORS.has(b.k)).map((b) => b.k)).size;
    const dated = state.books.map((b) => (b.d || '').slice(0, 4)).filter(Boolean).map(Number).filter(Boolean);
    const years = dated.length ? `${Math.min(...dated)}—${Math.max(...dated)}` : '—';
    const grVals = rated.filter((b) => b.gr > 0).map((b) => b.gr);
    const grAvg = grVals.length ? grVals.reduce((s, v) => s + v, 0) / grVals.length : 0;
    const newestYear = Math.max(0, ...state.books.map((b) => Number(b.y) || 0));
    const nov2026 = state.books.filter((b) => (b.d || '').slice(0, 7) === '2026-11').length;

    const nfBooks = state.books.filter((b) => b.g[0] === 'nonfiction');
    const nfRead = nfBooks.filter((b) => b.s === 'read').length;
    const nfPaused = nfBooks.filter((b) => b.s === 'paused').length;

    const best = rated.filter((b) => b.gr > 0).map((b) => ({ t: b.t, d: b.my - b.gr })).sort((x, y) => y.d - x.d)[0];
    const topDiff = best
      ? `«${best.t}» (${best.d >= 0 ? '+' : ''}${best.d.toFixed(2).replace('.', ',')})`
      : '—';

    const byRating = {};
    rated.forEach((b) => { byRating[b.my] = (byRating[b.my] || 0) + 1; });
    const mode = Object.entries(byRating).sort((x, y) => y[1] - x[1])[0];
    const modeRating = mode ? Number(mode[0]).toFixed(1) : '—';
    const modeCount = mode ? mode[1] : 0;

    const geo = {};
    state.books.forEach((b) => { if (b.c) geo[b.c] = (geo[b.c] || 0) + 1; });
    const rest = Object.entries(geo).filter(([c]) => c !== 'США' && c !== 'Россия');

    const set = (k, v) => $$(`[data-stat="${k}"]`).forEach((el) => { el.textContent = v; });
    set('total', total);
    set('read', rd);
    set('avg', nf(a));
    set('fives', fives);
    set('readPct', total ? Math.round((rd / total) * 100) + '%' : '0%');
    set('limbo', paused);
    set('ratedCount', ratedCount);
    set('authors', authors);
    set('women', women);
    set('below45', below45);
    set('below4', below4);
    set('years', years);
    set('grAvg', grAvg ? grAvg.toFixed(2) : '—');
    set('grCount', grVals.length);
    set('fivesPct', ratedCount ? Math.round((fives / ratedCount) * 100) + '%' : '0%');
    set('newestYear', newestYear || '—');
    set('nov2026', nov2026);
    set('nfRead', nfRead);
    set('nfTotal', nfBooks.length);
    set('nfPaused', nfPaused);
    set('topDiff', topDiff);
    set('geoUS', geo['США'] || 0);
    set('geoRU', geo['Россия'] || 0);
    set('geoRestN', rest.length);
    set('geoRestBooks', rest.reduce((s, [, n]) => s + n, 0));
    set('planTotal', PLAN_2027.length);
    set('modeRating', modeRating);
    set('modeCount', modeCount);
    $$('[data-author]').forEach((el) => {
      el.textContent = state.books.filter((b) => b.k === el.dataset.author).length;
    });
  }

  /* ---------- hero ---------- */
  function renderHero() {
    const hero = ['brothers-k', 'solaris', 'master-margarita', 'idiot', 'steppenwolf', 'flowers-algernon']
      .map((id) => state.books.find((b) => b.id === id) || state.books.find((b) => b.my === 5))
      .filter(Boolean).slice(0, 6);
    const host = $('#heroCovers');
    if (host) host.innerHTML = hero.map((b) => coverHTML(b, 'cover--sm')).join('');
  }

  /* ---------- графики ---------- */
  function renderRatings() {
    const rows = read();
    const bins = new Map();
    rows.forEach((b) => {
      if (!bins.has(b.my)) bins.set(b.my, 0);
      bins.set(b.my, bins.get(b.my) + 1);
    });
    const list = [...bins.entries()].sort((a, b) => a[0] - b[0]);
    const max = Math.max(...list.map((d) => d[1]), 1);
    $('#ratingsChart').innerHTML = list.map(([val, n]) => `
      <div class="bar" style="--h:${(n / max) * 100}">
        <span class="bar__v">${n}</span>
        <span class="bar__col"></span>
        <span class="bar__k">${ratingText(val)}</span>
      </div>`).join('');
  }

  function renderAuthors() {
    const data = byKey(state.books, (b) => b.k).sort((a, b) => b.n - a.n || b.sum - a.sum).slice(0, 8);
    const max = data[0] ? data[0].n : 1;
    $('#authorsChart').innerHTML = data.map((d) => {
      const name = state.books.find((b) => b.k === d.key).a;
      const avg = d.rated ? (d.sum / d.rated).toFixed(2).replace('.', ',') : null;
      return `<div class="hrow">
        <span class="hrow__name">${esc(name)}</span>
        <span class="hrow__n">${d.n}${avg ? ` · ${avg}` : ''}</span>
        <span class="hrow__track" style="--v:${(d.n / max) * 100}"><b></b></span>
      </div>`;
    }).join('');
  }

  function renderGenres() {
    const data = byKey(state.books, (b) => b.g[0]).sort((a, b) => b.n - a.n);
    const total = state.books.length || 1;
    const R = 60, C = 2 * Math.PI * R;
    let offset = 0;
    const svg = `<svg viewBox="0 0 150 150" role="img" aria-label="Распределение по жанрам">
      <circle cx="75" cy="75" r="${R}" fill="none" stroke="rgba(239,230,216,.06)" stroke-width="13"/>
      ${data.map((d) => {
        const len = (d.n / total) * C;
        const el = `<circle class="donut__c" cx="75" cy="75" r="${R}" stroke="${GENRE_COLOR[d.key] || '#cbb06a'}" stroke-dasharray="${Math.max(len - 2.5, 1)} ${C - Math.max(len - 2.5, 1)}" stroke-dashoffset="${-offset}"><title>${esc(GENRES[d.key] ? GENRES[d.key].label : d.key)}: ${d.n}</title></circle>`;
        offset += len;
        return el;
      }).join('')}
    </svg><div class="donut__mid"><b>${total}</b><span>книг</span></div>`;
    $('#genresChart').innerHTML = svg;
    $('#genresLegend').innerHTML = data.map((d) => `
      <li><i style="background:${GENRE_COLOR[d.key] || '#cbb06a'}"></i>${esc(GENRES[d.key] ? GENRES[d.key].short : d.key)}<b>${d.n}</b></li>`).join('');
  }

  function renderTimeline() {
    const map = new Map();
    state.books.forEach((b) => { const y = year(b.d); if (y) map.set(y, (map.get(y) || 0) + 1); });
    const list = [...map.entries()].sort((a, b) => a[0] - b[0]);
    const max = Math.max(...list.map((d) => d[1]), 1);
    $('#timelineChart').innerHTML = list.map(([y, n]) => `
      <div class="tl ${y === '2026' ? 'tl--hot' : ''}" style="--h:${(n / max) * 100}">
        <span class="tl__v">${n}</span>
        <span class="tl__col"></span>
        <span class="tl__y">${y}</span>
      </div>`).join('');
  }

  function renderScatter() {
    const data = read().filter((b) => b.gr > 0);
    const W = 640, H = 330, L = 46, B = 36, T = 14, R = 14;
    const x0 = 3.60, x1 = 4.50, y0 = 3.80, y1 = 5.20;
    const sx = (v) => L + ((v - x0) / (x1 - x0)) * (W - L - R);
    const sy = (v) => H - B - ((v - y0) / (y1 - y0)) * (H - T - B);
    const avgY = avgMine();
    const avgX = data.reduce((s, b) => s + b.gr, 0) / (data.length || 1);

    const gridX = [3.6, 3.8, 4.0, 4.2, 4.4];
    const gridY = [4.0, 4.5, 5.0];
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Мои оценки против средних на Goodreads">`;
    gridX.forEach((v) => { svg += `<line class="sc-grid" x1="${sx(v)}" y1="${T}" x2="${sx(v)}" y2="${H - B}"/><text class="sc-lab" x="${sx(v)}" y="${H - B + 16}" text-anchor="middle">${v.toFixed(1)}</text>`; });
    gridY.forEach((v) => { svg += `<line class="sc-grid" x1="${L}" y1="${sy(v)}" x2="${W - R}" y2="${sy(v)}"/><text class="sc-lab" x="${L - 10}" y="${sy(v) + 3}" text-anchor="end">${v.toFixed(1)}</text>`; });
    svg += `<line class="sc-axis" x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}"/>`;
    svg += `<line class="sc-axis" x1="${L}" y1="${T}" x2="${L}" y2="${H - B}"/>`;

    svg += `<line x1="${sx(avgX)}" y1="${T}" x2="${sx(avgX)}" y2="${H - B}" stroke="rgba(239,230,216,.22)" stroke-dasharray="2 4"/>`;
    svg += `<line x1="${L}" y1="${sy(avgY)}" x2="${W - R}" y2="${sy(avgY)}" stroke="rgba(216,249,106,.35)" stroke-dasharray="2 4"/>`;
    svg += `<text class="sc-q" x="${L + 8}" y="${T + 14}">ЛИЧНЫЙ КАНОН</text>`;
    svg += `<text class="sc-q sc-q--hot" x="${W - R - 8}" y="${T + 14}" text-anchor="end">СОВПАДЕНИЕ С ТОЛПОЙ</text>`;

    data.slice().sort((a, b) => a.my - b.my).forEach((b) => {
      const cx = sx(b.gr), cy = sy(b.my);
      const color = GENRE_COLOR[b.g[0]] || '#cbb06a';
      svg += `<circle class="sc-pt" cx="${cx}" cy="${cy}" r="4.6" fill="${color}"><title>${esc(b.t)} — ${esc(b.a)}. Моя ${ratingText(b.my)}, Goodreads ${ratingText(b.gr)}</title></circle>`;
    });
    const marks = { 'solaris': [-10, 6], 'despair': [10, 4], 'brothers-k': [-10, 0] };
    Object.keys(marks).forEach((id) => {
      const b = data.find((x) => x.id === id); if (!b) return;
      const [dy, anchorShift] = marks[id];
      const cx = sx(b.gr), cy = sy(b.my);
      const right = cx > W - 190;
      svg += `<text class="sc-pt-name" x="${cx + (right ? -10 : 10)}" y="${cy + dy}" text-anchor="${right ? 'end' : 'start'}">${esc(b.t.length > 22 ? b.t.slice(0, 20) + '…' : b.t)}</text>`;
    });
    svg += `</svg>`;
    $('#tasteChart').innerHTML = svg;
  }

  function renderGeo() {
    const data = byKey(state.books, (b) => b.c).filter((d) => d.key).sort((a, b) => b.n - a.n).slice(0, 7);
    const max = data[0] ? data[0].n : 1;
    $('#geoChart').innerHTML = data.map((d) => `
      <div class="hrow">
        <span class="hrow__name">${esc(d.key)}</span>
        <span class="hrow__n">${d.n}</span>
        <span class="hrow__track" style="--v:${(d.n / max) * 100}"><b></b></span>
      </div>`).join('');
  }

  function renderDiff() {
    const rows = read().filter((b) => b.gr > 0).map((b) => ({ ...b, delta: b.my - b.gr })).sort((a, b) => b.delta - a.delta);
    const top = rows.slice(0, 3), low = rows.slice(-3).reverse();
    const item = (b) => `<li><span class="diff__t">${esc(b.t)}</span><span class="diff__d ${b.delta >= 0 ? 'is-up' : 'is-down'}">${b.delta > 0 ? '+' : ''}${b.delta.toFixed(2).replace('.', ',')}</span></li>`;
    const mean = rows.reduce((s, b) => s + b.delta, 0) / (rows.length || 1);
    const sign = mean > 0 ? '+' : '';
    $('#diffChart').innerHTML = `<p class="diff__h">сильнее толпы</p><ul>${top.map(item).join('')}</ul>
      <p class="diff__h diff__h--down">ближе всех к толпе</p><ul>${low.map(item).join('')}</ul>
      <p class="diff__avg"><b>${sign}${mean.toFixed(2).replace('.', ',')}</b><span>средняя разница<br>по ${rows.length} книгам</span></p>`;
  }

  function renderLimbo() {
    const data = state.books.filter((b) => b.s === 'paused');
    $('#limboList').innerHTML = data.length ? data.map((b) => `
      <li><b>${esc(b.t)}</b><span>${year(b.d)}</span><em>${esc(b.a)}</em></li>`).join('')
      : `<li><b>Пусто</b><span>—</span><em>Ни одной отложенной книги</em></li>`;
  }

  /* ---------- коллекция ---------- */
  function filtered() {
    let arr = state.books.slice();
    if (state.status !== 'all') arr = arr.filter((b) => b.s === state.status);
    if (state.q) {
      const q = state.q.toLowerCase();
      arr = arr.filter((b) => (b.t + ' ' + b.a).toLowerCase().includes(q));
    }
    switch (state.sort) {
      case 'rating': arr.sort((a, b) => (b.my - a.my) || (b.gr - a.gr)); break;
      case 'author': arr.sort((a, b) => a.a.localeCompare(b.a, 'ru')); break;
      case 'title': arr.sort((a, b) => a.t.localeCompare(b.t, 'ru')); break;
      default: arr.sort((a, b) => (b.d || '').localeCompare(a.d || '') || (a.order - b.order));
    }
    return arr;
  }

  function renderStatusChips() {
    const counts = state.books.reduce((m, b) => { m[b.s] = (m[b.s] || 0) + 1; return m; }, {});
    const opts = [
      ['all', 'Все', state.books.length],
      ['read', 'Прочитал', counts.read || 0],
      ['reading', 'Читаю', counts.reading || 0],
      ['backlog', 'Беклог', counts.backlog || 0],
      ['paused', 'Отложил', counts.paused || 0]
    ];
    $('#statusFilters').innerHTML = opts.map(([k, label, n]) => `
      <button type="button" class="chip ${state.status === k ? 'is-on' : ''}" data-status="${k}">${label} <b>${n}</b></button>`).join('');
  }

  function rowHTML(b) {
    return `<div class="listrow" data-id="${esc(b.id)}" tabindex="0" role="button" aria-label="${esc(b.t)}">
      ${coverHTML(b, 'cover--sm')}
      <div><p class="listrow__t">${esc(b.t)}</p><p class="listrow__a">${esc(b.a)}${b.y ? ' · ' + b.y : ''}</p></div>
      <span class="listrow__cell listrow__cell--genre">${esc((GENRES[b.g[0]] || {}).short || '')}</span>
      <span class="listrow__cell listrow__cell--status"><span class="st st--${b.s}">${STATUS_LABEL[b.s]}</span></span>
      <span class="listrow__rate">${b.my ? '★ ' + ratingText(b.my) : '—'}</span>
      <span class="listrow__cell listrow__cell--date">${fmtDate(b.finish || b.d)}</span>
      <span class="listrow__x" data-del="${esc(b.id)}" title="Удалить"><svg class="ico" aria-hidden="true"><use href="#i-close"/></svg></span>
    </div>`;
  }

  const measureCtx = document.createElement('canvas').getContext('2d');
  function spineMetrics(title) {
    let fs = 14.5, w = 0;
    for (; fs >= 10; fs -= 0.5) {
      measureCtx.font = `600 ${fs}px "Cormorant Garamond", Georgia, serif`;
      w = measureCtx.measureText(title).width;
      if (w + 96 <= 262) break;
    }
    return { h: Math.max(162, Math.min(262, w + 96)), fs };
  }

  function renderCollection() {
    const arr = filtered();
    const host = $('#collectionView');
    const hint = $('#collectionHint');
    if (hint) hint.textContent = state.view === 'shelf'
      ? 'Корешки кликабельны. Наведите, чтобы вытащить книгу.'
      : state.view === 'grid' ? 'Обложки кликабельны. Клик — карточка книги.' : 'Строки кликабельны. × удаляет книгу.';
    $('#collectionCount').textContent = `${arr.length} ${arr.length % 10 === 1 && arr.length % 100 !== 11 ? 'книга' : (arr.length % 10 >= 2 && arr.length % 10 <= 4 && (arr.length % 100 < 10 || arr.length % 100 >= 20) ? 'книги' : 'книг')}`;

    if (!arr.length) {
      host.innerHTML = `<div class="empty"><div><h3>Ничего не нашлось</h3><p>Попробуйте другой запрос или сбросьте фильтр — на полке всё ещё ${state.books.length} книг.</p></div></div>`;
      return;
    }

    if (state.view === 'shelf') {
      const per = window.innerWidth > 1200 ? 26 : window.innerWidth > 760 ? 20 : 14;
      const rows = [];
      for (let i = 0; i < arr.length; i += per) rows.push(arr.slice(i, i + per));
      host.innerHTML = `<div class="shelf">${rows.map((row) => `
        <div class="shelfrow">${row.map((b) => {
          const seed = hash(b.id + b.t);
          const pal = GENRES[b.g[0]] || GENRES.novel;
          const title = b.t.length > 44 ? b.t.slice(0, 42) + '…' : b.t;
          const met = spineMetrics(title);
          const h = met.h;
          const w = 31 + (seed % 12);
          const c2 = tune(pal.c2, (seed % 26) - 13, ((seed >> 3) % 9) - 4);
          const last = b.a.split(' ').slice(-1)[0];
          return `<button class="spine" type="button" data-id="${esc(b.id)}" style="--h:${h}px;--w:${w}px;--c1:${pal.c1};--c2:${c2};--ink-c:${pal.ink}" title="${esc(b.t)} — ${esc(b.a)} · ${STATUS_LABEL[b.s]}${b.my ? ' · ' + ratingText(b.my) : ''}">
            <span class="spine__in">
              <span class="spine__m"></span>
              <span class="spine__t" style="font-size:${met.fs}px">${esc(title)}</span>
              <span class="spine__a">${esc(last)}</span>
              <span class="spine__r">${b.my ? ratingText(b.my) : '—'}</span>
            </span>
          </button>`;
        }).join('')}</div>`).join('')}</div>`;
    } else if (state.view === 'grid') {
      host.innerHTML = `<div class="gridview">${arr.map((b) => `
        <article class="bookcard" data-id="${esc(b.id)}" tabindex="0" role="button" aria-label="${esc(b.t)}">
          ${coverHTML(b)}
          <div class="bookcard__meta">
            <p class="bookcard__t">${esc(b.t)}</p>
            <p class="bookcard__a">${esc(b.a)}</p>
            <div class="bookcard__row">
              <span class="st st--${b.s}">${STATUS_LABEL[b.s]}</span>
              <span class="bookcard__r">${b.my ? '★ ' + ratingText(b.my) : ''}</span>
              <span class="bookcard__g">${esc((GENRES[b.g[0]] || {}).short || '')}</span>
            </div>
          </div>
        </article>`).join('')}</div>`;
    } else {
      host.innerHTML = `<div class="listview">
        <div class="listhead"><span></span><span>Название</span><span>Жанр</span><span>Статус</span><span>Оценка</span><span>Закончена</span><span></span></div>
        ${arr.map(rowHTML).join('')}</div>`;
    }
    observeReveal();
  }

  /* ---------- рекомендации ---------- */
  function renderRecs() {
    const groups = [
      { key: 'author', title: 'Добить своих', note: 'авторы, которые уже работают' },
      { key: 'canon', title: 'Канон и вызов', note: 'модернизм и постмодерн, большие формы' },
      { key: 'gap', title: 'Зияющие дыры', note: 'того, чего нет на полке' },
      { key: 'formula', title: 'Формула вкуса', note: 'по вектору, а не по жанру' }
    ];
    const model = window.MarginaliaRecs;
    const profile = model.buildProfile(state.books);
    // рекомендации не повторяют план 2027; отбор — MMR с квотами
    const ranked = model.select(profile, REC_CANDIDATES, {
      dismissed: state.dismissed,
      exclude: PLAN_2027.map((p) => p.t),
      limit: 24
    });

    if (!ranked.length) {
      $('#recsGrid').innerHTML = `<div class="empty"><div><h3>Кандидаты кончились</h3><p>Всё скрыто кнопкой «не интересно» или уже стоит на полке и в плане. <button class="linkbtn" type="button" data-reset-dismiss>вернуть скрытые</button></p></div></div>`;
      return;
    }
    $('#recsGrid').innerHTML = groups.map((g) => {
      const items = ranked.filter((r) => r.grp === g.key);
      if (!items.length) return '';
      return `<div class="recgroup">
        <div class="recgroup__head"><h3>${g.title}</h3><span>${g.note}</span></div>
        ${items.map((r) => {
          const facts = [];
          if (r.authorMean) facts.push(`оценено ${r.authorBooks} кн. автора, средняя ${r.authorMean.toFixed(2).replace('.', ',')}`);
          else if (r.gaps.includes('автор на полке, не прочитан')) facts.push('автор на полке, не прочитан');
          else facts.push('новый автор');
          if (r.pages) facts.push(r.pages + ' стр.');
          r.gaps.filter((g) => g !== 'нет автора' && g !== 'автор на полке, не прочитан').forEach((g) => facts.push(g));
          return `<article class="reccard">
            ${coverHTML({ id: 'rec-' + hash(r.t), t: r.t, a: r.a, g: r.g, y: '', my: 0 }, 'cover--sm')}
            <div class="reccard__body">
              <p class="reccard__match" title="попадание = жанровый профиль + байесовская средняя автора; польза = новая клетка в библиотеке">
                <b>${r.taste}%</b> попадание <i>·</i> <b>${r.strategic}%</b> польза
              </p>
              <p class="reccard__t">${esc(r.t)}</p>
              <p class="reccard__a">${esc(r.a)}</p>
              <p class="reccard__why">${esc(r.why)}</p>
              <p class="reccard__facts">${esc(facts.join(' · '))}</p>
              <div class="reccard__actions">
                <button class="linkbtn reccard__add" type="button" data-rec="${esc(r.t)}">в беклог <svg class="ico" aria-hidden="true"><use href="#i-plus"/></svg></button>
                <button class="linkbtn linkbtn--danger" type="button" data-dismiss="${esc(r.t)}">не интересно</button>
              </div>
            </div>
          </article>`;
        }).join('')}
      </div>`;
    }).join('');
  }

  /* ---------- план ---------- */
  function renderPlan() {
    const qs = [1, 2, 3, 4];
    const names = { 1: 'I квартал', 2: 'II квартал', 3: 'III квартал', 4: 'IV квартал' };
    const months = { 1: 'янв — мар', 2: 'апр — июн', 3: 'июл — сен', 4: 'окт — дек' };
    $('#planGrid').innerHTML = qs.map((q) => {
      const items = PLAN_2027.filter((p) => p.q === q);
      return `<div class="quarter">
        <div class="quarter__h"><b>Q${q}</b><span>${names[q]} · ${months[q]}</span></div>
        ${items.map((p) => {
          const key = p.q + '|' + p.t;
          const done = state.planDone.has(key);
          const fromLabel = p.from === 'reading' ? 'читаю' : p.from === 'backlog' ? 'из беклога' : (p.g === 'nonfiction' ? 'нон-фикшн' : 'худож.');
          return `<div class="plancard ${done ? 'is-done' : ''}" style="--pc:${p.p === 1 ? 'var(--lime)' : p.p === 2 ? 'var(--sea)' : 'var(--brass)'}">
            <div class="plancard__top"><b class="p p${p.p}">P${p.p}</b><span class="plancard__q">${fromLabel}</span></div>
            <p class="plancard__t">${esc(p.t)}</p>
            <p class="plancard__a">${esc(p.a)}</p>
            <p class="plancard__why">${esc(p.why)}</p>
            <button class="plancard__check" type="button" data-plan="${esc(key)}">
              <svg class="ico" aria-hidden="true"><use href="#${done ? 'i-check' : 'i-plus'}"/></svg>${done ? 'прочитано' : 'отметить'}
            </button>
          </div>`;
        }).join('')}
      </div>`;
    }).join('');

    const done = PLAN_2027.filter((p) => state.planDone.has(p.q + '|' + p.t)).length;
    const pct = Math.round((done / PLAN_2027.length) * 100);
    $('#planBar').style.setProperty('--p', pct + '%');
    $('#planCount').textContent = `${done} из ${PLAN_2027.length} прочитано`;
    $('#planPct').textContent = pct + '%';

    $('#skipList').innerHTML = SKIP_2027.map((s) => `<li>${esc(s.t)}<span>${esc(s.why)}</span></li>`).join('');
  }

  /* Отметка в плане пишется в коллекцию: книга находится по названию,
     получает статус «прочитана» или добавляется, если её там не было. */
  function markPlanRead(p) {
    const today = new Date().toISOString().slice(0, 10);
    const i = state.books.findIndex((b) => (p.bid && b.id === p.bid) || b.t.trim().toLowerCase() === p.t.trim().toLowerCase());
    if (i > -1) {
      const b = state.books[i];
      if (b.s !== 'read') state.books[i] = { ...b, s: 'read', finish: b.finish || today };
    } else {
      state.books.push({
        id: 'plan-' + hash(p.t), t: p.t, a: p.a, k: p.k, g: [p.g], c: p.c || '', y: p.y || 0, gr: p.gr || 0,
        gid: p.gid || '', pages: p.pages || 0, my: 0,
        s: 'read', d: today, finish: today, n: 'Из плана 2027 · Q' + p.q
      });
    }
    saveBooks();
  }

  /* ---------- модалка ---------- */
  const modal = $('#modal');
  // фон уводится из фокуса и таб-порядка, пока диалог открыт
  const pageRegions = [$('.nav'), $('main')].filter(Boolean);
  let editingId = null;
  let draftRating = 0;
  let lastFocus = null;

  function modalFocusables() {
    return $$('.modal__panel button, .modal__panel input, .modal__panel select, .modal__panel textarea, .modal__panel a[href]')
      .filter((el) => !el.disabled && el.getClientRects().length > 0);
  }

  function setRatingUI(v) {
    draftRating = v;
    const wrap = $('#fRatingWrap');
    $$('.ratinginput__star', wrap).forEach((btn, i) => {
      btn.classList.toggle('is-on', v >= i + 1);
      btn.classList.toggle('is-half', v === i + 0.5);
      btn.setAttribute('aria-pressed', String(v >= i + 0.5));
    });
    $('#ratingVal').textContent = v ? ratingText(v) : '—';
  }

  function buildRatingUI() {
    const wrap = $('#fRatingWrap');
    wrap.innerHTML = Array.from({ length: 5 }, (_, i) => `
      <button class="ratinginput__star" type="button" data-star="${i}" aria-label="${i + 1} звёзд">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4l2.6 5.5 6 .8-4.4 4.2 1.1 5.9L12 16.9 6.7 19.8l1.1-5.9L3.4 9.7l6-.8z"/></svg>
      </button>`).join('') + `<span class="ratinginput__val" id="ratingVal">—</span><button type="button" class="ratinginput__clear" id="clearRating">сброс</button>`;

    $$('.ratinginput__star', wrap).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const i = Number(btn.dataset.star);
        const rect = btn.getBoundingClientRect();
        const half = (e.clientX - rect.left) < rect.width / 2;
        setRatingUI(half ? i + 0.5 : i + 1);
      });
    });
    $('#clearRating').addEventListener('click', () => setRatingUI(0));
  }

  function fillGenreSelect() {
    $('#fGenre').innerHTML = Object.entries(GENRES).map(([k, g]) => `<option value="${k}">${g.label}</option>`).join('');
  }

  function openModal(book) {
    editingId = book ? book.id : null;
    lastFocus = document.activeElement === document.body ? null : document.activeElement;
    const b = book || { t: '', a: '', g: ['novel'], s: 'backlog', my: 0, d: new Date().toISOString().slice(0, 10), finish: '', gr: 0, n: '', c: '', y: '' };
    $('#modalKicker').textContent = book ? 'Карточка книги' : 'Новая книга';
    $('#modalTitle').textContent = book ? b.t : 'Добавить книгу';
    $('#fTitle').value = b.t;
    $('#fAuthor').value = b.a;
    $('#fGenre').value = b.g[0];
    $('#fStatus').value = b.s;
    $('#fDate').value = b.finish || '';
    $('#fPages').value = b.pages || '';
    $('#fNote').value = b.n || '';
    $('#modalMeta').textContent = [b.c, b.y, b.pages ? b.pages + ' стр.' : '', GENRES[b.g[0]] ? GENRES[b.g[0]].label : ''].filter(Boolean).join(' · ') || 'новая запись';
    $('#modalGr').textContent = b.gr ? `Goodreads: ${ratingText(b.gr)}` : 'Goodreads: —';
    $('#deleteBtn').style.display = book ? '' : 'none';
    $('#deleteBtn').textContent = 'Удалить';
    $('#deleteBtn').dataset.armed = '';
    $('#formErr').textContent = '';
    $('#saveBtn').textContent = book ? 'Сохранить' : 'Добавить';
    setRatingUI(b.my || 0);
    refreshModalCover();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    pageRegions.forEach((el) => { el.inert = true; });
    ['#fTitle', '#fAuthor'].forEach((sel) => $(sel).removeAttribute('aria-invalid'));
    setTimeout(() => $('#fTitle').focus(), 80);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    pageRegions.forEach((el) => { el.inert = false; });
    editingId = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    else if (modal.contains(document.activeElement)) document.activeElement.blur();
  }

  function currentDraft() {
    return {
      id: editingId || 'b-' + Date.now(),
      t: $('#fTitle').value.trim(),
      a: $('#fAuthor').value.trim(),
      k: (editingId ? (state.books.find((x) => x.id === editingId) || {}).k : null) || 'a-' + hash($('#fAuthor').value.trim()),
      g: [$('#fGenre').value],
      c: (editingId ? (state.books.find((x) => x.id === editingId) || {}).c : '') || '',
      y: (editingId ? (state.books.find((x) => x.id === editingId) || {}).y : '') || '',
      gr: (editingId ? (state.books.find((x) => x.id === editingId) || {}).gr : 0) || 0,
      gid: (editingId ? (state.books.find((x) => x.id === editingId) || {}).gid : '') || '',
      pages: Math.max(0, Number($('#fPages').value) || 0),
      my: draftRating,
      s: $('#fStatus').value,
      d: (editingId ? (state.books.find((x) => x.id === editingId) || {}).d : '') || new Date().toISOString().slice(0, 10),
      finish: $('#fDate').value,
      n: $('#fNote').value.trim()
    };
  }

  function refreshModalCover() {
    const d = currentDraft();
    $('#modalCover').innerHTML = coverHTML({ ...d, t: d.t || 'Новая книга', a: d.a || 'Автор', my: d.my });
    $('#modalTitle').textContent = editingId ? (d.t || 'Без названия') : 'Добавить книгу';
    if (d.gr) $('#modalGr').textContent = `Goodreads: ${ratingText(d.gr)}`;
  }

  /* ---------- импорт Goodreads CSV ---------- */
  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', inQ = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQ) {
        if (ch === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false;
        } else field += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (ch !== '\r') field += ch;
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    if (!rows.length) return [];
    const head = rows.shift().map((h) => h.replace(/^\uFEFF/, '').trim());
    return rows.filter((r) => r.some((c) => c.trim())).map((r) => {
      const o = {};
      head.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
      return o;
    });
  }

  const csvDate = (v) => {
    const m = String(v || '').match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
    return m ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '';
  };
  const csvShelf = (v) => ({ read: 'read', 'currently-reading': 'reading', 'to-read': 'backlog' }[String(v || '').toLowerCase()] || '');
  const normTitle = (v) => String(v || '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

  function planGoodreadsSync(rows) {
    const gidIndex = new Map();
    const titleIndex = new Map();
    state.books.forEach((b) => {
      if (b.gid) gidIndex.set(String(b.gid), b);
      titleIndex.set(normTitle(b.t), b);
    });
    const updates = [];
    const adds = [];
    const today = new Date().toISOString().slice(0, 10);
    rows.forEach((r) => {
      const gid = r['Book Id'];
      const shelf = csvShelf(r['Exclusive Shelf']);
      const rating = Math.round((Number(r['My Rating']) || 0) * 100) / 100;
      if (!gid && !r.Title) return;
      const hit = (gid && gidIndex.get(gid)) || titleIndex.get(normTitle(r.Title));
      if (hit) {
        const patch = {};
        if ((Number(hit.my) || 0) !== rating) patch.my = rating;
        if (shelf && hit.s !== 'paused' && hit.s !== shelf) patch.s = shelf;
        const da = csvDate(r['Date Added']);
        if (da && hit.d !== da) patch.d = da;
        const dr = csvDate(r['Date Read']);
        if (dr && (hit.finish || '') !== dr) patch.finish = dr;
        const y = Number(r['Original Publication Year']) || 0;
        if (y && Number(hit.y) !== y) patch.y = y;
        const pg = Number(r['Number of Pages']) || 0;
        if (pg && Number(hit.pages) !== pg) patch.pages = pg;
        if (gid && hit.gid !== gid) patch.gid = gid;
        if (Object.keys(patch).length) updates.push({ id: hit.id, patch });
      } else {
        const author = r.Author || '—';
        const sameAuthor = state.books.find((b) => b.a.toLowerCase() === author.toLowerCase());
        adds.push({
          id: 'gr-' + (gid || hash(r.Title)), t: r.Title || 'Без названия', a: author,
          k: sameAuthor ? sameAuthor.k : 'gr-' + hash(author), g: [sameAuthor ? sameAuthor.g[0] : 'novel'],
          c: sameAuthor ? sameAuthor.c : '', y: Number(r['Original Publication Year']) || 0,
          gr: 0, gid: gid || '', pages: Number(r['Number of Pages']) || 0, my: rating,
          s: shelf || 'backlog', d: csvDate(r['Date Added']) || today, finish: csvDate(r['Date Read']),
          n: 'Из импорта Goodreads'
        });
      }
    });
    return { updates, adds, total: rows.length };
  }

  function importGoodreadsText(text) {
    const rows = parseCSV(text);
    if (!rows.length) { toast('В CSV нет строк'); return; }
    const sync = planGoodreadsSync(rows);
    const msg = `Goodreads CSV: ${sync.total} строк. Обновить: ${sync.updates.length}, добавить новых: ${sync.adds.length}. Применить?`;
    if (!confirm(msg)) return;
    sync.updates.forEach((u) => {
      const i = state.books.findIndex((b) => b.id === u.id);
      if (i > -1) state.books[i] = { ...state.books[i], ...u.patch };
    });
    sync.adds.forEach((b) => state.books.push(b));
    saveBooks(); renderAll();
    toast(`Обновлено: ${sync.updates.length}, добавлено: ${sync.adds.length}`);
  }

  /* ---------- события ---------- */
  function bind() {
    // навигация / добавление
    $$('[data-open-add], #navAdd').forEach((b) => b.addEventListener('click', () => openModal(null)));

    // вкладки вида
    $$('.viewswitch button').forEach((btn) => btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      $$('.viewswitch button').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderCollection();
    }));

    // фильтры статуса
    $('#statusFilters').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-status]');
      if (!chip) return;
      state.status = chip.dataset.status;
      renderStatusChips();
      renderCollection();
    });

    // поиск
    let t;
    $('#searchInput').addEventListener('input', (e) => {
      clearTimeout(t);
      t = setTimeout(() => { state.q = e.target.value.trim(); renderCollection(); }, 120);
    });

    // сортировка
    $('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; renderCollection(); });

    // случайная книга
    $('#randomBtn').addEventListener('click', () => {
      const pool = state.books.filter((b) => b.s === 'backlog' || b.s === 'paused');
      if (!pool.length) return toast('Беклог пуст');
      const pick = pool[Math.floor(Math.random() * pool.length)];
      toast('Случайная: ' + pick.t);
      openModal(pick);
    });

    // коллекция: клики
    $('#collectionView').addEventListener('click', (e) => {
      const del = e.target.closest('[data-del]');
      if (del) {
        e.stopPropagation();
        const id = del.dataset.del;
        if (state.armedDelete === id) {
          state.books = state.books.filter((b) => b.id !== id);
          state.armedDelete = null;
          saveBooks(); renderAll(); toast('Книга удалена');
        } else {
          state.armedDelete = id;
          toast('Нажмите × ещё раз, чтобы удалить');
        }
        return;
      }
      const card = e.target.closest('[data-id]');
      if (card) {
        document.querySelector('.peek')?.classList.remove('is-on');
        const b = state.books.find((x) => x.id === card.dataset.id);
        if (b) openModal(b);
      }
    });
    $('#collectionView').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('[data-id]');
      if (!card) return;
      e.preventDefault();
      const b = state.books.find((x) => x.id === card.dataset.id);
      if (b) openModal(b);
    });

    // рекомендации → беклог / не интересно
    $('#recsGrid').addEventListener('click', (e) => {
      if (e.target.closest('[data-reset-dismiss]')) {
        state.dismissed.clear();
        saveDismissed(); renderRecs(); observeReveal(); toast('Скрытые рекомендации вернулись');
        return;
      }
      const dis = e.target.closest('[data-dismiss]');
      if (dis) {
        state.dismissed.add(dis.dataset.dismiss);
        saveDismissed(); renderRecs(); observeReveal(); toast('Больше не показываем');
        return;
      }
      const btn = e.target.closest('[data-rec]');
      if (!btn || btn.disabled) return;
      const rec = REC_CANDIDATES.find((r) => r.t === btn.dataset.rec);
      if (!rec) return;
      const b = {
        id: 'b-' + Date.now(), t: rec.t, a: rec.a, k: 'r-' + hash(rec.a), g: rec.g.slice(),
        c: rec.c || '', y: rec.y || 0, gr: rec.gr || 0, gid: rec.gid || '', pages: rec.pages || 0, my: 0,
        s: 'backlog', d: new Date().toISOString().slice(0, 10), finish: '', n: 'Из рекомендаций · ' + rec.why
      };
      state.books.push(b);
      saveBooks(); renderAll(); toast('«' + rec.t + '» в беклоге');
    });

    // план: отметка пишется в коллекцию
    $('#planGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-plan]');
      if (!btn) return;
      const key = btn.dataset.plan;
      const plan = PLAN_2027.find((p) => p.q + '|' + p.t === key);
      if (state.planDone.has(key)) {
        state.planDone.delete(key);
        if (plan) {
          // возвращаем книге статус, который был до отметки: из плана — удаляем
          const idx = state.books.findIndex((b) => (plan.bid && b.id === plan.bid) || b.t.trim().toLowerCase() === plan.t.toLowerCase());
          if (idx > -1) {
            const b = state.books[idx];
            if (plan.from === 'reading') state.books[idx] = { ...b, s: 'reading', finish: '' };
            else if (plan.from === 'backlog') state.books[idx] = { ...b, s: 'backlog', finish: '' };
            else if ((b.n || '').startsWith('Из плана 2027')) state.books = state.books.filter((_, j) => j !== idx);
            saveBooks();
          }
        }
      } else {
        state.planDone.add(key);
        if (plan) markPlanRead(plan);
      }
      savePlan(); renderAll(); toast(state.planDone.has(key) ? 'Отмечено прочитанным' : 'Отметка снята');
    });

    // превью обложки над корешком
    const peek = document.createElement('div');
    peek.className = 'peek';
    peek.setAttribute('aria-hidden', 'true');
    document.body.appendChild(peek);
    const placePeek = (e) => {
      const half = 95;
      const x = Math.min(Math.max(e.clientX, half + 14), window.innerWidth - half - 14);
      const y = Math.max(e.clientY - 14, 300);
      peek.style.left = x + 'px';
      peek.style.top = y + 'px';
    };
    $('#collectionView').addEventListener('pointerover', (e) => {
      if (e.pointerType === 'touch') return;
      const sp = e.target.closest('.spine');
      if (!sp) return;
      const b = state.books.find((x) => x.id === sp.dataset.id);
      if (!b) return;
      peek.innerHTML = coverHTML(b);
      peek.classList.add('is-on');
      placePeek(e);
    });
    $('#collectionView').addEventListener('pointermove', (e) => {
      if (peek.classList.contains('is-on')) placePeek(e);
    });
    $('#collectionView').addEventListener('pointerout', (e) => {
      const sp = e.target.closest('.spine');
      if (sp && !sp.contains(e.relatedTarget)) peek.classList.remove('is-on');
    });
    window.addEventListener('scroll', () => peek.classList.remove('is-on'), { passive: true });

    // быстрый фильтр из лимба
    $$('[data-filter]').forEach((el) => el.addEventListener('click', (e) => {
      e.preventDefault();
      state.status = el.dataset.filter;
      renderStatusChips(); renderCollection();
      document.getElementById('collection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    // модалка: Escape закрывает, Tab ходит по кругу внутри панели
    modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key !== 'Tab') return;
      const f = modalFocusables();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      const active = document.activeElement;
      const inside = modal.contains(active);
      if (e.shiftKey) {
        if (!inside || active === first) { e.preventDefault(); last.focus(); }
      } else if (!inside || active === last) { e.preventDefault(); first.focus(); }
    });

    ['#fTitle', '#fAuthor', '#fGenre'].forEach((sel) => {
      $(sel).addEventListener('input', refreshModalCover);
      $(sel).addEventListener('change', refreshModalCover);
    });
    ['#fTitle', '#fAuthor'].forEach((sel) => {
      $(sel).addEventListener('input', () => $(sel).removeAttribute('aria-invalid'));
    });

    $('#bookForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = $('#fTitle').value.trim();
      const author = $('#fAuthor').value.trim();
      if (!title) { $('#formErr').textContent = 'Нужно название.'; $('#fTitle').setAttribute('aria-invalid', 'true'); $('#fTitle').focus(); return; }
      if (!author) { $('#formErr').textContent = 'Нужен автор.'; $('#fAuthor').setAttribute('aria-invalid', 'true'); $('#fAuthor').focus(); return; }
      const draft = currentDraft();
      if (editingId) {
        const i = state.books.findIndex((b) => b.id === editingId);
        if (i > -1) state.books[i] = { ...state.books[i], ...draft, id: editingId, k: state.books[i].k };
      } else {
        state.books.push(draft);
      }
      const wasEditing = !!editingId;
      saveBooks(); closeModal(); renderAll(); toast(wasEditing ? 'Сохранено' : 'Книга добавлена');
    });

    $('#deleteBtn').addEventListener('click', () => {
      if (!editingId) return;
      const btn = $('#deleteBtn');
      if (btn.dataset.armed === '1') {
        state.books = state.books.filter((b) => b.id !== editingId);
        saveBooks(); closeModal(); renderAll(); toast('Книга удалена');
      } else {
        btn.dataset.armed = '1';
        btn.textContent = 'Точно удалить?';
        setTimeout(() => { btn.dataset.armed = ''; btn.textContent = 'Удалить'; }, 3000);
      }
    });

    // экспорт / импорт / сброс
    $('#exportBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.books, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'marginalia-books.json';
      a.click();
      URL.revokeObjectURL(a.href);
      toast('JSON выгружен');
    });

    $('#importInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const data = JSON.parse(fr.result);
          const arr = Array.isArray(data) ? data : data.books;
          if (!Array.isArray(arr) || !arr.length) throw new Error('bad');
          state.books = arr.map((b, i) => ({
            id: b.id || 'i-' + i, t: b.t || b.title || 'Без названия', a: b.a || b.author || '—',
            k: b.k || 'i-' + i, g: Array.isArray(b.g) && b.g.length ? b.g : ['novel'], c: b.c || '', y: b.y || 0,
            gr: b.gr || 0, gid: b.gid ? String(b.gid) : '', pages: Number(b.pages) || 0,
            my: b.my || 0, s: b.s || 'backlog', d: b.d || new Date().toISOString().slice(0, 10),
            finish: b.finish || '', n: b.n || ''
          }));
          saveBooks(); renderAll(); toast('Импортировано: ' + state.books.length);
        } catch (err) { toast('Не получилось прочитать файл'); }
      };
      fr.readAsText(file);
      e.target.value = '';
    });

    $('#csvInput').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const fr = new FileReader();
      fr.onload = () => { importGoodreadsText(String(fr.result)); };
      fr.readAsText(file);
      e.target.value = '';
    });

    $('#resetBtn').addEventListener('click', () => {
      if (!confirm(`Вернуть исходные ${BOOKS.length} книг? Ваши добавления и правки пропадут.`)) return;
      state.books = seedBooks();
      state.planDone = new Set();
      saveBooks(); savePlan(); renderAll(); toast('Полка сброшена');
    });

    // пересчёт полки при ресайзе
    let rz;
    window.addEventListener('resize', () => {
      clearTimeout(rz);
      rz = setTimeout(() => { if (state.view === 'shelf') renderCollection(); }, 220);
    });
  }

  /* ---------- появление ---------- */
  let io;
  function observeReveal() {
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    $$('.card, .trait, .kpi, .reccard, .plancard, .quarter, .sec-head').forEach((el) => {
      if (!el.classList.contains('reveal')) {
        el.classList.add('reveal');
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.95) el.classList.add('is-in');
        else io.observe(el);
      }
    });
  }

  /* ---------- тост ---------- */
  let toastT;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.classList.remove('is-on'), 2600);
  }

  /* ---------- запуск ---------- */
  function renderAll() {
    renderStats();
    renderHero();
    renderRatings();
    renderAuthors();
    renderGenres();
    renderTimeline();
    renderScatter();
    renderGeo();
    renderDiff();
    renderLimbo();
    renderStatusChips();
    renderCollection();
    renderRecs();
    renderPlan();
    observeReveal();
  }

  buildRatingUI();
  fillGenreSelect();
  bind();
  renderAll();

  // экран приветствия для первого визита — не нужен, полка сразу живая
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (state.view === 'shelf') renderCollection(); });
  }

  window.__MARGINALIA__ = { state, renderAll };
})();
