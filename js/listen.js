/* Listen: read aloud for the study guides and high-yield pages. This file only turns this app's content into plain text;
   the player is the shared one from the isabella-voice repo (same for every app, device voice by default), as in Stahl.
   It is fetched when the app starts, after the page is drawn, and is optional: without a connection on a first visit there is
   simply no Listen button. After that the service worker keeps a copy, so the device voice also works offline.
   Isabella recordings: app id "cbt5", track keys "ch01/guide" and "ch01/high-yield". Text changes need a new recording;
   until then the changed section is read with the device voice. */
(function () {
  'use strict';
  var A = window.SP && window.SP._app, SRC = 'https://isaymotion.github.io/isabella-voice/voice.js';
  if (!A) return;
  var plain = A.plain, arr = A.arr;
  function dot(s) { s = plain(s); return !s || /[.!?:]$/.test(s) ? s : s + '.'; }
  function blockItems(b) {
    var out = [], add = function (s) { s = dot(s); if (s) out.push(s); };
    if (b.t === 'table') { add('There is a table here to read on the screen' + (b.title ? ': ' + plain(b.title) : '')); return out; }
    if (b.t === 'key') add('Remember this'); else if (b.t === 'caution' && !b.title) add('Watch out');
    if (b.title) add((b.t === 'example' ? 'Example: ' : '') + b.title);
    String(b.text || '').split(/\n+/).forEach(add);
    arr(b.items).forEach(add);
    return out;
  }
  function track(n, kind) {
    var c = A.chapterOf(n), id = 'ch' + ('0' + c.n).slice(-2);
    if (kind === 'hy') return { key: id + '/high-yield', title: 'Chapter ' + c.n + ' high yield', sections: A.hyTopics(c).map(function (g) { return { id: g.id, title: plain(g.topic), items: g.items.map(function (x) { return dot(x.text); }) }; }) };
    return { key: id + '/guide', title: 'Chapter ' + c.n + ' study guide', sections: [{ id: 'intro', title: 'Introduction', items: [dot('Chapter ' + c.n + ': ' + plain(c.title)), dot(c.strapline), 'After this chapter you can:'].concat(arr(c.objectives).map(dot)) }].concat(arr(c.sections).map(function (s) {
      return { id: s.id, title: plain(s.title), items: arr(s.blocks).reduce(function (a, b) { return a.concat(blockItems(b)); }, []) };
    })) };
  }
  A.voiceTrack = track;   // also what a recording tool needs
  var cur = {}, ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15 9a4.2 4.2 0 0 1 0 6M17.6 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  function label(key) { return cur.key !== key ? 'Listen' : cur.playing ? 'Pause' : 'Resume'; }
  function start() {
    var V = window.IsabellaVoice; if (!V) return;
    V.init({ app: 'cbt5', get: A.store.get, set: A.store.set, tabbar: '.tabbar' });
    A.listenBtn = function (n, kind) {
      return '<button type="button" class="filter listen-btn" data-listen="' + n + '/' + kind + '">' + ICON + '<span>' + label(track(n, kind).key) + '</span></button>';
    };
    A.paintListen();
    document.addEventListener('isabellavoice', function (e) {
      cur = e.detail || {};
      Array.prototype.forEach.call(document.querySelectorAll('[data-listen]'), function (b) { var k = b.getAttribute('data-listen').split('/'), l = label(track(k[0], k[1]).key), s = b.querySelector('span'); if (s.textContent !== l) s.textContent = l; });
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-listen]') : null; if (!b) return;
      var k = b.getAttribute('data-listen').split('/'); V.toggle(track(k[0], k[1]));
    });
  }
  if (window.IsabellaVoice) { start(); return; }
  if (!/^https?:$/.test(location.protocol)) return;
  var s = document.createElement('script'); s.src = SRC; s.async = true; s.onload = start; s.onerror = function () { /* no connection: the app works without Listen */ };
  document.head.appendChild(s);
})();
