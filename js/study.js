/* CT-R Recovery: the study screens (chapters, guide, high yield, cards, quiz, glossary, tips, clients, skills, Tagalog).
   Loaded before js/app.js, which calls window.CTR_STUDY(app) once its own helpers exist and gets back the few functions the shell needs.
   Content comes only from data/chapters.js (the book's table of contents) and data/chNN.js (one file per ready chapter).
   Ported from the CBT Made Simple app (section list, glossary, cards, quiz) and from Stahl and Kaplan Study
   (hide key facts, PDF, confidence, mistakes, pre-test and post-test). Everything saved goes through app.store, so the backup covers it. */
window.CTR_STUDY = function (app) {
  'use strict';
  var store = app.store, esc = app.esc, icon = app.icon, ICONS = app.ICONS, crumb = app.crumb, main = app.main, shuffle = app.shuffle, escRe = app.escRe;
  var VIEWS = app.VIEWS, AFTER = app.AFTER, TITLES = app.TITLES;
  var BOOK = window.CTR_BOOK || { chapters: [], appendices: [] };
  var CH = (window.CTR_CHAPTERS || []).slice().sort(function (a, b) { return a.n - b.n; });
  var CITE = 'Study aid. Paraphrased from Beck, Grant, Inverso, Brinen and Perivoliotis, Recovery-Oriented Cognitive Therapy for Serious Mental Health Conditions (2021).';
  var DRAFT = 'Draft Tagalog, pending Dr. Navarro’s review';

  /* ---------- small helpers ---------- */
  function arr(x) { return Array.isArray(x) ? x : []; }
  function chOf(n) { n = Number(n); for (var i = 0; i < CH.length; i++) if (CH[i].n === n) return CH[i]; return null; }
  function chName(c) { return 'Chapter ' + c.n + ': ' + c.title; }
  function rng(p) { return String(p).replace(/\s*–\s*/g, '\u2060–\u2060'); }   // keep a page range on one line
  function pg(p) { return p ? ' <span class="pg">p.&nbsp;' + esc(p) + '</span>' : ''; }
  function pgs(p) { return p ? ' <span class="pg">' + (/[–-]/.test(p) ? 'pp.' : 'p.') + '&nbsp;' + esc(p) + '</span>' : ''; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function meter(p) { return '<div class="meter__bar"><span style="width:' + Math.max(0, Math.min(100, p)) + '%"></span></div>'; }
  function plain(s) { return String(s == null ? '' : s).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function clip(s, n) { s = plain(s); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function page(inner, cls) { return '<div class="wrap page' + (cls ? ' ' + cls : '') + '">' + inner + '</div>'; }
  function head(title, sub, back) { return (back ? crumb(back[0], back[1]) : '') + '<header class="page__head"><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</header>'; }
  function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); }
  function goTo(id, flash) {   // after the router has put the page at the top
    window.requestAnimationFrame(function () {
      var el = document.getElementById(id); if (!el) return;
      el.scrollIntoView({ block: 'start' });
      if (flash) { el.classList.add('is-flash'); setTimeout(function () { el.classList.remove('is-flash'); }, 1800); }
    });
  }
  function find(sel, root) { return (root || document).querySelector(sel); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  ICONS.cards = '<rect x="3.5" y="6" width="13" height="13" rx="2.5"/><path d="M8 3.5h10.5a2 2 0 0 1 2 2V16"/>';
  ICONS.quiz = '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8M12 17v.2"/>';
  ICONS.abc = '<path d="M4 18l4-11 4 11M5.5 14h5M15 7v11M15 12.5a3 3 0 1 1 0 5.5"/>';
  ICONS.check = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  ICONS.redo = '<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>';
  ICONS.bulb = '<path d="M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0c-.6.5-.9 1.2-.9 2h-5.200c0-.8-.3-1.5-.9-2z"/>';
  ICONS.chat = '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-5 4v-4H6a2 2 0 0 1-2-2z"/>';
  ICONS.present = '<path d="M3 4.500h18M4.5 4.500V15h15V4.500M12 15v3M8 20.500l4-2.5 4 2.5"/>';
  ICONS.sound = '<path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15 9a4.2 4.2 0 0 1 0 6M17.6 6.500a7.8 7.8 0 0 1 0 11"/>';

  /* ---------- flat lists over the ready chapters ---------- */
  var CARDS = [], QUIZ = [], TIPS = [], GLOSS = [], GL_MAP = {};
  CH.forEach(function (c) {
    arr(c.cards).forEach(function (x) { CARDS.push({ id: x.id, q: x.q, a: x.a, page: x.page, tag: x.tag, ch: c.n }); });
    arr(c.quiz).forEach(function (x) { QUIZ.push({ id: x.id, q: x.q, options: x.options, answer: x.answer, why: x.why, whyNot: arr(x.whyNot), page: x.page, ch: c.n }); });
    arr(c.tips).forEach(function (x, i) { TIPS.push({ id: c.n + '-' + (i + 1), title: x.title, text: x.text, page: x.page, ch: c.n }); });
    arr(c.glossary).forEach(function (x) {
      var k = x.term.toLowerCase(), g = GL_MAP[k];
      if (!g) { g = GL_MAP[k] = { key: k, term: x.term, uses: [] }; GLOSS.push(g); }
      g.uses.push({ ch: c.n, def: x.def, page: x.page });
    });
  });
  GLOSS.sort(function (a, b) { return a.key < b.key ? -1 : 1; });

  /* ---------- glossary: tap to define ---------- */
  var GL_RE = null, NOWCH = 0;
  (function () {
    var parts = GLOSS.filter(function (g) { return g.key.length >= 4; }).sort(function (a, b) { return b.key.length - a.key.length; }).map(function (g) { return escRe(esc(g.term)); });
    if (parts.length) GL_RE = new RegExp('(^|[^A-Za-z0-9>])(' + parts.join('|') + ')(s?)(?![A-Za-z0-9])', 'gi');
  })();
  function fmt(text, used) {   // escaped HTML with **bold**; pass `used` ({}) to make the first use of each glossary term tappable
    var h = esc(text);
    if (GL_RE && used) {
      h = h.replace(GL_RE, function (m, pre, term, s) {
        var k = term.toLowerCase().replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
        if (!GL_MAP[k] || used[k]) return m;
        used[k] = 1;
        return pre + '<button type="button" class="term" data-term="' + esc(k) + '">' + term + s + '</button>';
      });
    }
    return h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }
  function showDef(k) {
    var g = GL_MAP[k]; if (!g) return;
    var u = g.uses.filter(function (x) { return x.ch === NOWCH; })[0] || g.uses[0], box = document.getElementById('defpop');
    if (!box) { box = document.createElement('div'); box.id = 'defpop'; box.className = 'defpop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Definition'); document.body.appendChild(box); }
    box.innerHTML = '<div class="defpop__in"><p class="defpop__t">' + esc(g.term) + ' <span class="pg">Ch. ' + u.ch + ', p.&nbsp;' + esc(u.page) + '</span></p><p class="defpop__d">' + fmt(u.def) + '</p><p class="defpop__a"><a href="#/glossary/' + encodeURIComponent(g.key) + '">Open in glossary</a><button type="button" class="btn" data-defclose>Close</button></p></div>';
    box.hidden = false;
    var b = find('[data-defclose]', box); if (b) b.focus({ preventScroll: true });
  }
  function hideDef() { var box = document.getElementById('defpop'); if (box) box.hidden = true; }
  document.addEventListener('click', function (e) {
    var tm = e.target.closest ? e.target.closest('.term[data-term]') : null;
    if (tm) { showDef(tm.getAttribute('data-term')); return; }
    if (e.target.closest && (e.target.closest('[data-defclose]') || !e.target.closest('.defpop'))) hideDef();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideDef(); });
  window.addEventListener('hashchange', hideDef);

  /* ---------- progress ---------- */
  var SRS = store.get('srs', null) || {}, NEW_PER_DAY = 20;
  function srsNext(s, g) {   // SM-2, as in the Stahl, DSM and CBT apps
    s = s || { i: 0, e: 2.5, r: 0, l: 0 };
    var e = s.e, i, r = s.r, l = s.l || 0;
    if (g === 1) { e = Math.max(1.3, e - 0.2); i = 0; r = 0; l++; }
    else if (g === 2) { e = Math.max(1.3, e - 0.15); i = r === 0 ? 1 : Math.max(s.i + 1, Math.round(s.i * 1.2)); r++; }
    else if (g === 3) { i = r === 0 ? 2 : r === 1 ? 5 : Math.max(s.i + 1, Math.round(s.i * e)); r++; }
    else { e = e + 0.15; i = r === 0 ? 4 : Math.max(s.i + 2, Math.round(s.i * e * 1.3)); r++; }
    return { i: i, e: Math.round(e * 100) / 100, r: r, l: l, d: today() + i };
  }
  function ivLabel(i) { return i === 0 ? 'Today' : i === 1 ? '1 day' : i < 30 ? i + ' days' : i < 365 ? Math.round(i / 30) + ' mo' : (i / 365).toFixed(1) + ' yr'; }
  function isDue(id) { var s = SRS[id]; return !!s && s.d <= today(); }
  function newSeenToday() { var n = store.get('newToday', null); return n && n.day === today() ? n.n : 0; }
  function fcTag() { var x = store.get('fcTag', ''); return TAGS.some(function (y) { return y[0] === x; }) ? x : ''; }
  var TAGS = [['', 'All cards'], ['concepts', 'Concepts'], ['skills', 'Skills'], ['cases', 'Cases']];
  function deck(scope, tag) { return CARDS.filter(function (c) { return (scope === 'all' || c.ch === Number(scope)) && (!tag || c.tag === tag); }); }
  function counts(scope, tag) {
    var cs = deck(scope, tag), k = { total: cs.length, due: 0, fresh: 0, learned: 0 };
    cs.forEach(function (c) { var s = SRS[c.id]; if (!s) k.fresh++; else { if (isDue(c.id)) k.due++; if (s.r > 0) k.learned++; } });
    k.newNow = Math.min(k.fresh, Math.max(0, NEW_PER_DAY - newSeenToday()));
    return k;
  }
  function readMap(n) { return (store.get('read', null) || {})[n] || {}; }
  function readCount(c) { var m = readMap(c.n), k = 0; arr(c.sections).forEach(function (s) { if (m[s.id]) k++; }); return k; }
  function setRead(n, id, on) { var all = store.get('read', null) || {}, m = all[n] || {}; if (on) m[id] = 1; else delete m[id]; all[n] = m; store.set('read', all); }
  function best(k) { var b = store.get('best', null) || {}; return b[k]; }
  function setBest(k, p) { var b = store.get('best', null) || {}; if (b[k] === undefined || p > b[k]) { b[k] = p; store.set('best', b); } }
  function qStats() { return store.get('st:quiz', null) || {}; }
  function rightCount(items) { var s = qStats(), n = 0; items.forEach(function (it) { if (s[it.id] && s[it.id][0] > 0) n++; }); return n; }
  function misses() { var m = store.get('mistakes', null) || {}; return m; }
  function missedQs() { var m = misses(); return QUIZ.filter(function (q) { return m[q.id]; }); }
  function chQuiz(n) { return QUIZ.filter(function (q) { return q.ch === Number(n); }); }
  function skillMap() { return store.get('skills', null) || {}; }
  function skillCount(c) { var m = skillMap(), n = 0; arr(c.skills).forEach(function (s, i) { if (m[c.n + '-' + (i + 1)]) n++; }); return n; }
  function noteVisit(c, sec) {
    var l = store.get('last', null);
    if (!sec && l && l.n === c.n) return;
    if (l && l.n === c.n && l.s === (sec || '')) return;
    store.set('last', { n: c.n, s: sec || '' });
  }
  function resumeCard() {
    var l = store.get('last', null), c = l && chOf(l.n);
    if (!c) { c = CH[0]; return c ? { href: '#/c/' + c.n, k: 'Start here', title: chName(c), meta: plural(arr(c.sections).length, 'section') + ', pp. ' + c.pages } : null; }
    var s = byId(arr(c.sections), l.s), n = arr(c.sections).length;
    return { href: '#/c/' + c.n + (s ? '/guide/' + s.id : ''), title: chName(c), meta: (s ? s.title + ' · ' : '') + readCount(c) + ' of ' + n + ' sections read', bar: pct(readCount(c), n) };
  }
  window.RESUME = resumeCard;

  /* ---------- chapter text ---------- */
  function lines(text) {   // worked examples: one paragraph per line, the speaker's name in bold
    return String(text || '').split(/\n+/).map(function (l) {
      var m = /^([^:“”".?!]{2,32}):\s+(.+)$/.exec(l);
      return '<p>' + (m ? '<strong>' + esc(m[1]) + ':</strong> ' + fmt(m[2]) : fmt(l)) + '</p>';
    }).join('');
  }
  function title(b) { return b.title ? '<p class="blk__t">' + esc(b.title) + '</p>' : ''; }
  function box(kind, ttl, html) { return '<div class="callout callout--' + kind + '"><p class="callout__title">' + esc(ttl) + '</p>' + html + '</div>'; }
  function tableHTML(b, u) {
    return '<div class="table-wrap" tabindex="0" role="region" aria-label="' + esc(plain(b.title) || 'Table') + '"><table><thead><tr>' + arr(b.head).map(function (h) { return '<th scope="col">' + fmt(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      arr(b.rows).map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + fmt(x, u) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function blockHTML(b, u) {
    function li(x) { return '<li>' + fmt(x, u) + '</li>'; }
    if (b.t === 'p') return '<p>' + fmt(b.text, u) + '</p>';
    if (b.t === 'list') return title(b) + '<ul>' + arr(b.items).map(li).join('') + '</ul>';
    if (b.t === 'steps') return title(b) + '<ol>' + arr(b.items).map(li).join('') + '</ol>';
    if (b.t === 'table') return title(b) + tableHTML(b, u);
    if (b.t === 'key') return box('key', 'Remember', '<p>' + fmt(b.text, u) + '</p>');
    if (b.t === 'callout') return box('box', b.title || 'Note', '<p>' + fmt(b.text, u) + '</p>');
    if (b.t === 'example') return box('example', 'Example' + (b.title ? ': ' + b.title : ''), lines(b.text));
    if (b.t === 'caution') return box('caution', b.title || 'Watch out', '<p>' + fmt(b.text, u) + '</p>');
    return '';
  }
  function blockText(b) {
    var out = [b.title, b.text].concat(arr(b.items), arr(b.head));
    arr(b.rows).forEach(function (r) { out = out.concat(r); });
    return plain(out.filter(Boolean).join('. '));
  }
  function span(pages) { var m = String(pages || '').match(/\d+/g) || [0]; return [+m[0], +m[m.length - 1]]; }
  function words(s) { var o = {}; (plain(s).toLowerCase().match(/[a-z]{5,}/g) || []).forEach(function (w) { o[w] = 1; }); return o; }
  function sectionFor(c, item) {   // the section an item belongs to: page first, then shared words when two sections share the page
    var it = Object.keys(words(item.text || item.q + ' ' + item.why)), hit = null, top = -1;
    arr(c.sections).forEach(function (s) {
      var r = span(s.pages); if (item.page < r[0] || item.page > r[1]) return;
      if (!s._w) Object.defineProperty(s, '_w', { value: words(s.title + ' ' + arr(s.blocks).map(blockText).join(' ')) });
      var n = 0; it.forEach(function (w) { if (s._w[w]) n++; });
      if (n > top) { top = n; hit = s; }
    });
    return hit;
  }
  function hyTopics(c) {   // the flat high-yield list, grouped under the chapter's own sections
    if (c._hy) return c._hy;
    var by = {}, out = [];
    arr(c.highYield).forEach(function (h, i) {
      var s = sectionFor(c, h) || { id: 'x', title: 'Also remember' };
      if (!by[s.id]) by[s.id] = { id: s.id, topic: s.title, items: [] };
      by[s.id].items.push({ text: h.text, page: h.page, i: i });
    });
    arr(c.sections).concat([{ id: 'x' }]).forEach(function (s) { if (by[s.id]) out.push(by[s.id]); });
    Object.defineProperty(c, '_hy', { value: out });
    return out;
  }

  /* ---------- section list: beside the text on wide screens, "Jump to a section" bar elsewhere ---------- */
  function jumpNav(entries, label, cls) {
    return '<nav class="jumpnav' + (cls ? ' ' + cls : '') + '" aria-label="' + esc(label) + '"><ol>' + entries.map(function (x, i) {
      return '<li><a href="#" data-jump="' + esc(x.id) + '"' + (x.read ? ' class="is-read"' : '') + '><span class="jumpnav__n">' + (i + 1) + '</span><span class="jumpnav__t">' + esc(x.h) + '</span></a></li>';
    }).join('') + '</ol></nav>';
  }
  function secBlock(entries, inner) {
    if (entries.length < 2) return inner;
    return '<div class="jump no-print"><details><summary><span class="jump__l">Jump to a section</span><span class="jump__cur" data-jump-cur></span></summary>' + jumpNav(entries, 'Jump to a section') + '</details></div>' +
      '<div class="readgrid">' + jumpNav(entries, 'Sections on this page', 'jumpnav--side no-print') + '<div class="readcol">' + inner + '</div></div>';
  }
  var spyFn = null;
  function stopSpy() { if (spyFn) { window.removeEventListener('scroll', spyFn); window.removeEventListener('resize', spyFn); spyFn = null; } }
  function startSpy(onMark) {
    stopSpy();
    var links = main.querySelectorAll('.jumpnav a[data-jump]'), jb = find('.jump', main), tb = find('.toolbar', main), cur = find('[data-jump-cur]', main), ids = [], targets = [], i;
    if (!links.length) return;
    for (i = 0; i < links.length; i++) { var id = links[i].getAttribute('data-jump'); if (ids.indexOf(id) < 0) { ids.push(id); targets.push(document.getElementById(id)); } }
    var last = null, ticking = false;
    function mark(k) {
      last = k;
      for (var j = 0; j < links.length; j++) {
        var on = links[j].getAttribute('data-jump') === ids[k];
        links[j].classList.toggle('is-current', on);
        if (on) {
          links[j].setAttribute('aria-current', 'true');
          var nav = links[j].closest('.jumpnav');
          if (nav && nav.classList.contains('jumpnav--side') && nav.scrollHeight > nav.clientHeight) nav.scrollTop = Math.max(0, links[j].offsetTop - nav.clientHeight / 2);
        } else links[j].removeAttribute('aria-current');
      }
      if (cur) cur.textContent = (k + 1) + ' of ' + ids.length;
    }
    function run() {
      ticking = false;
      if (!targets[0] || !document.body.contains(targets[0])) { stopSpy(); return; }
      var line = app.headerH() + (tb ? tb.offsetHeight : 0) + (jb && jb.offsetHeight ? jb.offsetHeight : 0) + 24, k = 0;
      for (var j = 0; j < targets.length; j++) if (targets[j] && targets[j].getBoundingClientRect().top <= line) k = j;
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) k = targets.length - 1;
      if (k !== last) { mark(k); if (onMark && window.scrollY > 0) onMark(ids[k]); }
    }
    spyFn = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(run); } };
    window.addEventListener('scroll', spyFn, { passive: true }); window.addEventListener('resize', spyFn);
    mark(0); run();
  }
  main.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-jump]') : null; if (!a) return;
    e.preventDefault();
    var el = document.getElementById(a.getAttribute('data-jump')), d = a.closest('details');
    if (d) d.removeAttribute('open');
    document.dispatchEvent(new CustomEvent('showbars'));
    if (el) el.scrollIntoView({ block: 'start' });
  });

  /* ---------- Chapters ---------- */
  TITLES.chapters = 'Chapters';
  VIEWS.chapters = function () {
    var last = store.get('last', null), here = last && last.n;
    function comingRow(num, x) { return '<div class="row row--ch row--soon"><span class="row__num">' + esc(num) + '</span><span><h3>' + esc(x.title) + '</h3><p>From p. ' + x.page + ' · coming in a later update</p></span><span class="badge badge--soft">Coming</span></div>'; }
    return page(head('Chapters', BOOK.title + ', ' + BOOK.edition + ' (' + BOOK.author + ', ' + BOOK.year + '). Paraphrased study guides with the book page beside every point.') +
      '<div class="stack">' + BOOK.chapters.map(function (x) {
        var c = chOf(x.n); if (!c) return comingRow(x.n, x);
        var k = counts(c.n), r = readCount(c), n = arr(c.sections).length, b = best(c.n);
        return '<a class="row row--ch" href="#/c/' + c.n + '"><span class="row__num">' + c.n + '</span><span><h3>' + esc(c.title) + '</h3><p>pp. ' + esc(c.pages) + '</p>' +
          '<p class="row__meta">' + r + ' of ' + n + ' sections read · ' + k.learned + ' of ' + k.total + ' cards learned · ' + (b === undefined ? 'quiz not taken' : 'best quiz ' + b + '%') + '</p>' + meter(pct(r, n)) + '</span>' +
          (r === n ? '<span class="badge badge--ok">Read</span>' : here === c.n ? '<span class="badge badge--soft">Reading</span>' : '') + '</a>';
      }).join('') + '</div><h2>Appendices</h2><div class="stack">' + BOOK.appendices.map(function (x) { var ap = arr(window.CTR_APPX).filter(function (y) { return y.n === x.n; })[0]; return ap ? '<a class="row row--ch" href="#/appx/' + esc(x.n) + '"><span class="row__num">' + esc(x.n) + '</span><span><h3>' + esc(x.title) + '</h3><p>' + pgs(ap.pages).replace(/^ /, '') + '</p><p class="row__meta">' + esc(ap.oneLine) + '</p></span></a>' : comingRow(x.n, x); }).join('') + '</div>' +
      '<h2>How to study a chapter</h2><div class="card"><ol class="steps"><li>Take the pre-test first. A low score is fine: it shows you what to look for.</li><li>Read the guide one section at a time and answer <strong>Check yourself</strong> before you go on. Tap any dotted word for its meaning.</li><li>Do a few flashcards each day from <strong>Review</strong>, even after you finish the chapter.</li><li>Take the quiz, clear your mistakes, then take the post-test and compare.</li><li>Tick off <strong>Can you do this?</strong> when you have really tried the skill, then practise the Tagalog phrases aloud.</li></ol></div>');
  };

  /* ---------- One chapter: #/c/<n>/<tool>/<target> ---------- */
  var TOOLS = [['guide', 'Guide'], ['hy', 'High yield'], ['cards', 'Cards'], ['quiz', 'Quiz'], ['tagalog', 'Tagalog'], ['present', 'Present']];
  function toolbar(c, cur) {
    return '<nav class="toolbar no-print" aria-label="Chapter tools"><div class="toolbar__in">' + TOOLS.map(function (x) {
      return '<a class="filter" href="#/c/' + c.n + (x[0] === 'guide' ? '' : '/' + x[0]) + '"' + (x[0] === cur ? ' aria-current="page"' : '') + '>' + x[1] + '</a>';
    }).join('') + (cur === 'guide' || cur === 'hy' ? '<span data-listen-slot="' + c.n + '/' + cur + '"></span>' : '') + '</div></nav>';
  }
  function chHead(c, sub) { return head(chName(c), sub || 'Book pages ' + rng(c.pages), ['#/chapters', 'Chapters']); }
  TITLES.c = function (n, tool) {
    var c = chOf(n), x = { pre: 'Pre-test', post: 'Post-test' }; TOOLS.forEach(function (y) { x[y[0]] = y[1]; });
    return c ? 'Ch ' + c.n + ' ' + (x[tool || 'guide'] || '') : 'Chapter';
  };
  var CV = {}, CA = {};   // chapter views and what runs after each
  VIEWS.c = function (n, tool, target) {
    var c = chOf(n); tool = tool || 'guide';
    if (!c || !CV[tool]) return app.missingView();
    NOWCH = c.n;
    return CV[tool](c, target);
  };
  AFTER.c = function (n, tool, target) {
    var c = chOf(n); tool = tool || 'guide';
    if (!c || !CV[tool]) return;
    if (CA[tool]) CA[tool](c, target);
    var on = find('.toolbar [aria-current]', main), tb = find('.toolbar__in', main);
    if (on && tb) tb.scrollLeft = Math.max(0, on.offsetLeft - tb.clientWidth / 2 + on.offsetWidth / 2);
    paintListen();
  };

  /* ---------- Study guide ---------- */
  function checksHTML(s) {
    if (!arr(s.checks).length) return '';
    return '<div class="chk"><p class="chk__h">Check yourself</p>' + s.checks.map(function (q) {
      return '<details class="iv chk__q"><summary>' + fmt(q.q) + '</summary><p>' + fmt(q.a) + '</p></details>';
    }).join('') + '</div>';
  }
  function readBtn(c, s, on) { return '<button type="button" class="btn read-btn" data-act="read" data-n="' + c.n + '" data-s="' + esc(s.id) + '" aria-pressed="' + !!on + '">' + (on ? icon('check', 'read-btn__i') + 'Section read' : 'Mark section as read') + '</button>'; }
  function skillsHTML(c) {
    var m = skillMap();
    return '<ul class="skills">' + arr(c.skills).map(function (s, i) {
      var id = c.n + '-' + (i + 1);
      return '<li class="skill"><button type="button" class="skill__b" data-act="skill" data-id="' + id + '" aria-pressed="' + !!m[id] + '" aria-label="' + esc(s.text) + '">' + icon('check', 'skill__ico') + '</button><span class="skill__t">' + fmt(s.text) + pg(s.page) + '</span></li>';
    }).join('') + '</ul>';
  }
  function tipCard(x, showCh) { return '<div class="card tip" id="tip-' + x.id + '"><p class="card__k">' + icon('bulb', 'tip__i') + '<span>' + esc(x.title) + '</span></p><p>' + fmt(x.text) + '</p><p class="tip__src">' + (showCh ? '<a class="pg" href="#/c/' + x.ch + '">Ch. ' + x.ch + ', p.&nbsp;' + esc(x.page) + '</a>' : pg(x.page)) + '</p></div>'; }
  function caseCard(v, ch) { return '<div class="card vign"><p class="card__k">' + esc(v.who) + '</p><p class="vign__t">' + esc(v.title) + '</p>' + String(v.text).split(/\n+/).map(function (p) { return '<p>' + fmt(p) + '</p>'; }).join('') + '<p class="tip__src">' + (ch ? '<a class="pg" href="#/c/' + ch + '">Ch. ' + ch + ', p.&nbsp;' + esc(v.page) + '</a>' : pg(v.page)) + '</p></div>'; }
  function prepostHTML(c) {
    var qs = preQs(c); if (qs.length < 3) return '';
    var pp = (store.get('prepost', null) || {})[c.n] || {};
    function slot(kind, label) {
      var r = pp[kind], main1 = (kind === 'pre' && !pp.pre && !pp.post) || (kind === 'post' && pp.pre && !pp.post);
      return '<div class="pp__slot"><p class="mini__k">' + label + '</p><p class="pp__n">' + (r ? pct(r.s, r.t) + '%' : '–') + '</p><p class="pp__m">' + (r ? r.s + ' of ' + r.t + ' right' : 'Not taken yet') + '</p>' +
        '<a class="btn' + (main1 ? ' btn--solid' : '') + '" href="#/c/' + c.n + '/' + kind + '">' + (r ? 'Retake' : 'Start') + '</a></div>';
    }
    var d = pp.pre && pp.post ? pct(pp.post.s, pp.post.t) - pct(pp.pre.s, pp.pre.t) : null;
    return '<div class="card pp"><p class="blk__t">Before and after</p><p class="muted">The same ' + qs.length + ' questions, before you read and after you finish. Pre-test misses do not go to Mistakes.</p><div class="pp__row">' + slot('pre', 'Pre-test') + slot('post', 'Post-test') +
      (d === null ? '' : '<div class="pp__slot pp__slot--d"><p class="mini__k">Change</p><p class="pp__n ' + (d > 0 ? 'is-up' : d < 0 ? 'is-down' : '') + '">' + (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d) + '</p><p class="pp__m">percentage points</p></div>') + '</div></div>';
  }
  CV.guide = function (c) {
    var rd = readMap(c.n), n = arr(c.sections).length;
    noteVisit(c);
    var entries = arr(c.sections).map(function (s) { return { id: 's-' + s.id, h: s.title, read: rd[s.id] }; }), used, inner = '';
    arr(c.sections).forEach(function (s) {
      used = {};
      inner += '<section class="note" id="s-' + esc(s.id) + '"><div class="note__h"><h2>' + esc(s.title) + pgs(s.pages) + '</h2><a class="g-pres no-print" href="#/c/' + c.n + '/present/only-' + esc(s.id) + '" title="Present this section">' + icon('present', '') + '<span class="sr-only">Present this section: ' + esc(s.title) + '</span></a></div>' +
        '<div class="prose">' + arr(s.blocks).map(function (b) { return blockHTML(b, used); }).join('') + '</div>' + checksHTML(s) + '<p class="no-print">' + readBtn(c, s, rd[s.id]) + '</p></section>';
    });
    if (arr(c.tips).length) { entries.push({ id: 's-x-tips', h: 'Clinical tips' }); inner += '<section class="note" id="s-x-tips"><h2>Clinical tips</h2><div class="stack">' + TIPS.filter(function (x) { return x.ch === c.n; }).map(function (x) { return tipCard(x); }).join('') + '</div></section>'; }
    if (arr(c.cases).length) { entries.push({ id: 's-x-cases', h: 'People in this chapter' }); inner += '<section class="note" id="s-x-cases"><h2>People in this chapter</h2><div class="stack">' + c.cases.map(function (v) { return caseCard(v); }).join('') + '</div><p><a class="btn" href="#/clients">Follow the book’s people across chapters</a></p></section>'; }
    if (arr(c.action).length && app.actionSection) { entries.push({ id: 's-x-action', h: 'One action this week' }); inner += app.actionSection(c); }
    if (arr(c.skills).length) { entries.push({ id: 's-x-skills', h: 'Can you do this?' }); inner += '<section class="note" id="s-x-skills"><h2>Can you do this?</h2><p class="muted">Tick a skill once you have tried it, in role-play or with an individual under supervision.</p>' + skillsHTML(c) + '</section>'; }
    var i = CH.indexOf(c), prev = CH[i - 1], next = CH[i + 1], after = BOOK.chapters.filter(function (x) { return x.n === c.n + 1; })[0];
    var sheets = /Recovery Map|activity schedule|chart|appendix/i.test(arr(c.sections).map(function (s) { return arr(s.blocks).map(blockText).join(' '); }).join(' '));
    return page(chHead(c) + toolbar(c, 'guide') +
      '<p class="lead">' + esc(c.strapline) + '</p>' + (app.safetyNote ? app.safetyNote(c.n) : '') +
      '<div class="ch-prog"><p class="row__meta" data-ch-prog>' + readCount(c) + ' of ' + n + ' sections read</p><div data-ch-bar>' + meter(pct(readCount(c), n)) + '</div></div>' +
      (arr(c.objectives).length ? '<div class="callout callout--good"><p class="callout__title">After this chapter you can</p><ul class="tight">' + c.objectives.map(function (o) { return '<li>' + fmt(o) + '</li>'; }).join('') + '</ul></div>' : '') +
      prepostHTML(c) + secBlock(entries, inner +
        '<div class="callout callout--box"><p class="callout__title">Finished reading?</p><p>Take the <a href="#/c/' + c.n + '/post">post-test</a>, then keep the facts with the <a href="#/c/' + c.n + '/cards">flashcards</a> and practise <a href="#/say/ch-' + c.n + '">what to say</a>.' + (sheets ? ' People who own the book can download its forms at <a href="' + BOOK.resources + '" target="_blank" rel="noopener">guilford.com/beck15-materials</a>.' : '') + '</p></div>' +
        '<nav class="pn no-print" aria-label="Previous and next chapter">' + (prev ? '<a class="mini" href="#/c/' + prev.n + '"><span class="mini__k">Previous</span><span class="mini__t">' + esc(prev.n + '. ' + prev.title) + '</span></a>' : '<span></span>') +
          (next ? '<a class="mini mini--r" href="#/c/' + next.n + '"><span class="mini__k">Next</span><span class="mini__t">' + esc(next.n + '. ' + next.title) + '</span></a>' : after ? '<div class="mini mini--r mini--soon"><span class="mini__k">Coming next</span><span class="mini__t">' + esc(after.n + '. ' + after.title) + '</span></div>' : '') + '</nav>'), 'page--guide');
  };
  CA.guide = function (c, target) {
    startSpy(function (id) { var m = /^s-(s\d+)$/.exec(id); if (m) noteVisit(c, m[1]); });
    if (target) { goTo('s-' + target); if (byId(arr(c.sections), target)) noteVisit(c, target); }
  };

  /* ---------- High yield, with Hide key facts ---------- */
  function hyBar(ch) {
    return '<div class="hy-tools no-print"><label class="switch"><input type="checkbox" id="hy-hide"' + (store.get('hyHide', false) ? ' checked' : '') + '><span>Hide key facts</span></label>' + (ch ? '<label class="switch"><input type="checkbox" id="recall-on"' + (recallOn() ? ' checked' : '') + '><span>Recall first</span></label>' : '') + '<p class="muted">Each bold fact becomes a blank. Say it, then tap the blank to check.' + (ch ? ' Recall first asks you to write what you remember before the page opens.' : '') + '</p></div>';
  }
  function hyLi(c, x) { return '<li id="hy-' + c.n + '-' + (x.i + 1) + '">' + fmt(x.text) + pg(x.page) + '</li>'; }
  function hyApply(root) {
    var on = !!store.get('hyHide', false);
    each(root.querySelectorAll('.hy'), function (h) { h.classList.toggle('is-hidden', on); });
    each(root.querySelectorAll('.hy strong'), function (s) {
      s.classList.remove('is-open');
      if (on) { s.setAttribute('tabindex', '0'); s.setAttribute('role', 'button'); s.setAttribute('aria-label', 'Hidden fact, press to show'); }
      else { s.removeAttribute('tabindex'); s.removeAttribute('role'); s.removeAttribute('aria-label'); }
    });
  }
  function hyReveal(s) { var o = s.classList.toggle('is-open'); if (o) s.removeAttribute('aria-label'); else s.setAttribute('aria-label', 'Hidden fact, press to show'); }
  main.addEventListener('change', function (e) { if (e.target.id === 'hy-hide') { store.set('hyHide', e.target.checked); hyApply(main); } else if (e.target.id === 'recall-on') { if (e.target.checked) store.del('recallOff'); else store.set('recallOff', true); } });
  main.addEventListener('click', function (e) { var s = e.target.closest('.hy.is-hidden strong'); if (s) hyReveal(s); });
  main.addEventListener('keydown', function (e) { var s = (e.key === 'Enter' || e.key === ' ') && e.target.closest('.hy.is-hidden strong'); if (s) { e.preventDefault(); hyReveal(s); } });
  var RECALLED = {};   // chapters whose recall step was done in this visit to the app
  function recallOn() { return !store.get('recallOff', false); }
  function recallHTML(c) {
    return '<section class="card recall no-print" data-recall><p class="blk__t">Recall first</p><p class="muted">Before you look at the facts, write what you remember. Trying to recall, even when you miss, makes the facts stick better than rereading. Nothing you type here is saved.</p>' +
      arr(c.recall).map(function (r, i) {
        return '<div class="recall__q"><label class="lbl" for="rc-' + i + '">' + fmt(r.q) + '</label><textarea class="field ta" id="rc-' + i + '" rows="3"></textarea><details class="iv"><summary>What a good answer includes</summary><ul class="tight">' + arr(r.points).map(function (p) { return '<li>' + fmt(p) + '</li>'; }).join('') + '</ul></details></div>';
      }).join('') + '<p class="actions"><button type="button" class="btn btn--solid" data-act="recall-show" data-n="' + c.n + '">Show the high-yield page</button></p></section>';
  }
  CV.hy = function (c) {
    noteVisit(c);
    var gate = arr(c.recall).length && recallOn() && !RECALLED[c.n];
    return page(chHead(c, 'High yield: the must-know facts, book pages ' + rng(c.pages)) + toolbar(c, 'hy') + (gate ? recallHTML(c) : '') +
      '<div data-hy-body' + (gate ? ' hidden' : '') + '>' + hyBar(true) +
      '<div class="hy">' + hyTopics(c).map(function (g) { return '<section class="card hy__c"><h2>' + esc(g.topic) + '</h2><ul class="tight">' + g.items.map(function (x) { return hyLi(c, x); }).join('') + '</ul></section>'; }).join('') + '</div>' + pdfBox('hy', c.n) + '</div>');
  };
  CA.hy = function (c, target) { hyApply(main); if (target) { RECALLED[c.n] = 1; var g = find('[data-recall]', main), bd = find('[data-hy-body]', main); if (g) g.hidden = true; if (bd) bd.hidden = false; goTo('hy-' + c.n + '-' + target, true); } };
  TITLES['high-yield'] = 'High yield';
  VIEWS['high-yield'] = function () {
    return page(head('High yield', 'The must-know facts of every ready chapter on one page, with the book page.') + hyBar() + pdfBox('hy', 'all') +
      '<div class="hy">' + CH.map(function (c) {
        return '<section class="card hy__c"><h2><a href="#/c/' + c.n + '/hy">' + esc(chName(c)) + '</a></h2><ul class="tight">' + hyTopics(c).reduce(function (a, g) { return a.concat(g.items); }, []).map(function (x) { return hyLi(c, x); }).join('') + '</ul></section>';
      }).join('') + '</div>');
  };
  AFTER['high-yield'] = function () { hyApply(main); };

  /* ---------- PDFs (js/pdf.js and js/pdf-fonts.js, loaded the first time one is made) ---------- */
  function seg(name, opts, cur) { return '<div class="seg" role="radiogroup">' + opts.map(function (o) { return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"' + (o[0] === cur ? ' checked' : '') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div>'; }
  function pdfPrefs() { var p = store.get('pdfPrefs', null) || {}; return { paper: p.paper === 'letter' ? 'letter' : 'a4', mode: p.mode === 'blank' ? 'blank' : 'key' }; }
  function pdfBox(kind, n) {
    var p = pdfPrefs(), all = n === 'all';
    return '<section class="card pdf no-print" id="pdf"><p class="blk__t">' + (kind === 'hy' ? 'High-yield PDF' + (all ? ', all chapters' : '') : 'Tagalog sheet PDF') + '</p><p class="muted">' +
      (kind === 'hy' ? (all ? 'Every ready chapter in one file, each starting on a new page.' : 'A clean two-column sheet of this chapter.') + ' The worksheet leaves a line for every bold fact.' : 'Concepts, phrases and the worked example, marked as a draft for review.') + '</p><div class="pdf__row">' +
      '<div><p class="mini__k">Paper</p>' + seg('pdfPaper', [['a4', 'A4'], ['letter', 'Letter']], p.paper) + '</div>' + (kind === 'hy' ? '<div><p class="mini__k">Version</p>' + seg('pdfMode', [['key', 'Answer key'], ['blank', 'Fill-in worksheet']], p.mode) + '</div>' : '') +
      '</div><p class="actions"><button type="button" class="btn btn--solid" data-act="pdf" data-kind="' + kind + '" data-n="' + n + '">Create PDF</button> <span class="muted" role="status" data-pdf-msg></span></p></section>';
  }
  main.addEventListener('change', function (e) {
    if (e.target.name !== 'pdfPaper' && e.target.name !== 'pdfMode') return;
    var p = pdfPrefs(); p[e.target.name === 'pdfPaper' ? 'paper' : 'mode'] = e.target.value; store.set('pdfPrefs', p);
  });
  var pdfLoading = null;
  function loadPdf() {
    if (window.SP_PDF && window.SP_PDF_FONTS) return Promise.resolve(window.SP_PDF);
    if (pdfLoading) return pdfLoading;
    function add(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('could not load ' + src)); }; document.head.appendChild(s); }); }
    pdfLoading = add('js/pdf-fonts.js').then(function () { return add('js/pdf.js'); }).then(function () { return window.SP_PDF; });
    pdfLoading.catch(function () { pdfLoading = null; });
    return pdfLoading;
  }
  function pdfText(s) { return String(s == null ? '' : s).replace(/₱\s*/g, 'PHP ').replace(/✓/g, '•').replace(/\s+/g, ' ').trim(); }
  function pdfSpec(kind, n, p) {
    var list = n === 'all' ? CH : [chOf(n)], blank = kind === 'hy' && p.mode === 'blank';
    var spec = { paper: p.paper, blank: blank, footer: app.ATTRIBUTION, footer2: CITE + (kind === 'tl' ? ' Draft Tagalog, for review.' : ''), minPt: 8.5, maxPt: 10.5, title: kind === 'tl' ? 'Tagalog sheet, Chapter ' + n : 'High yield, ' + (n === 'all' ? 'all chapters' : 'Chapter ' + n) };
    if (n === 'all') spec.fontSize = 9.5; else spec.maxPages = 2;
    spec.chapters = list.map(function (c) {
      var o = { title: chName(c), source: ['Beck et al., Recovery-Oriented Cognitive Therapy (2021)', 'Book pages ' + c.pages] };
      if (kind === 'hy') {
        o.kicker = 'High-yield ' + (blank ? 'worksheet' : 'answer key'); o.running = chName(c) + ' (high yield)';
        o.topics = hyTopics(c).map(function (g) { return { topic: pdfText(g.topic), items: g.items.map(function (x) { return pdfText(x.text) + ' (p. ' + x.page + ')'; }) }; });
      } else {
        var x = c.tagalog, ex = x.example || {};
        o.kicker = 'Tagalog sheet · Draft Tagalog, for review'; o.title = pdfText(x.title); o.source = [chName(c)].concat(o.source); o.running = 'Chapter ' + c.n + ': Tagalog sheet (draft, for review)';
        o.topics = [
          { topic: 'Mga konsepto (concepts)', items: arr(x.concepts).map(function (y) { return pdfText('**' + y.tl + '** (' + y.en + '): ' + y.say); }) },
          { topic: 'Mga puwedeng sabihin (phrases)', items: arr(x.phrases).map(function (y) { return pdfText('**' + y.tl + '** ' + y.en + ' *(' + y.use + ')*'); }) },
          { topic: 'Halimbawa: ' + pdfText(ex.title), items: String(ex.tl || '').split(/\n+/).map(pdfText).filter(Boolean) },
          { topic: 'The same example in English', items: String(ex.en || '').split(/\n+/).map(pdfText).filter(Boolean) }
        ];
      }
      return o;
    });
    return spec;
  }
  function makePdf(btn) {
    var kind = btn.getAttribute('data-kind'), n = btn.getAttribute('data-n'), p = pdfPrefs(), msg = find('[data-pdf-msg]', btn.closest('.pdf'));
    btn.disabled = true; msg.textContent = 'Creating…';
    return loadPdf().then(function (P) {
      return P.generate(pdfSpec(kind, n, p)).then(function (r) {
        var name = 'CT-R-' + (n === 'all' ? 'all-chapters' : 'Ch' + n) + (kind === 'tl' ? '-Tagalog' : '-high-yield' + (p.mode === 'blank' ? '-worksheet' : '')) + '.pdf';
        P.save(r.blob, name);
        msg.textContent = 'Saved ' + name + ' (' + plural(r.pages, 'page') + '). Look in your downloads.';
      });
    }).catch(function (e) { msg.textContent = 'The PDF could not be made (' + ((e && e.message) || 'unknown error') + '). Please try again.'; }).then(function () { btn.disabled = false; });
  }

  /* ---------- Flashcards ---------- */
  var FC = null;
  function tagBar() { var cur = fcTag(); return '<div class="filters no-print" role="group" aria-label="Kind of card">' + TAGS.map(function (x) { return '<button type="button" class="filter" data-act="fc-tag" data-v="' + x[0] + '" aria-pressed="' + (cur === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function fcStart(scope, mode, first) {
    var tag = fcTag(), cs = deck(scope, tag), q;
    if (mode === 'all') q = shuffle(cs);
    else q = shuffle(cs.filter(function (c) { return isDue(c.id); })).concat(cs.filter(function (c) { return !SRS[c.id]; }).slice(0, Math.max(0, NEW_PER_DAY - newSeenToday())));
    var one = first && byId(CARDS, first);
    if (one) q = [one].concat(q.filter(function (c) { return c !== one && c.id !== one.id; }));
    FC = { scope: scope, mode: mode || '', queue: q, i: 0, flipped: false, done: 0, total: q.length };
  }
  function fcPaint() {
    var bx = document.getElementById('fc'); if (!bx || !FC) return;
    if (FC.i >= FC.queue.length) {
      var k = counts(FC.scope, fcTag()), base = FC.scope === 'all' ? '#/review' : '#/c/' + FC.scope;
      bx.innerHTML = '<div class="result-card"><h2>' + (FC.done ? 'Session finished' : 'Nothing due right now') + '</h2><p>' + (FC.done ? 'You reviewed ' + plural(FC.done, 'card') + '. ' : '') + k.learned + ' of ' + k.total + ' cards learned.' + (k.fresh && !k.newNow ? ' You have met today’s ' + NEW_PER_DAY + ' new cards; more come tomorrow.' : '') + '</p>' +
        '<p class="actions"><a class="btn' + (FC.done ? '' : ' btn--solid') + '" href="' + (FC.scope === 'all' ? '#/review/all' : base + '/cards/all') + '" data-act="again">Go through every card</a> ' + (FC.scope === 'all' ? '<a class="btn" href="#/review">Back to Review</a>' : '<a class="btn" href="#/c/' + FC.scope + '/quiz">Take the quiz</a>') + '</p></div>';
      return;
    }
    var c = FC.queue[FC.i], s = SRS[c.id];
    bx.innerHTML = '<div class="tally"><span>' + (FC.i + 1) + ' / ' + FC.queue.length + '</span><div class="tally__bar"><span class="tally__known" style="width:' + pct(FC.i, FC.queue.length) + '%"></span></div></div>' +
      '<div class="fcard' + (FC.flipped ? ' is-flipped' : '') + '"' + (FC.flipped ? '' : ' data-act="fc-flip" tabindex="0" role="button" aria-label="Show answer"') + '><div class="fcard__top"><span class="fcard__tag">Ch. ' + c.ch + ' · ' + esc((TAGS.filter(function (x) { return x[0] === c.tag; })[0] || ['', 'Card'])[1]) + '</span><span>' + (s ? 'Seen before' : 'New') + '</span></div>' +
      '<p class="fcard__q">' + fmt(c.q) + '</p>' + (FC.flipped ? '<div class="fcard__a" role="status"><p>' + fmt(c.a) + pg(c.page) + '</p></div>' : '<p class="fcard__hint">Say the answer, then tap to check.</p>') + '</div>' +
      (FC.flipped ? '<div class="rate">' + [[1, 'Again'], [2, 'Hard'], [3, 'Good'], [4, 'Easy']].map(function (r) {
        return '<button type="button" class="btn rate__b rate__b--' + r[0] + '" data-act="fc-rate" data-g="' + r[0] + '"><span>' + r[1] + '</span><small>' + ivLabel(srsNext(s, r[0]).i) + '</small></button>';
      }).join('') + '</div>' : '<p class="actions"><button type="button" class="btn btn--solid" data-act="fc-flip">Show answer</button></p>') +
      '<p class="kbd-help"><kbd>Space</kbd> show answer · <kbd>1</kbd> to <kbd>4</kbd> rate</p>';
  }
  function fcFlip() { if (!FC || FC.flipped || FC.i >= FC.queue.length) return; FC.flipped = true; fcPaint(); var b = find('.rate__b--3', main); if (b) b.focus({ preventScroll: true }); }
  function fcRate(g) {
    if (!FC || !FC.flipped) return;
    var c = FC.queue[FC.i];
    if (!SRS[c.id]) store.set('newToday', { day: today(), n: newSeenToday() + 1 });
    SRS[c.id] = srsNext(SRS[c.id], g); store.set('srs', SRS);
    if (g === 1) FC.queue.push(c);
    FC.done++; FC.i++; FC.flipped = false; fcPaint();
    var f = find('.fcard', main); if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) {
    if (!FC || !document.getElementById('fc') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    if (!FC.flipped && (e.key === ' ' || (e.key === 'Enter' && e.target.matches && e.target.matches('.fcard')))) {
      if (e.target.closest && e.target.closest('a, button:not([data-act="fc-flip"])')) return;
      e.preventDefault(); fcFlip();
    } else if (/^[1-4]$/.test(e.key) && FC.flipped) { e.preventDefault(); fcRate(Number(e.key)); }
  });
  TITLES.review = 'Review';
  VIEWS.review = function (mode) {
    if (mode === 'go' || mode === 'all') { fcStart('all', mode === 'all' ? 'all' : ''); return page(head(mode === 'all' ? 'Every card' : 'Daily review', mode === 'all' ? 'All ready chapters, shuffled.' : 'Cards that are due, then up to ' + NEW_PER_DAY + ' new ones.', ['#/review', 'Review']) + tagBar() + '<div id="fc"></div>', 'page--col'); }
    var k = counts('all', fcTag()), n = k.due + k.newNow;
    return page(head('Review', 'Spaced repetition: cards you find hard come back sooner. Up to ' + NEW_PER_DAY + ' new cards a day.') +
      '<div class="card today"><div><p class="mini__k">Today</p><p class="today__n">' + plural(n, 'card') + '</p><p class="muted">' + k.due + ' due · ' + k.newNow + ' new · ' + k.learned + ' of ' + k.total + ' learned</p></div>' + (n ? '<a class="btn btn--solid" href="#/review/go">Start review</a>' : '<a class="btn" href="#/review/all">Go through every card</a>') + '</div>' + tagBar() +
      '<h2>By chapter</h2><div class="stack">' + CH.map(function (c) { var x = counts(c.n, fcTag()); return '<a class="row row--sm" href="#/c/' + c.n + '/cards"><span class="row__n">' + c.n + '</span><span><h3>' + esc(c.title) + '</h3><p class="row__meta">' + x.due + ' due · ' + x.fresh + ' new · ' + x.learned + ' of ' + x.total + ' learned</p></span></a>'; }).join('') + '</div>', 'page--col');
  };
  AFTER.review = fcPaint;
  CV.cards = function (c, x) {
    noteVisit(c); fcStart(c.n, x === 'all' ? 'all' : '', x && x !== 'all' ? x : '');
    return page(chHead(c, x === 'all' ? 'Every flashcard in this chapter, shuffled' : 'Flashcards: due cards first, then new ones') + toolbar(c, 'cards') + '<div class="col">' + tagBar() + '<div id="fc"></div></div>');
  };
  CA.cards = fcPaint;

  /* ---------- Quiz engine: chapter, mixed, mistakes, pre-test and post-test ---------- */
  var MCQ = null, CONF = [['g', 'Guessed'], ['u', 'Unsure'], ['s', 'Sure']];
  function mcqStart(cfg) {   // cfg: { items, mode: 'quiz' | 'mistakes' | 'pre' | 'post', done(right, total) -> html }
    MCQ = { cfg: cfg, queue: cfg.items.map(function (it) { return { it: it, order: shuffle([0, 1, 2, 3].slice(0, it.options.length)) }; }), i: 0, right: 0, picked: null, conf: '', missed: [], sureMiss: 0 };
  }
  function secLink(it) { var c = chOf(it.ch), s = c && sectionFor(c, it); return s ? { href: '#/c/' + c.n + '/guide/' + s.id, title: s.title } : null; }
  function mcqPaint() {
    var bx = document.getElementById('mcq'); if (!bx || !MCQ) return;
    var cfg = MCQ.cfg, total = MCQ.queue.length, pre = cfg.mode === 'pre';
    if (!total) { bx.innerHTML = '<div class="empty"><h2>Nothing here</h2><p>There are no questions in this set.</p></div>'; return; }
    if (MCQ.i >= total) { bx.innerHTML = '<div class="result-card" role="status"><h2>' + MCQ.right + ' of ' + total + ' right (' + pct(MCQ.right, total) + '%)</h2>' + (MCQ.sureMiss ? '<p><strong>' + plural(MCQ.sureMiss, 'answer') + ' you were sure of ' + (MCQ.sureMiss === 1 ? 'was' : 'were') + ' wrong.</strong> Reread those first: a confident miss is a misconception.</p>' : '') + cfg.end + '</div>'; return; }
    var cur = MCQ.queue[MCQ.i], it = cur.it, shown = MCQ.picked !== null && !pre;
    var cf = '<div class="conf" role="group" aria-label="How sure are you? Optional"><span class="conf__l">How sure are you? <small>Optional</small></span>' + CONF.map(function (x) { return '<button type="button" class="filter" data-act="mcq-conf" data-c="' + x[0] + '" aria-pressed="' + (MCQ.conf === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    bx.innerHTML = '<div class="tally"><span>' + (MCQ.i + 1) + ' / ' + total + '</span><div class="tally__bar"><span class="tally__known" style="width:' + pct(MCQ.i, total) + '%"></span></div></div>' +
      '<div class="q-card"><p class="q-card__tag">Chapter ' + it.ch + '</p><p class="q-card__q">' + fmt(it.q) + '</p>' + (shown || pre ? '' : cf) + '<div class="opts">' + cur.order.map(function (oi, pos) {
        var cls = shown ? (oi === it.answer ? ' is-correct' : oi === MCQ.picked ? ' is-wrong' : '') : oi === MCQ.picked ? ' is-picked' : '', no = shown && oi !== it.answer ? it.whyNot[oi] : '';
        return '<button type="button" class="opt' + cls + '" data-act="mcq-pick" data-o="' + oi + '"' + (shown ? ' disabled' : '') + (pre ? ' aria-pressed="' + (oi === MCQ.picked) + '"' : '') + '><span class="opt__k">' + 'ABCD'.charAt(pos) + '</span><span>' + fmt(it.options[oi]) + (no ? '<small class="opt__no">' + fmt(no) + '</small>' : '') + '</span></button>';
      }).join('') + '</div>' + (shown ? whyHTML(it) : '') + '</div>' +
      (MCQ.picked !== null ? '<p class="actions"><button type="button" class="btn btn--solid" data-act="mcq-next">' + (MCQ.i + 1 >= total ? 'See result' : 'Next question') + '</button></p>' : pre ? '<p class="muted">No answers are shown in the pre-test. Choose what you would do now.</p>' : '');
    if (shown) { var w = find('.why', bx), nb = find('[data-act="mcq-next"]', bx); if (nb) nb.focus({ preventScroll: true }); if (w && w.getBoundingClientRect().bottom > window.innerHeight - 90) w.scrollIntoView({ block: 'center' }); }
  }
  function whyHTML(it) {
    var ok = MCQ.picked === it.answer, sl = secLink(it), note = '';
    if (MCQ.conf === 's' && !ok) note = '<p class="conf-note is-warn"><strong>Confident miss.</strong> You were sure, so reread this part of the guide.</p>';
    else if (ok && (MCQ.conf === 'g' || MCQ.conf === 'u')) note = '<p class="conf-note">Right, but you were ' + (MCQ.conf === 'g' ? 'guessing' : 'unsure') + '. Read the reason once more.</p>';
    return '<div class="why" role="status"><p class="verdict ' + (ok ? 'is-right">Correct' : 'is-wrong">Not quite') + '</p>' + note + '<p>' + fmt(it.why || '') + pg(it.page) + '</p>' + (sl ? '<p class="why__go"><a href="' + sl.href + '">Read “' + esc(sl.title) + '” in the guide</a></p>' : '') + '</div>';
  }
  function mcqPick(oi) {
    if (!MCQ || MCQ.i >= MCQ.queue.length) return;
    var pre = MCQ.cfg.mode === 'pre', it = MCQ.queue[MCQ.i].it, ok = oi === it.answer;
    if (pre) { MCQ.picked = oi; mcqPaint(); var nb = find('[data-act="mcq-next"]', main); if (nb) nb.scrollIntoView({ block: 'nearest' }); return; }
    if (MCQ.picked !== null) return;
    MCQ.picked = oi;
    if (ok) MCQ.right++; else { MCQ.missed.push(it); if (MCQ.conf === 's') MCQ.sureMiss++; }
    var s = qStats(), v = s[it.id] || [0, 0]; v[ok ? 0 : 1]++; s[it.id] = v; store.set('st:quiz', s);
    if (MCQ.conf) { var cs = store.get('conf', null) || {}, w = cs[MCQ.conf] || [0, 0]; w[ok ? 0 : 1]++; cs[MCQ.conf] = w; store.set('conf', cs); }
    var m = misses();
    if (ok) delete m[it.id]; else m[it.id] = { n: ((m[it.id] || {}).n || 0) + 1, t: today(), sure: MCQ.conf === 's' ? 1 : 0 };
    store.set('mistakes', m);
    mcqPaint();
  }
  function mcqNext() {
    if (!MCQ || MCQ.picked === null) return;
    var it = MCQ.queue[MCQ.i].it;
    if (MCQ.cfg.mode === 'pre') { if (MCQ.picked === it.answer) MCQ.right++; else MCQ.missed.push(it); }
    MCQ.i++; MCQ.picked = null; MCQ.conf = '';
    if (MCQ.i >= MCQ.queue.length) MCQ.cfg.end = MCQ.cfg.done(MCQ.right, MCQ.queue.length);
    mcqPaint(); window.scrollTo(0, 0);
    var f = find('.opt, .result-card a', main); if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) {
    if (!MCQ || !document.getElementById('mcq') || e.ctrlKey || e.metaKey || e.altKey || !/^[a-d]$/i.test(e.key)) return;
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    var q = MCQ.queue[MCQ.i], k = 'abcd'.indexOf(e.key.toLowerCase());
    if (q && q.order[k] !== undefined && (MCQ.picked === null || MCQ.cfg.mode === 'pre')) { e.preventDefault(); mcqPick(q.order[k]); }
  });
  function pickRound(items, n) {   // questions not yet answered right come first
    var s = qStats(), ok = function (it) { return s[it.id] && s[it.id][0] > 0; };
    return shuffle(shuffle(items.filter(function (it) { return !ok(it); })).concat(shuffle(items.filter(ok))).slice(0, n));
  }
  function startQuiz(scope, first) {
    var qs = scope === 'all' ? QUIZ : chQuiz(scope), items = pickRound(qs, 10), one = first && byId(qs, first);
    if (one) items = [one].concat(items.filter(function (x) { return x.id !== one.id; })).slice(0, 10);
    mcqStart({ items: items, mode: 'quiz', done: function (r, n) {
      setBest(scope, pct(r, n));
      var m = missedQs().length;
      return '<p>' + rightCount(qs) + ' of ' + qs.length + ' questions in this set answered right so far.' + (MCQ.missed.length ? ' The ones you missed are in Mistakes.' : '') + '</p><p class="actions"><a class="btn btn--solid" href="' + (scope === 'all' ? '#/quiz/all' : '#/c/' + scope + '/quiz') + '" data-act="again">New round</a> ' + (m ? '<a class="btn" href="#/mistakes">Mistakes (' + m + ')</a> ' : '') + (scope === 'all' ? '<a class="btn" href="#/quiz">All quizzes</a>' : '<a class="btn" href="#/c/' + scope + '">Back to the guide</a>') + '</p>';
    } });
  }
  TITLES.quiz = 'Quiz';
  VIEWS.quiz = function (scope) {
    if (scope === 'all') { startQuiz('all'); return page(head('Mixed quiz', 'Ten questions from every ready chapter.', ['#/quiz', 'Quiz']) + '<div id="mcq"></div>', 'page--col'); }
    var m = missedQs().length, b = best('all'), cf = store.get('conf', null) || {}, s = cf.s;
    return page(head('Quiz', 'Single-best-answer questions, ten a round. Ones you have not yet got right come first, and every option is explained.') +
      '<div class="stack"><a class="row row--sm" href="#/quiz/all"><span class="row__n">' + icon('quiz') + '</span><span><h3>Mixed quiz</h3><p class="row__meta">' + rightCount(QUIZ) + ' of ' + QUIZ.length + ' answered right' + (b === undefined ? '' : ' · best ' + b + '%') + '</p></span></a>' +
      '<a class="row row--sm" href="#/mistakes"><span class="row__n">' + icon('redo') + '</span><span><h3>Mistakes</h3><p class="row__meta">' + (m ? plural(m, 'question') + ' to get right' : 'Nothing to fix') + '</p></span></a></div>' +
      (s && s[0] + s[1] >= 5 ? '<p class="muted">When you said you were sure, you were right ' + pct(s[0], s[0] + s[1]) + '% of the time.</p>' : '') +
      '<h2>By chapter</h2><div class="stack">' + CH.map(function (c) { var qs = chQuiz(c.n), x = best(c.n); return '<a class="row row--sm" href="#/c/' + c.n + '/quiz"><span class="row__n">' + c.n + '</span><span><h3>' + esc(c.title) + '</h3><p class="row__meta">' + rightCount(qs) + ' of ' + qs.length + ' answered right' + (x === undefined ? '' : ' · best ' + x + '%') + '</p></span></a>'; }).join('') + '</div>', 'page--col');
  };
  AFTER.quiz = mcqPaint;
  CV.quiz = function (c, first) { noteVisit(c); startQuiz(c.n, first); return page(chHead(c, 'Quiz: ten questions a round') + toolbar(c, 'quiz') + '<div class="col"><div id="mcq"></div></div>'); };
  CA.quiz = mcqPaint;
  TITLES.mistakes = 'Mistakes';
  VIEWS.mistakes = function (go) {
    var qs = missedQs(), m = misses();
    if (go === 'go' && qs.length) {
      mcqStart({ items: shuffle(qs).slice(0, 10), mode: 'mistakes', done: function () { var left = missedQs().length; return '<p>' + (left ? plural(left, 'question') + ' still in Mistakes.' : 'Your Mistakes pile is empty.') + '</p><p class="actions">' + (left ? '<a class="btn btn--solid" href="#/mistakes/go" data-act="again">Go again</a> ' : '') + '<a class="btn" href="#/quiz">All quizzes</a></p>'; } });
      return page(head('Mistakes', 'Answer a question right and it leaves the pile.', ['#/mistakes', 'Mistakes']) + '<div id="mcq"></div>', 'page--col');
    }
    MCQ = null;
    qs = qs.slice().sort(function (a, b) { return (m[b.id].sure || 0) - (m[a.id].sure || 0); });   // confident misses first
    return page(head('Mistakes', 'Quiz and post-test questions you got wrong, with the ones you were sure of first. A question leaves the pile when you answer it right.', ['#/quiz', 'Quiz']) +
      (qs.length ? '<p class="actions"><a class="btn btn--solid" href="#/mistakes/go">Practise ' + (qs.length > 10 ? 'ten of ' : '') + plural(qs.length, 'question') + '</a></p><div>' + qs.map(function (q) {
        var sl = secLink(q);
        return '<details class="iv"><summary>' + fmt(q.q) + ' <span class="pg">Ch. ' + q.ch + (m[q.id].n > 1 ? ', missed ' + m[q.id].n + ' times' : '') + (m[q.id].sure ? ', you were sure' : '') + '</span></summary><p><strong>' + fmt(q.options[q.answer]) + '.</strong> ' + fmt(q.why) + pg(q.page) + '</p>' + (sl ? '<p><a href="' + sl.href + '">Read “' + esc(sl.title) + '” in the guide</a></p>' : '') + '</details>';
      }).join('') + '</div>' : '<div class="empty"><h2>Nothing to fix</h2><p>Questions you miss in a quiz or a post-test will wait for you here.</p><p><a class="btn btn--solid" href="#/quiz">Take a quiz</a></p></div>'), 'page--col');
  };
  AFTER.mistakes = mcqPaint;

  /* Pre-test and post-test: the same eight questions, spread evenly over the chapter's bank */
  function preQs(c) { var pool = chQuiz(c.n), n = Math.min(8, pool.length), out = []; for (var i = 0; i < n; i++) out.push(pool[Math.floor(i * pool.length / n)]); return out; }
  function prepostView(kind) {
    return function (c) {
      noteVisit(c);
      mcqStart({ items: preQs(c), mode: kind, done: function (r, n) {
        var all = store.get('prepost', null) || {}, pp = all[c.n] || {}; pp[kind] = { s: r, t: n, d: today() }; all[c.n] = pp; store.set('prepost', all);
        var look = {}, list = MCQ.missed.map(secLink).filter(function (x) { if (!x || look[x.href]) return false; look[x.href] = 1; return true; });
        var d = kind === 'post' && pp.pre ? pct(r, n) - pct(pp.pre.s, pp.pre.t) : null;
        return (d === null ? '' : '<p><strong>Pre-test ' + pct(pp.pre.s, pp.pre.t) + '%, post-test ' + pct(r, n) + '%: ' + (d > 0 ? 'up ' + d : d < 0 ? 'down ' + (-d) : 'no change') + (d ? ' points' : '') + '.</strong></p>') +
          (list.length ? '<p>' + (kind === 'pre' ? 'Look out for these sections as you read:' : 'Go back to:') + '</p><ul class="tight">' + list.map(function (x) { return '<li><a href="' + x.href + '">' + esc(x.title) + '</a></li>'; }).join('') + '</ul>' : '<p>You got every question right.</p>') +
          '<p class="actions"><a class="btn btn--solid" href="#/c/' + c.n + '">' + (kind === 'pre' ? 'Start reading' : 'Back to the guide') + '</a>' + (kind === 'post' && MCQ.missed.length ? ' <a class="btn" href="#/mistakes">Mistakes</a>' : '') + '</p>';
      } });
      return page(chHead(c, kind === 'pre' ? 'Pre-test: see what you already know before you read' : 'Post-test: the same questions, now that you have read') + '<div class="col"><div id="mcq"></div></div>');
    };
  }
  CV.pre = prepostView('pre'); CV.post = prepostView('post'); CA.pre = CA.post = mcqPaint;

  /* ---------- Chapter filter shared by glossary, tips and skills ---------- */
  var FILTER = {};
  function chFilter(key) { var cur = FILTER[key] || 0; return '<div class="filters" role="group" aria-label="Chapter"><button type="button" class="filter" data-act="ch-filter" data-k="' + key + '" data-v="0" aria-pressed="' + !cur + '">All chapters</button>' + CH.map(function (c) { return '<button type="button" class="filter" data-act="ch-filter" data-k="' + key + '" data-v="' + c.n + '" aria-pressed="' + (cur === c.n) + '" title="' + esc(c.title) + '">Ch. ' + c.n + '</button>'; }).join('') + '</div>'; }

  /* ---------- Glossary ---------- */
  TITLES.glossary = 'Glossary';
  VIEWS.glossary = function (term) {
    var f = FILTER.gloss || 0, q = term || '';
    var list = GLOSS.filter(function (g) { return !f || g.uses.some(function (u) { return u.ch === f; }); });
    return page(head('Glossary', plural(GLOSS.length, 'term') + ', explained as the book uses them. In a guide, tap any dotted word to see its meaning.') +
      '<p><label class="lbl" for="gl-q">Find a term</label><input class="field" id="gl-q" type="search" autocomplete="off" placeholder="Type part of a term" value="' + esc(q) + '"></p>' + chFilter('gloss') +
      '<p class="muted" id="gl-n" role="status"></p><dl class="gloss">' + list.map(function (g) {
        var u = (f && g.uses.filter(function (x) { return x.ch === f; })[0]) || g.uses[0];
        return '<div class="gloss__i" data-t="' + esc((g.term + ' ' + u.def).toLowerCase()) + '"><dt>' + esc(g.term) + '</dt><dd>' + fmt(u.def) + ' ' + g.uses.map(function (x) { return '<a class="pg" href="#/c/' + x.ch + '">Ch. ' + x.ch + ', p.&nbsp;' + esc(x.page) + '</a>'; }).join(' ') + '</dd></div>';
      }).join('') + '</dl>', 'page--col');
  };
  AFTER.glossary = function () {
    var q = document.getElementById('gl-q'), items = main.querySelectorAll('.gloss__i'), n = document.getElementById('gl-n'); if (!q) return;
    function run() { var v = q.value.trim().toLowerCase(), k = 0; each(items, function (it) { it.hidden = !!v && it.getAttribute('data-t').indexOf(v) < 0; if (!it.hidden) k++; }); n.textContent = k ? plural(k, 'term') : 'No term matches. Try a shorter word.'; }
    q.addEventListener('input', run); run();
  };

  /* ---------- Clinical tips, clients, skills ---------- */
  function tipToday() { return TIPS.length ? TIPS[today() % TIPS.length] : null; }
  TITLES.tips = 'Clinical tips';
  VIEWS.tips = function (id) {
    var f = FILTER.tips || 0, tp = tipToday(), list = TIPS.filter(function (x) { return !f || x.ch === f; });
    if (id && !list.some(function (x) { return x.id === id; })) list = TIPS;
    return page(head('Clinical tips', 'Short practical advice from the book’s tip boxes, in the app’s own words.') +
      (tp && !f && !id ? '<div class="callout callout--good"><p class="callout__title">Tip of the day: ' + esc(tp.title) + '</p><p>' + fmt(tp.text) + pg(tp.page) + '</p></div>' : '') + chFilter('tips') +
      (list.length ? '<div class="tipgrid">' + list.map(function (x) { return tipCard(x, true); }).join('') + '</div>' : '<div class="empty"><h2>No tip boxes in this chapter</h2><p>The book has none here. Choose another chapter.</p></div>'));
  };
  AFTER.tips = function (id) { if (id) goTo('tip-' + id, true); };
  TITLES.clients = 'People in the book';
  VIEWS.clients = function (who) {
    var by = {}, names = [];
    CH.forEach(function (c) { arr(c.cases).forEach(function (v) { var k = String(v.who).split(/[ ,(]/)[0]; if (!by[k]) { by[k] = []; names.push(k); } by[k].push([v, c.n]); }); });
    names.sort(function (a, b) { return by[b].length - by[a].length; });
    if (names.indexOf(who) < 0) who = names[0];
    var cur = 0;
    return page(head('People in the book', 'Follow the individuals the book describes, in chapter order. Names and stories are the book’s, retold in the app’s own words.') +
      '<div class="filters" role="group" aria-label="Person">' + names.map(function (k) { return '<a class="filter" href="#/clients/' + k + '"' + (k === who ? ' aria-current="page"' : '') + '>' + esc(k) + ' (' + by[k].length + ')</a>'; }).join('') + '</div>' +
      '<div class="stack">' + arr(by[who]).map(function (x) { var h = x[1] !== cur ? '<h2>' + esc(chName(chOf(x[1]))) + '</h2>' : ''; cur = x[1]; return h + caseCard(x[0], x[1]); }).join('') + '</div>', 'page--col');
  };
  TITLES.skills = 'Can you do this?';
  VIEWS.skills = function () {
    var n = 0, t = 0; CH.forEach(function (c) { n += skillCount(c); t += arr(c.skills).length; });
    return page(head('Can you do this?', 'Every skill checklist in one place. Tick a skill once you have tried it, not only read about it.') + '<div class="ch-prog"><p class="row__meta" data-sk-n>' + n + ' of ' + t + ' skills ticked</p></div>' +
      CH.map(function (c) { return '<h2><a href="#/c/' + c.n + '/guide/x-skills">' + esc(chName(c)) + '</a></h2>' + skillsHTML(c); }).join(''), 'page--col');
  };

  /* ---------- Tagalog ---------- */
  function draft() { return '<div class="callout callout--caution"><p class="callout__title">' + DRAFT + '</p><p>Use it for practice, and adjust the wording to the person in front of you.</p></div>'; }
  TITLES.tagalog = 'Tagalog';
  VIEWS.tagalog = function () {
    var all = []; CH.forEach(function (c) { arr((c.tagalog || {}).concepts).forEach(function (x, i) { all.push({ x: x, n: c.n, i: i }); }); });
    return page(head('Tagalog', 'Explain CT-R to individuals and families in Tagalog: the concepts, what to say, and a worked example for each chapter.') + draft() +
      '<div class="stack">' + CH.filter(function (c) { return c.tagalog; }).map(function (c) { return '<a class="row row--sm" href="#/c/' + c.n + '/tagalog"><span class="row__n">' + c.n + '</span><span><h3 lang="fil">' + esc(c.tagalog.title) + '</h3><p class="row__meta">' + esc(c.title) + ' · ' + plural(arr(c.tagalog.concepts).length, 'concept') + ', ' + plural(arr(c.tagalog.phrases).length, 'phrase') + '</p></span></a>'; }).join('') + '</div>' +
      '<h2>All concepts</h2><p><label class="lbl" for="gl-q">Find a concept, in Tagalog or English</label><input class="field" id="gl-q" type="search" autocomplete="off" placeholder="Type part of a word"></p><p class="muted" id="gl-n" role="status"></p><dl class="gloss">' +
      all.map(function (o) { return '<div class="gloss__i" data-t="' + esc((o.x.tl + ' ' + o.x.en + ' ' + o.x.say).toLowerCase()) + '"><dt lang="fil">' + esc(o.x.tl) + '</dt><dd>' + esc(o.x.en) + ' <a class="pg" href="#/c/' + o.n + '/tagalog/' + (o.i + 1) + '">Ch. ' + o.n + '</a></dd></div>'; }).join('') + '</dl>', 'page--col');
  };
  AFTER.tagalog = AFTER.glossary;
  CV.tagalog = function (c) {
    var x = c.tagalog; if (!x) return app.missingView();
    noteVisit(c);
    return page(chHead(c, 'Tagalog: ' + x.title) + toolbar(c, 'tagalog') + '<div class="col">' + draft() +
      '<h2>Concepts</h2><div class="stack">' + arr(x.concepts).map(function (y, i) { return '<div class="card tl2" id="tl-' + (i + 1) + '"><p class="tl2__tl" lang="fil">' + esc(y.tl) + '</p><p class="tl2__en">' + esc(y.en) + '</p><p class="tl2__say" lang="fil">' + fmt(y.say) + '</p></div>'; }).join('') + '</div>' +
      '<h2>What to say</h2><div class="stack">' + arr(x.phrases).map(function (y) { return '<div class="card tl2"><p class="card__k">' + esc(y.use) + '</p><p class="tl2__tl" lang="fil">' + fmt(y.tl) + '</p><p class="tl2__en">' + fmt(y.en) + '</p></div>'; }).join('') + '</div>' +
      (x.example ? '<h2>Worked example</h2><div class="card"><p class="blk__t" lang="fil">' + esc(x.example.title) + '</p><p class="card__k">Tagalog</p><div class="dlg" lang="fil">' + lines(x.example.tl) + '</div><p class="card__k">English</p><div class="dlg">' + lines(x.example.en) + '</div></div>' : '') + pdfBox('tl', c.n) + '</div>');
  };
  CA.tagalog = function (c, target) { if (target) goTo('tl-' + target, true); };

  /* ---------- Present (js/present.js draws the slides) ---------- */
  var view = { key: null, cleanup: null };
  CV.present = function () { return '<div class="wrap page"><p class="muted">Opening the slides…</p></div>'; };
  CA.present = function (c, at) {
    var R = window.SP && window.SP.chapterRoutes;
    if (R && R.present) R.present(presentChapter(c.n), at || ''); else view.key = 'missing';   // present.js re-opens the page once it has loaded
  };
  function presentBlock(b) {   // this app's blocks in the shape the shared slide engine reads
    if (b.t === 'p') return { type: 'p', text: b.text };
    if (b.t === 'list') return { type: 'list', title: b.title, items: b.items };
    if (b.t === 'steps') return { type: 'steps', title: b.title, items: b.items };
    if (b.t === 'table') return { type: 'table', caption: b.title, head: b.head, rows: b.rows };
    if (b.t === 'example') return { type: 'case', title: 'Example' + (b.title ? ': ' + b.title : ''), text: b.text };
    return { type: 'callout', kind: b.t === 'key' ? 'key' : b.t === 'caution' ? 'caution' : 'note', title: b.t === 'key' ? 'Remember' : b.title || (b.t === 'caution' ? 'Watch out' : 'Note'), text: b.text };
  }
  function presentChapter(id) {
    var c = chOf(id); if (!c) return null;
    if (c._pm) return c._pm;
    var checks = {}; arr(c.sections).forEach(function (s) { checks[s.id] = arr(s.checks); });
    var o = { id: String(c.n), number: c.n, title: c.title, short: c.short, pages: c.pages,
      guide: { intro: c.strapline, objectives: c.objectives, parts: [{ title: 'In this chapter', sections: arr(c.sections).map(function (s) { return { id: s.id, title: s.title, pages: s.pages, blocks: arr(s.blocks).map(presentBlock) }; }) }] },
      highYield: hyTopics(c).map(function (g) { return { topic: g.topic, items: g.items.map(function (x) { return x.text; }) }; }),
      cases: arr(c.quiz).map(function (q) { return { q: q.q, choices: q.options, answer: q.answer, why: q.why, tag: 'What would you do?' }; }), learning: { checks: checks } };
    Object.defineProperty(c, '_pm', { value: o });
    return o;
  }
  function slideBlock(b) {
    if (b.type === 'callout') return box(b.kind === 'note' ? 'box' : b.kind, b.title, '<p>' + fmt(b.text) + '</p>');
    if (b.type === 'table') return tableHTML({ title: b.caption, head: b.head, rows: b.rows });
    if (b.type === 'list') return '<ul>' + arr(b.items).map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul>';
    if (b.type === 'steps') return '<ol class="steps">' + arr(b.items).map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ol>';
    return b.text ? '<p>' + fmt(b.text) + '</p>' : '';
  }
  window.SP = window.SP || {};
  window.SP._app = {
    store: store, esc: esc, fmt: function (s) { return fmt(s); }, plain: plain, plural: plural, LETTERS: 'ABCD', main: main, view: view, route: app.route,
    setView: function (key, html) { view.key = key; main.innerHTML = html; },
    APP: app.META.short || app.APP_NAME, BOOK: 'Beck et al., Recovery-Oriented Cognitive Therapy (2021)', ATTRIBUTION: app.ATTRIBUTION, blockHTML: slideBlock, chapter: presentChapter,
    chapterOf: chOf, hyTopics: hyTopics, arr: arr,
    present: { sub: true, short: ['callout:key', 'steps'], standard: ['callout:key', 'steps', 'list', 'table', 'case', 'callout:caution', 'callout:note'],
      foot: 'Study aid in the app’s own words, paraphrased from the book. Check the book page before you quote it.', end: 'An independent study aid. Not affiliated with or endorsed by the author, Guilford Press or the Beck Institute.' }
  };

  /* ---------- Listen: js/listen.js fills these slots when the shared player has loaded ---------- */
  function paintListen() {
    var A = window.SP._app;
    each(main.querySelectorAll('[data-listen-slot]'), function (s) { var k = s.getAttribute('data-listen-slot').split('/'); s.innerHTML = A.listenBtn ? A.listenBtn(k[0], k[1]) : ''; });
  }
  window.SP._app.paintListen = paintListen;

  /* ---------- one click handler for everything above ---------- */
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null; if (!b) return;
    var a = b.getAttribute('data-act'), n, c, on, m;
    if (a === 'fc-flip') fcFlip();
    else if (a === 'fc-rate') fcRate(Number(b.getAttribute('data-g')));
    else if (a === 'fc-tag') { store.set('fcTag', b.getAttribute('data-v')); app.route({ keepScroll: true }); }
    else if (a === 'mcq-pick') mcqPick(Number(b.getAttribute('data-o')));
    else if (a === 'mcq-next') mcqNext();
    else if (a === 'mcq-conf') { MCQ.conf = MCQ.conf === b.getAttribute('data-c') ? '' : b.getAttribute('data-c'); each(main.querySelectorAll('[data-act="mcq-conf"]'), function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-c') === MCQ.conf)); }); }
    else if (a === 'again') { if (b.getAttribute('href') === location.hash) { e.preventDefault(); app.route(); } }
    else if (a === 'pdf') makePdf(b);
    else if (a === 'recall-show') { RECALLED[b.getAttribute('data-n')] = 1; find('[data-recall]', main).hidden = true; find('[data-hy-body]', main).hidden = false; window.scrollTo(0, 0); }
    else if (a === 'ch-filter') { FILTER[b.getAttribute('data-k')] = Number(b.getAttribute('data-v')); app.route({ keepScroll: true }); }
    else if (a === 'read') {
      n = b.getAttribute('data-n'); c = chOf(n); var s = b.getAttribute('data-s'); on = b.getAttribute('aria-pressed') !== 'true';
      setRead(n, s, on);
      b.setAttribute('aria-pressed', String(on)); b.innerHTML = on ? icon('check', 'read-btn__i') + 'Section read' : 'Mark section as read';
      each(main.querySelectorAll('a[data-jump="s-' + s + '"]'), function (x) { x.classList.toggle('is-read', on); });
      find('[data-ch-prog]', main).textContent = readCount(c) + ' of ' + c.sections.length + ' sections read';
      find('[data-ch-bar]', main).innerHTML = meter(pct(readCount(c), c.sections.length));
    } else if (a === 'skill') {
      m = skillMap(); on = b.getAttribute('aria-pressed') !== 'true';
      if (on) m[b.getAttribute('data-id')] = 1; else delete m[b.getAttribute('data-id')];
      store.set('skills', m); b.setAttribute('aria-pressed', String(on));
      var t = find('[data-sk-n]', main), x = 0, y = 0; if (t) { CH.forEach(function (z) { x += skillCount(z); y += arr(z.skills).length; }); t.textContent = x + ' of ' + y + ' skills ticked'; }
    }
  });

  /* ---------- search ---------- */
  function add(ttl, text, href, kind) { app.SEARCH_INDEX.push({ title: plain(ttl), text: plain(text), href: href, kind: kind }); }
  CH.forEach(function (c) {
    var u = '#/c/' + c.n;
    add(chName(c), c.strapline + ' ' + arr(c.objectives).join(' '), u, 'Chapter');
    arr(c.sections).forEach(function (s) { add(s.title, arr(s.blocks).map(blockText).join(' '), u + '/guide/' + s.id, 'Section'); });
    arr(c.highYield).forEach(function (h, i) { add('Ch. ' + c.n + ' high yield', h.text, u + '/hy/' + (i + 1), 'High yield'); });
    arr(c.cards).forEach(function (x) { add(x.q, x.a, u + '/cards/' + x.id, 'Flashcard'); });
    arr(c.quiz).forEach(function (x) { add('Ch. ' + c.n + ' question', x.q, u + '/quiz/' + x.id, 'Quiz'); });
    arr(c.cases).forEach(function (x) { add(x.who + ': ' + x.title, x.text, u + '/guide/x-cases', 'Person'); });
    if (c.tagalog) arr(c.tagalog.concepts).forEach(function (x, i) { add(x.tl, x.en + '. ' + x.say, u + '/tagalog/' + (i + 1), 'Tagalog'); });
  });
  GLOSS.forEach(function (g) { add(g.term, g.uses[0].def, '#/glossary/' + encodeURIComponent(g.key), 'Glossary'); });
  TIPS.forEach(function (x) { add(x.title, x.text, '#/tips/' + x.id, 'Tip'); });
  BOOK.chapters.forEach(function (x) { if (!chOf(x.n)) add('Chapter ' + x.n + ': ' + x.title, 'Coming in a later update. Book page ' + x.page, '#/chapters', 'Chapter'); });

  app.h = { block: blockHTML, pgs: pgs, arr: arr, page: page, head: head, fmt: fmt, pg: pg, plural: plural, pct: pct, find: find, each: each, CH: CH, chOf: chOf, plain: plain, today: today, loadPdf: loadPdf, pdfPrefs: pdfPrefs };

  /* ---------- what the shell uses ---------- */
  return {
    leave: function () { stopSpy(); if (view.cleanup) { try { view.cleanup(); } catch (e) { /* already gone */ } view.cleanup = null; } view.key = null; FC = null; MCQ = null; },
    meta: {
      chapters: function () { return CH.length + ' of ' + BOOK.chapters.length + ' ready'; },
      review: function () { var k = counts('all', ''); return k.due + ' due · ' + k.newNow + ' new'; },
      quiz: function () { return rightCount(QUIZ) + ' of ' + QUIZ.length + ' right'; },
      hy: function () { return 'Hide facts · PDF'; },
      mistakes: function () { var n = missedQs().length; return n ? n + ' to fix' : 'Nothing to fix'; },
      glossary: function () { return plural(GLOSS.length, 'term'); },
      tips: function () { return plural(TIPS.length, 'tip'); },
      clients: function () { return 'Their stories by chapter'; },
      skills: function () { var n = 0, t = 0; CH.forEach(function (c) { n += skillCount(c); t += arr(c.skills).length; }); return n + ' of ' + t + ' ticked'; },
      tagalog: function () { return 'Concepts and phrases'; }
    },
    homeCards: function () {
      var k = counts('all', ''), n = k.due + k.newNow, tp = tipToday(), am = app.actionMini ? app.actionMini() : '';
      return '<div class="duo"><a class="mini" href="' + (n ? '#/review/go' : '#/review') + '" id="home-review"><span class="mini__k">Today’s review</span><span class="mini__n">' + n + '</span><span class="mini__m">' + (n ? k.due + ' due, ' + k.newNow + ' new' : 'All done for today') + '</span></a>' +
        (am ? am : tp ? '<a class="mini" href="#/tips/' + tp.id + '" id="home-tip"><span class="mini__k">Tip of the day</span><span class="mini__t">' + esc(tp.title) + '</span><span class="mini__m mini__m--clamp">' + esc(plain(tp.text)) + '</span></a>' : '') + '</div>';
    }
  };
};
