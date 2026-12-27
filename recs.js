/* ============================================================
   МАРГИНАЛИИ — рекомендательная модель
   Считает две величины из текущей полки, без ручных процентов:
     taste      — попадание: жанровый профиль оценённых книг
                  + байесовская средняя автора
     strategic  — польза: что книга добавляет библиотеке
                  (новый автор, женщина-автор, новая страна, нон-фикшн)
   Итог сортировки: 0.65 * taste + 0.35 * strategic.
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

    // автор: байесовская средняя с усадкой к общей оценке
    const a = profile.authors[c.k];
    const conf = a ? a.n / (a.n + SHRINK) : 0;
    const bayes = a ? (a.sum + SHRINK * profile.globalMean) / (a.n + SHRINK) : profile.globalMean;
    const authorFit = a ? clamp((bayes - 3.5) / 1.5) : genreFit * 0.9;
    const taste = clamp(0.65 * authorFit + 0.35 * genreFit);

    // польза: сильнейшая из дыр, которую закрывает книга, плюс новизна
    const gaps = [];
    if (!profile.shelfKeys.has(c.k)) gaps.push({ k: 'нет автора', v: 1.0 });
    if (c.f) gaps.push({ k: 'женщина-автор', v: 0.8 });
    if (c.c && !profile.countries.has(c.c)) gaps.push({ k: 'новая страна', v: 0.75 });
    if (c.g[0] === 'nonfiction') gaps.push({ k: 'нон-фикшн', v: 0.5 });
    const gap = gaps.length ? Math.max(...gaps.map((x) => x.v)) : 0;
    const strategic = clamp(0.75 * gap + 0.25 * (1 - genreFit));

    return {
      taste: Math.round(taste * 100),
      strategic: Math.round(strategic * 100),
      score: 0.65 * taste + 0.35 * strategic,
      authorBooks: a ? a.n : 0,
      authorMean: a ? a.sum / a.n : null,
      gaps: gaps.map((x) => x.k)
    };
  }

  function rank(profile, candidates, dismissed) {
    const dis = dismissed || new Set();
    return candidates
      .filter((c) => !profile.shelfTitles.has(String(c.t).trim().toLowerCase()))
      .filter((c) => !dis.has(c.t))
      .map((c) => ({ ...c, ...scoreCandidate(profile, c) }))
      .sort((x, y) => y.score - x.score);
  }

  global.MarginaliaRecs = { buildProfile, scoreCandidate, rank };
})(window);
