/* ============================================================
   МАРГИНАЛИИ — рекомендательная модель
   Считает две величины из текущей полки, без ручных процентов:
     taste      — попадание: жанровый профиль оценённых книг
                  + байесовская средняя автора
     strategic  — польза: что книга добавляет библиотеке
                  (новый автор, женщина-автор, новая страна, нон-фикшн)
   Итог сортировки: 0.9 * taste + 0.1 * strategic — рекомендация прежде всего
   про попадание; польза работает бонусом и квотами отбора, а не целью.
   ============================================================ */
(function (global) {
  'use strict';

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const SHRINK = 2; // k в байесовской средней: одна книга не делает автора любимым

  function buildProfile(books) {
    const rated = books.filter((b) => b.s === 'read' && b.my > 0);
    const globalMean = rated.length ? rated.reduce((s, b) => s + b.my, 0) / rated.length : 4;
    const globalW = rated.length ? rated.reduce((s, b) => s + clamp((b.my - 3.5) / 1.5), 0) / rated.length : 0.5;

    const genre = {};
    const authors = {};
    rated.forEach((b) => {
      const w = clamp((b.my - 3.5) / 1.5);
      b.g.forEach((g, i) => {
        const share = i === 0 ? 1 : 0.5;
        const rec = genre[g] || (genre[g] = { sum: 0, weight: 0 });
        rec.sum += w * share;
        rec.weight += share;
      });
      const a = authors[b.k] || (authors[b.k] = { n: 0, sum: 0 });
      a.n++;
      a.sum += b.my;
    });

    return {
      rated,
      globalMean,
      globalW,
      genreAff: (g) => (genre[g] ? genre[g].sum / genre[g].weight : null),
      authors,
      countries: new Set(books.map((b) => b.c).filter(Boolean)),
      shelfKeys: new Set(books.map((b) => b.k)),
      shelfTitles: new Set(books.map((b) => String(b.t || '').trim().toLowerCase()))
    };
  }

  function scoreCandidate(profile, c) {
    // жанровое попадание: основной жанр весит 1, остальные по 0.5
    let num = 0, den = 0;
    c.g.forEach((g, i) => {
      const wt = i === 0 ? 1 : 0.5;
      const aff = profile.genreAff(g);
      num += (aff == null ? profile.globalW : aff) * wt;
      den += wt;
    });
    const genreFit = den ? num / den : profile.globalW;

    // автор: байесовская средняя с усадкой к общей оценке.
    // Автор на полке, но без оценок (книга в беклоге) — доверия нет, но и
    // новизной он не считается: жанр без штрафа и отдельная полу-дыра.
    const a = profile.authors[c.k];
    const onShelf = profile.shelfKeys.has(c.k);
    const bayes = a ? (a.sum + SHRINK * profile.globalMean) / (a.n + SHRINK) : profile.globalMean;
    const authorFit = a ? clamp((bayes - 3.5) / 1.5) : (onShelf ? genreFit : genreFit * 0.9);
    const taste = clamp(0.65 * authorFit + 0.35 * genreFit);

    // польза: сильнейшая из дыр, которую закрывает книга, плюс новизна
    const gaps = [];
    if (!onShelf) gaps.push({ k: 'нет автора', v: 1.0 });
    else if (!a) gaps.push({ k: 'автор на полке, не прочитан', v: 0.55 });
    if (c.f) gaps.push({ k: 'женщина-автор', v: 0.8 });
    if (c.c && !profile.countries.has(c.c)) gaps.push({ k: 'новая страна', v: 0.75 });
    if (c.g[0] === 'nonfiction') gaps.push({ k: 'нон-фикшн', v: 0.5 });
    const gap = gaps.length ? Math.max(...gaps.map((x) => x.v)) : 0;
    const strategic = clamp(0.75 * gap + 0.25 * (1 - genreFit));

    const taste100 = Math.round(taste * 100);
    const strategic100 = Math.round(strategic * 100);
    return {
      taste: taste100,
      strategic: strategic100,
      // шкала 0–100, как у taste и strategic: MMR делит score на 100
      score: 0.9 * taste100 + 0.1 * strategic100,
      authorBooks: a ? a.n : 0,
      authorMean: a ? a.sum / a.n : null,
      gaps: gaps.map((x) => x.k)
    };
  }

  const DEFAULT_QUOTAS = { women: 4, nonfiction: 2, newCountry: 4, canon: 5 };

  function similarity(a, b) {
    let s = 0;
    if (a.k === b.k) s += 0.5;
    else if (a.g.some((g) => b.g.includes(g))) s += 0.3;
    if (a.c && a.c === b.c) s += 0.2;
    return s;
  }

  /* Отбор с разнообразием (MMR) и квотами.
     exclude — названия книг, которые уже стоят в плане 2027. */
  function select(profile, candidates, opts) {
    const o = opts || {};
    const limit = o.limit || 12;
    const dis = o.dismissed || new Set();
    const excl = new Set((o.exclude || []).map((t) => String(t).trim().toLowerCase()));
    const pool = candidates
      .filter((c) => !profile.shelfTitles.has(String(c.t).trim().toLowerCase()))
      .filter((c) => !excl.has(String(c.t).trim().toLowerCase()))
      .filter((c) => !dis.has(c.t))
      .map((c) => ({ ...c, ...scoreCandidate(profile, c), newCountry: !!(c.c && !profile.countries.has(c.c)) }));

    const quotas = o.quotas || DEFAULT_QUOTAS;
    const met = (picked, key) => {
      if (key === 'women') return picked.filter((x) => x.f).length;
      if (key === 'nonfiction') return picked.filter((x) => x.g[0] === 'nonfiction').length;
      if (key === 'newCountry') return picked.filter((x) => x.newCountry).length;
      if (key === 'canon') return picked.filter((x) => x.grp === 'canon').length;
      return 0;
    };
    const need = (picked, key) => Math.max(0, (quotas[key] || 0) - met(picked, key));
    const satisfiesNeed = (c, picked) =>
      (need(picked, 'women') > 0 && c.f) ||
      (need(picked, 'nonfiction') > 0 && c.g[0] === 'nonfiction') ||
      (need(picked, 'newCountry') > 0 && c.newCountry) ||
      (need(picked, 'canon') > 0 && c.grp === 'canon');

    const picked = [];
    const rest = pool.slice();
    while (picked.length < limit && rest.length) {
      const left = limit - picked.length;
      const totalNeed = Object.keys(quotas).reduce((sum, k) => sum + need(picked, k), 0);
      let cands = rest;
      if (totalNeed > 0 && left <= totalNeed) {
        const forced = rest.filter((c) => satisfiesNeed(c, picked));
        if (forced.length) cands = forced;
      }
      let best = null;
      let bestVal = -Infinity;
      cands.forEach((c) => {
        const maxSim = picked.length ? Math.max(...picked.map((s) => similarity(c, s))) : 0;
        const val = 0.75 * (c.score / 100) - 0.25 * maxSim;
        if (val > bestVal) { bestVal = val; best = c; }
      });
      picked.push(best);
      rest.splice(rest.indexOf(best), 1);
    }
    return picked;
  }

  global.MarginaliaRecs = { buildProfile, scoreCandidate, select };
})(window);
