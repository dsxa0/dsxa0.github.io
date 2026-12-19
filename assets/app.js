(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var s = document.querySelector('.menu').classList.toggle('show');
    toggle.setAttribute('aria-expanded', s ? 'true' : 'false');
  });

  // External links open in a new tab
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.hostname && a.hostname !== location.hostname) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  // ---------- Blog index: category / tag / search filter, pagination, featured card ----------
  var grid = $('post-grid');
  if (grid) {
    var PAGE = 6;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.pc'));
    var pag = $('pagination'), empty = $('empty'), note = $('filter-note');
    var catBtns = document.querySelectorAll('.cats button');
    var qs = new URLSearchParams(location.search);
    var state = { cat: qs.get('cat') || 'all', tag: qs.get('tag') || '', q: (qs.get('q') || '').toLowerCase(), page: 1 };

    var hasTag = function (c, t) { return ('|' + c.dataset.tags.toLowerCase() + '|').indexOf('|' + t.toLowerCase() + '|') !== -1; };
    var matches = function (c) {
      if (state.cat !== 'all' && c.dataset.cat !== state.cat) return false;
      if (state.tag && !hasTag(c, state.tag)) return false;
      if (state.q) { var hay = (c.dataset.title + ' ' + c.dataset.tags + ' ' + c.dataset.cat).toLowerCase(); if (hay.indexOf(state.q) === -1) return false; }
      return true;
    };
    var homeUrl = function () { var a = document.querySelector('.logo'); return a ? a.getAttribute('href') : './'; };
    var renderNote = function () {
      note.innerHTML = '';
      var parts = [];
      if (state.cat !== 'all') parts.push(['Category', state.cat]);
      if (state.tag) parts.push(['Tag', state.tag]);
      if (state.q) parts.push(['Search', state.q]);
      note.hidden = parts.length === 0;
      parts.forEach(function (p) { var s = el('span'); s.appendChild(document.createTextNode(p[0] + ': ')); s.appendChild(el('b', null, p[1])); note.appendChild(s); });
      if (parts.length) { var a = el('a', null, 'Clear filters'); a.href = homeUrl() + '#posts'; note.appendChild(a); }
    };
    var render = function () {
      var list = cards.filter(matches);
      var pages = Math.max(1, Math.ceil(list.length / PAGE));
      if (state.page > pages) state.page = pages;
      cards.forEach(function (c) { c.hidden = true; c.classList.remove('featured'); });
      var shown = list.slice((state.page - 1) * PAGE, state.page * PAGE);
      shown.forEach(function (c, i) { c.hidden = false; if (i === 0 && state.page === 1 && shown.length > 1) c.classList.add('featured'); });
      empty.hidden = list.length > 0;
      empty.textContent = cards.length ? 'No articles match.' : 'No articles yet. New write-ups are coming soon.';
      catBtns.forEach(function (b) { b.classList.toggle('active', b.dataset.cat === state.cat); });
      renderNote();
      pag.innerHTML = '';
      if (pages > 1) {
        for (var i = 1; i <= pages; i++) {
          var b = el('button', null, String(i));
          if (i === state.page) b.setAttribute('aria-current', 'page');
          b.addEventListener('click', (function (n) { return function () { state.page = n; render(); window.scrollTo({ top: grid.offsetTop - 120 }); }; })(i));
          pag.appendChild(b);
        }
        var next = el('button', null, 'Next'); next.disabled = state.page >= pages;
        next.addEventListener('click', function () { state.page++; render(); }); pag.appendChild(next);
      }
    };
    catBtns.forEach(function (b) { b.addEventListener('click', function () { state.cat = b.dataset.cat; state.page = 1; render(); }); });
    render();
  }

  // ---------- Search icon: modal to explore articles and tags ----------
  var sx = $('sx');
  if (sx) {
    var data = [];
    try { data = JSON.parse($('sx-data').textContent) || []; } catch (e) { data = []; }
    var input = $('sx-input'), tagsBox = $('sx-tags'), tagsSec = $('sx-tags-sec'), list = $('sx-results'), none = $('sx-none');
    var home = (document.querySelector('.logo') || {}).href || './';
    var counts = {};
    data.forEach(function (d) { (d.g || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var tagNames = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });
    tagsSec.hidden = tagNames.length === 0;
    tagNames.forEach(function (t) {
      var a = el('a', 'chip', t); a.href = home + '?tag=' + encodeURIComponent(t) + '#posts';
      a.appendChild(el('b', null, String(counts[t]))); tagsBox.appendChild(a);
    });
    var draw = function (q) {
      q = (q || '').trim().toLowerCase();
      list.innerHTML = '';
      var found = data.filter(function (d) {
        if (!q) return true;
        return ((d.t || '') + ' ' + (d.s || '') + ' ' + (d.p || '') + ' ' + (d.g || []).join(' ')).toLowerCase().indexOf(q) !== -1;
      }).slice(0, q ? 20 : 6);
      found.forEach(function (d) {
        var li = el('li'), a = el('a'); a.href = d.u;
        var img = el('img'); img.src = d.i; img.alt = ''; img.width = 64; img.height = 64; a.appendChild(img);
        var box = el('span'); box.appendChild(el('strong', null, d.t));
        box.appendChild(el('small', null, (d.p || 'Article') + ' \u00b7 ' + d.d + ((d.g && d.g.length) ? ' \u00b7 ' + d.g.join(', ') : '')));
        a.appendChild(box); li.appendChild(a); list.appendChild(li);
      });
      none.hidden = found.length > 0;
      none.textContent = data.length ? 'No articles match.' : 'No articles yet.';
    };
    var openSx = function () { sx.hidden = false; document.body.style.overflow = 'hidden'; draw(input.value); setTimeout(function () { input.focus(); }, 0); };
    var closeSx = function () { sx.hidden = true; document.body.style.overflow = ''; };
    document.querySelectorAll('.search-btn').forEach(function (b) { b.addEventListener('click', openSx); });
    $('sx-close').addEventListener('click', closeSx);
    sx.addEventListener('click', function (e) { if (e.target === sx) closeSx(); });
    input.addEventListener('input', function () { draw(input.value); });
    document.addEventListener('keydown', function (e) {
      var typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      if (e.key === 'Escape' && !sx.hidden) closeSx();
      else if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); if (sx.hidden) openSx(); }
    });
  }

  // ---------- Hero terminal ----------
  var term = $('term');
  if (term) {
    var lines = [
      '<span class="dim">$</span> argus --browse access.log',
      '<span class="ok">200</span> 203.0.113.7    GET  /index.html',
      '<span class="ok">200</span> 203.0.113.7    GET  /assets/app.js',
      '<span class="warn">404</span> 203.0.113.7    GET  /admin',
      '<span class="warn">404</span> 203.0.113.7    GET  /.git/config',
      '<span class="bad">500</span> 198.51.100.23 GET  /login?id=1\' OR \'1\'=\'1',
      '    <span class="alert">&#9888; possible SQL injection probe</span>',
      '<span class="dim">3 suspicious of 1,204 requests &middot; streamed, 0 MB buffered</span>'
    ];
    var out = '', i = 0, cur = '<span class="cur"></span>';
    if (reduce) { term.innerHTML = lines.join('\n'); }
    else (function step() {
      if (i >= lines.length) { term.innerHTML = out + cur; return; }
      out += (i ? '\n' : '') + lines[i++];
      term.innerHTML = out + cur;
      setTimeout(step, i === 1 ? 700 : 520);
    })();
  }

  // ---------- Scroll reveal ----------
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    document.querySelectorAll('.pc, .widget, .stub-note').forEach(function (e) { e.classList.add('reveal'); io.observe(e); });
  }

  // ---------- Theme switcher (remembered in this browser) ----------
  (function () {
    var btn = document.querySelector('.theme-btn'), pop = document.querySelector('.theme-pop');
    if (!btn || !pop) return;
    var root = document.documentElement, metas = { blue: '#070c1c', red: '#12070a', green: '#060f0a', violet: '#0d0a18', amber: '#0e0c0b' };
    function mark() {
      var cur = root.getAttribute('data-theme') || 'blue';
      pop.querySelectorAll('[data-theme-set]').forEach(function (o) { o.setAttribute('aria-checked', o.getAttribute('data-theme-set') === cur ? 'true' : 'false'); });
    }
    function setPop(open) { pop.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); setPop(pop.hidden); });
    pop.addEventListener('click', function (e) {
      var o = e.target.closest('[data-theme-set]'); if (!o) return;
      var t = o.getAttribute('data-theme-set');
      root.setAttribute('data-theme', t);
      try { localStorage.setItem('theme', t); } catch (x) {}
      var m = document.querySelector('meta[name="theme-color"]'); if (m && metas[t]) m.setAttribute('content', metas[t]);
      mark(); setPop(false);
    });
    document.addEventListener('click', function () { setPop(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setPop(false); });
    mark();
  })();
})();
