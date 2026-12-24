/* Class star game. BOARD_URL is the web app address from the Google Sheet. */
var BOARD_URL = 'https://script.google.com/macros/s/AKfycbwLVdBKsJt88ZCrRiZTU_fchdVDqwOm2xFFOpu2ZDO0TmP87Wi7iEmkjQUy9R4oCPtPhA/exec';
(function () {
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var me = get('nick', ''), best = get('stars', {});
  var page = (location.pathname.split('/').pop() || '').replace('.html', '');
  var css = document.createElement('style');
  css.textContent = '.gm{margin:12px auto;max-width:32rem;padding:10px 14px;border:2px solid #d6b473;border-radius:14px;background:#fffdf9;color:#15515d;text-align:center;direction:rtl}' +
    '.gm input{font:inherit;padding:6px 10px;border:1px solid #d6b473;border-radius:10px;max-width:10rem}.gm button{font:inherit;padding:6px 16px;margin-inline-start:8px;border:2px solid #15515d;border-radius:10px;background:#15515d;color:#fff;cursor:pointer}' +
    '.gm ol{list-style:none;padding:0;margin:6px 0 0}.gs{margin-inline-start:auto;color:#a4502f}';
  document.head.appendChild(css);
  function send() {
    if (!BOARD_URL || !me || !best[page]) return Promise.resolve();
    return fetch(BOARD_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ name: me, story: page, stars: best[page] }) }).catch(function () {});
  }
  var box = document.createElement('div'); box.className = 'gm';
  var board = document.createElement('div');
  function line(tag, text, parent) { var x = document.createElement(tag); x.textContent = text; parent.appendChild(x); return x; }
  function ask() {
    box.textContent = '';
    if (me) {
      line('span', 'أَهْلًا ' + me + ' ⭐', box);
      line('button', 'تَغْيِيرُ الِاسْمِ', box).onclick = function () { me = ''; best = {}; put('stars', best); put('nick', me); ask(); };
      return;
    }
    line('div', 'اُكْتُبِ اسْمَكَ فِي اللُّعْبَةِ (لَقَبًا):', box);
    var i = document.createElement('input'); i.maxLength = 14; i.setAttribute('aria-label', 'اللقب'); box.appendChild(i);
    line('button', 'اِلْعَبْ', box).onclick = function () { me = i.value.trim(); if (!me) return; put('nick', me); ask(); send(); };
  }
  function show() {
    if (!BOARD_URL) return;
    fetch(BOARD_URL).then(function (r) { return r.json(); }).then(function (top) {
      board.textContent = ''; line('b', '🏆 أَبْطَالُ القِسْمِ', board);
      var o = document.createElement('ol'); board.appendChild(o);
      top.forEach(function (p, n) { line('li', ['🥇', '🥈', '🥉'][n] + ' ' + p.name + ' — ⭐ ' + p.stars, o); });
    }).catch(function () {});
  }
  ask();
  var main = document.querySelector('main');
  if (page === 'arabic') {
    board.className = 'gm';
    var h = main.querySelector('h2'); main.insertBefore(box, h); main.insertBefore(board, h);
    [].forEach.call(main.querySelectorAll('li a'), function (a) {
      var s = best[a.getAttribute('href').replace('.html', '')]; if (s) line('span', '⭐ ' + s, a).className = 'gs';
    });
    show();
    return;
  }
  var hero = document.querySelector('.hero'); hero.parentNode.insertBefore(box, hero);
  var back = document.createElement('a'); back.href = 'arabic.html'; back.textContent = '🏆 كُلُّ القِصَصِ وَالأَبْطَالُ'; back.style.cssText = 'display:block;text-align:center;color:#15515d;margin:8px';
  hero.parentNode.insertBefore(back, box);
  var old = window.score, t;
  window.score = function (first) {
    old(first);
    var n = 0; for (var k in got) n += got[k] || 0;
    if (n > (best[page] || 0)) { best[page] = n; put('stars', best); clearTimeout(t); t = setTimeout(send, 1500); }
  };
})();
