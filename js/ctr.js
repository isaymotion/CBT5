/* CT-R Recovery: the screens that are particular to this book. Loaded after js/study.js; js/app.js calls window.CTR_EXTRA(app)
   right after the study screens are ready, so app.h (helpers from study.js) exists.
   Screens: Recovery Map trainer (#/map), the four stages (#/stages), What would you say? (#/say), This week's action (#/action),
   Language matters (#/language), CBT and CT-R (#/compare), Challenge cards (#/cards, data/quick.js),
   Settings checklists (#/settings, data/settings.js), Ward view (#/ward), Appendices (#/appx, data/appendix.js). Everything saved goes through app.store, so the backup covers it. */
window.CTR_EXTRA = function (app) {
  'use strict';
  var store = app.store, esc = app.esc, icon = app.icon, ICONS = app.ICONS, main = app.main, shuffle = app.shuffle;
  var VIEWS = app.VIEWS, AFTER = app.AFTER, TITLES = app.TITLES, H = app.h, X = window.CTR_EXTRAS || {};
  var arr = H.arr, page = H.page, head = H.head, fmt = H.fmt, pg = H.pg, plural = H.plural, pct = H.pct, find = H.find, each = H.each, CH = H.CH, chOf = H.chOf;
  var DRAFT = 'Draft Tagalog, pending Dr. Navarro’s review';
  var STAGES = arr(X.stages), ST = {}; STAGES.forEach(function (s) { ST[s.id] = s; });

  ICONS.map = '<path d="M9 4L3.500 6v14L9 18l6 2 5.500-2V4L15 6zM9 4v14M15 6v14"/>';
  ICONS.wheel = '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M3.500 12h17"/>';
  ICONS.speech = '<path d="M4 5.500a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V14a2 2 0 0 1-2 2h-6l-5 4v-4H6a2 2 0 0 1-2-2zM8 8.500h8M8 11.500h5"/>';
  ICONS.flag = '<path d="M5 21V4M5 4.500h11l-2 4 2 4H5"/>';
  ICONS.words = '<path d="M4 6h16M4 12h10M4 18h13"/>';
  ICONS.scales = '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.500 6a3 3 0 0 0 5 0zM19 7l-2.500 6a3 3 0 0 0 5 0z"/>';

  /* ---------- flat lists from the chapters ---------- */
  var SAY = [], DRILL = [];
  CH.forEach(function (c) {
    arr(c.say).forEach(function (x) { SAY.push({ id: x.id, stage: x.stage, situation: x.situation, options: x.options, answer: x.answer, why: x.why, tl: x.tl, page: x.page, ch: c.n }); });
    arr(c.stages).forEach(function (x) { DRILL.push({ id: x.id, text: x.text, stage: x.stage, why: x.why, page: x.page, ch: c.n }); });
  });
  function stats(key) { return store.get('st:' + key, null) || {}; }
  function rightN(key, items) { var s = stats(key), n = 0; items.forEach(function (it) { if (s[it.id] && s[it.id][0] > 0) n++; }); return n; }
  function row(href, n, title, meta) { return '<a class="row row--sm" href="' + href + '"><span class="row__n">' + n + '</span><span><h3>' + esc(title) + '</h3><p class="row__meta">' + esc(meta) + '</p></span></a>'; }

  /* ---------- one small drill engine for the three practice screens ---------- */
  var DR = null;
  function drStart(cfg) {
    DR = { cfg: cfg, i: 0, right: 0, picked: null, queue: cfg.items.map(function (it) { var o = cfg.opts(it).map(function (x, i) { return i; }); return { it: it, order: cfg.fixed ? o : shuffle(o) }; }) };
  }
  function drPaint() {
    var bx = document.getElementById('drill'); if (!bx || !DR) return;
    var cfg = DR.cfg, total = DR.queue.length;
    if (!total) { bx.innerHTML = '<div class="empty"><h2>Nothing here yet</h2><p>This set has no items.</p></div>'; return; }
    if (DR.i >= total) { bx.innerHTML = '<div class="result-card" role="status"><h2>' + DR.right + ' of ' + total + ' right (' + pct(DR.right, total) + '%)</h2>' + cfg.end() + '</div>'; return; }
    var cur = DR.queue[DR.i], it = cur.it, shown = DR.picked !== null, ans = cfg.answer(it), opts = cfg.opts(it);
    bx.innerHTML = '<div class="tally"><span>' + (DR.i + 1) + ' / ' + total + '</span><div class="tally__bar"><span class="tally__known" style="width:' + pct(DR.i, total) + '%"></span></div></div>' +
      '<div class="q-card"><p class="q-card__tag">' + esc(cfg.tag(it)) + '</p>' + cfg.prompt(it) + '<div class="opts' + (cfg.fixed ? ' opts--grid' : '') + '">' + cur.order.map(function (oi, pos) {
        var cls = shown ? (oi === ans ? ' is-correct' : oi === DR.picked ? ' is-wrong' : '') : '';
        return '<button type="button" class="opt' + cls + '" data-ctr="dr-pick" data-o="' + oi + '"' + (shown ? ' disabled' : '') + '><span class="opt__k">' + 'ABCD'.charAt(pos) + '</span><span>' + fmt(opts[oi]) + '</span></button>';
      }).join('') + '</div>' + (shown ? '<div class="why" role="status"><p class="verdict ' + (DR.picked === ans ? 'is-right">That fits' : 'is-wrong">Not quite') + '</p>' + cfg.explain(it) + '</div>' : '') + '</div>' +
      (shown ? '<p class="actions"><button type="button" class="btn btn--solid" data-ctr="dr-next">' + (DR.i + 1 >= total ? 'See result' : 'Next') + '</button></p>' : '');
    if (shown) { var nb = find('[data-ctr="dr-next"]', bx), w = find('.why', bx); if (nb) nb.focus({ preventScroll: true }); if (w && w.getBoundingClientRect().bottom > window.innerHeight - 90) w.scrollIntoView({ block: 'center' }); }
  }
  function drPick(oi) {
    if (!DR || DR.picked !== null || DR.i >= DR.queue.length) return;
    var it = DR.queue[DR.i].it, ok = oi === DR.cfg.answer(it);
    DR.picked = oi; if (ok) DR.right++;
    var s = stats(DR.cfg.key), v = s[it.id] || [0, 0]; v[ok ? 0 : 1]++; s[it.id] = v; store.set('st:' + DR.cfg.key, s);
    drPaint();
  }
  function drNext() { if (!DR || DR.picked === null) return; DR.i++; DR.picked = null; drPaint(); window.scrollTo(0, 0); var f = find('.opt, .result-card a', main); if (f) f.focus({ preventScroll: true }); }
  function round(key, items, n) {   // items not yet answered right come first
    var s = stats(key), ok = function (it) { return s[it.id] && s[it.id][0] > 0; };
    return shuffle(shuffle(items.filter(function (it) { return !ok(it); })).concat(shuffle(items.filter(ok))).slice(0, n));
  }
  function endLinks(again, back, backLabel) { return function () { return '<p class="actions"><a class="btn btn--solid" href="' + again + '" data-ctr="again">New round</a> <a class="btn" href="' + back + '">' + backLabel + '</a></p>'; }; }

  /* ---------- The four stages ---------- */
  TITLES.stages = 'The four stages';
  function wheel() {
    return '<div class="wheel">' + STAGES.map(function (s, i) {
      var ready = !!chOf(s.ch);
      return '<section class="card wheel__c wheel__c--' + s.id + '"><p class="card__k">' + (i + 1) + ' · ' + esc(s.gain) + '</p><h2>' + esc(s.name) + '</h2><p class="wheel__tl" lang="fil">' + esc(s.tl) + '</p><p>' + esc(s.what) + '</p><ul class="tight">' + s.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<p class="wheel__ask">' + s.ask.map(function (q) { return '<span>“' + esc(q) + '”</span>'; }).join(' ') + '</p>' +
        '<p class="actions">' + (ready ? '<a class="btn" href="#/c/' + s.ch + '">Chapter ' + s.ch + '</a> ' : '') + '<a class="btn" href="#/say/' + s.id + '">Practise what to say</a></p></section>';
    }).join('') + '</div>';
  }
  VIEWS.stages = function (mode) {
    if (mode === 'drill') {
      drStart({ key: 'stage', items: round('stage', DRILL, 8), fixed: true, tag: function (it) { return 'Chapter ' + it.ch; },
        prompt: function (it) { return '<p class="q-card__q">' + fmt(it.text) + '</p><p class="muted">Which stage of CT-R is this?</p>'; },
        opts: function () { return STAGES.map(function (s) { return s.name; }); }, answer: function (it) { return STAGES.indexOf(ST[it.stage]); },
        explain: function (it) { return '<p><strong>' + esc(ST[it.stage].name) + '.</strong> ' + fmt(it.why) + pg(it.page) + '</p>'; }, end: endLinks('#/stages/drill', '#/stages', 'Back to the stages') });
      return page(head('Which stage is this?', 'Read what the provider does, then name the stage.', ['#/stages', 'The four stages']) + '<div id="drill"></div>', 'page--col');
    }
    DR = null;
    var it = X.interaction || {};
    return page(head('The four stages', 'CT-R finds the person at their best, then develops, actualizes and strengthens that adaptive mode. Strengthening runs through all of it.') +
      '<p class="actions"><a class="btn btn--solid" href="#/stages/drill">Which stage is this? (' + rightN('stage', DRILL) + ' of ' + DRILL.length + ' right)</a></p>' + wheel() +
      '<h2>Any contact can follow the same shape' + pg(it.page) + '</h2><div class="card"><ol class="steps">' + arr(it.steps).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol><p class="muted">It works in a therapy session, on the ward, in a group or on a home visit.</p></div>' +
      '<p class="muted">Stage names in Tagalog are drafts, pending Dr. Navarro’s review.</p>');
  };
  AFTER.stages = drPaint;

  /* ---------- What would you say? ---------- */
  TITLES.say = 'What would you say?';
  function sayItems(scope) {
    if (ST[scope]) return SAY.filter(function (x) { return x.stage === scope; });
    var m = /^ch-(\d+)$/.exec(scope || ''); if (m) return SAY.filter(function (x) { return x.ch === Number(m[1]); });
    return scope === 'all' ? SAY : null;
  }
  VIEWS.say = function (scope) {
    var items = sayItems(scope);
    if (items) {
      drStart({ key: 'say', items: round('say', items, 8), tag: function (it) { return ST[it.stage].name + ' · Chapter ' + it.ch; },
        prompt: function (it) { return '<p class="q-card__q">' + fmt(it.situation) + '</p><p class="muted">What would you say?</p>'; },
        opts: function (it) { return it.options; }, answer: function (it) { return it.answer; },
        explain: function (it) { return '<p>' + fmt(it.why) + pg(it.page) + '</p><div class="say-tl"><p class="card__k">In Tagalog (draft)</p><p class="tl2__tl" lang="fil">' + fmt(it.tl) + '</p></div>'; },
        end: endLinks('#/say/' + scope, '#/say', 'All sets') });
      return page(head('What would you say?', 'Pick the reply that fits CT-R best. The other two are things people often say.', ['#/say', 'What would you say?']) + '<div id="drill"></div>', 'page--col');
    }
    DR = null;
    return page(head('What would you say?', 'Short moments with an individual and three things you could say. Each answer comes with the reason and a Tagalog version to practise aloud.') +
      '<div class="callout callout--caution"><p class="callout__title">' + DRAFT + '</p><p>Adjust the wording to the person in front of you.</p></div>' +
      '<div class="stack">' + row('#/say/all', icon('speech'), 'Mixed round', rightN('say', SAY) + ' of ' + SAY.length + ' answered right') + '</div>' +
      '<h2>By stage</h2><div class="stack">' + STAGES.map(function (s, i) { var xs = sayItems(s.id); return xs.length ? row('#/say/' + s.id, i + 1, s.name, rightN('say', xs) + ' of ' + xs.length + ' answered right') : ''; }).join('') + '</div>' +
      '<h2>By chapter</h2><div class="stack">' + CH.map(function (c) { var xs = sayItems('ch-' + c.n); return xs.length ? row('#/say/ch-' + c.n, c.n, c.title, rightN('say', xs) + ' of ' + xs.length + ' answered right') : ''; }).join('') + '</div>', 'page--col');
  };
  AFTER.say = drPaint;

  /* ---------- Language matters ---------- */
  TITLES.language = 'Language matters';
  VIEWS.language = function (mode) {
    var L = X.language || {}, items = arr(L.drill);
    if (mode === 'drill') {
      drStart({ key: 'lang', items: round('lang', items, 8), tag: function () { return 'Say it the CT-R way'; },
        prompt: function (it) { return '<p class="q-card__q">“' + esc(it.old) + '”</p><p class="muted">Which wording fits the book best?</p>'; },
        opts: function (it) { return it.options; }, answer: function (it) { return it.answer; }, explain: function (it) { return '<p>' + fmt(it.why) + pg(it.page) + '</p>'; }, end: endLinks('#/language/drill', '#/language', 'Back to the list') });
      return page(head('Say this, not that', 'Reword each line the way the book would.', ['#/language', 'Language matters']) + '<div id="drill"></div>', 'page--col');
    }
    DR = null;
    return page(head('Language matters', 'The book chooses words that are accurate and do not add stigma. These are its terms, from the Preface and Appendix A.') +
      '<p class="actions"><a class="btn btn--solid" href="#/language/drill">Say this, not that (' + rightN('lang', items) + ' of ' + items.length + ' right)</a></p>' +
      '<div class="stack">' + arr(L.pairs).map(function (p) { return '<div class="card lang"><p class="lang__old">' + esc(p.old) + '</p><p class="lang__use">' + esc(p.use) + '</p><p>' + esc(p.why) + pg(p.page) + '</p></div>'; }).join('') + '</div>', 'page--col');
  };
  AFTER.language = drPaint;

  /* ---------- CBT and CT-R ---------- */
  TITLES.compare = 'CBT and CT-R';
  VIEWS.compare = function () {
    var C = X.compare || {};
    return page(head('CBT and CT-R', 'What stays the same from Basics and Beyond, and what changes when the work is recovery-oriented.') +
      '<p class="lead">' + esc(C.intro) + '</p>' +
      '<h2>What they share</h2><div class="card"><ul class="tight">' + arr(C.shared).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
      '<h2>What changes</h2><div class="table-wrap" tabindex="0" role="region" aria-label="CBT and CT-R compared"><table><thead><tr><th scope="col"></th><th scope="col">CBT (Basics and Beyond)</th><th scope="col">CT-R (this book)</th></tr></thead><tbody>' +
      arr(C.rows).map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + pg(r[3]) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="callout callout--box"><p class="callout__title">One family</p><p>' + esc(C.note) + '</p></div>' +
      '<h2>The CBT apps</h2><div class="stack">' + arr(C.apps).map(function (a) { return '<a class="row row--sm" href="' + esc(a.href) + '" target="_blank" rel="noopener"><span class="row__n">' + icon('external') + '</span><span><h3>' + esc(a.name) + '</h3><p class="row__meta">Opens in a new tab</p></span></a>'; }).join('') + '</div>', 'page--col');
  };

  /* ---------- This week's action ---------- */
  function acts() { return arr(store.get('actions', null)); }
  function actText(a) { var c = chOf(a.ch), x = c && arr(c.action)[a.i]; return x ? x : null; }
  function actCur(l) { l = l || acts(); for (var i = l.length - 1; i >= 0; i--) if (!l[i].done && actText(l[i])) return l[i]; return null; }
  function actDays(a) { var d = H.today() - a.start; return d <= 0 ? 'Started today' : d === 1 ? 'Started yesterday' : 'Started ' + d + ' days ago'; }
  function actPick(c, i, cur) {
    var mine = cur && cur.ch === c.n && cur.i === i, x = c.action[i];
    return '<div class="card act"><p>' + fmt(x.text) + ' <a class="pg" href="#/c/' + c.n + '">Ch. ' + c.n + ', p.&nbsp;' + esc(x.page) + '</a></p><p class="actions"><button type="button" class="btn' + (mine ? '' : ' btn--solid') + '" data-ctr="act-pick" data-n="' + c.n + '" data-i="' + i + '"' + (mine ? ' disabled' : '') + '>' + (mine ? 'This is your action' : 'Make this my action') + '</button></p></div>';
  }
  app.actionSection = function (c) {
    var cur = actCur();
    return '<section class="note" id="s-x-action"><h2>One action this week</h2><p class="muted">Reading is not enough for this book. Pick one small thing to try on duty, then come back and note what happened.</p><div class="stack">' + arr(c.action).map(function (x, i) { return actPick(c, i, cur); }).join('') + '</div><p class="actions"><a class="btn" href="#/action">Open This week’s action</a>' + (qcOf(c.n) ? ' <a class="btn" href="#/cards/' + qcOf(c.n).id + '">One-page card for this challenge</a>' : '') + '</p></section>';
  };
  app.actionMini = function () {
    var a = actCur(), x = a && actText(a);
    return x ? '<a class="mini" href="#/action" id="home-action"><span class="mini__k">This week’s action</span><span class="mini__t">Chapter ' + a.ch + '</span><span class="mini__m mini__m--clamp">' + esc(H.plain(x.text)) + '</span></a>' : '';
  };
  TITLES.action = 'This week’s action';
  VIEWS.action = function () {
    var cur = actCur(), x = cur && actText(cur), done = acts().filter(function (a) { return a.done && actText(a); }).reverse();
    return page(head('This week’s action', 'One small thing to try with a real person this week. CT-R is learned by doing, then by asking what the experience showed you.') +
      (x ? '<div class="card act act--cur"><p class="card__k">Your action · Chapter ' + cur.ch + ' · ' + actDays(cur) + '</p><p class="act__t">' + fmt(x.text) + pg(x.page) + '</p>' +
          '<label class="lbl" for="act-note">What happened, and what did it show you? <span class="muted">No names or identifying details.</span></label><textarea class="field ta" id="act-note" rows="4" data-ctr-note>' + esc(cur.note || '') + '</textarea>' +
          '<p class="actions"><button type="button" class="btn btn--solid" data-ctr="act-done">I did it</button> <button type="button" class="btn" data-ctr="act-drop">Set it aside</button> <span class="muted" role="status" data-act-msg></span></p></div>'
        : '<div class="callout callout--good"><p class="callout__title">Choose an action</p><p>Pick one below. It will show on Home until you mark it done.</p></div>') +
      '<h2>Choose from a chapter</h2>' + CH.filter(function (c) { return arr(c.action).length; }).map(function (c) {
        return '<details class="iv"' + (!x && c === CH[0] ? ' open' : '') + '><summary>Chapter ' + c.n + ': ' + esc(c.title) + '</summary><div class="stack">' + c.action.map(function (y, i) { return actPick(c, i, cur); }).join('') + '</div></details>';
      }).join('') +
      (done.length ? '<h2>Done (' + done.length + ')</h2><div class="stack">' + done.map(function (a) { var y = actText(a); return '<div class="card act"><p class="card__k">Chapter ' + a.ch + '</p><p>' + fmt(y.text) + '</p>' + (a.note ? '<p class="act__note">' + esc(a.note) + '</p>' : '') + '</div>'; }).join('') + '</div>' : ''), 'page--col');
  };

  /* ---------- Recovery Map trainer ---------- */
  var M = X.map || { rows: [], vignettes: [] }, BOXES = [];
  arr(M.rows).forEach(function (r) { BOXES.push({ row: r, box: r.a }); BOXES.push({ row: r, box: r.b }); });
  function vOf(id) { return arr(M.vignettes).filter(function (v) { return v.id === id; })[0] || null; }
  function pState() { return store.get('mapP', null) || {}; }
  function maps() { return store.get('maps', null) || {}; }
  function fmtDay(ms) { try { return new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return ''; } }
  function idWarn(label, boxes) {   // a light check for details that can identify a person
    var out = [], all = Object.keys(boxes || {}).map(function (k) { return boxes[k]; }).join('\n');
    if (/\b[A-ZÑ][a-zñ]+\s+(?:[A-ZÑ]\.\s+)?[A-ZÑ][a-zñ]+\b/.test(label || '')) out.push('The label looks like a full name. Use initials or a code instead.');
    if (/\d{6,}/.test(all + ' ' + label)) out.push('There is a long number (it could be a hospital, phone or ID number).');
    if (/\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b/.test(all)) out.push('There is a full date (it could be a birth or admission date).');
    if (/\b(brgy|barangay|purok|sitio|street|st\.|blk|block|lot)\b/i.test(all)) out.push('There may be an address.');
    return out;
  }
  function boxField(b, val, model, shown) {
    var id = 'mb-' + b.box.id;
    return '<div class="mapbox"><label class="mapbox__l" for="' + id + '">' + esc(b.box.label) + '</label><p class="mapbox__h">' + esc(b.box.hint) + '</p>' +
      '<textarea class="field ta" id="' + id + '" rows="4" data-map-box="' + b.box.id + '" placeholder="One point per line">' + esc(val || '') + '</textarea>' +
      (shown && model ? '<div class="mapbox__m"><p class="card__k">One reasonable answer</p><ul class="tight">' + model.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') + '</div>';
  }
  function mapForm(vals, model, shown) {
    return arr(M.rows).map(function (r, i) {
      return '<section class="card maprow"><h2><span class="maprow__n">' + (i + 1) + '</span>' + esc(r.title) + pg(r.page) + '</h2><p class="wheel__tl" lang="fil">' + esc(r.tl) + '</p><div class="maprow__g">' +
        boxField({ row: r, box: r.a }, vals[r.a.id], model && model[r.a.id], shown) + boxField({ row: r, box: r.b }, vals[r.b.id], model && model[r.b.id], shown) + '</div></section>';
    }).join('');
  }
  TITLES.map = 'Recovery Map';
  VIEWS.map = function (kind, id) {
    var P = pState(), all = maps(), v, s, m;
    if (kind === 'p' && (v = vOf(id))) {
      s = P[v.id] || { boxes: {} };
      return page(head(v.title, v.focus + '. An invented person, for practice.', ['#/map', 'Recovery Map']) +
        '<div class="card vign"><p class="card__k">The situation</p>' + v.text.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
        '<p class="muted">Fill in the map from top to bottom, and the last row from the three above it. Write guesses and mark them as guesses.</p>' +
        '<div data-map="p:' + v.id + '">' + mapForm(s.boxes || {}, v.model, !!s.shown) + '</div>' +
        (s.shown ? '<div class="callout callout--good"><p class="callout__title">What to notice</p><p>' + esc(v.coach) + '</p></div>' +
            '<section class="card"><p class="blk__t">Check your own map</p><ul class="skills">' + arr(M.selfCheck).map(function (t, i) { var on = !!(s.checks || {})[i]; return '<li class="skill"><button type="button" class="skill__b" data-ctr="map-check" data-v="' + v.id + '" data-i="' + i + '" aria-pressed="' + on + '" aria-label="' + esc(t) + '">' + icon('check', 'skill__ico') + '</button><span class="skill__t">' + esc(t) + '</span></li>'; }).join('') + '</ul></section>' +
            '<p class="actions"><button type="button" class="btn" data-ctr="map-hide" data-v="' + v.id + '">Hide the model answers</button> <button type="button" class="btn" data-ctr="map-clear" data-v="' + v.id + '">Start this one again</button> <a class="btn btn--solid" href="#/map">More practice</a></p>'
          : '<p class="actions"><button type="button" class="btn btn--solid" data-ctr="map-show" data-v="' + v.id + '">Compare with a model map</button> <span class="muted">Try every box first. A guess counts.</span></p>'), 'page--map');
    }
    if (kind === 'b' && (m = all[id])) {
      var w = idWarn(m.label, m.boxes);
      return page(head('Recovery Map', 'Your own map. Saved on this device only.', ['#/map', 'Recovery Map']) +
        '<div class="callout callout--caution"><p class="callout__title">Keep it de-identified</p><p>Use initials or a code. Leave out names, birth dates, addresses, hospital numbers and anything else that could identify the person. Backup files include your maps, so keep those files private. This is a study tool and does not replace the chart.</p></div>' +
        '<div data-map="b:' + esc(id) + '"><p><label class="lbl" for="map-label">Label (initials or a code)</label><input class="field" id="map-label" type="text" maxlength="24" autocomplete="off" value="' + esc(m.label || '') + '" data-map-label></p>' +
        '<div class="callout callout--caution" data-map-warn' + (w.length ? '' : ' hidden') + '><p class="callout__title">Check before you save or print</p><ul class="tight">' + w.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        mapForm(m.boxes || {}, null, false) + '</div>' +
        '<section class="card pdf no-print" id="pdf"><p class="blk__t">Recovery Map PDF</p><p class="muted">One page in this app’s layout, for supervision or team discussion. For the book’s own form, download it from the publisher.</p><p class="actions"><button type="button" class="btn btn--solid" data-ctr="map-pdf" data-id="' + esc(id) + '">Create PDF</button> <span class="muted" role="status" data-pdf-msg></span></p></section>' +
        '<p class="actions"><span class="muted" role="status" data-map-saved>Saved ' + esc(fmtDay(m.updated)) + '</span> <button type="button" class="btn" data-ctr="map-del" data-id="' + esc(id) + '">Delete this map</button></p>', 'page--map');
    }
    var ids = Object.keys(all).sort(function (a, b) { return all[b].updated - all[a].updated; });
    return page(head('Recovery Map', 'The one-page plan at the center of CT-R: what reaches the person, what they want, what is in the way, and what you will do.') +
      '<div class="card"><p class="blk__t">Four rows, two boxes each</p><ol class="steps">' + arr(M.rows).map(function (r) { return '<li><strong>' + esc(r.title) + ':</strong> ' + esc(r.a.label.toLowerCase()) + ', and ' + esc(r.b.label.toLowerCase()) + '</li>'; }).join('') + '</ol><p class="muted">The left box holds what you know. The right box holds the beliefs and meanings behind it. Fill the last row from the first three.' + (chOf(2) ? ' <a href="#/c/2">Read Chapter 2</a>.' : '') + '</p></div>' +
      '<h2>Practice with a vignette</h2><div class="stack">' + arr(M.vignettes).map(function (x, i) {
        var st = P[x.id] || {}, n = Object.keys(st.boxes || {}).filter(function (k) { return String(st.boxes[k]).trim(); }).length;
        return '<a class="row row--sm" href="#/map/p/' + x.id + '"><span class="row__n">' + (i + 1) + '</span><span><h3>' + esc(x.title) + '</h3><p class="row__meta">' + esc(x.level + ' · ' + x.focus) + ' · ' + (st.shown ? 'compared with the model' : n ? n + ' of 8 boxes filled' : 'not started') + '</p></span>' + (st.shown ? '<span class="badge badge--ok">Done</span>' : '') + '</a>';
      }).join('') + '</div>' +
      '<h2>Your own maps</h2><p class="muted">A blank map for a real case you are discussing in supervision. De-identified, and saved on this device only.</p>' +
      (ids.length ? '<div class="stack">' + ids.map(function (k) { var y = all[k], n = Object.keys(y.boxes || {}).filter(function (b) { return String(y.boxes[b]).trim(); }).length; return '<a class="row row--sm" href="#/map/b/' + esc(k) + '"><span class="row__n">' + icon('map') + '</span><span><h3>' + esc(y.label || 'Untitled map') + '</h3><p class="row__meta">' + n + ' of 8 boxes filled · updated ' + esc(fmtDay(y.updated)) + '</p></span></a>'; }).join('') + '</div>' : '') +
      '<p class="actions"><button type="button" class="btn btn--solid" data-ctr="map-new">New blank map</button></p>' +
      '<div class="callout callout--box"><p class="callout__title">The official form</p><p>The book’s blank Recovery Map and how-to guide (Appendices B and C) can be downloaded by people who own the book at <a href="' + esc(M.official) + '" target="_blank" rel="noopener">guilford.com/beck15-materials</a>. This trainer uses its own layout and wording.</p></div>', 'page--col');
  };
  var saveT = null;
  function mapSave(wrap) {
    var key = wrap.getAttribute('data-map').split(':'), boxes = {};
    each(wrap.querySelectorAll('[data-map-box]'), function (t) { if (t.value.trim()) boxes[t.getAttribute('data-map-box')] = t.value; });
    if (key[0] === 'p') { var P = pState(), s = P[key[1]] || {}; s.boxes = boxes; P[key[1]] = s; store.set('mapP', P); return; }
    var all = maps(), m = all[key[1]]; if (!m) return;
    var lab = find('[data-map-label]', wrap); m.label = lab ? lab.value.trim() : m.label; m.boxes = boxes; m.updated = Date.now(); store.set('maps', all);
    var w = idWarn(m.label, boxes), wb = find('[data-map-warn]', wrap), sv = find('[data-map-saved]', main);
    if (wb) { wb.hidden = !w.length; find('ul', wb).innerHTML = w.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); }
    if (sv) sv.textContent = 'Saved just now';
  }
  main.addEventListener('input', function (e) {
    var wrap = e.target.closest ? e.target.closest('[data-map]') : null;
    if (wrap) { clearTimeout(saveT); saveT = setTimeout(function () { mapSave(wrap); }, 350); return; }
    if (e.target.hasAttribute && e.target.hasAttribute('data-ctr-note')) { var l = acts(), c = actCur(l); if (c) { c.note = e.target.value; store.set('actions', l); } }
  });
  function flush() { var wrap = find('[data-map]', main); if (wrap) { clearTimeout(saveT); mapSave(wrap); } }
  function mapPdf(btn) {
    flush();
    var id = btn.getAttribute('data-id'), m = maps()[id], msg = find('[data-pdf-msg]', main); if (!m) return;
    var w = idWarn(m.label, m.boxes);
    if (w.length && !window.confirm('This map may contain identifying details:\n\n- ' + w.join('\n- ') + '\n\nCreate the PDF anyway?')) return;
    btn.disabled = true; msg.textContent = 'Creating…';
    var p = H.pdfPrefs(), label = m.label || 'Untitled';
    var spec = { paper: p.paper, blank: false, footer: app.ATTRIBUTION, footer2: 'Study and supervision aid in this app’s own layout. Not the publisher’s form and not part of the clinical record.', minPt: 8.500, maxPt: 10.500, maxPages: 2, title: 'Recovery Map, ' + label,
      chapters: [{ title: 'Recovery Map: ' + label, kicker: 'CT-R Recovery Map · de-identified', source: ['Updated ' + fmtDay(m.updated), 'Guesses should be marked as guesses'], running: 'Recovery Map: ' + label,
        topics: BOXES.map(function (b, i) { var lines = String((m.boxes || {})[b.box.id] || '').split(/\n+/).map(function (x) { return x.replace(/\*/g, '').replace(/\s+/g, ' ').trim(); }).filter(Boolean); return { topic: (Math.floor(i / 2) + 1) + (i % 2 ? 'b' : 'a') + '. ' + b.box.label, items: lines.length ? lines : ['Not filled in yet'] }; }) }] };
    H.loadPdf().then(function (PDF) { return PDF.generate(spec).then(function (r) { var name = 'Recovery-Map-' + (label.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled') + '.pdf'; PDF.save(r.blob, name); msg.textContent = 'Saved ' + name + ' (' + plural(r.pages, 'page') + '). Look in your downloads.'; }); })
      .catch(function (e) { msg.textContent = 'The PDF could not be made (' + ((e && e.message) || 'unknown error') + '). Please try again.'; }).then(function () { btn.disabled = false; });
  }

  /* ---------- challenge quick cards (#/cards): one page per Part II chapter, with a ward PDF ---------- */
  ICONS.qcard = '<rect x="4" y="3.500" width="16" height="17" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>';
  var QC = arr(window.CTR_QUICK).filter(function (q) { return chOf(q.ch); });
  function qcOf(n) { for (var i = 0; i < QC.length; i++) if (QC[i].ch === n) return QC[i]; return null; }
  function qcById(id) { for (var i = 0; i < QC.length; i++) if (QC[i].id === id) return QC[i]; return null; }
  function qcList(t, xs, cls) { return xs.length ? '<section class="card qc__s' + (cls ? ' ' + cls : '') + '"><p class="blk__t">' + t + '</p><ul class="tight">' + xs.map(function (x) { return '<li>' + fmt(x) + '</li>'; }).join('') + '</ul></section>' : ''; }
  var QC_NOTE = 'A study aid in this app’s own words. It does not replace the chapter, supervision or your unit’s safety procedures.';
  TITLES.cards = 'Challenge cards';
  VIEWS.cards = function (id) {
    var q = qcById(id);
    if (q) {
      return page(head(q.title, q.oneLine, ['#/cards', 'Challenge cards']) +
        '<p class="muted">Chapter ' + q.ch + ', pages ' + esc(q.pages) + '. <a href="#/c/' + q.ch + '">Read the chapter</a></p>' +
        '<div class="qc">' +
        qcList('How it can look', arr(q.looks)) +
        qcList('What may lie underneath', arr(q.beliefs)) +
        '<section class="card qc__s qc__s--do"><p class="blk__t">What to do</p><ol class="steps">' + arr(q.do).map(function (d) { return '<li><span class="qc__st qc__st--' + esc(d.stage) + '">' + esc((ST[d.stage] || {}).name || '') + '</span> ' + fmt(d.text) + pg(d.page) + '</li>'; }).join('') + '</ol></section>' +
        '<section class="card qc__s"><p class="blk__t">What you might say</p>' + arr(q.say).map(function (y) { return '<p class="qc__en">“' + esc(y.en) + '”' + pg(y.page) + '</p><p class="qc__tl" lang="fil">' + esc(y.tl) + '</p>'; }).join('') + '<p class="muted">' + DRAFT + '.</p></section>' +
        qcList('Avoid', arr(q.avoid), 'qc__s--avoid') +
        (q.map ? '<section class="card qc__s"><p class="blk__t">On the Recovery Map</p><p>' + fmt(q.map) + '</p>' + (q.notes ? '<p class="muted">' + fmt(q.notes) + '</p>' : '') + '</section>' : '') +
        '</div>' + safeBox(q.ch) +
        '<p class="actions no-print"><a class="btn" href="#/ward/' + esc(q.id) + '">Open in ward view</a></p>' +
        '<section class="card pdf no-print" id="pdf"><p class="blk__t">Ward card PDF</p><p class="muted">One page for the nurses’ station or your pocket. ' + QC_NOTE + '</p><p class="actions"><button type="button" class="btn btn--solid" data-ctr="qc-pdf" data-id="' + esc(q.id) + '">Create PDF</button> <span class="muted" role="status" data-pdf-msg></span></p></section>', 'page--col');
    }
    return page(head('Challenge cards', 'One page for each common challenge in Part II: what it can look like, what may lie underneath, what to do and what to say.') +
      (QC.length ? '<div class="stack">' + QC.map(function (c) { return row('#/cards/' + c.id, c.ch, c.title, 'Chapter ' + c.ch + ' · pages ' + c.pages); }).join('') + '</div>' +
        '<section class="card pdf no-print" id="pdf"><p class="blk__t">All cards in one PDF</p><p class="muted">One page per card. ' + QC_NOTE + '</p><p class="actions"><button type="button" class="btn btn--solid" data-ctr="qc-pdf" data-id="all">Create PDF</button> <span class="muted" role="status" data-pdf-msg></span></p></section>'
        : '<p class="muted">The cards arrive with Chapters 7 to 11.</p>') +
      '<div class="callout callout--box"><p class="callout__title">Start from the person, not the challenge</p><p>Every card begins with the adaptive mode and aspirations. The challenge is worked on when it gets in the way of the life the person wants.' + (chOf(6) ? ' <a href="#/stages">See the four stages</a>.' : '') + '</p></div>', 'page--col');
  };
  function qcPdf(btn) {
    var id = btn.getAttribute('data-id'), list = id === 'all' ? QC : [qcById(id)].filter(Boolean), msg = find('[data-pdf-msg]', main); if (!list.length) return;
    btn.disabled = true; msg.textContent = 'Creating…';
    var p = H.pdfPrefs(), pl = function (x) { return H.plain(x); };
    var spec = { paper: p.paper, blank: false, footer: app.ATTRIBUTION, footer2: 'Summary in this app’s own words of Beck, Grant, Inverso, Brinen and Perivoliotis (2021). A study aid, not a ward protocol and not part of the clinical record.', minPt: 7.500, maxPt: 10.500, maxPages: list.length, title: id === 'all' ? 'CT-R challenge cards' : list[0].title,
      chapters: list.map(function (q) {
        return { title: q.title, kicker: 'CT-R challenge card · Chapter ' + q.ch, source: ['Book pages ' + q.pages, 'Tagalog is a draft for review'], running: q.title,
          topics: [
            { topic: 'In one line', items: [pl(q.oneLine)] },
            { topic: 'How it can look', items: arr(q.looks).map(pl) },
            { topic: 'What may lie underneath', items: arr(q.beliefs).map(pl) },
            { topic: 'What to do', items: arr(q.do).map(function (d, i) { return (i + 1) + '. ' + pl(d.text) + ' (' + ((ST[d.stage] || {}).name || '') + ', p. ' + d.page + ')'; }) },
            { topic: 'What you might say', items: arr(q.say).map(function (y) { return '"' + y.en + '" / "' + y.tl + '"'; }) },
            { topic: 'Avoid', items: arr(q.avoid).map(pl) },
            { topic: 'On the Recovery Map', items: [pl(q.map)].concat(q.notes ? [pl(q.notes)] : []) },
            { topic: 'Safety first', items: safeFor(q.ch) ? [SAFE_TEXT] : [] }
          ].filter(function (t) { return t.items.length && t.items[0]; }) };
      }) };
    H.loadPdf().then(function (PDF) { return PDF.generate(spec).then(function (r) { var name = 'CT-R-card-' + (id === 'all' ? 'all' : 'chapter-' + list[0].ch) + '.pdf'; PDF.save(r.blob, name); msg.textContent = 'Saved ' + name + ' (' + plural(r.pages, 'page') + '). Look in your downloads.'; }); })
      .catch(function (e) { msg.textContent = 'The PDF could not be made (' + ((e && e.message) || 'unknown error') + '). Please try again.'; }).then(function () { btn.disabled = false; });
  }

  /* ---------- standard safety note (data/extras.js: safety) ---------- */
  var SAFE = X.safety || { chapters: [], text: '' }, HOSP = window.HOSPITAL || {};
  var SAFE_TEXT = String(SAFE.text || '').replace('{hospital}', HOSP.shortName || HOSP.name || 'hospital');
  function safeFor(n) { return !!SAFE_TEXT && arr(SAFE.chapters).indexOf(Number(n)) > -1; }
  function safeBox(n, always) { return (always ? !!SAFE_TEXT : safeFor(n)) ? '<div class="callout callout--caution safety"><p class="callout__title">Safety first</p><p>' + esc(SAFE_TEXT) + '</p></div>' : ''; }
  app.safetyNote = function (n) { return safeBox(n); };

  /* ---------- settings checklists (#/settings): one per Part III chapter, tick boxes saved on this device, with a PDF ---------- */
  ICONS.clip = '<rect x="5" y="4.500" width="14" height="16" rx="2"/><path d="M9 4.500V3.500h6v1M8.500 10l1.500 1.500 2.500-3M8.500 15.500l1.500 1.500 2.500-3M14.500 10.500h1.500M14.500 16h1.500"/>';
  ICONS.ward = '<path d="M4 20V8l8-4.500L20 8v12M4 20h16M12 9.500v5M9.500 12h5M9.500 20v-3h5v3"/>';
  var SETS = arr(window.CTR_SETTINGS).filter(function (q) { return chOf(q.ch); });
  function setById(id) { for (var i = 0; i < SETS.length; i++) if (SETS[i].id === id) return SETS[i]; return null; }
  function ticks() { return store.get('chk', null) || {}; }
  function setCount(q) { var n = 0; arr(q.groups).forEach(function (g) { n += arr(g.items).length; }); return n; }
  function setDone(q) { return Object.keys(ticks()[q.id] || {}).length; }
  function setGroups(q, big) {
    var tk = ticks()[q.id] || {};
    return arr(q.groups).map(function (g, gi) {
      return '<section class="card qc__s' + (big ? ' ward__s' : '') + '"><p class="blk__t">' + esc(g.title) + '</p><ul class="skills">' + arr(g.items).map(function (it, ii) {
        var k = gi + '-' + ii;
        return '<li class="skill"><button type="button" class="skill__b" data-ctr="set-tick" data-id="' + esc(q.id) + '" data-k="' + k + '" aria-pressed="' + !!tk[k] + '" aria-label="' + esc(H.plain(it.text)) + '">' + icon('check', 'skill__ico') + '</button><span class="skill__t">' + fmt(it.text) + pg(it.page) + '</span></li>';
      }).join('') + '</ul></section>';
    }).join('');
  }
  function sayBlock(list, big) { return arr(list).length ? '<section class="card qc__s' + (big ? ' ward__s' : '') + '"><p class="blk__t">What you might say</p>' + arr(list).map(function (y) { return '<p class="qc__en">“' + esc(y.en) + '”' + pg(y.page) + '</p><p class="qc__tl" lang="fil">' + esc(y.tl) + '</p>'; }).join('') + '<p class="muted">' + DRAFT + '.</p></section>' : ''; }
  function setTally(q) { return '<p class="muted" role="status" data-set-tally>' + setDone(q) + ' of ' + setCount(q) + ' ticked. Ticks are saved on this device only and are not a clinical record.</p>'; }
  var SET_NOTE = 'A study aid in this app’s own words. It does not replace the chapter, supervision or your unit’s procedures.';
  TITLES.settings = 'Settings checklists';
  VIEWS.settings = function (id) {
    var q = setById(id);
    if (q) {
      return page(head(q.title, q.oneLine, ['#/settings', 'Settings checklists']) +
        '<p class="muted">Chapter ' + q.ch + ', pages ' + esc(q.pages) + '. <a href="#/c/' + q.ch + '">Read the chapter</a> · <a href="#/ward/' + esc(q.id) + '">Open in ward view</a></p>' + setTally(q) +
        '<div class="qc qc--one">' + setGroups(q) + sayBlock(q.say) + qcList('Avoid', arr(q.avoid), 'qc__s--avoid') + '</div>' +
        '<p class="actions no-print"><button type="button" class="btn" data-ctr="set-clear" data-id="' + esc(q.id) + '">Clear the ticks</button></p>' +
        '<section class="card pdf no-print" id="pdf"><p class="blk__t">Checklist PDF</p><p class="muted">One page with empty boxes to tick by hand. ' + SET_NOTE + '</p><p class="actions"><button type="button" class="btn btn--solid" data-ctr="set-pdf" data-id="' + esc(q.id) + '">Create PDF</button> <span class="muted" role="status" data-pdf-msg></span></p></section>', 'page--col');
    }
    return page(head('Settings checklists', 'One checklist for each setting in Part III: working alone, the inpatient unit, groups and families.') +
      (SETS.length ? '<div class="stack">' + SETS.map(function (c) { return row('#/settings/' + c.id, c.ch, c.title, 'Chapter ' + c.ch + ' · ' + setDone(c) + ' of ' + setCount(c) + ' ticked'); }).join('') + '</div>' +
        '<section class="card pdf no-print" id="pdf"><p class="blk__t">All checklists in one PDF</p><p class="muted">One page per setting. ' + SET_NOTE + '</p><p class="actions"><button type="button" class="btn btn--solid" data-ctr="set-pdf" data-id="all">Create PDF</button> <span class="muted" role="status" data-pdf-msg></span></p></section>'
        : '<p class="muted">The checklists arrive with Chapters 12 to 15.</p>') +
      '<div class="callout callout--box"><p class="callout__title">The setting changes, the model does not</p><p>Each checklist follows the same order as the rest of CT-R: the adaptive mode first, then aspirations, action and strengthening. <a href="#/ward">Open ward view</a> for large text on duty.</p></div>', 'page--col');
  };
  function setPdf(btn) {
    var id = btn.getAttribute('data-id'), list = id === 'all' ? SETS : [setById(id)].filter(Boolean), msg = find('[data-pdf-msg]', main); if (!list.length) return;
    btn.disabled = true; msg.textContent = 'Creating…';
    var p = H.pdfPrefs(), pl = function (x) { return H.plain(x); };
    var spec = { paper: p.paper, blank: false, footer: app.ATTRIBUTION, footer2: 'Summary in this app’s own words of Beck, Grant, Inverso, Brinen and Perivoliotis (2021). A study aid, not a ward protocol and not part of the clinical record.', minPt: 7.500, maxPt: 10.500, maxPages: list.length, title: id === 'all' ? 'CT-R settings checklists' : list[0].title,
      chapters: list.map(function (q) {
        return { title: q.title, kicker: 'CT-R settings checklist · Chapter ' + q.ch, source: ['Book pages ' + q.pages, 'Tagalog is a draft for review'], running: q.title,
          topics: [{ topic: 'In one line', items: [pl(q.oneLine)] }].concat(arr(q.groups).map(function (g) { return { topic: g.title, items: arr(g.items).map(function (it) { return '[  ] ' + pl(it.text) + ' (p. ' + it.page + ')'; }) }; }),
            [{ topic: 'What you might say', items: arr(q.say).map(function (y) { return '"' + y.en + '" / "' + y.tl + '"'; }) }, { topic: 'Avoid', items: arr(q.avoid).map(pl) }]).filter(function (t) { return t.items.length && t.items[0]; }) };
      }) };
    H.loadPdf().then(function (PDF) { return PDF.generate(spec).then(function (r) { var name = 'CT-R-checklist-' + (id === 'all' ? 'all' : 'chapter-' + list[0].ch) + '.pdf'; PDF.save(r.blob, name); msg.textContent = 'Saved ' + name + ' (' + plural(r.pages, 'page') + '). Look in your downloads.'; }); })
      .catch(function (e) { msg.textContent = 'The PDF could not be made (' + ((e && e.message) || 'unknown error') + '). Please try again.'; }).then(function () { btn.disabled = false; });
  }

  /* ---------- ward view (#/ward): large text, only what to do, what to say and what to avoid. No quizzes. ---------- */
  TITLES.ward = 'Ward view';
  VIEWS.ward = function (id) {
    var q = qcById(id), s = setById(id);
    function tile(href, k, t, sub) { return '<a class="ward__tile" href="' + href + '"><span class="ward__k">' + esc(k) + '</span><span class="ward__t">' + esc(t) + '</span><span class="ward__sub">' + esc(sub) + '</span></a>'; }
    if (q) {
      return page('<div class="ward">' + head(q.title, q.oneLine, ['#/ward', 'Ward view']) +
        '<section class="card qc__s ward__s"><p class="blk__t">What to do</p><ol class="steps">' + arr(q.do).map(function (d) { return '<li><span class="qc__st qc__st--' + esc(d.stage) + '">' + esc((ST[d.stage] || {}).name || '') + '</span> ' + fmt(d.text) + '</li>'; }).join('') + '</ol></section>' +
        sayBlock(q.say, true) + qcList('Avoid', arr(q.avoid), 'qc__s--avoid ward__s') + safeBox(q.ch, true) +
        '<p class="actions no-print"><a class="btn" href="#/cards/' + esc(q.id) + '">Full card and PDF</a> <a class="btn" href="#/c/' + q.ch + '">Chapter ' + q.ch + '</a></p></div>', 'page--col');
    }
    if (s) {
      return page('<div class="ward">' + head(s.title, s.oneLine, ['#/ward', 'Ward view']) + setTally(s) + setGroups(s, true) + sayBlock(s.say, true) + qcList('Avoid', arr(s.avoid), 'qc__s--avoid ward__s') + safeBox(s.ch, true) +
        '<p class="actions no-print"><button type="button" class="btn" data-ctr="set-clear" data-id="' + esc(s.id) + '">Clear the ticks</button> <a class="btn" href="#/settings/' + esc(s.id) + '">Checklist and PDF</a> <a class="btn" href="#/c/' + s.ch + '">Chapter ' + s.ch + '</a></p></div>', 'page--col');
    }
    return page('<div class="ward">' + head('Ward view', 'Large text for use on duty: what to do, what to say and what to avoid. No quizzes here.') +
      (QC.length ? '<h2>When the challenge is</h2><div class="ward__grid">' + QC.map(function (c) { return tile('#/ward/' + c.id, 'Chapter ' + c.ch, c.short || c.title, c.oneLine); }).join('') + '</div>' : '') +
      (SETS.length ? '<h2>Where you are working</h2><div class="ward__grid">' + SETS.map(function (c) { return tile('#/ward/' + c.id, 'Chapter ' + c.ch, c.short || c.title, c.oneLine); }).join('') + '</div>' : '') +
      (STAGES.length ? '<h2>The order of the work</h2><section class="card ward__s"><ol class="steps">' + STAGES.map(function (g) { return '<li><strong>' + esc(g.name) + '.</strong> ' + esc(g.what) + '</li>'; }).join('') + '</ol></section>' : '') +
      safeBox(0, true) + '</div>', 'page--col');
  };

  /* ---------- appendices (#/appx/<letter>): study notes on Appendices A to H (data/appendix.js). The book's forms are not copied. ---------- */
  var APX = arr(window.CTR_APPX), BOOKX = window.CTR_BOOK || {};
  function apOf(n) { for (var i = 0; i < APX.length; i++) if (String(APX[i].n).toLowerCase() === String(n || '').toLowerCase()) return APX[i]; return null; }
  TITLES.appx = 'Appendices';
  VIEWS.appx = function (n) {
    var a = apOf(n);
    if (!a) return page(head('Appendices', 'Study notes on Appendices A to H. The book’s own forms are not copied here.', ['#/chapters', 'Chapters']) + '<div class="stack">' + APX.map(function (x) { return row('#/appx/' + x.n, x.n, x.title, 'Book ' + (/–/.test(x.pages) ? 'pages ' : 'page ') + x.pages); }).join('') + '</div>', 'page--col');
    var i = APX.indexOf(a), prev = APX[i - 1], next = APX[i + 1];
    return page(head('Appendix ' + a.n + ': ' + a.title, a.oneLine, ['#/chapters', 'Chapters']) +
      '<p class="muted">Book ' + (/–/.test(a.pages) ? 'pages ' : 'page ') + esc(a.pages) + '. In this app’s own words.</p>' +
      '<div class="note appx">' + arr(a.blocks).map(function (b) { return H.block(b); }).join('') + '</div>' +
      (arr(a.links).length ? '<p class="actions no-print">' + a.links.filter(function (l) { var m = /^#\/(c|settings|cards)\/(\w+)/.exec(l[0]); return !m || (m[1] === 'c' ? chOf(Number(m[2])) : m[1] === 'settings' ? setById(m[2]) : qcById(m[2])); }).map(function (l) { return '<a class="btn" href="' + esc(l[0]) + '">' + esc(l[1]) + '</a>'; }).join(' ') + '</p>' : '') +
      '<div class="callout callout--box"><p class="callout__title">The book’s forms</p><p>The forms themselves are not reproduced in this app. People who own the book can download them at <a href="' + esc(BOOKX.resources || '#') + '" target="_blank" rel="noopener">guilford.com/beck15-materials</a>.</p></div>' +
      '<p class="actions no-print">' + (prev ? '<a class="btn" href="#/appx/' + prev.n + '">Appendix ' + prev.n + '</a> ' : '') + (next ? '<a class="btn" href="#/appx/' + next.n + '">Appendix ' + next.n + '</a>' : '') + '</p>', 'page--col');
  };

  /* ---------- clicks ---------- */
  main.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-ctr]') : null; if (!b) return;
    var a = b.getAttribute('data-ctr'), P, s, v = b.getAttribute('data-v'), l, c;
    if (a === 'dr-pick') drPick(Number(b.getAttribute('data-o')));
    else if (a === 'qc-pdf') qcPdf(b);
    else if (a === 'set-pdf') setPdf(b);
    else if (a === 'set-tick') { var T = ticks(), sid = b.getAttribute('data-id'), k = b.getAttribute('data-k'), on2 = b.getAttribute('aria-pressed') !== 'true'; T[sid] = T[sid] || {}; if (on2) T[sid][k] = 1; else delete T[sid][k]; if (!Object.keys(T[sid]).length) delete T[sid]; store.set('chk', T); b.setAttribute('aria-pressed', String(on2)); var tl = find('[data-set-tally]', main), sq = setById(sid); if (tl && sq) tl.textContent = setDone(sq) + ' of ' + setCount(sq) + ' ticked. Ticks are saved on this device only and are not a clinical record.'; }
    else if (a === 'set-clear') { if (window.confirm('Clear every tick on this checklist?')) { var T2 = ticks(); delete T2[b.getAttribute('data-id')]; store.set('chk', T2); app.route({ keepScroll: true }); } }
    else if (a === 'dr-next') drNext();
    else if (a === 'again') { if (b.getAttribute('href') === location.hash) { e.preventDefault(); app.route(); } }
    else if (a === 'map-show' || a === 'map-hide') { flush(); P = pState(); s = P[v] || { boxes: {} }; s.shown = a === 'map-show'; P[v] = s; store.set('mapP', P); app.route({ keepScroll: true }); }
    else if (a === 'map-clear') { if (window.confirm('Clear what you wrote for this vignette?')) { P = pState(); delete P[v]; store.set('mapP', P); app.route(); } }
    else if (a === 'map-check') { P = pState(); s = P[v] || { boxes: {} }; s.checks = s.checks || {}; var on = b.getAttribute('aria-pressed') !== 'true'; if (on) s.checks[b.getAttribute('data-i')] = 1; else delete s.checks[b.getAttribute('data-i')]; P[v] = s; store.set('mapP', P); b.setAttribute('aria-pressed', String(on)); }
    else if (a === 'map-new') { var all = maps(), id = 'm' + Date.now().toString(36); all[id] = { label: '', created: Date.now(), updated: Date.now(), boxes: {} }; store.set('maps', all); location.hash = '#/map/b/' + id; }
    else if (a === 'map-del') { if (window.confirm('Delete this map? This cannot be undone.')) { clearTimeout(saveT); var al = maps(); delete al[b.getAttribute('data-id')]; store.set('maps', al); location.hash = '#/map'; } }
    else if (a === 'map-pdf') mapPdf(b);
    else if (a === 'act-pick') { l = acts().filter(function (x) { return x.done || x.note; }); l.push({ ch: Number(b.getAttribute('data-n')), i: Number(b.getAttribute('data-i')), start: H.today(), done: 0, note: '' }); store.set('actions', l); app.route({ keepScroll: true }); }
    else if (a === 'act-done' || a === 'act-drop') { l = acts(); c = actCur(l); if (!c) return; if (a === 'act-done') c.done = H.today(); else l.splice(l.indexOf(c), 1); store.set('actions', l); app.route(); }
  });
  window.addEventListener('hashchange', function () { clearTimeout(saveT); });

  /* ---------- search ---------- */
  function add(ttl, text, href, kind) { app.SEARCH_INDEX.push({ title: H.plain(ttl), text: H.plain(text), href: href, kind: kind }); }
  add('Recovery Map', 'Recovery Map trainer practice vignette blank map interests aspirations challenges positive action empowerment PDF', '#/map', 'Practice');
  arr(M.vignettes).forEach(function (x) { add(x.title, x.focus + '. ' + x.text.join(' '), '#/map/p/' + x.id, 'Practice'); });
  STAGES.forEach(function (s) { add(s.name, s.what + ' ' + s.how.join('. ') + ' ' + s.tl, '#/stages', 'Stage'); });
  SAY.forEach(function (x) { add('What would you say?', x.situation + ' ' + x.options[x.answer], '#/say/ch-' + x.ch, 'Practice'); });
  arr((X.language || {}).pairs).forEach(function (p) { add(p.use, 'Instead of: ' + p.old + '. ' + p.why, '#/language', 'Language'); });
  add('CBT and CT-R', (X.compare || {}).intro + ' ' + arr((X.compare || {}).rows).map(function (r) { return r.join(' '); }).join(' '), '#/compare', 'Practice');
  QC.forEach(function (q) { add(q.title, [q.oneLine].concat(arr(q.looks), arr(q.beliefs), arr(q.do).map(function (d) { return d.text; }), arr(q.say).map(function (y) { return y.en + ' ' + y.tl; }), arr(q.avoid)).join('. ') + ' challenge card ward PDF', '#/cards/' + q.id, 'Card'); });
  SETS.forEach(function (q) { add(q.title, [q.oneLine].concat(arr(q.groups).map(function (g) { return g.title + ': ' + arr(g.items).map(function (it) { return it.text; }).join('. '); }), arr(q.say).map(function (y) { return y.en + ' ' + y.tl; }), arr(q.avoid)).join('. ') + ' settings checklist PDF', '#/settings/' + q.id, 'Checklist'); });
  APX.forEach(function (x) { add('Appendix ' + x.n + ': ' + x.title, x.oneLine + ' ' + arr(x.blocks).map(function (b) { return [b.title, b.text].concat(arr(b.items), arr(b.head), [].concat.apply([], arr(b.rows))).filter(Boolean).join('. '); }).join(' '), '#/appx/' + x.n, 'Appendix'); });
  add('Ward view', 'Large text on duty ward mode what to do what to say avoid challenge settings checklist nurses station', '#/ward', 'Practice');
  add('This week’s action', 'One action this week try on duty reflection', '#/action', 'Practice');
  CH.forEach(function (c) { arr(c.action).forEach(function (x) { add('Ch. ' + c.n + ' action', x.text, '#/c/' + c.n + '/guide/x-action', 'Action'); }); });

  return {
    leave: function () { flush(); DR = null; },
    meta: {
      map: function () { var P = pState(), n = arr(M.vignettes).filter(function (x) { return (P[x.id] || {}).shown; }).length; return n + ' of ' + arr(M.vignettes).length + ' practised'; },
      stages: function () { return rightN('stage', DRILL) + ' of ' + DRILL.length + ' right'; },
      say: function () { return rightN('say', SAY) + ' of ' + SAY.length + ' right'; },
      action: function () { var a = actCur(); return a ? 'Chapter ' + a.ch + ' in progress' : acts().filter(function (x) { return x.done; }).length + ' done'; },
      cards: function () { return QC.length ? plural(QC.length, 'one-page card') : 'With Chapters 7 to 11'; },
      settings: function () { return SETS.length ? plural(SETS.length, 'checklist') : 'With Chapters 12 to 15'; },
      ward: function () { return 'Large text for duty'; },
      language: function () { return 'Say this, not that'; },
      compare: function () { return 'What changes'; }
    }
  };
};
