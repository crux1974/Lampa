/*!
 * Стильний інтерфейс — тепер одним плагіном «Стильний інтерфейс 3.0».
 * Цей файл лишився для старих посилань: він просто підключає stylish2.js
 * (мітки на постерах, серіали й годинник перенесено в розділ «5. Постери й серіали»).
 */
(function () {
    'use strict';
    if (!window.Lampa || !Lampa.Storage) return; // Lampa перевіряє, що файл — плагін для Lampa.
    var s = document.scripts;
    for (var i = 0; i < s.length; i++) if ((s[i].src || '').indexOf('stylish2.js') >= 0) return;
    if (window.__sui_extra || window.lampa_style_plugin) return;
    var el = document.createElement('script');
    el.src = 'https://crux1974.github.io/Lampa/stylish2.js';
    el.async = true;
    document.head.appendChild(el);
})();
