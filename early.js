/* Ранній хук: lampainit-invc.js на сервері підвантажує цей файл на самому старті.
 * Сюди можна додавати речі без змін на сервері. Зараз — заставка KAGANETS UA і українська мова даних TMDB. */

/* Стартові налаштування Каганця (кнопка «Зробити мої налаштування стартовими» у Стильному інтерфейсі).
 * Новий пристрій бере їх із сервера; уже змінене на пристрої не чіпаємо. Вимкнути: localStorage.kg_defaults_off = '1' */
(function () {
    try { if (localStorage.getItem('kg_defaults_off') === '1') return; } catch (e) { return; }
    var x = new XMLHttpRequest();
    try { x.open('GET', '/jm/defaults?t=' + Date.now(), true); } catch (e) { return; }
    x.timeout = 8000;
    x.onload = function () {
        try {
            var r = JSON.parse(x.responseText || '{}'), d = r.data || {};
            if (!r.ver || localStorage.getItem('kg_defaults_ver') === r.ver) return;
            var first = !localStorage.getItem('kg_defaults_ver'), n = 0;
            for (var k in d) if (Object.prototype.hasOwnProperty.call(d, k) && localStorage.getItem(k) === null) { localStorage.setItem(k, d[k]); n++; }
            localStorage.setItem('kg_defaults_ver', r.ver);
            // перший запуск на новому пристрої: один перезапуск, щоб усе підхопилося
            if (first && n > 0 && !sessionStorage.getItem('kg_defaults_rl')) { sessionStorage.setItem('kg_defaults_rl', '1'); setTimeout(function () { location.reload(); }, 300); }
        } catch (e) { }
    };
    x.send();
})();

/* Усі фільми й серіали — українською (дані TMDB у всіх категоріях).
 * Вимкнути на пристрої: localStorage.kg_uk_off = '1' */
(function () {
    try {
        if (localStorage.getItem('kg_uk_off') === '1') return;
        if (localStorage.getItem('tmdb_lang') !== 'uk') localStorage.setItem('tmdb_lang', 'uk');
    } catch (e) { }
    // якщо синхронізація CUB поверне іншу мову — ставимо назад після старту
    var n = 0;
    (function fix() {
        try {
            if (window.Lampa && Lampa.Storage && window.appready) {
                if (Lampa.Storage.get('tmdb_lang', '') !== 'uk') Lampa.Storage.set('tmdb_lang', 'uk');
                return;
            }
        } catch (e) { }
        if (n++ < 300) setTimeout(fix, 200);
    })();
})();

(function () {
    var loaded = !!window.__kg_early; window.__kg_early = true;
    if (loaded || window.__kg_splash) return; // заставку вже підвантажив сервер
    var base = 'https://crux1974.github.io/Lampa/splash/';
    try { if (localStorage.getItem('kg_splash_off') === '1') return; } catch (e) { }
    var s = document.createElement('script');
    s.src = base + 'splash.js?v=' + Math.floor(Date.now() / 36e5);
    (document.head || document.documentElement).appendChild(s);
})();

/* «Вийти» з Lampa у наших застосунках.
 * Android (Каганець UA): Lampa там «браузер» і на виході робить history.back() — нікуди. Закриваємо через KgApp.exit().
 * LG webOS: Lampa робить window.close(); якщо телевізор його ігнорує — повертаємось у меню ТВ (platformBack). */
(function () {
    try {
        if (window.KgApp && typeof window.KgApp.exit === 'function') {
            var hb = window.history.back;
            window.history.back = function () {
                try { window.KgApp.exit(); return; } catch (e) { }
                return hb.apply(window.history, arguments);
            };
        }
        var palm = window.PalmSystem, wo = window.webOS;
        if ((palm && palm.platformBack) || (wo && wo.platformBack) || /Web0S|webOS/i.test(navigator.userAgent)) {
            var wc = window.close;
            window.close = function () {
                try { if (typeof wc === 'function') wc.call(window); } catch (e) { }
                setTimeout(function () {
                    try { if (window.PalmSystem && window.PalmSystem.platformBack) return window.PalmSystem.platformBack(); } catch (e) { }
                    try { if (window.webOS && window.webOS.platformBack) window.webOS.platformBack(); } catch (e) { }
                }, 300);
            };
            // якщо Lampa не впізнала телевізор і пішла «браузерним» шляхом (history.back) — теж виходимо
            if (!(window.KgApp && window.KgApp.exit)) window.history.back = function () { window.close(); };
        }
    } catch (e) { }
})();
