/* Ранній хук: lampainit-invc.js на сервері підвантажує цей файл на самому старті.
 * Сюди можна додавати речі без змін на сервері. Зараз — заставка KAGANETS UA. */
(function () {
    var loaded = !!window.__kg_early; window.__kg_early = true;
    if (loaded || window.__kg_splash) return; // заставку вже підвантажив сервер
    var base = 'https://crux1974.github.io/Lampa/splash/';
    try { if (localStorage.getItem('kg_splash_off') === '1') return; } catch (e) { }
    var s = document.createElement('script');
    s.src = base + 'splash.js?v=' + Math.floor(Date.now() / 36e5);
    (document.head || document.documentElement).appendChild(s);
})();
