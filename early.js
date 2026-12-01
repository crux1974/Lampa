/* Ранній хук: lampainit-invc.js на сервері підвантажує цей файл на самому старті.
 * Сюди можна додавати речі без змін на сервері. Зараз — заставка KAGANETS UA і українська мова даних TMDB. */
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
