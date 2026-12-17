(function () {
  // Mega menu
  var items = document.querySelectorAll('.menu > li.has-dd');
  function closeAll(except) {
    items.forEach(function (li) {
      if (li !== except) { li.classList.remove('open'); li.querySelector('button').setAttribute('aria-expanded', 'false'); }
    });
  }
  items.forEach(function (li) {
    var btn = li.querySelector('button');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      closeAll(li);
    });
  });
  document.addEventListener('click', function () { closeAll(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(null); });
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var m = document.querySelector('.menu');
    var s = m.classList.toggle('show');
    toggle.setAttribute('aria-expanded', s ? 'true' : 'false');
  });

  // Numbered selector (homepage)
  var tabs = document.querySelectorAll('.selector [role="tab"]');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.selector [role="tabpanel"]').forEach(function (p) { p.hidden = true; });
      t.setAttribute('aria-selected', 'true');
      document.getElementById(t.getAttribute('aria-controls')).hidden = false;
    });
  });

  // Blog index: category filter, search, pagination
  var grid = document.getElementById('post-grid');
  if (!grid) return;
  var PAGE = 6;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var pag = document.getElementById('pagination');
  var empty = document.getElementById('empty');
  var search = document.getElementById('search');
  var catBtns = document.querySelectorAll('.cats button');
  var state = { cat: 'all', q: '', page: 1 };
  var params = new URLSearchParams(location.search);
  if (params.get('cat')) state.cat = params.get('cat');

  function matches(c) {
    var okCat = state.cat === 'all' || c.dataset.cat === state.cat;
    var hay = (c.dataset.title + ' ' + c.dataset.tags + ' ' + c.dataset.cat).toLowerCase();
    return okCat && (!state.q || hay.indexOf(state.q) !== -1);
  }
  function render() {
    var list = cards.filter(matches);
    var pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (state.page > pages) state.page = pages;
    cards.forEach(function (c) { c.hidden = true; });
    list.slice((state.page - 1) * PAGE, state.page * PAGE).forEach(function (c) { c.hidden = false; });
    empty.hidden = list.length > 0;
    if (!cards.length) empty.textContent = 'No posts yet. New write-ups are coming soon.';
    catBtns.forEach(function (b) { b.classList.toggle('active', b.dataset.cat === state.cat); });
    pag.innerHTML = '';
    if (pages > 1) {
      for (var i = 1; i <= pages; i++) {
        var b = document.createElement('button');
        b.textContent = i;
        if (i === state.page) b.setAttribute('aria-current', 'page');
        b.addEventListener('click', (function (n) { return function () { state.page = n; render(); window.scrollTo({ top: grid.offsetTop - 120 }); }; })(i));
        pag.appendChild(b);
      }
      var next = document.createElement('button');
      next.textContent = 'Next';
      next.disabled = state.page >= pages;
      next.addEventListener('click', function () { state.page++; render(); });
      pag.appendChild(next);
    }
  }
  catBtns.forEach(function (b) {
    b.addEventListener('click', function () { state.cat = b.dataset.cat; state.page = 1; render(); });
  });
  search.addEventListener('input', function () { state.q = search.value.trim().toLowerCase(); state.page = 1; render(); });
  render();
})();

/* ---- Extras ---- */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Featured card: first visible card on the blog index
  var grid = document.getElementById('post-grid');
  if (grid) {
    var mark = function () {
      var first = true;
      grid.querySelectorAll('.card').forEach(function (c) {
        c.classList.remove('featured');
        if (!c.hidden && first) { c.classList.add('featured'); first = false; }
      });
    };
    mark();
    new MutationObserver(mark).observe(grid, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
  }

  // Search shortcut: press "/"
  var s = document.getElementById('search');
  if (s) {
    s.placeholder = 'Search posts, tags and topics   (press / to focus)';
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== s && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); s.focus(); }
    });
  }

  // Hero terminal: typed sample log with a flagged request
  var term = document.getElementById('term');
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
    var out = '', i = 0;
    var cur = '<span class="cur"></span>';
    if (reduce) { term.innerHTML = lines.join('\n'); }
    else {
      (function step() {
        if (i >= lines.length) { term.innerHTML = out + cur; return; }
        out += (i ? '\n' : '') + lines[i++];
        term.innerHTML = out + cur;
        setTimeout(step, i === 1 ? 700 : 520);
      })();
    }
  }

  // Article: reading progress, table of contents, copy buttons
  var art = document.querySelector('.article');
  if (art) {
    var bar = document.querySelector('.progress span');
    if (bar) {
      var upd = function () {
        var r = art.getBoundingClientRect(), total = r.height - window.innerHeight;
        var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
        bar.style.width = (p * 100) + '%';
      };
      addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
    }
    var hs = Array.prototype.filter.call(art.querySelectorAll('h2'), function (h) { return h.textContent.trim() !== 'Keep Reading'; });
    var tldr = art.querySelector('.tldr');
    var anchor = tldr || hs[0];
    if (hs.length > 2 && anchor) {
      var toc = document.createElement('nav'); toc.className = 'toc'; toc.setAttribute('aria-label', 'On this page');
      var ol = '';
      hs.forEach(function (h, n) { h.id = h.id || 'sec-' + (n + 1); ol += '<li><a href="#' + h.id + '">' + h.textContent + '</a></li>'; });
      toc.innerHTML = '<strong>On this page</strong><ol>' + ol + '</ol>';
      if (tldr) tldr.insertAdjacentElement('afterend', toc); else hs[0].insertAdjacentElement('beforebegin', toc);
    }
    art.querySelectorAll('pre').forEach(function (pre) {
      var b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
      b.addEventListener('click', function () {
        var t = pre.innerText.replace(/\nCopy$/, '');
        var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done();
      });
      pre.appendChild(b);
    });
  }

  // Article images: caption from the Markdown title, click to zoom
  if (art) {
    art.querySelectorAll('p > img').forEach(function (img) {
      var p = img.parentNode;
      if (p.childNodes.length !== 1) return;
      var fig = document.createElement('figure'); fig.className = 'fig';
      p.parentNode.insertBefore(fig, p); fig.appendChild(img); p.parentNode.removeChild(p);
      if (img.title) { var cap = document.createElement('figcaption'); cap.textContent = img.title; fig.appendChild(cap); }
    });
    art.addEventListener('click', function (e) {
      var img = e.target.closest ? e.target.closest('.fig img') : null;
      if (!img) return;
      var box = document.createElement('div'); box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Enlarged image');
      var big = document.createElement('img'); big.src = img.src; big.alt = img.alt; box.appendChild(big);
      var close = function () { if (box.parentNode) box.parentNode.removeChild(box); document.removeEventListener('keydown', onKey); };
      var onKey = function (ev) { if (ev.key === 'Escape') close(); };
      box.addEventListener('click', close); document.addEventListener('keydown', onKey);
      document.body.appendChild(box);
    });
  }

  // External links open in a new tab
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.hostname && a.hostname !== location.hostname) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  // Scroll reveal
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    document.querySelectorAll('.card, .step, .box, .section .selector, details, .widget').forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }
})();
