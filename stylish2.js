/*!
 * Стильний інтерфейс 3.0 тепер має адресу https://crux1974.github.io/Lampa/stylish.js
 * Цей файл лишився для старих посилань: він просто підключає stylish.js.
 */
(function () {
    'use strict';
    if (!window.Lampa || !Lampa.Storage) return; // Lampa перевіряє, що файл — плагін для Lampa.
    if (window.__sui_extra) return;
    var s = document.scripts;
    for (var i = 0; i < s.length; i++) if (/\/stylish\.js(\?|$)/.test(s[i].src || '')) return;
    var el = document.createElement('script');
    el.src = 'https://crux1974.github.io/Lampa/stylish.js';
    el.async = true;
    document.head.appendChild(el);
})();
