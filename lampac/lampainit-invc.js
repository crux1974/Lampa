// Lampac: /opt/lampac-ng/plugins/override/lampainit-invc.js
var lampainit_invc = {};

/* 0) Ранній хук із GitHub (заставка KAGANETS UA тощо) — зміни без оновлення сервера */
(function () {
  try {
    var off = false; try { off = localStorage.getItem('kg_splash_off') === '1'; } catch (z) {}
    var h = document.head || document.documentElement, v = Math.floor(Date.now() / 36e5);
    if (!off) {
      // стандартну заставку Лампи ховаємо одразу, поки вантажиться наша (без «мигання» старої)
      var st = document.createElement('style'); st.id = 'kg-prehide';
      st.textContent = '.welcome{visibility:hidden!important}body{background:#111216!important}';
      h.appendChild(st);
      setTimeout(function () { if (!document.getElementById('kg-splash')) { var p = document.getElementById('kg-prehide'); if (p) p.parentNode.removeChild(p); } }, 4000);
      var sp = document.createElement('script'); sp.src = 'https://crux1974.github.io/Lampa/splash/splash.js?v=' + v; h.appendChild(sp);
      window.__kg_early = true;
    }
    var e = document.createElement('script');
    e.src = 'https://crux1974.github.io/Lampa/early.js?v=' + v;
    h.appendChild(e);
  } catch (x) {}
})();

/* 0а) Стара копія «Стильного інтерфейсу» в «Розширеннях» не повинна перебивати свіжу з сервера */
(function () {
  try {
    var raw = localStorage.getItem('plugins'); if (!raw) return;
    var list = JSON.parse(raw); if (!Array.isArray(list)) return;
    var keep = list.filter(function (p) { var u = (p && (p.url || p.link || p)) + ''; return !/crux1974\.github\.io\/Lampa\/stylish(2|_ui)?\.js/i.test(u); });
    if (keep.length !== list.length) localStorage.setItem('plugins', JSON.stringify(keep));
  } catch (e) {}
})();

/* 0б) «Стильний інтерфейс» — сервер підключає сам, на будь-якій адресі (старій і новій).
 * Якщо його ще й додано в «Розширення», повторне завантаження нічого не зробить (є захист у плагіні). */
(function () {
  var n = 0;
  (function go() {
    if (window.Lampa && Lampa.Listener && Lampa.Storage) {
      if (window.__sui_base) return;
      var s = document.createElement('script');
      s.src = 'https://crux1974.github.io/Lampa/stylish.js?v=' + Math.floor(Date.now() / 6e4); // щохвилини нове посилання — телефон не тримає стару копію
      (document.head || document.documentElement).appendChild(s);
    } else if (n++ < 600) setTimeout(go, 100);
  })();
})();

/* 1) Застосунок Каганець UA (LG webOS): підвантажуємо заміну webOSTV.js і меню адрес ◀ */
(function () {
  var named = null;
  try { named = JSON.parse(window.name || 'null'); } catch (e) {}
  var isApp = !!(named && named.alco) || /Web0S|webOS/i.test(navigator.userAgent);
  if (!isApp) return;
  var base = 'https://crux1974.github.io/Lampa/webos/app/';
  function sync(url) {
    try { var x = new XMLHttpRequest(); x.open('GET', url + '?v=' + Date.now(), false); x.send(null); if (x.status === 200) (0, eval)(x.responseText); } catch (e) { console.log('alco load', url, e); }
  }
  sync(base + 'webos_shim.js');   // до старту Lampa: телевізор розпізнається як LG
  var s = document.createElement('script'); s.src = base + 'menu.js?v=' + Date.now();
  (document.head || document.documentElement).appendChild(s);
})();

/* 2) Прибирає зі списку розширень лише старі плагіни Alcopac (lampac-go) */
var sui_old = /92-5-178-165\.sslip\.io\/(plugins\/)?(account|syncpro|audiobot|webplayer|cdn_direct|anti-dmca|wasm_loader|startpage|ts|external_player|ads|youtube_feed|migrate|theme|netflix_ui|screensaver|remote|stats|opensubs|dualsubs|player_redesign|hls_tracks|voice_switcher)\.js\?v=none/;
function sui_clean_list(list) { return (list || []).filter(function (p) { return !sui_old.test((p && (p.url || p)) + ''); }); }
try {
  var raw = localStorage.getItem('plugins');
  if (raw) { var arr = JSON.parse(raw), clean = sui_clean_list(arr); if (clean.length !== arr.length) localStorage.setItem('plugins', JSON.stringify(clean)); }
} catch (e) {}

/* 3) Міст http → https для сторонніх плагінів.
 * Сторінка Lampa відкрита через https, а браузер не дає https-сторінці вантажити http-скрипти й запити
 * («змішаний вміст»). Тому адреси з MAP непомітно переводимо на наш сервер, який проксіює їх (Caddy: /ext/...).
 * Код плагінів не копіюється — вантажиться оригінал автора через проксі. */
(function () {
  var MAP = {};
  // LampaUA (buttons.js, myid.js…) — завжди через сервер: з дому їх ріже фільтр VPN (безкоштовні DDNS-домени)
  MAP['http://lampaua.mooo.com'] = '/ext/ua';
  MAP['https://lampaua.mooo.com'] = '/ext/ua';
  // сайти, недоступні з дому (через VPN/фільтри) — завжди через сервер
  MAP['https://num.jac-red.ru'] = '/ext/numred';
  MAP['http://num.jac-red.ru'] = '/ext/numred';
  function fix(u) {
    if (typeof u !== 'string') return u;
    for (var k in MAP) {
      if (u.indexOf(k) === 0) {
        var c = u.charAt(k.length);
        if (!c || c === '/' || c === '?' || c === '#') return location.origin + MAP[k] + u.slice(k.length);
      }
    }
    return u;
  }
  window.sui_bridge_fix = fix;
  try {
    var op = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, u) { arguments[1] = fix(u); return op.apply(this, arguments); };
  } catch (e) {}
  try {
    if (window.fetch) { var f = window.fetch; window.fetch = function (i, o) { if (typeof i === 'string') i = fix(i); return f.call(this, i, o); }; }
  } catch (e) {}
  try {
    var d = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
    if (d && d.set) Object.defineProperty(HTMLScriptElement.prototype, 'src', { get: d.get, set: function (v) { d.set.call(this, fix(v)); }, configurable: true, enumerable: d.enumerable });
    var sa = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (n, v) { if (this.tagName === 'SCRIPT' && String(n).toLowerCase() === 'src') v = fix(v); return sa.call(this, n, v); };
  } catch (e) {}
})();

/* 4) Наші плагіни для всіх пристроїв, що відкривають цей сервер: «ID для сервера» (ключ пристрою і розділ «Доступ») і редактор кнопок LampaUA */
lampainit_invc.appload = function () {
  function has(n) { var a = document.scripts; for (var i = 0; i < a.length; i++) if ((a[i].src || '').indexOf(n) >= 0) return true; return false; }
  function add(u) {
    if (has(u.split('/').pop())) return;
    var s = document.createElement('script'); s.src = u; s.async = true;
    (document.head || document.documentElement).appendChild(s);
  }
  add('https://crux1974.github.io/Lampa/filmix2.js');
  // редактор кнопок від LampaUA (оригінал автора; на https іде через міст /ext/lampaua).
  // Трохи пізніше — щоб не завантажити вдруге, якщо він уже є серед плагінів CUB.
  setTimeout(function () { add('http://lampaua.mooo.com/buttons.js'); }, 6000);
};
lampainit_invc.appready = function () {};
lampainit_invc.first_initiale = function () {};
