/* ==========================================================
   Library core. Loaded BEFORE the star packs in data/stars/.
   Each pack file calls MOVIE_LIBRARY.register({ actor, movies }).
   You normally never need to edit this file.
   ========================================================== */
(function () {
  var L = window.MOVIE_LIBRARY = { title: 'Movie Box', tagline: 'My private movie library', actors: [], movies: [] };
  function slugify(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  L.slugify = slugify;
  /* pack = { actor:{id,name,type:'actor'|'studio'}, addedAt?, defaults?:{language}, movies:[...] }
     Movie fields you can leave out: slug (made from title), status ('released'), language,
     genre, cast, ottLinks, runtime, director, backdrop, thumb (defaults to poster).
     "with": ["other-star-id"] tags the same movie under more than one star.
     A movie with the same slug in two packs is merged into ONE entry (no duplicates). */
  L.register = function (pack) {
    var a = pack.actor;
    if (!L.actors.some(function (x) { return x.id === a.id; })) L.actors.push({ id: a.id, name: a.name, type: a.type || 'actor' });
    (pack.movies || []).forEach(function (r) {
      var m = Object.assign({
        status: 'released', language: (pack.defaults && pack.defaults.language) || 'Hindi', genre: [], cast: [], ottLinks: [],
        runtime: null, director: null, role: null, popular: false, featured: false, backdrop: null, poster: null,
        localMoviePath: null, addedAt: pack.addedAt || '2026-11-01'
      }, r);
      m.slug = m.slug || slugify(m.title);
      m.actors = uniq([a.id].concat(r.with || [], r.actors || []));
      delete m.with;
      if ((a.type || 'actor') === 'actor' && m.cast.indexOf(a.name) < 0) m.cast = [a.name].concat(m.cast);
      m.thumb = m.thumb || m.poster || null;
      var ex = L.movies.filter(function (x) { return x.slug === m.slug; })[0];
      if (ex) {
        ex.actors = uniq(ex.actors.concat(m.actors));
        ['director', 'description', 'poster', 'thumb', 'backdrop', 'runtime'].forEach(function (k) { if (!ex[k] && m[k]) ex[k] = m[k]; });
        if (!ex.ottLinks.length && m.ottLinks.length) ex.ottLinks = m.ottLinks;
        return;
      }
      L.movies.push(m);
    });
  };
})();
