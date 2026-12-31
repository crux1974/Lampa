/*!
 * Меню джерел переїхало в online_table.js.
 * Цей файл лишився, щоб старе посилання в «Розширеннях» далі працювало.
 */
(function () {
    'use strict';

    if (window.lampa_stream_nodes_plugin || window.lampa_online_table_plugin || window.lampa_stream_nodes_moved) return;
    window.lampa_stream_nodes_moved = true;

    var script = document.createElement('script');
    script.src = 'https://crux1974.github.io/Lampa/online_table.js';
    (document.head || document.documentElement).appendChild(script);
})();
