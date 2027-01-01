/* ===== SUI3 PRELUDE ===== */
/* Стильний інтерфейс 3.0 — «Свій стиль на цьому пристрої»: до старту, щоб тема з CUB не перебила */
(function () { try { if (localStorage.getItem('sui_dev_on') === '1') { var d = localStorage.getItem('sui_dev_style'); if (d !== null) localStorage.setItem('sui_style_active', d); } } catch (e) {} })();
/* ===== /SUI3 PRELUDE ===== */
/*!
 * Стильний інтерфейс 2.0 — плагін для Lampa
 * https://github.com/crux1974/Lampa
 *
 * Розділ «Зовнішній вигляд» — власний код плагіна.
 * Розділ «Інформаційна панель» побудовано на основі плагіна
 * «Інтерфейс +» (interface+.js) автора ko31k — https://github.com/ko31k/LMP
 * Код змінено: власне меню українською, прибрано функції, які не ввійшли
 * до «Стильного інтерфейсу». Оригінальна ліцензія — нижче.
 *
 * MIT License
 *
 * Copyright (c) 2025 ko31k
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(function () {
    'use strict';
    if (window.__sui_base) return; // уже завантажено (сервер + список розширень)
    window.__sui_base = true;


    var SUI_VERSION = '3.0.01010851';
    // Функції «Інтерфейс +», яких немає в меню «Стильного інтерфейсу», вимкнені
    var SUI_FORCED = {
        interface_mod_new_theme_select: 'default',
        interface_mod_new_hide_info_panel: false,
        interface_mod_new_mobile_center: false,
        interface_mod_new_hide_tagline: false,
        interface_mod_new_colored_ratings: false,
        interface_mod_new_colored_status: false,
        interface_mod_new_all_buttons_v1: false,
        interface_mod_new_icon_only: false,
        interface_mod_new_colored_buttons: false,
        interface_mod_new_hide_year_title: false,
        interface_mod_new_year_on_cards: false,
        interface_mod_new_rating_on_cards: false,
        interface_mod_new_alt_badges: false,
        interface_mod_new_type_badges: false,
        interface_mod_new_alt_type_badges: false,
        interface_mod_new_episode_alt_cards: false,
        interface_mod_new_episode_numbers_only: false,
        interface_mod_new_mt: '-0.5',
        interface_mod_new_mb: '1'
    };
    try {
        Object.keys(SUI_FORCED).forEach(function (k) {
            var cur = Lampa.Storage.get(k, '__none__');
            if (String(cur) !== String(SUI_FORCED[k])) Lampa.Storage.set(k, SUI_FORCED[k]);
        });
    } catch (e) { }

    var SUI_STYLE = (function () { try { var th = localStorage.getItem('kg_theme'); return String((th && th !== 'none' ? localStorage.getItem('kg_theme_style') : Lampa.Storage.get('sui_style_active', '')) || ''); } catch (e) { return ''; } })();
    var IFX_TITLE_SIZE_DEFAULT = 0.75;
    var IFX_TMDB_UA_TTL_MS = 1000 * 60 * 60 * 24 * 2;
    var IFX_TMDB_UA_CACHE_PREFIX = 'ifx_tmdb_ua_title_v1.7:';
    if (!String.prototype.startsWith) {
        String.prototype.startsWith = function (searchString, position) {
            position = position || 0;
            return this.indexOf(searchString, position) === position;
        };
    }
    function plural(n, one, two, five) {
        n = Math.abs(n) % 100;
        if (n >= 5 && n <= 20) return five;
        n = n % 10;
        if (n === 1) return one;
        if (n >= 2 && n <= 4) return two;
        return five;
    }
    function getBool(key, def) {
        var v = Lampa.Storage.get(key, def);
        if (typeof v === 'string') v = v.trim().toLowerCase();
        return v === true || v === 'true' || v === 1 || v === '1';
    }
    function cacheGet(key) {
        try {
            var raw = Lampa.Storage.get(key);
            if (!raw) return null;
            var obj = (typeof raw === 'string') ? JSON.parse(raw) : raw;
            if (!obj || !obj.t || !obj.v) return null;
            if ((Date.now() - obj.t) > IFX_TMDB_UA_TTL_MS) return null;
            return String(obj.v || '').trim();
        } catch (e) { return null; }
    }
    function cacheSet(key, val) {
        try {
            var obj = { t: Date.now(), v: String(val || '').trim() };
            Lampa.Storage.set(key, JSON.stringify(obj));
        } catch (e) { }
    }
    function tmdbCacheKey(movie) {
        if (!movie) return '';
        var id = movie.tmdb_id || movie.id;
        if (!id) return '';
        var isTvShow = (
            /tv|serial/i.test(movie.type || movie.media_type) ||
            movie.number_of_seasons > 0 ||
            (movie.seasons && movie.seasons.length > 0) ||
            movie.first_air_date
        );
        var type = isTvShow ? 'tv' : 'movie';
        return IFX_TMDB_UA_CACHE_PREFIX + type + ':' + String(id);
    }
    function isMonoEnabled() {
        try {
            return getBool('interface_mod_new_mono_mode', false);
        } catch (e) {
            return false;
        }
    }
    function isMonoFor(settingKey) {
        return isMonoEnabled() && getBool(settingKey, false);
    }
    function applyMonoBadgeStyle(el) {
        if (!el || !el.style) return;
        [
            'background-color', 'color', 'border', 'border-color', 'border-width', 'border-style',
            'box-shadow', 'text-shadow'
        ].forEach(function (p) {
            try { el.style.removeProperty(p); } catch (e) { }
        });
        el.style.setProperty('border-width', '1px', 'important');
        el.style.setProperty('border-style', 'solid', 'important');
        el.style.setProperty('border-color', 'rgba(255,255,255,.45)', 'important');
        el.style.setProperty('background-color', 'rgba(255,255,255,.08)', 'important');
        el.style.setProperty('color', '#fff', 'important');
    }
    function calculateAverageEpisodeDuration(movie) {
        if (!movie || typeof movie !== 'object') return 0;
        var total = 0,
            count = 0;
        if (Array.isArray(movie.episode_run_time) && movie.episode_run_time.length) {
            movie.episode_run_time.forEach(function (m) {
                if (m > 0 && m <= 200) {
                    total += m;
                    count++;
                }
            });
        } else if (Array.isArray(movie.seasons)) {
            movie.seasons.forEach(function (s) {
                if (Array.isArray(s.episodes)) {
                    s.episodes.forEach(function (e) {
                        if (e.runtime && e.runtime > 0 && e.runtime <= 200) {
                            total += e.runtime;
                            count++;
                        }
                    });
                }
            });
        }
        if (count > 0) return Math.round(total / count);
        if (movie.last_episode_to_air && movie.last_episode_to_air.runtime &&
            movie.last_episode_to_air.runtime > 0 && movie.last_episode_to_air.runtime <= 200) {
            return movie.last_episode_to_air.runtime;
        }
        return 0;
    }
    function formatDurationMinutes(minutes) {
        if (!minutes || minutes <= 0) return '';
        var h = Math.floor(minutes / 60),
            m = minutes % 60,
            out = '';
        if (h > 0) {
            out += h + ' ' + plural(h, 'година', 'години', 'годин');
            if (m > 0) out += ' ' + m + ' ' + plural(m, 'хвилина', 'хвилини', 'хвилин');
        } else {
            out += m + ' ' + plural(m, 'хвилина', 'хвилини', 'хвилин');
        }
        return out;
    }

    Lampa.Lang.add({
        interface_mod_new_group_title: {
            en: 'Interface +',
            uk: 'Інтерфейс +'
        },
        interface_mod_new_plugin_name: {
            en: 'Interface +',
            uk: 'Інтерфейс +'
        },
        interface_mod_new_hide_info_panel: {
            en: 'Hide info panel',
            uk: 'Приховати інфо-панель'
        },
        interface_mod_new_hide_info_panel_desc: {
            en: 'Completely hides the info panel with details',
            uk: 'Повністю приховує панель з інформацією (тривалість, жанри тощо)'
        },
        interface_mod_new_info_panel: {
            en: 'New info panel',
            uk: 'Нова інфо-панель'
        },
        interface_mod_new_info_panel_desc: {
            en: 'Colored and rephrased info line',
            uk: 'Кольорова та перефразована інформаційна панель'
        },
        interface_mod_new_margins_menu: {
            en: 'Configure panel margins',
            uk: 'Налаштувати відступи для панелі'
        },
        interface_mod_new_margins_menu_desc: {
            en: 'Allows changing top and bottom margins for the info panel',
            uk: 'Дозволяє змінити відступ зверху чи знизу для інфо-панелі'
        },
        interface_mod_new_mt: {
            en: 'Edit top margin',
            uk: 'Редагувати відступ зверху'
        },
        interface_mod_new_mt_desc: {
            en: 'Default: -0.5. Supports "+" and "-" values.',
            uk: 'За замовчуванням -0.5. Можна вводити як додатні, так і від\'ємні значення.'
        },
        interface_mod_new_mb: {
            en: 'Edit bottom margin',
            uk: 'Редагувати відступ знизу'
        },
        interface_mod_new_mb_desc: {
            en: 'Default: 1. Supports "+" and "-" values.',
            uk: 'За замовчуванням 1. Можна вводити як додатні, так і від\'ємні значення.'
        },
        interface_mod_new_mobile_center: {
            en: 'Mobile centering',
            uk: 'Центрування на мобільних'
        },
        interface_mod_new_mobile_center_desc: {
            en: 'Center title, info and buttons on portrait screens',
            uk: 'Центрувати заголовок, інфо-панель та кнопки на вертикальних екранах'
        },
        interface_mod_new_hide_tagline: {
            en: 'Hide tagline',
            uk: 'Приховати слоган'
        },
        interface_mod_new_hide_tagline_desc: {
            en: 'Hide the movie/series tagline under the title',
            uk: 'Приховує слоган фільму/серіалу під головною назвою'
        },
        interface_mod_new_colored_bookmarks: {
            en: 'Colored bookmark icons',
            uk: 'Кольорові іконки закладок'
        },
        interface_mod_new_colored_bookmarks_desc: {
            en: 'Colorize icons for Bookmarks, History, and Likes on cards',
            uk: 'Підсвічувати кольорами іконки (Закладки, Історія, Пізніше)'
        },
        interface_mod_new_colored_ratings: {
            en: 'Colored rating',
            uk: 'Кольоровий рейтинг'
        },
        interface_mod_new_colored_ratings_desc: {
            en: 'Enable colored rating highlight',
            uk: 'Увімкнути кольорове виділення рейтингу в повній картці'
        },
        interface_mod_new_show_status: {
            en: 'Show statuses',
            uk: 'Показувати статуси'
        },
        interface_mod_new_show_status_desc: {
            en: 'Show or hide movie/series statuses',
            uk: 'Відображати або приховувати статус фільму/серіалу (напр. "Випущено")'
        },
        interface_mod_new_show_age: {
            en: 'Show age rating',
            uk: 'Показувати віковий рейтинг'
        },
        interface_mod_new_show_age_desc: {
            en: 'Show or hide age rating badge (PG)',
            uk: 'Відображати або приховувати плашку вікового рейтингу (PG)'
        },
        interface_mod_new_colored_status: {
            en: 'Colored statuses',
            uk: 'Кольорові статуси'
        },
        interface_mod_new_colored_status_desc: {
            en: 'Colorize series status',
            uk: 'Підсвічувати статус фільму/серіалу в повній картці'
        },
        interface_mod_new_colored_age: {
            en: 'Colored age rating',
            uk: 'Кольоровий віковий рейтинг '
        },
        interface_mod_new_colored_age_desc: {
            en: 'Colorize age rating',
            uk: 'Підсвічувати віковий рейтинг в повній картці'
        },
        interface_mod_new_mono_mode: {
            en: 'Monochrome override',
            uk: 'Монохромний режим (Ч/Б)'
        },
        interface_mod_new_mono_mode_desc: {
            en: 'Overrides colors for statuses, age rating and the new info panel (only when those options are enabled)',
            uk: 'Перекриває кольори для статусів, PG та нової інфо-панелі (якщо відповідні опції увімкнені)'
        },
        interface_mod_new_theme_select_title: {
            en: 'Interface theme',
            uk: 'Тема інтерфейсу'
        },
        interface_mod_new_theme_default: {
            en: 'Default',
            uk: 'За замовчуванням'
        },
        interface_mod_new_theme_emerald_v1: {
            en: 'Emerald V1',
            uk: 'Emerald V1'
        },
        interface_mod_new_theme_emerald_v2: {
            en: 'Emerald V2',
            uk: 'Emerald V2'
        },
        interface_mod_new_theme_aurora: {
            en: 'Aurora',
            uk: 'Aurora'
        },
        interface_mod_new_theme_netflix: {
            en: 'Netflix Style',
            uk: 'Netflix Style'
        },
        interface_mod_new_theme_spotify: {
            en: 'Spotify Dark',
            uk: 'Spotify Dark'
        },
        interface_mod_new_theme_cyberpunk: {
            en: 'Cyberpunk Neon',
            uk: 'Cyberpunk Neon'
        },
        interface_mod_new_theme_amoled: {
            en: 'Amoled Black',
            uk: 'Amoled Black'
        },
        interface_mod_new_theme_ocean: {
            en: 'Ocean Glass',
            uk: 'Ocean Glass'
        },
        interface_mod_new_theme_mint: {
            en: 'Mint Fresh',
            uk: 'Mint Fresh'
        },
        interface_mod_new_theme_dark_mint: {
            en: 'Dark Mint',
            uk: 'Dark Mint'
        },
        interface_mod_new_theme_prime: {
            en: 'Prime Blue',
            uk: 'Prime Blue'
        },
        interface_mod_new_theme_twitch: {
            en: 'Twitch Dark',
            uk: 'Twitch Dark'
        },
        interface_mod_new_theme_apple: {
            en: 'Apple Glass',
            uk: 'Apple Glass'
        },
        interface_mod_new_theme_hulu: {
            en: 'Hulu Green',
            uk: 'Hulu Green'
        },
        interface_mod_new_title_mode: {
            en: 'Titles under header',
            uk: 'Назви під заголовком'
        },
        interface_mod_new_title_mode_desc: {
            en: 'Show original title, localized title, both, or hide',
            uk: 'Показувати оригінальну, локалізовану, обидві або вимкнути'
        },
        interface_mod_new_tmdb_api_key_name: {
            en: 'TMDB API Key',
            uk: 'TMDB API Ключ'
        },
        interface_mod_new_tmdb_api_key_desc: {
            en: 'Custom API key for accurate Ukrainian titles',
            uk: 'Власний ключ для точного отримання українських назв'
        },
        interface_mod_new_title_mode_off: { en: 'No', uk: 'Ні' },
        interface_mod_new_title_mode_orig: { en: 'Original title', uk: 'Оригінальна назва' },
        interface_mod_new_title_mode_loc: { en: 'Localized title', uk: 'Локалізована назва' },
        interface_mod_new_title_mode_orig_loc: { en: 'Original / Localized', uk: 'Оригінальна / Локалізована назва' },
        interface_mod_new_title_size_name: { en: 'Title size', uk: 'Розмір назви' },
        interface_mod_new_title_size_desc: { en: 'Font size (default 0.75)', uk: 'Розмір шрифту (за замовч. 0.75)' },
        interface_mod_new_all_buttons_v1: {
            en: 'All buttons in card',
            uk: 'Всі кнопки в картці'
        },
        interface_mod_new_all_buttons_desc: {
            en: 'Show all buttons in the card.',
            uk: 'Показує всі кнопки у картці (Потрібне перезавантаження)'
        },
        interface_mod_new_icon_only: {
            en: 'Icons only',
            uk: 'Кнопки без тексту'
        },
        interface_mod_new_icon_only_desc: {
            en: 'Hide button labels, keep only icons',
            uk: 'Ховає підписи на кнопках, лишає тільки іконки'
        },
        interface_mod_new_colored_buttons: {
            en: 'Colored buttons',
            uk: 'Кольорові кнопки'
        },
        interface_mod_new_colored_buttons_desc: {
            en: 'Colorize card buttons and update icons',
            uk: 'Оновлює іконки та кольори кнопок онлайн, торенти, трейлери'
        },
        torr_mod_frame: {
            uk: 'Кольорова рамка блоку торентів',
            en: 'Colored torrent frame by seeders'
        },
        torr_mod_frame_desc: {
            uk: 'Підсвічувати блоки торентів кольоровою рамкою залежно від кількості сідерів',
            en: 'Outline torrent rows based on seeder count'
        },
        torr_mod_bitrate: {
            uk: 'Кольоровий  бітрейт',
            en: 'Bitrate-based coloring'
        },
        torr_mod_bitrate_desc: {
            uk: 'Підсвічувати бітрейт кольором в залежності від розміру',
            en: 'Color bitrate by value'
        },
        torr_mod_seeds: {
            uk: 'Кольорова кількість роздаючих',
            en: 'Seeder count coloring'
        },
        torr_mod_seeds_desc: {
            uk: 'Підсвічувати кількість сідерів на роздачі: \n0–5 — червоний, 6–19 — жовтий, 20 і вище — зелений',
            en: 'Seeders: 0–5 red, 6–19 yellow, 20+ green'
        },
    });

    function getTitleSizeEm() {
        var raw = Lampa.Storage.get('interface_mod_new_title_size', String(IFX_TITLE_SIZE_DEFAULT));
        var n = parseFloat(String(raw).replace(',', '.'));
        if (!isFinite(n) || n <= 0) n = IFX_TITLE_SIZE_DEFAULT;
        if (n < 0.4) n = 0.4;
        if (n > 2.5) n = 2.5;
        return n;
    }
    function applyTitleSizeNow() {
        try {
            var n = getTitleSizeEm();
            document.documentElement.style.setProperty('--ifx-title-size', n + 'em');
        } catch (e) { }
    }
    function applyMargins() {
        var mt = String(Lampa.Storage.get('interface_mod_new_mt', '-0.5')).trim();
        var mb = String(Lampa.Storage.get('interface_mod_new_mb', '1')).trim();
        if (mt !== '' && !isNaN(mt)) mt += 'em';
        if (mb !== '' && !isNaN(mb)) mb += 'em';
        var id = 'ifx_margins_dynamic';
        var st = document.getElementById(id);
        if (!st) {
            st = document.createElement('style');
            st.id = id;
            document.head.appendChild(st);
        }
        st.textContent = '.full-start-new__details, .full-start__details { margin-top: ' + mt + ' !important; margin-bottom: ' + mb + ' !important; }';
    }
    Lampa.Template.add('settings_ifx_margins', '<div></div>');
    function pickUaFromTranslations(res, type) {
        try {
            var tr = res && res.translations && res.translations.translations;
            if (!tr || !tr.length) return '';
            var ua = null;
            for (var i = 0; i < tr.length; i++) {
                var t = tr[i];
                if (!t) continue;
                if (String(t.iso_639_1 || '').toLowerCase() === 'uk') { ua = t; break; }
                if (String(t.iso_3166_1 || '').toUpperCase() === 'UA') { ua = t; }
            }
            if (!ua || !ua.data) return '';
            var s = (type === 'tv') ? (ua.data.name || ua.data.title) : (ua.data.title || ua.data.name);
            return String(s || '').trim();
        } catch (e) {
            return '';
        }
    }
    function fetchTmdbUaTitle(movie, cb) {
        try {
            if (!movie) return cb('');
            var id = movie.tmdb_id || movie.id;
            if (!id) return cb('');
            var isTvShow = (
                /tv|serial/i.test(movie.type || movie.media_type) ||
                movie.number_of_seasons > 0 ||
                (movie.seasons && movie.seasons.length > 0) ||
                movie.first_air_date
            );
            var type = isTvShow ? 'tv' : 'movie';
            var key = tmdbCacheKey(movie);
            if (key) {
                var hit = cacheGet(key);
                if (hit) return cb(hit);
            }
            var userApiKey = String(Lampa.Storage.get('interface_mod_new_tmdb_api_key') || '').trim();
            var defaultApiKey = '1ad1fd4b4938e876aa6c96d0cded9395';
            var activeApiKey = userApiKey || defaultApiKey;
            var onSuccess = function (title) {
                if (title && key) cacheSet(key, title);
                cb(title || '');
            };
            if (activeApiKey) {
                var url = 'https://api.themoviedb.org/3/' + type + '/' + id + '?api_key=' + activeApiKey + '&language=uk-UA&append_to_response=translations';
                $.ajax({
                    url: url,
                    type: 'GET',
                    dataType: 'json',
                    success: function (res) {
                        var title = pickUaFromTranslations(res, type);
                        if (!title) title = (type === 'tv') ? res.name : res.title;
                        if (title) {
                            onSuccess(title);
                        } else {
                            fallbackLampaApi();
                        }
                    },
                    error: function () {
                        fallbackLampaApi();
                    }
                });
            } else {
                fallbackLampaApi();
            }
            function fallbackLampaApi() {
                if (Lampa.Api && typeof Lampa.Api.tmdb === 'function') {
                    var bust = Date.now();
                    Lampa.Api.tmdb(type + '/' + id, { language: 'uk-UA', append_to_response: 'translations', _ifx: bust }, function (res) {
                        var title = pickUaFromTranslations(res, type);
                        if (!title) title = (type === 'tv') ? res.name : res.title;
                        onSuccess(title);
                    }, function () {
                        fallbackTMDB();
                    });
                } else {
                    fallbackTMDB();
                }
            }
            function fallbackTMDB() {
                if (Lampa.TMDB && typeof Lampa.TMDB.get === 'function') {
                    Lampa.TMDB.get(type, id, { language: 'uk-UA', append_to_response: 'translations' }, function (res) {
                        var title = pickUaFromTranslations(res, type);
                        if (!title) title = (type === 'tv') ? res.name : res.title;
                        onSuccess(title);
                    }, function () {
                        cb('');
                    });
                } else {
                    cb('');
                }
            }
        } catch (e) {
            cb('');
        }
    }
    function getLocalizedTitleAsync(movie, cb) {
        if (!movie) return cb('');
        fetchTmdbUaTitle(movie, function (uaTitle) {
            if (uaTitle) {
                return cb(uaTitle);
            }
            var uiLoc = String((movie && (movie.title || movie.name)) || '').trim();
            cb(uiLoc);
        });
    }
    function getOriginalTitleEnabled() {
        var rawNew = Lampa.Storage.get('interface_mod_new_en_data');
        if (typeof rawNew !== 'undefined') return getBool('interface_mod_new_en_data', true);
        return getBool('interface_mod_new_english_data', false);
    }
    function getTitleMode() {
        var m = Lampa.Storage.get('interface_mod_new_title_mode_v1');
        if (typeof m !== 'undefined' && m !== null && m !== '') {
            m = String(m);
            if (m === 'orig_ua') m = 'orig_loc';
            if (m !== 'off' && m !== 'orig' && m !== 'loc' && m !== 'orig_loc') m = 'orig';
            return m;
        }
        var old = Lampa.Storage.get('interface_mod_new_en_data');
        if (typeof old !== 'undefined') return getBool('interface_mod_new_en_data', true) ? 'orig' : 'off';
        var older = Lampa.Storage.get('interface_mod_new_english_data');
        if (typeof older !== 'undefined') return getBool('interface_mod_new_english_data', false) ? 'orig' : 'off';
        return 'orig';
    }
    var settings = {
        info_panel: getBool('interface_mod_new_info_panel', true),
        hide_info_panel: getBool('interface_mod_new_hide_info_panel', false),
        mobile_center: getBool('interface_mod_new_mobile_center', false),
        hide_tagline: getBool('interface_mod_new_hide_tagline', false),
        colored_ratings: getBool('interface_mod_new_colored_ratings', false),
        // зі «Стилем Cardify» статус і віковий рейтинг керуються його власними пунктами
        show_status: SUI_STYLE === 'cardify' ? true : getBool('interface_mod_new_show_status', true),
        show_age: SUI_STYLE === 'cardify' ? true : getBool('interface_mod_new_show_age', true),
        colored_status: getBool('interface_mod_new_colored_status', false),
        colored_age: getBool('interface_mod_new_colored_age', false),
        mono_mode: getBool('interface_mod_new_mono_mode', false),
        theme: (Lampa.Storage.get('interface_mod_new_theme_select', 'default') || 'default'),
        en_data: getOriginalTitleEnabled(),
        all_buttons: getBool('interface_mod_new_all_buttons_v1', false),
        icon_only: getBool('interface_mod_new_icon_only', false),
        colored_buttons: getBool('interface_mod_new_colored_buttons', false),
        tor_frame: getBool('interface_mod_new_tor_frame', true),
        tor_bitrate: getBool('interface_mod_new_tor_bitrate', true),
        tor_seeds: getBool('interface_mod_new_tor_seeds', true),
    };
    var __ifx_last = {
        details: null,
        movie: null,
        originalHTML: '',
        isTv: false,
        fullRoot: null
    };
    var __ifx_btn_cache = {
        container: null,
        nodes: null
    };

    function injectFallbackCss() {
        if (document.getElementById('ifx_fallback_css')) return;
        var st = document.createElement('style');
        st.id = 'ifx_fallback_css';
        st.textContent = `
      .ifx-status-fallback{ border-color:#fff !important; background:none !important; color:inherit !important; }
      .ifx-age-fallback{    border-color:#fff !important; background:none !important; color:inherit !important; }
    `;
        document.head.appendChild(st);
    }
    function ensureStylesPriority(ids) {
        var head = document.head;
        ids.forEach(function (id) {
            var el = document.getElementById(id);
            if (el && el.parentNode === head) {
                head.removeChild(el);
                head.appendChild(el);
            }
        });
    }

    (function injectBaseCss() {
        if (document.getElementById('interface_mod_base')) return;
        var css = `
  .full-start-new__details{
    color:#fff !important;
    margin:0.35em 0 1em -0.45em !important;
    display:flex !important;
    align-items:center !important;
    flex-wrap:wrap !important;
    min-height:1.9em !important;
    font-size:1.1em !important;
  }
  *:not(input){
    -webkit-user-select:none !important;
    -moz-user-select:none !important;
    -ms-user-select:none !important;
    user-select:none !important;
  }
  *{
    -webkit-tap-highlight-color:transparent;
    -webkit-touch-callout:none;
    box-sizing:border-box;
    outline:none;
    -webkit-user-drag:none;
  }
  .full-start-new__rate-line > * {
    margin-left: 0 !important;
    margin-right: 1em !important;
    flex-shrink: 0;
    flex-grow: 0;
  }
  .ifx-original-title{
    color: #ccc; 
    font-size: var(--ifx-title-size, 0.75em);
    font-weight: 600;
    margin-top: 4px;
    border-left: 2px solid #777;
    padding-left: 8px;
    text-shadow: 
      1px 1px 2px rgba(0, 0, 0, 0.9),
      -1px -1px 2px rgba(0, 0, 0, 0.6),
      0 0 6px rgba(0, 0, 0, 0.9);
  }
  .full-start-new__head {
    text-shadow: 
      1px 1px 2px rgba(0, 0, 0, 0.9),
      -1px -1px 2px rgba(0, 0, 0, 0.6),
      0 0 6px rgba(0, 0, 0, 0.9);
}
  .ifx-btn-icon-only .full-start__button span,
  .ifx-btn-icon-only .full-start__button .full-start__text{
    display:none !important;
  }
  .full-start__buttons.ifx-flex,
  .full-start-new__buttons.ifx-flex{
    display:flex !important;
    flex-wrap:wrap !important;
    gap:10px !important;
  }
  body.ifx-hide-status .full-start__status,
  body.ifx-hide-status .full-start-new__status,
  body.ifx-hide-status .full-start__soon,
  body.ifx-hide-status .full-start-new__soon,
  body.ifx-hide-status .full-start [data-status],
  body.ifx-hide-status .full-start-new [data-status] {
    display: none !important;
  }
  .applecation .applecation__meta .full-start__pg {
  margin-left: 0.7em !important; 
  }
  body.ifx-hide-pg .full-start__pg,
  body.ifx-hide-pg .full-start-new__pg,
  body.ifx-hide-pg .full-start [data-pg],
  body.ifx-hide-pg .full-start-new [data-pg],
  body.ifx-hide-pg .full-start [data-age],
  body.ifx-hide-pg .full-start-new [data-age] {
    display: none !important;
  }
`;
        var st = document.createElement('style');
        st.id = 'interface_mod_base';
        st.textContent = css;
        document.head.appendChild(st);
    })();
    function setTaglineHidden(hidden) {
        var id = 'ifx_hide_tagline_css';
        var el = document.getElementById(id);
        if (el) el.remove();
        if (hidden) {
            var css = '.full-start-new__tagline, .full-start__tagline, .full--tagline { display: none !important; }';
            var st = document.createElement('style');
            st.id = id;
            st.textContent = css;
            document.head.appendChild(st);
        }
    }
    function setInfoPanelHidden(hidden) {
        var id = 'ifx_hide_info_panel_css';
        var el = document.getElementById(id);
        if (el) el.remove();
        if (hidden) {
            var css = '.full-start-new__details, .full-start__details { display: none !important; }';
            var st = document.createElement('style');
            st.id = id;
            st.textContent = css;
            document.head.appendChild(st);
        }
    }
    function injectMobilePosterCss() {
        if (document.getElementById('ifx_mobile_poster_css')) return;
        var st = document.createElement('style');
        st.id = 'ifx_mobile_poster_css';
        st.textContent =
            '@media screen and (max-width: 400px) {' +
            '.full-start-new__img{' +
            '-webkit-mask-image:-webkit-gradient(linear,left top,left bottom,color-stop(40%,white),to(rgba(255,255,255,0)));' +
            '-webkit-mask-image:-webkit-linear-gradient(top,white 40%,rgba(255,255,255,0) 100%);' +
            'mask-image:-webkit-gradient(linear,left top,left bottom,color-stop(40%,white),to(rgba(255,255,255,0)));' +
            'mask-image:linear-gradient(to bottom,white 40%,rgba(255,255,255,0) 100%);' +
            '}' +
            '.full-start-new__right{' +
            'background:-webkit-gradient(linear,left top,left bottom,from(rgba(0,0,0,0.5)),to(rgba(0,0,0,0)));' +
            'background:-webkit-linear-gradient(top,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0) 100%);' +
            'background:-moz-linear-gradient(top,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0) 100%);' +
            'background:-o-linear-gradient(top,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0) 100%);' +
            'background:linear-gradient(to bottom,rgba(0,0,0,0.5) 0%,rgba(0,0,0,0) 100%);' +
            '-webkit-backdrop-filter:blur(1em);' +
            'backdrop-filter:blur(1em);' +
            '}' +
            '}';
        document.head.appendChild(st);
    }
    function setMobileCenteringEnabled(enabled) {
        var id = 'ifx_mobile_center_css';
        var el = document.getElementById(id);
        if (el) el.remove();
        if (!enabled) return;
        var css = `
      @media (max-aspect-ratio: 1/1) {
        .full-start-new__title, .full-start__title { 
            text-align: center !important; 
            width: 100%;
        }
        .full-start-new__tagline, .full-start__tagline, .full--tagline { text-align: center !important; justify-content: center !important; }
        .full-start-new__head, .full-start__head { align-items: center !important; text-align: center !important; }
        .ifx-original-title { border-left: none !important; padding-left: 0 !important; margin-left: auto !important; margin-right: auto !important; border-bottom: 2px solid #777; padding-bottom: 2px; }
        .full-start-new__details, .full-start__details { justify-content: center !important; text-align: center !important; }
        .full-start-new__details > div, .full-start__details > div { align-items: center !important; margin-left: 0 !important; margin-right: 0 !important; }
        .full-start-new__details > div > div, .full-start__details > div > div { justify-content: center !important; }
        .full-start-new__rate-line, .full-start__rate-line { justify-content: center !important; flex-wrap: wrap !important; }
        .quality-badges-under-rate, .quality-badges-after-details { justify-content: center !important; }
        .full-start-new__buttons, .full-start__buttons { justify-content: center !important; }
      }
    `;
        var st = document.createElement('style');
        st.id = id;
        st.textContent = css;
        document.head.appendChild(st);
    }

    function injectBookmarksCss() {
        if (document.getElementById('ifx_bookmarks_css')) return;
        var st = document.createElement('style');
        st.id = 'ifx_bookmarks_css';
        st.textContent = `
      body.ifx-colored-bookmarks .card__icon.icon--book {
        filter: brightness(0) saturate(100%) invert(37%) sepia(94%) saturate(3583%) hue-rotate(204deg) brightness(102%) contrast(105%) !important;
      }
      body.ifx-colored-bookmarks .card__icon.icon--history {
        filter: brightness(0) saturate(100%) invert(59%) sepia(63%) saturate(452%) hue-rotate(80deg) brightness(97%) contrast(92%) !important;
      }
      body.ifx-colored-bookmarks .card__icon.icon--like {
        filter: brightness(0) saturate(100%) invert(12%) sepia(90%) saturate(6871%) hue-rotate(358deg) brightness(109%) contrast(113%) !important;
      }
      body.ifx-colored-bookmarks .card__icon.icon--wath {
        filter: brightness(0) saturate(100%) invert(63%) sepia(83%) saturate(2274%) hue-rotate(354deg) brightness(101%) contrast(104%) !important;
      }
    `;
        document.head.appendChild(st);
    }   
  
    function toggleBookmarksColor(enabled) {
        document.body.classList.toggle('ifx-colored-bookmarks', enabled);
    }

    function applyTheme(theme) {
        var old = document.getElementById('interface_mod_theme');
        if (old) old.remove();
        if (!theme || theme === 'default') return;
        var b = '.menu__item, .settings-folder, .settings-param, .selectbox-item, .full-start__button, .full-descr__tag, .player-panel .button, .custom-online-btn, .custom-torrent-btn, .main2-more-btn, .simple-button, .menu__version';
        var f = '.menu__item.focus, .menu__item.traverse, .menu__item.hover, .settings-folder.focus, .settings-param.focus, .selectbox-item.focus, .full-start__button.focus, .full-descr__tag.focus, .player-panel .button.focus, .custom-online-btn.focus, .custom-torrent-btn.focus, .main2-more-btn.focus, .simple-button.focus, .menu__version.focus';
        var c = '.card.focus .card__view::after, .card.hover .card__view::after';
        var m = '.settings__content, .settings-input__content, .selectbox__content, .modal__content';
        var performanceCss = b + ' { transition: transform 0.2s ease-out, box-shadow 0.2s ease-out, background-color 0.2s ease-out, color 0.2s ease-out !important; } ';
        var themeCss = {
            emerald_v1:
                'body { background: linear-gradient(135deg, #0c1619 0%, #132730 50%, #18323a 100%) !important; color: #dfdfdf !important; } ' +
                b + ' { border-radius: 1.0em !important; } ' +
                f + ' { background: linear-gradient(to right, #1a594d, #0e3652) !important; color: #fff !important; box-shadow: 0 2px 8px rgba(26,89,77,.25) !important; } ' +
                c + ' { border: 2px solid #1a594d !important; box-shadow: 0 0 10px rgba(26,89,77,.35) !important; border-radius: 1.0em !important; } ' +
                m + ' { background: rgba(12,22,25,.97) !important; border: 1px solid rgba(26,89,77,.12) !important; border-radius: 1.0em !important; }',
            emerald_v2:
                'body { background: radial-gradient(1200px 600px at 70% 10%, #214a57 0%, transparent 60%), linear-gradient(135deg, #112229 0%, #15303a 45%, #0f1c22 100%) !important; color:#e6f2ef !important; } ' +
                b + ' { border-radius: .85em !important; } ' +
                f + ' { background: linear-gradient(90deg, rgba(38,164,131,0.95), rgba(18,94,138,0.95)) !important; color:#fff !important; -webkit-backdrop-filter: blur(2px) !important; backdrop-filter: blur(2px) !important; box-shadow:0 6px 18px rgba(18,94,138,.35) !important; } ' +
                c + ' { border: 3px solid rgba(38,164,131,0.9) !important; box-shadow: 0 0 20px rgba(38,164,131,.45) !important; border-radius: .9em !important; } ' +
                m + ' { background: rgba(10,24,29,0.98) !important; border: 1px solid rgba(38,164,131,.15) !important; border-radius: .9em !important; }',
            aurora:
                'body { background: linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%) !important; color: #ffffff !important; } ' +
                b + ' { border-radius: .85em !important; } ' +
                f + ' { background: linear-gradient(90deg, #aa4b6b, #6b6b83, #3b8d99) !important; color:#fff !important; box-shadow: 0 0 20px rgba(170,75,107,.35) !important; } ' +
                c + ' { border: 2px solid #aa4b6b !important; box-shadow: 0 0 22px rgba(170,75,107,.45) !important; border-radius: .9em !important; } ' +
                m + ' { background: rgba(20, 32, 39, 0.98) !important; border: 1px solid rgba(59,141,153,.18) !important; border-radius: .9em !important; }',
            netflix:
                'body { background: #141414 !important; color: #ffffff !important; } ' +
                b + ' { border-radius: 0.4em !important; } ' +
                f + ' { background: #E50914 !important; color: #fff !important; box-shadow: 0 4px 15px rgba(229,9,20,.4) !important; } ' +
                c + ' { border: 3px solid #E50914 !important; box-shadow: 0 0 18px rgba(229,9,20,.5) !important; border-radius: 0.4em !important; } ' +
                m + ' { background: rgba(20, 20, 20, 0.98) !important; border: 1px solid rgba(229,9,20,.25) !important; border-radius: 0.4em !important; }',
            spotify:
                'body { background: linear-gradient(135deg, #282828 0%, #121212 40%, #000000 100%) !important; color: #ffffff !important; } ' +
                b + ' { border-radius: 2em !important; } ' +
                f + ' { background: #1DB954 !important; color: #000 !important; box-shadow: 0 4px 15px rgba(29,185,84,.3) !important; font-weight: bold !important; } ' +
                c + ' { border: 3px solid #1DB954 !important; box-shadow: 0 0 15px rgba(29,185,84,.4) !important; border-radius: 0.6em !important; } ' +
                m + ' { background: rgba(18, 18, 18, 0.98) !important; border: 1px solid rgba(29,185,84,.2) !important; border-radius: 0.6em !important; }',
            cyberpunk:
                'body { background: linear-gradient(135deg, #09090e 0%, #1a0b2e 100%) !important; color: #e0e0e0 !important; } ' +
                b + ' { border-radius: 0.3em !important; } ' +
                f + ' { background: linear-gradient(90deg, #ff003c, #00f0ff) !important; color: #fff !important; box-shadow: 0 0 15px rgba(255,0,60,.6) !important; } ' +
                c + ' { border: 2px solid #00f0ff !important; box-shadow: 0 0 20px rgba(0,240,255,.6), inset 0 0 10px rgba(255,0,60,.4) !important; border-radius: 0.3em !important; } ' +
                m + ' { background: rgba(10, 10, 15, 0.96) !important; border: 1px solid #ff003c !important; border-radius: 0.3em !important; }',
            amoled:
                'body { background: #000000 !important; color: #dfdfdf !important; } ' +
                b + ' { border-radius: 0.5em !important; } ' +
                f + ' { background: #bb86fc !important; color: #000 !important; box-shadow: 0 0 12px rgba(187,134,252,.5) !important; font-weight: 600 !important; } ' +
                c + ' { border: 2px solid #bb86fc !important; box-shadow: 0 0 15px rgba(187,134,252,.4) !important; border-radius: 0.5em !important; } ' +
                m + ' { background: #0a0a0a !important; border: 1px solid rgba(187,134,252,.2) !important; border-radius: 0.5em !important; }',
            ocean:
                'body { background: radial-gradient(circle at top right, #122238, #050a14) !important; color: #e6f1ff !important; } ' +
                b + ' { border-radius: 0.4em !important; } ' +
                f + ' { background: rgba(100,255,218,0.15) !important; color: #64ffda !important; box-shadow: 0 0 15px rgba(100,255,218,.25), inset 0 0 0 1px #64ffda !important; -webkit-backdrop-filter: blur(4px) !important; backdrop-filter: blur(4px) !important; } ' +
                c + ' { border: 2px solid #64ffda !important; box-shadow: 0 0 20px rgba(100,255,218,.3) !important; border-radius: 0.4em !important; } ' +
                m + ' { background: rgba(10, 18, 32, 0.98) !important; border: 1px solid rgba(100,255,218,.2) !important; border-radius: 0.4em !important; box-shadow: 0 10px 30px -10px rgba(0,0,0,0.5) !important; }',
            dark_mint:
                'body { background: linear-gradient(135deg, #050e0d 0%, #0a1614 50%, #11211e 100%) !important; color: #e6f2ef !important; } ' +
                b + ' { border-radius: 0.6em !important; } ' +
                f + ' { background: rgba(0, 184, 148, 0.15) !important; color: #00b894 !important; box-shadow: 0 0 15px rgba(0, 184, 148, 0.25), inset 0 0 0 1px #00b894 !important; -webkit-backdrop-filter: blur(4px) !important; backdrop-filter: blur(4px) !important; } ' +
                c + ' { border: 2px solid #00b894 !important; box-shadow: 0 0 20px rgba(0, 184, 148, 0.3) !important; border-radius: 0.8em !important; } ' +
                m + ' { background: rgba(5, 11, 10, 0.98) !important; border: 1px solid rgba(0, 184, 148, 0.2) !important; border-radius: 0.6em !important; }',
            mint:
                'body { background: linear-gradient(135deg, #122220 0%, #1c3633 50%, #254a46 100%) !important; color: #ffffff !important; } ' +
                b + ' { border-radius: 0.6em !important; } ' +
                f + ' { background: rgba(46, 204, 113, 0.15) !important; color: #2ecc71 !important; box-shadow: 0 0 15px rgba(46, 204, 113, 0.25), inset 0 0 0 1px #2ecc71 !important; -webkit-backdrop-filter: blur(4px) !important; backdrop-filter: blur(4px) !important; } ' +
                c + ' { border: 2px solid #2ecc71 !important; box-shadow: 0 0 20px rgba(46, 204, 113, 0.3) !important; border-radius: 0.8em !important; } ' +
                m + ' { background: rgba(18, 34, 32, 0.98) !important; border: 1px solid rgba(46, 204, 113, 0.2) !important; border-radius: 0.6em !important; }',
            prime:
                'body { background: linear-gradient(135deg, #1e2b3c 0%, #232f3e 100%) !important; color: #ffffff !important; } ' +
                b + ' { border-radius: 0.4em !important; } ' +
                f + ' { background: #00a8e1 !important; color: #fff !important; box-shadow: 0 4px 12px rgba(0, 168, 225, 0.4) !important; } ' +
                c + ' { border: 2px solid #00a8e1 !important; box-shadow: 0 0 15px rgba(0, 168, 225, 0.4) !important; border-radius: 0.4em !important; } ' +
                m + ' { background: rgba(30, 43, 60, 0.98) !important; border: 1px solid rgba(0, 168, 225, 0.2) !important; border-radius: 0.4em !important; }',
            twitch:
                'body { background: radial-gradient(circle at 50% 0%, #201533 0%, #0e0e10 80%) !important; color: #efeff1 !important; } ' +
                b + ' { border-radius: 0.4em !important; } ' +
                f + ' { background: #9146FF !important; color: #fff !important; box-shadow: 0 4px 15px rgba(145, 70, 255, 0.4) !important; } ' +
                c + ' { border: 2px solid #9146FF !important; box-shadow: 0 0 15px rgba(145, 70, 255, 0.4) !important; border-radius: 0.4em !important; } ' +
                m + ' { background: rgba(24, 24, 27, 0.98) !important; border: 1px solid rgba(145, 70, 255, 0.2) !important; border-radius: 0.4em !important; }',
            apple:
                'body { background: linear-gradient(135deg, #1c1c1e 0%, #2c2c2e 100%) !important; color: #ffffff !important; } ' +
                b + ' { border-radius: 0.8em !important; } ' +
                f + ' { background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0.15) 100%) !important; color: #fff !important; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), inset 0 0 0 1.5px rgba(255, 255, 255, 0.6) !important; -webkit-backdrop-filter: blur(15px) !important; backdrop-filter: blur(15px) !important; } ' +
                c + ' { border: 2px solid rgba(255, 255, 255, 0.8) !important; box-shadow: 0 0 20px rgba(255, 255, 255, 0.3) !important; border-radius: 0.8em !important; } ' +
                m + ' { background: rgba(30, 30, 30, 0.2) !important; border: 1px solid rgba(255, 255, 255, 0.2) !important; border-radius: 1em !important; -webkit-backdrop-filter: blur(12px) !important; backdrop-filter: blur(12px) !important; }',
            hulu:
                'body { background: radial-gradient(ellipse at top, #1a3020 0%, #0f1210 80%) !important; color: #ffffff !important; } ' +
                b + ' { border-radius: 0.4em !important; } ' +
                f + ' { background: #1ce783 !important; color: #000 !important; font-weight: bold !important; box-shadow: 0 4px 15px rgba(28, 231, 131, 0.3) !important; } ' +
                c + ' { border: 2px solid #1ce783 !important; box-shadow: 0 0 15px rgba(28, 231, 131, 0.3) !important; border-radius: 0.4em !important; } ' +
                m + ' { background: rgba(15, 18, 16, 0.98) !important; border: 1px solid rgba(28, 231, 131, 0.2) !important; border-radius: 0.4em !important; }'
        };
        var st = document.createElement('style');
        st.id = 'interface_mod_theme';
        st.textContent = performanceCss + (themeCss[theme] || '');
        document.head.appendChild(st);
        if (typeof ensureStylesPriority === 'function') {
            ensureStylesPriority(['interface_mod_theme']);
        }
    }

    var STATUS_BASE_SEL = '.full-start__status, .full-start-new__status, .full-start__soon, .full-start-new__soon, .full-start [data-status], .full-start-new [data-status]';
    var AGE_BASE_SEL = '.full-start__pg, .full-start-new__pg, .full-start [data-pg], .full-start-new [data-pg], .full-start [data-age], .full-start-new [data-age]';

    function initInterfaceModSettingsUI() {
        if (window.__ifx_settings_ready) return;
        window.__ifx_settings_ready = true;
        var SUI = 'stylish_ui', SUI_INFO = 'stylish_ui_info';
        var T = function (k) { return Lampa.Lang.translate(k); };
        Lampa.SettingsApi.addComponent({
            component: SUI,
            name: 'Стильний інтерфейс',
            icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" stroke-width="2"/><path d="M7 8h10M7 12h6M7 16h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        });
        var add = Lampa.SettingsApi.addParam;
        function openSub(id) {
            Lampa.Settings.create(id, { onBack: function () { Lampa.Settings.create(SUI); } });
        }
        add({
            component: SUI,
            param: { name: 'stylish_ui_head', type: 'title' },
            field: { name: 'Стильний інтерфейс ' + SUI_VERSION }
        });
        add({
            component: SUI,
            param: { name: 'stylish_ui_open_info', type: 'button' },
            field: { name: '1. Інформаційна панель', description: 'Кольорова панель, назви, статуси, віковий рейтинг, торенти, ключ TMDB' },
            onChange: function () { openSub(SUI_INFO); }
        });
        add({
            component: SUI,
            param: { name: 'stylish_ui_open_look', type: 'button' },
            field: { name: '2. Зовнішній вигляд', description: 'Слоган, лого / постер, додаткова назва, кнопки, лого студій, Uator' },
            onChange: function () { if (window.SUI_open) window.SUI_open('stylish_ui_look'); }
        });

        add({
            component: SUI,
            param: { name: 'stylish_ui_open_styles', type: 'button' },
            field: { name: '3. Стилі', description: 'Увімкнено: ' + ({ cardify: 'Стиль Cardify', obsidian: 'Стиль Obsidian', appletv: 'Стиль Apple TV', netflix: 'Стиль Netflix', matrix: 'Стиль Матрікс' }[SUI_STYLE] || 'без стилю') },
            onChange: function () { if (window.SUI_open) window.SUI_open('stylish_ui_styles'); }
        });
        add({
            component: SUI,
            param: { name: 'stylish_ui_open_themes', type: 'button' },
            field: { name: 'Теми', description: 'Активна: ' + ((function () { try { var v = localStorage.getItem('kg_theme'); if (v === 'none') return false; if (v) return true; return !(Lampa.Storage.get('sui_style_active', '') || ''); } catch (e) { return false; } })() ? 'Тема Каганець' : 'стандартна Lampa') + ' · новий інтерфейс: меню, головна, картка фільму' },
            onChange: function () { if (window.SUI_open) window.SUI_open('stylish_ui_themes'); }
        });


        // ---- 1. Інформаційна панель (підменю) ----
        Lampa.Template.add('settings_' + SUI_INFO, '<div></div>');
        add({ component: SUI_INFO, param: { name: 'stylish_ui_info_head', type: 'title' }, field: { name: 'Інформаційна панель' } });
        add({   // 1a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_info_panel', type: 'trigger', values: true, default: true },
            field: { name: 'Кольорова інформаційна панель', description: T('interface_mod_new_info_panel_desc') }
        });
        add({   // 2a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_mono_mode', type: 'trigger', values: true, default: false },
            field: { name: 'Чорно-біла панель', description: T('interface_mod_new_mono_mode_desc') }
        });
        add({   // 3a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_title_mode_v1', type: 'select', values: { off: 'Ні', orig: 'Оригінальна назва', loc: 'Локалізована назва', orig_loc: 'Оригінальна / локалізована назва' }, default: 'orig_loc' },
            field: { name: 'Назва під заголовком', description: T('interface_mod_new_title_mode_desc') }
        });
        add({   // 4a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_title_size', type: 'input', values: true, default: '0.75' },
            field: { name: 'Розмір назви', description: 'Розмір шрифту (за замовчуванням 0.75)' }
        });
        add({   // 5a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_colored_bookmarks', type: 'trigger', values: true, default: true },
            field: { name: 'Кольорові іконки закладок', description: 'Підсвічувати кольорами іконки (Закладки, Історія, Пізніше)' }
        });
        if (SUI_STYLE !== 'cardify') {
        add({   // 6a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_show_status', type: 'trigger', values: true, default: true },
            field: { name: 'Показувати статуси', description: 'Відображати статус фільму/серіалу в повній картці' }
        });
        add({   // 7a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_show_age', type: 'trigger', values: true, default: true },
            field: { name: 'Показувати віковий рейтинг', description: 'Відображати або приховувати плашку вікового рейтингу (PG)' }
        });
        } else add({ component: SUI_INFO, param: { name: 'sui_status_hidden', type: 'title' }, field: { name: 'Статус і віковий рейтинг керує «Стиль Cardify» (розділ 3)' } });
        add({   // 8a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_colored_age', type: 'trigger', values: true, default: false },
            field: { name: 'Кольоровий віковий рейтинг', description: 'Підсвічувати віковий рейтинг у повній картці' }
        });
        add({   // 9a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_tor_frame', type: 'trigger', values: true, default: true },
            field: { name: 'Кольорова рамка блоку торентів', description: 'Підсвічувати блоки торентів кольоровою рамкою залежно від кількості сідерів' }
        });
        add({   // 10a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_tor_bitrate', type: 'trigger', values: true, default: true },
            field: { name: 'Кольоровий бітрейт', description: 'Підсвічувати бітрейт кольором залежно від розміру' }
        });
        add({   // 11a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_tor_seeds', type: 'trigger', values: true, default: true },
            field: { name: 'Кольорова кількість роздаючих', description: 'Підсвічувати кількість сідерів: 0–5 — червоний, 6–19 — жовтий, 20 і більше — зелений' }
        });
        add({   // 12a
            component: SUI_INFO,
            param: { name: 'interface_mod_new_tmdb_api_key', type: 'input', values: true, default: '' },
            field: { name: 'TMDB API ключ', description: 'Власний ключ для стабільного отримання українських назв' }
        });
        function moveAfterInterface() {
            var $folders = $('.settings-folder');
            var $interface = $folders.filter(function () {
                return $(this).data('component') === 'interface';
            });
            var $mod = $folders.filter(function () {
                return $(this).data('component') === 'stylish_ui';
            });
            if ($interface.length && $mod.length && $mod.prev()[0] !== $interface[0]) $mod.insertAfter($interface);
        }
        var tries = 0,
            t = setInterval(function () {
                moveAfterInterface();
                if (++tries >= 40) clearInterval(t);
            }, 150);
        var obsMenu = new MutationObserver(function () {
            moveAfterInterface();
        });
        obsMenu.observe(document.body, {
            childList: true,
            subtree: true
        });
        function closeOpenSelects() {
            setTimeout(function () {
                $('.selectbox').remove();
                Lampa.Settings.update();
            }, 60);
        }
        if (!window.__ifx_patch_storage) {
            window.__ifx_patch_storage = true;
            var _set = Lampa.Storage.set;
            Lampa.Storage.set = function (key, val) {
                var res = _set.apply(this, arguments);
                if (typeof key === 'string' && key.indexOf('interface_mod_new_') === 0) {
                    switch (key) {
                        case 'interface_mod_new_info_panel':
                            settings.info_panel = getBool(key, true);
                            rebuildInfoPanelActive();
                            break;
                        case 'interface_mod_new_mobile_center':
                            settings.mobile_center = getBool(key, false);
                            setMobileCenteringEnabled(settings.mobile_center);
                            break;
                        case 'interface_mod_new_hide_tagline':
                            settings.hide_tagline = getBool(key, false);
                            setTaglineHidden(settings.hide_tagline);
                            break;
                        case 'interface_mod_new_hide_info_panel':
                            settings.hide_info_panel = getBool(key, false);
                            setInfoPanelHidden(settings.hide_info_panel);
                            break;
                        case 'interface_mod_new_colored_bookmarks':
                            toggleBookmarksColor(getBool(key, true));
                            break;
                        case 'interface_mod_new_colored_ratings':
                            settings.colored_ratings = getBool(key, false);
                            if (settings.colored_ratings) updateVoteColors();
                            else clearVoteColors();
                            break;
                        case 'interface_mod_new_show_status':
                            settings.show_status = getBool(key, true);
                            document.body.classList.toggle('ifx-hide-status', !settings.show_status);
                            break;
                        case 'interface_mod_new_show_age':
                            settings.show_age = getBool(key, true);
                            document.body.classList.toggle('ifx-hide-pg', !settings.show_age);
                            break;
                        case 'interface_mod_new_colored_status':
                            settings.colored_status = getBool(key, false);
                            setStatusBaseCssEnabled(settings.colored_status);
                            if (settings.colored_status) enableStatusColoring();
                            else disableStatusColoring(true);
                            break;
                        case 'interface_mod_new_colored_age':
                            settings.colored_age = getBool(key, false);
                            setAgeBaseCssEnabled(settings.colored_age);
                            if (settings.colored_age) enableAgeColoring();
                            else disableAgeColoring(true);
                            break;
                        case 'interface_mod_new_mono_mode':
                            settings.mono_mode = getBool(key, false);
                            rebuildInfoPanelActive();
                            if (settings.colored_status) applyStatusOnceIn(document);
                            if (settings.colored_age) applyAgeOnceIn(document);
                            break;
                        case 'interface_mod_new_theme_select':
                            settings.theme = (val || 'default');
                            applyTheme(settings.theme);
                            break;
                        case 'interface_mod_new_all_buttons_v1':
                            settings.all_buttons = getBool(key, false);
                            rebuildButtonsNow();
                            break;
                        case 'interface_mod_new_icon_only':
                            settings.icon_only = getBool(key, false);
                            rebuildButtonsNow();
                            break;
                        case 'interface_mod_new_colored_buttons':
                            settings.colored_buttons = getBool(key, false);
                            setColoredButtonsEnabled(settings.colored_buttons);
                            break;
                        case 'interface_mod_new_tor_frame':
                            settings.tor_frame = getBool(key, true);
                            if (window.runTorrentStyleRefresh) window.runTorrentStyleRefresh();
                            break;
                        case 'interface_mod_new_tor_bitrate':
                            settings.tor_bitrate = getBool(key, true);
                            if (window.runTorrentStyleRefresh) window.runTorrentStyleRefresh();
                            break;
                        case 'interface_mod_new_tor_seeds':
                            settings.tor_seeds = getBool(key, true);
                            if (window.runTorrentStyleRefresh) window.runTorrentStyleRefresh();
                            break;
                        case 'interface_mod_new_title_mode_v1':
                            applyOriginalTitleToggle();
                            break;
                        case 'interface_mod_new_mt':
                        case 'interface_mod_new_mb':
                            applyMargins();
                            break;
                        case 'interface_mod_new_title_size':
                            applyTitleSizeNow();
                            applyOriginalTitleToggle();
                            break;
                    }
                }
                return res;
            };
        }
    }

    function buildInfoPanel(details, movie, isTvShow, originalDetails) {
        var mono = isMonoFor('interface_mod_new_info_panel');
        var container = $('<div>').css({
            display: 'flex',
            'flex-direction': 'column',
            width: '100%',
            gap: '0em',
            margin: '0.35em 0 0.2em 0.45em'
        });
        var row1 = $('<div>').css({ display: 'flex', 'flex-wrap': 'wrap', gap: '0.2em', 'align-items': 'center', margin: '0 0 0.2em 0' });
        var row2 = $('<div>').css({ display: 'flex', 'flex-wrap': 'wrap', gap: '0.2em', 'align-items': 'center', margin: '0 0 0.2em 0' });
        var row3 = $('<div>').css({ display: 'flex', 'flex-wrap': 'wrap', gap: '0.2em', 'align-items': 'center', margin: '0 0 0.2em 0' });
        var row4 = $('<div>').css({ display: 'flex', 'flex-wrap': 'wrap', gap: '0.2em', 'align-items': 'flex-start', margin: '0 0 0.2em 0' });
        var colors = {
            seasons: { bg: 'rgba(52,152,219,0.8)', text: 'white' },
            episodes: { bg: 'rgba(46,204,113,0.8)', text: 'white' },
            duration: { bg: 'rgba(52,152,219,0.8)', text: 'white' },
            next: { bg: 'rgba(230,126,34,0.9)', text: 'white' },
            genres: {
                'Бойовик': { bg: 'rgba(231,76,60,.85)', text: 'white' }, 'Пригоди': { bg: 'rgba(39,174,96,.85)', text: 'white' },
                'Мультфільм': { bg: 'rgba(155,89,182,.85)', text: 'white' }, 'Комедія': { bg: 'rgba(241,196,15,.9)', text: 'black' },
                'Кримінал': { bg: 'rgba(88,24,69,.85)', text: 'white' }, 'Документальний': { bg: 'rgba(22,160,133,.85)', text: 'white' },
                'Драма': { bg: 'rgba(102,51,153,.85)', text: 'white' }, 'Сімейний': { bg: 'rgba(139,195,74,.90)', text: 'white' },
                'Фентезі': { bg: 'rgba(22,110,116,.85)', text: 'white' }, 'Історія': { bg: 'rgba(121,85,72,.85)', text: 'white' },
                'Жахи': { bg: 'rgba(155,27,48,.85)', text: 'white' }, 'Музика': { bg: 'rgba(63,81,181,.85)', text: 'white' },
                'Детектив': { bg: 'rgba(52,73,94,.85)', text: 'white' }, 'Мелодрама': { bg: 'rgba(233,30,99,.85)', text: 'white' },
                'Фантастика': { bg: 'rgba(41,128,185,.85)', text: 'white' }, 'Трилер': { bg: 'rgba(165,27,11,.90)', text: 'white' },
                'Військовий': { bg: 'rgba(85,107,47,.85)', text: 'white' }, 'Вестерн': { bg: 'rgba(211,84,0,.85)', text: 'white' },
                'Бойовик і Пригоди': { bg: 'rgba(231,76,60,.85)', text: 'white' }, 'Дитячий': { bg: 'rgba(0,188,212,.85)', text: 'white' },
                'Новини': { bg: 'rgba(70,130,180,.85)', text: 'white' }, 'Реаліті-шоу': { bg: 'rgba(230,126,34,.9)', text: 'white' },
                'НФ і Фентезі': { bg: 'rgba(41,128,185,.85)', text: 'white' }, 'Мильна опера': { bg: 'rgba(233,30,99,.85)', text: 'white' },
                'Ток-шоу': { bg: 'rgba(241,196,15,.9)', text: 'black' }, 'Війна і Політика': { bg: 'rgba(96,125,139,.85)', text: 'white' },
                'Екшн і Пригоди': { bg: 'rgba(231,76,60,.85)', text: 'white' },
                'Екшн': { bg: 'rgba(231,76,60,.85)', text: 'white' },
                'Науково фантастичний': { bg: 'rgba(40,53,147,.90)', text: 'white' },
                'Науково-фантастичний': { bg: 'rgba(40,53,147,.90)', text: 'white' },
                'Наукова фантастика': { bg: 'rgba(40,53,147,.90)', text: 'white' },
                'Наукова-фантастика': { bg: 'rgba(40,53,147,.90)', text: 'white' },
                'Науково-фантастика': { bg: 'rgba(40,53,147,.90)', text: 'white' }
            }
        };
        var baseBadge = {
            'border-radius': '0.3em',
            border: '0',
            'font-size': '1.0em',
            padding: '0.2em 0.6em',
            display: 'inline-block',
            'white-space': 'nowrap',
            'line-height': '1.2em',
            'margin-right': '0.4em',
            'margin-bottom': '0.2em'
        };
        function badgeCss(bg, text) {
            if (mono) {
                return $.extend({}, baseBadge, {
                    'background-color': 'rgba(255,255,255,.08)',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,.45)'
                });
            }
            return $.extend({}, baseBadge, {
                'background-color': bg,
                color: text
            });
        }
        var baseGenre = {
            'border-radius': '0.3em',
            border: '0',
            'font-size': '1.0em',
            padding: '0.2em 0.6em',
            display: 'inline-block',
            'white-space': 'nowrap',
            'line-height': '1.2em',
            'margin-right': '0.4em',
            'margin-bottom': '0.2em'
        };
        function genreCss(bg, text) {
            if (mono) {
                return $.extend({}, baseGenre, {
                    'background-color': 'rgba(255,255,255,.08)',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,.45)'
                });
            }
            return $.extend({}, baseGenre, {
                'background-color': bg,
                color: text
            });
        }
        if (isTvShow && Array.isArray(movie.seasons)) {
            var totalEps = 0, airedEps = 0, now = new Date(), hasEpisodes = false;
            movie.seasons.forEach(function (s) {
                if (s.season_number === 0) return;
                if (s.episode_count) totalEps += s.episode_count;
                if (Array.isArray(s.episodes) && s.episodes.length) {
                    hasEpisodes = true;
                    s.episodes.forEach(function (e) {
                        if (e.air_date && new Date(e.air_date) <= now) airedEps++;
                    });
                } else if (s.air_date && new Date(s.air_date) <= now && s.episode_count) {
                    airedEps += s.episode_count;
                }
            });
            if (!hasEpisodes && movie.next_episode_to_air && movie.next_episode_to_air.season_number && movie.next_episode_to_air.episode_number) {
                var nextS = movie.next_episode_to_air.season_number, nextE = movie.next_episode_to_air.episode_number, rem = 0;
                movie.seasons.forEach(function (s) {
                    if (s.season_number === nextS) rem += (s.episode_count || 0) - nextE + 1;
                    else if (s.season_number > nextS) rem += s.episode_count || 0;
                });
                if (rem > 0 && totalEps > 0) airedEps = Math.max(0, totalEps - rem);
            }
            var epsText = '';
            if (totalEps > 0 && airedEps > 0 && airedEps < totalEps) epsText = airedEps + ' ' + plural(airedEps, 'Серія', 'Серії', 'Серій') + ' з ' + totalEps;
            else if (totalEps > 0) epsText = totalEps + ' ' + plural(totalEps, 'Серія', 'Серії', 'Серій');
            if (epsText) row1.append(
                $('<span>').text(epsText).css(badgeCss(colors.episodes.bg, colors.episodes.text))
            );
        }
        if (isTvShow && movie.next_episode_to_air && movie.next_episode_to_air.air_date) {
            var nextDate = new Date(movie.next_episode_to_air.air_date), today = new Date();
            nextDate.setHours(0, 0, 0, 0);
            today.setHours(0, 0, 0, 0);
            var diff = Math.floor((nextDate - today) / (1000 * 60 * 60 * 24));
            var txt = diff === 0 ? 'Наступна серія вже сьогодні'
                : diff === 1 ? 'Наступна серія вже завтра'
                    : diff > 1 ? ('Наступна серія через ' + diff + ' ' + plural(diff, 'день', 'дні', 'днів'))
                        : '';
            if (txt) row2.append(
                $('<span>').text(txt).css(badgeCss(colors.next.bg, colors.next.text))
            );
        }
        if (!isTvShow && movie.runtime > 0) {
            var mins = movie.runtime, h = Math.floor(mins / 60), m = mins % 60;
            var tt = 'Тривалість фільму: ';
            if (h > 0) tt += h + ' ' + plural(h, 'година', 'години', 'годин');
            if (m > 0) tt += (h > 0 ? ' ' : '') + m + ' хв.';
            row3.append(
                $('<span>').text(tt).css(badgeCss(colors.duration.bg, colors.duration.text))
            );
        } else if (isTvShow) {
            var avg = calculateAverageEpisodeDuration(movie);
            if (avg > 0) row3.append(
                $('<span>').text('Тривалість серії ≈ ' + formatDurationMinutes(avg))
                    .css(badgeCss(colors.duration.bg, colors.duration.text))
            );
        }
        var seasonsCount = (movie.season_count || movie.number_of_seasons || (movie.seasons ? movie.seasons.filter(function (s) {
            return s.season_number !== 0;
        }).length : 0)) || 0;
        if (isTvShow && seasonsCount > 0) {
            row4.append(
                $('<span>').text('Сезони: ' + seasonsCount).css(badgeCss(colors.seasons.bg, colors.seasons.text))
            );
        }
        var genreList = [];
        if (Array.isArray(movie.genres) && movie.genres.length) {
            genreList = movie.genres.map(function (g) { return g.name; });
        }
        genreList = genreList.filter(Boolean).filter(function (v, i, a) { return a.indexOf(v) === i; });
        genreList.forEach(function (gn) {
            var c = colors.genres[gn] || { bg: 'rgba(255,255,255,.12)', text: 'white' };
            row4.append(
                $('<span>').text(gn).css(genreCss(c.bg, c.text))
            );
        });
        container.append(row1);
        if (row2.children().length) container.append(row2);
        if (row3.children().length) container.append(row3);
        if (row4.children().length) container.append(row4);
        details.append(container);
    }
    function rebuildInfoPanelActive() {
        var enabled = getBool('interface_mod_new_info_panel', true);
        if (!__ifx_last.details || !__ifx_last.details.length) return;
        if (!enabled) {
            __ifx_last.details.html(__ifx_last.originalHTML);
        } else {
            __ifx_last.details.empty();
            buildInfoPanel(__ifx_last.details, __ifx_last.movie, __ifx_last.isTv, __ifx_last.originalHTML);
        }
    }
    function newInfoPanel() {
        Lampa.Listener.follow('full', function (data) {
            if (data.type !== 'complite') return;
            setTimeout(function () {
                var root = $(data.object.activity.render());
                var details = root.find('.full-start-new__details, .full-start__details').first();
                if (!details.length) return;
                var movie = data.data.movie || {};
                var isTvShow = (movie && (
                    movie.number_of_seasons > 0 ||
                    (movie.seasons && movie.seasons.length > 0) ||
                    movie.type === 'tv' || movie.type === 'serial'
                ));
                __ifx_last.details = details;
                __ifx_last.movie = movie;
                __ifx_last.isTv = isTvShow;
                __ifx_last.originalHTML = details.html();
                __ifx_last.fullRoot = root;
                if (!getBool('interface_mod_new_info_panel', true)) return;
                details.empty();
                buildInfoPanel(details, movie, isTvShow, __ifx_last.originalHTML);
            }, 100);
        });
    }

    function updateVoteColors() {
        if (!getBool('interface_mod_new_colored_ratings', false)) return;
        var SEL = [
            '.card__vote',
            '.full-start__rate',
            '.full-start-new__rate',
            '.info__rate',
            '.card__imdb-rate',
            '.card__kinopoisk-rate'
        ].join(',');
        function paint(el) {
            var txt = ($(el).text() || '').trim();
            var m = txt.match(/(\d+(\.\d+)?)/);
            if (!m) return;
            var v = parseFloat(m[0]);
            if (isNaN(v) || v < 0 || v > 10) return;
            var color = (v <= 3) ? 'red' : (v < 6) ? 'orange' : (v < 8) ? 'cornflowerblue' : 'lawngreen';
            $(el).css('color', color);
        }
        $(SEL).each(function () {
            paint(this);
        });
    }
    function clearVoteColors() {
        var SEL = '.card__vote, .full-start__rate, .full-start-new__rate, .info__rate, .card__imdb-rate, .card__kinopoisk-rate';
        $(SEL).css({
            color: '',
            border: ''
        });
    }
    var __voteObserverDebounce = null;
    function setupVoteColorsObserver() {
        setTimeout(function () {
            if (getBool('interface_mod_new_colored_ratings', false)) updateVoteColors();
        }, 400);
        var obs = new MutationObserver(function () {
            if (getBool('interface_mod_new_colored_ratings', false)) {
                if (__voteObserverDebounce) clearTimeout(__voteObserverDebounce);
                __voteObserverDebounce = setTimeout(updateVoteColors, 200);
            }
        });
        obs.observe(document.body, {
            childList: true,
            subtree: true
        });
        Lampa.Listener.follow('full', function (e) {
            if (e.type === 'complite' && getBool('interface_mod_new_colored_ratings', false)) setTimeout(updateVoteColors, 100);
        });
    }

    function setStatusBaseCssEnabled(enabled) {
        var idEn = 'interface_mod_status_enabled';
        var idDis = 'interface_mod_status_disabled';
        document.getElementById(idEn) && document.getElementById(idEn).remove();
        document.getElementById(idDis) && document.getElementById(idDis).remove();
        var st = document.createElement('style');
        if (enabled) {
            st.id = idEn;
            st.textContent =
                STATUS_BASE_SEL + '{' +
                'font-size:1.2em!important;' +
                'border:1px solid transparent!important;' +
                'border-radius:0.2em!important;' +
                'padding:0.3em!important;' +
                'margin-right:0.3em!important;' +
                'margin-left:0!important;' +
                'display:inline-block;' +
                '}';
        } else {
            st.id = idDis;
            st.textContent =
                STATUS_BASE_SEL + '{' +
                'font-size:1.2em!important;' +
                'border:1px solid #fff!important;' +
                'border-radius:0.2em!important;' +
                'padding:0.3em!important;' +
                'margin-right:0.3em!important;' +
                'margin-left:0!important;' +
                'display:inline-block;' +
                '}';
        }
        document.head.appendChild(st);
    }
    function setAgeBaseCssEnabled(enabled) {
        var idEn = 'interface_mod_age_enabled';
        var idDis = 'interface_mod_age_disabled';
        document.getElementById(idEn) && document.getElementById(idEn).remove();
        document.getElementById(idDis) && document.getElementById(idDis).remove();
        var st = document.createElement('style');
        if (enabled) {
            st.id = idEn;
            st.textContent =
                AGE_BASE_SEL + '{' +
                'font-size:1.2em!important;' +
                'border:1px solid transparent!important;' +
                'border-radius:0.2em!important;' +
                'padding:0.3em!important;' +
                'margin-right:0.3em!important;' +
                'margin-left:0!important;' +
                '}';
        } else {
            st.id = idDis;
            st.textContent =
                AGE_BASE_SEL + '{' +
                'font-size:1.2em!important;' +
                'border:1px solid #fff!important;' +
                'border-radius:0.2em!important;' +
                'padding:0.3em!important;' +
                'margin-right:0.3em!important;' +
                'margin-left:0!important;' +
                '}';
        }
        document.head.appendChild(st);
    }

    var __statusObserver = null;
    var __statusFollowReady = false;
    function applyStatusOnceIn(elRoot) {
        if (!getBool('interface_mod_new_colored_status', false)) return;
        var mono = isMonoFor('interface_mod_new_colored_status');
        var palette = {
            completed: { bg: 'rgba(46,204,113,.85)', text: 'white' },
            canceled: { bg: 'rgba(231,76,60,.9)', text: 'white' },
            ongoing: { bg: 'rgba(243,156,18,.95)', text: 'black' },
            production: { bg: 'rgba(52,152,219,.9)', text: 'white' },
            planned: { bg: 'rgba(155,89,182,.9)', text: 'white' },
            pilot: { bg: 'rgba(230,126,34,.95)', text: 'white' },
            released: { bg: 'rgba(26,188,156,.9)', text: 'white' },
            rumored: { bg: 'rgba(149,165,166,.9)', text: 'white' },
            post: { bg: 'rgba(0,188,212,.9)', text: 'white' },
            soon: { bg: 'rgba(142,68,173,.95)', text: 'white' }
        };
        var $root = $(elRoot || document);
        $root.find(STATUS_BASE_SEL).each(function () {
            var el = this;
            var t = ($(el).text() || '').trim();
            var key = '';
            if (/заверш/i.test(t) || /ended/i.test(t)) key = 'completed';
            else if (/скасов/i.test(t) || /cancel(l)?ed/i.test(t)) key = 'canceled';
            else if (/онгоїн|виходить|триває/i.test(t) || /returning/i.test(t)) key = 'ongoing';
            else if (/виробництв/i.test(t) || /in\s*production/i.test(t)) key = 'production';
            else if (/заплан/i.test(t) || /planned/i.test(t)) key = 'planned';
            else if (/пілот/i.test(t) || /pilot/i.test(t)) key = 'pilot';
            else if (/випущ/i.test(t) || /released/i.test(t)) key = 'released';
            else if (/чутк/i.test(t) || /rumored/i.test(t)) key = 'rumored';
            else if (/пост/i.test(t) || /post/i.test(t)) key = 'post';
            else if (/незабаром|скоро|soon/i.test(t)) key = 'soon';
            el.classList.remove('ifx-status-fallback');
            if (!key) {
                el.classList.add('ifx-status-fallback');
                el.style.setProperty('border-width', '1px', 'important');
                el.style.setProperty('border-style', 'solid', 'important');
                el.style.setProperty('border-color', '#fff', 'important');
                el.style.setProperty('background-color', 'transparent', 'important');
                el.style.setProperty('color', 'inherit', 'important');
                return;
            }
            if (mono) {
                applyMonoBadgeStyle(el);
                //el.style.setProperty('display', 'inline-block', 'important');
                el.style.display = 'inline-block';
                return;
            }
            var c = palette[key];
            $(el).css({
                'background-color': c.bg,
                color: c.text,
                'border-color': 'transparent',
                'display': 'inline-block'
            });
        });
    }
    function enableStatusColoring() {
        applyStatusOnceIn(document);
        if (__statusObserver) __statusObserver.disconnect();
        __statusObserver = new MutationObserver(function (muts) {
            if (!getBool('interface_mod_new_colored_status', false)) return;
            muts.forEach(function (m) {
                (m.addedNodes || []).forEach(function (n) {
                    if (n.nodeType !== 1) return;
                    applyStatusOnceIn(n);
                });
            });
        });
        __statusObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
        if (!__statusFollowReady) {
            __statusFollowReady = true;
            Lampa.Listener.follow('full', function (e) {
                if (e.type === 'complite' && getBool('interface_mod_new_colored_status', false)) {
                    setTimeout(function () {
                        applyStatusOnceIn(e.object.activity.render());
                    }, 120);
                }
            });
        }
    }
    function disableStatusColoring(clearInline) {
        if (__statusObserver) {
            __statusObserver.disconnect();
            __statusObserver = null;
        }
        if (clearInline) $(STATUS_BASE_SEL).each(function () {
            this.classList.remove('ifx-status-fallback');
            this.style.removeProperty('border-width');
            this.style.removeProperty('border-style');
            this.style.removeProperty('border-color');
            this.style.removeProperty('background-color');
            this.style.removeProperty('color');
            this.style.removeProperty('display');
        }).css({
            'background-color': '',
            color: '',
            border: ''
        });
    }

    var __ageObserver = null;
    var __ageFollowReady = false;
    var __ageGroups = {
        kids: ['G', 'TV-Y', 'TV-G', '0+', '3+', '0', '3'],
        children: ['PG', 'TV-PG', 'TV-Y7', '6+', '7+', '6', '7'],
        teens: ['PG-13', 'TV-14', '12+', '13+', '14+', '12', '13', '14'],
        almostAdult: ['R', 'TV-MA', '16+', '17+', '16', '17'],
        adult: ['NC-17', '18+', '18', 'X']
    };
    var __ageColors = {
        kids: {
            bg: '#2ecc71',
            text: 'white'
        },
        children: {
            bg: '#3498db',
            text: 'white'
        },
        teens: {
            bg: '#f1c40f',
            text: 'black'
        },
        almostAdult: {
            bg: '#e67e22',
            text: 'white'
        },
        adult: {
            bg: '#e74c3c',
            text: 'white'
        }
    };
    function ageCategoryFor(text) {
        var t = (text || '').trim();
        var mm = t.match(/(^|\D)(\d{1,2})\s*\+(?=\D|$)/);
        if (mm) {
            var n = parseInt(mm[2], 10);
            if (n >= 18) return 'adult';
            if (n >= 17) return 'almostAdult';
            if (n >= 13) return 'teens';
            if (n >= 6) return 'children';
            return 'kids';
        }
        var ORDER = ['adult', 'almostAdult', 'teens', 'children', 'kids'];
        for (var oi = 0; oi < ORDER.length; oi++) {
            var k = ORDER[oi];
            if (__ageGroups[k] && __ageGroups[k].some(function (mark) {
                var mEsc = (mark || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\+/g, '\\+');
                var re = new RegExp('(^|\\D)' + mEsc + '(?=\\D|$)', 'i');
                return re.test(t);
            })) return k;
        }
        return '';
    }
    function applyAgeOnceIn(elRoot) {
        if (!getBool('interface_mod_new_colored_age', false)) return;
        var mono = isMonoFor('interface_mod_new_colored_age');
        var $root = $(elRoot || document);
        $root.find(AGE_BASE_SEL).each(function () {
            var el = this;
            var t = (el.textContent || '').trim();
            if (!t) {
                var attr = ((el.getAttribute('data-age') || el.getAttribute('data-pg') || '') + '').trim();
                if (attr) t = attr;
            }
            if (!t) {
                el.classList.add('hide');
                el.classList.remove('ifx-age-fallback');
                ['border-width', 'border-style', 'border-color', 'background-color', 'color', 'display'].forEach(function (p) {
                    el.style.removeProperty(p);
                });
                return;
            }
            el.classList.remove('hide');
            el.classList.remove('ifx-age-fallback');
            ['border-width', 'border-style', 'border-color', 'background-color', 'color'].forEach(function (p) {
                el.style.removeProperty(p);
            });
            var g = ageCategoryFor(t);
            if (g) {
                if (mono) {
                    applyMonoBadgeStyle(el);
                    el.style.display = 'inline-block';
                    return;
                }
                var c = __ageColors[g];
                $(el).css({
                    'background-color': c.bg,
                    color: c.text,
                    'border-color': 'transparent'
                });
                el.style.display = 'inline-block';
            } else {
                el.classList.add('ifx-age-fallback');
                el.style.setProperty('border-width', '1px', 'important');
                el.style.setProperty('border-style', 'solid', 'important');
                el.style.setProperty('border-color', '#fff', 'important');
                el.style.setProperty('background-color', 'transparent', 'important');
                el.style.setProperty('color', 'inherit', 'important');
                el.style.display = 'inline-block';
            }
        });
    }
    function enableAgeColoring() {
        applyAgeOnceIn(document);
        if (__ageObserver) __ageObserver.disconnect();
        __ageObserver = new MutationObserver(function (muts) {
            if (!getBool('interface_mod_new_colored_age', false)) return;
            muts.forEach(function (m) {
                (m.addedNodes || []).forEach(function (n) {
                    if (n.nodeType !== 1) return;
                    if (n.matches && n.matches(AGE_BASE_SEL)) applyAgeOnceIn(n);
                    $(n).find && $(n).find(AGE_BASE_SEL).each(function () {
                        applyAgeOnceIn(this);
                    });
                });
                if (m.type === 'attributes' && m.target && m.target.nodeType === 1) {
                    var target = m.target;
                    if (target.matches && target.matches(AGE_BASE_SEL)) {
                        applyAgeOnceIn(target);
                    }
                }
                if (m.type === 'characterData' && m.target && m.target.parentNode) {
                    var parent = m.target.parentNode;
                    if (parent.matches && parent.matches(AGE_BASE_SEL)) {
                        applyAgeOnceIn(parent);
                    }
                }
            });
        });
        __ageObserver.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            characterData: true,
            attributeFilter: ['class', 'data-age', 'data-pg', 'style']
        });
        if (!__ageFollowReady) {
            __ageFollowReady = true;
            Lampa.Listener.follow('full', function (e) {
                if (e.type === 'complite' && getBool('interface_mod_new_colored_age', false)) {
                    var root = e.object.activity.render();
                    setTimeout(function () {
                        applyAgeOnceIn(root);
                    }, 120);
                    [100, 300, 800, 1600].forEach(function (ms) {
                        setTimeout(function () {
                            applyAgeOnceIn(root);
                        }, ms);
                    });
                }
            });
        }
    }
    function disableAgeColoring(clearInline) {
        if (__ageObserver) {
            __ageObserver.disconnect();
            __ageObserver = null;
        }
        if (clearInline) $(AGE_BASE_SEL).each(function () {
            this.classList.remove('ifx-age-fallback');
            this.style.removeProperty('border-width');
            this.style.removeProperty('border-style');
            this.style.removeProperty('border-color');
            this.style.removeProperty('background-color');
            this.style.removeProperty('color');
        }).css({
            'background-color': '',
            color: '',
            border: '1px solid #fff',
            'display': 'inline-block'
        });
    }

    function setOriginalTitle(fullRoot, movie) {
        if (!fullRoot || !movie) return;
        var head = fullRoot.find('.full-start-new__head, .full-start__head').first();
        if (!head.length) return;
        head.find('.ifx-original-title').remove();
        var mode = getTitleMode();
        if (mode === 'off') return;
        var original = String(movie.original_title || movie.original_name || movie.original || '').trim();
        var uiLoc = String((movie.title || movie.name) || '').trim();
        function render(text) {
            text = String(text || '').trim();
            if (!text) return;
            $('<div class="ifx-original-title"></div>').text(text).appendTo(head);
        }
        if (mode === 'orig') {
            return render(original || uiLoc);
        }
        if (mode === 'loc') {
            return getLocalizedTitleAsync(movie, function (loc) {
                render(loc || uiLoc || original);
            });
        }
        return getLocalizedTitleAsync(movie, function (loc) {
            loc = String(loc || uiLoc || '').trim();
            var a = original || '';
            var b = loc || '';
            if (!a && b) return render(b);
            if (a && !b) return render(a);
            if (a && b && a.toLowerCase() === b.toLowerCase()) return render(a);
            render(a + ' / ' + b);
        });
    }
    function applyOriginalTitleToggle() {
        if (!__ifx_last.fullRoot) return;
        var head = __ifx_last.fullRoot.find('.full-start-new__head, .full-start__head').first();
        if (!head.length) return;
        head.find('.ifx-original-title').remove();
        if (getTitleMode() !== 'off') setOriginalTitle(__ifx_last.fullRoot, __ifx_last.movie || {});
    }

    function isPlayBtn($b) {
        var cls = ($b.attr('class') || '').toLowerCase();
        var act = String($b.data('action') || '').toLowerCase();
        var txt = ($b.text() || '').trim().toLowerCase();
        if (/trailer/.test(cls) || /trailer/.test(act) || /трейлер|trailer/.test(txt)) return false;
        if (/(^|\s)(button--play|view--play|button--player|view--player)(\s|$)/.test(cls)) return true;
        if (/(^|\s)(play|player|resume|continue)(\s|$)/.test(act)) return true;
        if (/^(play|відтворити|продовжити|старт)$/i.test(txt)) return true;
        return false;
    }
    function reorderAndShowButtons(fullRoot) {
        if (!fullRoot) return;
        var $container = fullRoot.find('.full-start-new__buttons, .full-start__buttons').first();
        if (!$container.length) return;
        fullRoot.find('.button--play, .button--player, .view--play, .view--player').remove();
        var $source = fullRoot.find(
            '.buttons--container .full-start__button, ' +
            '.full-start__buttons .full-start__button, ' +
            '.full-start-new__buttons .full-start__button'
        );
        var seen = new Set();
        function sig($b) {
            return ($b.attr('data-action') || '') + '|' + ($b.attr('href') || '') + '|' + ($b.attr('class') || '');
        }
        var groups = {
            online: [],
            torrent: [],
            trailer: [],
            other: []
        };
        $source.each(function () {
            var $b = $(this);
            if (isPlayBtn($b)) return;
            var s = sig($b);
            if (seen.has(s)) return;
            seen.add(s);
            var cls = ($b.attr('class') || '').toLowerCase();
            if (cls.includes('online')) {
                groups.online.push($b);
            } else if (cls.includes('torrent')) {
                groups.torrent.push($b);
            } else if (cls.includes('trailer')) {
                groups.trailer.push($b);
            } else {
                groups.other.push($b.clone(true));
            }
        });
        var needToggle = false;
        try {
            needToggle = (Lampa.Controller.enabled().name === 'full_start');
        } catch (e) { }
        if (needToggle) {
            try {
                Lampa.Controller.toggle('settings_component');
            } catch (e) { }
        }
        $container.empty();
        ['online', 'torrent', 'trailer', 'other'].forEach(function (cat) {
            groups[cat].forEach(function ($b) {
                $container.append($b);
            });
        });
        $container.find('.full-start__button').filter(function () {
            return $(this).text().trim() === '' && $(this).find('svg').length === 0;
        }).remove();
        $container.addClass('controller');
        applyIconOnlyClass(fullRoot);
        if (needToggle) {
            setTimeout(function () {
                try {
                    Lampa.Controller.toggle('full_start');
                } catch (e) { }
            }, 80);
        }
    }
    function restoreButtons() {
        if (!__ifx_btn_cache.container || !__ifx_btn_cache.nodes) return;
        var needToggle = false;
        try {
            needToggle = (Lampa.Controller.enabled().name === 'full_start');
        } catch (e) { }
        if (needToggle) {
            try {
                Lampa.Controller.toggle('settings_component');
            } catch (e) { }
        }
        var $c = __ifx_btn_cache.container;
        $c.empty().append(__ifx_btn_cache.nodes.clone(true, true));
        $c.addClass('controller');
        if (needToggle) {
            setTimeout(function () {
                try {
                    Lampa.Controller.toggle('full_start');
                } catch (e) { }
            }, 80);
        }
        applyIconOnlyClass(__ifx_last.fullRoot || $(document));
    }
    function rebuildButtonsNow() {
        if (!__ifx_last.fullRoot) return;
        if (settings.all_buttons) {
            reorderAndShowButtons(__ifx_last.fullRoot);
        } else {
            restoreButtons();
        }
        applyIconOnlyClass(__ifx_last.fullRoot);
        if (settings.colored_buttons) applyColoredButtonsIn(__ifx_last.fullRoot);
    }
    function applyIconOnlyClass(fullRoot) {
        var $c = fullRoot.find('.full-start-new__buttons, .full-start__buttons').first();
        if (!$c.length) return;
        if (settings.icon_only) {
            $c.addClass('ifx-btn-icon-only')
                .find('.full-start__button').css('min-width', 'auto');
        } else {
            $c.removeClass('ifx-btn-icon-only')
                .find('.full-start__button').css('min-width', '');
        }
    }

    var __ifx_colbtn = {
        styleId: 'interface_mod_colored_buttons'
    };
    function injectColoredButtonsCss() {
        if (document.getElementById(__ifx_colbtn.styleId)) return;
        var css = `
  .head__action.selector.open--feed svg path { fill: #2196F3 !important; }
  .full-start__button {
    transition: transform 0.2s ease !important;
    position: relative;
  }
  .full-start__button:active {
    transform: scale(0.98) !important;
  }
  .full-start__button.ifx-bandera-online svg path,
  .full-start__button.ifx-bandera-online svg rect {
    fill: unset !important;
  }
  :root{
    --ifx-bazarnet-play-color: #8b5cf6; 
  }
  .full-start__button.view--online.lampac--button[data-subtitle*="BazarNetUA"] svg path{
    fill: var(--ifx-bazarnet-play-color) !important;
  }
  .full-start__button.view--online.lampac--button[data-subtitle*="BazarNetUA"] svg{
    color: var(--ifx-bazarnet-play-color) !important;
  }
  .full-start__button.view--online:not(.ifx-bandera-online):not(.lampac--button) svg path {
    fill: #2196f3 !important;
  }
  .full-start__button.view--online.lampac--button:not(.ifx-bandera-online):not([data-subtitle*="BazarNetUA"]) svg path{
  fill:#2196f3 !important;
  }
  .full-start__button.view--online:not(.ifx-bandera-online):not(.lampac--button) svg{
  color: #2196f3 !important;
  }
  .full-start__button.view--torrent svg path { fill: lime !important; }
  .full-start__button.view--trailer svg path { fill: #f44336 !important; }
  .full-start__button.loading::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: rgba(255,255,255,0.5);
    animation: ifx_loading 1s linear infinite;
  }
  @keyframes ifx_loading {
    0%   { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;
        var st = document.createElement('style');
        st.id = __ifx_colbtn.styleId;
        st.textContent = css;
        document.head.appendChild(st);
    }
    function removeColoredButtonsCss() {
        var el = document.getElementById(__ifx_colbtn.styleId);
        if (el) el.remove();
    }
    function makeOnlineUaSvg() {
        var gid = 'ifx_ua_grad_' + Math.random().toString(16).slice(2);
        return (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
            '<defs>' +
            '<linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#156DD1"/>' +
            '<stop offset="50%" stop-color="#156DD1"/>' +
            '<stop offset="50%" stop-color="#FFD948"/>' +
            '<stop offset="100%" stop-color="#FFD948"/>' +
            '</linearGradient>' +
            '</defs>' +
            '<path style="fill:url(#' + gid + ') !important" d="M20.331 14.644l-13.794-13.831 17.55 10.075zM2.938 0c-0.813 0.425-1.356 1.2-1.356 2.206v27.581c0 1.006 0.544 1.781 1.356 2.206l16.038-16zM29.512 14.1l-3.681-2.131-4.106 4.031 4.106 4.031 3.756-2.131c1.125-0.893 1.125-2.906-0.075-3.8zM6.538 31.188l17.55-10.075-3.756-3.756z"/>' +
            '</svg>'
        );
    }
    function isBanderaOnlineBtn($btn) {
        if (!$btn || !$btn.length) return false;
        var sub = String($btn.attr('data-subtitle') || '').toLowerCase();
        var txt = String($btn.text() || '').toLowerCase();
        if (sub.indexOf('bandera online') !== -1) return true;
        if (txt.indexOf('mmssixxx') !== -1) return true;
        return false;
    }
    var SVG_MAP = {
        torrent: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" width="50px" height="50px"><path d="M25,2C12.317,2,2,12.317,2,25s10.317,23,23,23s23-10.317,23-23S37.683,2,25,2zM40.5,30.963c-3.1,0-4.9-2.4-4.9-2.4S34.1,35,27,35c-1.4,0-3.6-0.837-3.6-0.837l4.17,9.643C26.727,43.92,25.874,44,25,44c-2.157,0-4.222-0.377-6.155-1.039L9.237,16.851c0,0-0.7-1.2,0.4-1.5c1.1-0.3,5.4-1.2,5.4-1.2s1.475-0.494,1.8,0.5c0.5,1.3,4.063,11.112,4.063,11.112S22.6,29,27.4,29c4.7,0,5.9-3.437,5.7-3.937c-1.2-3-4.993-11.862-4.993-11.862s-0.6-1.1,0.8-1.4c1.4-0.3,3.8-0.7,3.8-0.7s1.105-0.163,1.6,0.8c0.738,1.437,5.193,11.262,5.193,11.262s1.1,2.9,3.3,2.9c0.464,0,0.834-0.046,1.152-0.104c-0.082,1.635-0.348,3.221-0.817,4.722C42.541,30.867,41.756,30.963,40.5,30.963z"/></svg>',
        online: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M20.331 14.644l-13.794-13.831 17.55 10.075zM2.938 0c-0.813 0.425-1.356 1.2-1.356 2.206v27.581c0 1.006 0.544 1.781 1.356 2.206l16.038-16zM29.512 14.1l-3.681-2.131-4.106 4.031 4.106 4.031 3.756-2.131c1.125-0.893 1.125-2.906-0.075-3.8zM6.538 31.188l17.55-10.075-3.756-3.756z"/></svg>',
        trailer: '<svg height="70" viewBox="0 0 80 70" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M71.2555 2.08955C74.6975 3.2397 77.4083 6.62804 78.3283 10.9306C80 18.7291 80 35 80 35C80 35 80 51.2709 78.3283 59.0694C77.4083 63.372 74.6975 66.7603 71.2555 67.9104C65.0167 70 40 70 40 70C40 70 14.9833 70 8.74453 67.9104C5.3025 66.7603 2.59172 63.372 1.67172 59.0694C0 51.2709 0 35 0 35C0 35 0 18.7291 1.67172 10.9306C2.59172 6.62804 5.3025 3.2395 8.74453 2.08955C14.9833 0 40 0 40 0C40 0 65.0167 0 71.2555 2.08955ZM55.5909 35.0004L29.9773 49.5714V20.4286L55.5909 35.0004Z"/></svg>'
    };
    function isBazarNetBtn($btn) {
        var sub = String($btn.attr('data-subtitle') || '');
        return sub.indexOf('BazarNetUA') !== -1;
    }
    function replaceIconsIn($root) {
        $root = $root && $root.length ? $root : $(document);
        ['torrent', 'trailer'].forEach(function (kind) {
            $root.find('.full-start__button.view--' + kind + ' svg').each(function () {
                var $svg = $(this);
                var $btn = $svg.closest('.full-start__button');
                if (!$btn.data('ifxOrigSvg')) $btn.data('ifxOrigSvg', $svg.prop('outerHTML'));
                $svg.replaceWith(SVG_MAP[kind]);
            });
        });
        $root.find('.full-start__button.view--online svg').each(function () {
            var $svg = $(this);
            var $btn = $svg.closest('.full-start__button');
            if (!$btn.data('ifxOrigSvg')) $btn.data('ifxOrigSvg', $svg.prop('outerHTML'));
            if (isBanderaOnlineBtn($btn)) {
                $btn.addClass('ifx-bandera-online');
                $svg.replaceWith(makeOnlineUaSvg());
                return;
            }
            if (isBazarNetBtn($btn)) {
                $btn.removeClass('ifx-bandera-online');
                $svg.replaceWith(SVG_MAP.online);
                return;
            }
            $btn.removeClass('ifx-bandera-online');
            $svg.replaceWith(SVG_MAP.online);
        });
    }
    function restoreIconsIn($root) {
        $root = $root && $root.length ? $root : $(document);
        $root.find('.full-start__button').each(function () {
            var $btn = $(this);
            var orig = $btn.data('ifxOrigSvg');
            if (orig) {
                var $current = $btn.find('svg').first();
                if ($current.length) $current.replaceWith(orig);
                $btn.removeData('ifxOrigSvg');
            }
            $btn.removeClass('ifx-bandera-online');
        });
    }
    function applyColoredButtonsIn(root) {
        injectColoredButtonsCss();
        replaceIconsIn(root);
    }
    function setColoredButtonsEnabled(enabled) {
        if (enabled) {
            injectColoredButtonsCss();
            if (__ifx_last.fullRoot) replaceIconsIn(__ifx_last.fullRoot);
            else replaceIconsIn($(document));
        } else {
            removeColoredButtonsCss();
            restoreIconsIn($(document));
        }
    }

    function wireFullCardEnhancers() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            setTimeout(function () {
                var root = $(e.object.activity.render());
                var $container = root.find('.full-start-new__buttons, .full-start__buttons').first();
                if ($container.length) {
                    __ifx_btn_cache.container = $container;
                    __ifx_btn_cache.nodes = $container.children().clone(true, true);
                }
                __ifx_last.fullRoot = root;
                __ifx_last.movie = e.data.movie || __ifx_last.movie || {};
                setOriginalTitle(root, __ifx_last.movie);
                if (settings.all_buttons) reorderAndShowButtons(root);
                applyIconOnlyClass(root);
                if (settings.colored_buttons) {
                    applyColoredButtonsIn(root);
                    setTimeout(function () { try { replaceIconsIn(root); } catch (e) { } }, 300);
                    setTimeout(function () { try { replaceIconsIn(root); } catch (e) { } }, 900);
                }
            }, 120);
        });
    }
    Lampa.Listener.follow('full', function (e) {
        if (e.type === 'complite') {
            setTimeout(function () {
                try {
                    if (window.runTorrentStyleRefresh) window.runTorrentStyleRefresh();
                } catch (e) { }
            }, 120);
        }
    });
    (function observeTorrents() {
        var obs = new MutationObserver(function (muts) {
            if (typeof window.runTorrentStyleRefresh === 'function') {
                clearTimeout(window.__ifx_tor_debounce);
                window.__ifx_tor_debounce = setTimeout(function () {
                    try {
                        window.runTorrentStyleRefresh();
                    } catch (e) { }
                }, 200);
            }
        });
        try {
            obs.observe(document.body, {
                subtree: true,
                childList: true
            });
        } catch (e) { }
    })();

    function startPlugin() {
        window.lampa_settings = window.lampa_settings || {};
        window.lampa_settings.blur_poster = false;
        injectFallbackCss();
        injectMobilePosterCss();
        initInterfaceModSettingsUI();
        newInfoPanel();
        applyMargins();
        setupVoteColorsObserver();
        setTaglineHidden(settings.hide_tagline);
        setInfoPanelHidden(settings.hide_info_panel);
        document.body.classList.toggle('ifx-hide-status', !settings.show_status);
        document.body.classList.toggle('ifx-hide-pg', !settings.show_age);
        injectBookmarksCss();
        toggleBookmarksColor(getBool('interface_mod_new_colored_bookmarks', true));
        if (settings.colored_ratings) updateVoteColors();
        setStatusBaseCssEnabled(settings.colored_status);
        if (settings.colored_status) enableStatusColoring();
        else disableStatusColoring(true);
        setAgeBaseCssEnabled(settings.colored_age);
        if (settings.colored_age) enableAgeColoring();
        else disableAgeColoring(true);
        setMobileCenteringEnabled(settings.mobile_center);
        if (settings.theme) applyTheme(settings.theme);
        applyTitleSizeNow();
        wireFullCardEnhancers();
        setColoredButtonsEnabled(settings.colored_buttons);
        try {
            if (window.runTorrentStyleRefresh) window.runTorrentStyleRefresh();
        } catch (e) { }
    }
    if (window.appready) {
        startPlugin();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
    (function () {
        try {
            (function () {
                const UKRAINE_FLAG_SVG =
                    '<svg class="ua-flag-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 15" aria-hidden="true" focusable="false">' +
                    '<rect width="20" height="7.5" y="0" fill="#0057B7"/>' +
                    '<rect width="20" height="7.5" y="7.5" fill="#FFD700"/>' +
                    '</svg>';
                const POLAND_FLAG_SVG =
                    '<svg class="ua-flag-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 15" aria-hidden="true" focusable="false">' +
                    '<rect width="20" height="7.5" y="0" fill="#FFFFFF"/>' +
                    '<rect width="20" height="7.5" y="7.5" fill="#DC143C"/>' +
                    '</svg>';
                const REPLACEMENTS = [
                    ['Uaflix', 'UAFlix'],
                    ['Zetvideo', 'UaFlix'],
                    ['Нет истории просмотра', 'Історія перегляду відсутня'],
                    ['Дублированный', 'Дубльований'],
                    ['Дубляж', 'Дубльований'],
                    ['Многоголосый', 'багатоголосий'],
                    ['многоголосый', 'багатоголосий'],
                    ['двухголосый', 'двоголосий'],
                    ['Украинский', UKRAINE_FLAG_SVG + ' Українською'],
                    ['украинский', UKRAINE_FLAG_SVG + ' Українською'],
                    ['Український', UKRAINE_FLAG_SVG + ' Українською'],
                    ['Украинская', UKRAINE_FLAG_SVG + ' Українською'],
                    ['Українська', UKRAINE_FLAG_SVG + ' Українською'],
                    ['Польский', POLAND_FLAG_SVG + ' Польською'],
                    ['польский', POLAND_FLAG_SVG + ' Польською'],
                    ['Польская', POLAND_FLAG_SVG + ' Польською'],
                    ['Польська', POLAND_FLAG_SVG + ' Польською'],
                    ['Польський', POLAND_FLAG_SVG + ' Польською'],
                    ['Polski', POLAND_FLAG_SVG + ' Польською'],
                    ['Polish', POLAND_FLAG_SVG + ' Польською'],
                    {
                        // скорочення з назв роздач: Lektor PL, Dubbing PL, PLDUB, PL (не «Napisy PL» — це субтитри)
                        pattern: /\b(Lektor\s*PL|Dubbing\s*PL|PL\s*DUB|PLDUB|PL)\b/g,
                        replacement: POLAND_FLAG_SVG + ' $&',
                        condition: (text) => !text.includes('flag-container') && !/napisy\s*pl|pl\s*sub|sub\s*pl/i.test(text)
                    },
                    {
                        pattern: /\bPol\b/gi,
                        replacement: POLAND_FLAG_SVG + ' Польською',
                        condition: (text) => !text.includes('flag-container')
                    },
                    {
                        pattern: /\bUkr\b/gi,
                        replacement: UKRAINE_FLAG_SVG + ' Українською',
                        condition: (text) => !text.includes('flag-container')
                    },
                    {
                        pattern: /\bUa\b/gi,
                        replacement: UKRAINE_FLAG_SVG + ' UA',
                        condition: (text) => !text.includes('flag-container')
                    }
                ];
                const FLAG_STYLES = `
          .flag-container {
              display: inline-flex;
              align-items: center;
              vertical-align: middle;
              height: 1.27em;
              margin-left: 3px;
          }
          .flag-svg {
              display: inline-block;
              vertical-align: middle;
              margin-right: 2px;
              margin-top: -5.5px;
              border-radius: 5px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.2);
              border: 1px solid rgba(0,0,0,0.15);
              width: 22.56px;
              height: 17.14px;
          }
          @media (max-width: 767px) {
              .flag-svg {
                  width: 16.03px;
                  height: 12.19px;
                  margin-right: 1px;
                  margin-top: -4px;
              }
          }
          .flag-container ~ span,
          .flag-container + * {
              vertical-align: middle;
          }
          .ua-flag-processed {
              position: relative;
          }
          .filter-item .flag-svg,
          .selector-item .flag-svg,
          .dropdown-item .flag-svg,
          .voice-option .flag-svg,
          .audio-option .flag-svg {
              margin-right: 1px;
              margin-top: -2px;
              width: 18.05px;
              height: 13.54px;
          }
          @media (max-width: 767px) {
              .filter-item .flag-svg,
              .selector-item .flag-svg,
              .dropdown-item .flag-svg,
              .voice-option .flag-svg,
              .audio-option .flag-svg {
                  width: 11.97px;
                  height: 8.98px;
                  margin-right: 0px;
                  margin-top: -1px;
              }
          }
          .online-prestige__description,
          .video-description,
          [class*="description"],
          [class*="info"] {
              line-height: 1.5;
          }
      `;
                const STYLES = {
                    '.torrent-item__seeds span.low-seeds': {
                        'color': '#ff5f6d',
                        'background': 'rgba(255, 95, 109, 0.10)',
                        'border': '1.4px solid rgba(255, 95, 109, 0.5)',
                        'text-shadow': '0 0 5px rgba(255, 95, 109, 0.4)',
                        'box-shadow': '0 0 8px rgba(255, 95, 109, 0.2)'
                    },
                    '.torrent-item__seeds span.medium-seeds': {
                        'color': '#ffc371',
                        'background': 'rgba(255, 195, 113, 0.10)',
                        'border': '1.4px solid rgba(255, 195, 113, 0.5)',
                        'text-shadow': '0 0 5px rgba(255, 195, 113, 0.4)',
                        'box-shadow': '0 0 8px rgba(255, 195, 113, 0.2)'
                    },
                    '.torrent-item__seeds span.high-seeds': {
                        'color': '#77cdb2',
                        'background': 'rgba(119, 205, 178, 0.10)',
                        'border': '1.4px solid rgba(119, 205, 178, 0.5)',
                        'text-shadow': '0 0 5px rgba(119, 205, 178, 0.4)',
                        'box-shadow': '0 0 8px rgba(119, 205, 178, 0.2)'
                    },
                    '.torrent-item__bitrate span.low-bitrate': {
                        'color': '#ffc371',
                        'background': 'rgba(255, 195, 113, 0.10)',
                        'border': '1.4px solid rgba(255, 195, 113, 0.5)',
                        'text-shadow': '0 0 5px rgba(255, 195, 113, 0.4)',
                        'box-shadow': '0 0 8px rgba(255, 195, 113, 0.2)'
                    },
                    '.torrent-item__bitrate span.medium-bitrate': {
                        'color': '#77cdb2',
                        'background': 'rgba(119, 205, 178, 0.10)',
                        'border': '1.4px solid rgba(119, 205, 178, 0.5)',
                        'text-shadow': '0 0 5px rgba(119, 205, 178, 0.4)',
                        'box-shadow': '0 0 8px rgba(119, 205, 178, 0.2)'
                    },
                    '.torrent-item__bitrate span.high-bitrate': {
                        'color': '#ff5f6d',
                        'background': 'rgba(255, 95, 109, 0.10)',
                        'border': '1.4px solid rgba(255, 95, 109, 0.5)',
                        'text-shadow': '0 0 5px rgba(255, 95, 109, 0.4)',
                        'box-shadow': '0 0 8px rgba(255, 95, 109, 0.2)'
                    },
                    '.torrent-item__grabs span.grabs': {
                        'color': '#4db6ff',
                        'background': 'rgba(77, 182, 255, 0.12)',
                        'border': '1.4px solid rgba(77, 182, 255, 0.5)',
                        'text-shadow': '0 0 5px rgba(77, 182, 255, 0.35)',
                        'box-shadow': '0 0 8px rgba(77, 182, 255, 0.18)'
                    },
                    '.torrent-item__grabs span.high-grabs': {
                        'color': '#4db6ff',
                        'background': 'rgba(77, 182, 255, 0.16)',
                        'border': '1.4px solid rgba(77, 182, 255, 0.7)',
                        'text-shadow': '0 0 5px rgba(77, 182, 255, 0.4)',
                        'box-shadow': '0 0 8px rgba(77, 182, 255, 0.22)'
                    },
                    '.torrent-item.low-seeds': {
                        'border': '2px solid rgba(255, 95, 109, 0.45)',
                        'border-radius': '6px',
                        'box-sizing': 'border-box'
                    },
                    '.torrent-item.medium-seeds': {
                        'border': '2px solid rgba(255, 195, 113, 0.45)',
                        'border-radius': '6px',
                        'box-sizing': 'border-box'
                    },
                    '.torrent-item.high-seeds': {
                        'border': '2px solid rgba(119, 205, 178, 0.45)',
                        'border-radius': '6px',
                        'box-sizing': 'border-box'
                    },
                    '.torrent-item__tracker.utopia': { 'color': '#9b59b6', 'font-weight': 'bold' },
                    '.torrent-item__tracker.toloka': { 'color': '#3498db', 'font-weight': 'bold' },
                    '.torrent-item__tracker.mazepa': { 'color': '#C9A0DC', 'font-weight': 'bold' }
                };
                let style = document.createElement('style');
                style.innerHTML = FLAG_STYLES + '\n' + Object.entries(STYLES).map(([selector, props]) => {
                    return `${selector} { ${Object.entries(props).map(([prop, val]) => `${prop}: ${val} !important`).join('; ')} }`;
                }).join('\n');
                document.head.appendChild(style);
                const UKRAINIAN_STUDIOS = [
                    'DniproFilm', 'Дніпрофільм', 'Цікава Ідея', 'Колодій Трейлерів',
                    'UaFlix', 'BaibaKo', 'В одне рило', 'Так Треба Продакшн',
                    'TreleMore', 'Гуртом', 'Exit Studio', 'FilmUA', 'Novator Film',
                    'LeDoyen', 'Postmodern', 'Pryanik', 'CinemaVoice', 'UkrainianVoice'
                ];
                /* Заміна лише у видимому тексті: теги, їхні атрибути й уже вставлені прапорці не чіпаємо.
                 * Інакше «UA» знаходилося в класі ua-flag-svg польського прапорця, і код вилазив на екран. */
                function replaceInText(html, pattern, replacement) {
                    return html.split(/(<svg[\s\S]*?<\/svg>|<[^>]+>)/i).map((part, i) => i % 2 ? part : part.replace(pattern, replacement)).join('');
                }
                function processVoiceFilters() {
                    const voiceFilterSelectors = [
                        '[data-type="voice"]', '[data-type="audio"]',
                        '.voice-options', '.audio-options',
                        '.voice-list', '.audio-list',
                        '.studio-list', '.translation-filter', '.dubbing-filter'
                    ];
                    voiceFilterSelectors.forEach(selector => {
                        try {
                            const filters = document.querySelectorAll(selector);
                            filters.forEach(filter => {
                                if (filter.classList.contains('ua-voice-processed')) return;
                                let html = filter.innerHTML;
                                let changed = false;
                                UKRAINIAN_STUDIOS.forEach(studio => {
                                    if (html.includes(studio) && !html.includes(UKRAINE_FLAG_SVG)) {
                                        html = replaceInText(html, new RegExp(studio, 'g'), UKRAINE_FLAG_SVG + ' ' + studio);
                                        changed = true;
                                    }
                                });
                                if (html.includes('Українська') && !html.includes(UKRAINE_FLAG_SVG)) {
                                    html = replaceInText(html, /Українська/g, UKRAINE_FLAG_SVG + ' Українська');
                                    changed = true;
                                }
                                if (html.includes('Украинская') && !html.includes(UKRAINE_FLAG_SVG)) {
                                    html = replaceInText(html, /Украинская/g, UKRAINE_FLAG_SVG + ' Українська');
                                    changed = true;
                                }
                                if (html.includes('Ukr') && !html.includes(UKRAINE_FLAG_SVG)) {
                                    html = replaceInText(html, /Ukr/gi, UKRAINE_FLAG_SVG + ' Українською');
                                    changed = true;
                                }
                                if (changed) {
                                    filter.innerHTML = html;
                                    filter.classList.add('ua-voice-processed');
                                    filter.querySelectorAll('svg.ua-flag-svg').forEach(svg => {
                                        //filter.querySelectorAll('svg').forEach(svg => {
                                        if (!svg.closest('.flag-container')) {
                                            svg.classList.add('flag-svg');
                                            const wrapper = document.createElement('span');
                                            wrapper.className = 'flag-container';
                                            svg.parentNode.insertBefore(wrapper, svg);
                                            wrapper.appendChild(svg);
                                        }
                                    });
                                }
                            });
                        } catch (error) {
                            console.warn('Помилка обробки фільтрів озвучення:', error);
                        }
                    });
                }
                function replaceTexts() {
                    const safeContainers = [
                        '.online-prestige-watched__body',
                        '.online-prestige--full .online-prestige__title',
                        '.online-prestige--full .online-prestige__info',
                        '.online-prestige__description',
                        '.video-description',
                        '.content__description',
                        '.movie-info',
                        '.series-info'
                    ];
                    const processSafeElements = () => {
                        const selectors = safeContainers.map(s => s + ':not(.ua-flag-processed)').join(', ');
                        try {
                            const elements = document.querySelectorAll(selectors);
                            elements.forEach(element => {
                                if (element.closest('.hidden, [style*="display: none"]')) return;
                                let html = element.innerHTML;
                                let changed = false;
                                REPLACEMENTS.forEach(item => {
                                    const replacement = Array.isArray(item) ? item[1] : item.replacement;
                                    const pattern = Array.isArray(item) ? new RegExp(item[0], 'g') : item.pattern;
                                    if (item.condition && !item.condition(html)) return;
                                    if (html.includes(replacement.indexOf('#DC143C') >= 0 ? POLAND_FLAG_SVG : UKRAINE_FLAG_SVG)) return;
                                    const next = replaceInText(html, pattern, replacement);
                                    if (next !== html) {
                                        html = next;
                                        changed = true;
                                    }
                                });
                                if (changed) {
                                    element.innerHTML = html;
                                    element.classList.add('ua-flag-processed');
                                    element.querySelectorAll('svg.ua-flag-svg').forEach(svg => {
                                        //element.querySelectorAll('svg').forEach(svg => {
                                        if (!svg.closest('.flag-container')) {
                                            svg.classList.add('flag-svg');
                                            const wrapper = document.createElement('span');
                                            wrapper.className = 'flag-container';
                                            svg.parentNode.insertBefore(wrapper, svg);
                                            wrapper.appendChild(svg);
                                            if (svg.nextSibling && svg.nextSibling.nodeType === 3) {
                                                wrapper.appendChild(svg.nextSibling);
                                            }
                                        }
                                    });
                                }
                            });
                        } catch (error) {
                            console.warn('Помилка обробки селекторів:', error);
                        }
                    };
                    const startTime = Date.now();
                    const TIME_LIMIT = 50;
                    processSafeElements();
                    if (Date.now() - startTime < TIME_LIMIT) {
                        processVoiceFilters();
                    }
                }
                function updateTorrentStyles() {
                    const visibleElements = {
                        seeds: document.querySelectorAll('.torrent-item__seeds span:not([style*="display: none"])'),
                        bitrate: document.querySelectorAll('.torrent-item__bitrate span:not([style*="display: none"])'),
                        grabs: document.querySelectorAll('.torrent-item__grabs span:not([style*="display: none"])'),
                        tracker: document.querySelectorAll('.torrent-item__tracker:not([style*="display: none"])')
                    };
                    if (visibleElements.seeds.length > 0) {
                        visibleElements.seeds.forEach(span => {
                            const seeds = parseInt(span.textContent) || 0;
                            const torrentItem = span.closest('.torrent-item');
                            span.classList.remove('low-seeds', 'medium-seeds', 'high-seeds');
                            if (torrentItem) {
                                torrentItem.classList.remove('low-seeds', 'medium-seeds', 'high-seeds');
                            }
                            if (seeds <= 5) {
                                span.classList.add('low-seeds');
                                if (torrentItem) torrentItem.classList.add('low-seeds');
                            } else if (seeds <= 19) {
                                span.classList.add('medium-seeds');
                                if (torrentItem) torrentItem.classList.add('medium-seeds');
                            } else {
                                span.classList.add('high-seeds');
                                if (torrentItem) torrentItem.classList.add('high-seeds');
                            }
                        });
                    }
                    if (visibleElements.bitrate.length > 0) {
                        visibleElements.bitrate.forEach(span => {
                            const bitrate = parseFloat(span.textContent) || 0;
                            span.classList.remove('low-bitrate', 'medium-bitrate', 'high-bitrate');
                            if (bitrate <= 10) {
                                span.classList.add('low-bitrate');
                            } else if (bitrate <= 60) {
                                span.classList.add('medium-bitrate');
                            } else {
                                span.classList.add('high-bitrate');
                            }
                        });
                    }
                    if (visibleElements.grabs.length > 0) {
                        visibleElements.grabs.forEach(span => {
                            const grabs = parseInt(span.textContent) || 0;
                            span.classList.add('grabs');
                            span.classList.remove('high-grabs');
                            if (grabs > 10) span.classList.add('high-grabs');
                        });
                    }
                    if (visibleElements.tracker.length > 0) {
                        visibleElements.tracker.forEach(tracker => {
                            const text = tracker.textContent.trim().toLowerCase();
                            tracker.classList.remove('utopia', 'toloka', 'mazepa');
                            if (text.includes('utopia')) tracker.classList.add('utopia');
                            else if (text.includes('toloka')) tracker.classList.add('toloka');
                            else if (text.includes('mazepa')) tracker.classList.add('mazepa');
                        });
                    }
                }
                function updateAll() {
                    try {
                        replaceTexts();
                        updateTorrentStyles();
                    } catch (error) {
                        console.warn('Помилка оновлення:', error);
                    }
                }
                let updateTimeout = null;
                const observer = new MutationObserver(mutations => {
                    const hasImportantChanges = mutations.some(mutation => {
                        return mutation.addedNodes.length > 0 &&
                            !mutation.target.closest('.hidden, [style*="display: none"]');
                    });
                    if (hasImportantChanges) {
                        clearTimeout(updateTimeout);
                        updateTimeout = setTimeout(updateAll, 250);
                    }
                });
                observer.observe(document.body, {
                    childList: true,
                    subtree: true,
                    attributes: false,
                    characterData: false
                });
                setTimeout(updateAll, 1000);
            })();
        } catch (e) {
            try {
                console.error('torrents+mod error', e);
            } catch (_e) { }
        }
    })();
    (function () {
        function getBool(key, def) {
            var v = Lampa.Storage.get(key);
            if (v === true || v === false) return v;
            if (v === 'true') return true;
            if (v === 'false') return false;
            if (v == null) return def;
            return !!v;
        }
        function apply() {
            var s = document.getElementById('torr_mod_overrides');
            if (!s) {
                s = document.createElement('style');
                s.id = 'torr_mod_overrides';
                document.head.appendChild(s);
            }
            var ef = getBool('interface_mod_new_tor_frame', true),
                eb = getBool('interface_mod_new_tor_bitrate', true),
                es = getBool('interface_mod_new_tor_seeds', true);
            var css = '';
            if (!eb) {
                css += '.torrent-item__bitrate span.low-bitrate, .torrent-item__bitrate span.medium-bitrate, .torrent-item__bitrate span.high-bitrate { color: inherit !important; background: none !important; border: none !important; font-weight: inherit !important; }\n';
            }
            if (!es) {
                css += '.torrent-item__seeds span.low-seeds, .torrent-item__seeds span.medium-seeds, .torrent-item__seeds span.high-seeds { color: inherit !important; background: none !important; border: none !important; font-weight: inherit !important; }\n';
            }
            if (!ef) {
                css += '.torrent-item.low-seeds, .torrent-item.medium-seeds, .torrent-item.high-seeds { border: none !important; box-shadow: none !important; }\n';
            }
            s.textContent = css;
        }
        window.runTorrentStyleRefresh = apply;
        setTimeout(apply, 0);
    })();

    (function () {
        Lampa.Lang.add({
            ifx_year_on_cards: { uk: 'Показувати рік на картці', en: 'Show year on card' },
            ifx_year_on_cards_desc: { uk: 'Увімкнути/Вимкнути відображення року на постері', en: 'Year displayed on the poster only' },
            ifx_hide_year_title: { uk: 'Приховати рік з назви', en: 'Hide year from title' },
            ifx_hide_year_title_desc: { uk: 'Вирізає рік з кінця назв фільмів/серіалів', en: 'Strips the year from the end of titles in lists' },
            ifx_show_rating_on_cards: { uk: 'Показувати рейтинг на картці', en: 'Show rating on card' },
            ifx_show_rating_on_cards_desc: {
                uk: 'Увімкнути/Вимкнути стандартний рейтинг на постері',
                en: 'Toggle the built-in rating badge on list posters'
            },
            ifx_alt_badges: { uk: 'Альтернативні мітки', en: 'Alternative badges' },
            ifx_alt_badges_desc: { uk: 'Мітки "рік" і "рейтинг" у іншому стилі', en: 'Year & Rating  alternative style' },
            ifx_type_badges: { uk: 'Показувати мітки "Фільм / Серіал" знизу', en: '"Show Movie / Series" badges (bottom)' },
            ifx_type_badges_desc: { uk: 'Замінює стандартну мітку TV на нові кольорові мітки внизу постера.', en: 'Replaces the default TV badge with new colored badges at the bottom.' },
            ifx_alt_type_badges: { uk: 'Додати додаткову мітку "Фільм" зверху', en: 'Add "Movie" badge (top)' },
            ifx_alt_type_badges_desc: { uk: 'Додає синю мітку "Movie" на постер, яка доповнює стандартну червону мітку "TV".', en: 'Adds a blue "Movie" badge matching the default red "TV" badge.' },
            ifx_episode_alt_cards: { uk: 'Альтернативні "Найближчі епізоди"', en: 'Alternative "Upcoming Episodes"' },
            ifx_episode_alt_cards_desc: { uk: 'Компактний вигляд блоку "Найближчі епізоди"', en: 'Compact view for the "Upcoming Episodes" block' },
            ifx_episode_num_only: { uk: 'Показувати лише номер серії', en: 'Show episode number only' },
            ifx_episode_num_only_desc: { uk: 'Завжди показувати номер серії у вигляді "Серія N" замість назви', en: 'Always show "Episode N" instead of the title' }
        });
        var KEY_YEAR = 'interface_mod_new_year_on_cards';
        var KEY_ALT = 'interface_mod_new_episode_alt_cards';
        var KEY_HIDE_YEAR_TITLE = 'interface_mod_new_hide_year_title';
        var KEY_NUM = 'interface_mod_new_episode_numbers_only';
        var KEY_RATING = 'interface_mod_new_rating_on_cards';
        var KEY_TYPE_BADGES = 'interface_mod_new_type_badges';
        var KEY_ALT_TYPE_BADGES = 'interface_mod_new_alt_type_badges';
        var S = {
            year_on: (Lampa.Storage.get(KEY_YEAR, false) === true || Lampa.Storage.get(KEY_YEAR, 'false') === 'true'),
            hide_year_title: (Lampa.Storage.get(KEY_HIDE_YEAR_TITLE, false) === true || Lampa.Storage.get(KEY_HIDE_YEAR_TITLE, 'false') === 'true'),
            alt_ep: (Lampa.Storage.get(KEY_ALT, false) === true || Lampa.Storage.get(KEY_ALT, 'false') === 'true'),
            num_only: (Lampa.Storage.get(KEY_NUM, false) === true || Lampa.Storage.get(KEY_NUM, 'false') === 'true'),
            show_rate: (Lampa.Storage.get(KEY_RATING, true) === true || Lampa.Storage.get(KEY_RATING, 'true') === 'true'),
            type_badges: (Lampa.Storage.get(KEY_TYPE_BADGES, false) === true || Lampa.Storage.get(KEY_TYPE_BADGES, 'false') === 'true'),
            alt_type_badges: (Lampa.Storage.get(KEY_ALT_TYPE_BADGES, false) === true || Lampa.Storage.get(KEY_ALT_TYPE_BADGES, 'false') === 'true')
        };
        function ensureCss() {
            var id = 'ifx_css_stable_final_v2';
            if (document.getElementById(id)) return;
            var st = document.createElement('style');
            st.id = id;
            st.textContent = `
      .ifx-pill{
        background: rgba(0,0,0,.5);
        color:#fff; font-size:1.3em; font-weight:700;
        padding:.2em .5em; border-radius:1em; line-height:1;
        white-space:nowrap;
      }
      .ifx-corner-stack{
        position:absolute; right:.3em; bottom:.3em;
        display:flex; flex-direction:column; align-items:flex-end;
        gap:2px; z-index:10; pointer-events:none;
      }
      .ifx-corner-stack > *{ pointer-events:auto; }
      .ifx-corner-stack .card__vote, .ifx-corner-stack .card_vote{
        position:static !important; right:auto !important; bottom:auto !important; top:auto !important; left:auto !important;
        background: rgba(0,0,0,.5); color:#fff; font-size:1.3em; font-weight:700;
        padding:.2em .5em; border-radius:1em; line-height:1;
      }
      .card .card__view{ position:relative; }
      .card-episode .full-episode{ position:relative; }
      body.ifx-ep-alt .card-episode .full-episode .card__title{
        position:absolute; left:.7em; top:.7em; right:.7em; margin:0;
        z-index:2; text-shadow:0 1px 2px rgba(0,0,0,.35);
      }
      body.ifx-ep-alt .card-episode .full-episode__num{ display:none !important; }
      body.ifx-ep-alt .card-episode .full-episode__body > .card__age{ display:none !important; }
      body.ifx-num-only .card-episode .full-episode__num{ display:none !important; }
      .ifx-hide-age .card__age{ display:none !important; }
      body.ifx-no-rate .card__view > .card__vote,
      body.ifx-no-rate .card__view > .card_vote,
      body.ifx-no-rate .ifx-corner-stack > .card__vote,
      body.ifx-no-rate .ifx-corner-stack > .card_vote {
        display: none !important;
      }
      .torrent-item__bitrate span,
      .torrent-item__seeds span,
      .torrent-item__grabs span {
        border-radius: 0.3em !important;
        padding: 0.3em 0.5em !important;
        font-weight: bold !important;
        display: inline-block !important;
        line-height: 1.2 !important;
        transition: all 0.2s ease !important;
      }
      .torrent-item.focus {
        outline: none !important;
        border: 3px solid #ffffff !important;
        box-shadow: 0 0 15px rgba(255, 255, 255, 0.4) !important;
        transform: scale(1.01) !important;
        z-index: 10 !important;
        background: rgba(255, 255, 255, 0.1) !important;
      }
    `;
            document.head.appendChild(st);
        }
        function ensureTypeBadgesCss() {
            var el = document.getElementById('ifx_type_badges_css');
            if (el) el.remove();
            var st = document.createElement('style');
            st.id = 'ifx_type_badges_css';
            st.textContent = `
    body.ifx-type-badges .card__type { display: none !important; }
    .ifx-bottom-left-stack {
      position: absolute; left: .3em; bottom: .3em;
      display: flex; flex-direction: column; align-items: flex-start;
      gap: 2px; z-index: 10; pointer-events: none;
    }
    .ifx-bottom-left-stack > * { pointer-events: auto; }
    .ifx-pill-movie { color: #81c784 !important; } 
    .ifx-pill-series { color: #64b5f6 !important; } 
    body.ifx-alt-type-badges .card__type.ifx-movie-type {
        background: #4285F4 !important; 
        color: #fff !important;
    }
    body:not(.ifx-alt-type-badges) .card__type.ifx-movie-type { display: none !important; }
  `;
            document.head.appendChild(st);
        }
        function ifxSyncAltBadgeThemeFromQuality() {
            try {
                var q = document.querySelector('.card--season-complete, .card--season-progress')
                    || document.querySelector('.card__quality');
                var inner = q ? (q.querySelector('div') || q) : null;
                var bg = 'rgba(61,161,141,0.9)';
                var fg = '#FFFFFF';
                if (q) {
                    var csQ = getComputedStyle(q);
                    if (csQ.backgroundColor) bg = csQ.backgroundColor;
                }
                if (inner) {
                    var csI = getComputedStyle(inner);
                    if (csI.color) fg = csI.color;
                }
                var root = document.documentElement;
                root.style.setProperty('--ifx-badge-bg', bg);
                root.style.setProperty('--ifx-badge-color', fg);
            } catch (e) { }
        }
        function ensureAltBadgesCss() {
            var st = document.getElementById('ifx_alt_badges_css');
            var RIGHT_OFFSET = '.3em';
            var BOTTOM_OFFSET = '.50em';
            var RADIUS = '0.3em';
            var FONT_FAMILY = "'Roboto Condensed','Arial Narrow',Arial,sans-serif";
            var FONT_WEIGHT = '600';
            var FONT_SIZE = '0.9em';
            var PAD_Y = '.39em';
            var PAD_X = '.39em';
            var UPPERCASE = true;
            var css = `
    body.ifx-alt-badges .card .card__view{ position:relative; }
    body.ifx-alt-badges .ifx-corner-stack{
      position:absolute; right:${RIGHT_OFFSET}; bottom:${BOTTOM_OFFSET};
      margin-right:0;
      display:flex; flex-direction:column; align-items:flex-end;
      gap:0.04em; z-index:10; pointer-events:none;
    }
    body.ifx-alt-badges .ifx-corner-stack > *{ pointer-events:auto; }
    body.ifx-alt-badges .ifx-corner-stack .card__vote,
    body.ifx-alt-badges .ifx-corner-stack .card_vote,
    body.ifx-alt-badges .ifx-corner-stack .ifx-year-pill{
      position:static !important;
      background: var(--ifx-badge-bg, rgba(61,161,141,0.9)) !important;
      color: var(--ifx-badge-color, #FFFFFF) !important;
      border-radius: ${RADIUS};
      padding: ${PAD_Y} ${PAD_X} !important;         
      font-family: ${FONT_FAMILY};
      font-weight: ${FONT_WEIGHT};
      font-size: ${FONT_SIZE} !important;            
      line-height: 1.2;
      ${UPPERCASE ? 'text-transform: uppercase;' : ''}
      text-shadow: 0.5px 0.5px 1px rgba(0,0,0,0.3);
      box-sizing: border-box;
      display: inline-flex; align-items: center;
      white-space: nowrap;
    }
    body.ifx-alt-badges .card__view > .card__vote,
    body.ifx-alt-badges .card__view > .card_vote{
      position:absolute !important;
      right:${RIGHT_OFFSET} !important;
      bottom:${BOTTOM_OFFSET} !important;
      margin-right:0 !important;
      background: var(--ifx-badge-bg, rgba(61,161,141,0.9)) !important;
      color: var(--ifx-badge-color, #FFFFFF) !important;
      border-radius: ${RADIUS};
      padding: ${PAD_Y} ${PAD_X} !important;         
      font-family: ${FONT_FAMILY} !important;
      font-weight: ${FONT_WEIGHT} !important;
      font-size: ${FONT_SIZE} !important;            
      line-height: 1.2;
      ${UPPERCASE ? 'text-transform: uppercase;' : ''}
      text-shadow: 0.5px 0.5px 1px rgba(0,0,0,0.3);
      z-index: 11;
      box-sizing: border-box;
      display: inline-flex; align-items: center;
      white-space: nowrap;
    }
  `;
            if (st) { st.textContent = css; }
            else { st = document.createElement('style'); st.id = 'ifx_alt_badges_css'; st.textContent = css; document.head.appendChild(st); }
        }
        var tplEpisodeOriginal = null;
        var tplEpisodeAlt =
            '<div class="card-episode selector layer--visible layer--render">\
      <div class="card-episode__body">\
        <div class="full-episode">\
          <div class="full-episode__img"><img/></div>\
          <div class="full-episode__body">\
            <div class="card__title">{title}</div>\
            <div class="card__age">{release_year}</div>\
            <div class="full-episode__num">{num}</div>\
            <div class="full-episode__name">{name}</div>\
            <div class="full-episode__date">{date}</div>\
          </div>\
        </div>\
      </div>\
      <div class="card-episode__footer hide">\
        <div class="card__imgbox">\
          <div class="card__view"><img class="card__img"/></div>\
        </div>\
        <div class="card__left">\
          <div class="card__title">{title}</div>\
          <div class="card__age">{release_year}</div>\
        </div>\
      </div>\
    </div>';
        function setEpisodeAlt(on) {
            if (tplEpisodeOriginal === null) {
                try { tplEpisodeOriginal = Lampa.Template.get('card_episode', {}, true); } catch (e) { tplEpisodeOriginal = null; }
            }
            Lampa.Template.add('card_episode', on ? tplEpisodeAlt : (tplEpisodeOriginal || tplEpisodeAlt));
            document.body.classList.toggle('ifx-ep-alt', !!on);
            document.body.classList.toggle('ifx-num-only', S.num_only);
            try { Lampa.Settings.update(); } catch (e) { }
        }
        function episodeWord() {
            var code = (Lampa.Lang && Lampa.Lang.code) || 'uk';
            return code.indexOf('en') === 0 ? 'Episode' : 'Серія';
        }
        var __ifx_yearCache = window.__ifx_yearCache || new WeakMap();
        window.__ifx_yearCache = __ifx_yearCache;
        function __ifx_getYear_orig($root) {
            var d = $root.data() || {};
            var y = (d.first_air_date || '').slice(0, 4)
                || (d.release_date || '').slice(0, 4)
                || d.release_year
                || d.year;
            if (/^(19|20)\d{2}$/.test(String(y))) return String(y);
            var ageTxt = ($root.find('.card__age').first().text() || '').trim();
            var mAge = ageTxt.match(/(19|20)\d{2}/);
            if (mAge) return mAge[0];
            var title = ($root.find('.card__title').first().text() || '').trim();
            var mTitle =
                title.match(/[\[\(]\s*((?:19|20)\d{2})\s*[\]\)]\s*$/) ||
                title.match(/(?:[–—·\/-]\s*)((?:19|20)\d{2})\s*$/);
            if (mTitle) return mTitle[1];
            return '';
        }
        function getYear($root) {
            try {
                var el = $root && $root[0];
                if (el && __ifx_yearCache.has(el)) return __ifx_yearCache.get(el);
                var y = __ifx_getYear_orig($root) || '';
                if (el) __ifx_yearCache.set(el, y);
                return y;
            } catch (e) {
                return __ifx_getYear_orig($root);
            }
        }
        function ensureStack($anchor) {
            var $stack = $anchor.children('.ifx-corner-stack');
            if (!$stack.length) $stack = $('<div class="ifx-corner-stack"></div>').appendTo($anchor);
            return $stack;
        }
        function stripYear(txt) {
            var s = String(txt || '');
            s = s.replace(/\s*\((19|20)\d{2}\)\s*$/, '');
            s = s.replace(/\s*\[(19|20)\d{2}\]\s*$/, '');
            s = s.replace(/\s*[–—\-·]\s*(19|20)\d{2}\s*$/, '');
            s = s.replace(/\s*\/\s*(19|20)\d{2}\s*$/, '');
            return s;
        }
        function applyTitleYearHide($scope) {
            $scope = $scope || $(document.body);
            var hideOnly = getBool('interface_mod_new_hide_year_title', false);
            var doHide = S.year_on || hideOnly;
            $scope.find('.ifx-hide-age .card__title').each(function () {
                var $t = $(this);
                if ($t.find('.card__age').length) {
                    var saved = $t.data('ifx-title-orig');
                    if (typeof saved === 'string') { $t.text(saved); $t.removeData('ifx-title-orig'); }
                    return;
                }
                if (doHide) {
                    var orig = $t.data('ifx-title-orig');
                    if (!orig) $t.data('ifx-title-orig', $t.text());
                    var base = orig || $t.text();
                    var stripped = stripYear(base);
                    if (stripped !== $t.text()) $t.text(stripped.trim());
                } else {
                    var sv = $t.data('ifx-title-orig');
                    if (typeof sv === 'string') { $t.text(sv); $t.removeData('ifx-title-orig'); }
                }
            });
        }
        function applyListCard($card) {
            var $view = $card.find('.card__view').first();
            if (!$view.length) return;
            var $vote = $view.find('.card__vote, .card_vote').first();
            var $stack = ensureStack($view);
            var hardHide = !S.show_rate || document.body.classList.contains('ifx-no-rate');
            if ($vote.length) {
                if (hardHide) {
                    $vote.addClass('ifx-vote-hidden').hide();
                } else {
                    $vote.removeClass('ifx-vote-hidden').show();
                    var useStack = S.year_on || document.body.classList.contains('ifx-alt-badges');
                    if (useStack && !$vote.parent().is($stack)) $stack.prepend($vote);
                }
            }
            if (S.year_on || S.hide_year_title) {
                $card.addClass('ifx-hide-age');
            } else {
                $card.removeClass('ifx-hide-age');
            }
            if (S.year_on) {
                if (!$stack.children('.ifx-year-pill').length) {
                    var y = getYear($card);
                    if (y) $('<div class="ifx-pill ifx-year-pill"></div>').text(y).appendTo($stack);
                }
            } else {
                $stack.children('.ifx-year-pill').remove();
            }
            var isPerson = $card.hasClass('card--person') || $card.closest('.scroll--persons, .items--persons, .crew').length > 0;
            var isMusic = $card.hasClass('card--vinyl') || $card.closest('.vinyl-line, .vinyl-all-grid, .vinyl-main').length > 0;
            if (!isPerson && !isMusic) {
                var isTv = $card.hasClass('card--tv') || $card.find('.card__type').text().trim() === 'TV';
                var cardText = $card.text().toLowerCase();
                var hasMovieTraits = $card.find('.card__age').length > 0 ||
                    $card.find('.card__vote').length > 0 ||
                    /\b(19|20)\d{2}\b/.test(cardText);
                if (isTv || hasMovieTraits) {
                    var typeText = isTv ? 'Серіал' : 'Фільм';
                    if (S.type_badges) {
                        var $leftStack = $view.children('.ifx-bottom-left-stack');
                        if (!$leftStack.length) {
                            $leftStack = $('<div class="ifx-bottom-left-stack"></div>').appendTo($view);
                        }
                        var $typePill = $leftStack.children('.ifx-type-pill');
                        if (!$typePill.length) {
                            $typePill = $('<div class="ifx-pill ifx-type-pill"></div>').appendTo($leftStack);
                        }
                        $typePill.text(typeText);
                        $typePill.removeClass('ifx-pill-movie ifx-pill-series');
                        $typePill.addClass(isTv ? 'ifx-pill-series' : 'ifx-pill-movie');
                    } else {
                        $view.children('.ifx-bottom-left-stack').remove();
                    }
                    if (S.alt_type_badges) {
                        if (!isTv) {
                            var $movieType = $view.children('.ifx-movie-type');
                            if (!$movieType.length) {
                                $('<div class="card__type ifx-movie-type">Movie</div>').appendTo($view);
                            }
                        } else {
                            $view.children('.ifx-movie-type').remove();
                        }
                    } else {
                        $view.children('.ifx-movie-type').remove();
                    }
                } else {
                    $view.children('.ifx-bottom-left-stack').remove();
                    $view.children('.ifx-movie-type').remove();
                }
            } else {
                $view.children('.ifx-bottom-left-stack').remove();
                $view.children('.ifx-movie-type').remove();
            }
        }
        function applyEpisodeCard($ep) {
            var $full = $ep.find('.full-episode').first();
            if (!$full.length) return;
            var $stack = ensureStack($full);
            if (!$stack.children('.ifx-year-pill').length) {
                var y = getYear($ep);
                if (y) $('<div class="ifx-pill ifx-year-pill"></div>').text(y).appendTo($stack);
            }
            if (S.year_on) $full.addClass('ifx-hide-age'); else $full.removeClass('ifx-hide-age');
        }
        function injectAll($scope) {
            $scope = $scope || $(document.body);
            $scope.find('.card').each(function () {
                var $c = $(this);
                if ($c.closest('.full-start, .full-start-new, .full, .details').length) return;
                applyListCard($c);
            });
            $scope.find('.card-episode').each(function () {
                var $ep = $(this);
                var $full = $ep.find('.full-episode').first();
                if (S.year_on) {
                    applyEpisodeCard($ep);
                } else {
                    $full.removeClass('ifx-hide-age');
                    $full.find('.ifx-year-pill').remove();
                }
            });
            applyNumberOnly($scope);
            applyTitleYearHide($scope);
        }
        function applyNumberOnly($scope) {
            $scope = $scope || $(document.body);
            var force = S.num_only;
            $scope.find('.card-episode .full-episode').each(function () {
                var $root = $(this);
                var $name = $root.find('.full-episode__name').first();
                if (!$name.length) return;
                if (!force) {
                    var orig = $name.data('ifx-orig');
                    if (typeof orig === 'string') { $name.text(orig); $name.removeData('ifx-orig'); }
                    return;
                }
                var $num = $root.find('.full-episode__num').first();
                var n = ($num.text() || '').trim();
                if (!n) {
                    var m = ($name.text() || '').match(/\d+/);
                    if (m) n = m[0];
                }
                if (!n) return;
                if (!$name.data('ifx-orig')) $name.data('ifx-orig', $name.text());
                $name.text(episodeWord() + ' ' + String(parseInt(n, 10)));
            });
        }
        var mo = null;
        var moDebounce = null;
        function enableObserver() {
            if (mo) return;
            mo = new MutationObserver(function (muts) {
                for (var i = 0; i < muts.length; i++) {
                    if (muts[i].addedNodes && muts[i].addedNodes.length) {
                        if (moDebounce) clearTimeout(moDebounce);
                        moDebounce = setTimeout(function () { injectAll($(document.body)); }, 200);
                        break;
                    }
                }
            });
            try { mo.observe(document.body, { subtree: true, childList: true }); } catch (e) { }
        }
        function disableObserver() { if (mo) { try { mo.disconnect(); } catch (e) { } mo = null; } }
        if (!window.__ifx_storage_stable_final_v2) {
            window.__ifx_storage_stable_final_v2 = true;
            var _prev = Lampa.Storage.set;
            Lampa.Storage.set = function (k, v) {
                var r = _prev.apply(this, arguments);
                if (typeof k === 'string' && k.indexOf('interface_mod_new_') === 0) {
                    if (k === KEY_YEAR) {
                        S.year_on = (v === true || v === 'true' || Lampa.Storage.get(KEY_YEAR, 'false') === 'true');
                        ensureCss();
                        injectAll($(document.body));
                    }
                    if (k === KEY_ALT) {
                        S.alt_ep = (v === true || v === 'true' || Lampa.Storage.get(KEY_ALT, 'false') === 'true');
                        setEpisodeAlt(S.alt_ep);
                        setTimeout(function () { injectAll($(document.body)); }, 50);
                    }
                    if (k === KEY_NUM) {
                        S.num_only = (v === true || v === 'true' || Lampa.Storage.get(KEY_NUM, 'false') === 'true');
                        document.body.classList.toggle('ifx-num-only', S.num_only);
                        applyNumberOnly($(document.body));
                    }
                    if (k === KEY_TYPE_BADGES) {
                        S.type_badges = (v === true || v === 'true');
                        if (S.type_badges) {
                            S.alt_type_badges = false;
                            Lampa.Storage.set(KEY_ALT_TYPE_BADGES, false);
                        }
                        document.body.classList.toggle('ifx-type-badges', S.type_badges);
                        document.body.classList.toggle('ifx-alt-type-badges', S.alt_type_badges);
                        ensureTypeBadgesCss();
                        setTimeout(function () { injectAll($(document.body)); }, 50);
                    }
                    if (k === KEY_ALT_TYPE_BADGES) {
                        S.alt_type_badges = (v === true || v === 'true');
                        if (S.alt_type_badges) {
                            S.type_badges = false;
                            Lampa.Storage.set(KEY_TYPE_BADGES, false);
                        }
                        document.body.classList.toggle('ifx-type-badges', S.type_badges);
                        document.body.classList.toggle('ifx-alt-type-badges', S.alt_type_badges);
                        ensureTypeBadgesCss();
                        setTimeout(function () { injectAll($(document.body)); }, 50);
                    }
                    if (k === 'interface_mod_new_alt_badges') {
                        var on = (v === true || v === 'true' || Lampa.Storage.get('interface_mod_new_alt_badges', 'false') === 'true');
                        ensureAltBadgesCss();
                        document.body.classList.toggle('ifx-alt-badges', on);
                        if (on) ifxSyncAltBadgeThemeFromQuality();
                    }
                    if (k === KEY_RATING) {
                        S.show_rate = (v === true || v === 'true' || Lampa.Storage.get(KEY_RATING, 'true') === 'true');
                        document.body.classList.toggle('ifx-no-rate', !S.show_rate);
                        injectAll($(document.body));
                    }
                    if (k === KEY_HIDE_YEAR_TITLE) {
                        S.hide_year_title = (v === true || v === 'true' || Lampa.Storage.get(KEY_HIDE_YEAR_TITLE, 'false') === 'true');
                        injectAll($(document.body));
                    }
                }
                return r;
            };
        }
        function boot() {
            ensureCss();
            setEpisodeAlt(S.alt_ep);
            ensureTypeBadgesCss();
            document.body.classList.toggle('ifx-type-badges', S.type_badges);
            document.body.classList.toggle('ifx-alt-type-badges', S.alt_type_badges);
            enableObserver();
            injectAll($(document.body));
            ensureAltBadgesCss();
            var altOn = (Lampa.Storage.get('interface_mod_new_alt_badges', false) === true
                || Lampa.Storage.get('interface_mod_new_alt_badges', 'false') === 'true');
            document.body.classList.toggle('ifx-alt-badges', altOn);
            if (altOn) ifxSyncAltBadgeThemeFromQuality();
            document.body.classList.toggle('ifx-no-rate', !S.show_rate);
        }
        if (window.appready) boot();
        else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') boot(); });
    })();
})();




















































/* ==========================================================================
 * Стильний інтерфейс 2.0 — розділи «Зовнішній вигляд», «Стилі», «Редактор кнопок».
 * Власний код плагіна (ідеї функцій — Yarik's Mod і LMX Pack, код не запозичено).
 * ========================================================================== */
(function () {
    'use strict';
    if (window.__sui_extra) return;
    window.__sui_extra = true;

    var P = 'sui_';
    var SUI = 'stylish_ui', LOOK = 'stylish_ui_look';

    function S(k, d) {
        var v = Lampa.Storage.get(P + k, d);
        if (v === 'true') return true;
        if (v === 'false') return false;
        return v;
    }
    function setS(k, v) { Lampa.Storage.set(P + k, v); }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function trim(t) { return String(t == null ? '' : t).replace(/^\s+|\s+$/g, ''); }

    function cacheGet(store, key, ttl) {
        try {
            var all = Lampa.Storage.get(store, '{}');
            if (typeof all === 'string') all = JSON.parse(all || '{}');
            var it = all && all[key];
            if (it && Date.now() - it.t < (it.ttl || ttl)) return it.v;
        } catch (e) { }
        return null;
    }
    function cacheSet(store, key, val, ttl) {
        try {
            var all = Lampa.Storage.get(store, '{}');
            if (typeof all === 'string') all = JSON.parse(all || '{}');
            all = all || {};
            all[key] = { t: Date.now(), v: val, ttl: ttl };
            var keys = Object.keys(all), now = Date.now();
            keys.forEach(function (k) { var x = all[k]; if (!x || now - x.t > (x.ttl || ttl)) delete all[k]; });
            keys = Object.keys(all);
            if (keys.length > 250) {
                keys.sort(function (a, b) { return all[a].t - all[b].t; });
                for (var i = 0; i < keys.length - 200; i++) delete all[keys[i]];
            }
            Lampa.Storage.set(store, all);
        } catch (e) { }
    }

    function getJSON(url, ok, fail) {
        var done = false;
        var x = new XMLHttpRequest();
        var tm = setTimeout(function () { if (!done) { done = true; try { x.abort(); } catch (e) { } if (fail) fail('timeout'); } }, 12000);
        try {
            x.open('GET', url, true);
            x.onload = function () {
                if (done) return; done = true; clearTimeout(tm);
                if (x.status < 200 || x.status >= 300) return fail && fail('http ' + x.status);
                var j = null;
                try { j = JSON.parse(x.responseText); } catch (e) { return fail && fail('json'); }
                ok(j);
            };
            x.onerror = function () { if (!done) { done = true; clearTimeout(tm); if (fail) fail('net'); } };
            x.send(null);
        } catch (e) { if (!done) { done = true; clearTimeout(tm); if (fail) fail('err'); } }
    }

    function tmdbUrl(path) {
        var key = '';
        try { key = Lampa.Storage.get('interface_mod_new_tmdb_api_key', '') || (Lampa.TMDB && Lampa.TMDB.key ? Lampa.TMDB.key() : ''); } catch (e) { }
        var u = path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + key;
        try { if (Lampa.TMDB && Lampa.TMDB.api) return Lampa.TMDB.api(u); } catch (e) { }
        return 'https://api.themoviedb.org/3/' + u;
    }
    function tmdbImg(path) {
        var u = 'https://image.tmdb.org/t/p/w500' + path;
        try { if (Lampa.TMDB && Lampa.TMDB.image) return Lampa.TMDB.image('t/p/w500' + path); } catch (e) { }
        return u;
    }
    function isTv(m) { return !!(m && (m.name || m.first_air_date || m.number_of_seasons || /tv/i.test(m.media_type || m.type || ''))); }

    /* ======================================================================
     * 2. ЗОВНІШНІЙ ВИГЛЯД — пункти меню як у Yarik's Mod (код власний)
     * ==================================================================== */
    var RTS = 'stylish_ui_rates', LOGO = 'stylish_ui_logo', XT = 'stylish_ui_xtitle', BTNS = 'stylish_ui_btns', STUD = 'stylish_ui_studios', UAT = 'stylish_ui_uator';
    var PARENT = {};
    PARENT['stylish_ui_styles'] = 'stylish_ui';
    PARENT['stylish_ui_style_urls'] = 'stylish_ui_styles';
    PARENT['stylish_ui_ai'] = 'stylish_ui';
    PARENT['stylish_ui_rates'] = 'stylish_ui_look';
    PARENT[LOGO] = LOOK; PARENT[XT] = LOOK; PARENT[BTNS] = LOOK; PARENT[STUD] = LOOK; PARENT[UAT] = LOOK;
    var MINFO = 'stylish_ui_movieinfo';
    PARENT[MINFO] = LOOK;
    // Інформація про фільм: блоки правої колонки повної картки, їх порядок і показ
    var MI_BLOCKS = [
        { k: 'head', n: 'Рік і країна', sel: '.full-start-new__head' },
        { k: 'title', n: 'Назва / лого', sel: '.full-start-new__title' },
        { k: 'studios', n: 'Лого студій', sel: '.sui-studios' },
        { k: 'tagline', n: 'Слоган', sel: '.full-start-new__tagline' },
        { k: 'rates', n: 'Рейтинги, вік і статус', sel: '.sui-rates,.full-start-new__rate-line' },
        { k: 'uat', n: 'Значки UA (Uator)', sel: '.sui-uat' },
        { k: 'details', n: 'Тривалість і жанри', sel: '.full-start-new__details' },
        { k: 'react', n: 'Реакції', sel: '.full-start-new__reactions' },
        { k: 'descr', n: 'Детально (коли воно в колонці)', sel: '.sui-dt:not(.sui-dt-meta)' },
        { k: 'btns', n: 'Кнопки', sel: '.full-start-new__buttons' }
    ];
    function miCss() {
        if (S('mi_on', false) !== true || styleIs('appletv') || styleIs('cardify')) return '';
        var R = '.full-start-new__right', css = '';
        var al = S('mi_align', 'left'), ai = { left: 'flex-start', center: 'center', right: 'flex-end' }[al] || 'flex-start';
        var gap = S('mi_gap', '0.4em'), w = S('mi_width', 'auto'), pos = S('mi_pos', 'left');
        css += R + '{display:flex!important;flex-direction:column!important;align-items:' + ai + '!important;text-align:' + al + '!important;gap:' + gap + '}';
        css += R + '>*{margin-left:0;margin-right:0}' + R + '>.kg-mx-sys{order:-1}';
        if (w !== 'auto') css += R + '{width:' + w + '!important;max-width:' + w + '!important;flex:0 0 auto!important}';
        css += '.full-start-new__body{justify-content:' + ({ left: 'flex-start', center: 'center', right: 'flex-end' }[pos] || 'flex-start') + '!important}';
        if (al !== 'left') css += R + ' .full-start-new__rate-line,' + R + ' .full-start-new__buttons,' + R + ' .sui-studios,' + R + ' .sui-rates,' + R + ' .full-start-new__reactions,' + R + ' .full-start-new__details>div>div{justify-content:' + ai + '!important}';
        MI_BLOCKS.forEach(function (b, i) {
            var v = String(S('mi_' + b.k, String(i + 1)));
            var sel = b.sel.split(',').map(function (x) { return R + '>' + x; }).join(',');
            css += v === 'hide' ? sel + '{display:none!important}' : sel + '{order:' + (parseInt(v, 10) || i + 1) + '}';
        });
        // дата/країни з «Детально» завжди одразу під кнопками
        var bo = parseInt(S('mi_btns', '10'), 10) || 10;
        css += R + '>.sui-dt-meta{order:' + (S('mi_btns', '10') === 'hide' ? 99 : bo) + '}';
        return css;
    }

    /* ---- Порядок блоків: рядок беруть довгим натисканням і пересувають (пульт, палець або миша) ---- */
    function miHidden(b) { return String(S('mi_' + b.k, '')) === 'hide'; }
    function miOrder() {
        var saved = String(S('mi_order', '') || '').split(',');
        return MI_BLOCKS.map(function (b, i) {
            var n = parseInt(S('mi_' + b.k, String(i + 1)), 10), at = saved.indexOf(b.k);
            return { b: b, n: miHidden(b) ? (at >= 0 ? at + 1 : i + 1) : n || i + 1, i: i };
        }).sort(function (x, y) { return x.n - y.n || x.i - y.i; }).map(function (x) { return x.b; });
    }
    function miRows() { return $('.settings .kg-mi'); }
    function miSave() {
        var keys = [], hid = {};
        miRows().each(function () { keys.push(this.getAttribute('data-mi')); });
        if (keys.length !== MI_BLOCKS.length) return;
        MI_BLOCKS.forEach(function (b) { hid[b.k] = miHidden(b); });
        keys.forEach(function (k, i) { setS('mi_' + k, hid[k] ? 'hide' : String(i + 1)); });
        setS('mi_order', keys.join(','));
        miEnable();
        lookCss();
    }
    // порядок діє лише з увімкненим «Власним розміщенням» — вмикаємо самі
    function miEnable() {
        if (S('mi_on', false) === true) return;
        setS('mi_on', true);
        try { var t = $('.settings [data-name="' + P + 'mi_on"]'); if (t.length) Lampa.Params.update(t, [], t.parent()); } catch (e) { }
    }
    function miLook(item, b) {
        var h = miHidden(b);
        item.toggleClass('kg-mi--off', h).find('.kg-mi__s').text(h ? 'Сховано' : '');
    }
    function miRow(item, b) {
        item.addClass('kg-mi').attr('data-mi', b.k).prepend('<i class="kg-mi__g"><i></i><i></i><i></i></i>').append('<span class="kg-mi__s"></span>');
        miLook(item, b);
        item.on('hover:long', function () { miGrab(item); });
        // курсор (чарівний пульт LG, миша): Lampa довгого натискання курсором не дає — рахуємо самі
        var hold = null, stop = function () { clearTimeout(hold); if (!miDrag) miDown = false; };
        item.on('mousedown', function (e) { if (e.button) return; stop(); miDown = true; hold = setTimeout(function () { miGrab(item); }, 700); });
        item.on('mouseup mouseleave', stop);
        item.on('touchstart', function () { miDown = true; }).on('touchend touchcancel', function () { if (!miDrag) miDown = false; });
    }
    // меню будується один раз при старті — при кожному відкритті ставимо рядки за збереженим порядком
    Lampa.Settings.listener.follow('open', function (e) {
        miDrag = null; miDown = false; clearInterval(miTick);
        if (e.name !== MINFO) return;
        try {
            var rows = $(e.body).find('.kg-mi'), at = rows.first().prev();
            miOrder().forEach(function (b) { var r = rows.filter('[data-mi="' + b.k + '"]'); r.insertAfter(at); at = r; });
        } catch (er) { }
    });
    var miDrag = null, miQuiet = 0, miDown = false, miY = 0, miTick = 0;
    function miTap(b) {
        if (miDrag) { if (Date.now() > miQuiet) miDrop(); return; }
        if (Date.now() < miQuiet) return;                       // відпускання після перетягування — не натискання
        var item = miRows().filter('[data-mi="' + b.k + '"]'), was = miHidden(b);
        setS('mi_' + b.k, was ? '1' : 'hide');
        miSave(); miLook(item, b);
    }
    function miMove(d) {
        if (!miDrag) return;
        var to = d < 0 ? miDrag.prev('.kg-mi') : miDrag.next('.kg-mi');
        if (!to.length) return;
        if (d < 0) miDrag.insertBefore(to); else miDrag.insertAfter(to);
        miDrag.data('moved', true);
        miShow();
    }
    // тримаємо рядок у фокусі й на видноті
    function miShow() {
        if (!miDrag) return;
        miRows().parent().find('.selector.focus').not(miDrag).removeClass('focus');
        miDrag.addClass('focus');
        if (miDown) return;                                     // під пальцем список не прокручуємо — рядок має йти рівно за пальцем
        try { Lampa.Utils.trigger(miDrag[0], 'hover:focus'); } catch (e) { }
    }
    // палець чи курсор біля краю списку — їдемо далі
    function miEdge() {
        if (!miDrag || !miDown || !miDrag.data('moved')) return;
        var box = miDrag.closest('.scroll')[0], h = miDrag[0].offsetHeight;
        if (!box) return;
        var r = box.getBoundingClientRect(), d = miY < r.top + h ? -1 : miY > Math.min(r.bottom, window.innerHeight) - h ? 1 : 0;
        if (!d) return;
        miMove(d);
        try { Lampa.Utils.trigger(miDrag[0], 'hover:focus'); } catch (e) { }
    }
    function miGrab(item) {
        if (miDrag) return;
        clearInterval(miTick); miTick = setInterval(miEdge, 350);
        miDrag = item; miQuiet = Date.now() + 500;
        item.data('moved', false).addClass('kg-mi--drag');
        Lampa.Controller.add('kg_mi_drag', {
            toggle: function () { miShow(); },
            up: function () { miMove(-1); }, down: function () { miMove(1); },
            left: function () { }, right: function () { },
            enter: miDrop, back: miDrop
        });
        Lampa.Controller.toggle('kg_mi_drag');
        document.addEventListener('touchmove', miPoint, { passive: false });
        document.addEventListener('mousemove', miPoint);
        document.addEventListener('touchend', miRelease); document.addEventListener('mouseup', miRelease);
    }
    function miPoint(e) {
        if (!miDrag) return;
        var t = e.touches && e.touches[0];
        if (!t && !e.buttons) return;                           // миша без кнопки — керує пульт
        if (t && e.cancelable) e.preventDefault();
        var y = miY = (t || e).clientY, r = miDrag[0].getBoundingClientRect();
        var pr = miDrag.prev('.kg-mi')[0], nx = miDrag.next('.kg-mi')[0], q;
        if (pr && y < r.top) { q = pr.getBoundingClientRect(); if (y < q.top + q.height * .6) miMove(-1); }
        else if (nx && y > r.bottom) { q = nx.getBoundingClientRect(); if (y > q.top + q.height * .4) miMove(1); }
    }
    function miRelease() {
        miDown = false;
        miQuiet = Date.now() + 500;
        if (miDrag && miDrag.data('moved')) miDrop();           // пересунули пальцем — ставимо; ні — чекаємо ▲ ▼
    }
    function miDrop() {
        var item = miDrag;
        if (!item) return;
        miDrag = null; miDown = false; miQuiet = Date.now() + 400; clearInterval(miTick);
        document.removeEventListener('touchmove', miPoint); document.removeEventListener('mousemove', miPoint);
        document.removeEventListener('touchend', miRelease); document.removeEventListener('mouseup', miRelease);
        item.removeClass('kg-mi--drag');
        var moved = item.data('moved');
        Lampa.Controller.toggle('settings_component');
        if (!document.documentElement.contains(item[0])) return;
        try { Lampa.Controller.collectionFocus(item[0], item.parent()); } catch (e) { }
        if (moved) miSave();
    }

    function on(key) { return S(key, true) !== false; }
    function landscape() { return window.innerWidth >= window.innerHeight; }
    function neg(v) { return String(v).charAt(0) === '-'; }

    // Темне лого на темному фоні: якщо майже всі непрозорі пікселі темні — робимо біле
    function whiten(img) {
        try {
            var w = Math.min(img.naturalWidth || img.width, 200), h = Math.round((img.naturalHeight || img.height) * w / (img.naturalWidth || img.width || 1));
            if (!w || !h) return;
            var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
            var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, w, h);
            var px = cx.getImageData(0, 0, w, h).data, all = 0, dark = 0;
            for (var i = 0; i < px.length; i += 16) {
                if (px[i + 3] < 16) continue;
                all++;
                if (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2] < 110) dark++;
            }
            if (all && dark / all > 0.8) img.style.filter = (img.style.filter || '') + ' brightness(0) invert(1)';
        } catch (e) { }
    }

    function lookCss() {
        var id = 'sui-look-css', el = document.getElementById(id);
        if (!el) { el = document.createElement('style'); el.id = id; document.head.appendChild(el); }
        var css = '.sui-hidden{display:none!important}';
        // скло (Apple) для студій / Uator
        css += '.sui-glass{display:inline-flex;align-items:center;flex-wrap:nowrap;padding:.35em .6em;border-radius:999px;background:rgba(255,255,255,.12);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.18)}' +
            '.sui-glass.is-lite{background:rgba(30,32,40,.7);-webkit-backdrop-filter:none;backdrop-filter:none}' +
            '.sui-neg>*+*{margin-left:var(--sui-neg)}';
        // 1) слоган
        // постер зліва в повній картці
        if (S('full_poster', true) === false && !styleIs('cardify')) css += '.full-start-new__left,.full-start__left,.full-start__poster{display:none!important}.full-start-new__right{padding-left:0!important}';
        if (on('slogan') && !styleIs('cardify')) css += '.full-start-new__tagline,.full-start__tagline,.full-start-new [class*="tagline"],.full-start [class*="tagline"]{display:none!important}';
        // 3) кнопки
        var bst = S('btn_style', 'normal'), bsz = S('btn_size', '1em'), bmt = S('btn_mt', '1em');
        if (bmt !== 'auto' && !styleIs('cardify')) css += '.full-start-new__buttons,.full-start__buttons{margin-top:' + bmt + '!important}';
        if (bst !== 'normal') {
            css += '.full-start-new__buttons,.full-start__buttons{display:flex!important;flex-wrap:wrap;gap:.6em;align-items:center}' +
                '.full-start-new__buttons .full-start__button,.full-start__buttons .full-start__button{font-size:' + bsz + ';margin:0!important;padding:.55em 1.2em!important;border-radius:999px!important;color:#fff;border:1px solid rgba(255,255,255,.18)!important;' +
                (bst === 'apple' ? 'background:rgba(255,255,255,.13)!important;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px)}' : 'background:rgba(40,42,52,.75)!important}') +
                '.full-start-new__buttons .full-start__button.focus,.full-start__buttons .full-start__button.focus,.full-start__button:hover{background:#fff!important;color:#000!important}' +
                '.full-start__button.focus svg,.full-start__button:hover svg{color:#000;fill:currentColor}';
        }
        // 4) студії
        css += '.sui-studios{display:flex;align-items:center;flex-wrap:wrap;margin:.6em 0 .3em}' +
            '.sui-studio{display:inline-flex;align-items:center;height:2.2em;border-radius:.5em;cursor:pointer}' +
            '.sui-studio img{display:block;width:auto;object-fit:contain}' +
            '.sui-studio__t{font-weight:600;white-space:nowrap}' +
            '.sui-studio.focus{outline:2px solid #fff;outline-offset:2px}' +
            '.sui-studio__dot{opacity:.4;font-size:.6em;margin:0 .4em}';
        // 5) Uator
        css += '.sui-uat{display:flex;align-items:center;flex-wrap:wrap}' +
            '.sui-uat--abs{position:absolute;z-index:3;justify-content:flex-end;max-width:45%;background:none!important;border:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding:0!important}' +
            '.sui-uat--br{right:1.5em;bottom:1.4em}.sui-uat--tr{right:1.5em;top:1em}' +
            '.sui-uat--abs .sui-uat__b,.sui-uat--under .sui-uat__b{background:transparent;text-shadow:0 1px 3px rgba(0,0,0,.9);padding:0 .25em}' +
            '.sui-uat--under{margin-top:.8em}' +
            '.sui-uat--inline{display:inline-flex;margin:.2em 0 .2em .6em;vertical-align:middle;background:none!important;border:0!important;padding:0!important}.sui-uat--inline .sui-uat__b{background:transparent;padding:0 .2em;text-shadow:0 1px 3px rgba(0,0,0,.9)}' +
            '.sui-uat__b svg{flex-shrink:0;width:1.1em!important;height:1.1em!important;max-width:none}.sui-uat__b{gap:.3em;white-space:nowrap;flex-shrink:0}.sui-uat .sui-dv svg{width:1.25em!important;height:.85em!important}.sui-uat__b>span{font-size:1em!important;line-height:1.2}' +
            '.sui-uat--cfy{display:flex;flex-wrap:nowrap;margin:0 1.2em 0 0!important;background:none!important;border:0!important;padding:0!important}.cardify__right .full-start-new__rate-line{flex-shrink:0}' +
            '.sui-uy{display:inline-flex;align-items:center;gap:.35em;color:#fff;white-space:nowrap;flex-shrink:0;height:1.1em;text-shadow:0 1px 3px rgba(0,0,0,.8)}' +
            '.sui-uy__t{font-weight:bold;line-height:1.1em;height:1.1em;display:flex;align-items:center}' +
            '.sui-uy__i{height:1.1em!important;width:auto!important;max-width:none;display:block;object-fit:contain;margin:0}' +
            '.sui-uy__ti{height:1.1em;line-height:1.1em;font-size:.85em;font-weight:900;display:inline-flex;align-items:center;background:#fff;color:#000;padding:0 .25em;border-radius:2px}' +
            '.sui-uy--no{opacity:.6}' +
            '.sui-uat-card .sui-uy{background:rgba(0,0,0,.6);padding:2px 4px;border-radius:4px;height:1em}.sui-uat-card .sui-uy__i{height:1em!important}' +
            '.sui-dv{display:inline-flex;align-items:center;gap:.15em}.sui-dv__t{display:inline-flex;flex-direction:column;line-height:.85}' +
            '.sui-dv__t b{font:800 .72em/1 Arial,sans-serif;letter-spacing:-.02em}.sui-dv__t i{font:700 .38em/1 Arial,sans-serif;letter-spacing:.12em;font-style:normal;text-align:center}' +
            '.sui-hdr{display:inline-block;border:.12em solid #fff;border-radius:.2em;padding:.05em .25em;font:800 .72em/1 Arial,sans-serif;color:#fff}' +
            '.sui-uat__dv span{font:italic 800 .75em/1 Arial,sans-serif;letter-spacing:-.02em}' +
            '.sui-uat__hdr span{border:2px solid currentColor;border-radius:.25em;padding:0 .25em;font-size:.8em;opacity:.9}' +
            '.sui-uat__b{display:inline-flex;align-items:center;gap:.3em;padding:.2em .55em;border-radius:.4em;background:rgba(0,0,0,.45);font:700 .9em/1.2 Arial,sans-serif;color:#fff;white-space:nowrap}' +
            '.sui-glass .sui-uat__b{background:transparent;padding:0 .45em}' +
            '.sui-uat__ua{display:inline-block;width:1.3em;height:.9em;border-radius:.15em;background:linear-gradient(#0057b7 50%,#ffd700 50%)}' +
            '.sui-uat__no{opacity:.6}' +
            '.sui-uat-card{position:absolute;left:.4em;top:.4em;z-index:3;display:flex;gap:.25em;pointer-events:none;font-size:.8em}' +
            '.sui-uat-card .sui-uat__b{background:rgba(0,0,0,.65);box-shadow:0 1px 3px rgba(0,0,0,.6)}' +
            '.sui-badges--tr{left:auto;right:.4em}';
        // 6) логотип
        css += '.sui-logo-img{display:inline-block;max-width:100%}' +
            '.sui-logo-moved{position:absolute!important;z-index:5;pointer-events:none;margin:0!important}' +
            '.sui-xtitle{margin:.3em 0 .4em;color:#fff;line-height:1.25}.sui-xtitle__t{opacity:.85}.sui-xtitle__i{opacity:.55;margin-left:.4em}';
        // нижня інформаційна панель на постерах (розділ 1)
        var bs = S('bot_size', '0.8em'), design = S('card_design', 'classic');
        css +=
            '.sui-bot{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;flex-wrap:wrap;gap:.3em;align-items:flex-end;padding:1.6em .45em .45em;font-size:' + bs + ';pointer-events:none;border-radius:0 0 .5em .5em}' +
            '.sui-bot--standard{background:linear-gradient(transparent,rgba(0,0,0,.75))}' +
            '.sui-bot__b{display:inline-flex;align-items:center;padding:.15em .45em;border-radius:.35em;font:700 1em/1.2 Arial,sans-serif;color:#fff;white-space:nowrap}' +
            '.sui-bot--standard .sui-bot__b{background:rgba(0,0,0,.55)}' +
            '.sui-bot--glass .sui-bot__b{background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25)}' +
            '.sui-bot--neon .sui-bot__b{background:rgba(10,12,24,.75);border:1px solid currentColor;box-shadow:0 0 .4em currentColor}' +
            '.sui-bot__sp{flex:1}' +
            '.sui-rate{position:absolute;z-index:4;font-size:' + bs + ';padding:.15em .45em;border-radius:.35em;font:700 1em/1.2 Arial,sans-serif;pointer-events:none}' +
            '.sui-rate--standard{background:rgba(0,0,0,.65)}' +
            '.sui-rate--glass{background:rgba(255,255,255,.16);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.25)}' +
            '.sui-rate--neon{background:rgba(10,12,24,.75);border:1px solid currentColor;box-shadow:0 0 .4em currentColor}' +
            '.sui-rate--tl{left:.4em;top:.4em}.sui-rate--tr{right:.4em;top:.4em}.sui-rate--bl{left:.4em;bottom:.4em}.sui-rate--br{right:.4em;bottom:.4em}';
        if (S('native_vote', true) === false) css += '.card .card__vote{display:none!important}';
        if (design === 'square') css += '.card .card__view,.card .card__img{border-radius:0!important}';
        if (design === 'shadow') css += '.card .card__view{box-shadow:0 .5em 1.2em rgba(0,0,0,.65)}';
        if (design === 'minimal') css += '.card .card__title,.card .card__age{display:none!important}';
        css += rateCss();
        css += crownCss();
        css += miCss();
        // Obsidian: інформація про фільм стоїть біля низу екрана, кнопки «Онлайн», «Торренти» — останні
        css += '.sui-hero-low{display:flex!important;flex-direction:column!important;justify-content:flex-end!important;padding-bottom:3.4em!important}' +
            '.sui-hero-low>.full-start-new__body{flex:0 0 auto;margin-top:auto!important;margin-bottom:0!important;padding-bottom:0!important}' +
            '.sui-hero-low .full-start-new__right{padding-bottom:0!important}.sui-hero-low .full-start-new__buttons{margin-bottom:0!important}';
        css += '.kg-mi{display:flex!important;align-items:center}.kg-mi .settings-param__name{flex:1 1 auto;margin:0}' +
            '.kg-mi__g{flex:0 0 auto;width:1.5em;margin-right:1em;opacity:.55}.kg-mi__g i{display:block;height:.17em;border-radius:1em;background:currentColor}.kg-mi__g i+i{margin-top:.3em}' +
            '.kg-mi__s{flex:0 0 auto;margin-left:1em;opacity:.7;font-size:.9em}.kg-mi--off .settings-param__name,.kg-mi--off .kg-mi__g{opacity:.35}' +
            '.settings .kg-mi.kg-mi--drag{background:#ffc93a!important;color:#1a1200!important;transform:scale(1.03);box-shadow:0 .5em 1.4em rgba(0,0,0,.55);position:relative;z-index:3}.kg-mi--drag .kg-mi__g{opacity:1}' +
            '.kg-mi-hint{display:block;font-size:.8em;line-height:1.45;color:#fff;opacity:.8;text-transform:none;letter-spacing:0;white-space:normal}';
        css += dtCss();
        el.textContent = css;
    }

    /* ---- Лого / Постер ---- */
    var KG_TMDB = 'https://kaganets.pp.ua/tmdb/'; // свій сервер: запасний шлях, коли TMDB недоступний
    function titleEl(root) { return root.find('.full-start-new__title, .full-start__title').first(); }
    function restoreTitle(t) {
        var h = t.data('sui-orig');
        if (h != null) t.html(h);
        t.removeClass('sui-logo-moved').attr('style', '');
    }
    function placeTitle(root, t) {
        t.css({ 'text-align': landscape() ? 'left' : 'center' });
        var ml = S('logo_ml', '0px');
        if (S('logo_move', false) === true && landscape()) {
            var body = root.find('.full-start-new__body').first();
            if (body.length) {
                body.css('position', 'relative');
                var mt = S('logo_mt', '0px'), mb = S('logo_mb', 'auto');
                t.addClass('sui-logo-moved').css({ top: mt === 'auto' ? 'auto' : mt, left: ml, bottom: mb === 'auto' ? 'auto' : mb });
                return;
            }
        }
        if (ml !== '0px') t.css('margin-left', ml);
    }
    function textTitle(root, t) {
        var w = S('logo_w', 'auto'), h = S('logo_h', 'auto');
        t.css({ 'font-size': S('logo_text_size', '3.0em'), 'white-space': 'normal', 'line-height': 1.2, 'max-width': w === 'auto' ? (landscape() ? '50vw' : '90vw') : w, 'max-height': h === 'auto' ? 'none' : h });
        placeTitle(root, t);
    }
    /* Apple TV (Applecation) шукає лого лише мовою інтерфейсу + без мови і пропускає англійські —
       тоді показує текст. Догружаємо лого самі: UA → EN → будь-яке. */
    function appleLogoFix(root, m) {
        if (!on('logo')) return;
        var tries = 0;
        var t = setInterval(function () {
            var box = root.find('.applecation__logo');
            if (++tries > 12) { clearInterval(t); if (!box.length) applyLogo(root, m, true); return; }
            if (!box.length) return;
            if (box.find('img').length) return clearInterval(t);
            if (tries < 6) return; // даємо Applecation ~1,5 с на власне лого
            clearInterval(t);
            var lang = S('logo_lang', 'uk') || Lampa.Storage.get('language', 'uk');
            getJSON(tmdbUrl((isTv(m) ? 'tv/' : 'movie/') + m.id + '/images?include_image_language=' + lang + ',en,null'), function (j) {
                var arr = (j && j.logos) || [], pick = null;
                [lang, 'en', null].some(function (l) { for (var i = 0; i < arr.length; i++) if (arr[i].iso_639_1 === l) { pick = arr[i]; return true; } return false; });
                if (!pick && arr.length) pick = arr[0];
                if (!pick || box.find('img').length) return;
                var path = pick.file_path.replace(/\.svg$/, '.png');
                var src = 'https://image.tmdb.org/t/p/w500' + path;
                try { if (Lampa.TMDB && Lampa.TMDB.image) src = Lampa.TMDB.image('/t/p/w500' + path); } catch (e) { }
                var img = new Image();
                img.onload = function () {
                    box.html('').append(img).addClass('loaded');
                    root.find('.applecation__content-wrapper .full-start-new__title, .full-start-new__title').first().hide();
                };
                img.onerror = function () { img.onerror = null; img.src = KG_TMDB + 'img/t/p/w500' + path; };
                img.src = src;
            });
        }, 250);
    }

    function logoDbg(msg) { try { if (S('logo_debug', false) === true || S('logo_debug', false) === 'true') Lampa.Noty.show('Лого: ' + msg, { time: 12000 }); } catch (e) { } }
    function applyLogo(root, m, plain) {
        logoDbg('старт, тема ' + ((activeStyle() || {}).id || 'без теми'));
        // на телефоні Apple TV не малює свою картку — там лого ставимо звичайним шляхом
        if (styleIs('appletv') && !plain && (landscape() || root.find('.applecation__logo').length)) return appleLogoFix(root, m);
        var t = titleEl(root);
        logoDbg(t.length ? 'назва знайдена' : 'НЕ знайдено місце назви');
        if (!t.length) return;
        if (t.data('sui-orig') == null) t.data('sui-orig', t.html());
        restoreTitle(t);
        if (!on('logo')) return logoDbg('вимкнено');
        if (String(S('logo_mode', '0')) === '1') { logoDbg('режим «текст»'); return textTitle(root, t); }
        var type = S('logo_type', 'logo'), lang = S('logo_lang', 'uk') || Lampa.Storage.get('language', 'uk');
        var kind = type.indexOf('poster') === 0 ? 'posters' : type.indexOf('backdrop') === 0 ? 'backdrops' : 'logos';
        var ck = (isTv(m) ? 'tv' : 'movie') + m.id + '_' + type + '_' + lang + '_v3';
        var show = function (path) {
            if (path) logoDbg('є лого ' + path.slice(0, 12));
            if (!path) return textTitle(root, t);
            var src = 'https://image.tmdb.org/t/p/' + S('logo_quality', 'original') + path.replace(/\.svg$/, '.png');
            try { if (Lampa.TMDB && Lampa.TMDB.image) src = Lampa.TMDB.image('t/p/' + S('logo_quality', 'original') + path.replace(/\.svg$/, '.png')); } catch (e) { }
            var img = new Image();
            img.crossOrigin = 'anonymous';
            img.className = 'sui-logo-img';
            img.onload = function () {
                logoDbg('картинка завантажена (спроба ' + (step + 1) + ')');
                var w = S('logo_w', 'auto'), h = S('logo_h', kind === 'logos' ? '15vh' : '40vh');
                // «Розмір логотипа»: множник до всіх обмежень (0.5 … 2)
                var k = parseFloat(S('logo_scale', '1')) || 1;
                var sc = function (v) { var mm = /^([\d.]+)(vw|vh|px|em)$/.exec(String(v)); return (mm && k !== 1) ? (Math.round(parseFloat(mm[1]) * k * 10) / 10) + mm[2] : v; };
                img.style.width = w === 'auto' ? 'auto' : sc(w);
                img.style.maxWidth = w === 'auto' ? (kind === 'logos' ? sc(landscape() ? '32vw' : '70vw') : '100%') : sc(w);
                img.style.maxHeight = h === 'auto' ? sc(kind === 'logos' ? '16vh' : '60vh') : sc(h);
                if (kind !== 'logos') { img.style.height = h === 'auto' ? sc(kind === 'posters' ? '45vh' : '30vh') : sc(h); img.style.aspectRatio = kind === 'posters' ? '2/3' : '16/9'; img.style.objectFit = 'cover'; img.style.borderRadius = '.6em'; }
                img.style.filter = 'drop-shadow(2px 2px 4px rgba(0,0,0,.55)) saturate(' + S('logo_sat', '1') + ')';
                if (kind === 'logos' && on('logo_white')) whiten(img);
                t.empty().append(img);
                placeTitle(root, t);
            };
            // Проксі картинок Lampac не дає CORS-заголовка — тоді пробуємо напряму TMDB, свій сервер Каганця, а далі без CORS (без «білого лого»).
            // Сервер може й мовчати (VPN) — тоді не чекаємо довше 8 с на спробу
            var step = 0, file = S('logo_quality', 'original') + path.replace(/\.svg$/, '.png');
            var ways = [src, 'https://image.tmdb.org/t/p/' + file, KG_TMDB + 'img/t/p/' + file].filter(function (u, i, a) { return a.indexOf(u) === i; });
            var wait = null, loaded = img.onload;
            img.onload = function () { clearTimeout(wait); img.onerror = null; loaded(); };
            img.onerror = function () {
                clearTimeout(wait);
                step++;
                logoDbg('помилка картинки, спроба ' + step);
                if (step < ways.length) return go(ways[step]);
                if (step === ways.length) { img.removeAttribute('crossorigin'); img.crossOrigin = null; return go(src + (src.indexOf('?') < 0 ? '?' : '&') + 'nc=1'); }
                img.onerror = img.onload = null;
                textTitle(root, t); // підвела мережа, а не TMDB: не запам'ятовуємо, наступного разу спробуємо знову
            };
            var go = function (u) { clearTimeout(wait); wait = setTimeout(function () { if (img.onerror) img.onerror(); }, 8000); img.src = u; };
            go(src);
        };
        var c = cacheGet('sui_img', ck, 30 * 864e5);
        if (c) { logoDbg('з кешу'); return show(c === '-' ? '' : c); } // '-' — на TMDB лого немає; порожнє лишали старі версії після збою мережі
        // Кілька джерел: проксі TMDB у Lampa (буває, віддає лише картинки без мови),
        // потім напряму TMDB, потім проксі твого сервера
        var ipath = (isTv(m) ? 'tv/' : 'movie/') + m.id + '/images?include_image_language=' + lang + ',en,null';
        var key = '4ef0d7355d9ffb5151e987764708ce96'; try { key = Lampa.TMDB.key() || key; } catch (e) { }
        var srcs = [tmdbUrl(ipath), 'https://api.themoviedb.org/3/' + ipath + '&api_key=' + key, KG_TMDB + 'api/3/' + ipath + '&api_key=' + key, location.origin + '/tmdb/api/3/' + ipath + '&api_key=' + key];
        var failed = false, report = [];
        function sum(final) { report.push(final); logoDbg(report.join(' · ')); }
        (function next(i) {
            if (i >= srcs.length) {
                sum(failed ? 'жодне джерело не дало лого' : 'лого немає на TMDB');
                if (!failed) cacheSet('sui_img', ck, '-', 6 * 3600e3);
                return show('');
            }
            getJSON(srcs[i], function (j) {
                var arr = (j && j[kind]) || [], want = type.slice(-3) === '_en' ? ['en'] : type.slice(-3) === '_ua' ? ['uk', 'en'] : [lang, 'en'];
                report.push((i + 1) + ': ' + arr.length + ' шт');
                if (!arr.length) return next(i + 1);
                var pick = null;
                want.some(function (l) { for (var k = 0; k < arr.length; k++) if (arr[k].iso_639_1 === l) { pick = arr[k]; return true; } return false; });
                if (!pick) pick = arr[0];
                cacheSet('sui_img', ck, pick.file_path, 30 * 864e5);
                sum('беру ' + (pick.iso_639_1 || 'без мови'));
                show(pick.file_path);
            }, function (err) { failed = true; report.push((i + 1) + ': ' + err); next(i + 1); });
        })(0);
    }

    /* ---- Додаткова назва ---- */
    var XT_SIZE = { xs: [1, .8], s: [1.2, .9], m: [1.4, 1], l: [1.7, 1.1], xl: [2, 1.2], xxl: [2.4, 1.3], giant: [3, 1.5] };
    function tmdbFull(m, cb) {
        var ck = (isTv(m) ? 'tv' : 'movie') + m.id;
        var c = cacheGet('sui_full', ck, 7 * 864e5);
        if (c) return cb(c);
        getJSON(tmdbUrl((isTv(m) ? 'tv/' : 'movie/') + m.id + '?language=uk&append_to_response=translations,images&include_image_language=uk,en,null'), function (j) {
            var tr = ((j.translations || {}).translations || []), uk = null, en = null;
            tr.forEach(function (x) { if (x.iso_639_1 === 'uk') uk = x.data; if (x.iso_639_1 === 'en' && (!en || x.iso_3166_1 === 'US')) en = x.data; });
            var imgs = j.images || {};
            var v = {
                uk: (uk && (uk.title || uk.name)) || j.title || j.name || '',
                en: (en && (en.title || en.name)) || j.original_title || j.original_name || '',
                year: String(j.release_date || j.first_air_date || '').slice(0, 4),
                countries: (j.production_countries || []).map(function (c) { return c.name; }),
                ukImg: ['logos', 'posters', 'backdrops'].some(function (k) { return (imgs[k] || []).some(function (x) { return x.iso_639_1 === 'uk'; }); }),
                companies: (j.production_companies || []).slice(0, 3).map(function (c) { return { id: c.id, name: c.name, logo: c.logo_path || '' }; })
            };
            cacheSet('sui_full', ck, v, 7 * 864e5);
            cb(v);
        }, function () { cb(null); });
    }
    // «Додаткову назву» прибрано: оригінальну назву під заголовком показує розділ 1 («Назва під заголовком»)
    function applyXTitle(root) { root.find('.sui-xtitle').remove(); }

    /* ---- Лого студій ---- */
    function applyStudios(root, m, d) {
        root.find('.sui-studios').remove();
        if (!on('studios') || styleIs('appletv')) return;
        var list = (d && d.companies) || (m.production_companies || []).slice(0, 3).map(function (c) { return { id: c.id, name: c.name, logo: c.logo_path || '' }; });
        if (!list.length) return;
        var st = S('st_style', 'normal'), glass = st !== 'normal', bg = !glass && on('st_bg');
        var gap = S('st_gap', '0.2em'), size = S('st_size', '0.7em'), sat = S('st_sat', '1');
        var box = $('<div class="sui-studios" style="margin-left:' + S('st_ml', '0px') + '"></div>');
        var inner = glass ? $('<div class="sui-glass' + (st === 'apple_lite' ? ' is-lite' : '') + '"></div>') : box;
        if (glass) box.append(inner);
        if (neg(gap)) inner.addClass('sui-neg').css('--sui-neg', gap); else inner.css('gap', gap);
        list.forEach(function (c, i) {
            if (!bg && !glass && i && !neg(gap)) inner.append('<span class="sui-studio__dot">●</span>');
            var it = $('<div class="sui-studio selector" data-id="' + c.id + '"></div>').css({ filter: 'saturate(' + sat + ')', padding: bg ? '.3em .8em' : '0 .3em', background: bg ? 'rgba(255,255,255,.08)' : 'transparent' });
            if (c.logo) {
                var img = new Image(); img.crossOrigin = 'anonymous'; img.alt = c.name; img.style.height = size === '0.7em' ? '1.4em' : 'calc(' + size + ' * 2)';
                img.onload = function () { whiten(img); };
                img.src = 'https://image.tmdb.org/t/p/h100' + c.logo;
                it.append(img);
            } else it.append('<span class="sui-studio__t" style="font-size:' + size + '">' + esc(c.name) + '</span>');
            it.on('hover:enter', function () { Lampa.Activity.push({ url: 'movie', id: c.id, title: c.name, component: 'company', source: 'tmdb', page: 1 }); });
            inner.append(it);
        });
        var after = root.find('.sui-xtitle').first();
        if (!after.length) after = titleEl(root);
        if (after.length) after.after(box);
        setTimeout(function () {
            try { var en = Lampa.Controller.enabled(); if (en && /full/.test(en.name || '')) en.collection = root.find('.selector'); } catch (e) { }
        }, 600);
    }

    /* ---- Uator: українська доріжка, якість, роздачі ---- */
    var RX_UA = /(^|[^a-zа-яіїєґ0-9])(ukr|ua|ukrainian|укр|україн[а-яіїєґ]*|украин[а-я]*)([^a-zа-яіїєґ0-9]|$)/i;
    var RX_UA_SUB = /(ukr|укр|ua)[^|,/]{0,6}(sub|суб)|(sub|суб)[^|,/]{0,6}(ukr|укр|ua)/ig;
    function resOf(it) {
        var w = 0, t = String(it.Title || it.title || '');
        (it.ffprobe || []).forEach(function (s) { if (s.codec_type === 'video' && s.width) w = Math.max(w, +s.width); });
        if (!w) w = /2160|4k|uhd/i.test(t) ? 3840 : /1440|2k/i.test(t) ? 2560 : /1080/i.test(t) ? 1920 : /720/i.test(t) ? 1280 : 720;
        return w;
    }
    function resLabel(w) { return w >= 3800 ? '4K' : w >= 2500 ? '2K' : w >= 1900 ? 'FHD' : w >= 1200 ? 'HD' : 'SD'; }
    function analyze(arr, m) {
        var yr = parseInt(String(m.release_date || m.first_air_date || '').slice(0, 4), 10) || 0, tv = isTv(m), ua = [];
        arr.forEach(function (it) {
            var t = String(it.Title || it.title || '');
            if (yr && !tv) { var ys = t.match(/\b(19|20)\d{2}\b/g); if (ys && !ys.some(function (y) { return Math.abs(+y - yr) <= 1; })) return; }
            var clean = t.replace(RX_UA_SUB, ' ').replace(/[a-z0-9-]+\.(ua|uk)\b/ig, ' ');
            var hit = RX_UA.test(clean) || /toloka|mazepa/i.test(String(it.Tracker || it.tracker || ''));
            if (!hit) hit = (it.ffprobe || []).some(function (s) { var l = String(s.tags && s.tags.language || '').toLowerCase(); return s.codec_type === 'audio' && (l === 'ukr' || l === 'uk' || RX_UA.test(String(s.tags && s.tags.title || ''))); });
            if (hit) ua.push({ it: it, w: resOf(it), s: parseInt(it.Seeders || it.seeders || it.sid || 0, 10) || 0, t: t });
        });
        if (!ua.length) return { ukr: false };
        var best = ua.slice().sort(function (a, b) { return b.w - a.w || b.s - a.s; })[0];
        var pop = ua.slice().sort(function (a, b) { return b.s - a.s; })[0];
        var ch = 0, hdr = false, dv = false;
        ua.forEach(function (x) {
            (x.it.ffprobe || []).forEach(function (s) { if (s.codec_type === 'audio' && s.channels) ch = Math.max(ch, +s.channels); });
            ch = Math.max(ch, /7\.1|8ch/i.test(x.t) ? 8 : /5\.1|6ch/i.test(x.t) ? 6 : /2\.0/.test(x.t) ? 2 : 0);
        });
        if (/dolby\s*vision|\bdovi\b|\bdv\b/i.test(best.t)) dv = true;
        if (/hdr/i.test(best.t)) hdr = true;
        (best.it.ffprobe || []).forEach(function (s) { if (s.codec_type === 'video') { if (s.color_transfer === 'smpte2084') hdr = true; if (/vision|dovi/i.test(JSON.stringify(s.side_data_list || []))) dv = true; } });
        return { ukr: true, best: resLabel(best.w), pop: resLabel(pop.w), seeds: pop.s, audio: ch >= 8 ? '7.1' : ch >= 6 ? '5.1' : ch >= 4 ? '4.0' : ch ? '2.0' : '', hdr: hdr, dv: dv };
    }
    var uq = [], urun = 0;
    function uatorData(m, cb) {
        var ck = (isTv(m) ? 'tv' : 'movie') + m.id;
        var c = cacheGet('sui_uat', ck, 864e5);
        if (c) return cb(c);
        uq.push({ m: m, ck: ck, cb: cb });
        upump();
    }
    function upump() {
        while (urun < 2 && uq.length) (function (job) {
            urun++;
            var m = job.m, names = [m.title || m.name, m.original_title || m.original_name].filter(function (x, i, a) { return x && a.indexOf(x) === i; }), ni = 0;
            var fin = function (r) { cacheSet('sui_uat', job.ck, r, r.ukr ? 864e5 : 6 * 36e5); urun--; job.cb(r); upump(); };
            var tryNext = function () {
                if (ni >= names.length) return fin({ ukr: false });
                var q = names[ni++];
                search(q, m, function (arr) { var r = analyze(arr || [], m); if (r.ukr) fin(r); else tryNext(); });
            };
            tryNext();
        })(uq.shift());
    }
    function search(q, m, cb) {
        if (Lampa.Parser && Lampa.Parser.get) {
            try { return Lampa.Parser.get({ search: q, movie: m, page: 1 }, function (r) { cb((r && (r.Results || r.results)) || []); }, function () { cb([]); }); } catch (e) { }
        }
        var url = '', key = '';
        try { url = trim(Lampa.Storage.get('jackett_url', '')).replace(/\/+$/, ''); key = trim(Lampa.Storage.get('jackett_key', '')); } catch (e) { }
        if (!url) return cb([]);
        if (!/^https?:\/\//i.test(url)) url = 'http://' + url;
        getJSON(url + '/api/v2.0/indexers/all/results?apikey=' + encodeURIComponent(key) + '&Query=' + encodeURIComponent(q), function (j) { cb((j && (j.Results || j.results)) || (Array.isArray(j) ? j : [])); }, function () { cb([]); });
    }
    var UI = {
        top: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="#ffb020"><path d="M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z"/></svg>',
        seed: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="#3fd16b"><path d="M12 3l7 8h-4v10h-6V11H5z"/></svg>',
        snd: '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="#9fd3ff"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/></svg>'
    };
    // новий вигляд (як на фото): круглий прапор, червоний «play», хмарка роздач, жовтий звук, лого Dolby Vision, HDR у рамці
    var UI2 = {
        ua: '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em"><clipPath id="suiuac"><circle cx="12" cy="12" r="11"/></clipPath><g clip-path="url(#suiuac)"><rect width="24" height="12" fill="#0a5cd6"/><rect y="12" width="24" height="12" fill="#ffd500"/></g></svg>',
        top: '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em"><rect x="2" y="3" width="20" height="18" rx="4" fill="#e50914"/><path d="M10 8.5v7l6-3.5z" fill="#fff"/></svg>',
        seed: '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em"><circle cx="12" cy="12" r="11" fill="#5ec8f2"/><path d="M7.5 15.5h9a2.8 2.8 0 0 0 .3-5.6 4 4 0 0 0-7.6-.9 3.3 3.3 0 0 0-1.7 6.5z" fill="#fff"/></svg>',
        snd: '<svg viewBox="0 0 24 24" width="1.1em" height="1.1em"><rect x="5" y="2" width="14" height="20" rx="3" fill="#ffd21f"/><circle cx="12" cy="14" r="3.4" fill="#222"/><circle cx="12" cy="6.8" r="1.6" fill="#222"/></svg>',
        dv: '<span class="sui-dv"><svg viewBox="0 0 30 20" width="1.25em" height=".85em"><path d="M0 0h6a10 10 0 0 1 0 20H0z" fill="#fff"/><path d="M30 0h-6a10 10 0 0 0 0 20h6z" fill="#fff"/></svg><span class="sui-dv__t"><b>Dolby</b><i>VISION</i></span></span>',
        hdr: '<span class="sui-hdr">HDR</span>'
    };
    // вигляд як у ymod: іконки з сайту автора (yarikrazor-star.github.io), без плашок
    var YI = 'https://yarikrazor-star.github.io/lmp/';
    var UI3 = {
        ua: YI + 'ua.svg', none: YI + 'dontknow.svg', top: YI + 'stream.svg', seed: YI + 'upload.svg', snd: YI + 'zvuk.svg', hdr: YI + 'hdr.svg',
        dv: 'https://upload.wikimedia.org/wikipedia/commons/0/03/Dolby_Vision_2021_logo.svg'
    };
    function uatorHtmlY(r, card) {
        var sat = S('ua_sat', '100%');
        var b = function (src, txt, cls, flt) {
            var ic = src === 'UA' ? '<span class="sui-uy__ti">UA</span>' : '<img class="sui-uy__i" src="' + src + '" style="filter:' + (flt || 'saturate(' + sat + ')') + '">';
            return '<span class="sui-uy' + (cls ? ' ' + cls : '') + '">' + ic + (txt !== '' && txt != null ? '<span class="sui-uy__t">' + esc(txt) + '</span>' : '') + '</span>';
        };
        var ua = sat === '0%' ? 'UA' : UI3.ua;
        if (card) return r.ukr ? b(ua, r.best) : '';
        if (!r.ukr) return b(sat === '0%' ? 'UA' : UI3.none, 'немає', 'sui-uy--no');
        var out = b(ua, r.best) + b(UI3.top, r.pop) + b(UI3.seed, r.seeds);
        if (r.audio) out += b(UI3.snd, r.audio);
        if (r.dv) out += b(UI3.dv, '', '', 'brightness(0) invert(1)');
        if (r.hdr) out += b(UI3.hdr, '', '', 'grayscale(1)');
        return out;
    }
    function uatorHtml(r, card) {
        if (S('ua_look', 'ymod') === 'ymod') return uatorHtmlY(r, card);
        var sat = S('ua_sat', '100%'), f = 'filter:saturate(' + sat + ')', nu = S('ua_look', 'ymod') === 'new';
        var b = function (ico, txt, cls) { return '<span class="sui-uat__b' + (cls ? ' ' + cls : '') + '" style="' + f + '">' + (ico || '') + (txt !== '' && txt != null ? '<span>' + esc(txt) + '</span>' : '') + '</span>'; };
        var flag = sat === '0%' ? '<b>UA</b>' : (nu ? UI2.ua : '<i class="sui-uat__ua"></i>');
        if (card) return r.ukr ? b(flag, r.best) : '';
        if (!r.ukr) return b(flag, 'немає', 'sui-uat__no');
        var I = nu ? UI2 : UI;
        var out = b(flag, r.best) + b(I.top, r.pop) + b(I.seed, r.seeds);
        if (r.audio) out += b(I.snd, r.audio);
        if (nu) {
            if (r.dv) out += b(UI2.dv, '', 'sui-uat__dvb');
            if (r.hdr) out += b(UI2.hdr, '', 'sui-uat__hdrb');
        } else {
            if (r.dv) out += b('', 'Dolby Vision', 'sui-uat__dv');
            if (r.hdr) out += b('', 'HDR', 'sui-uat__hdr');
        }
        return out;
    }
    function applyUatorFull(root, m) {
        root.find('.sui-uat').remove();
        if (!on('uator')) return;
        var st = S('ua_style', 'normal'), gap = S('ua_gap', '0.45em');
        var box = $('<div class="sui-uat' + (st !== 'normal' ? ' sui-glass' + (st === 'apple_lite' ? ' is-lite' : '') : '') + '"></div>').css({ 'font-size': S('ua_size', '1.1em'), 'margin-left': S('ua_ml', '0px') });
        if (neg(gap)) box.addClass('sui-neg').css('--sui-neg', gap); else box.css('gap', gap);
        var pos = S('ua_pos', 'auto'), line = root.find('.full-start-new__rate-line, .full-start__rate-line').first();
        if (pos === 'auto') pos = styleIs('cardify') ? 'cardify' : 'rate';
        if (pos === 'cardify') {
            // Cardify: справа внизу, в одному рядку перед «17+ / Випущено», без накладання
            var right = root.find('.cardify__right').first();
            if (right.length) {
                box.removeClass('sui-glass is-lite').addClass('sui-uat--cfy').css('margin-left', 0);
                var rl = right.find('.full-start-new__rate-line').first();
                if (rl.length) rl.before(box); else right.append(box);
                uatorData(m, function (r) { box.html(uatorHtml(r, false)); });
                return;
            }
            pos = 'br';
        }
        var rts = root.find('.sui-rates').first();
        if (rts.length) line = rts;
        if (pos === 'status') {
            // в один рядок зі статусом («Випущено»), без фону — як на фото
            var stEl = root.find('.full-start__status, .full-start-new__status').filter(function () { return $(this).css('display') !== 'none'; }).first();
            box.removeClass('sui-glass is-lite').addClass('sui-uat--inline').css('margin-left', 0);
            if (stEl.length) { stEl.after(box); stEl.parent().css({ display: 'flex', 'flex-wrap': 'wrap', 'align-items': 'center' }); }
            else if (line.length) line.after(box); else root.find('.full-start__info').append(box);
            uatorData(m, function (r) { box.html(uatorHtml(r, false)); });
            return;
        }
        if (!landscape()) pos = 'rate';
        if (pos === 'br' || pos === 'tr') {
            var body = root.find('.full-start-new__body, .full-start__body').first();
            if (!body.length) pos = 'rate';
            else {
                body.css('position', 'relative'); box.removeClass('sui-glass is-lite').addClass('sui-uat--abs sui-uat--' + pos).css('margin-left', 0); body.append(box);
                // «Справа знизу» — на одному рівні з кнопками (Онлайн, Торренти…)
                if (pos === 'br') {
                    var btnRow = root.find('.full-start-new__buttons, .full-start__buttons').first();
                    var align = function () {
                        try {
                            if (!btnRow.length || !box[0].offsetHeight) return;
                            var br = body[0].getBoundingClientRect(), bb = btnRow[0].getBoundingClientRect();
                            if (!bb.height) return;
                            var top = bb.top - br.top + (bb.height - box[0].offsetHeight) / 2;
                            box.css({ top: Math.round(top) + 'px', bottom: 'auto' });
                        } catch (e) { }
                    };
                    box.data('suiAlign', align);
                    [0, 300, 1200, 3000].forEach(function (t) { setTimeout(align, t); });
                }
            }
        }
        if (pos === 'buttons') {
            var bar = root.find('.full-start-new__buttons, .full-start__buttons').first();
            if (bar.length) bar.after(box.addClass('sui-uat--under')); else pos = 'rate';
        }
        if (pos === 'rate') {
            if (!landscape()) { var t = titleEl(root); if (t.length) t.after(box); else line.after(box); }
            else if (line.length) line.after(box); else root.find('.full-start__info').append(box);
        }
        uatorData(m, function (r) { box.html(uatorHtml(r, false)); var al = box.data('suiAlign'); if (al) { al(); setTimeout(al, 400); } });
    }
    function uatorCard(el) {
        // 3.0: на постерах Uator не малюємо — доріжки показує «5. Постери й серіали»; Uator лишається в картці фільму
        if (el) { var o0 = el.querySelector('.sui-uat-card'); if (o0) o0.parentNode.removeChild(o0); }
        return;
        if (!on('uator') || !el || el.__sui_ua || styleIs('obsidian')) return;
        var d = el.card_data;
        if (!d || !d.id) return;
        el.__sui_ua = true;
        uatorData(d, function (r) {
            var view = el.querySelector('.card__view');
            if (!view) return;
            var o = view.querySelector('.sui-uat-card'); if (o) o.parentNode.removeChild(o);
            var h = uatorHtml(r, true);
            if (h) view.insertAdjacentHTML('beforeend', '<div class="sui-uat-card' + (view.querySelector('.sui-rate--tl') ? ' sui-badges--tr' : '') + '">' + h + '</div>');
        });
    }

    /* ---- нижня інформаційна панель на постерах (розділ 1) ---- */
    function voteColor(v) { return v >= 7.5 ? '#3fd16b' : v >= 6 ? '#f5c518' : v >= 4 ? '#ff9b3d' : '#ff5a5a'; }
    function infoCard(el) {
        var d = el && el.card_data, view = el && el.querySelector('.card__view');
        if (!d || !view) return;
        var old = view.querySelectorAll('.sui-bot,.sui-rate');
        for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
        if (S('bot_panel', false) !== true || styleIs('obsidian')) return;
        var st = S('bot_style', 'standard'), pos = S('bot_rate_pos', 'br'), parts = [];
        if (S('bot_year', true) !== false) {
            var y = String(d.release_date || d.first_air_date || '').slice(0, 4);
            if (/^\d{4}$/.test(y)) parts.push('<span class="sui-bot__b">' + y + '</span>');
        }
        if (S('bot_season', true) !== false) {
            var le = d.last_episode_to_air, se = '';
            if (le && le.season_number) se = 'S' + le.season_number + (le.episode_number ? ' · E' + le.episode_number : '');
            else if (d.number_of_seasons) se = 'S' + d.number_of_seasons;
            if (se) parts.push('<span class="sui-bot__b" style="color:#9fd3ff">' + se + '</span>');
        }
        var vote = parseFloat(d.vote_average), rateHtml = '';
        if (S('bot_rating', true) !== false && vote > 0) {
            var vt = (Math.round(vote * 10) / 10).toFixed(1);
            if (pos === 'bl' || pos === 'br') {
                var b = '<span class="sui-bot__b" style="color:' + voteColor(vote) + '">★ ' + vt + '</span>';
                if (pos === 'bl') parts.unshift(b); else { parts.push('<span class="sui-bot__sp"></span>'); parts.push(b); }
            } else rateHtml = '<span class="sui-rate sui-rate--' + pos + ' sui-rate--' + st + '" style="color:' + voteColor(vote) + '">★ ' + vt + '</span>';
        }
        if (parts.length) view.insertAdjacentHTML('beforeend', '<div class="sui-bot sui-bot--' + st + '">' + parts.join('') + '</div>');
        if (rateHtml) view.insertAdjacentHTML('beforeend', rateHtml);
        var ua = view.querySelector('.sui-uat-card');
        if (ua) ua.classList.toggle('sui-badges--tr', !!rateHtml && pos === 'tl');
    }
    function refreshCards() {
        var list = document.querySelectorAll('.card');
        for (var i = 0; i < list.length; i++) {
            infoCard(list[i]);
            if (!on('uator')) { var u = list[i].querySelector('.sui-uat-card'); if (u) u.parentNode.removeChild(u); list[i].__sui_ua = false; }
        }
    }

    var io = null, watching = false;
    function watchCards() {
        if (watching) return;
        watching = true;
        if (window.IntersectionObserver) {
            io = new IntersectionObserver(function (ents) {
                ents.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); uatorCard(en.target); } });
            }, { rootMargin: '300px' });
        }
        var seen = function (c) {
            if (c.__sui_seen) return;
            c.__sui_seen = true;
            infoCard(c);
            if (io) io.observe(c); else uatorCard(c);
        };
        var scan = function (root) { var l = root.querySelectorAll ? root.querySelectorAll('.card') : []; for (var i = 0; i < l.length; i++) seen(l[i]); };
        scan(document);
        new MutationObserver(function (ms) {
            for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
                var n = ms[i].addedNodes[j];
                if (n.nodeType !== 1) continue;
                if (n.classList && n.classList.contains('card')) seen(n); else scan(n);
            }
        }).observe(document.body, { childList: true, subtree: true });
        // після вмикання Uator — пройтися по видимих картках ще раз
        setInterval(function () { if (!on('uator')) return; var l = document.querySelectorAll('.card'); for (var i = 0; i < l.length; i++) if (!l[i].__sui_ua && io) io.observe(l[i]); }, 4000);
    }


    /* ---- рейтинги в повній картці: іконка + кольорова оцінка (вигляд як у ymod) ---- */
    var RT_ICON = {
        tmdb: '<img src="https://upload.wikimedia.org/wikipedia/commons/8/89/Tmdb.new.logo.svg">',
        imdb: '<img src="https://upload.wikimedia.org/wikipedia/commons/5/53/IMDB_-_SuperTinyIcons.svg">',
        cub: '<img src="https://raw.githubusercontent.com/yumata/lampa/9381985ad4371d2a7d5eb5ca8e3daf0f32669eb7/img/logo-icon.svg">',
        kp: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#f60"/><path d="M7 5h3v5.2L14.2 5h3.6l-4.6 6.2L18.4 19h-3.7L10 12.4V19H7z" fill="#fff"/></svg>'
    };
    var RT_ORDER = ['tmdb', 'imdb', 'kp', 'cub'];
    function rtColor(v) { return !v ? '#fff' : v < 3 ? '#ff4d4d' : v < 5 ? '#ff9f43' : v < 7 ? '#feca57' : '#2ecc71'; }
    function applyRateLogos(root) {
        var line = root.find('.full-start-new__rate-line, .full-start__rate-line').first();
        root.find('.sui-rates').remove();
        line.removeClass('sui-rt-hide');
        if (!on('rate_logos') || !line.length) return;
        var box = $('<div class="sui-rates"></div>').css('gap', S('rt_gap', '0.5em'));
        RT_ORDER.forEach(function (key) {
            var r = line.find('.full-start__rate.rate--' + key).first();
            if (!r.length || r.hasClass('hide')) return;
            var v = parseFloat(String(r.children().eq(0).text()).replace(',', '.'));
            if (!(v > 0)) return;
            box.append('<div class="sui-rate-i" style="font-size:' + S('rt_size', '1.1em') + '"><span class="sui-rate-i__ic" style="filter:saturate(' + S('rt_sat', '75%') + ')">' + RT_ICON[key] + '</span><span class="sui-rate-i__v" style="color:' + (S('rt_sat', '75%') === '0%' ? '#ccc' : rtColor(v)) + '">' + v.toFixed(1) + '</span></div>');
        });
        if (!box.children().length) return;
        line.addClass('sui-rt-hide').before(box);
    }
    function rateCss() {
        return '.sui-rates{display:flex;flex-wrap:wrap;align-items:center;width:100%;min-height:1.6em;margin:10px 0!important;position:relative;z-index:2}' +
            '.sui-rate-i{display:inline-flex;align-items:center;gap:.3em;white-space:nowrap;flex-shrink:0}' +
            '.sui-rate-i__ic{width:1.1em;height:1.1em;display:flex;align-items:center;justify-content:center}' +
            '.sui-rate-i__ic img,.sui-rate-i__ic svg{width:100%!important;height:100%!important;object-fit:contain;display:block}' +
            '.sui-rate-i__v{font-weight:bold;line-height:1;text-shadow:0 1px 3px rgba(0,0,0,.8)}' +
            '.sui-rt-hide .full-start__rate{display:none!important}' +
            '.sui-rt-hide.rate-fix{display:none!important}';
    }


    /* ---- VIP-корона біля балансерів з 4K (Lampac дописує « - 4K» до назви) ---- */
    var CROWN = '<svg class="sui-crown" viewBox="0 0 24 18"><defs><linearGradient id="suicr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#ffbf1f"/><stop offset="1" stop-color="#d98a00"/></linearGradient></defs><path d="M2 5.5l5 4.2L12 2l5 7.7 5-4.2-2 10.3H4z" fill="url(#suicr)" stroke="#8a5600" stroke-width=".8" stroke-linejoin="round"/><rect x="4" y="15.6" width="16" height="2.2" rx=".6" fill="url(#suicr)" stroke="#8a5600" stroke-width=".6"/><circle cx="2" cy="5.5" r="1.4" fill="#ffe680"/><circle cx="12" cy="2" r="1.4" fill="#ffe680"/><circle cx="22" cy="5.5" r="1.4" fill="#ffe680"/></svg>';
    var RX_4K = /(^|[^a-z0-9])(4k|2160p?)([^a-z0-9]|$)/i;
    function crownScan() {
        if (S('crown_4k', true) === false) return;
        var l = document.querySelectorAll('.selectbox-item__title, .filter--sort > div, .filter--sort span');
        for (var i = 0; i < l.length; i++) {
            var el = l[i];
            if (el.querySelector('.sui-crown')) continue;
            var t = el.textContent || '';
            if (t.length > 80 || !RX_4K.test(t)) continue;
            el.insertAdjacentHTML('beforeend', '<span class="sui-crown-w">' + CROWN + '<b>VIP</b></span>');
        }
    }
    function crownCss() {
        return '.sui-crown-w{display:inline-flex;align-items:center;gap:.15em;margin-left:.4em;vertical-align:middle;line-height:1}' +
            '.sui-crown{width:1.15em!important;height:.9em!important;filter:drop-shadow(0 0 .25em rgba(255,191,31,.65))}' +
            '.sui-crown-w b{font:900 .62em/1 Arial,sans-serif;letter-spacing:.06em;color:#ffcf40;text-shadow:0 0 .3em rgba(255,191,31,.6)}';
    }
    function watchCrown() {
        var tm = null;
        new MutationObserver(function () {
            if (tm) return;
            tm = setTimeout(function () { tm = null; try { crownScan(); } catch (e) { } }, 150);
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* ---- «Детально» (опис, дата релізу, бюджет, країни): перенесення в будь-яке місце сторінки ---- */
    var dtLast = null;
    function applyDt(root, tries) {
        if (!root || !root.length) return;
        dtLast = root;
        root.find('.sui-dt').remove();
        root.find('.sui-dt-orig-hide').removeClass('sui-dt-orig-hide');
        root.find('.sui-dt-text-hide').removeClass('sui-dt-text-hide');
        foldFit(root);
        root.find('.sui-dt-sel').addClass('selector').removeClass('sui-dt-sel');
        var pos = S('dt_pos', 'bottom');
        // Cardify і Apple TV показують опис по-своєму — не дублюємо
        // Cardify і Apple TV показують опис по-своєму; тема «Каганець» на широкому екрані має свій опис під лого — не дублюємо
        if (pos === 'bottom' || styleIs('appletv') || styleIs('cardify') || (themeCard() && landscape())) return;
        var orig = root.find('.full-descr').first();
        if (!orig.length) {
            // блок «Детально» Lampa домальовує трохи пізніше
            if ((tries || 0) < 12) setTimeout(function () { if (dtLast === root) applyDt(root, (tries || 0) + 1); }, 400);
            return;
        }
        var esc = function (t) { return String(t || '').replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
        var html = '<div class="sui-dt sui-dt--' + pos + ' sui-dt--bg-' + S('dt_bg', 'dark') + '">';
        // дата/бюджет/країни рядком під кнопками — лише коли під кнопками є місце (Obsidian/Netflix/тема або опис у колонці); інакше вони йдуть у блок опису, щоб не визирати знизу екрана
        var metaBtns = S('dt_meta', 'buttons') === 'buttons' && (foldOn() || pos === 'col');
        // Obsidian: перший екран — до кнопок «Онлайн», «Торренти» включно; дата, бюджет, країни лишаються нижче, у «Детально»
        var below = metaBtns && foldOn();
        // заголовок «Детально» іде разом із датою/країнами під кнопки
        if (on('dt_title') && !metaBtns) html += '<div class="sui-dt__h">Детально</div>';
        var txt = $.trim(orig.find('.full-descr__text').first().text());
        if (on('dt_text') && txt) html += '<div class="sui-dt__t">' + esc(txt) + '</div>';
        var rows = '';
        orig.find('.full-descr__info').each(function () {
            var el = $(this);
            if (el.hasClass('hide') || el.css('display') === 'none') return;
            var n = $.trim(el.find('.full-descr__info-name').text()), b = $.trim(el.find('.full-descr__info-body').text());
            if (!b) return;
            var k = el.hasClass('full--budget') ? 'dt_budget' : el.hasClass('full--countries') ? 'dt_country' : 'dt_date';
            if (!on(k)) return;
            rows += '<div class="sui-dt__c"><div class="sui-dt__n">' + esc(n) + '</div><div class="sui-dt__b">' + esc(b) + '</div></div>';
        });
        if (rows && !metaBtns) html += '<div class="sui-dt__i">' + rows + '</div>';
        html += '</div>';
        var box = $(html);
        root.find('.sui-dt-meta').remove();
        if (rows && metaBtns && !below) {
            // дата релізу, бюджет і країни — рядком під кнопками
            var bt = root.find('.full-start-new__buttons').first();
            if (bt.length) $('<div class="sui-dt sui-dt-meta">' + (on('dt_title') ? '<div class="sui-dt__h">Детально</div>' : '') + '<div class="sui-dt__i">' + rows + '</div></div>').insertAfter(bt);
        }
        if (pos === 'col') {
            var right = root.find('.full-start-new__right').first();
            var btns = right.children('.full-start-new__buttons').first();
            if (btns.length) box.insertBefore(btns); else right.append(box);
        } else {
            var hero = root.find('.full-start-new').first();
            if (!hero.length) return;
            hero.append(box);
            if (pos.charAt(0) === 't') {
                var top0 = root.find('.full-start-new__right').first();
                try {
                    var hr = hero[0].getBoundingClientRect(), rr = (top0.length ? top0 : hero)[0].getBoundingClientRect();
                    box[0].style.top = 'calc(' + (foldOn() ? 0 : Math.max(0, Math.round(rr.top - hr.top))) + 'px + ' + S('dt_y', '0px') + ')';
                } catch (e) { }
            }
        }
        if (on('dt_hide')) {
            if (below) {
                // опис уже видно вгорі — внизу лишаємо все, крім нього
                if (on('dt_text') && txt) { var tx = orig.find('.full-descr__text').first().addClass('sui-dt-text-hide'); tx.filter('.selector').add(tx.find('.selector')).addClass('sui-dt-sel').removeClass('selector'); }
                return;
            }
            var line = orig.closest('.items-line');
            (line.length ? line : orig).addClass('sui-dt-orig-hide');
            // прихований опис не має ловити фокус пульта
            (line.length ? line : orig).find('.selector').addClass('sui-dt-sel').removeClass('selector');
        }
    }
    /* Obsidian, Netflix, Матрікс: усе після кнопок («Детально», «Режисер», «Актори»…) починається за нижнім краєм екрана — видно лише після прокрутки */
    function foldOn() { return (styleIs('obsidian') || styleIs('netflix') || styleIs('matrix') || themeCard()) && landscape(); }
    function foldFit(root) {
        var hero = root.find('.full-start-new').first();
        if (!hero.length) return;
        var pos = S('dt_pos', 'bottom');
        // опис перенесено на перший екран — «Детально» не має визирати знизу
        var moved = pos !== 'bottom' && pos !== 'col' && !styleIs('appletv') && !styleIs('cardify') && landscape();
        if (!foldOn() && !moved) { hero.css('min-height', '').removeClass('sui-hero-low'); return; }
        if (foldOn()) hero.addClass('sui-hero-low');            // блок інформації — біля низу екрана, кнопки останні
        else hero.removeClass('sui-hero-low');
        var sc = hero.closest('.scroll'), body = hero.closest('.scroll__body');
        if (!sc.length || !body.length) return;
        var fit = function () {
            try {
                if (!document.documentElement.contains(hero[0])) return;
                // відстань від верху прокрутки до блоку (не залежить від того, наскільки вже прокручено)
                var vh = window.innerHeight, top = sc[0].getBoundingClientRect().top + (parseFloat(getComputedStyle(body[0].parentNode).paddingTop) || 0) + (hero[0].getBoundingClientRect().top - body[0].getBoundingClientRect().top);
                if (vh > 0 && top >= 0 && top < vh * .6) { hero[0].style.boxSizing = 'border-box'; hero[0].style.minHeight = Math.ceil(vh - top) + 'px'; }
            } catch (e) { }
        };
        fit(); setTimeout(fit, 600);
    }
    window.addEventListener('resize', function () { setTimeout(function () { if (dtLast) try { foldFit(dtLast); } catch (e) { } }, 200); });
    /* Повернення з плеєра в картку: кнопки перебудовані, Lampa губить останню і ставить фокус на лого студії,
       де вліво/вправо не працюють. Повертаємо фокус на кнопку, з якої запускали перегляд. */
    var fsLastBtn = null;
    document.addEventListener('hover:focus', function (e) {
        var t = e.target;
        if (t && t.classList && t.classList.contains('full-start__button')) fsLastBtn = t;
    }, true);
    (function fsWatch() {
        if (!window.Lampa || !Lampa.Controller || !Lampa.Controller.listener) return setTimeout(fsWatch, 500);
        Lampa.Controller.listener.follow('toggle', function (e) {
            if (!e || e.name !== 'full_start') return;
            setTimeout(function () {
                try {
                    var act = document.querySelector('.activity--active');
                    var f = act && act.querySelector('.full-start-new .focus');
                    if (!f || !f.classList.contains('sui-studio')) return;
                    var b = fsLastBtn && act.contains(fsLastBtn) && fsLastBtn.offsetParent ? fsLastBtn : act.querySelector('.full-start-new__buttons .full-start__button.selector');
                    if (!b) return;
                    Lampa.Controller.collectionSet($(act));
                    Lampa.Controller.collectionFocus(b, $(act));
                } catch (er) { }
            }, 60);
        });
    })();
    function dtCss() {
        var pos = S('dt_pos', 'bottom');
        if (pos === 'bottom' || styleIs('appletv') || styleIs('cardify')) return '';
        var x = S('dt_x', '3em'), y = S('dt_y', '0px'), w = S('dt_w', '35vw'), fs = S('dt_size', '1em'), ln = String(S('dt_lines', '6'));
        var css = '.full-start-new{position:relative}.sui-dt-orig-hide,.sui-dt-text-hide{display:none!important}' +
            '.sui-dt{font-size:' + fs + ';line-height:1.45;color:rgba(255,255,255,.88);box-sizing:border-box;z-index:4}' +
            '.sui-dt--bg-dark{background:rgba(0,0,0,.55);padding:1em 1.2em;border-radius:.8em}' +
            '.sui-dt--bg-glass{background:rgba(255,255,255,.1);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.18);padding:1em 1.2em;border-radius:.8em}' +
            '.sui-dt--bg-none{text-shadow:0 1px 4px rgba(0,0,0,.9)}' +
            '.sui-dt__h{font-size:1.25em;font-weight:700;margin-bottom:.4em}' +
            '.sui-dt__t' + (ln === 'all' ? '{}' : '{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:' + ln + ';overflow:hidden}') +
            '.sui-dt__i{display:flex;flex-wrap:wrap;gap:.4em 1.8em;margin-top:.7em}' +
            '.sui-dt__n{opacity:.6;font-size:.85em}.sui-dt__b{font-weight:600}' +
            '.sui-dt.sui-dt-meta{position:static!important;transform:none!important;width:auto!important;background:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;border:0!important;padding:0!important;margin:.7em 0 0!important;text-shadow:0 1px 4px rgba(0,0,0,.9)}' +
            '.sui-dt-meta .sui-dt__i{margin-top:0}';
        if (pos === 'col') return css + '.sui-dt{width:' + (w === 'auto' ? '100%' : w) + ';max-width:100%;margin:.6em 0}';
        var P2 = {
            tl: 'top:' + y + ';left:' + x, tc: 'top:' + y + ';left:50%;transform:translateX(-50%)', tr: 'top:' + y + ';right:' + x,
            cl: 'top:50%;left:' + x + ';transform:translateY(-50%)', cr: 'top:50%;right:' + x + ';transform:translateY(-50%)',
            bl: 'bottom:' + y + ';left:' + x, bc: 'bottom:' + y + ';left:50%;transform:translateX(-50%)', br: 'bottom:' + y + ';right:' + x
        };
        return css + '.sui-dt{position:absolute;width:' + (w === 'auto' ? '35vw' : w) + ';' + (P2[pos] || P2.tr) + '}';
    }

    /* IMDb і Кінопошук для карток з TMDB (CUB їх дає сам, TMDB — ні): беремо зі свого сервера Каганця */
    var rateCache = {};
    function moreRates(root, m) {
        var line = root.find('.full-start-new__rate-line, .full-start__rate-line').first();
        if (!line.length) return;
        var has = function (k) { var r = line.find('.rate--' + k); return r.length && !r.hasClass('hide'); };
        if (has('imdb') && has('kp')) return;
        var tv = !!(m.name || m.first_air_date || m.number_of_seasons);
        var key = (tv ? 'tv' : 'mv') + m.id;
        var put = function (j) {
            if (!j) return;
            [['imdb', j.imdb], ['kp', j.kp]].forEach(function (x) {
                var v = parseFloat(x[1]);
                if (!(v > 0) || has(x[0])) return;
                line.find('.rate--' + x[0]).removeClass('hide').find('> div').eq(0).text(v >= 10 ? 10 : v.toFixed(1));
            });
            try { applyRateLogos(root); } catch (e) { }
        };
        if (rateCache[key]) return put(rateCache[key]);
        var x = new XMLHttpRequest();
        x.open('GET', 'https://kaganets.pp.ua/jm/ratings?id=' + m.id + '&tv=' + (tv ? 1 : 0), true);
        x.timeout = 20000;
        x.onload = function () { try { var j = JSON.parse(x.responseText); if (x.status === 200) { rateCache[key] = j; put(j); } } catch (e) { } };
        x.send();
    }

    function onFullLook(e) {
        var m = e.data && e.data.movie;
        if (!m || !m.id) return;
        var root = e.object && e.object.activity ? $(e.object.activity.render()) : $('.activity--active');
        applyLogo(root, m);
        applyUatorFull(root, m);
        applyXTitle(root);
        try { applyDt(root); } catch (er) { }
        try { applyRateLogos(root); } catch (e) { }
        [1500, 4000].forEach(function (t) { setTimeout(function () { try { applyRateLogos(root); } catch (e) { } }, t); });
        try { moreRates(root, m); } catch (e) { }
        if (on('studios')) tmdbFull(m, function (d) { applyStudios(root, m, d); });
    }

    /* ======================================================================
     * 3. СТИЛІ — підключення стилів сторонніх авторів з їхніх адрес.
     * Код стилів не копіюється: завантажується оригінальний плагін автора.
     * Одночасно активний лише один стиль; після зміни — перезапуск Lampa.
     * ==================================================================== */
    var STYLES_C = 'stylish_ui_styles';
    var STYLE_LIST = [
        { id: 'cardify', no: '3.1', name: 'Стиль Cardify', author: 'YCard Mod (lampalampa.free.nf)', url: 'http://lampalampa.free.nf/ycardmod.js', comp: 'cardify' },
        { id: 'obsidian', no: '3.2', name: 'Стиль Obsidian', author: '@levende', url: 'https://levende.github.io/lampa-plugins/obsidian.js', comp: 'obsidian_settings' },
        { id: 'appletv', no: '3.3', name: 'Стиль Apple TV', author: 'Applecation, @darkestclouds', url: 'https://darkestclouds.github.io/plugins/applecation/applecation.min.js', comp: 'applecation_settings' },
        { id: 'netflix', no: '3.4', name: 'Стиль Netflix', author: '@adambenhassen', url: 'https://adambenhassen.github.io/netflix.js', comp: 'netflix' },
        { id: 'matrix', no: '3.5', name: 'Стиль Матрікс', author: 'Каганець', url: 'https://crux1974.github.io/Lampa/matrix.js' }
    ];
    function styleById(id) { for (var i = 0; i < STYLE_LIST.length; i++) if (STYLE_LIST[i].id === id) return STYLE_LIST[i]; return null; }
    function activeStyle() { var s = styleById(styleId()); return s && styleUrl(s) ? s : null; }
    // У темі діє лише стиль, вибраний на цьому пристрої: спільний акаунт міг принести чужий
    function styleId() {
        if (!themeOn()) return S('style_active', '');
        try { return localStorage.getItem('kg_theme_style') || ''; } catch (e) { return ''; }
    }
    // ці стилі мають власну картку фільму — тема віддає картку їм; Netflix — окрема сторінка, картка лишається від теми
    function styleCard() { var a = activeStyle(); return !!(a && a.id !== 'netflix'); }
    function themeCard() { return themeOn() && !styleCard(); }
    function styleUrl(s) { return trim(S('style_url_' + s.id, '')) || s.url; }
    function styleIs(id) { var a = activeStyle(); return !!(a && a.id === id); }

    // Сторінка через https не може завантажити плагін з http-адреси (браузер блокує «змішаний вміст»)
    var HTTPS_MIRROR = { cardify: 'https://crux1974.github.io/Lampa/ycardmod.js' };
    function effectiveUrl(st) {
        var u = styleUrl(st);
        if (location.protocol === 'https:' && /^http:\/\//i.test(u)) u = HTTPS_MIRROR[st.id] || u.replace(/^http:/i, 'https:');
        return u;
    }
    /* ---- ТЕМИ: повністю інший інтерфейс (меню, головна, картка). Стиль працює і всередині теми. ---- */
    var THEME_LIST = [
        { id: 'kaganets', name: 'Тема Каганець', descr: 'Синьо-жовта: панель меню з вогником, банер на головній, картка з лого на весь екран', url: 'https://crux1974.github.io/Lampa/kaganets_theme.js' }
    ];
    // тема зберігається лише на цьому пристрої (не синхронізується акаунтом на інші телевізори)
    // за замовчуванням — Тема Каганець; «none» — людина свідомо вибрала стандартну Lampa або стиль
    function themeId() {
        try {
            var v = localStorage.getItem('kg_theme');
            if (v === 'none') return '';
            if (v) return v;
            var st = ''; try { st = S('style_active', '') || ''; } catch (e) { }
            return st ? '' : 'kaganets';      // на пристрої вже вибрано стиль — не чіпаємо
        } catch (e) { return ''; }
    }
    function activeTheme() { var id = themeId(); for (var i = 0; i < THEME_LIST.length; i++) if (THEME_LIST[i].id === id) return THEME_LIST[i]; return null; }
    function themeOn() { return !!activeTheme(); }
    function setTheme(id) {
        if (themeId() === (id || '')) return;
        try { localStorage.setItem('kg_theme', id || 'none'); } catch (e) { }
        if (id) { try { localStorage.setItem('kg_theme_style', S('style_active', '') || ''); } catch (e) { } } // вибраний стиль переходить у тему
        Lampa.Noty.show(id ? 'Тему увімкнено — перезапуск Lampa…' : 'Стандартна тема Lampa — перезапуск…');
        setTimeout(function () { try { window.location.reload(); } catch (e) { } }, 600);
    }
    (function loadTheme() {
        var th = activeTheme();
        if (!th || window.__kg_theme_loaded) return;
        window.__kg_theme_loaded = th.id;
        document.documentElement.className += ' kg-theme kg-theme-' + th.id + (styleCard() ? ' kg-styled' : '');
        var url = th.url + '?v=' + Math.floor(Date.now() / 6e5);
        try { var sc = document.createElement('script'); sc.src = url; (document.head || document.documentElement).appendChild(sc); } catch (e) { }
    })();
    window.__sui_style_state = 'none';
    // Завантаження активного стилю якомога раніше (до появи головної сторінки)
    (function loadStyle() {
        var st = activeStyle();
        if (!st || window.__sui_style_loaded) return;
        window.__sui_style_loaded = st.id;
        window.__sui_style_state = 'loading';
        document.documentElement.className += ' sui-style-' + st.id;
        try { if (document.body) document.body.classList.add('sui-style-' + st.id); } catch (e) { }
        var url = effectiveUrl(st);
        if (/crux1974\.github\.io/.test(url)) url += (url.indexOf('?') < 0 ? '?' : '&') + 'v=' + Math.floor(Date.now() / 6e5);
        window.__sui_style_url = url;
        try {
            var sc = document.createElement('script');
            sc.src = url;
            sc.onload = function () { window.__sui_style_state = 'ok'; };
            sc.onerror = function () { window.__sui_style_state = 'error'; console.log('SUI style: не вдалося завантажити', url); };
            (document.head || document.documentElement).appendChild(sc);
        } catch (e) { window.__sui_style_state = 'error'; }
    })();
    function openStyleSettings(st, back) {
        var stt = window.__sui_style_state;
        if (stt === 'error') return Lampa.Noty.show('Стиль не завантажився з адреси ' + window.__sui_style_url + '. Перевірте «Адреси плагінів»');
        if (stt === 'loading') return Lampa.Noty.show('Стиль ще завантажується, спробуйте за кілька секунд');
        try { Lampa.Settings.create(st.comp, { onBack: back }); }
        catch (e) { Lampa.Noty.show('Стиль завантажився, але його меню не знайдено'); }
    }

    function setStyle(id) {
        if ((styleId() || '') === (id || '')) return;
        // тему закріплюємо явно: без цього вона «за замовчуванням» вимкнулася б, щойно вибрано стиль
        if (themeOn()) { try { localStorage.setItem('kg_theme', themeId()); localStorage.setItem('kg_theme_style', id || ''); } catch (e) { } }
        setS('style_active', id);
        setS('style_just', id || '');
        Lampa.Noty.show(id ? 'Стиль змінено — перезапуск Lampa…' : 'Стиль вимкнено — перезапуск Lampa…');
        setTimeout(function () { try { window.location.reload(); } catch (e) { } }, 600);
    }
    function styleCss() {
        var id = 'sui-styles-css', el = document.getElementById(id);
        if (!el) { el = document.createElement('style'); el.id = id; document.head.appendChild(el); }
        // налаштування стилів відкриваються з «Стильного інтерфейсу», тож ховаємо їхні окремі пункти в корені налаштувань
        el.textContent = STYLE_LIST.filter(function (s) { return s.comp; }).map(function (s) {
            return '.settings-folder[data-component="' + s.comp + '"]';
        }).join(',') + '{display:none!important}';
    }


    /* ======================================================================
     * 4. РЕДАКТОР КНОПОК — порядок, видимість і підписи кнопок у повній картці
     * ==================================================================== */
    // «Редактор кнопок» прибрано: кнопками керує окремий плагін (buttons.js)
    function jget(k, d) { var v = S(k, null); if (v == null || v === '') return d; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (e) { return d; } } return v || d; }



    /* ======================================================================
     * 5. РОЗУМНИЙ ПОШУК — фільми за описом звичайними словами (Google Gemini + TMDB)
     * ==================================================================== */
    var AI = 'stylish_ui_ai';
    var AI_BASE = 'https://generativelanguage.googleapis.com/v1beta/';
    var AI_ICON = '<svg viewBox="0 0 24 24" fill="none"><circle cx="10" cy="10" r="6.5" stroke="currentColor" stroke-width="2.2"/><path d="M15 15l5.5 5.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M10 6.2l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z" fill="currentColor"/></svg>';
    function aiKey() { return trim(S('ai_key', '')); }
    /* Ключ Gemini з телефона: код на телевізорі → kaganets.pp.ua/jm/ai → ключ на сервері → телевізор забирає сам */
    function aiPhone() {
        var timer = null, box = $('<div style="padding:1em 1.2em;text-align:center"><div style="opacity:.6">Отримую код…</div></div>');
        var close = function () { clearInterval(timer); Lampa.Modal.close(); try { Lampa.Controller.toggle('settings_component'); } catch (e) { } };
        Lampa.Modal.open({ title: 'Ключ AI-пошуку', html: box, size: 'medium', onBack: close });
        var get = function (url, cb) {
            var x = new XMLHttpRequest(); x.open('GET', url, true); x.timeout = 15000;
            x.onload = function () { var d = {}; try { d = JSON.parse(x.responseText); } catch (e) { } cb(d); };
            x.onerror = x.ontimeout = function () { cb({}); }; x.send();
        };
        var id = 'all'; try { id = localStorage.getItem('srv_device_id') || 'all'; } catch (e) { }
        get('/jm/aipair', function (r) {
            if (!r.code) { box.html('<div>Сервер не відповів. Спробуйте пізніше.</div>'); return; }
            box.html('<div style="text-align:left;line-height:1.6;opacity:.9">1. На телефоні відкрийте <b>kaganets.pp.ua/jm/ai</b><br>2. Введіть код:</div>' +
                '<div style="font-size:4.2em;font-weight:900;letter-spacing:.18em;color:#8ab4ff;font-family:monospace;margin:.1em 0 .3em">' + r.code + '</div>' +
                '<div style="text-align:left;line-height:1.6;opacity:.9">3. Вставте свій ключ Gemini і натисніть «Зберегти».</div>' +
                '<div class="ai-ph-w" style="margin-top:1em;opacity:.6">Чекаю на ключ з телефона… Код дійсний 10 хвилин</div>' +
                '<div class="selector" style="display:inline-block;margin-top:1.1em;padding:.6em 1.4em;border-radius:.6em;background:rgba(255,255,255,.12)">Скасувати</div>');
            box.find('.selector').on('hover:enter click', close);
            try { Lampa.Controller.collectionSet(box); Lampa.Controller.collectionFocus(box.find('.selector')[0], box); } catch (e) { }
            var before = aiKey(), t0 = Date.now();
            timer = setInterval(function () {
                if (Date.now() - t0 > 600000) { clearInterval(timer); box.find('.ai-ph-w').text('Код застарів. Закрийте вікно і візьміть новий.'); return; }
                get('/jm/aikey?box_mac=' + encodeURIComponent(id), function (d) {
                    var k = (d && d.key || '').trim();
                    if (k && k !== before) {
                        clearInterval(timer);
                        Lampa.Storage.set('sui_ai_key', k);
                        box.html('<div style="font-size:1.5em;font-weight:700;margin:.3em 0">✓ Ключ збережено (…' + k.slice(-4) + ')</div>' +
                            '<div style="opacity:.8">Розумний пошук готовий до роботи</div>' +
                            '<div class="selector" style="display:inline-block;margin-top:1.1em;padding:.6em 1.4em;border-radius:.6em;background:rgba(255,255,255,.12)">Готово</div>');
                        box.find('.selector').on('hover:enter click', close);
                        try { Lampa.Controller.collectionSet(box); Lampa.Controller.collectionFocus(box.find('.selector')[0], box); } catch (e) { }
                    }
                });
            }, 3000);
        });
    }
    function postJSON(url, body, ok, fail) {
        var x = new XMLHttpRequest(), done = false;
        var tm = setTimeout(function () { if (!done) { done = true; try { x.abort(); } catch (e) { } fail(0, 'timeout'); } }, 25000);
        try {
            x.open('POST', url, true);
            x.setRequestHeader('Content-Type', 'application/json');
            x.onload = function () {
                if (done) return; done = true; clearTimeout(tm);
                var j = null; try { j = JSON.parse(x.responseText); } catch (e) { }
                if (x.status >= 200 && x.status < 300 && j) ok(j); else fail(x.status, (j && j.error && j.error.message) || x.statusText || '');
            };
            x.onerror = function () { if (!done) { done = true; clearTimeout(tm); fail(0, 'net'); } };
            x.send(JSON.stringify(body));
        } catch (e) { if (!done) { done = true; clearTimeout(tm); fail(0, 'err'); } }
    }
    // модель: назви в Google часто змінюються, тож за потреби беремо найкращу «flash» зі списку доступних
    function aiModels(cb) {
        var own = trim(S('ai_model', '')), auto = trim(S('ai_model_auto', ''));
        var list = [own, auto, 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter(function (x, i, a) { return x && a.indexOf(x) === i; });
        cb(list);
    }
    function aiDiscover(cb) {
        getJSON(AI_BASE + 'models?pageSize=200&key=' + encodeURIComponent(aiKey()), function (j) {
            var ms = ((j && j.models) || []).filter(function (m) {
                var n = String(m.name || '');
                return /flash|gemma/i.test(n) && !/image|tts|audio|live|embed|vision|thinking|robotics|computer/i.test(n) && (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0;
            }).map(function (m) { return String(m.name).replace(/^models\//, ''); });
            ms.sort(function (a, b) { var ga = /gemma/.test(a), gb = /gemma/.test(b), la = /lite/.test(a), lb = /lite/.test(b), pa = /preview|exp/.test(a), pb = /preview|exp/.test(b); return (ga - gb) || (lb - la) || (pa - pb) || (b > a ? 1 : -1); });
            cb(ms);
        }, function () { cb([]); });
    }
    function aiPrompt(q) {
        return 'You are a film and TV recommendation engine for a home media player. ' +
            'The user writes in Ukrainian, Russian, Polish or English. Request: «' + q + '».\n' +
            'Return ONLY JSON of the form {"items":[{"title":"original title","year":2014,"type":"movie"}]} — ' +
            'ALWAYS return 15 to 18 REAL, existing films or series, best match first — never fewer than 12. ' +
            'type is "movie" or "tv". If the user describes or names one specific film, put that film first and fill the rest with the most similar films. ' +
            'If the user asks for series, return only "tv". No comments, no markdown.';
    }
    // одна спроба однієї моделі; «думання» вимикаємо — для списку фільмів воно лише сповільнює
    function aiCall(model, q, ok, fail) {
        var url = AI_BASE + 'models/' + model + ':generateContent?key=' + encodeURIComponent(aiKey());
        var gemma = /gemma/i.test(model);
        var gc = { temperature: 0.6, maxOutputTokens: 2048 };
        if (!gemma) gc.responseMimeType = 'application/json';
        var think = !gemma ? (/2\.5/.test(model) ? { thinkingBudget: 0 } : { thinkingLevel: 'minimal' }) : null;
        var send = function (withThink) {
            var g = {}; for (var k in gc) g[k] = gc[k];
            if (withThink && think) g.thinkingConfig = think;
            postJSON(url, { contents: [{ role: 'user', parts: [{ text: aiPrompt(q) }] }], generationConfig: g }, function (j) {
                var txt = '';
                try { (j.candidates[0].content.parts || []).forEach(function (p) { if (p.text && !p.thought) txt += p.text; }); } catch (e) { }
                var arr = null;
                try { var m = txt.match(/\{[\s\S]*\}|\[[\s\S]*\]/); var o = JSON.parse(m ? m[0] : txt); arr = Array.isArray(o) ? o : o.items; } catch (e) { }
                if (!arr || !arr.length) return fail(0, 'empty');
                ok(arr);
            }, function (code, msg) {
                // модель не знає налаштування «думання» — повторюємо без нього
                if (withThink && think && code === 400 && /think/i.test(msg)) return send(false);
                fail(code, msg);
            });
        };
        send(true);
    }
    function aiAsk(q, ok, fail) {
        if (!aiKey()) return fail('Вкажіть ключ Gemini: Стильний інтерфейс → 4. Розумний пошук');
        aiModels(function (models) {
            var i = 0, discovered = false, retried = false, lastErr = '', finished = false, running = 0, t0 = Date.now();
            var tick = setInterval(function () { if (finished) return clearInterval(tick); if (!document.getElementById('sui-ai-status')) return; try { aiStatus(q, 'Питаю нейромережу Gemini… ' + Math.round((Date.now() - t0) / 1000) + ' с'); } catch (e) { } }, 1000);
            var finish = function (f, v) { if (finished) return; finished = true; clearInterval(tick); f(v); };
            var hardFail = function (m) { finish(fail, m); };
            var launch = function () {
                if (finished) return;
                // дві моделі одночасно — хто перший відповість, той і переміг
                while (running < 2 && i < models.length) one(models[i++]);
                if (running) return;
                if (!discovered) {
                    discovered = true;
                    return aiDiscover(function (list) {
                        list.forEach(function (m) { if (models.indexOf(m) < 0) models.push(m); });
                        if (i >= models.length) return hardFail(lastErr || 'Не вдалося отримати список моделей Gemini — перевірте ключ');
                        launch();
                    });
                }
                if (!retried && /503|500|429|перевантаж|timeout|не встиг/.test(lastErr)) {
                    retried = true; i = 0;
                    try { if (document.getElementById('sui-ai-status')) aiStatus(q, 'Сервери Gemini завантажені — пробую ще раз…'); } catch (e) { }
                    return setTimeout(launch, 3000);
                }
                hardFail(lastErr || 'Не знайдено доступної моделі Gemini');
            };
            var one = function (model) {
                running++;
                aiCall(model, q, function (arr) {
                    running--;
                    if (finished) return;
                    if (model !== S('ai_model_auto', '')) setS('ai_model_auto', model);
                    finish(ok, arr.slice(0, 24));
                }, function (code, msg) {
                    running--;
                    if (finished) return;
                    if (code === 400 && /api key|API_KEY/i.test(msg)) return hardFail('Ключ Gemini недійсний — перевірте його в налаштуваннях');
                    if (code === 403) return hardFail('Ключ Gemini не має доступу (' + msg + ')');
                    if (code === 503 || code === 500 || code === 502 || code === 504) lastErr = 'Сервери Gemini зараз перевантажені (' + code + ') — спробуйте за хвилину';
                    else if (code === 429) lastErr = 'Ліміт безкоштовних запитів Gemini вичерпано (429) — спробуйте пізніше';
                    else if (code === 0 && msg === 'timeout') lastErr = 'Gemini не встиг відповісти за 25 с';
                    else if (code === 0 && msg === 'empty') lastErr = 'Нейромережа не дала відповіді, спробуйте сформулювати інакше';
                    else if (code === 0) lastErr = 'Немає зв’язку з Gemini (' + msg + ')';
                    else if (code === 404 || code === 400) lastErr = lastErr || ('Модель ' + model + ' недоступна: ' + msg);
                    else lastErr = 'Помилка Gemini ' + code + (msg ? ': ' + msg : '');
                    launch();
                });
            };
            launch();
        });
    }
    // кожну назву знаходимо в TMDB; вигадані нейромережею фільми просто не потрапляють у список
    function tmdbFind(it, cb) {
        var tv = it.type === 'tv', t = trim(it.title || it.name || ''), y = parseInt(it.year, 10) || 0;
        if (!t) return cb(null);
        var path = (tv ? 'search/tv' : 'search/movie') + '?language=uk-UA&query=' + encodeURIComponent(t);
        var pick = function (j) {
            var r = (j && j.results) || [];
            if (y) { var exact = r.filter(function (x) { var d = parseInt(String(x.release_date || x.first_air_date || '').slice(0, 4), 10); return d && Math.abs(d - y) <= 1; }); if (exact.length) r = exact; }
            return r[0] || null;
        };
        getJSON(tmdbUrl(path), function (j) {
            var r = pick(j);
            if (r) return cb(r);
            getJSON(tmdbUrl('search/multi?language=uk-UA&query=' + encodeURIComponent(t)), function (j2) {
                var r2 = pick({ results: ((j2 && j2.results) || []).filter(function (x) { return x.media_type === 'movie' || x.media_type === 'tv'; }) });
                cb(r2);
            }, function () { cb(null); });
        }, function () { cb(null); });
    }
    // окремий маленький кеш: не більше 20 останніх запитів, щоб не забивати пам'ять телевізора
    function aiCacheSet(ck, res) {
        try {
            var all = Lampa.Storage.get('sui_ai', '{}');
            if (typeof all === 'string') all = JSON.parse(all || '{}');
            all = all || {};
            all[ck] = { t: Date.now(), v: res, ttl: 7 * 864e5 };
            var keys = Object.keys(all).sort(function (a, b) { return all[b].t - all[a].t; });
            keys.slice(20).forEach(function (k) { delete all[k]; });
            Lampa.Storage.set('sui_ai', all);
        } catch (e) { }
    }
    // видима панель «йде пошук»: ваш запит + поточний крок; зникає, коли є результати
    function aiStatus(q, step, err) {
        var el = document.getElementById('sui-ai-status');
        if (step === null) { if (el) el.parentNode.removeChild(el); return; }
        if (!el) { el = document.createElement('div'); el.id = 'sui-ai-status'; document.body.appendChild(el); }
        el.className = err ? 'is-err' : '';
        el.innerHTML = (err ? '' : '<div class="sui-ai-status__spin"></div>') +
            '<div class="sui-ai-status__q">🔎 «' + esc(q) + '»</div><div class="sui-ai-status__s">' + esc(step) + '</div>' +
            (err ? '<div class="sui-ai-status__h">Натисніть «Назад», щоб повернутися</div>' : '');
    }
    function aiCss() {
        if (document.getElementById('sui-ai-css')) return;
        var st = document.createElement('style'); st.id = 'sui-ai-css';
        st.textContent = '#sui-ai-status{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;max-width:80vw;min-width:22em;padding:1.6em 2em;border-radius:1em;background:rgba(20,22,30,.92);box-shadow:0 1em 3em rgba(0,0,0,.6);text-align:center;color:#fff;pointer-events:none}' +
            '#sui-ai-status.is-err{border:2px solid #ff6b5a}' +
            '.sui-ai-status__spin{width:2.6em;height:2.6em;margin:0 auto 1em;border-radius:50%;border:.3em solid rgba(255,255,255,.2);border-top-color:#fff;animation:suiAiSpin 1s linear infinite}' +
            '@keyframes suiAiSpin{to{transform:rotate(360deg)}}' +
            '.sui-ai-status__q{font-size:1.5em;font-weight:700;margin-bottom:.5em;word-break:break-word}' +
            '.sui-ai-status__s{font-size:1.1em;opacity:.85}' +
            '.sui-ai-status__h{font-size:.9em;opacity:.55;margin-top:.8em}' +
            '.sui-ai-page .category-full{display:flex;flex-wrap:wrap}';
        document.head.appendChild(st);
    }
    function aiSearch(q, ok, fail, quiet) {
        var ck = q.toLowerCase();
        var c = cacheGet('sui_ai', ck, 7 * 864e5);
        if (c && c.length) return ok(c);
        if (!quiet) aiStatus(q, 'Питаю нейромережу Gemini…');
        aiAsk(q, function (arr) {
            if (!quiet) aiStatus(q, 'Нейромережа запропонувала ' + arr.length + ' — шукаю постери в базі TMDB…');
            var out = new Array(arr.length), left = arr.length, k = 0, run = 0;
            var pump = function () {
                while (run < 4 && k < arr.length) (function (idx) {
                    run++;
                    tmdbFind(arr[idx], function (r) {
                        out[idx] = r; run--; left--;
                        if (!left) {
                            var seen = {}, res = [];
                            out.forEach(function (x) {
                                if (!x || !x.id) return;
                                var key = (x.name || x.first_air_date ? 'tv' : 'movie') + x.id;
                                if (seen[key]) return; seen[key] = true;
                                var o = { source: 'tmdb' };
                                ['id', 'title', 'name', 'original_title', 'original_name', 'poster_path', 'backdrop_path', 'release_date', 'first_air_date', 'vote_average', 'genre_ids', 'original_language', 'media_type'].forEach(function (f) { if (x[f] != null) o[f] = x[f]; });
                                res.push(o);
                            });
                            if (res.length) aiCacheSet(ck, res);
                            ok(res);
                        } else pump();
                    });
                })(k++);
            };
            pump();
        }, fail);
    }
    function aiHistory() { return jget('ai_hist', []); }
    function aiRemember(q) { var h = aiHistory().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); }); h.unshift(q); setS('ai_hist', h.slice(0, 12)); }
    function aiOpen(q) {
        q = trim(q);
        if (!q) return;
        aiRemember(q);
        Lampa.Activity.push({ url: '', title: '🔎 ' + q, component: 'sui_ai_results', source: 'tmdb', page: 1, sui_q: q });
    }
    function aiKbd() {
        var k = S('ai_kbd', 'auto');
        if (k === 'auto') k = (window.webOS || /web0s|webos/i.test(navigator.userAgent)) ? 'integrate' : '';
        return k;
    }
    function aiInput(kbd) {
        var back = function () { try { Lampa.Controller.toggle('content'); } catch (e) { } };
        var p = { title: 'Що хочете подивитися?', value: '', free: true, nosave: true };
        var k = kbd || aiKbd();
        if (k) p.keyboard = k;
        Lampa.Input.edit(p, function (v) {
            if (trim(v)) aiOpen(v); else back();
        });
    }
    // голосовий запит: браузерне розпізнавання → застосунок Android → системна клавіатура телевізора з мікрофоном
    var aiRec = null;
    function aiVoice() {
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (window.Android && Android.voiceStart) {
            try { window.voiceResult = function (t) { if (trim(t)) aiOpen(t); }; Android.voiceStart(); return; } catch (e) { }
        }
        if (SR) {
            try {
                if (aiRec) try { aiRec.abort(); } catch (e) { }
                aiRec = new SR();
                aiRec.lang = ({ uk: 'uk-UA', ru: 'ru-RU', en: 'en-US', pl: 'pl-PL' })[Lampa.Storage.get('language', 'uk')] || 'uk-UA';
                aiRec.continuous = false;
                aiRec.interimResults = false;
                var got = false;
                aiRec.onresult = function (ev) { var t = ''; try { t = ev.results[ev.resultIndex][0].transcript; } catch (e) { } got = true; if (trim(t)) { Lampa.Noty.show('🎤 ' + t); aiOpen(t); } };
                aiRec.onerror = function (ev) {
                    got = true;
                    if (ev && ev.error === 'not-allowed') Lampa.Noty.show('Немає доступу до мікрофона');
                    else if (ev && ev.error === 'no-speech') Lampa.Noty.show('Нічого не почуто — спробуйте ще');
                    else { Lampa.Noty.show('Голос недоступний — відкриваю клавіатуру з мікрофоном'); aiInput('integrate'); }
                };
                aiRec.onend = function () { if (!got) Lampa.Noty.show('Нічого не почуто — спробуйте ще'); };
                aiRec.start();
                Lampa.Noty.show('🎤 Говоріть…');
                return;
            } catch (e) { }
        }
        // телевізор LG / інші: системна клавіатура, на ній є мікрофон (або кнопка мікрофона на пульті Magic Remote)
        Lampa.Noty.show('Натисніть 🎤 на клавіатурі телевізора або кнопку мікрофона на пульті й скажіть запит');
        aiInput('integrate');
    }
    function aiStart() {
        if (!aiKey()) {
            Lampa.Noty.show('Спершу вкажіть ключ Gemini: Стильний інтерфейс → 4. Розумний пошук');
            return open(AI);
        }
        var h = aiHistory();
        Lampa.Select.show({
            title: 'Розумний пошук',
            items: [{ title: '🎤 Сказати голосом', voice: true }, { title: '✏️ Написати запит', fresh: true }]
                .concat(h.length ? [{ title: 'Останні запити', separator: true }] : [])
                .concat(h.map(function (x) { return { title: x, q: x }; })),
            onSelect: function (a) { if (a.voice) aiVoice(); else if (a.fresh) aiInput(); else if (a.q) aiOpen(a.q); },
            onBack: function () { try { Lampa.Controller.toggle('menu'); } catch (e) { } }
        });
    }
    function aiComponent(object) {
        var comp = new Lampa.InteractionCategory(object);
        var q = object.sui_q || '';
        comp.create = function () {
            var self = this, alive = true;
            aiCss();
            aiStatus(q, 'Починаю пошук…');
            var done = function () { alive = false; };
            var showErr = function (msg) {
                if (!alive) return; done();
                aiStatus(q, msg, true);
                setTimeout(function () { var el = document.getElementById('sui-ai-status'); if (el && el.className === 'is-err') aiStatus(q, null); }, 9000);
                try { self.empty(); } catch (e) { }
            };
            aiSearch(q, function (res) {
                if (!alive) return;
                if (!res.length) return showErr('Нічого не знайдено в базі TMDB — спробуйте описати інакше');
                done();
                aiStatus(q, null);
                try {
                    self.build({ results: res, page: 1, total_pages: 1 });
                    try { self.render().addClass('sui-ai-page').find('.category-full').addClass('mapping--grid cols--6'); } catch (e) { }
                    Lampa.Noty.show('Знайдено: ' + res.length);
                } catch (e) { console.log('SUI ai build', e); showErr('Помилка показу результатів: ' + (e && e.message)); }
            }, function (err) { showErr(err); });
        };
        var _destroy = comp.destroy;
        comp.destroy = function () { aiStatus(q, null); if (_destroy) return _destroy.apply(this, arguments); };
        comp.nextPageReuest = function (o, resolve, reject) { reject(); };
        return comp;
    }
    // вкладка «✨ Розумний» у стандартному пошуку Lampa (поруч із TMDB, CUB, Spider…)
    var aiSeq = 0;
    function aiSource() {
        var src = {
            title: '<span class="sui-tab-ic">' + AI_T + '</span>Розумний',
            search: function (params, oncomplite) {
                var q = trim(decodeURIComponent(params.query || ''));
                var my = ++aiSeq;
                src.params.nofound = 'Нічого не знайдено — опишіть інакше';
                if (!aiKey()) { src.params.nofound = 'Вкажіть ключ Gemini: Стильний інтерфейс → 4. Розумний пошук'; return oncomplite([]); }
                if (q.length < 4) return oncomplite([]);
                aiSearch(q, function (res) {
                    if (my !== aiSeq) return;   // поки шукали, запит змінився
                    aiRemember(q);
                    oncomplite(res.length ? [{ title: 'Розумний пошук: ' + q, results: res }] : []);
                }, function (err) {
                    if (my !== aiSeq) return;
                    src.params.nofound = err;
                    oncomplite([]);
                }, true);
            },
            onCancel: function () { aiSeq++; },
            params: { lazy: true, save: true, start_typing: 'Опишіть звичайними словами, що хочете подивитися: «комедія про собаку», «щось як Інтерстеллар»…' }
        };
        return src;
    }
    // кольорова лінза стандартного пошуку у верхній панелі
    // іконки в стилі «скляна плитка з неоновим світінням»: лінза+мікрофон, мікрофон, лінза з AI
    var LENS = '<svg class="sui-ic sui-lens" viewBox="0 0 64 64"><rect class="sui-ic-tile" x="1" y="1" width="62" height="62" rx="15" stroke-width="1.5"/><rect class="sui-ic-g sui-ic-mf" x="14.5" y="16" width="11" height="22" rx="5.5" stroke-width="2.6"/><path class="sui-ic-g" d="M10.65 29.64v1a9.35 9.35 0 0 0 18.7 0v-1" fill="none" stroke-width="2.6" stroke-linecap="round"/><path class="sui-ic-g" d="M20 39.1v4.84m-6.050000000000001 0h12.100000000000001" stroke-width="2.6" stroke-linecap="round"/><circle class="sui-ic-g sui-ic-glass" cx="38" cy="27" r="12" stroke-width="3"/><path class="sui-ic-g" d="M46.64 35.64l9.0 9.0" stroke-width="3.9000000000000004" stroke-linecap="round"/><path class="sui-ic-g" d="M31.5 27q6.5 -5.46 13 0q-6.5 5.46 -13 0z" fill="none" stroke-width="1.6"/><text class="sui-ic-t" x="38" y="29.16" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="6">AI</text></svg>';
    var MIC_T = '<svg class="sui-ic sui-mic" viewBox="0 0 64 64"><rect class="sui-ic-tile" x="1" y="1" width="62" height="62" rx="15" stroke-width="1.5"/><rect class="sui-ic-g sui-ic-mf" x="24.0" y="12" width="16" height="26" rx="8.0" stroke-width="3.2"/><path class="sui-ic-g" d="M18.4 28.12v1a13.6 13.6 0 0 0 27.2 0v-1" fill="none" stroke-width="3.2" stroke-linecap="round"/><path class="sui-ic-g" d="M32 41.88v5.72m-8.8 0h17.6" stroke-width="3.2" stroke-linecap="round"/></svg>';
    var AI_T = '<svg class="sui-ic sui-ai-ic" viewBox="0 0 64 64"><rect class="sui-ic-tile" x="1" y="1" width="62" height="62" rx="15" stroke-width="1.5"/><circle class="sui-ic-g sui-ic-glass" cx="28" cy="28" r="15" stroke-width="3.4"/><path class="sui-ic-g" d="M38.8 38.8l11.25 11.25" stroke-width="4.42" stroke-linecap="round"/><path class="sui-ic-g" d="M19.5 28q8.5 -7.14 17 0q-8.5 7.14 -17 0z" fill="none" stroke-width="1.6"/><text class="sui-ic-t" x="28" y="30.7" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="7.5">AI</text></svg>';
    var micRec = null;
    function srLang() { return ({ uk: 'uk-UA', ru: 'ru-RU', en: 'en-US', pl: 'pl-PL' })[Lampa.Storage.get('language', 'uk')] || 'uk-UA'; }
    function searchInput() { return $('.search .simple-keyboard-input, .simple-keyboard-input').first(); }
    function putSearch(t) {
        var inp = searchInput();
        if (inp.length) {
            inp.val(t);
            ['input', 'keyup', 'change'].forEach(function (n) { try { inp[0].dispatchEvent(new Event(n, { bubbles: true })); } catch (x) { } inp.trigger(n); });
            return;
        }
        try { Lampa.Search.close(); } catch (x) { }
        setTimeout(function () { try { Lampa.Search.open({ input: t }); } catch (x) { } }, 400);
    }
    // голос → рядок пошуку; повертає false, якщо браузер не вміє розпізнавати
    // телевізор (LG webOS, Samsung Tizen): голос — стандартний мікрофон Lampa / пульта, без розпізнавання браузера
    function onTV() {
        try { if (Lampa.Platform.is('webos') || Lampa.Platform.is('tizen') || Lampa.Platform.is('orsay')) return true; } catch (x) { }
        return /Web0S|webOS|Tizen|SMART-TV|SmartTV|NetCast/i.test(navigator.userAgent || '');
    }
    function inApp() { return /; wv\)|AlcopacUA|KaganetsUA/i.test(navigator.userAgent || ''); }
    /* Телевізор (LG, Samsung або Каганець на Android TV): голос — з телефона за кодом */
    function bigTv() { return onTV() || (inApp() && !/Mobile/i.test(navigator.userAgent || '')); }

    /* LG / Samsung: голос — мікрофоном на системній клавіатурі телевізора (вона вміє диктувати) */
    /* LG: голос працює сам — кнопка 🎤 на клавіатурі LG або мікрофон пульта пише текст у рядок, що в фокусі.
       Тому: системна клавіатура в пошуку + фокус у рядок пошуку, без жодних вікон зверху */
    function lgNativeKbd() {
        /* повертаємо клавіатуру Lampa, якщо її перемкнула попередня версія */
        try { if (onTV() && localStorage.getItem('kg_lg_kbd') === '1') { Lampa.Storage.set('keyboard_type', 'lampa'); localStorage.setItem('kg_lg_kbd', '0'); } } catch (e) { }
    }
    function focusSearch() {
        var inp = searchInput().filter(':visible').first();
        if (!inp.length) inp = $('.search input:visible, .search__input input, input:visible').first();
        if (inp.length) { try { inp[0].focus(); inp[0].click(); } catch (e) { } return true; }
        return false;
    }
    function tvVoice(cb) {
        // LG: мікрофон пульта закритий для застосунків — фраза приходить з телефона
        if (window.__kgSayShow) {
            if (cb === putSearch) { window.__kgSayShow(null); return; }
            window.__kgSayShow(cb); return;
        }
        lgNativeKbd();
        if (cb === putSearch) {
            if (!$('.search').is(':visible')) { try { Lampa.Search.open({ input: '' }); } catch (e) { } }
            return;
        }
        Lampa.Input.edit({ title: 'Скажіть або наберіть', value: '', free: true, nosave: true, keyboard: 'integrate' }, function (v) {
            v = trim(v || '');
            if (v) cb(v); else { try { Lampa.Controller.toggle('content'); } catch (e) { } }
        });
        [200, 600].forEach(function (ms) { setTimeout(function () { var x = $('input:visible').last(); if (x.length) try { x[0].focus(); x[0].click(); } catch (e) { } }, ms); });
    }
    window.__kgTvVoice = function (cb) { tvVoice(cb); };
    window.__kgBigTv = function () { return bigTv(); };
    function appVoice() { try { return !!(window.KgApp && KgApp.voice && (!KgApp.canVoice || KgApp.canVoice())); } catch (x) { return false; } }
    function aiDictate() {
        // застосунок «Каганець UA» 1.4.6+: системне розпізнавання Android
        if (appVoice()) {
            window.__kgVoice = function (t) {
                t = trim(t || '');
                if (!t) return;
                var inp = searchInput(); if (inp.length) inp.val(t); else $('.search__input').addClass('filled').text(t);
                putSearch(t);
            };
            window.__kgVoicePart = function (t) { t = trim(t || ''); if (!t) return; var inp = searchInput(); if (inp.length) inp.val(t); else $('.search__input').addClass('filled').text(t); };
            window.__kgVoiceReady = function () { Lampa.Noty.show('🎤 Говоріть…'); };
            window.__kgVoiceErr = function (e) {
                e = String(e || '');
                if (e === 'perm') Lampa.Noty.show('Дозвольте застосунку мікрофон (Налаштування телефону → Застосунки → Каганець UA → Дозволи)');
                else if (e === 'silent') Lampa.Noty.show('Мікрофон не дає звуку — на телевізорі потрібен пульт з мікрофоном (Bluetooth)');
                else if (e === '7' || e === '6') Lampa.Noty.show('Не розібрав — скажіть ще раз');
                else { var inp = searchInput(); if (inp.length) try { inp[0].focus(); } catch (x) { } }
            };
            try { KgApp.voice(srLang()); return true; } catch (x) { }
        }
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR || inApp() || onTV()) return false;   // у застосунку (WebView) розпізнавання не працює — без помилок, одразу клавіатура телефону
        var rec;
        try {
            if (micRec) { try { micRec.abort(); } catch (x) { } micRec = null; }
            rec = micRec = new SR();
            rec.lang = srLang(); rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
            rec.start();
        } catch (x) { return false; }
        Lampa.Noty.show('🎤 Говоріть…');
        var heard = '', sent = false, quiet = 0;
        var send = function () { if (sent || !heard) return; sent = true; putSearch(heard); };
        // довге речення: слухаємо, поки людина говорить; зупиняємось після 2 с тиші
        var hush = function () { clearTimeout(quiet); quiet = setTimeout(function () { try { rec.stop(); } catch (x) { } }, 2000); };
        hush(); clearTimeout(quiet); quiet = setTimeout(function () { try { rec.stop(); } catch (x) { } }, 8000);
        rec.onresult = function (ev) {
            var parts = [];
            try {
                for (var i = 0; i < ev.results.length; i++) {
                    var t = trim(ev.results[i][0].transcript || '');
                    if (!t) continue;
                    // Android інколи повторює вже сказане — лишаємо довший варіант
                    var last = parts[parts.length - 1], sofar = parts.join(' ').toLowerCase();
                    if (sofar && t.toLowerCase().indexOf(sofar) === 0) parts = [t];
                    else if (last && t.toLowerCase().indexOf(last.toLowerCase()) === 0) parts[parts.length - 1] = t;
                    else if (last && last.toLowerCase().indexOf(t.toLowerCase()) === 0) { }
                    else parts.push(t);
                }
            } catch (x) { }
            var all = trim(parts.join(' '));
            if (!all) return;
            heard = all;
            var inp = searchInput(); if (inp.length) inp.val(all); else $('.search__input').addClass('filled').text(all);
            hush();
        };
        rec.onerror = function (ev) {
            var er = ev && ev.error;
            if (er === 'not-allowed' || er === 'service-not-allowed' || er === 'network' || er === 'audio-capture') {
                // браузер/застосунок не дає розпізнавання — відкриваємо клавіатуру телефону: на ній є свій мікрофон
                sent = true;
                Lampa.Noty.show(onTV() ? 'Скажіть запит кнопкою мікрофона на пульті' : 'Натисніть 🎤 на клавіатурі телефону і скажіть запит');
                setTimeout(function () {
                    var inp = searchInput();
                    if (inp.length) { try { inp.removeAttr('disabled'); inp[0].focus(); inp.trigger('hover:enter'); } catch (x) { } }
                }, 150);
            }
            else if (er === 'no-speech' && !heard) Lampa.Noty.show('Нічого не почуто — натисніть ще раз');
        };
        // деякі телефони не позначають фразу завершеною — тоді беремо те, що почули
        rec.onend = function () { clearTimeout(quiet); if (micRec === rec) micRec = null; send(); };
        return true;
    }
    // натискання мікрофона в пошуку — наш надійний диктант (текст одразу в рядок, без «…», пошук запускається сам)
    function aiMicHook() {
        $('.simple-keyboard [data-skbtn="{mic}"], .simple-keyboard [data-skbtn="{MIC}"], .simple-keyboard-mic').each(function () {
            if (this.__suiMic) return; this.__suiMic = true;
            var el = this, last = 0;
            var go = function (e) {
                if (onTV()) return;   // на ТВ — стандартний мікрофон Lampa
                if (appVoice()) { e.stopImmediatePropagation(); e.preventDefault(); if (Date.now() - last < 800) return; last = Date.now(); aiDictate(); return; }
                if (!window.SpeechRecognition && !window.webkitSpeechRecognition) return;   // ТВ без розпізнавання — стандартний мікрофон Lampa
                if (inApp()) { e.stopImmediatePropagation(); e.preventDefault(); var inp = searchInput(); if (inp.length) { try { inp[0].focus(); } catch (x) { } } return; }
                e.stopImmediatePropagation(); e.preventDefault();
                if (Date.now() - last < 800) return; last = Date.now();
                aiDictate();
            };
            ['pointerdown', 'mousedown', 'touchstart', 'click'].forEach(function (n) { el.addEventListener(n, go, true); });
            $(el).on('hover:enter', function (e) { if (onTV()) return; if (appVoice() || window.SpeechRecognition || window.webkitSpeechRecognition) { e.stopImmediatePropagation(); if (Date.now() - last >= 800) { last = Date.now(); aiDictate(); } } });
            var ev = $._data(el, 'events'); if (ev && ev['hover:enter'] && ev['hover:enter'].length > 1) ev['hover:enter'].unshift(ev['hover:enter'].pop());
        });
    }
    function aiMicSkin() {
        if (S('ai_lens', true) === false) return;
        $('.simple-keyboard-mic').each(function () { var m = $(this); if (!m.find('.sui-mic').length) m.html(MIC_T); });
        aiMicHook();
        // клавіша мікрофона на клавіатурі Lampa (зліва в першому ряду)
        $('.simple-keyboard [data-skbtn="{mic}"], .simple-keyboard [data-skbtn="{MIC}"]').each(function () { var m = $(this); if (!m.find('.sui-mic').length) { m.addClass('sui-mic-key'); var sp = m.children('span'); (sp.length ? sp : m).html(MIC_T); } });
        aiMicHook();
    }
    function aiMicSearch() {
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        var ok = false;
        if (SR || appVoice()) ok = aiDictate();   // одразу, поки триває натискання — інакше браузер може не дати мікрофон
        try { Lampa.Search.open({ input: '' }); } catch (x) { }
        if (ok) return;
        if (onTV()) {
            // ТВ: відкрили пошук; вмикаємо мікрофон клавіатури Lampa, а якщо його немає — підказка про пульт
            setTimeout(function () {
                var m = $('.simple-keyboard-mic').first(), k = document.querySelector('.simple-keyboard [data-skbtn="{mic}"], .simple-keyboard [data-skbtn="{MIC}"]');
                if (m.length) m.trigger('hover:enter');
                else if (k) $(k).trigger('hover:enter');
                else Lampa.Noty.show('Скажіть запит кнопкою мікрофона на пульті або наберіть його');
            }, 400);
            return;
        }
        if (inApp()) {
            // застосунок на телефоні: тихо відкриваємо клавіатуру телефону — на ній свій мікрофон
            setTimeout(function () { var inp = searchInput(); if (inp.length) { try { inp[0].focus(); inp.trigger('hover:enter'); } catch (x) { } } }, 350);
            return;
        }
        // телевізор / браузер без розпізнавання: натискаємо мікрофон клавіатури Lampa
        setTimeout(function () {
            var m = $('.simple-keyboard-mic').first();
            if (m.length) m.trigger('hover:enter');
            else { var k = document.querySelector('.simple-keyboard [data-skbtn="{mic}"], .simple-keyboard [data-skbtn="{MIC}"]'); if (k) k.click(); }
        }, 350);
    }
    function aiLens() {
        var el = $('.head .open--search').first();
        if (!el.length) return;
        document.body.classList.toggle('sui-lens-on', S('ai_lens', true) !== false);
        if (S('ai_lens', true) === false) { var o = el.data('sui-orig'); if (o != null) { el.html(o).removeClass('sui-has-lens'); el.removeData('sui-orig'); } return; }
        aiMicSkin();
        if (!el[0].__suiVoice) {
            el[0].__suiVoice = true;
            // лінза зверху: одразу пошук + слухаємо голос (раніше за стандартний обробник Lampa)
            var fire = function (e) {
                if (S('ai_lens_voice', true) === false) return;
                e.stopImmediatePropagation(); e.preventDefault();
                if (el.data('sui-t') && Date.now() - el.data('sui-t') < 700) return;
                el.data('sui-t', Date.now());
                aiMicSearch();
            };
            el[0].addEventListener('click', fire, true);
            el.on('hover:enter', fire);
            var h = $._data(el[0], 'events') || {};
            if (h['hover:enter'] && h['hover:enter'].length > 1) h['hover:enter'].unshift(h['hover:enter'].pop());
        }
        if (el.find('.sui-lens').length) return;
        if (el.data('sui-orig') == null) el.data('sui-orig', el.html());
        el.html(LENS).addClass('sui-has-lens');
    }
    /* Повернення до результатів пошуку: вибрали картку в пошуку → подивились → «Назад» з картки → знову пошук з тим самим запитом */
    function aiBackToSearch() {
        if (window.__sui_back_search) return; window.__sui_back_search = true;
        var ret = null, lastQ = '';
        try {
            Lampa.Search.listener.follow('sources', function (e) {
                var src = e && e.sources;
                if (!src) return;
                // AI-вкладки (AI-асистент, Розумний) — першими, перед TMDB; перша відкривається одразу
                var _create = src.create;
                if (typeof _create === 'function' && S('ai_first', true) !== false) src.create = function () {
                    var self = this, _build = this.build, queue = [];
                    this.build = function (x) { queue.push(x); };
                    try { _create.apply(this, arguments); } catch (x) { }
                    this.build = _build;
                    var isAI = function (x) { return /AI|Розумн|асистент/i.test(String((x && x.title) || '').replace(/<[^>]*>/g, ' ')); };
                    var rank = function (x) { var t = String((x && x.title) || ''); return /Розумн/i.test(t) ? 0 : isAI(x) ? 1 : 2; };
                    queue.map(function (x, i) { return { x: x, i: i }; }).sort(function (p, q) { return (rank(p.x) - rank(q.x)) || (p.i - q.i); })
                        .forEach(function (o) { try { _build.call(self, o.x); } catch (x) { } });
                    try { var first = $(self.tabs()).find('.search-source').first(); if (first.length) first.trigger('hover:enter'); } catch (x) { }
                };
                var _search = src.search;
                if (typeof _search === 'function') src.search = function (q) { if (q != null) lastQ = String(q); return _search.apply(this, arguments); };
                if (src.listener) src.listener.follow('select', function () {
                    if (S('back_search', true) === false || !trim(lastQ)) return;
                    var tab = 0;
                    try { tab = Math.max(0, $('.search__sources .search-source').index($('.search__sources .search-source.active'))); } catch (x) { }
                    ret = { q: lastQ, tab: tab, prev: Lampa.Activity.active(), pushed: null, t: Date.now() };
                });
            });
            Lampa.Search.listener.follow('close', function () { setTimeout(function () { lastQ = ''; }, 0); });
            Lampa.Listener.follow('activity', function (e) {
                if (!ret || !e) return;
                if (e.type === 'start' && !ret.pushed && e.object !== ret.prev && Date.now() - ret.t < 15000) { ret.pushed = e.object; return; }
                if (e.type === 'archive' && ret.pushed && e.object === ret.prev) {
                    var r = ret; ret = null;
                    setTimeout(function () {
                        try {
                            Lampa.Search.open({ input: r.q });
                            setTimeout(function () { try { var t = $('.search__sources .search-source').eq(r.tab); if (t.length && !t.hasClass('active')) t.trigger('hover:enter'); } catch (x) { } }, 200);
                        } catch (x) { }
                    }, 60);
                }
            });
        } catch (e) { console.log('SUI back search', e); }
    }
    function aiInit() {
        try { Lampa.Component.add('sui_ai_results', aiComponent); } catch (e) { console.log('SUI ai', e); }
        try { if (Lampa.Search && Lampa.Search.addSource && !window.__sui_ai_src) { window.__sui_ai_src = aiSource(); Lampa.Search.addSource(window.__sui_ai_src); } } catch (e) { console.log('SUI ai source', e); }
        aiBackToSearch();
        // окремі кнопки більше не потрібні — усе в одній лінзі
        $('.menu .sui-ai-menu, .head .sui-ai-head').remove();
        aiLens();
        setTimeout(aiLens, 1500);
        try { if (Lampa.Search && Lampa.Search.listener) Lampa.Search.listener.follow('sources', function () { setTimeout(aiMicSkin, 50); }); } catch (e) { }
        new MutationObserver(function () { var m = document.querySelector('.simple-keyboard-mic, .simple-keyboard [data-skbtn="{mic}"], .simple-keyboard [data-skbtn="{MIC}"]'); if (m && (!m.querySelector('.sui-mic') || !m.__suiMic)) { aiMicSkin(); aiMicHook(); } }).observe(document.body, { childList: true, subtree: true });
        var st = document.createElement('style');
        // без стилю — прозорі неонові іконки без рамки; зі стилем — плитка в кольорах стилю
        st.textContent = '.sui-ic .sui-ic-tile{fill:var(--sui-ic-bg);stroke:var(--sui-ic-bd)}.sui-ic .sui-ic-g{stroke:var(--sui-ic-c);fill:none}.sui-ic .sui-ic-glass{fill:var(--sui-ic-glass)}.sui-ic .sui-ic-mf{fill:var(--sui-ic-mf)}.sui-ic .sui-ic-t{fill:var(--sui-ic-t)}.sui-ic{filter:var(--sui-ic-glow)}:root{--sui-ic-bg:rgba(255,255,255,.08);--sui-ic-bd:rgba(255,255,255,.7);--sui-ic-c:#ffffff;--sui-ic-t:#ffffff;--sui-ic-glass:transparent;--sui-ic-mf:rgba(255,255,255,.15);--sui-ic-glow:none}html:not([class*="sui-style-"]) .head .open--search.focus,html:not([class*="sui-style-"]) .head .open--search:hover,html:not([class*="sui-style-"]) .simple-keyboard-mic.focus{--sui-ic-bg:#ffffff;--sui-ic-bd:#ffffff;--sui-ic-c:#000000;--sui-ic-t:#000000;--sui-ic-mf:rgba(0,0,0,.1)}html.sui-style-cardify{--sui-ic-bg:#16304f;--sui-ic-bd:rgba(108,196,255,.5);--sui-ic-c:#8fdcff;--sui-ic-t:#d2f3ff;--sui-ic-glass:rgba(11,22,38,.55);--sui-ic-mf:rgba(143,220,255,.25);--sui-ic-glow:drop-shadow(0 0 .35em rgba(80,190,255,.7))}html.sui-style-obsidian{--sui-ic-bg:#0c0c12;--sui-ic-bd:rgba(160,130,255,.45);--sui-ic-c:#b7a4ff;--sui-ic-t:#e2dbff;--sui-ic-glass:rgba(0,0,0,.4);--sui-ic-mf:rgba(183,164,255,.2);--sui-ic-glow:drop-shadow(0 0 .3em rgba(150,120,255,.6))}html.sui-style-appletv{--sui-ic-bg:rgba(235,235,245,.22);--sui-ic-bd:rgba(255,255,255,.28);--sui-ic-c:#f5f5f7;--sui-ic-t:#ffffff;--sui-ic-glass:rgba(255,255,255,.1);--sui-ic-mf:rgba(255,255,255,.25);--sui-ic-glow:none}html.sui-style-netflix{--sui-ic-bg:#141414;--sui-ic-bd:rgba(229,9,20,.6);--sui-ic-c:#e50914;--sui-ic-t:#ffffff;--sui-ic-glass:rgba(0,0,0,.4);--sui-ic-mf:rgba(229,9,20,.2);--sui-ic-glow:drop-shadow(0 0 .25em rgba(229,9,20,.55))}' +
            '.head .open--search .sui-lens{width:2.2em;height:2.2em;display:block}' +
            '.head .open--search.sui-has-lens{background:none!important;padding:.15em!important}' +
            '.head .open--search.focus .sui-lens,.head .open--search:hover .sui-lens{transform:scale(1.12);filter:var(--sui-ic-glow) brightness(1.3)}' +
            'body.sui-lens-on .simple-keyboard-mic{background:none!important;box-shadow:none!important;padding:0!important;border-radius:22%!important;overflow:visible}' +
            'body.sui-lens-on .simple-keyboard-mic .sui-mic{width:100%;height:100%;display:block}' +
            'body.sui-lens-on .simple-keyboard-mic.focus .sui-mic{transform:scale(1.1);filter:var(--sui-ic-glow) brightness(1.3)}' +
            'body.sui-lens-on .simple-keyboard .sui-mic-key[style*="red"] .sui-mic{--sui-ic-c:#ff4d6d;--sui-ic-bd:#ff4d6d;animation:suiMicPulse 1s ease-in-out infinite}' +
            'body.sui-lens-on .simple-keyboard-mic.record .sui-mic{--sui-ic-c:#ff4d6d;animation:suiMicPulse 1s ease-in-out infinite}' +
            '@keyframes suiMicPulse{0%,100%{filter:drop-shadow(0 0 .3em rgba(255,70,110,.6))}50%{filter:drop-shadow(0 0 1em rgba(255,70,110,1))}}' +
            'body.sui-lens-on .simple-keyboard .sui-mic-key{background:none!important;box-shadow:none!important;padding:0!important}' +
            'body.sui-lens-on .simple-keyboard .sui-mic-key span{display:flex;align-items:center;justify-content:center;width:100%;height:100%}' +
            'body.sui-lens-on .simple-keyboard .sui-mic-key .sui-mic{width:1.9em;height:1.9em;max-width:100%;max-height:100%;display:block;flex:0 0 auto}' +
            'body.sui-lens-on .simple-keyboard .sui-mic-key.focus .sui-mic,body.sui-lens-on .simple-keyboard .sui-mic-key:hover .sui-mic{transform:scale(1.08);filter:var(--sui-ic-glow) brightness(1.3)}' +
            'html:not([class*="sui-style-"]) .simple-keyboard .sui-mic-key.focus{--sui-ic-bg:#ffffff;--sui-ic-bd:#ffffff;--sui-ic-c:#000000;--sui-ic-mf:rgba(0,0,0,.1)}' +
            '.sui-tab-ic{display:inline-block;width:1.35em;height:1.35em;vertical-align:-.3em;margin-right:.4em}.sui-tab-ic svg{width:100%;height:100%;display:block}';
        document.head.appendChild(st);
    }

    /* ---- пам'ять телевізора: кеші не повинні забивати localStorage ---- */
    var SUI_CACHES = ['sui_ai', 'sui_img', 'sui_full', 'sui_uat', 'sui_lang', 'sui_rt_cache', 'sui_tv_cache', 'sui_svc_cache'];
    var FOREIGN_CACHES = ['obsidian_quality_cache', 'obsidian_poster_cache', 'obsidian_episode_cache', 'title_cache_hybrid_v3', 'netflix_card_cache', 'applecation_ratings_cache'];
    function lsSize() { var n = 0; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } } catch (e) { } return n * 2; }
    function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' МБ' : Math.round(n / 1024) + ' КБ'; }
    function clearCaches(all) {
        SUI_CACHES.concat(all ? FOREIGN_CACHES : []).forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { } });
        try { for (var i = localStorage.length - 1; i >= 0; i--) { var k = localStorage.key(i); if (all && k && /^img_cache_v3_/.test(k)) localStorage.removeItem(k); } } catch (e) { }
    }
    // при старті: якщо пам'ять майже заповнена — чистимо свої кеші, щоб Lampa могла зберегти розширення й налаштування
    try { if (lsSize() > 3.5 * 1048576) clearCaches(false); } catch (e) { }

    /* ======================================================================
     * МЕНЮ
     * ==================================================================== */
    function open(id) { [RTS, LOGO, XT, BTNS, STUD, UAT, MINFO, 'stylish_ui_ai', 'stylish_ui_styles', 'stylish_ui_style_urls'].forEach(function (c) { Lampa.Template.add('settings_' + c, '<div></div>'); }); Lampa.Settings.create(id, { onBack: function () { Lampa.Settings.create(PARENT[id] || SUI); } }); }
    window.SUI_open = open;

    function sel(comp, key, title, desc, values, def) {
        Lampa.SettingsApi.addParam({ component: comp, param: { name: P + key, type: 'select', values: values, default: def }, field: { name: title, description: desc } });
    }
    function trg(comp, key, title, desc, def) {
        Lampa.SettingsApi.addParam({ component: comp, param: { name: P + key, type: 'trigger', default: def }, field: { name: title, description: desc } });
    }
    function inp(comp, key, title, desc) {
        Lampa.SettingsApi.addParam({ component: comp, param: { name: P + key, type: 'input', values: '', default: '', placeholder: '' }, field: { name: title, description: desc } });
    }
    function ttl(comp, name, text) { Lampa.SettingsApi.addParam({ component: comp, param: { name: P + name, type: 'title' }, field: { name: text } }); }
    function btn(comp, name, title, desc, fn) { Lampa.SettingsApi.addParam({ component: comp, param: { name: P + name, type: 'button' }, field: { name: title, description: desc }, onChange: fn }); }

    function sizes(list) { var o = {}; list.forEach(function (v) { o[v] = v; }); return o; }

    function addMenus() {
        [LOOK].forEach(function (c) { Lampa.Template.add('settings_' + c, '<div></div>'); });

        // ---- 13a / 14a: у кінці «Інформаційної панелі» ----
        var INFO = 'stylish_ui_info';
        if (!styleIs('obsidian')) {
        ttl(INFO, 'bot_head', 'Нижня інформаційна панель');
        trg(INFO, 'bot_panel', 'Увімкнути', 'Плашка внизу постера з роком, сезоном і рейтингом', false);
        sel(INFO, 'bot_style', 'Стиль', 'Вигляд бейджів на постері', { standard: 'Стандартний', glass: 'Скло (Apple)', neon: 'Неон' }, 'standard');
        sel(INFO, 'card_design', 'Тип дизайну карток', '', { classic: 'Класичний', square: 'Без заокруглень', shadow: 'З тінню', minimal: 'Мінімалістичний (без підпису)' }, 'classic');
        sel(INFO, 'bot_size', 'Розмір бейджів', '', sizes(['0.6em', '0.7em', '0.8em', '0.9em', '1em', '1.1em', '1.2em']), '0.8em');
        sel(INFO, 'bot_rate_pos', 'Позиція рейтингу', '', { br: 'Справа знизу', bl: 'Зліва знизу', tr: 'Справа зверху', tl: 'Зліва зверху' }, 'br');
        ttl(INFO, 'bot_badges_head', 'Наявність бейджів');
        trg(INFO, 'bot_year', 'Бейдж року', 'Рік виходу на постері', true);
        trg(INFO, 'bot_season', 'Бейдж сезону/серії', 'Для серіалів: S3 · E8 (якщо Lampa знає сезон)', true);
        trg(INFO, 'bot_rating', 'Бейдж рейтингу (TMDB)', 'Оцінка TMDB кольором', true);
        trg(INFO, 'native_vote', 'Рейтинги на картці', 'Стандартна оцінка Lampa на постері', true);
        } else ttl(INFO, 'bot_hidden', 'Бейджі на постерах малює «Стиль Obsidian» (розділ 3)');

        // ---- 2. Зовнішній вигляд (як у Yarik's Mod) ----
        [LOGO, XT, BTNS, STUD, UAT].forEach(function (c) { Lampa.Template.add('settings_' + c, '<div></div>'); });
        var SIZES = sizes(['0.5em', '0.6em', '0.7em', '0.8em', '0.9em', '1.0em', '1.1em', '1.2em', '1.3em', '1.4em', '1.5em', '1.7em', '2.0em', '2.5em', '3.0em', '3.5em', '4.0em', '5.0em', '6.0em']);
        var GAPS = sizes(['-2em', '-1.5em', '-1em', '-0.8em', '-0.5em', '-0.2em', '0px', '0.2em', '0.5em', '0.8em', '1.0em', '1.2em', '1.5em', '2.0em', '2.5em', '3.0em']);
        var MARG = sizes(['auto', '-3em', '-2.5em', '-2em', '-1.5em', '-1em', '-0.8em', '-0.5em', '-0.2em', '0px', '5px', '10px', '15px', '20px', '0.5em', '1em', '1.5em', '2em', '3em']); MARG.auto = 'Авто';
        var MLEFT = sizes(['0px', '5px', '10px', '15px', '20px', '30px', '40px', '50px', '0.5em', '1em', '1.5em', '2em', '2.5em', '3em', '4em', '5em', '6em', '8em', '10em', '15em', '20em', '5vw', '10vw', '15vw', '20vw', '25vw', '30vw', '40vw', '50vw']);
        var WIDTHS = sizes(['auto', '10vw', '15vw', '20vw', '25vw', '30vw', '35vw', '40vw', '50vw', '60vw', '70vw', '80vw', '90vw', '100vw']); WIDTHS.auto = 'Авто';
        var HEIGHTS = sizes(['auto', '5vh', '10vh', '15vh', '20vh', '25vh', '30vh', '40vh', '50vh', '60vh']); HEIGHTS.auto = 'Авто';
        var SAT1 = { '1': '100%', '0.75': '75%', '0.5': '50%', '0.25': '25%', '0': '0% (Ч/Б)' };
        var SATP = { '100%': '100% (Стандарт)', '75%': '75%', '50%': '50%', '25%': '25%', '0%': '0% (Ч/Б)' };
        var STYLES = { normal: 'Звичайний', apple: 'Apple Style (Розмиття)', apple_lite: 'Apple Lite (Без розмиття)' };
        var clear = function (store, txt) { return function () { Lampa.Storage.set(store, {}); Lampa.Noty.show(txt); }; };

        ttl(LOOK, 'look_head', 'Зовнішній вигляд');
        btn(LOOK, 'go_rates', 'Рейтинги', 'Іконки TMDB, IMDb, КП, CUB і кольорові оцінки', function () { open(RTS); });
        if (!styleIs('cardify')) trg(LOOK, 'full_poster', 'Постер у повній картці', 'Показувати постер зліва на сторінці фільму', true);
        if (!styleIs('cardify')) trg(LOOK, 'slogan', 'Приховування слогану', 'Прибрати короткі слогани під назвою', true);
        if (!styleIs('appletv')) {
            btn(LOOK, 'go_logo', 'Лого / Постер (Smart)', 'Заміна тексту назви на картинку', function () { open(LOGO); });
        } else ttl(LOOK, 'look_hidden_atv', 'Лого й студії малює «Стиль Apple TV» (розділ 3)');
        trg(LOOK, 'crown_4k', 'VIP-корона для 4K', 'Золота корона біля балансерів і джерел з якістю 4K', true);
        btn(LOOK, 'go_minfo', 'Інформація про фільм', 'Що показувати на сторінці фільму, в якому порядку і де', function () { open(MINFO); });
        btn(LOOK, 'go_btns', 'Кнопки карток', 'Зовнішній вигляд кнопок дій', function () { open(BTNS); });
        if (!styleIs('appletv')) btn(LOOK, 'go_studios', 'Лого студій', 'Відображення виробничих компаній', function () { open(STUD); });
        btn(LOOK, 'go_uator', 'Uator', 'Налаштування маркерів UA контенту', function () { open(UAT); });

        Lampa.Template.add('settings_' + MINFO, '<div></div>');
        ttl(MINFO, 'mi_head', 'Інформація про фільм');
        if (styleIs('appletv') || styleIs('cardify')) ttl(MINFO, 'mi_hidden', 'Зараз розміщення задає активний стиль (розділ 3) — ці налаштування не діють');
        trg(MINFO, 'mi_on', 'Власне розміщення', 'Увімкніть, щоб змінити порядок і вигляд блоків на сторінці фільму', false);
        sel(MINFO, 'mi_pos', 'Де стоїть блок інформації', 'Положення на екрані', { left: 'Зліва', center: 'По центру', right: 'Справа' }, 'left');
        sel(MINFO, 'mi_align', 'Вирівнювання тексту', '', { left: 'Зліва', center: 'По центру', right: 'Справа' }, 'left');
        sel(MINFO, 'mi_width', 'Ширина блоку', '', WIDTHS, 'auto');
        sel(MINFO, 'mi_gap', 'Відстань між рядками', '', sizes(['0px', '0.2em', '0.4em', '0.6em', '0.8em', '1em', '1.5em']), '0.4em');
        ttl(MINFO, 'mi_order_head', 'Порядок блоків');
        ttl(MINFO, 'mi_order_hint', '<span class="kg-mi-hint">' + ((function () { try { return Lampa.Platform.screen('mobile'); } catch (e) { return false; } })()
            ? 'Утримуйте рядок і тягніть угору чи вниз.<br>Коротке торкання — показати або сховати.'
            : 'Тримайте OK — взяти рядок, ▲ ▼ — пересунути, OK — поставити.<br>Коротке OK — показати або сховати.') + '</span>');
        miOrder().forEach(function (b) {
            Lampa.SettingsApi.addParam({
                component: MINFO, param: { name: P + 'miord_' + b.k, type: 'button' }, field: { name: b.n },
                onRender: function (item) { miRow(item, b); }, onChange: function () { miTap(b); }
            });
        });
        ttl(MINFO, 'dt_head', 'Детально (опис, дата, бюджет, країни)');
        if (styleIs('cardify') || styleIs('appletv')) ttl(MINFO, 'dt_hidden', 'Зі стилем Cardify / Apple TV опис показує сам стиль — перенесення вимкнене, щоб не дублювалось');
        sel(MINFO, 'dt_pos', 'Опис до фільму', 'Де показувати: внизу сторінки чи в будь-якому місці першого екрана', {
            bottom: 'Внизу сторінки (стандартно)', col: 'У колонці інформації (над кнопками)',
            tl: 'Зліва зверху', tc: 'По центру зверху', tr: 'Справа зверху',
            cl: 'Зліва по центру', cr: 'Справа по центру',
            bl: 'Зліва знизу', bc: 'По центру знизу', br: 'Справа знизу'
        }, 'bottom');
        sel(MINFO, 'dt_x', 'Відступ від краю (збоку)', '', MLEFT, '3em');
        sel(MINFO, 'dt_y', 'Відступ від краю (зверху / знизу)', '', sizes(['0px', '1em', '2em', '3em', '4em', '6em', '8em', '10em', '5vh', '10vh', '15vh', '20vh', '30vh']), '0px');
        sel(MINFO, 'dt_w', 'Ширина', '', sizes(['auto', '20vw', '25vw', '30vw', '35vw', '40vw', '45vw', '50vw', '60vw', '70vw', '90vw']), '35vw');
        sel(MINFO, 'dt_size', 'Розмір тексту', '', sizes(['0.7em', '0.8em', '0.9em', '1em', '1.1em', '1.2em', '1.4em']), '1em');
        sel(MINFO, 'dt_lines', 'Рядків опису', 'Решту можна прочитати внизу сторінки', { '3': '3', '4': '4', '6': '6', '8': '8', '12': '12', all: 'Увесь текст' }, '6');
        sel(MINFO, 'dt_bg', 'Підкладка', '', { dark: 'Темна', glass: 'Скло (розмиття)', none: 'Без підкладки' }, 'dark');
        trg(MINFO, 'dt_title', 'Заголовок «Детально»', '', true);
        trg(MINFO, 'dt_text', 'Опис', '', true);
        sel(MINFO, 'dt_meta', 'Дата релізу, бюджет, країни', 'Де показувати ці рядки', { buttons: styleIs('obsidian') ? 'Нижче, після прокрутки' : 'Під кнопками (Онлайн…)', panel: 'У блоці «Детально»' }, 'buttons');
        trg(MINFO, 'dt_date', 'Дата релізу', '', true);
        trg(MINFO, 'dt_budget', 'Бюджет', '', true);
        trg(MINFO, 'dt_country', 'Країни', '', true);
        trg(MINFO, 'dt_hide', 'Прибрати знизу після перенесення', 'Щоб опис не повторювався', true);

        btn(MINFO, 'mi_reset', 'Скинути як було', 'Стандартний порядок і вигляд', function () {
            setS('mi_on', false); setS('mi_pos', 'left'); setS('mi_align', 'left'); setS('mi_width', 'auto'); setS('mi_gap', '0.4em');
            MI_BLOCKS.forEach(function (b, i) { setS('mi_' + b.k, String(i + 1)); });
            setS('mi_order', '');
            setS('dt_pos', 'bottom');
            lookCss();
            Lampa.Noty.show('Розміщення скинуто');
            open(MINFO);
        });

        ttl(LOGO, 'logo_head', 'Лого / Постер (Smart)');
        trg(LOGO, 'logo', 'Увімкнути плагін', 'Відображати графічну назву', true);
        trg(LOGO, 'logo_debug', 'Діагностика лого', 'Показувати повідомлення, що відбувається з лого (для пошуку проблем)', false);
        trg(LOGO, 'logo_move', 'Перенести назву', 'Перемістити назву в лівий верхній кут (горизонтальні екрани)', false);
        trg(LOGO, 'logo_white', 'Автоматичне біле лого', 'Робити темне лого білим', true);
        sel(LOGO, 'logo_mode', 'Режим заміни', '', { '1': 'Текст (вимкнути картинку)', '0': 'Картинка (Лого/Постер)' }, '0');
        sel(LOGO, 'logo_type', 'Що показувати?', 'Логотип або постер фільму', { logo: 'Логотип (текстовий дизайн)', poster_ua: 'Вертикальний постер (UA -> EN)', poster_en: 'Вертикальний постер (Тільки EN)', backdrop_ua: 'Горизонтальний постер (UA -> EN)', backdrop_en: 'Горизонтальний постер (Тільки EN)' }, 'logo');
        sel(LOGO, 'logo_scale', 'Розмір логотипа', 'Зменшити або збільшити лого в повній картці', { '0.5': '50%', '0.6': '60%', '0.7': '70%', '0.8': '80%', '0.9': '90%', '1': '100% (звичайний)', '1.15': '115%', '1.3': '130%', '1.5': '150%', '1.75': '175%', '2': '200%' }, '1');
        sel(LOGO, 'logo_text_size', 'Розмір назви (текст)', "Якщо вибрано 'Текст'", SIZES, '3.0em');
        sel(LOGO, 'logo_lang', 'Мова логотипа', 'Пріоритет мови', { '': 'Як у Lampa', en: 'English', uk: 'Українська' }, 'uk');
        sel(LOGO, 'logo_quality', 'Якість TMDB', '', { w300: 'w300', w500: 'w500', w780: 'w780', original: 'Оригінал' }, 'original');
        sel(LOGO, 'logo_w', 'Обмеження по ширині (vw)', 'Відносно ширини екрану', WIDTHS, 'auto');
        sel(LOGO, 'logo_h', 'Обмеження по висоті (vh)', 'Відносно висоти екрану', HEIGHTS, '15vh');
        sel(LOGO, 'logo_mt', 'Відступ зверху (Перенос)', '', MARG, '0px');
        sel(LOGO, 'logo_ml', 'Відступ зліва (Завжди)', 'Діє і для перенесеного, і для звичайного лого', MLEFT, '0px');
        sel(LOGO, 'logo_mb', 'Відступ знизу (Перенос)', 'auto (за замовчуванням)', MARG, 'auto');
        sel(LOGO, 'logo_sat', 'Насиченість', '', SAT1, '1');
        btn(LOGO, 'logo_clear', 'Очистити кеш картинок', 'Очистити кеш плагіну', clear('sui_img', 'Кеш картинок очищено'));


        Lampa.Template.add('settings_' + RTS, '<div></div>');
        ttl(RTS, 'rt_head', 'Рейтинги');
        trg(RTS, 'rate_logos', 'Увімкнути', 'Іконки й кольорові оцінки замість стандартних плашок', true);
        sel(RTS, 'rt_size', 'Розмір', '', SIZES, '1.1em');
        sel(RTS, 'rt_gap', 'Відстань між рейтингами', '', GAPS, '0.5em');
        sel(RTS, 'rt_sat', 'Насиченість', '', SATP, '75%');

        ttl(BTNS, 'btns_head', 'Кнопки карток');
        sel(BTNS, 'btn_style', 'Стиль кнопок', 'Зовнішній вигляд кнопок плеєра, закладок тощо', { normal: 'Звичайний (Lampa)', apple: 'Apple Style (Розмиття)', apple_lite: 'Apple Lite (Без розмиття)' }, 'normal');
        sel(BTNS, 'btn_size', 'Розмір кнопок', 'Працює для Apple стилів', { '0.8em': '0.8em (Міні)', '0.9em': '0.9em (Дрібні)', '1em': '1em (Стандарт)', '1.1em': '1.1em (Більші)', '1.2em': '1.2em (Великі)', '1.4em': '1.4em (Гігантські)' }, '1em');
        if (!styleIs('cardify')) sel(BTNS, 'btn_mt', 'Відступ зверху (до кнопок)', 'Відстань між деталями фільму та кнопками', MARG, '1em');
        else ttl(BTNS, 'btn_mt_hidden', 'Відступ кнопок задає «Стиль Cardify» (розділ 3)');

        ttl(STUD, 'st_head', 'Лого студій');
        trg(STUD, 'studios', 'Увімкнути плагін', 'Відображати логотипи студій', true);
        sel(STUD, 'st_style', 'Стиль блоку', 'Зовнішній вигляд', STYLES, 'normal');
        trg(STUD, 'st_bg', 'Підложка', 'Напівпрозорий фон (не діє для Apple Style)', true);
        sel(STUD, 'st_size', 'Розмір лого', '', SIZES, '0.7em');
        sel(STUD, 'st_gap', 'Відступ між лого', '', GAPS, '0.2em');
        sel(STUD, 'st_ml', 'Відступ зліва', '', MLEFT, '0px');
        sel(STUD, 'st_sat', 'Насиченість', '', SAT1, '1');

        ttl(UAT, 'ua_head', 'Uator');
        trg(UAT, 'uator', 'Увімкнути плагін', 'Відображати значки торрентів', true);
        sel(UAT, 'ua_style', 'Стиль блоку', 'Тільки для повної сторінки фільму', STYLES, 'normal');
        sel(UAT, 'ua_gap', 'Відстань між значками', '', GAPS, '0.45em');
        sel(UAT, 'ua_ml', 'Відступ зліва', 'Тільки для повної сторінки', MLEFT, '0px');
        sel(UAT, 'ua_sat', 'Насиченість', '', SATP, '100%');
        sel(UAT, 'ua_size', 'Розмір значків', '', SIZES, '1.1em');
        sel(UAT, 'ua_look', 'Вигляд значків', '', { ymod: 'Як у ymod', 'new': 'Іконки (кольорові)', classic: 'Класичний' }, 'ymod');
        sel(UAT, 'ua_pos', 'Розміщення', 'Де показувати значки на сторінці фільму', { auto: 'Авто (Cardify — справа знизу, інші — лівий блок)', br: 'Справа, на рівні кнопок', status: 'В рядку зі статусом', tr: 'Справа зверху', rate: 'Лівий блок (під рейтингами)', buttons: 'Під кнопками' }, 'auto');


        // ---- 3. Стилі: вибір одним натисканням ----
        Lampa.Template.add('settings_' + STYLES_C, '<div></div>');
        Lampa.Template.add('settings_stylish_ui_style_urls', '<div></div>');
        var actSt = activeStyle(), mark = function (on) { return on ? '✓ ' : ''; };
        var actTh = activeTheme(), THEMES_C = 'stylish_ui_themes';
        Lampa.Template.add('settings_' + THEMES_C, '<div></div>');
        ttl(THEMES_C, 'themes_head', 'Теми — новий інтерфейс: меню, головна, картка фільму. Вмикається лише на цьому пристрої');
        btn(THEMES_C, 'theme_go_none', mark(!actTh) + 'Стандартна Lampa', !actTh ? 'Активна' : 'Звичайний інтерфейс Lampa. Lampa перезапуститься', function () {
            if (!actTh) return Lampa.Noty.show('Уже стандартна тема');
            setTheme('');
        });
        THEME_LIST.forEach(function (th) {
            var on = !!(actTh && actTh.id === th.id);
            btn(THEMES_C, 'theme_go_' + th.id, mark(on) + th.name, on ? 'Активна' : th.descr + '. Lampa перезапуститься', function () {
                if (on) return Lampa.Noty.show('Ця тема вже увімкнена');
                setTheme(th.id);
            });
        });
        ttl(STYLES_C, 'styles_head', 'Стилі — оформлення картки фільму й постерів' + (actTh ? '. Працюють разом з увімкненою темою: ' + actTh.name : ''));
        ttl(STYLES_C, 'styles_status', actSt ? 'Активний: ' + actSt.name : actTh ? 'Активний: без стилю (вигляд теми)' : 'Активний: без стилю (стандартна Lampa)');
        if (actSt && actSt.comp) btn(STYLES_C, 'style_settings', '⚙ Налаштування: ' + actSt.name, 'Власне меню активного стилю від автора', function () {
            openStyleSettings(actSt, function () { open(STYLES_C); });
        });
        btn(STYLES_C, 'style_go_none', mark(!actSt) + 'Без стилю', !actSt ? 'Активний' : (actTh ? 'Вигляд самої теми' : 'Стандартний вигляд Lampa') + '. Lampa перезапуститься', function () {
            if (!actSt) return Lampa.Noty.show('Уже без стилю');
            setStyle('');
        });
        STYLE_LIST.forEach(function (st) {
            var isOn = !!(actSt && actSt.id === st.id);
            btn(STYLES_C, 'style_go_' + st.id, mark(isOn) + st.name,
                isOn ? 'Активний · натисніть, щоб відкрити його налаштування' : 'Автор: ' + st.author + '. Натисніть, щоб увімкнути — Lampa перезапуститься',
                function () {
                    if (isOn) {
                        if (!st.comp) return Lampa.Noty.show('У цього стилю немає власних налаштувань');
                        openStyleSettings(st, function () { open(STYLES_C); });
                        return;
                    }
                    if (!styleUrl(st)) return Lampa.Noty.show('Немає адреси плагіна — вкажіть її в «Адреси плагінів»');
                    setStyle(st.id);
                });
        });
        btn(STYLES_C, 'style_urls', 'Адреси плагінів', 'Змінити адресу, якщо автор переніс плагін', function () { open('stylish_ui_style_urls'); });
        ttl('stylish_ui_style_urls', 'style_urls_head', 'Адреси плагінів');
        STYLE_LIST.forEach(function (st) {
            inp('stylish_ui_style_urls', 'style_url_' + st.id, st.name, st.url ? 'За замовчуванням: ' + st.url : 'Вкажіть адресу плагіна автора');
        });

        // ---- 4. Редактор кнопок ----
        // ---- 4. Розумний пошук ----
        Lampa.Template.add('settings_' + AI, '<div></div>');
        btn(SUI, 'go_ai', '4. Розумний пошук', 'Пошук фільмів за описом звичайними словами (нейромережа Gemini)', function () { open(AI); });
        ttl(AI, 'ai_head', 'Розумний пошук');
        trg(AI, 'ai_lens', 'Іконки лінзи й мікрофона (під стиль)', 'Розумний пошук — вкладка «✨ Розумний» у звичайному пошуку (лінза вгорі, там же мікрофон)', true);
        btn(AI, 'ai_go', '🔎 Шукати', 'Відкриває пошук — вкладка «✨ Розумний». Наприклад: «комедія про собаку»', function () { try { Lampa.Search.open(); } catch (e) { aiStart(); } });
        trg(AI, 'ai_lens_voice', 'Лінза зверху — одразу голосом', 'Натиснув лінзу — відкривається пошук і можна говорити', true);
        trg(AI, 'ai_first', 'AI-пошук — першими вкладками', 'AI-асистент і Розумний перед TMDB', true);
        trg(AI, 'back_search', 'Після перегляду — назад до пошуку', 'Вибрали фільм у пошуку → «Назад» з картки повертає до результатів', true);
        inp(AI, 'ai_key', 'Ключ Gemini API', aiKey() ? 'Ключ вказано (…' + aiKey().slice(-4) + ')' : 'Безкоштовний ключ з aistudio.google.com → Get API key');
        btn(AI, 'ai_phone', '📱 Ввести ключ з телефона', 'Телевізор покаже код — ключ вставляєте на телефоні: kaganets.pp.ua/jm/ai', aiPhone);
        btn(AI, 'ai_test', 'Перевірити ключ', 'Тестовий запит до нейромережі', function () {
            Lampa.Noty.show('Перевіряю…');
            aiAsk('one famous sci-fi movie', function (a) { aiStatus('', null); Lampa.Noty.show('Ключ працює ✓ модель: ' + S('ai_model_auto', '')); }, function (e) { aiStatus('', null); Lampa.Noty.show(e); });
        });
        sel(AI, 'ai_kbd', 'Клавіатура', 'Системна клавіатура телевізора має мікрофон для голосового вводу', { auto: 'Авто (на LG — системна)', integrate: 'Системна (з мікрофоном)', lampa: 'Вбудована Lampa' }, 'auto');
        inp(AI, 'ai_model', 'Модель (необов’язково)', 'Порожньо — підбирається автоматично' + (S('ai_model_auto', '') ? ' (зараз: ' + S('ai_model_auto', '') + ')' : ''));
        btn(AI, 'ai_clear', 'Очистити історію запитів', '', function () { setS('ai_hist', []); Lampa.Storage.set('sui_ai', {}); Lampa.Noty.show('Історію очищено'); });

        // ---- пам'ять ----
        // додається останнім пунктом меню — після «5» і «6» (їх реєструють модулі нижче)
        var memDone = false;
        window.__suiMemClear = function () {
            if (memDone) return; memDone = true;
            btn(SUI, 'mem_clear', 'Очистити кеш (пам’ять: ' + kb(lsSize()) + ')', 'Кеші постерів, лого, Uator і стилів. Розширення й налаштування не зачіпаються. Допомагає, коли Lampa не зберігає додані плагіни', function () {
                var before = lsSize(); clearCaches(true);
                Lampa.Noty.show('Звільнено ' + kb(before - lsSize()) + ' — тепер додайте плагін ще раз');
            });
        };
        setTimeout(function () { window.__suiMemClear(); }, 3000);
    }

    function start() {
        try { lgNativeKbd(); } catch (e) { }
        if (S('ua_pos_v2', false) !== true) { setS('ua_pos', 'br'); setS('ua_pos_v2', true); }
        if (S('ua_pos_v4', false) !== true) { setS('ua_pos', 'auto'); setS('ua_pos_v4', true); }
        if (S('ua_look_v3', false) !== true) { setS('ua_look', 'ymod'); setS('ua_look_v3', true); }
        addMenus();
        lookCss();
        styleCss();
        setS('style_just', '');
        watchCards();
        watchCrown();
        try { aiInit(); } catch (e) { console.log('SUI ai', e); }
        Lampa.Listener.follow('full', function (e) {
            if (e.type !== 'complite') return;
            try { onFullLook(e); } catch (er) { console.log('SUI look', er); }
        });
        Lampa.Storage.listener.follow('change', function (e) {
            var n = String(e.name || '');
            if (n.indexOf(P) !== 0) return;
            lookCss();
            if (/^sui_dt_/.test(n) && dtLast) { try { applyDt(dtLast); } catch (er) { } }
            if (/^sui_(bot_|native_vote|uator)/.test(n)) refreshCards();
            if (n === 'sui_ai_lens') aiLens();
        });
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();

/* ===== SUI3 MODULES (зібрано tools_build_stylish.py) ===== */
/* ==========================================================================
 * Стильний інтерфейс 3.0 — розділ «5. Постери й серіали»
 * (колишній окремий плагін «Стильний інтерфейс» 1.9: мітки на постерах,
 * Мітки на постерах, дані серіалів (сезон/серія, наступний вихід, статус),
 * великий годинник у шапці, повноекранна картка фільму.
 * Встановлення: Налаштування → Розширення → Додати плагін → URL до цього файлу.
 */
(function () {
    'use strict';

    if (window.lampa_style_plugin) return;
    window.lampa_style_plugin = true;

    var ID = 'lampa_style';
    var VERSION = '1.9.2';

    /* ------------------------------------------------------------------ */
    /*  Переклади                                                          */
    /* ------------------------------------------------------------------ */

    var UA = {
        ls_title:            'Стильний інтерфейс',
        ls_enabled:          'Увімкнути плагін',
        ls_enabled_descr:    'Застосувати новий вигляд до всього інтерфейсу',
        ls_accent:           'Колір акценту',
        ls_badges:           'Мітки на постерах',
        ls_badges_descr:     'Рейтинг, якість, рік, тип і країна — кольорова панель на постері',
        ls_style:            'Стиль міток',
        ls_style_panel:      'Панель Obsidian',
        ls_style_neon:       'Неонова панель',
        ls_style_appletv:    'Панель Apple TV',
        ls_style_gold:       'Кінотеатр (чорне із золотом)',
        ls_font:             'Шрифт міток',
        ls_font_auto:        'Як у стилі',
        ls_font_system:      'Як у Lampa',
        ls_style_minimal:    'Мінімалістичний',
        ls_style_color:      'Кольорові плашки',
        ls_country_view:     'Країна виробник',
        ls_country_text:     'Відображати текстом',
        ls_country_flag:     'Відображати прапорцем',
        ls_audio:            'Звукові доріжки на постері',
        ls_audio_descr:      'EN, UA, PL. Інші мови показуються як EN',
        ls_audio_view:       'Вигляд звукових доріжок',
        ls_audio_view_color: 'Кольорові мітки',
        ls_audio_view_flag:  'Прапорці',
        ls_audio_pos:        'Розташування звукових доріжок',
        ls_audio_pos_left:   'Лівий верхній кут',
        ls_audio_pos_right:  'Правий верхній кут',
        ls_audio_src:        'Звідки брати доріжки',
        ls_audio_src_auto:   'Автоматично (ваш парсер + резервний)',
        ls_audio_src_tmdb:   'Лише мова оригіналу (TMDB)',
        ls_audio_src_parser: 'Лише ваш парсер (Lampac / Jackett)',
        ls_audio_fallback:   'Резервний парсер',
        ls_audio_fallback_d: 'Використовується, якщо ваш парсер не налаштований або не відповідає',
        ls_audio_test:       'Перевірити пошук доріжок',
        ls_audio_test_run:   'Перевіряю парсер…',
        ls_audio_test_ok:    'Парсер працює: {url}. Знайдено роздач: {n}. Доріжки: {langs}',
        ls_audio_test_fail:  'Жоден парсер не відповів. Перевірте адресу парсера',
        ls_pl_dub:           'Польський дубляж (dubbingpedia.pl)',
        ls_pl_dub_d:         'Перевіряти, чи є польський дубляж, у базі dubbingpedia.pl',
        ls_pl_jackett:       'Польський Jackett: адреса',
        ls_pl_jackett_d:     'Ваш Jackett із польськими трекерами, наприклад http://192.168.1.10:9117',
        ls_pl_jackett_key:   'Польський Jackett: API-ключ',
        ls_test_noanswer:    'не відповідає',
        ls_pl_jackett_short: 'польський Jackett',
        ls_version:          'Версія плагіна',
        ls_layout:           'Порядок редагування категорій',
        ls_layout_open_d:    'Розміщення кожної категорії на постері',
        ls_layout_reset:     'Скинути розміщення',
        ls_layout_reset_ok:  'Розміщення скинуто до стилю',
        ls_layout_hint:      'Розміщення на постері',
        ls_pos_auto:         'Як у стилі',
        ls_pos_tr:           'Справа зверху',
        ls_pos_br:           'Справа знизу',
        ls_pos_tc:           'По центру зверху',
        ls_pos_bc:           'По центру знизу',
        ls_pos_tl:           'Зліва зверху',
        ls_pos_bl:           'Зліва знизу',
        ls_pos_off:          'Приховати',
        ls_pos_ml:           'Зліва по центру',
        ls_pos_mr:           'Справа по центру',
        ls_ord:              'порядок',
        ls_el_type:          'Тип (фільм / серіал / TV)',
        ls_el_vote:          'Рейтинг',
        ls_el_quality:       'Якість',
        ls_el_year:          'Рік',
        ls_el_country:       'Країна',
        ls_el_audio:         'Звукові доріжки',
        ls_el_ep:            'Сезон і серія',
        ls_el_info:          'Наступна серія / статус',
        ls_torrent_flags:    'Прапорці доріжок у торентах',
        ls_torrent_flags_d:  'Показувати EN, UA, PL прапорцями в списку роздач',
        ls_plp:              'Роздачі з польською',
        ls_plp_up:           'Показувати першими',
        ls_plp_only:         'Показувати лише їх',
        ls_plp_off:          'Як у Lampa',
        ls_plp_none:         'Роздач із польською доріжкою не знайдено — показано всі',
        ls_series:           'Дані серіалів на постерах',
        ls_series_descr:     'Остання серія, дата наступної, статус (запит до TMDB)',
        ls_clock:            'Годинник у шапці',
        ls_clock_big:        'Великий + дата',
        ls_clock_accent:     'Великий, хвилини кольором',
        ls_clock_native:     'Стандартний',
        ls_full_bg:          'Повноекранний фон у картці',
        ls_full_poster:      'Постер у картці',
        ls_full_round:       'Круглі кнопки в картці',
        ls_clear_cache:      'Очистити кеш серіалів',
        ls_cache_cleared:    'Кеш очищено',

        ls_type_tv:          'Серіал',
        ls_type_movie:       'Фільм',
        ls_type_show:        'TV',
        ls_today:            'Сьогодні',
        ls_tomorrow:         'Завтра',
        ls_in_days:          'Через {n} дн',
        ls_status_returning: 'Триває',
        ls_status_ended:     'Завершено',
        ls_status_canceled:  'Скасовано',
        ls_status_planned:   'Заплановано',

        c_teal: 'Бірюзовий', c_orange: 'Помаранчевий', c_purple: 'Фіолетовий',
        c_blue: 'Синій', c_red: 'Червоний', c_green: 'Зелений'
    };

    var MONTHS = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
    var WEEKDAYS = ['Неділя','Понеділок','Вівторок','Середа','Четвер','П\'ятниця','Субота'];

    function t(key) {
        return UA[key] || key;
    }

    /* ------------------------------------------------------------------ */
    /*  Налаштування                                                       */
    /* ------------------------------------------------------------------ */

    var ACCENTS = {
        teal:   '#2bb3a3',
        orange: '#ff9f1a',
        purple: '#9b5cf6',
        blue:   '#3b8cff',
        red:    '#ff4b55',
        green:  '#22c55e'
    };

    function opt(name) {
        return Lampa.Storage.field(ID + '_' + name);
    }

    function openMain() {
        Lampa.Settings.create(ID, { onBack: function () { Lampa.Settings.create('stylish_ui'); } });
    }

    /* тема «Стильного інтерфейсу» (Cardify, Obsidian, Apple TV, Netflix) */
    function suiTheme() {
        // у темі діє стиль, вибраний на цьому пристрої
        try { var th = localStorage.getItem('kg_theme'); return String((th && th !== 'none' ? localStorage.getItem('kg_theme_style') : Lampa.Storage.get('sui_style_active', '')) || ''); } catch (e) { return ''; }
    }
    var THEME_BADGES = { cardify: 'neon', obsidian: 'panel', appletv: 'appletv', netflix: 'color' };

    function addSettings() {
        // підменю всередині «Стильний інтерфейс 3.0» — у корені налаштувань окремого пункту немає
        Lampa.Template.add('settings_' + ID, '<div></div>');
        Lampa.SettingsApi.addParam({
            component: 'stylish_ui',
            param: { name: 'sui_go_posters', type: 'button' },
            field: { name: '5. Постери й серіали', description: 'Мітки на постерах, контраст, доріжки, дані серіалів, годинник' },
            onChange: openMain
        });
        if (0) Lampa.SettingsApi.addComponent({
            component: ID,
            name: t('ls_title'),
            icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2.5" y="3.5" width="19" height="13" rx="2.5" stroke="currentColor" stroke-width="2"/><path d="M8 20.5h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="10" r="2" fill="currentColor"/><path d="M12 8h6M12 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        });

        function trigger(name, def, title, descr) {
            Lampa.SettingsApi.addParam({
                component: ID,
                param: { name: ID + '_' + name, type: 'trigger', 'default': def },
                field: { name: t(title), description: descr ? t(descr) : '' },
                onChange: apply
            });
        }

        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_version', type: 'title' },
            field: { name: t('ls_version') + ' ' + VERSION }
        });

        trigger('enabled', true, 'ls_enabled', 'ls_enabled_descr');

        Lampa.SettingsApi.addParam({
            component: ID,
            param: {
                name: ID + '_accent',
                type: 'select',
                values: { teal: t('c_teal'), orange: t('c_orange'), purple: t('c_purple'), blue: t('c_blue'), red: t('c_red'), green: t('c_green') },
                'default': 'teal'
            },
            field: { name: t('ls_accent') },
            onChange: apply
        });

        trigger('badges', true, 'ls_badges', 'ls_badges_descr');
        Lampa.SettingsApi.addParam({
            component: ID,
            param: {
                name: ID + '_style',
                type: 'select',
                values: { spark: 'Кулі (літери падають, кулі влучають у постер)', tablo: 'Табло (перекидні літери, 3D)', bolt: 'Блискавка (3D-бруски)', neon: t('ls_style_neon'), color: t('ls_style_color') },
                'default': 'tablo'
            },
            field: { name: t('ls_style'), description: suiTheme() === 'obsidian' ? 'З темою Obsidian: тема сама показує тип, рейтинг, якість, рік і серії — наші мітки (країна, доріжки, статус) стоять справа вгорі й не накладаються' : '' },
            onChange: function () { apply(); redecorate(); }
        });

        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_tablo_anim', type: 'trigger', 'default': true },
            field: { name: 'Анімація міток', description: 'Для стилів «Кулі», «Табло», «Блискавка»: анімація один раз, коли картка з’являється на екрані' },
            onChange: function () { redecorate(); }
        });


        Lampa.SettingsApi.addParam({
            component: ID,
            param: {
                name: ID + '_contrast',
                type: 'select',
                values: { smart: 'Розумний (під яскравість постера)', high: 'Завжди високий', soft: 'М\'який (як раніше)' },
                'default': 'smart'
            },
            field: { name: 'Контраст міток', description: 'Розумний: на світлих постерах мітки темніші, на темних — зі світлою обвідкою' },
            onChange: function () { apply(); redecorate(); }
        });

        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_layout_open', type: 'button' },
            field: { name: t('ls_layout'), description: t('ls_layout_open_d') },
            onChange: openLayout
        });

        var fontValues = { auto: t('ls_font_auto'), system: t('ls_font_system') };
        for (var fk in FONTS) fontValues[fk] = FONTS[fk].family;

        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_font', type: 'select', values: fontValues, 'default': 'auto' },
            field: { name: t('ls_font') },
            onChange: function () { apply(); redecorate(); }
        });

        Lampa.SettingsApi.addParam({
            component: ID,
            param: {
                name: ID + '_country_view',
                type: 'select',
                values: { text: t('ls_country_text'), flag: t('ls_country_flag') },
                // старий перемикач «Прапорці країн» вимкнений → текст
                'default': Lampa.Storage.get(ID + '_flags', true) === false || Lampa.Storage.get(ID + '_flags', true) === 'false' ? 'text' : 'flag'
            },
            field: { name: t('ls_country_view') },
            onChange: redecorate
        });
        trigger('series', true, 'ls_series', 'ls_series_descr');

        trigger('audio', true, 'ls_audio', 'ls_audio_descr');

        function select(name, values, def, title) {
            Lampa.SettingsApi.addParam({
                component: ID,
                param: { name: ID + '_' + name, type: 'select', values: values, 'default': def },
                field: { name: t(title) },
                onChange: function () { redecorate(); }
            });
        }

        select('audio_view', { color: t('ls_audio_view_color'), flag: t('ls_audio_view_flag') }, 'color', 'ls_audio_view');
        select('audio_src', { auto: t('ls_audio_src_auto'), tmdb: t('ls_audio_src_tmdb'), parser: t('ls_audio_src_parser') }, 'auto', 'ls_audio_src');

        Lampa.SettingsApi.addParam({
            component: ID,
            param: {
                name: ID + '_audio_fallback',
                type: 'select',
                values: { 'jac-red.ru': 'jac-red.ru', 'jac.red': 'jac.red', none: '—' },
                'default': 'jac-red.ru'
            },
            field: { name: t('ls_audio_fallback'), description: t('ls_audio_fallback_d') },
            onChange: function () { resetAudio(); redecorate(); }
        });

        trigger('pl_dub', true, 'ls_pl_dub', 'ls_pl_dub_d');

        Lampa.SettingsApi.addParam({
            component: ID,
            param: {
                name: ID + '_pl_priority',
                type: 'select',
                values: { up: t('ls_plp_up'), only: t('ls_plp_only'), off: t('ls_plp_off') },
                'default': 'up'
            },
            field: { name: t('ls_plp') }
        });


        function input(name, title, descr, placeholder) {
            Lampa.SettingsApi.addParam({
                component: ID,
                param: { name: ID + '_' + name, type: 'input', values: '', 'default': '', placeholder: placeholder || '' },
                field: { name: t(title), description: descr ? t(descr) : '' },
                onChange: function () { resetAudio(); redecorate(); }
            });
        }


        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_audio_test', type: 'button' },
            field: { name: t('ls_audio_test') },
            onChange: testParser
        });

        Lampa.SettingsApi.addParam({
            component: ID,
            param: {
                name: ID + '_clock',
                type: 'select',
                values: { big: t('ls_clock_big'), accent: t('ls_clock_accent'), native: t('ls_clock_native') },
                'default': 'big'
            },
            field: { name: t('ls_clock') },
            onChange: apply
        });

        // картку фільму оформлює тема (Cardify тощо) — свої налаштування картки лише без теми
        if (!suiTheme()) {
            trigger('full_bg', true, 'ls_full_bg');
            trigger('full_poster', true, 'ls_full_poster');
            trigger('full_round', true, 'ls_full_round');
        }

        Lampa.SettingsApi.addParam({
            component: ID,
            param: { name: ID + '_clear', type: 'button' },
            field: { name: t('ls_clear_cache') },
            onChange: function () {
                cache = {};
                saveCache();
                Lampa.Noty.show(t('ls_cache_cleared'));
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /*  Шрифти міток (усі з кирилицею, Google Fonts)                       */
    /* ------------------------------------------------------------------ */

    var FONTS = {
        montserrat: { family: 'Montserrat',       g: 'Montserrat:wght@600;800',        css: '"Montserrat", sans-serif' },
        inter:      { family: 'Inter',            g: 'Inter:wght@500;700',             css: '"Inter", sans-serif' },
        roboto:     { family: 'Roboto Condensed', g: 'Roboto+Condensed:wght@600;800',  css: '"Roboto Condensed", sans-serif' },
        oswald:     { family: 'Oswald',           g: 'Oswald:wght@500;700',            css: '"Oswald", sans-serif' },
        rubik:      { family: 'Rubik',            g: 'Rubik:wght@600;800',             css: '"Rubik", sans-serif' },
        exo2:       { family: 'Exo 2',            g: 'Exo+2:wght@600;800',             css: '"Exo 2", sans-serif' },
        comfortaa:  { family: 'Comfortaa',        g: 'Comfortaa:wght@600;700',         css: '"Comfortaa", sans-serif' },
        playfair:   { family: 'Playfair Display', g: 'Playfair+Display:wght@600;800',  css: '"Playfair Display", Georgia, serif' },
        jetbrains:  { family: 'JetBrains Mono',   g: 'JetBrains+Mono:wght@600;800',    css: '"JetBrains Mono", monospace' },
        pixel:      { family: 'Press Start 2P',   g: 'Press+Start+2P',                 css: '"Press Start 2P", monospace' }
    };

    /* Шрифт, який стиль використовує сам */
    var STYLE_FONT = { appletv: 'inter', gold: 'playfair' };

    function loadFont(key) {
        var f = FONTS[key];
        if (!f || document.getElementById('ls-font-' + key)) return;
        var link = document.createElement('link');
        link.id = 'ls-font-' + key;
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=' + f.g + '&display=swap';
        document.head.appendChild(link);
    }

    function applyFont() {
        var key = Lampa.Storage.get(ID + '_font', 'auto') + '';
        if (key === 'auto') key = STYLE_FONT[badgeStyle()] || 'system';

        var root = document.documentElement;
        if (FONTS[key]) {
            loadFont(key);
            root.style.setProperty('--ls-font', FONTS[key].css);
        } else root.style.removeProperty('--ls-font');

        document.body.setAttribute('data-ls-font', key);
    }

    /* ------------------------------------------------------------------ */
    /*  Розташування міток                                                 */
    /* ------------------------------------------------------------------ */

    var LAYOUT_KINDS = ['type', 'vote', 'quality', 'year', 'country', 'audio', 'ep', 'info'];
    var POSITIONS = ['tl', 'tc', 'tr', 'bl', 'bc', 'br', 'ml', 'mr'];
    // з темою Obsidian низ постера зайнятий її планкою — дозволяємо лише верх і середину
    var OBS_ALLOWED = ['tl', 'tc', 'tr', 'ml', 'mr'];

    /* Розташування за замовчуванням для кожного стилю: [місце, порядок] */
    var STYLE_LAYOUT = {
        panel:   { type: ['tl', 1], audio: ['tl', 2], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], quality: ['bl', 3], info: ['br', 1], year: ['br', 2] },
        bare:    { type: ['tl', 1], audio: ['tl', 2], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], quality: ['bl', 3], info: ['br', 1], year: ['br', 2] },
        color:   { type: ['tl', 1], audio: ['tl', 2], vote: ['tr', 1], country: ['tr', 2], ep: ['bl', 1], quality: ['bl', 2], info: ['br', 1], year: ['br', 2] },
        neon:    { type: ['tl', 1], audio: ['tl', 2], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], quality: ['bl', 3], info: ['br', 1], year: ['br', 2] },
        appletv: { type: ['tl', 1], audio: ['tl', 2], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], quality: ['bl', 3], info: ['br', 1], year: ['br', 2] },
        gold:    { type: ['tl', 1], audio: ['tl', 2], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], quality: ['bl', 3], info: ['br', 1], year: ['br', 2] },
        tablo:   { type: ['tl', 1], quality: ['tl', 2], audio: ['tl', 3], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], info: ['br', 1], year: ['br', 2] },
        bolt:    { type: ['tl', 1], quality: ['tl', 2], audio: ['tl', 3], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], info: ['br', 1], year: ['br', 2] },
        obsid:   { type: ['tl', 1], quality: ['tl', 2], audio: ['tl', 3], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], info: ['br', 1], year: ['br', 2] },
        spark:   { type: ['tl', 1], quality: ['tl', 2], audio: ['tl', 3], country: ['tr', 1], ep: ['bl', 1], vote: ['bl', 2], info: ['br', 1], year: ['br', 2] },
        minimal: { ep: ['tl', 1], audio: ['tl', 2], type: ['tc', 1], year: ['tr', 1], country: ['tr', 2], quality: ['bl', 1], info: ['bc', 1], vote: ['br', 1] }
    };

    function layoutOf(kind) {
        var def = STYLE_LAYOUT[badgeStyle()][kind];
        var chosen = Lampa.Storage.get(ID + '_pos_set_' + kind, false);
        var pos = Lampa.Storage.get(ID + '_pos_' + kind, '') + '';

        // місце, вибране вручну (або збережене попередньою версією), інакше — як у стилі
        if (!(chosen === true || chosen === 'true') && !(pos && pos !== 'auto' && pos !== def[0] && POSITIONS.concat('off').indexOf(pos) >= 0)) pos = 'auto';

        if (pos === 'auto' || (pos !== 'off' && POSITIONS.indexOf(pos) < 0)) {
            pos = def[0];
            // сумісність зі старим налаштуванням «доріжки праворуч»
            if (kind === 'audio' && Lampa.Storage.get(ID + '_audio_pos', 'left') === 'right') pos = 'tr';
        }
        return { pos: pos, ord: def[1] };
    }

    var LAYOUT_ID = ID + '_layout';

    function openLayout() {
        if (!Lampa.Settings || !Lampa.Settings.create) return;
        Lampa.Settings.create(LAYOUT_ID, {
            onBack: openMain
        });
    }

    function addLayoutSettings() {
        // окремий пункт у головному списку налаштувань, одразу після «Стильний інтерфейс»
        var LID = LAYOUT_ID;

        if (Lampa.Settings && Lampa.Settings.create && Lampa.Template && Lampa.Template.add) {
            // підменю всередині «Стильний інтерфейс» — у головному списку його немає
            Lampa.Template.add('settings_' + LID, '<div></div>');
        } else Lampa.SettingsApi.addComponent({
            component: LID,
            name: t('ls_layout'),
            after: ID,
            icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="2.5" width="16" height="19" rx="2.5" stroke="currentColor" stroke-width="2"/><rect x="6.5" y="5" width="4.5" height="2.6" rx="1" fill="currentColor"/><rect x="13" y="5" width="4.5" height="2.6" rx="1" fill="currentColor"/><rect x="6.5" y="16.4" width="4.5" height="2.6" rx="1" fill="currentColor"/><rect x="13" y="16.4" width="4.5" height="2.6" rx="1" fill="currentColor"/></svg>'
        });

        Lampa.SettingsApi.addParam({
            component: LID,
            param: { name: ID + '_layout_head', type: 'title' },
            field: { name: t('ls_layout') }
        });

        // розміщення на постері — у порядку: справа зверху, справа знизу, по центру зверху, по центру знизу, зліва зверху, зліва знизу
        var posValues = {};
        (suiTheme() === 'obsidian' ? ['tr', 'tc', 'tl', 'mr', 'ml'] : ['tr', 'br', 'tc', 'bc', 'tl', 'bl']).forEach(function (p) { posValues[p] = t('ls_pos_' + p); });
        posValues.off = t('ls_pos_off');

        (suiTheme() === 'obsidian' ? ['type', 'country', 'audio'] : LAYOUT_KINDS).forEach(function (kind) {
            Lampa.SettingsApi.addParam({
                component: LID,
                param: { name: ID + '_pos_' + kind, type: 'select', values: posValues, 'default': STYLE_LAYOUT.panel[kind][0] },
                field: { name: t('ls_el_' + kind), description: suiTheme() === 'obsidian' ? 'З темою Obsidian — лише верх або середина постера, щоб не закривати її нижню планку' : t('ls_layout_hint') },
                onChange: function () {
                    // користувач вибрав місце сам — запам'ятовуємо
                    Lampa.Storage.set(ID + '_pos_set_' + kind, true);
                    redecorate();
                }
            });
        });

        Lampa.SettingsApi.addParam({
            component: LID,
            param: { name: ID + '_layout_reset', type: 'button' },
            field: { name: t('ls_layout_reset') },
            onChange: function () {
                LAYOUT_KINDS.forEach(function (kind) {
                    try { localStorage.removeItem(ID + '_pos_' + kind); } catch (e) {}
                    Lampa.Storage.set(ID + '_pos_set_' + kind, false);
                });
                Lampa.Storage.set(ID + '_audio_pos', 'left');
                redecorate();
                Lampa.Noty.show(t('ls_layout_reset_ok'));
            }
        });
    }

    /* ------------------------------------------------------------------ */
    /*  Стилі                                                              */
    /* ------------------------------------------------------------------ */

    var CSS = [
        /* --- мітки на постерах: кольорова панель як у стилі «★ 7.3  ◔ 4K  2025» --- */
        'body.ls-on.ls-badges .card__view > .card__type,',
        'body.ls-on.ls-badges .card__view > .card__vote,',
        'body.ls-on.ls-badges .card__view > .card__quality{display:none !important}',

        '.ls-badges-wrap{position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none;z-index:3;font-family:inherit;line-height:1.1}',

        /* кутові колонки: усе, що в одному куті, стоїть одне під одним */
        '.ls-col{position:absolute;top:.5em;display:flex;flex-direction:column;max-width:60%}',
        '.ls-col--l{left:.5em;align-items:flex-start}',
        '.ls-col--r{right:.5em;align-items:flex-end}',
        '.ls-col > *{margin-bottom:.3em}',
        '.ls-badges-wrap[data-style="minimal"] .ls-col{top:2.5em}',
        '.ls-badges-wrap[data-style="color"] .ls-col > .ls-b{position:static;max-width:none;margin-bottom:.3em}',

        /* --- стиль «Неонова панель» --- */
        '.ls-chip{display:inline-flex;align-items:center;padding:.26em .5em;border-radius:.55em;background:rgba(4,4,10,.88);border:.12em solid currentColor;font-size:.8em;font-weight:800;white-space:nowrap;box-shadow:0 0 .55em -.1em currentColor,inset 0 0 .4em -.2em currentColor;text-shadow:0 0 .45em currentColor}',

        /* нижня панель — майже чорна, щоб неон світився */
        '.ls-bar{position:absolute;left:.5em;right:.5em;bottom:.5em;padding:0;background:none}',
        /* без фону — тому сильна тінь, щоб читалося на будь-якому постері */
        '.ls-bar .ls-i{text-shadow:0 0 .5em currentColor,0 1px 3px rgba(0,0,0,1),0 0 2px rgba(0,0,0,1),0 0 6px rgba(0,0,0,.8)}',
        '.ls-bar .ls-i svg{-webkit-filter:drop-shadow(0 0 .25em currentColor) drop-shadow(0 1px 2px #000) drop-shadow(0 0 2px #000);filter:drop-shadow(0 0 .25em currentColor) drop-shadow(0 1px 2px #000) drop-shadow(0 0 2px #000)}',
        '.ls-row{display:flex;align-items:center;white-space:nowrap;overflow:hidden}',
        '.ls-row + .ls-row{margin-top:.35em}',

        /* окремий елемент: іконка + текст, з неоновим світінням */
        '.ls-i{display:inline-flex;align-items:center;font-weight:800;font-size:.95em;margin-right:.75em;flex-shrink:0;text-shadow:0 0 .5em currentColor}',
        '.ls-i:last-child{margin-right:0}',
        '.ls-i svg{width:1.2em;height:1.2em;margin-right:.25em;flex-shrink:0;-webkit-filter:drop-shadow(0 0 .25em currentColor);filter:drop-shadow(0 0 .25em currentColor)}',
        '.ls-i--right{margin-left:auto;margin-right:0}',
        '.ls-row--sub .ls-i{font-size:.82em}',

        /* неонові кольори */
        '.ls-i--vote{color:#00e5ff}',
        '.ls-i--vote.v-low{color:#ff3b5c}',
        '.ls-i--quality{color:#39ff14}',
        '.ls-i--year{color:#ffffff;font-size:1em;text-shadow:0 0 .4em rgba(255,255,255,.7)}',
        '.ls-i--country{color:#ffe600}',
        '.ls-i--ep.ep-wait{color:#ffe600}',
        '.ls-i--ep.ep-done{color:#39ff14}',
        '.ls-i--next{color:#b388ff}',
        '.ls-i--status{color:#ff9100}',
        '.ls-i--status.st-ended{color:#e0e0e0}',
        '.ls-i--status.st-canceled{color:#ff1744}',
        '.ls-i--status.st-planned{color:#18ffff}',

        /* категорії — окремі кольори */
        '.ls-i--movie,.ls-b--type.is-movie,.ls-min-tab.is-movie{color:#ff2bd6}',
        '.ls-i--tv,.ls-b--type.is-tv,.ls-min-tab.is-tv,.ls-mtxt.is-tv{color:#00ffa3}',
        '.ls-i--show,.ls-b--type.is-show,.ls-min-tab.is-show,.ls-mtxt.is-show{color:#ffb300}',
        '.ls-mtxt.is-movie{color:#ff2bd6}',

        /* категорії без рамки — лише кольоровий текст зі світінням */
        '.ls-chip.ls-cat{background:none !important;border:none !important;box-shadow:none !important;padding-left:.1em;padding-right:.1em;font-size:.88em;text-shadow:0 0 .5em currentColor,0 1px 3px rgba(0,0,0,.95),0 0 1px #000}',
        '.ls-bar .ls-cat{text-shadow:0 0 .5em currentColor}',
        '.ls-cat svg{-webkit-filter:drop-shadow(0 0 .25em currentColor) drop-shadow(0 1px 2px #000);filter:drop-shadow(0 0 .25em currentColor) drop-shadow(0 1px 2px #000)}',

        /* звукові доріжки */
        '.ls-au{display:inline-flex;align-items:center;justify-content:center;min-width:2.2em;padding:.2em .45em;border-radius:.45em;font-size:.76em;font-weight:900;letter-spacing:.04em;background:rgba(4,4,10,.88);border:.12em solid currentColor;box-shadow:0 0 .55em -.1em currentColor;text-shadow:0 0 .45em currentColor}',
        '.ls-au--en{color:#2f9bff}',
        '.ls-au--ua{color:#ffd400}',
        '.ls-au--pl{color:#ff2e4d}',
        '.ls-au.has-flag{padding:0;min-width:0;border:none;background:none;box-shadow:none}',
        '.ls-au .ls-flag{width:2em;height:1.4em;border-radius:.25em;box-shadow:0 0 0 1px rgba(0,0,0,.5),0 0 .5em rgba(0,0,0,.6)}',

        /* --- універсальні місця: 6 позицій, усе в одному місці — одне під одним --- */
        '.ls-pos{position:absolute;display:flex;flex-direction:column;max-width:46%}',
        '.ls-pos > *{margin-bottom:.3em}',
        '.ls-pos > *:last-child{margin-bottom:0}',
        '.ls-pos--tl{top:.5em;left:.5em;align-items:flex-start}',
        '.ls-pos--tc{top:.5em;left:50%;-webkit-transform:translateX(-50%);transform:translateX(-50%);align-items:center;max-width:40%}',
        '.ls-pos--tr{top:.5em;right:.5em;align-items:flex-end}',
        '.ls-pos--bl{bottom:.5em;left:.5em;align-items:flex-start}',
        '.ls-pos--bc{bottom:.5em;left:50%;-webkit-transform:translateX(-50%);transform:translateX(-50%);align-items:center;max-width:40%}',
        '.ls-pos--br{bottom:.5em;right:.5em;align-items:flex-end}',
        '.ls-pos--ml{top:50%;left:.5em;-webkit-transform:translateY(-50%);transform:translateY(-50%);align-items:flex-start}',
        '.ls-pos--mr{top:50%;right:.5em;-webkit-transform:translateY(-50%);transform:translateY(-50%);align-items:flex-end}',
        '.ls-pos .ls-b{position:static;max-width:none}',

        /* ряди зверху і знизу: якщо не вміщається — переноситься, а не накладається */
        '.ls-rowbox{position:absolute;left:.5em;right:.5em;display:flex;flex-wrap:wrap;justify-content:space-between}',
        '.ls-rowbox--top{top:.5em;align-items:flex-start}',
        '.ls-rowbox--bot{bottom:.5em;align-items:flex-end;flex-wrap:wrap-reverse}',
        '.ls-rowbox > .ls-pos{position:static;max-width:100%;-webkit-transform:none;transform:none}',
        '.ls-rowbox > .ls-pos--tc,.ls-rowbox > .ls-pos--bc{margin:0 auto}',
        '.ls-rowbox > .ls-pos--tr,.ls-rowbox > .ls-pos--br{margin-left:auto}',
        '.ls-rowbox > .ls-pos + .ls-pos{padding-left:.3em}',

        /* нижня неонова панель з трьома секціями */
        '.ls-bar{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between}',
        '.ls-bsec{display:flex;flex-direction:column;flex:0 1 auto;max-width:100%}',
        '.ls-bsec--l{align-items:flex-start;margin-right:.4em}',
        '.ls-bsec--c{flex:1 1 100%;align-items:center;margin-bottom:.15em}',
        '.ls-bsec--r{align-items:flex-end;margin-left:auto}',
        '.ls-bline{display:flex;flex-wrap:wrap;align-items:center;max-width:100%}',
        '.ls-bline + .ls-bline{margin-top:.3em}',
        '.ls-bsec--l .ls-bline{justify-content:flex-start}',
        '.ls-bsec--c .ls-bline{justify-content:center}',
        '.ls-bsec--r .ls-bline{justify-content:flex-end}',
        '.ls-bline > *{margin:0 .5em 0 0 !important}',
        '.ls-bline > *:last-child{margin-right:0 !important}',
        '.ls-bar .ls-i--ep,.ls-bar .ls-i--next,.ls-bar .ls-i--status{font-size:.82em}',
        '.ls-bar .ls-au{font-size:.7em}',

        /* мінімалістичний: смуги з трьома секціями */
        '.ls-mstrip{position:absolute;left:0;right:0;display:flex;justify-content:space-between;padding:0 .55em;color:#fff;font-size:.78em;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.85)}',
        '.ls-mstrip--top{top:0;align-items:flex-start;padding-top:.45em;padding-bottom:1.2em;border-radius:1em 1em 0 0;background:linear-gradient(to bottom,rgba(0,0,0,.82),rgba(0,0,0,0))}',
        '.ls-mstrip--bot{bottom:0;align-items:flex-end;padding-bottom:.5em;padding-top:1.2em;border-radius:0 0 1em 1em;background:linear-gradient(to top,rgba(0,0,0,.86),rgba(0,0,0,0))}',
        '.ls-msec{display:flex;flex-direction:column;flex:1 1 0;min-width:0;overflow:hidden}',
        '.ls-msec > *{margin-bottom:.25em}',
        '.ls-msec > *:last-child{margin-bottom:0}',
        '.ls-msec--l{align-items:flex-start}',
        '.ls-msec--c{align-items:center;flex:0 1 auto}',
        '.ls-msec--r{align-items:flex-end}',
        '.ls-mstrip--top{padding-top:0}',
        '.ls-mstrip--top .ls-msec--l,.ls-mstrip--top .ls-msec--r{padding-top:.45em}',
        '.ls-mtxt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
        '.ls-mstrip .ls-au{font-size:.85em}',

        /* --- стиль «Мінімалістичний»: темні смуги зверху і знизу, білий текст --- */
        '.ls-min-top,.ls-min-bot{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:space-between;padding:0 .55em;color:#fff;font-size:.78em;font-weight:700;text-shadow:0 1px 2px rgba(0,0,0,.8);white-space:nowrap}',
        '.ls-min-top{top:0;height:2.3em;border-radius:1em 1em 0 0;background:linear-gradient(to bottom,rgba(0,0,0,.8),rgba(0,0,0,0))}',
        '.ls-min-bot{bottom:0;height:2.4em;border-radius:0 0 1em 1em;background:linear-gradient(to top,rgba(0,0,0,.85),rgba(0,0,0,0))}',
        '.ls-min-top > span,.ls-min-bot > span{flex:1 1 0;overflow:hidden;text-overflow:ellipsis}',
        '.ls-min-top > span:last-child,.ls-min-bot > span:last-child{text-align:right}',
        '.ls-min-top > .ls-min-c,.ls-min-bot > .ls-min-c{flex:0 1 auto;text-align:center;padding:0 .3em}',
        '.ls-min-tab{display:inline-block;align-self:flex-start;padding:.25em .3em .35em;background:none;font-weight:800;text-shadow:0 0 .45em currentColor,0 1px 2px #000}',
        '.ls-min-country{font-size:.72em;font-weight:700;color:#fff;background:rgba(0,0,0,.65);padding:.15em .35em;border-radius:.3em}',

        /* --- стиль «Кольорові плашки»: як у старій версії з відео --- */
        '.ls-b{position:absolute;padding:.18em .42em;border-radius:.3em;font-size:.8em;font-weight:700;line-height:1.15;color:#fff;white-space:nowrap;max-width:62%;overflow:hidden;text-overflow:ellipsis;box-shadow:0 .1em .4em rgba(0,0,0,.35)}',
        '.ls-b--type{top:.45em;left:.45em;background:#8e3fd8}',
        '.ls-b--type,.ls-b--type.is-movie,.ls-b--type.is-tv,.ls-b--type.is-show{background:none !important;box-shadow:none !important;padding-left:0;font-size:.9em;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 .4em rgba(0,0,0,.8)}',
        '.ls-b--type.is-movie{color:#ff4fd8}',
        '.ls-b--type.is-tv{color:#a78bfa}',
        '.ls-b--type.is-show{color:#ffb300}',
        '.ls-b--vote{top:.45em;right:.45em;color:#000}',
        '.ls-b--vote.v-hi{background:#22c55e}',
        '.ls-b--vote.v-mid{background:#e5a50a}',
        '.ls-b--vote.v-low{background:#ef4444;color:#fff}',
        '.ls-b--country{top:2.35em;right:.45em;background:rgba(0,0,0,.75);font-size:.7em}',
        '.ls-b--ep{bottom:2.15em;left:.45em}',
        '.ls-b--ep.ep-done{background:#16a34a}',
        '.ls-b--ep.ep-wait{background:#facc15;color:#000}',
        '.ls-b--next{bottom:2.15em;right:.45em;background:#2f86d6}',
        '.ls-b--status{bottom:2.15em;right:.45em;background:#f08c00}',
        '.ls-b--status.st-ended{background:#6b7280}',
        '.ls-b--status.st-canceled{background:#dc2626}',
        '.ls-b--status.st-planned{background:#0891b2}',
        '.ls-b--quality{bottom:.45em;left:.45em;background:#14897b}',
        '.ls-b--year{bottom:.45em;right:.45em;background:#e08a00}',
        '.ls-b svg{width:.95em;height:.95em;vertical-align:-.14em;margin-left:.2em}',

        /* прапорці */
        '.ls-flag{display:inline-block;width:1.45em;height:1.05em;border-radius:.15em;object-fit:cover;vertical-align:middle;box-shadow:0 0 0 1px rgba(0,0,0,.35)}',
        '.ls-b--country.has-flag,.ls-min-country.has-flag{background:none;box-shadow:none;padding:0}',
        '.ls-b--country .ls-flag,.ls-min-country .ls-flag{width:1.8em;height:1.3em}',
        '.ls-i--country .ls-flag{margin-right:.3em}',

        /* --- прапорці доріжок у торентах --- */
        '.ls-tflags{display:flex;align-items:center;margin:.35em 0 .1em}',
        '.ls-tflags .ls-flag{width:1.9em;height:1.35em;margin-right:.45em;border-radius:.2em;box-shadow:0 0 0 1px rgba(0,0,0,.4)}',
        '.ls-tflag{display:inline-flex;margin-right:.45em}',
        '.torrent-item.ls-pl{box-shadow:inset .3em 0 0 #DC143C}',
        '.torrent-item.ls-nopl-hidden{display:none !important}',
        '.ls-tflag .ls-flag{display:block;width:1.9em;height:1.3em;margin:0;border-radius:.2em;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.45)}',
        'svg.ls-flag--svg{display:inline-block;vertical-align:middle;border-radius:.2em;box-shadow:0 0 0 1px rgba(0,0,0,.45)}',
        '.ls-tflags .ls-au{margin-right:.45em;font-size:.85em}',

        /* --- фокус картки --- */
        'body.ls-on .card.focus .card__view::after,body.ls-on .card.hover .card__view::after{border-color:var(--ls-accent) !important;border-width:.25em !important}',
        'body.ls-on .card__view{border-radius:.8em}',
        'body.ls-on .card__img{border-radius:.8em}',
        'body.ls-on .card.focus .card__title{color:#fff}',

        /* --- годинник --- */
        'body.ls-on.ls-clock .head__time{display:none !important}',
        '.ls-hclock{display:flex;align-items:center;margin-left:1.2em;flex-shrink:0}',
        '.ls-hclock__time{font-size:2.3em;font-weight:700;line-height:1;letter-spacing:.02em;color:#fff}',
        '.ls-hclock__time .ls-min{color:inherit}',
        'body.ls-clock-accent .ls-hclock__time .ls-min{color:var(--ls-accent)}',
        '.ls-hclock__date{margin-left:.6em;font-size:.95em;line-height:1.15;color:rgba(255,255,255,.85)}',
        '.ls-hclock__week{color:rgba(255,255,255,.6);text-transform:capitalize}',

        /* --- повна картка --- */
        'body.ls-on.ls-full-bg .full-start__background{position:fixed !important;left:0 !important;top:0 !important;width:100% !important;max-width:100% !important;height:100% !important;object-fit:cover;-webkit-mask-image:none !important;mask-image:none !important;z-index:-1}',
        'body.ls-on.ls-full-bg .full-start__background.loaded{opacity:1 !important}',
        'body.ls-on.ls-full-bg .full-start__background.dim{opacity:.25 !important}',
        'body.ls-on.ls-full-bg .activity--active .full-start-new::before{content:"";position:fixed;left:0;top:0;right:0;bottom:0;z-index:-1;pointer-events:none;background:linear-gradient(to right,rgba(0,0,0,.85) 0%,rgba(0,0,0,.45) 45%,rgba(0,0,0,0) 75%),linear-gradient(to top,rgba(0,0,0,.9) 0%,rgba(0,0,0,0) 55%)}',
        'body.ls-on.ls-full-bg .full-start-new{min-height:calc(100vh - 7em);display:flex;flex-direction:column;justify-content:flex-end;box-sizing:border-box}',
        'body.ls-on.ls-full-bg .full-start-new__body{align-items:flex-end}',
        'body.ls-on .full-start-new__title{font-size:4.4em;font-weight:700;text-shadow:0 .05em .4em rgba(0,0,0,.5)}',
        'body.ls-on .full-start-new__head{font-size:1.3em}',
        'body.ls-on .full-start-new__poster{border-radius:1em;box-shadow:0 1em 3em rgba(0,0,0,.55)}',
        'body.ls-on:not(.ls-full-poster) .full-start-new__left{display:none}',

        /* мітки у рядку рейтингу */
        'body.ls-on .full-start__pg,body.ls-on .full-start__status,body.ls-on .ls-full-quality{border-radius:.35em;padding:.25em .55em;font-size:1em}',
        // яскраві плашки на повній картці: вік і статус — кожна своїм кольором
        'body.ls-on .full-start__pg{background:#e53935 !important;border-color:#e53935 !important;color:#fff !important;font-weight:700}',
        'body.ls-on .full-start__status{border:0 !important;color:#1a1a1a !important;font-weight:700;background:#c49a6c}',
        '.ls-full-quality{display:inline-block;margin:0 .5em;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.25);font-weight:700}',

        /* кнопки */
        'body.ls-on.ls-full-round .full-start-new__buttons .full-start__button{border-radius:1em;background:rgba(0,0,0,.45);min-width:4.2em;height:4.2em;justify-content:center;padding:0 1.1em;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
        'body.ls-on.ls-full-round .full-start-new__buttons .full-start__button:not(.button--play) span{display:none}',
        'body.ls-on.ls-full-round .full-start-new__buttons .full-start__button.button--play{padding:0 1.6em}',
        'body.ls-on.ls-full-round .full-start-new__buttons .full-start__button.focus{background:#fff;color:#000}',

        /* реакції — «пігулки» */
        'body.ls-on .full-start-new__reactions .reaction{border-radius:2em;background:rgba(0,0,0,.45);padding:.3em .8em}',
        /* ================= ТАБЛО ================= */
        '.ls-badges-wrap[data-style="tablo"] .ls-pos > *{margin:0 0 .28em 0}',
        '.ls-tb{display:flex;gap:.12em;-webkit-perspective:20em;perspective:20em}',
        '.tb-c{position:relative;display:block;min-width:1.05em;height:1.45em;padding:0 .08em;border-radius:.18em;text-align:center;font:900 .95em/1.45em Roboto,"Segoe UI","LG Smart UI","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#fff;background:#1f1f21;background:linear-gradient(#2c2c2e 50%,#1a1a1b 50%);box-shadow:0 .15em .3em rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.12)}',
        '.tb-c:after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.75)}',
        '.tb-c.tb-sp{min-width:.3em;padding:0;background:none;box-shadow:none}.tb-c.tb-sp:after{display:none}',
        '.tb-type .tb-c{background:linear-gradient(#ffd23f 50%,#f0c000 50%);color:#2a1d00}',
        '.tb-type.is-tv .tb-c{background:linear-gradient(#ff5fa2 50%,#e0407f 50%);color:#fff}',
        '.tb-type.is-show .tb-c{background:linear-gradient(#8b5cf6 50%,#7c3aed 50%);color:#fff}',
        '.tb-q .tb-c{background:linear-gradient(#fff 50%,#e9e9e9 50%);color:#000;-webkit-text-stroke:.03em #000}',
        '.tb-year .tb-c{background:linear-gradient(#16a34a 50%,#15913f 50%);color:#fff}',
        '.tb-vote .tb-c{color:#3b8cff}.tb-vote.v-hi .tb-c{color:#3ee07a}.tb-vote.v-low .tb-c{color:#ff5a5a}.tb-vote .tb-c:first-child{color:#ffd23f}',
        '.ls-tb .tb-c.tb-b{color:#3b8cff}.ls-tb .tb-c.tb-y{color:#ffd500}.ls-tb .tb-c.tb-r{color:#ff3b4a}.ls-tb .tb-c.tb-w{color:#fff}.ls-tb .tb-c.tb-g{color:#22c55e}.ls-tb .tb-c.tb-o{color:#ff9933}',
        '.ls-badges-wrap.tb-wait .tb-in-h,.ls-badges-wrap.tb-wait .tb-in-v,.ls-badges-wrap.tb-wait .tb-fh,.ls-badges-wrap.tb-wait .tb-fv{-webkit-animation-play-state:paused;animation-play-state:paused}',
        '.tb-c.tb-flag{min-width:1.6em;background-size:cover !important;background-position:center !important}',
        '.ls-tb.tb-ep,.ls-tb.tb-info{gap:.08em}.tb-ep .tb-c,.tb-info .tb-c{font-size:.74em;min-width:.95em}.tb-ep .tb-c.tb-sp,.tb-info .tb-c.tb-sp{min-width:.15em}.tb-ctry .tb-c{color:#fff}.tb-ep .tb-c{color:#ff9f1a}.tb-ep.ep-done .tb-c{color:#ff9f1a}.tb-info .tb-c{color:#c9b8ff}',
        '.tb-in-h{-webkit-transform-origin:0 50%;transform-origin:0 50%;-webkit-animation:tbInH .55s cubic-bezier(.2,.9,.3,1.25) both;animation:tbInH .55s cubic-bezier(.2,.9,.3,1.25) both}',
        '.tb-in-v{-webkit-transform-origin:50% 0;transform-origin:50% 0;-webkit-animation:tbInV .5s cubic-bezier(.2,.9,.3,1.2) both;animation:tbInV .5s cubic-bezier(.2,.9,.3,1.2) both}',
        '.tb-fh{-webkit-animation:tbFH .16s linear 3 backwards;animation:tbFH .16s linear 3 backwards}',
        '.tb-fv{-webkit-animation:tbFV .16s linear 3 backwards;animation:tbFV .16s linear 3 backwards}',
        '@-webkit-keyframes tbInH{0%{opacity:0;-webkit-transform:translateX(-2.5em) rotateY(70deg)}100%{opacity:1;-webkit-transform:none}}',
        '@keyframes tbInH{0%{opacity:0;transform:translateX(-2.5em) rotateY(70deg)}100%{opacity:1;transform:none}}',
        '@-webkit-keyframes tbInV{0%{opacity:0;-webkit-transform:translateY(-1.4em) rotateX(-85deg)}100%{opacity:1;-webkit-transform:none}}',
        '@keyframes tbInV{0%{opacity:0;transform:translateY(-1.4em) rotateX(-85deg)}100%{opacity:1;transform:none}}',
        '@-webkit-keyframes tbFH{0%{-webkit-transform:rotateY(0)}50%{-webkit-transform:rotateY(90deg)}100%{-webkit-transform:rotateY(0)}}',
        '@keyframes tbFH{0%{transform:rotateY(0)}50%{transform:rotateY(90deg)}100%{transform:rotateY(0)}}',
        '@-webkit-keyframes tbFV{0%{-webkit-transform:rotateX(0)}50%{-webkit-transform:rotateX(-90deg)}100%{-webkit-transform:rotateX(0)}}',
        '@keyframes tbFV{0%{transform:rotateX(0)}50%{transform:rotateX(-90deg)}100%{transform:rotateX(0)}}',
        'body[data-ls-contrast] .ls-badges-wrap[data-style="tablo"] .ls-u{text-shadow:none !important;background:none !important;box-shadow:none !important}',
        /* ================= БЛИСКАВКА (3D-бруски) ================= */
        '.ls-bx{--c:#1e6bff;--d:#0b2f7a;display:inline-block;padding:.36em .62em .3em;border-radius:.32em;background:var(--c);color:#fff;font:900 .95em/1.1 Roboto,"Segoe UI","LG Smart UI",Arial,sans-serif;letter-spacing:.02em;white-space:nowrap;text-shadow:0 .06em 0 rgba(0,0,0,.35);-webkit-transform:perspective(20em) rotateY(-7deg) rotateX(5deg);transform:perspective(20em) rotateY(-7deg) rotateX(5deg);box-shadow:0 .06em 0 var(--d),0 .12em 0 var(--d),0 .18em 0 var(--d),0 .24em 0 var(--d),0 .3em 0 var(--d),0 .5em .7em rgba(0,0,0,.6),inset 0 .07em 0 rgba(255,255,255,.45)}',
        '.ls-pos--tr .ls-bx,.ls-pos--br .ls-bx{-webkit-transform:perspective(20em) rotateY(7deg) rotateX(5deg);transform:perspective(20em) rotateY(7deg) rotateX(5deg)}',
        '.ls-badges-wrap[data-style="bolt"] .ls-pos > *{margin:0 0 .5em 0}',
        '.ls-badges-wrap[data-style="bolt"] .ls-rowbox--bot{bottom:.8em}',
        '.bx-type{--c:#ffd400;--d:#8a7200;color:#111;text-shadow:none}',
        '.bx-type.is-tv{--c:#8b2bff;--d:#45137f;color:#fff}',
        '.bx-type.is-show{--c:#00c2c7;--d:#005f62;color:#fff}',
        '.bx-q{--c:#ffffff;--d:#8c8c8c;color:#000;text-shadow:none}',
        '.bx-au{--c:#161616;--d:#505050}.bx-au .tb-b{color:#2f7bff}.bx-au .tb-y{color:#ffd400}.bx-au .tb-r{color:#ff2a3a}.bx-au .tb-w{color:#fff}',
        '.bx-ctry{--c:#e0001b;--d:#6e000d}',
        '.bx-flag{--c:#e0001b;--d:#555;min-width:2em;height:1.45em;padding:0;background-size:cover !important;background-position:center !important}',
        '.bx-ep{--c:#ff7a00;--d:#7f3d00}',
        '.bx-vote{--c:#00b4ff;--d:#005a80}',
        '.bx-info{--c:#ff1f8e;--d:#7f0f47}',
        '.bx-year{--c:#00b030;--d:#005818}',
        '.ls-badges-wrap[data-style="bolt"] .ls-u.ls-bx{display:inline-block !important;height:auto;padding:.36em .62em .3em !important;border:none !important;border-radius:.32em;font-size:1.05em !important;overflow:visible;background-color:var(--c) !important}',
        '.ls-badges-wrap[data-style="bolt"] .ls-u.bx-flag{width:2.1em;min-width:2.1em !important;height:1.5em !important;padding:0 !important;background-color:#222 !important;background-position:center !important;background-size:cover !important;background-repeat:no-repeat !important}',
        '.bx-in{-webkit-animation:bxIn .9s cubic-bezier(.2,.8,.25,1.15) both;animation:bxIn .9s cubic-bezier(.2,.8,.25,1.15) both}',
        '.bx-in-r{-webkit-animation:bxInR .9s cubic-bezier(.2,.8,.25,1.15) both;animation:bxInR .9s cubic-bezier(.2,.8,.25,1.15) both}',
        '@-webkit-keyframes bxIn{0%{opacity:0;-webkit-transform:perspective(20em) rotateY(-110deg) rotateX(25deg);-webkit-filter:brightness(3)}20%{opacity:1}60%{-webkit-transform:perspective(20em) rotateY(14deg) rotateX(-6deg);-webkit-filter:brightness(1.4)}100%{opacity:1;-webkit-transform:perspective(20em) rotateY(-7deg) rotateX(5deg);-webkit-filter:brightness(1)}}',
        '@keyframes bxIn{0%{opacity:0;transform:perspective(20em) rotateY(-110deg) rotateX(25deg);filter:brightness(3)}20%{opacity:1}60%{transform:perspective(20em) rotateY(14deg) rotateX(-6deg);filter:brightness(1.4)}100%{opacity:1;transform:perspective(20em) rotateY(-7deg) rotateX(5deg);filter:brightness(1)}}',
        '@-webkit-keyframes bxInR{0%{opacity:0;-webkit-transform:perspective(20em) rotateY(110deg) rotateX(25deg);-webkit-filter:brightness(3)}20%{opacity:1}60%{-webkit-transform:perspective(20em) rotateY(-14deg) rotateX(-6deg);-webkit-filter:brightness(1.4)}100%{opacity:1;-webkit-transform:perspective(20em) rotateY(7deg) rotateX(5deg);-webkit-filter:brightness(1)}}',
        '@keyframes bxInR{0%{opacity:0;transform:perspective(20em) rotateY(110deg) rotateX(25deg);filter:brightness(3)}20%{opacity:1}60%{transform:perspective(20em) rotateY(-14deg) rotateX(-6deg);filter:brightness(1.4)}100%{opacity:1;transform:perspective(20em) rotateY(7deg) rotateX(5deg);filter:brightness(1)}}',
        '.bx-strike{position:absolute;top:0;width:18%;height:62%;opacity:0;pointer-events:none;-webkit-animation:bxBolt .5s linear both;animation:bxBolt .5s linear both}',
        '.bx-strike svg{width:100%;height:100%;overflow:visible}',
        '.bx-strike path{fill:none;stroke:#eef3ff;stroke-width:3;-webkit-filter:drop-shadow(0 0 3px #9db8ff) drop-shadow(0 0 8px #5b7cff);filter:drop-shadow(0 0 3px #9db8ff) drop-shadow(0 0 8px #5b7cff)}',
        '.bx-flash{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;opacity:0;background:rgba(170,190,255,.45);-webkit-animation:bxFlash .5s linear both;animation:bxFlash .5s linear both}',
        '@-webkit-keyframes bxBolt{0%{opacity:0}10%{opacity:1}22%{opacity:0}34%{opacity:1}60%,100%{opacity:0}}',
        '@keyframes bxBolt{0%{opacity:0}10%{opacity:1}22%{opacity:0}34%{opacity:1}60%,100%{opacity:0}}',
        '@-webkit-keyframes bxFlash{0%{opacity:0}10%{opacity:.8}22%{opacity:0}34%{opacity:.5}60%,100%{opacity:0}}',
        '@keyframes bxFlash{0%{opacity:0}10%{opacity:.8}22%{opacity:0}34%{opacity:.5}60%,100%{opacity:0}}',
        '.ls-badges-wrap.tb-wait .bx-in,.ls-badges-wrap.tb-wait .bx-in-r,.ls-badges-wrap.tb-wait .bx-strike,.ls-badges-wrap.tb-wait .bx-flash{-webkit-animation-play-state:paused;animation-play-state:paused}',
        /* ================= ОБСИДІАН 3D ================= */
        '.ls-ob{--c:#fff;position:relative;display:-webkit-inline-box;display:inline-flex;-webkit-box-align:center;align-items:center;padding:.36em .62em .32em;border-radius:.3em;color:var(--c);font:900 .95em/1.1 Roboto,"Segoe UI","LG Smart UI",Arial,sans-serif;letter-spacing:.03em;white-space:nowrap;background:#08080c;background:linear-gradient(155deg,#3a3a46 0%,#0b0b10 38%,#000 60%,#1d1d26 100%);text-shadow:0 0 .45em var(--c);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1px rgba(255,255,255,.07),0 .06em 0 #26262e,0 .12em 0 #1c1c22,0 .18em 0 #141419,0 .24em 0 #0c0c10,0 .3em 0 #060608,0 .55em .7em rgba(0,0,0,.7);overflow:hidden;-webkit-transform:perspective(20em) rotateX(10deg) rotateY(-6deg);transform:perspective(20em) rotateX(10deg) rotateY(-6deg)}',
        '.ls-pos--tr .ls-ob,.ls-pos--br .ls-ob{-webkit-transform:perspective(20em) rotateX(10deg) rotateY(6deg);transform:perspective(20em) rotateX(10deg) rotateY(6deg)}',
        '.ls-ob:before{content:"";position:absolute;left:0;right:0;bottom:0;height:.14em;background:var(--c);box-shadow:0 0 .5em var(--c)}',
        '.ls-ob svg{width:1.05em;height:1.05em;margin-right:.35em;-webkit-flex-shrink:0;flex-shrink:0;-webkit-filter:drop-shadow(0 0 .3em var(--c));filter:drop-shadow(0 0 .3em var(--c))}',
        '.ls-ob .ob-t b{font-weight:900}',
        '.ls-ob:after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.55) 48%,transparent 58%);background-size:280% 100%;background-position:130% 0;pointer-events:none}',
        '.ls-ob.ob-in:after,.ls-ob.ob-in-r:after{-webkit-animation:obGl 1.6s ease-out both;animation:obGl 1.6s ease-out both;-webkit-animation-delay:inherit;animation-delay:inherit}',
        '.ob-type{--c:#ffd400}.ob-type.is-tv{--c:#a14dff}.ob-type.is-show{--c:#00e0e0}',
        '.ob-q{--c:#ffffff}.ob-au{--c:#ffffff}.ob-ctry{--c:#ff2a3a}.ob-ep{--c:#ff7a00}.ob-vote{--c:#00c8ff}.ob-info{--c:#ff1f8e}.ob-year{--c:#00d040}',
        '.ls-ob .tb-b{color:#2f7bff;text-shadow:0 0 .45em #2f7bff}.ls-ob .tb-y{color:#ffd400;text-shadow:0 0 .45em #ffd400}.ls-ob .tb-r{color:#ff2a3a;text-shadow:0 0 .45em #ff2a3a}.ls-ob .tb-w{color:#fff}.ls-ob .tb-g{color:#22c55e}.ls-ob .tb-o{color:#ff9933}',
        '.ob-flag{--c:#888;padding:.18em}.ob-fl{display:block;width:1.9em;height:1.3em;border-radius:.18em;background-size:cover;background-position:center}',
        '.ls-badges-wrap[data-style="obsid"] .ls-pos > *{margin:0 0 .5em 0}',
        '.ls-badges-wrap[data-style="obsid"] .ls-rowbox--bot{bottom:.8em}',
        '.ls-badges-wrap[data-style="obsid"] .ls-u.ls-ob{display:-webkit-inline-box !important;display:inline-flex !important;height:auto;padding:.36em .62em .32em !important;border:none !important;border-radius:.3em;font-size:1.02em !important;min-width:0}',
        '.ls-badges-wrap[data-style="obsid"] .ls-u.ob-flag{padding:.18em !important}',
        '.ls-badges-wrap[data-style="obsid"] .ls-u > span{overflow:visible;text-overflow:clip}',
        '.ls-badges-wrap[data-style="obsid"] .ls-u.ob-ep,.ls-badges-wrap[data-style="obsid"] .ls-u.ob-info{font-size:.8em !important;padding:.34em .5em .3em !important}',
        '.ls-badges-wrap[data-style="obsid"] .ls-pos{-webkit-flex-shrink:0;flex-shrink:0}',
        '.ob-in{-webkit-animation:obIn .8s cubic-bezier(.2,.8,.25,1.1) both;animation:obIn .8s cubic-bezier(.2,.8,.25,1.1) both}',
        '.ob-in-r{-webkit-animation:obInR .8s cubic-bezier(.2,.8,.25,1.1) both;animation:obInR .8s cubic-bezier(.2,.8,.25,1.1) both}',
        '@-webkit-keyframes obIn{0%{opacity:0;-webkit-transform:perspective(20em) translateY(.8em) rotateX(-75deg)}30%{opacity:1}100%{opacity:1;-webkit-transform:perspective(20em) rotateX(10deg) rotateY(-6deg)}}',
        '@keyframes obIn{0%{opacity:0;transform:perspective(20em) translateY(.8em) rotateX(-75deg)}30%{opacity:1}100%{opacity:1;transform:perspective(20em) rotateX(10deg) rotateY(-6deg)}}',
        '@-webkit-keyframes obInR{0%{opacity:0;-webkit-transform:perspective(20em) translateY(.8em) rotateX(-75deg)}30%{opacity:1}100%{opacity:1;-webkit-transform:perspective(20em) rotateX(10deg) rotateY(6deg)}}',
        '@keyframes obInR{0%{opacity:0;transform:perspective(20em) translateY(.8em) rotateX(-75deg)}30%{opacity:1}100%{opacity:1;transform:perspective(20em) rotateX(10deg) rotateY(6deg)}}',
        '@-webkit-keyframes obGl{0%,35%{background-position:130% 0}100%{background-position:-40% 0}}',
        '@keyframes obGl{0%,35%{background-position:130% 0}100%{background-position:-40% 0}}',
        '.ls-badges-wrap.tb-wait .ob-in,.ls-badges-wrap.tb-wait .ob-in-r,.ls-badges-wrap.tb-wait .ob-in:after,.ls-badges-wrap.tb-wait .ob-in-r:after{-webkit-animation-play-state:paused;animation-play-state:paused}',
        /* ================= ІСКРА (без рамок) ================= */
        '.ls-sk{--c:#fff;position:relative;display:-webkit-inline-box;display:inline-flex;-webkit-box-align:center;align-items:center;color:var(--c);font:900 1em/1.15 Roboto,"Segoe UI","LG Smart UI",Arial,sans-serif;letter-spacing:.03em;white-space:nowrap;--d:#555;text-shadow:0 .06em 0 var(--d),0 .12em 0 var(--d),0 .18em 0 var(--d),0 .3em .3em rgba(0,0,0,.85),0 0 .5em rgba(0,0,0,.7)}',
        '.ls-sk svg{width:1.1em;height:1.1em;margin-right:.32em;-webkit-flex-shrink:0;flex-shrink:0;-webkit-filter:drop-shadow(0 .08em .12em #000) drop-shadow(0 0 .3em rgba(0,0,0,.8));filter:drop-shadow(0 .08em .12em #000) drop-shadow(0 0 .3em rgba(0,0,0,.8))}',
        '.ls-sk .ob-t b{font-weight:900}',
        '.sk-type{--c:#ffd400}.sk-type.is-tv{--c:#a14dff}.sk-type.is-show{--c:#00e0e0}',
        '.sk-q{--c:#fff}.sk-au{--c:#fff}.sk-ctry{--c:#ff2a3a}.sk-ep{--c:#ff7a00}.sk-vote{--c:#00c8ff}.sk-info{--c:#ff1f8e}.sk-year{--c:#00d040}',
        '.ls-sk .tb-b{color:#2f7bff}.ls-sk .tb-y{color:#ffd400}.ls-sk .tb-r{color:#ff2a3a}.ls-sk .tb-w{color:#fff}.ls-sk .tb-g{color:#22c55e}.ls-sk .tb-o{color:#ff9933}',
        '.sk-fl{display:block;width:1.9em;height:1.3em;border-radius:.18em;background-size:cover;background-position:center;box-shadow:0 .1em .3em rgba(0,0,0,.8)}',
        '.ls-sk svg{-webkit-filter:drop-shadow(0 .06em 0 var(--d)) drop-shadow(0 .12em 0 var(--d)) drop-shadow(0 .25em .2em rgba(0,0,0,.8));filter:drop-shadow(0 .06em 0 var(--d)) drop-shadow(0 .12em 0 var(--d)) drop-shadow(0 .25em .2em rgba(0,0,0,.8))}',
        '.ls-sk .ob-t b{display:inline-block}',
        '.sk-type{--d:#6e5a00}.sk-type.is-tv{--d:#3d1270}.sk-type.is-show{--d:#005e5e}.sk-q{--d:#5a5a5a}.sk-au{--d:#4a4a4a}.sk-ctry{--d:#6e0b14}.sk-ep{--d:#6e3400}.sk-vote{--d:#00506e}.sk-info{--d:#6e0d3c}.sk-year{--d:#005a1c}',
        '.ls-sk .tb-b{text-shadow:0 .06em 0 #0c2a6e,0 .12em 0 #0c2a6e,0 .18em 0 #0c2a6e,0 .3em .3em rgba(0,0,0,.85)}.ls-sk .tb-y{text-shadow:0 .06em 0 #6e5a00,0 .12em 0 #6e5a00,0 .18em 0 #6e5a00,0 .3em .3em rgba(0,0,0,.85)}.ls-sk .tb-r{text-shadow:0 .06em 0 #6e0b14,0 .12em 0 #6e0b14,0 .18em 0 #6e0b14,0 .3em .3em rgba(0,0,0,.85)}.ls-sk .tb-g{text-shadow:0 .06em 0 #0d5a2a,0 .12em 0 #0d5a2a,0 .3em .3em rgba(0,0,0,.85)}',
        '.sk-pt{position:absolute;width:.25em;height:.25em;margin:-.125em 0 0 -.125em;border-radius:50%;background:#fff;box-shadow:0 0 .35em currentColor,0 0 .7em currentColor;pointer-events:none;z-index:5}',
        '.sk-pt--em{width:.22em;height:.34em;background:#ffd36b;box-shadow:0 0 .4em #ff7a00}',
        '.sk-pt--cf{width:.28em;height:.16em;border-radius:.03em;box-shadow:none;margin:0}',
        '.sk-pt--sn{width:auto;height:auto;background:none;box-shadow:none;font-size:.65em;line-height:1;color:#fff;text-shadow:0 0 .3em #bfe6ff}',
        '.sk-pt--sm{width:.6em;height:.6em;margin:-.3em 0 0 -.3em;background:rgba(220,220,230,.55);box-shadow:none;-webkit-filter:blur(.15em);filter:blur(.15em)}',
        '.sk-ripple{position:absolute;left:-.4em;top:-.35em;right:-.4em;bottom:-.35em;border:.12em solid currentColor;border-radius:1em;box-shadow:0 0 .4em currentColor;pointer-events:none}',
        '.sk-clip{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;border-radius:inherit;pointer-events:none}',
        '.sk-trc{position:absolute;width:60px;height:2px;-webkit-transform-origin:0 50%;transform-origin:0 50%;background:linear-gradient(90deg,transparent,#ffe9a8 60%,#fff);box-shadow:0 0 6px #ffd36b;pointer-events:none}',
        '.sk-hole{position:absolute;width:2.2em;height:2.2em;margin:-1.1em 0 0 -1.1em;pointer-events:none}.sk-hole svg{width:100%;height:100%;overflow:visible}',
        '.sk-hfl{position:absolute;width:2em;height:2em;margin:-1em 0 0 -1em;border-radius:50%;background:radial-gradient(circle,#fff 0 18%,#ffd36b 35%,rgba(255,140,0,.5) 55%,transparent 72%);pointer-events:none}',
        '.sk-spk{position:absolute;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#ffe7a0;box-shadow:0 0 4px #ffb300;pointer-events:none}',
        '.sk-dbr{position:absolute;width:3px;height:3px;background:rgba(220,220,220,.9);pointer-events:none}',
        '.sk-bul{position:absolute;width:.3em;height:.75em;margin-left:-.15em;border-radius:.2em;background:linear-gradient(#fff,#bfe6ff);box-shadow:0 0 .4em #fff,0 0 .8em #9fd8ff;pointer-events:none;z-index:6}',
        '.sk-bfl{position:absolute;width:1.6em;height:1.6em;margin:-.8em 0 0 -.8em;border-radius:50%;background:radial-gradient(circle,#fff 0 20%,rgba(191,230,255,.8) 40%,transparent 70%);pointer-events:none;z-index:6}',
        '.sk-sn{position:absolute;color:#fff;font-size:.75em;line-height:1;text-shadow:0 0 .35em #bfe6ff,0 0 .6em #7cc8ff;pointer-events:none;z-index:6}',
        '.sk-pt--st{width:auto;height:auto;background:none;box-shadow:none;font-size:.7em;line-height:1;color:#fff;text-shadow:0 0 .4em currentColor,0 0 .8em currentColor}',
        '.sk-glint{position:absolute;left:-.2em;top:-.2em;right:-.2em;bottom:-.2em;pointer-events:none;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.95) 50%,transparent 70%);background-size:300% 100%;background-position:130% 0;mix-blend-mode:overlay}',
        '.sk-laser{position:absolute;left:-.3em;top:-.25em;right:-.3em;bottom:-.25em;border:.12em solid currentColor;border-radius:.3em;box-shadow:0 0 .4em currentColor,inset 0 0 .3em currentColor;pointer-events:none}',
        '.ls-sk.sk-zap{text-shadow:-.08em 0 #9fd0ff,.08em 0 #fff,0 0 .5em #9fd0ff,0 0 1em #5b8cff}',
        '@-webkit-keyframes skFade{0%{opacity:0}100%{opacity:1}}@keyframes skFade{0%{opacity:0}100%{opacity:1}}',
        '@-webkit-keyframes skTrail{0%{-webkit-transform:scaleX(0);opacity:1}40%{-webkit-transform:scaleX(1);opacity:1}100%{-webkit-transform:scaleX(1);opacity:0}}',
        '@keyframes skTrail{0%{transform:scaleX(0);opacity:1}40%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}',
        '@-webkit-keyframes skDot{0%{left:0;opacity:1}40%{left:100%;opacity:1}55%,100%{left:100%;opacity:0}}',
        '@keyframes skDot{0%{left:0;opacity:1}40%{left:100%;opacity:1}55%,100%{left:100%;opacity:0}}',
        '.ls-badges-wrap[data-style="spark"] .ls-pos > *{margin:0 0 .42em 0}',
        '.ls-badges-wrap[data-style="spark"] .ls-u.ls-sk{display:-webkit-inline-box !important;display:inline-flex !important;height:auto;padding:.05em 0 !important;border:none !important;border-radius:0;background:none !important;box-shadow:none !important;font-size:1.05em !important;min-width:0;overflow:visible}',
        '.ls-badges-wrap[data-style="spark"] .ls-u > span{overflow:visible;text-overflow:clip}',
        '.ls-badges-wrap[data-style="spark"] .ls-u.sk-ep,.ls-badges-wrap[data-style="spark"] .ls-u.sk-info{font-size:.88em !important}',
        '.ls-badges-wrap[data-style="spark"] .ls-pos{-webkit-flex-shrink:0;flex-shrink:0}',

        /* ================= ЄДИНА ГЕОМЕТРІЯ (v1.7) ================= */
        '.ls-badges-wrap{font-family:var(--ls-font,inherit)}',
        '.ls-badges-wrap .ls-rowbox{left:.55em;right:.55em}',
        '.ls-badges-wrap .ls-rowbox--top{top:.55em}',
        '.ls-badges-wrap .ls-rowbox--bot{bottom:.55em}',
        '.ls-badges-wrap .ls-pos{max-width:100%}',
        '.ls-badges-wrap .ls-pos > *{margin:0 0 .3em 0}',
        '.ls-badges-wrap .ls-pos > *:last-child{margin-bottom:0}',
        /* кути не переносяться, а стискаються — тому всі низи і всі верхи на одній лінії */
        '.ls-badges-wrap .ls-rowbox,.ls-badges-wrap .ls-rowbox--bot{flex-wrap:nowrap}',
        '.ls-badges-wrap .ls-pos{min-width:0;flex:0 .15 auto}',
        '.ls-badges-wrap .ls-pos.ls-flexy{flex-shrink:4}',
        '.ls-badges-wrap .ls-rowbox > .ls-pos + .ls-pos{padding-left:.3em}',
        '.ls-inl{display:flex;flex-wrap:wrap;align-items:center;max-width:100%}',
        '.ls-badges-wrap .ls-pos > .ls-inl{margin:0 !important}',
        '.ls-badges-wrap .ls-pos > .ls-inl:last-child{margin-bottom:-.3em !important}',
        '.ls-inl > *{margin:0 .3em .3em 0 !important}',
        '.ls-inl > *:last-child{margin-right:0 !important}',
        '.ls-pos--tr .ls-inl,.ls-pos--br .ls-inl{justify-content:flex-end}',
        '.ls-pos--tc .ls-inl,.ls-pos--bc .ls-inl{justify-content:center}',
        '.ls-u > span{overflow:hidden;text-overflow:ellipsis;min-width:0}',

        /* кожна мітка — однакова висота, відступи і рамка (прозора, якщо стиль без рамок) */
        '.ls-u{display:inline-flex !important;align-items:center;justify-content:center;box-sizing:border-box;height:1.9em;min-width:0;padding:0 .55em !important;margin:0;border:.12em solid transparent !important;border-radius:.55em;font-size:.8em !important;font-weight:800;line-height:1;white-space:nowrap;letter-spacing:.01em;position:static !important;max-width:100% !important;overflow:hidden}',
        '.ls-u svg{width:1.15em !important;height:1.15em !important;margin:0 .3em 0 0 !important}',
        '.ls-u .ls-flag{width:1.75em;height:1.25em;margin:0;border-radius:.2em}',
        '.ls-u.ls-i--country .ls-flag{margin:0}',
        '.ls-u.ls-b--ep svg{margin:0 0 0 .25em !important}',
        'body[data-ls-font="pixel"] .ls-badges-wrap .ls-u{font-size:.58em !important;height:2.5em}',

        /* --- Панель Obsidian: без рамок, неоновий текст із темною тінню --- */
        /* Панель Стильного інтерфейсу: лише букви й значки, без плашок і рамок */
        '.ls-badges-wrap[data-style="bare"] .ls-u{background:none !important;border:none !important;border-color:transparent !important;box-shadow:none !important;padding:0 .25em !important;font-weight:800 !important;text-shadow:0 0 .35em rgba(0,0,0,.95),0 1px 2px #000,0 0 1px #000 !important}',
        '.ls-badges-wrap[data-style="bare"] .ls-u svg{-webkit-filter:drop-shadow(0 1px 2px #000) drop-shadow(0 0 .3em rgba(0,0,0,.9));filter:drop-shadow(0 1px 2px #000) drop-shadow(0 0 .3em rgba(0,0,0,.9))}',
        'body[data-ls-contrast="smart"] .ls-badges-wrap[data-style="bare"][data-top="light"] .ls-rowbox--top .ls-u,body[data-ls-contrast="smart"] .ls-badges-wrap[data-style="bare"][data-bot="light"] .ls-rowbox--bot .ls-u{text-shadow:0 0 .5em #000,0 0 .25em #000,0 1px 2px #000,0 0 1px #000 !important}',
        '.ls-badges-wrap[data-style="panel"] .ls-u{background:none !important;border-color:transparent !important;box-shadow:none !important;padding:0 .3em !important;text-shadow:0 0 .5em currentColor,0 1px 3px #000,0 0 2px #000}',
        '.ls-badges-wrap[data-style="panel"] .ls-u svg{-webkit-filter:drop-shadow(0 0 .25em currentColor) drop-shadow(0 1px 2px #000);filter:drop-shadow(0 0 .25em currentColor) drop-shadow(0 1px 2px #000)}',

        /* --- Неонова панель: усе в неонових рамках --- */
        '.ls-badges-wrap[data-style="neon"] .ls-u{background:rgba(4,4,10,.82) !important;border-color:currentColor !important;box-shadow:0 0 .6em -.1em currentColor,inset 0 0 .45em -.2em currentColor;text-shadow:0 0 .45em currentColor}',
        '.ls-badges-wrap[data-style="neon"] .ls-u svg{-webkit-filter:drop-shadow(0 0 .25em currentColor);filter:drop-shadow(0 0 .25em currentColor)}',
        '.ls-badges-wrap[data-style="neon"] .ls-i--year{color:#fff}',

        /* --- Панель Apple TV: матове скло, білий текст, кольорові лише іконки --- */
        '.ls-badges-wrap[data-style="appletv"] .ls-u{color:#fff !important;background:rgba(255,255,255,.17) !important;border-color:rgba(255,255,255,.25) !important;border-radius:1em;font-weight:600;-webkit-backdrop-filter:blur(12px) saturate(1.5);backdrop-filter:blur(12px) saturate(1.5);box-shadow:0 .15em .6em rgba(0,0,0,.28);text-shadow:0 1px 2px rgba(0,0,0,.35)}',
        '.ls-badges-wrap[data-style="appletv"] .ls-i--vote svg{color:#ffd60a}',
        '.ls-badges-wrap[data-style="appletv"] .ls-i--quality svg{color:#30d158}',
        '.ls-badges-wrap[data-style="appletv"] .ls-i--movie svg{color:#ff375f}',
        '.ls-badges-wrap[data-style="appletv"] .ls-i--tv svg{color:#64d2ff}',
        '.ls-badges-wrap[data-style="appletv"] .ls-i--show svg{color:#ff9f0a}',
        '.ls-badges-wrap[data-style="appletv"] .ls-i--ep svg{color:#ffd60a}',
        '.ls-badges-wrap[data-style="appletv"] .ls-i--next svg{color:#bf5af2}',
        '.ls-badges-wrap[data-style="appletv"] .ls-au--ua{box-shadow:inset 0 -.18em 0 #ffd400,0 .15em .6em rgba(0,0,0,.28)}',
        '.ls-badges-wrap[data-style="appletv"] .ls-au--en{box-shadow:inset 0 -.18em 0 #2f9bff,0 .15em .6em rgba(0,0,0,.28)}',
        '.ls-badges-wrap[data-style="appletv"] .ls-au--pl{box-shadow:inset 0 -.18em 0 #ff2e4d,0 .15em .6em rgba(0,0,0,.28)}',

        /* --- Кінотеатр: чорне із золотом, шрифт із засічками --- */
        '.ls-badges-wrap[data-style="gold"] .ls-u{color:#e9c46a !important;background:rgba(10,8,4,.85) !important;border-color:rgba(212,175,55,.8) !important;border-width:.08em !important;border-radius:.3em;font-weight:700;letter-spacing:.04em;box-shadow:0 .15em .5em rgba(0,0,0,.55);text-shadow:0 1px 2px #000}',
        '.ls-badges-wrap[data-style="gold"] .ls-u svg{color:#d4af37}',
        '.ls-badges-wrap[data-style="gold"] .ls-i--vote.v-low{color:#e07a5f !important}',

        /* кольорові плашки в сітці */
        '.ls-badges-wrap[data-style="color"] .ls-u{border-radius:.35em}',
        '.ls-badges-wrap[data-style="color"] .ls-au{background:rgba(4,4,10,.85)}',
        '.ls-badges-wrap .ls-u.has-flag{background:none !important;border-color:transparent !important;box-shadow:none !important}',
        '.ls-badges-wrap[data-style="neon"] .ls-u.has-flag,.ls-badges-wrap[data-style="gold"] .ls-u.has-flag{background:rgba(4,4,10,.82) !important;border-color:rgba(255,255,255,.35) !important}',
        '.ls-badges-wrap[data-style="appletv"] .ls-u.has-flag{background:rgba(255,255,255,.17) !important;border-color:rgba(255,255,255,.25) !important}',

        /* мінімалістичний — теж зі шрифтом */
        '.ls-mstrip{font-family:var(--ls-font,inherit)}',

        /* ================= КОНТРАСТ (3.0) ================= */
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap .ls-u{font-weight:800 !important}',
        /* Obsidian: була без фону — тепер темна підкладка */
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap[data-style="panel"] .ls-u{background:rgba(0,0,0,.66) !important;border-radius:.45em;padding:0 .5em !important;text-shadow:0 0 .4em currentColor,0 1px 2px #000 !important}',
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap[data-style="neon"] .ls-u{background:rgba(2,2,8,.94) !important}',
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap[data-style="gold"] .ls-u{background:rgba(8,6,2,.94) !important;border-width:.12em !important}',
        /* Apple TV: темне скло замість світлого — білий текст читається на будь-якому постері */
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap[data-style="appletv"] .ls-u{background:rgba(16,16,22,.68) !important;border-color:rgba(255,255,255,.38) !important;text-shadow:0 1px 2px rgba(0,0,0,.9)}',
        /* Кольорові плашки: тінь-обвідка і тінь під текстом */
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap[data-style="color"] .ls-u{box-shadow:0 0 0 .09em rgba(0,0,0,.55),0 .15em .55em rgba(0,0,0,.6) !important;text-shadow:0 1px 1px rgba(0,0,0,.5)}',
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap[data-style="color"] .ls-b--type{background:rgba(0,0,0,.66) !important;padding:0 .5em !important;border-radius:.35em}',
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap[data-style="color"] .ls-au{background:rgba(0,0,0,.9) !important}',
        /* Мінімалістичний: щільніші смуги */
        'body:not([data-ls-contrast="soft"]) .ls-mstrip--top{background:linear-gradient(to bottom,rgba(0,0,0,.92),rgba(0,0,0,.55) 60%,rgba(0,0,0,0)) !important}',
        'body:not([data-ls-contrast="soft"]) .ls-mstrip--bot{background:linear-gradient(to top,rgba(0,0,0,.94),rgba(0,0,0,.6) 60%,rgba(0,0,0,0)) !important}',
        /* Розумний контраст: світла частина постера — плашки майже непрозорі; темна — світла обвідка */
        'body[data-ls-contrast="smart"] .ls-badges-wrap:not([data-style="color"]):not([data-style="bare"])[data-top="light"] .ls-rowbox--top .ls-u:not(.has-flag),body[data-ls-contrast="smart"] .ls-badges-wrap:not([data-style="color"]):not([data-style="bare"])[data-bot="light"] .ls-rowbox--bot .ls-u:not(.has-flag),body[data-ls-contrast="smart"] .ls-badges-wrap[data-style="color"][data-top="light"] .ls-rowbox--top .ls-b--type,body[data-ls-contrast="smart"] .ls-badges-wrap[data-style="color"][data-bot="light"] .ls-rowbox--bot .ls-b--type{background:rgba(0,0,0,.88) !important;box-shadow:0 .1em .6em rgba(0,0,0,.7) !important}',
        'body[data-ls-contrast="smart"] .ls-badges-wrap:not([data-style="bare"])[data-top="dark"] .ls-rowbox--top .ls-u:not(.has-flag),body[data-ls-contrast="smart"] .ls-badges-wrap:not([data-style="bare"])[data-bot="dark"] .ls-rowbox--bot .ls-u:not(.has-flag){border-color:rgba(255,255,255,.42) !important}',
        'body[data-ls-contrast="smart"] .ls-badges-wrap[data-top="light"] .ls-mstrip--top{background:linear-gradient(to bottom,rgba(0,0,0,.97),rgba(0,0,0,.75) 60%,rgba(0,0,0,0)) !important}',
        'body[data-ls-contrast="smart"] .ls-badges-wrap[data-bot="light"] .ls-mstrip--bot{background:linear-gradient(to top,rgba(0,0,0,.97),rgba(0,0,0,.78) 60%,rgba(0,0,0,0)) !important}',
        'body:not([data-ls-contrast="soft"]) .ls-badges-wrap .ls-u.has-flag .ls-flag{box-shadow:0 0 0 .1em rgba(0,0,0,.6),0 0 .5em rgba(0,0,0,.7)}',
        '.ls-badges-wrap[data-style="tablo"] .ls-u.ls-tb{display:flex !important;height:auto;padding:0 !important;border:none !important;border-radius:0;font-size:1.05em !important;overflow:visible;text-shadow:none !important;background:none !important;box-shadow:none !important}'

    ].join('\n');

    function injectCss() {
        if (document.getElementById('ls-style')) return;
        var st = document.createElement('style');
        st.id = 'ls-style';
        st.textContent = CSS;
        document.head.appendChild(st);
    }

    /* ------------------------------------------------------------------ */
    /*  Застосування налаштувань                                           */
    /* ------------------------------------------------------------------ */

    function toggle(cls, on) {
        document.body.classList[on ? 'add' : 'remove'](cls);
    }

    function apply() {
        var on = opt('enabled');
        var clock = Lampa.Storage.get(ID + '_clock', 'big');

        toggle('ls-on', on);
        toggle('ls-badges', on && opt('badges'));
        toggle('ls-clock', on && clock !== 'native');
        toggle('ls-clock-accent', on && clock === 'accent');
        var themed = !!suiTheme();
        toggle('ls-full-bg', on && !themed && opt('full_bg'));
        toggle('ls-full-poster', themed || opt('full_poster'));
        toggle('ls-full-round', on && !themed && opt('full_round'));
        var contrast = Lampa.Storage.get(ID + '_contrast', 'smart') + '';
        document.body.setAttribute('data-ls-contrast', on ? contrast : 'soft');

        applyFont();

        var accent = ACCENTS[Lampa.Storage.get(ID + '_accent', 'teal')] || ACCENTS.teal;
        document.documentElement.style.setProperty('--ls-accent', accent);

        if (on && clock !== 'native') startClock(); else stopClock();

        var cards = document.querySelectorAll('.card');
        for (var i = 0; i < cards.length; i++) {
            if (on && opt('badges')) decorate(cards[i]);
            else removeBadges(cards[i]);
        }
    }

    /* ------------------------------------------------------------------ */
    /*  Годинник                                                           */
    /* ------------------------------------------------------------------ */

    var clockTimer = null;

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function renderClock() {
        var el = document.querySelector('.ls-hclock');
        if (!el) {
            var body = document.querySelector('.head__body');
            if (!body) return;
            el = document.createElement('div');
            el.className = 'ls-hclock';
            el.innerHTML = '<div class="ls-hclock__time"></div><div class="ls-hclock__date"><div class="ls-hclock__day"></div><div class="ls-hclock__week"></div></div>';
            body.appendChild(el);
        }

        var d = new Date();
        var day = d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
        var week = WEEKDAYS[d.getDay()];

        el.querySelector('.ls-hclock__time').innerHTML = pad(d.getHours()) + ':<span class="ls-min">' + pad(d.getMinutes()) + '</span>';
        el.querySelector('.ls-hclock__day').textContent = day;
        el.querySelector('.ls-hclock__week').textContent = week;
    }

    function startClock() {
        renderClock();
        if (!clockTimer) clockTimer = setInterval(renderClock, 10 * 1000);
    }

    function stopClock() {
        clearInterval(clockTimer);
        clockTimer = null;
        var el = document.querySelector('.ls-hclock');
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    /* ------------------------------------------------------------------ */
    /*  Кеш даних серіалів (TMDB)                                          */
    /* ------------------------------------------------------------------ */

    var CACHE_KEY = ID + '_tv_cache';
    var CACHE_TTL = 1000 * 60 * 60 * 6; // 6 годин
    var CACHE_MAX = 400;
    var cache = {};
    var saveTimer = null;

    function loadCache() {
        try { cache = Lampa.Storage.get(CACHE_KEY, '{}') || {}; } catch (e) { cache = {}; }
        if (typeof cache !== 'object') cache = {};
    }

    function saveCache() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(function () {
            var keys = Object.keys(cache);
            if (keys.length > CACHE_MAX) {
                keys.sort(function (a, b) { return cache[a].time - cache[b].time; });
                for (var i = 0; i < keys.length - CACHE_MAX; i++) delete cache[keys[i]];
            }
            Lampa.Storage.set(CACHE_KEY, cache);
        }, 1500);
    }

    var queue = [];
    var waiting = {};
    var active = 0;
    var MAX_ACTIVE = 3;
    var network = null;

    function tvInfo(id, callback) {
        tmdbInfo('tv', id, callback);
    }

    function tmdbInfo(method, id, callback) {
        id = method === 'tv' ? id : 'm' + id; // ключ кешу: серіали — як раніше, фільми — з «m»
        var hit = cache[id];
        if (hit && Date.now() - hit.time < CACHE_TTL) return callback(hit.data);

        if (waiting[id]) return waiting[id].push(callback);
        waiting[id] = [callback];
        queue.push(id);
        pump();
    }

    function pump() {
        if (!network) network = new Lampa.Reguest();

        while (active < MAX_ACTIVE && queue.length) {
            (function (id) {
                active++;
                var path = (id + '').charAt(0) === 'm' ? 'movie/' + (id + '').slice(1) : 'tv/' + id;
                var url = Lampa.TMDB.api(path + '?api_key=' + Lampa.TMDB.key() + '&language=uk');

                var done = function (json) {
                    active--;
                    var data = null;
                    try { if (typeof json === 'string') json = JSON.parse(json); } catch (e) { json = null; }

                    if (json && json.id) {
                        data = compact(json);
                        cache[id] = { time: Date.now(), data: data };
                        saveCache();
                    }

                    var cbs = waiting[id] || [];
                    delete waiting[id];
                    for (var i = 0; i < cbs.length; i++) cbs[i](data);
                    pump();
                };

                network.silent(url, done, function () { done(null); });
            })(queue.shift());
        }
    }

    function compact(j) {
        var last = j.last_episode_to_air;
        var next = j.next_episode_to_air;
        var count = 0;

        if (last && j.seasons) {
            for (var i = 0; i < j.seasons.length; i++) {
                if (j.seasons[i].season_number === last.season_number) count = j.seasons[i].episode_count;
            }
        }

        return {
            status: j.status || '',
            last: last ? { s: last.season_number, e: last.episode_number, total: count } : null,
            next: next ? next.air_date : null,
            countries: (j.origin_country && j.origin_country.length) ? j.origin_country
                : (j.production_countries || []).map(function (c) { return c.iso_3166_1; })
        };
    }

    /* ------------------------------------------------------------------ */
    /*  Мітки на постерах                                                  */
    /* ------------------------------------------------------------------ */

    /* Іконки (обведення кольором тексту) */
    function svg(path) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
    }

    var ICON = {
        star:     svg('<path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93z"/>'),
        gauge:    svg('<path d="M4.2 18.5A9 9 0 1 1 19.8 18.5"/><path d="M12 14l3.2-4.2"/><circle cx="12" cy="14.6" r="1.3"/>'),
        tv:       svg('<rect x="3" y="6" width="18" height="12.5" rx="2.2"/><path d="M8.5 2.8L12 6l3.5-3.2"/>'),
        film:     svg('<rect x="3.5" y="3.5" width="17" height="17" rx="2.2"/><path d="M8 3.5v17M16 3.5v17M3.5 8.5H8M3.5 15.5H8M16 8.5h4.5M16 15.5h4.5"/>'),
        globe:    svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>'),
        check:    svg('<circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16.2 9.5"/>'),
        clock:    svg('<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>'),
        calendar: svg('<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
        signal:   svg('<path d="M5 12.5a7 7 0 0 1 14 0"/><path d="M8.5 12.5a3.5 3.5 0 0 1 7 0"/><circle cx="12" cy="17" r="1.6"/>')
    };

    function item(cls, icon, text) {
        var el = document.createElement('div');
        el.className = 'ls-i ls-i--' + cls;
        el.innerHTML = (icon || '') + '<span>' + esc(text) + '</span>';
        return el;
    }

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    /* TV: новини, реаліті, ток-шоу (жанри TMDB) */
    function isShow(d) {
        var ids = [].concat(d.genre_ids || []);
        if (d.genres) for (var i = 0; i < d.genres.length; i++) ids.push(d.genres[i].id);
        for (var j = 0; j < ids.length; j++) if (ids[j] === 10763 || ids[j] === 10764 || ids[j] === 10767) return true;
        return false;
    }

    function isTv(d) {
        return !!(d.name || d.original_name || d.first_air_date || d.number_of_seasons || d.method === 'tv' || d.media_type === 'tv');
    }

    function yearOf(d) {
        var date = d.release_date || d.first_air_date || d.last_air_date || '';
        var y = (date + '').slice(0, 4);
        return /^\d{4}$/.test(y) ? y : d.release_year && d.release_year !== '0000' ? d.release_year : '';
    }

    function countryAsFlag() {
        var v = Lampa.Storage.get(ID + '_country_view', '') + '';
        if (v === 'text') return false;
        if (v === 'flag') return true;
        var old = Lampa.Storage.get(ID + '_flags', true);
        return !(old === false || old === 'false');
    }

    function countryOf(d) {
        if (d.origin_country && d.origin_country.length) return d.origin_country[0];
        if (d.production_countries && d.production_countries.length) return d.production_countries[0].iso_3166_1 || '';
        return '';
    }

    function voteClass(v) {
        return v >= 8.2 ? 'v-hi' : v >= 6.5 ? 'v-mid' : 'v-low';
    }

    function qualityOf(d) {
        var q = (d.release_quality || d.quality || '') + '';
        if (!q) return '';
        var u = q.toUpperCase();
        if (/2160|4K|UHD/.test(u)) return '4K';
        if (/1080/.test(u)) return '1080P';
        if (/720/.test(u)) return '720P';
        if (/CAM|TS\b|TELESYNC/.test(u)) return 'CAM';
        if (/WEB|BD|BLU|HDRIP|DVD/.test(u)) return u.length > 8 ? 'HD' : u;
        return u.length > 8 ? u.slice(0, 8) : u;
    }

    function daysUntil(dateStr) {
        var p = (dateStr || '').split('-');
        if (p.length < 3) return null;
        var target = new Date(+p[0], +p[1] - 1, +p[2]);
        var now = new Date();
        var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        return Math.round((target - today) / 86400000);
    }

    function removeBadges(card) {
        var w = card.querySelector('.ls-badges-wrap');
        if (w && w.parentNode) w.parentNode.removeChild(w);
        card.ls_done = false;
    }

    function redecorate() {
        var cards = document.querySelectorAll('.card');
        for (var i = 0; i < cards.length; i++) {
            removeBadges(cards[i]);
            if (opt('enabled') && opt('badges')) decorate(cards[i]);
        }
    }

    var STYLES = ['spark', 'tablo', 'bolt', 'neon', 'color'];
    var PANEL_SKINS = ['bare', 'panel', 'neon', 'appletv', 'gold'];

    function badgeStyle() {
        var st = Lampa.Storage.get(ID + '_style', 'tablo') + '';
        // старі стилі (панель СІ, Obsidian, Apple TV, кінотеатр, мінімалістичний) прибрано — замість них «Іскра»
        return STYLES.indexOf(st) >= 0 ? st : 'tablo';
    }

    /* ---------------- Звукові доріжки: лише EN / UA / PL ---------------- */

    var AUDIO_ORDER = ['UA', 'EN', 'PL'];

    /* Будь-яка мова, крім української та польської, показується як EN */
    function langToAudio(code) {
        code = (code || '').toLowerCase();
        if (code === 'uk' || code === 'ua' || code === 'ukr') return 'UA';
        if (code === 'pl' || code === 'pol') return 'PL';
        return 'EN';
    }

    function sortAudio(list) {
        var out = [];
        for (var i = 0; i < AUDIO_ORDER.length; i++) if (list.indexOf(AUDIO_ORDER[i]) >= 0) out.push(AUDIO_ORDER[i]);
        return out;
    }

    function addAudio(model, lang) {
        if (model.audio.indexOf(lang) < 0) model.audio.push(lang);
        model.audio = sortAudio(model.audio);
    }

    /* Розпізнаємо мову озвучки: поле languages від парсера + назва роздачі */
    var RX_UA = /(\bukr\b|\bukrainian\b|\bua\b|укр|україн|украин|toloka|uaflix)/i;
    var RX_PL = /(\bpol\b|\bpolish\b|\bpolsk|\blektor\b|dubbing[\s._-]*pl\b|\bpl[\s._-]*dub|\bpldub|\bdubpl|\bpl\b|польськ|польск)/i;
    /* субтитри — це не доріжка: вирізаємо їх перед пошуком */
    var RX_SUBS = /(sub(?:s|titles?)?\s*[\(\[:]?\s*(?:[a-z]{3}\s*,\s*)*pol[^)\]]*[\)\]]?|\bplsub\b|\bpl[\s._-]*sub|napisy[\s._-]*pl|\bnapisy\b|субтитр[^|,;\]]*)/gi;

    function detectLangs(results) {
        var found = [];
        function add(l) { if (found.indexOf(l) < 0) found.push(l); }

        for (var i = 0; i < results.length && i < 300; i++) {
            var r = results[i] || {};
            var langs = [].concat(r.languages || r.Languages || []);

            // аудіодоріжки з ffprobe (якщо парсер їх віддає)
            var ff = r.ffprobe || [];
            for (var f = 0; f < ff.length; f++) {
                if (ff[f] && ff[f].codec_type === 'audio' && ff[f].tags && ff[f].tags.language) langs.push(ff[f].tags.language);
            }

            for (var j = 0; j < langs.length; j++) {
                var code = (langs[j] + '').toLowerCase();
                if (code === 'ukr' || code === 'uk' || code === 'ua') add('UA');
                else if (code === 'pol' || code === 'pl') add('PL');
                else if (code && code !== 'und') add('EN'); // інші мови — як EN
            }

            var title = (r.Title || r.title || '') + ' ' + [].concat(r.voices || r.Voices || [], (r.info && r.info.voices) || []).join(' ');
            if (RX_UA.test(title)) add('UA');
            if (/\beng\b|\benglish\b|англ/i.test(title.replace(RX_SUBS, ' '))) add('EN');
            if (RX_PL.test(title.replace(RX_SUBS, ' '))) add('PL');
        }
        return found;
    }

    /* Найкраща якість серед роздач (без екранок); якщо є лише екранки — CAM */
    var RX_CAM = /\b(camrip|cam|ts|telesync|tc|telecine|hdts|hdtc|tsrip)\b|экранк|екранк/i;

    function detectQuality(results) {
        var best = 0, cam = false;

        for (var i = 0; i < results.length && i < 300; i++) {
            var r = results[i] || {};
            var title = (r.Title || r.title || '') + '';
            var info = r.info || {};
            var q = parseInt(info.quality || r.quality, 10) || 0;

            if (!q) {
                if (/2160p|\b4k\b|\buhd\b/i.test(title)) q = 2160;
                else if (/1080[pi]/i.test(title)) q = 1080;
                else if (/720p/i.test(title)) q = 720;
                else if (/480p|dvdrip|\bsd\b/i.test(title)) q = 480;
            }

            // відео з ffprobe — найточніше
            var ff = r.ffprobe || [];
            for (var f = 0; f < ff.length; f++) {
                var v = ff[f];
                if (v && v.codec_type === 'video' && v.width) {
                    var byWidth = v.width >= 3200 ? 2160 : v.width >= 1800 ? 1080 : v.width >= 1200 ? 720 : 480;
                    if (byWidth > q) q = byWidth;
                }
            }

            if (!q) continue;
            if (RX_CAM.test(title)) { cam = true; continue; }
            if (q > best) best = q;
        }

        if (best >= 2160) return '4K';
        if (best >= 1080) return '1080P';
        if (best >= 720) return '720P';
        if (best > 0) return 'SD';
        return cam ? 'CAM' : '';
    }

    function normUrl(url) {
        url = (url || '') + '';
        url = url.replace(/^\s+|\s+$/g, '').replace(/\/+$/, '');
        if (!url) return '';
        if (url.toLowerCase() === 'jacred.xyz') url = 'jac.red';
        if (!/^https?:\/\//i.test(url)) {
            if (Lampa.Utils && Lampa.Utils.checkEmptyUrl) url = Lampa.Utils.checkEmptyUrl(url);
            else url = (/^(\d+\.){3}\d+|localhost/.test(url) ? 'http://' : 'https://') + url;
        }
        return url.replace(/\/+$/, '');
    }

    /* Список парсерів: ваші з налаштувань Lampa, потім резервний */
    function parserList() {
        var src = Lampa.Storage.get(ID + '_audio_src', 'auto');
        var list = [];
        if (src === 'tmdb') return list;

        function add(url, key) {
            url = normUrl(url);
            if (!url) return;
            for (var i = 0; i < list.length; i++) if (list[i].url === url) return;
            list.push({ url: url, key: key || '' });
        }

        var type = Lampa.Storage.get('parser_torrent_type', 'jackett');
        if (!type || type === 'jackett') {
            add(Lampa.Storage.get('jackett_url', ''), Lampa.Storage.get('jackett_key', ''));
            add(Lampa.Storage.get('jackett_url_two', ''), Lampa.Storage.get('jackett_key_two', ''));
        }

        if (src === 'auto') {
            var fb = Lampa.Storage.get(ID + '_audio_fallback', 'jac-red.ru');
            if (fb && fb !== 'none') add(fb, '');
        }
        return list;
    }

    function useParser() {
        if (Lampa.Storage.get(ID + '_audio_src', 'auto') === 'tmdb') return false;
        return parserList().length > 0 || !!plJackett() || opt('pl_dub');
    }

    function parserUrl(p, d) {
        var tv = isTv(d);
        var title = d.title || d.name || '';
        var orig = d.original_title || d.original_name || title;
        var year = yearOf(d);

        return p.url + '/api/v2.0/indexers/all/results?apikey=' + encodeURIComponent(p.key) +
            '&Query=' + encodeURIComponent(orig) +
            '&title=' + encodeURIComponent(title) +
            '&title_original=' + encodeURIComponent(orig) +
            (year ? '&year=' + encodeURIComponent(year) : '') +
            '&is_serial=' + (tv ? '2' : '1') +
            '&Category[]=' + (tv ? '5000' : '2000');
    }

    /* Пробуємо парсери по черзі, поки якийсь не відповість */
    function askParsers(d, done) {
        var list = parserList();
        var idx = 0;

        function next() {
            if (idx >= list.length) return done(null, null);
            var p = list[idx++];

            if (aNetwork.timeout) aNetwork.timeout(15000);
            aNetwork.silent(parserUrl(p, d), function (json) {
                try { if (typeof json === 'string') json = JSON.parse(json); } catch (e) { json = null; }
                var results = json && (json.Results || json.results);
                if (results && results.length) done(results, p);
                else next();
            }, next);
        }
        next();
    }

    /* ---------------- Польські джерела ---------------- */

    function plainTitle(str) {
        return (str || '').toLowerCase()
            .replace(/[ąà]/g, 'a').replace(/[ćç]/g, 'c').replace(/ę/g, 'e').replace(/ł/g, 'l').replace(/ń/g, 'n')
            .replace(/ó/g, 'o').replace(/ś/g, 's').replace(/[źż]/g, 'z')
            .replace(/&/g, ' and ').replace(/[^a-z0-9а-яіїєґё]+/g, ' ').replace(/^\s+|\s+$/g, '');
    }

    function plJackett() {
        return null; // польські роздачі тепер дає сервер (Devil-Torrents)
        var url = normUrl(Lampa.Storage.get(ID + '_pl_jackett_url', ''));
        return url ? { url: url, key: Lampa.Storage.get(ID + '_pl_jackett_key', '') + '' } : null;
    }

    /* Ваш Jackett з польськими трекерами: шукаємо PL (і UA) у роздачах */
    function askPlJackett(d, done) {
        var p = plJackett();
        if (!p) return done(null);

        aNetwork.silent(parserUrl(p, d), function (json) {
            try { if (typeof json === 'string') json = JSON.parse(json); } catch (e) { json = null; }
            var results = json && (json.Results || json.results);
            done(results ? detectLangs(results) : null);
        }, function () { done(null); });
    }

    /* dubbingpedia.pl: чи є польський дубляж саме цього фільму / серіалу */
    var DP_API = 'https://dubbingpedia.pl/w/api.php';

    function askDubbingpedia(d, done) {
        if (!opt('pl_dub')) return done(null);

        var orig = d.original_title || d.original_name || '';
        var origPlain = plainTitle(orig);
        var year = parseInt(yearOf(d), 10) || 0;
        if (!origPlain) return done(null);

        // спершу шукаємо «назва + рік», потім просто назву
        var queries = year ? [origPlain + ' ' + year, origPlain] : [origPlain];

        function check(q, next) {
            var searchUrl = DP_API + '?action=query&list=search&srwhat=text&srlimit=8&srprop=&format=json&origin=*&srsearch=' + encodeURIComponent(q);

            aNetwork.silent(searchUrl, function (json) {
                try { if (typeof json === 'string') json = JSON.parse(json); } catch (e) { json = null; }
                var hits = json && json.query && json.query.search;
                if (!hits) return done(null);
                if (!hits.length) return next();

                var titles = [];
                for (var i = 0; i < hits.length; i++) titles.push(hits[i].title);

                var pagesUrl = DP_API + '?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&formatversion=2&origin=*&titles=' + encodeURIComponent(titles.join('|'));

                aNetwork.silent(pagesUrl, function (json2) {
                    try { if (typeof json2 === 'string') json2 = JSON.parse(json2); } catch (e) { json2 = null; }
                    var pages = json2 && json2.query && json2.query.pages;
                    if (!pages) return done(null);

                    for (var j = 0; j < pages.length; j++) {
                        var rev = pages[j].revisions && pages[j].revisions[0];
                        var text = rev ? (rev.slots && rev.slots.main ? rev.slots.main.content : rev.content) || '' : '';

                        // лише сторінки фільмів і серіалів, не ігри та не актори
                        if (!/\{\{\s*(film|serial|anime|program)/i.test(text)) continue;

                        var o = text.match(/\|\s*tytuł oryginalny\s*=\s*([^\n|]+)/i);
                        if (!o || plainTitle(o[1]) !== origPlain) continue;

                        var r = text.match(/\|\s*rok\s*=\s*(\d{4})/i);
                        if (year && r && Math.abs(parseInt(r[1], 10) - year) > 1 && !isTv(d)) continue;

                        return done(['PL']);
                    }
                    next();
                }, function () { done(null); });
            }, function () { done(null); });
        }

        var qi = 0;
        (function loop() {
            if (qi >= queries.length) return done([]);
            check(queries[qi++], loop);
        })();
    }

    var aQueue = [];
    var aWaiting = {};
    var aActive = 0;
    var aNetwork = null;

    function resetAudio() {
        for (var k in cache) if (k.indexOf('a') === 0 && k.indexOf('_') > 0 && /^a\d*_/.test(k)) delete cache[k];
        saveCache();
    }

    function audioInfo(data, callback) {
        var key = 'a4_' + (isTv(data) ? 'tv' : 'mv') + '_' + data.id;
        var hit = cache[key];
        if (hit && Date.now() - hit.time < CACHE_TTL * 4) return callback(hit.data);

        if (aWaiting[key]) return aWaiting[key].push(callback);
        aWaiting[key] = [callback];
        aQueue.push({ key: key, data: data });
        aPump();
    }

    /* Свій сервер Каганця: доріжки визначає сервер і віддає кілька байтів (а не сотні роздач на ТВ) */
    var ownAudioOff = false;
    function ownAudioBase() {
        if (ownAudioOff || Lampa.Storage.get(ID + '_audio_src', 'auto') === 'tmdb') return '';
        var l = parserList();
        for (var i = 0; i < l.length; i++) if (/kaganets\.pp\.ua/i.test(l[i].url)) return l[i].url;
        return '';
    }

    function askOwnAudio(base, d, done) {
        var dev = '';
        try { dev = localStorage.getItem('kg_fx_dev') || ''; } catch (e) { }
        var url = base + '/jm/audio?id=' + encodeURIComponent(d.id) + '&tv=' + (isTv(d) ? '1' : '0') +
            '&title=' + encodeURIComponent(d.title || d.name || '') +
            '&orig=' + encodeURIComponent(d.original_title || d.original_name || d.title || d.name || '') +
            '&year=' + encodeURIComponent(yearOf(d) || '') + '&box_mac=' + encodeURIComponent(dev);
        var x = new XMLHttpRequest();
        x.open('GET', url, true);
        x.timeout = 35000;
        x.onload = function () {
            var j = null;
            try { j = JSON.parse(x.responseText); } catch (e) { }
            if (x.status === 200 && j && j.a) return done(j);
            if (x.status === 404) ownAudioOff = true;   // старий сервер без /jm/audio — працюємо по-старому
            done(null);
        };
        x.onerror = x.ontimeout = function () { done(null); };
        x.send();
    }

    function aPump() {
        if (!aNetwork) aNetwork = new Lampa.Reguest();
        var own = ownAudioBase();

        while (aActive < (own ? 4 : 2) && aQueue.length) {
            (function (job) {
                aActive++;

                var found = null;      // null — жодне джерело не відповіло; інакше { a: [...], q: '' }
                var left = 3;

                var part = false;
                function merge(list, quality) {
                    if (list) {
                        if (!found) found = { a: [], q: '' };
                        for (var i = 0; i < list.length; i++) if (found.a.indexOf(list[i]) < 0) found.a.push(list[i]);
                        if (quality && !found.q) found.q = quality;
                    }
                    if (--left) return;

                    aActive--;
                    if (found) {
                        // польські ще шукаються на сервері — запам'ятовуємо лише на годину
                        cache[job.key] = { time: part ? Date.now() - CACHE_TTL * 4 + 3600000 : Date.now(), data: found };
                        saveCache();
                    }

                    var cbs = aWaiting[job.key] || [];
                    delete aWaiting[job.key];
                    for (var j = 0; j < cbs.length; j++) cbs[j](found);
                    aPump();
                }

                function viaParsers() {
                    askParsers(job.data, function (results) { merge(results ? detectLangs(results) : null, results ? detectQuality(results) : ''); });
                }
                if (own) {
                    askOwnAudio(own, job.data, function (j) {
                        if (!j) return viaParsers();
                        if (j.p) part = true;
                        merge(j.a, j.q || '');
                    });
                } else viaParsers();
                askPlJackett(job.data, function (list) { merge(list); });
                askDubbingpedia(job.data, function (list) { merge(list); });
            })(aQueue.shift());
        }
    }

    /* Кнопка в налаштуваннях: перевірка на «Дюні 2» */
    function testParser() {
        if (!aNetwork) aNetwork = new Lampa.Reguest();
        Lampa.Noty.show(t('ls_audio_test_run'));

        var probe = { id: 693134, title: 'Дюна: Частина друга', original_title: 'Dune: Part Two', release_date: '2024-02-27' };

        askParsers(probe, function (results, p) {
            var msg = results
                ? t('ls_audio_test_ok').replace('{url}', p.url).replace('{n}', results.length).replace('{langs}', sortAudio(detectLangs(results)).join(', ') || '—') + ' · ' + t('ls_el_quality') + ': ' + (detectQuality(results) || '—')
                : t('ls_audio_test_fail');

            askDubbingpedia(probe, function (dp) {
                if (opt('pl_dub')) msg += ' · dubbingpedia.pl: ' + (dp === null ? t('ls_test_noanswer') : dp.length ? 'PL ✓' : '—');

                askPlJackett(probe, function (pj) {
                    if (plJackett()) msg += ' · ' + t('ls_pl_jackett_short') + ': ' + (pj === null ? t('ls_test_noanswer') : (sortAudio(pj).join(', ') || '—'));
                    Lampa.Noty.show(msg);
                });
            });
        });
    }

    function audioHtml(lang) {
        var view = Lampa.Storage.get(ID + '_audio_view', 'color');
        var cls = 'ls-au ls-au--' + lang.toLowerCase();

        if (view === 'flag' && LANG_FLAG[lang]) return '<div class="' + cls + ' has-flag" title="' + lang + '">' + LANG_FLAG[lang] + '</div>';
        return '<div class="' + cls + '">' + lang + '</div>';
    }

    /* Збираємо все, що показуємо на постері, в одну модель */
    function buildModel(data) {
        var tv = isTv(data);
        var vote = parseFloat(data.vote_average);
        vote = vote > 0 ? Math.min(vote, 10) : 0;

        var model = {
            tv: tv,
            cat: tv ? (isShow(data) ? 'show' : 'tv') : 'movie',
            type: tv ? (isShow(data) ? t('ls_type_show') : t('ls_type_tv')) : t('ls_type_movie'),
            vote: vote ? vote.toFixed(1) : '',
            voteCls: vote ? voteClass(vote) : '',
            country: (countryOf(data) || '').toUpperCase(),
            quality: qualityOf(data),
            year: yearOf(data),
            ep: null,      // { text, done }
            info: null,    // { text, cls, kind: 'next' | 'status' }
            audio: []      // ['UA', 'EN', 'PL']
        };

        // оригінальна доріжка є завжди
        if (data.original_language) addAudio(model, langToAudio(data.original_language));

        return model;
    }

    function applySeries(model, info) {
        if (info.last && info.last.s) {
            var done = !!(info.last.total && info.last.e >= info.last.total);
            model.ep = {
                done: done,
                text: done ? 'S' + info.last.s : 'S' + info.last.s + ' ' + info.last.e + (info.last.total ? '/' + info.last.total : '')
            };
        }

        var n = info.next ? daysUntil(info.next) : null;

        if (n !== null && n >= 0) {
            model.info = { kind: 'next', cls: '', text: n === 0 ? t('ls_today') : n === 1 ? t('ls_tomorrow') : t('ls_in_days').replace('{n}', n) };
        } else if (info.status) {
            var s = info.status.toLowerCase();
            var key = /return|production/.test(s) ? 'returning' : /cancel/.test(s) ? 'canceled' : /end/.test(s) ? 'ended' : /plan/.test(s) ? 'planned' : '';
            if (key) model.info = { kind: 'status', cls: 'st-' + key, text: t('ls_status_' + key) };
        }
    }

    function flagHtml(code) {
        if (!code || !/^[A-Z]{2}$/.test(code)) return '';
        return '<img class="ls-flag" src="https://flagcdn.com/w40/' + code.toLowerCase() + '.png" alt="' + code + '" onerror="this.parentNode&&this.parentNode.classList.remove(\'has-flag\');this.outerHTML=\'' + code + '\'">';
    }

    function countryHtml(code) {
        return countryAsFlag() && flagHtml(code) ? flagHtml(code) : esc(code);
    }

    function el(tag, cls, html) {
        var e = document.createElement(tag);
        if (cls) e.className = cls;
        if (html !== undefined) e.innerHTML = html;
        return e;
    }

    /* Елементи моделі, які є що показати, з місцем і порядком */
    function placed(m) {
        var has = {
            type: true,
            vote: !!m.vote,
            quality: !!m.quality,
            year: !!m.year,
            country: !!m.country,
            audio: opt('audio') && m.audio.length > 0,
            ep: !!m.ep,
            info: !!m.info
        };

        var slots = { tl: [], tc: [], tr: [], bl: [], bc: [], br: [], ml: [], mr: [] };

        // Тема Obsidian сама малює тип серіалу (зліва вгорі), рейтинг, якість, рік
        // і серії (знизу) — наші мітки не дублюємо і ставимо в правий верхній кут
        var obs = suiTheme() === 'obsidian';
        var OBS_POS = { type: 0, country: 1, audio: 2, info: 3 };
        // з Obsidian лишаємо тільки тип (Фільм/Серіал/TV), країну і звукові доріжки — решту тема показує сама
        if (obs) { has.vote = has.quality = has.year = has.ep = has.info = false; }

        for (var i = 0; i < LAYOUT_KINDS.length; i++) {
            var kind = LAYOUT_KINDS[i];
            if (!has[kind]) continue;
            var l = layoutOf(kind);
            if (obs) {
                // вибране вручну місце зверху чи посередині — лишаємо; інакше — справа вгорі
                var chosen = Lampa.Storage.get(ID + '_pos_set_' + kind, false);
                var okPos = (chosen === true || chosen === 'true') && (l.pos === 'off' || OBS_ALLOWED.indexOf(l.pos) >= 0);
                // за замовчуванням: зліва вгорі — тип, під ним звукові доріжки; справа вгорі — країна
                l = { pos: okPos ? l.pos : (kind === 'type' || kind === 'audio' ? 'tl' : 'tr'), ord: OBS_POS[kind] != null ? OBS_POS[kind] : 9 };
            }
            if (!slots[l.pos]) continue; // приховано
            slots[l.pos].push({ kind: kind, ord: l.ord, idx: i });
        }

        for (var p in slots) {
            slots[p].sort(function (a, b) { return a.ord - b.ord || a.idx - b.idx; });
        }
        return slots;
    }

    function audioNodes(m) {
        var out = [];
        for (var i = 0; i < m.audio.length; i++) {
            var tmp = document.createElement('div');
            tmp.innerHTML = audioHtml(m.audio[i]);
            out.push(tmp.firstChild);
        }
        return out;
    }

    /* Панелі (Obsidian, неонова, Apple TV, кінотеатр): один елемент */
    function panelUnit(kind, m) {
        var n;
        if (kind === 'audio') return audioNodes(m);
        if (kind === 'type') { n = item(m.cat, m.cat === 'movie' ? ICON.film : m.cat === 'show' ? ICON.signal : ICON.tv, m.type); n.classList.add('ls-cat'); }
        if (kind === 'vote') { n = item('vote', ICON.star, m.vote); n.classList.add(m.voteCls); }
        if (kind === 'quality') n = item('quality', ICON.gauge, m.quality);
        if (kind === 'year') n = item('year', '', m.year);
        if (kind === 'country') {
            var flag = countryAsFlag() && flagHtml(m.country);
            n = el('div', 'ls-i ls-i--country' + (flag ? ' has-flag' : ''), (flag ? '' : ICON.globe) + '<span>' + countryHtml(m.country) + '</span>');
        }
        if (kind === 'ep') { n = item('ep', m.ep.done ? ICON.check : ICON.clock, m.ep.text); n.classList.add(m.ep.done ? 'ep-done' : 'ep-wait'); }
        if (kind === 'info') { n = item(m.info.kind, m.info.kind === 'next' ? ICON.calendar : ICON.signal, m.info.text); if (m.info.cls) n.classList.add(m.info.cls); }
        return [n];
    }

    /* Кольорові плашки: один елемент */
    function colorUnit(kind, m) {
        function b(cls, html) { return el('div', 'ls-b ls-b--' + cls, html); }
        var n;
        if (kind === 'audio') return audioNodes(m);
        if (kind === 'type') { n = b('type', esc(m.type)); n.classList.add('is-' + m.cat); }
        if (kind === 'vote') { n = b('vote', m.vote); n.classList.add(m.voteCls); }
        if (kind === 'quality') n = b('quality', esc(m.quality));
        if (kind === 'year') n = b('year', esc(m.year));
        if (kind === 'country') { n = b('country', countryHtml(m.country)); if (countryAsFlag() && flagHtml(m.country)) n.classList.add('has-flag'); }
        if (kind === 'ep') { n = b('ep', esc(m.ep.text) + (m.ep.done ? ' ✓' : ICON.clock)); n.classList.add(m.ep.done ? 'ep-done' : 'ep-wait'); }
        if (kind === 'info') { n = b(m.info.kind, esc(m.info.text)); if (m.info.cls) n.classList.add(m.info.cls); }
        return [n];
    }

    /* Мінімалістичний: один елемент */
    function minimalUnit(kind, m, pos) {
        if (kind === 'audio') return audioNodes(m);
        if (kind === 'type') {
            var tab = pos === 'tc' || pos === 'bc';
            return [el('div', (tab ? 'ls-min-tab ' : 'ls-mtxt ') + 'is-' + m.cat, esc(m.type))];
        }
        if (kind === 'country') {
            var flag = countryAsFlag() && flagHtml(m.country);
            return [el('div', 'ls-mtxt ls-min-country' + (flag ? ' has-flag' : ''), countryHtml(m.country))];
        }
        var text = kind === 'ep' ? m.ep.text : kind === 'info' ? m.info.text : m[kind];
        return [el('div', 'ls-mtxt', esc(text))];
    }

    function fill(box, list, unit, m, pos) {
        for (var i = 0; i < list.length; i++) {
            var nodes = unit(list[i].kind, m, pos);
            for (var j = 0; j < nodes.length; j++) if (nodes[j]) box.appendChild(nodes[j]);
        }
    }

    /* Сітка з шести місць: однакові відступи від країв, однакова висота міток.
       Рейтинг і якість, що стоять поруч в одному місці, — в один рядок. */
    var INLINE_KINDS = ['vote', 'quality'];

    function renderGrid(wrap, m, unit, inline) {
        var slots = placed(m);

        [['top', ['tl', 'tc', 'tr']], ['bot', ['bl', 'bc', 'br']]].forEach(function (row) {
            var box = el('div', 'ls-rowbox ls-rowbox--' + row[0]);

            row[1].forEach(function (p) {
                if (!slots[p].length) return;
                var col = el('div', 'ls-pos ls-pos--' + p);
                var line = null;

                slots[p].forEach(function (sl) {
                    var nodes = unit(sl.kind, m, p);
                    var join = inline && INLINE_KINDS.indexOf(sl.kind) >= 0;

                    if (join) {
                        if (!line) { line = el('div', 'ls-inl'); col.appendChild(line); col.classList.add('ls-flexy'); }
                    } else line = null;

                    nodes.forEach(function (n) {
                        if (!n) return;
                        n.classList.add('ls-u');
                        (join ? line : col).appendChild(n);
                    });
                });

                box.appendChild(col);
            });

            if (box.childNodes.length) wrap.appendChild(box);
        });

        // середина постера: зліва / справа
        ['ml', 'mr'].forEach(function (p) {
            if (!slots[p] || !slots[p].length) return;
            var col = el('div', 'ls-pos ls-pos--' + p);
            slots[p].forEach(function (sl) {
                unit(sl.kind, m, p).forEach(function (n) { if (!n) return; n.classList.add('ls-u'); col.appendChild(n); });
            });
            wrap.appendChild(col);
        });
    }

    function renderPanel(wrap, m) {
        renderGrid(wrap, m, panelUnit, true);
    }

    /* Стиль 2 — «Мінімалістичний»: смуги зверху й знизу */
    function renderMinimal(wrap, m) {
        var slots = placed(m);

        [['top', ['tl', 'tc', 'tr']], ['bot', ['bl', 'bc', 'br']]].forEach(function (strip) {
            var ps = strip[1];
            if (!slots[ps[0]].length && !slots[ps[1]].length && !slots[ps[2]].length) return;
            var box = el('div', 'ls-mstrip ls-mstrip--' + strip[0]);
            ['l', 'c', 'r'].forEach(function (side, i) {
                var sec = el('div', 'ls-msec ls-msec--' + side);
                fill(sec, slots[ps[i]], minimalUnit, m, ps[i]);
                box.appendChild(sec);
            });
            wrap.appendChild(box);
        });
        ['ml', 'mr'].forEach(function (p) {
            if (!slots[p] || !slots[p].length) return;
            var col = el('div', 'ls-pos ls-pos--' + p);
            fill(col, slots[p], minimalUnit, m, p);
            wrap.appendChild(col);
        });
    }

    /* Кольорові плашки */
    function renderColor(wrap, m) {
        renderGrid(wrap, m, colorUnit, false);
    }

    /* Стиль «Табло»: перекидні плитки. Тип, якість, рейтинг і рік обертаються
       зліва направо, доріжки — зверху вниз. Кожен рядок анімується один раз:
       коли картка вперше з'являється (нова категорія — знову один раз). */
    var TB_FLAG = { UA: ['tb-b', 'tb-y'], EN: ['tb-b', 'tb-r'], PL: ['tb-w', 'tb-r'] };
    /* Країна: дві літери в кольорах її прапора */
    var B = 'tb-b', Y = 'tb-y', R = 'tb-r', W = 'tb-w', G = 'tb-g', O = 'tb-o', K = 'tb-k';
    var TB_CTRY = {
        UA: [B, Y], US: [B, R], GB: [B, R], PL: [W, R], DE: [R, Y], FR: [B, R], IT: [G, R], ES: [R, Y], PT: [G, R],
        JP: [W, R], KR: [B, R], CN: [R, Y], IN: [O, G], CA: [R, W], AU: [B, R], NZ: [B, R], IE: [G, O], NL: [R, B],
        BE: [Y, R], SE: [B, Y], NO: [R, B], DK: [R, W], FI: [W, B], CZ: [B, R], SK: [W, B], AT: [R, W], CH: [R, W],
        HU: [R, G], RO: [B, Y], BG: [W, G], GR: [B, W], TR: [R, W], MX: [G, R], BR: [G, Y], AR: [B, W], CO: [Y, B],
        CL: [B, R], ZA: [G, Y], EG: [R, W], IL: [B, W], TH: [R, B], PH: [B, R], ID: [R, W], HK: [R, W], TW: [R, B],
        LT: [Y, G], LV: [R, W], EE: [B, W], GE: [W, R], KZ: [B, Y], IS: [B, R], HR: [R, B], RS: [R, B], SI: [W, B]
    };

    function tbRow(text, cls, wrap, vertical, letterCls) {
        var row = el('div', 'ls-tb ' + cls);
        var key = cls + ':' + text;
        var seen = wrap.__tbSeen || (wrap.__tbSeen = {});
        var now = Date.now();
        // поки картка не на екрані — анімація чекає (на паузі); перші ~3 с після
        // появи на екрані анімуємо всі рядки (дані ще доходять), далі — лише нові
        var fresh = !seen[key] || !wrap.__tbVisT || now - wrap.__tbVisT < 3000;
        var anim = fresh && Lampa.Storage.get(ID + '_tablo_anim', true) !== false && Lampa.Storage.get(ID + '_tablo_anim', true) !== 'false';
        if (!seen[key]) seen[key] = now;
        if (anim) {
            var n = wrap.__tbN = (wrap.__tbN || 0) + 1;
            row.classList.add(vertical ? 'tb-in-v' : 'tb-in-h');
            row.style.animationDelay = ((n - 1) * 0.28) + 's';
        }
        String(text).split('').forEach(function (c, i) {
            var t = el('span', 'tb-c' + (c === ' ' ? ' tb-sp' : '') + (letterCls && letterCls[i] ? ' ' + letterCls[i] : ''));
            t.textContent = c;
            if (anim && c !== ' ') {
                t.classList.add(vertical ? 'tb-fv' : 'tb-fh');
                t.style.animationDelay = (((wrap.__tbN - 1) * 0.28) + 0.18 + i * 0.07) + 's';
            }
            row.appendChild(t);
        });
        return row;
    }

    function tabloUnit(kind, m, pos, wrap) {
        if (kind === 'audio') return m.audio.map(function (l) { return tbRow(l, 'tb-au', wrap, true, TB_FLAG[l]); });
        if (kind === 'type') return [tbRow(String(m.type).toUpperCase(), 'tb-type is-' + m.cat, wrap)];
        if (kind === 'quality') return [tbRow(String(m.quality).toUpperCase(), 'tb-q', wrap)];
        if (kind === 'vote') return [tbRow('★' + m.vote, 'tb-vote ' + m.voteCls, wrap)];
        if (kind === 'year') return [tbRow(m.year, 'tb-year', wrap)];
        if (kind === 'country') {
            var asFlag = countryAsFlag() && /^[A-Z]{2}$/.test(m.country);
            var r = asFlag ? tbRow(' ', 'tb-ctry', wrap) : tbRow(m.country, 'tb-ctry', wrap, false, TB_CTRY[m.country] || null);
            if (asFlag) {
                r.innerHTML = '';
                var fl = el('span', 'tb-c tb-flag' + (r.classList.contains('tb-in-h') ? ' tb-fh' : ''));
                fl.style.backgroundImage = 'url(https://flagcdn.com/w80/' + m.country.toLowerCase() + '.png)';
                fl.style.animationDelay = (parseFloat(r.style.animationDelay || '0') + 0.18) + 's';
                r.appendChild(fl);
            }
            return [r];
        }
        if (kind === 'ep') return [tbRow(String(m.ep.text).toUpperCase(), 'tb-ep' + (m.ep.done ? ' ep-done' : ''), wrap)];
        if (kind === 'info') return [tbRow(String(m.info.text).toUpperCase().replace(/^ЧЕРЕЗ\s+/, 'ЗА ').replace(/\s*ДН[^\s]*$/, 'Д'), 'tb-info', wrap)];
        return [];
    }

    /* Стиль «Блискавка»: 3D-бруски чистих кольорів; при появі картки — розряд,
       спалах, бруски вилітають з розворотом і застигають */
    function bxEl(text, cls, wrap, right) {
        var key = 'bx:' + cls + ':' + text;
        var seen = wrap.__tbSeen || (wrap.__tbSeen = {});
        var now = Date.now();
        var fresh = !seen[key] || !wrap.__tbVisT || now - wrap.__tbVisT < 3000;
        var on = Lampa.Storage.get(ID + '_tablo_anim', true);
        var anim = fresh && on !== false && on !== 'false';
        if (!seen[key]) seen[key] = now;
        var b = el('div', 'ls-bx ' + cls);
        b.textContent = text;
        if (anim) {
            var n = wrap.__tbN = (wrap.__tbN || 0) + 1;
            b.classList.add(right ? 'bx-in-r' : 'bx-in');
            b.style.animationDelay = (0.12 + (n - 1) * 0.08) + 's';
            wrap.__bxAnim = true;
        }
        return b;
    }

    function boltUnit(kind, m, pos, wrap) {
        var right = pos === 'tr' || pos === 'br';
        if (kind === 'audio') return m.audio.map(function (l) {
            var b = bxEl('', 'bx-au', wrap, right), cs = TB_FLAG[l] || [];
            l.split('').forEach(function (ch, i) { var sp = el('span', cs[i] || ''); sp.textContent = ch; b.appendChild(sp); });
            return b;
        });
        if (kind === 'type') return [bxEl(String(m.type).toUpperCase(), 'bx-type is-' + m.cat, wrap, right)];
        if (kind === 'quality') return [bxEl(String(m.quality).toUpperCase(), 'bx-q', wrap, right)];
        if (kind === 'vote') return [bxEl('★ ' + m.vote, 'bx-vote', wrap, right)];
        if (kind === 'year') return [bxEl(m.year, 'bx-year', wrap, right)];
        if (kind === 'ep') return [bxEl(String(m.ep.text).toUpperCase(), 'bx-ep', wrap, right)];
        if (kind === 'info') return [bxEl(String(m.info.text).toUpperCase().replace(/^ЧЕРЕЗ\s+/, 'ЗА ').replace(/\s*ДН[^\s]*$/, 'Д'), 'bx-info', wrap, right)];
        if (kind === 'country') {
            if (countryAsFlag() && /^[A-Z]{2}$/.test(m.country)) {
                var f = bxEl('', 'bx-flag', wrap, right);
                f.style.backgroundImage = 'url(https://flagcdn.com/w80/' + m.country.toLowerCase() + '.png)';
                return [f];
            }
            return [bxEl(m.country, 'bx-ctry', wrap, right)];
        }
        return [];
    }

    /* Стиль «Обсидіан 3D»: глянцеві плити чорного скла з іконками Obsidian,
       кольорове світіння літер і смужка знизу; піднімаються з поворотом один раз */
    function obEl(icon, text, cls, wrap, right, letters) {
        var key = 'ob:' + cls + ':' + text;
        var seen = wrap.__tbSeen || (wrap.__tbSeen = {});
        var now = Date.now();
        var fresh = !seen[key] || !wrap.__tbVisT || now - wrap.__tbVisT < 3000;
        var on = Lampa.Storage.get(ID + '_tablo_anim', true);
        var anim = fresh && on !== false && on !== 'false';
        if (!seen[key]) seen[key] = now;
        var b = el('div', 'ls-ob ' + cls, icon || '');
        var sp = el('span', 'ob-t');
        if (letters) String(text).split('').forEach(function (ch, i) { var x = el('b', letters[i] || ''); x.textContent = ch; sp.appendChild(x); });
        else sp.textContent = text;
        if (text !== '') b.appendChild(sp);
        if (anim) {
            var n = wrap.__tbN = (wrap.__tbN || 0) + 1;
            b.classList.add(right ? 'ob-in-r' : 'ob-in');
            b.style.animationDelay = (0.05 + (n - 1) * 0.08) + 's';
        }
        return b;
    }

    function obsidUnit(kind, m, pos, wrap) {
        var right = pos === 'tr' || pos === 'br';
        if (kind === 'audio') return m.audio.map(function (l) { return obEl('', l, 'ob-au', wrap, right, TB_FLAG[l]); });
        if (kind === 'type') return [obEl(m.cat === 'movie' ? ICON.film : m.cat === 'show' ? ICON.signal : ICON.tv, String(m.type).toUpperCase(), 'ob-type is-' + m.cat, wrap, right)];
        if (kind === 'quality') return [obEl(ICON.gauge, String(m.quality).toUpperCase(), 'ob-q', wrap, right)];
        if (kind === 'vote') return [obEl(ICON.star, m.vote, 'ob-vote', wrap, right)];
        if (kind === 'year') return [obEl('', m.year, 'ob-year', wrap, right)];
        if (kind === 'ep') return [obEl(m.ep.done ? ICON.check : ICON.clock, String(m.ep.text).toUpperCase(), 'ob-ep', wrap, right)];
        if (kind === 'info') return [obEl(m.info.kind === 'next' ? ICON.calendar : ICON.signal, String(m.info.text).toUpperCase().replace(/^ЧЕРЕЗ\s+/, 'ЗА ').replace(/\s*ДН[^\s]*$/, 'Д'), 'ob-info', wrap, right)];
        if (kind === 'country') {
            if (countryAsFlag() && /^[A-Z]{2}$/.test(m.country)) {
                var f = obEl('', '', 'ob-flag', wrap, right);
                f.appendChild(el('i', 'ob-fl'));
                f.lastChild.style.backgroundImage = 'url(https://flagcdn.com/w80/' + m.country.toLowerCase() + '.png)';
                return [f];
            }
            return [obEl(ICON.globe, m.country, 'ob-ctry', wrap, right, TB_CTRY[m.country] || null)];
        }
        return [];
    }

    /* Стиль «Іскра»: без рамок — іконки Obsidian і чисті кольорові літери;
       при появі під кожною міткою пробігає іскра й лишає світний слід */
    function skEl(icon, text, cls, wrap, right, letters) {
        var b = obEl(icon, text, cls, wrap, right, letters);
        var anim = /\bob-in(-r)?\b/.test(b.className);
        b.className = b.className.replace('ls-ob', 'ls-sk').replace(/\bob-in(-r)?\b/, '');
        b.style.animationDelay = '';
        // літери окремими елементами (для ефектів «вибух», «вихор»)
        var t = b.querySelector('.ob-t');
        if (t && !t.querySelector('b')) {
            var txt = t.textContent; t.textContent = '';
            txt.split('').forEach(function (ch) { var x = el('b', ''); x.textContent = ch === ' ' ? '\u00a0' : ch; t.appendChild(x); });
        }
        if (anim) {
            b.style.opacity = '0';
            b.__skI = (wrap.__skQ || (wrap.__skQ = [])).length;
            b.__skR = right;
            wrap.__skQ.push(b);
        }
        return b;
    }

    /* ---- Іскра: поява й спецефекти (Web Animations) ---- */
    function skR(a, b) { return a + Math.random() * (b - a); }
    function skPick(v, list) { return v === 'random' ? list[Math.floor(Math.random() * list.length)] : v; }
    var SK_IN = ['fall', 'zoom', 'blast', 'slam', 'vortex', 'rocket', 'tele'];
    var SK_FX = ['bullets', 'glint', 'fire', 'elec', 'glow', 'laser', 'stars', 'burst', 'confetti', 'snow', 'smoke', 'ripple', 'rainbow', 'pulse', 'flash'];

    function skAnim(node, frames, opt) {
        try { return node.animate(frames, opt); } catch (e) { node.style.opacity = ''; return null; }
    }
    function skParts(wrap, m, n, kind) {
        var wr = wrap.getBoundingClientRect(), r = m.getBoundingClientRect();
        var col = getComputedStyle(m).color;
        for (var i = 0; i < n; i++) (function () {
            var d = el('i', 'sk-pt' + (kind ? ' sk-pt--' + kind : ''));
            d.style.left = (r.left - wr.left + skR(0, r.width)) + 'px';
            d.style.top = (r.top - wr.top + (kind === 'em' ? r.height - 3 : r.height / 2)) + 'px';
            d.style.color = col;
            if (kind === 'st') d.textContent = '✦';
            if (kind === 'sn') d.textContent = '❄';
            if (kind === 'cf') { d.style.background = ['#ff2a3a', '#ffd400', '#2f7bff', '#00d040', '#ff1f8e', '#a14dff'][Math.floor(Math.random() * 6)]; d.style.top = (r.top - wr.top - 4) + 'px'; }
            if (kind === 'sn') d.style.top = (r.top - wr.top - 6) + 'px';
            wrap.appendChild(d);
            var a = skR(0, 6.283), dist = skR(14, 40);
            var fr = kind === 'em' ? [{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: 'translate(' + skR(-8, 8) + 'px,' + skR(-32, -14) + 'px) scale(.3)' }]
                : kind === 'cf' ? [{ opacity: 1, transform: 'translate(0,0) rotate(0)' }, { opacity: 1, transform: 'translate(' + skR(-14, 14) + 'px,' + skR(14, 34) + 'px) rotate(' + skR(180, 540) + 'deg)', offset: 0.8 }, { opacity: 0, transform: 'translate(' + skR(-18, 18) + 'px,' + skR(30, 44) + 'px) rotate(600deg)' }]
                : kind === 'sn' ? [{ opacity: 0, transform: 'translate(0,0) rotate(0)' }, { opacity: 1, transform: 'translate(' + skR(-6, 6) + 'px,10px) rotate(90deg)', offset: 0.3 }, { opacity: 0, transform: 'translate(' + skR(-10, 10) + 'px,' + skR(26, 40) + 'px) rotate(200deg)' }]
                : kind === 'sm' ? [{ opacity: 0.7, transform: 'translate(0,0) scale(.5)' }, { opacity: 0, transform: 'translate(' + skR(-10, 10) + 'px,' + skR(-26, -12) + 'px) scale(2.4)' }]
                : kind === 'st' ? [{ opacity: 0, transform: 'scale(0) rotate(0)' }, { opacity: 1, transform: 'scale(1.3) rotate(90deg)', offset: 0.4 }, { opacity: 0, transform: 'scale(0) rotate(180deg)' }]
                : [{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: 'translate(' + Math.cos(a) * dist + 'px,' + Math.sin(a) * dist + 'px) scale(.2)' }];
            var an = skAnim(d, fr, { duration: kind === 'sn' || kind === 'cf' ? skR(900, 1400) : kind === 'sm' ? skR(700, 1100) : skR(450, 850), delay: kind ? skR(0, 450) : 0, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
            if (an) an.onfinish = function () { if (d.parentNode) d.parentNode.removeChild(d); };
            else if (d.parentNode) d.parentNode.removeChild(d);
        })();
    }

    // «Постріл сніжинками»: з мітки вилітає світний заряд, вибухає і сніжинки осипаються
    function skShot(wrap, m) {
        var wr = wrap.getBoundingClientRect(), r = m.getBoundingClientRect();
        // постріл усередину постера: з верхніх міток — вниз, з нижніх — угору; іскри не виходять за постер
        var top = (r.top + r.height / 2) < (wr.top + wr.height / 2);
        var x = r.left - wr.left + r.width * skR(0.3, 0.7), y = top ? r.bottom - wr.top : r.top - wr.top;
        var up = (top ? -1 : 1) * skR(2.5, 4) * parseFloat(getComputedStyle(m).fontSize || 16);
        var box = wrap.querySelector('.sk-clip');
        if (!box) { box = el('div', 'sk-clip'); wrap.appendChild(box); }
        wrap = box;
        skAnim(m, [{ transform: 'none' }, { transform: 'translateY(.15em) scale(.96)', offset: 0.3 }, { transform: 'none' }], { duration: 220 });
        var b = el('i', 'sk-bul'); b.style.left = x + 'px'; b.style.top = y + 'px'; wrap.appendChild(b);
        if (top) b.style.transform = 'rotate(180deg)';
        var ba = skAnim(b, [{ opacity: 1, transform: 'translateY(0) scaleY(.6)' + (top ? ' rotate(180deg)' : '') }, { opacity: 1, transform: 'translateY(' + (-up) + 'px) scaleY(1.4)' + (top ? ' rotate(180deg)' : '') }], { duration: 280, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' });
        if (!ba) { if (b.parentNode) b.parentNode.removeChild(b); return; }
        ba.onfinish = function () {
            if (b.parentNode) b.parentNode.removeChild(b);
            var cy = y - up;
            var fl = el('i', 'sk-bfl'); fl.style.left = x + 'px'; fl.style.top = cy + 'px'; wrap.appendChild(fl);
            var fa = skAnim(fl, [{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(1.8)' }], { duration: 350, fill: 'both' });
            if (fa) fa.onfinish = function () { if (fl.parentNode) fl.parentNode.removeChild(fl); };
            for (var n = 0; n < 10; n++) (function (n) {
                var sn = el('i', 'sk-sn'); sn.textContent = '❄'; sn.style.left = x + 'px'; sn.style.top = cy + 'px'; wrap.appendChild(sn);
                var a = n / 10 * 6.283 + skR(-0.2, 0.2), d = skR(18, 34), ex = Math.cos(a) * d, ey = Math.sin(a) * d;
                var sa = skAnim(sn, [{ opacity: 1, transform: 'translate(-50%,-50%) translate(0,0) scale(.4) rotate(0)' }, { opacity: 1, transform: 'translate(-50%,-50%) translate(' + ex + 'px,' + ey + 'px) scale(1) rotate(120deg)', offset: 0.3 }, { opacity: 0, transform: 'translate(-50%,-50%) translate(' + (ex + skR(-8, 8)) + 'px,' + (ey + skR(40, 70)) + 'px) scale(.8) rotate(300deg)' }], { duration: skR(1500, 2100), easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' });
                if (sa) sa.onfinish = function () { if (sn.parentNode) sn.parentNode.removeChild(sn); };
                else if (sn.parentNode) sn.parentNode.removeChild(sn);
            })(n);
        };
    }

    // «Влучання куль»: трасер, спалах, іскри й уламки, отвір із тріщинами на постері (тане за ~2 с)
    function skHoleSvg() {
        var cr = '';
        for (var i = 0; i < 7; i++) {
            var a = i / 7 * 6.283 + skR(-0.3, 0.3), l = skR(9, 16), mx = Math.cos(a) * l * 0.5 + skR(-2, 2), my = Math.sin(a) * l * 0.5 + skR(-2, 2);
            cr += '<path d="M17 17 L' + (17 + mx).toFixed(1) + ' ' + (17 + my).toFixed(1) + ' L' + (17 + Math.cos(a) * l).toFixed(1) + ' ' + (17 + Math.sin(a) * l).toFixed(1) + '" stroke="rgba(255,255,255,.75)" stroke-width=".9" fill="none"/>';
        }
        return '<svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="9" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".7"/>' + cr + '<circle cx="17" cy="17" r="3.6" fill="#0b0b0b" stroke="rgba(255,255,255,.55)" stroke-width="1"/><circle cx="16" cy="16" r="1.2" fill="rgba(255,255,255,.35)"/></svg>';
    }
    function skBullet(wrap) {
        if (!wrap.parentNode) return;
        var box = wrap.querySelector('.sk-clip');
        if (!box) { box = el('div', 'sk-clip'); wrap.appendChild(box); }
        var W = wrap.offsetWidth, H = wrap.offsetHeight; if (!W || !H) return;
        var x = skR(0.2, 0.8) * W, y = skR(0.25, 0.75) * H;
        var sx = Math.random() < 0.5 ? -20 : W + 20, sy = skR(-20, H * 0.6);
        var dx = x - sx, dy = y - sy, len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx);
        var t = el('i', 'sk-trc'); t.style.left = sx + 'px'; t.style.top = sy + 'px'; box.appendChild(t);
        var ta = skAnim(t, [{ transform: 'rotate(' + ang + 'rad) translateX(0)' }, { transform: 'rotate(' + ang + 'rad) translateX(' + (len - 60) + 'px)' }], { duration: 110, easing: 'linear', fill: 'both' });
        if (!ta) { if (t.parentNode) t.parentNode.removeChild(t); return; }
        ta.onfinish = function () {
            if (t.parentNode) t.parentNode.removeChild(t);
            function tmp(cls, html, frames, dur) {
                var d = el('i', cls, html || ''); d.style.left = x + 'px'; d.style.top = y + 'px'; box.appendChild(d);
                var a = skAnim(d, frames, { duration: dur, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
                if (a) a.onfinish = function () { if (d.parentNode) d.parentNode.removeChild(d); }; else if (d.parentNode) d.parentNode.removeChild(d);
            }
            tmp('sk-hfl', '', [{ opacity: 1, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(1.6)' }], 220);
            tmp('sk-hole', skHoleSvg(), [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)', offset: 0.05 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], 2200);
            for (var n = 0; n < 9; n++) {
                var a2 = ang + Math.PI + skR(-1.1, 1.1), d2 = skR(10, 30);
                tmp(Math.random() < 0.6 ? 'sk-spk' : 'sk-dbr', '', [{ opacity: 1, transform: 'translate(0,0)' }, { opacity: 0, transform: 'translate(' + (Math.cos(a2) * d2).toFixed(1) + 'px,' + (Math.sin(a2) * d2 + skR(4, 14)).toFixed(1) + 'px) rotate(' + skR(0, 360).toFixed(0) + 'deg)' }], skR(300, 600));
            }
            skAnim(wrap, [{ transform: 'none' }, { transform: 'translate(1px,-1px)' }, { transform: 'translate(-1px,1px)' }, { transform: 'none' }], { duration: 140 });
        };
    }

    var SK_ENTER = {
        soft: function (m) { return [[{ opacity: 0, transform: 'translateY(.4em)' }, { opacity: 1, transform: 'none' }], 450, 'ease-out']; },
        zoom: function (m) { return [[{ opacity: 0, transform: 'perspective(20em) translateZ(14em) rotateX(25deg) rotateY(-25deg)' }, { opacity: 1, transform: 'perspective(20em) translateZ(0) scale(.92)', offset: 0.75 }, { opacity: 1, transform: 'none' }], 620, 'cubic-bezier(.55,0,.2,1)']; },
        slam: function (m) { return [[{ opacity: 0, transform: 'perspective(20em) translateY(-4em) translateZ(6em) scale(1.6) rotateX(-40deg)' }, { opacity: 1, transform: 'translateY(0) scale(1.3,.7)', offset: 0.55 }, { opacity: 1, transform: 'translateY(-.4em) scale(.92,1.12)', offset: 0.75 }, { opacity: 1, transform: 'none' }], 650, 'cubic-bezier(.5,0,.75,0)']; },
        rocket: function (m, right) { return [[{ opacity: 0, transform: 'perspective(20em) translateX(' + (right ? 10 : -10) + 'em) skewX(' + (right ? 40 : -40) + 'deg) rotateY(' + (right ? -60 : 60) + 'deg)' }, { opacity: 1, transform: 'translateX(' + (right ? -0.5 : 0.5) + 'em) skewX(' + (right ? -12 : 12) + 'deg)', offset: 0.7 }, { opacity: 1, transform: 'none' }], 600, 'cubic-bezier(.2,.9,.3,1.2)']; },
        tele: function (m) { return [[{ opacity: 0, transform: 'scaleY(.05) scaleX(1.6)' }, { opacity: 1, transform: 'scaleY(1.3) scaleX(.85)', offset: 0.4 }, { opacity: 1, transform: 'scaleY(.9) scaleX(1.05)', offset: 0.65 }, { opacity: 1, transform: 'none' }], 560, 'ease-out']; }
    };

    function skEnter(wrap, m, mode, delay) {
        var parts = m.querySelectorAll('.ob-t b, svg'), dur = 650;
        if (mode === 'fall') {
            m.style.opacity = '';
            for (var q = 0; q < parts.length; q++) {
                skAnim(parts[q], [{ opacity: 0, transform: 'translateY(-' + skR(3, 7) + 'em) rotate(' + skR(-40, 40) + 'deg)' }, { opacity: 1, transform: 'translateY(0) rotate(0) scaleY(.8)', offset: 0.6 }, { opacity: 1, transform: 'translateY(-.3em) scaleY(1.05)', offset: 0.78 }, { opacity: 1, transform: 'none' }],
                    { duration: 620, delay: delay + q * 55, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'both' });
            }
            return 620 + parts.length * 55;
        }
        if (mode === 'blast' || mode === 'vortex') {
            m.style.opacity = '';
            for (var j = 0; j < parts.length; j++) {
                var a = skR(0, 6.283);
                var from = mode === 'blast'
                    ? 'perspective(20em) translate3d(' + skR(-6, 6) + 'em,' + skR(-6, 6) + 'em,' + skR(4, 12) + 'em) rotateX(' + skR(-360, 360) + 'deg) rotateY(' + skR(-360, 360) + 'deg)'
                    : 'translate(' + Math.cos(a) * 5 + 'em,' + Math.sin(a) * 5 + 'em) rotate(720deg) scale(.2)';
                skAnim(parts[j], [{ opacity: 0, transform: from }, { opacity: 1, transform: 'translate(0,0) scale(1.25)', offset: 0.82 }, { opacity: 1, transform: 'none' }],
                    { duration: mode === 'blast' ? 700 : 850, delay: delay + j * 45, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
            }
            dur = (mode === 'blast' ? 700 : 850) + parts.length * 45;
        } else {
            var k = SK_ENTER[mode](m, m.__skR);
            var an = skAnim(m, k[0], { duration: k[1], delay: delay, easing: k[2], fill: 'both' });
            dur = k[1];
            if (an) an.onfinish = function () { m.style.opacity = ''; };
        }
        if (mode === 'slam' || mode === 'blast') setTimeout(function () {
            if (!m.parentNode) return;
            skParts(wrap, m, 8);
            skAnim(m, [{ transform: 'none' }, { transform: 'translate(.12em,-.08em)' }, { transform: 'translate(-.12em,.08em)' }, { transform: 'translate(.06em,.04em)' }, { transform: 'none' }], { duration: 320 });
        }, delay + dur * (mode === 'slam' ? 0.55 : 0.95));
        return dur;
    }

    function skFx(wrap, m, fx, delay) {
        setTimeout(function () {
            if (!m.parentNode) return;
            var col = getComputedStyle(m).color;
            if (fx === 'burst') skParts(wrap, m, 9);
            else if (fx === 'confetti') skParts(wrap, m, 10, 'cf');
            else if (fx === 'snow') { if (m.__skI < 3) skShot(wrap, m); }
            else if (fx === 'smoke') skParts(wrap, m, 6, 'sm');
            else if (fx === 'ripple') { var rp = el('i', 'sk-ripple'); m.appendChild(rp); var ra = skAnim(rp, [{ opacity: 0.9, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.9)' }], { duration: 750, easing: 'ease-out', fill: 'both' }); if (ra) ra.onfinish = function () { if (rp.parentNode) rp.parentNode.removeChild(rp); }; }
            else if (fx === 'rainbow') skAnim(m, [{ filter: 'hue-rotate(0deg) saturate(1)' }, { filter: 'hue-rotate(360deg) saturate(2)', offset: 0.8 }, { filter: 'hue-rotate(360deg) saturate(1)' }], { duration: 1100 });
            else if (fx === 'pulse') skAnim(m, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.15 }, { transform: 'scale(.96)', offset: 0.3 }, { transform: 'scale(1.1)', offset: 0.45 }, { transform: 'scale(1)', offset: 0.65 }, { transform: 'scale(1)' }], { duration: 900 });
            else if (fx === 'flash') skAnim(m, [{ filter: 'brightness(1)' }, { filter: 'brightness(3) drop-shadow(0 0 .6em #fff)', offset: 0.12 }, { filter: 'brightness(1)' }], { duration: 650 });
            else if (fx === 'fire') { skParts(wrap, m, 12, 'em'); skAnim(m, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.35) drop-shadow(0 -.1em .4em #ff7a00)', offset: 0.3 }, { filter: 'brightness(1)' }], { duration: 1100 }); }
            else if (fx === 'stars') skParts(wrap, m, 6, 'st');
            else if (fx === 'glow') skAnim(m, [{ filter: 'drop-shadow(0 0 0 ' + col + ')' }, { filter: 'drop-shadow(0 0 .5em ' + col + ') drop-shadow(0 0 1em ' + col + ') brightness(1.4)', offset: 0.35 }, { filter: 'drop-shadow(0 0 0 ' + col + ')' }], { duration: 1300 });
            else if (fx === 'glint') { var g = el('i', 'sk-glint'); m.appendChild(g); var ga = skAnim(g, [{ backgroundPosition: '130% 0' }, { backgroundPosition: '-30% 0' }], { duration: 700, easing: 'ease-in-out', fill: 'both' }); if (ga) ga.onfinish = function () { if (g.parentNode) g.parentNode.removeChild(g); }; }
            else if (fx === 'laser') { var lz = el('i', 'sk-laser'); m.appendChild(lz); var la = skAnim(lz, [{ clipPath: 'inset(0 100% 100% 0)', opacity: 1 }, { clipPath: 'inset(0 0 100% 0)', opacity: 1, offset: 0.3 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.6 }, { clipPath: 'inset(0 0 0 0)', opacity: 0 }], { duration: 1100, fill: 'both' }); if (la) la.onfinish = function () { if (lz.parentNode) lz.parentNode.removeChild(lz); }; }
            else if (fx === 'elec') { var k = 0; (function fr() { if (!m.parentNode) return; if (k++ > 7) { m.style.filter = ''; m.classList.remove('sk-zap'); return; } m.classList.toggle('sk-zap'); m.style.filter = 'brightness(' + skR(1, 1.8).toFixed(2) + ')'; setTimeout(fr, 60); })(); }
        }, delay);
    }

    function skRun(wrap) {
        var q = wrap.__skQ; if (!q || !q.length) return;
        wrap.__skQ = [];
        var inM = 'fall', fxM = 'bullets'; // стиль «Кулі»: літери падають згори, кулі влучають у постер
        var mode = skPick(inM, SK_IN), fx = skPick(fxM, SK_FX);
        var end = 0;
        for (var i = 0; i < q.length; i++) {
            var m = q[i]; if (!m.parentNode) continue;
            var delay = i * (mode === 'fall' ? 120 : 110);
            var dur = skEnter(wrap, m, mode, delay);
            end = Math.max(end, delay + dur);
            if (fx !== 'none' && fx !== 'bullets') skFx(wrap, m, fx, delay + dur * 0.8);
        }
        if (fx === 'bullets' && !wrap.__skShot) {
            wrap.__skShot = true;
            for (var b = 0; b < 3; b++) (function (b) { setTimeout(function () { skBullet(wrap); }, end + b * skR(180, 320)); })(b);
        }
    }

    function sparkUnit(kind, m, pos, wrap) {
        var right = pos === 'tr' || pos === 'br';
        if (kind === 'audio') return m.audio.map(function (l) { return skEl('', l, 'sk-au', wrap, right, TB_FLAG[l]); });
        if (kind === 'type') return [skEl(m.cat === 'movie' ? ICON.film : m.cat === 'show' ? ICON.signal : ICON.tv, String(m.type).toUpperCase(), 'sk-type is-' + m.cat, wrap, right)];
        if (kind === 'quality') return [skEl(ICON.gauge, String(m.quality).toUpperCase(), 'sk-q', wrap, right)];
        if (kind === 'vote') return [skEl(ICON.star, m.vote, 'sk-vote', wrap, right)];
        if (kind === 'year') return [skEl('', m.year, 'sk-year', wrap, right)];
        if (kind === 'ep') return [skEl(m.ep.done ? ICON.check : ICON.clock, String(m.ep.text).toUpperCase(), 'sk-ep', wrap, right)];
        if (kind === 'info') return [skEl(m.info.kind === 'next' ? ICON.calendar : ICON.signal, String(m.info.text).toUpperCase().replace(/^ЧЕРЕЗ\s+/, 'ЗА ').replace(/\s*ДН[^\s]*$/, 'Д'), 'sk-info', wrap, right)];
        if (kind === 'country') {
            if (countryAsFlag() && /^[A-Z]{2}$/.test(m.country)) {
                var f = skEl('', '', 'sk-flag', wrap, right);
                f.appendChild(el('i', 'sk-fl'));
                f.lastChild.style.backgroundImage = 'url(https://flagcdn.com/w80/' + m.country.toLowerCase() + '.png)';
                return [f];
            }
            return [skEl(ICON.globe, m.country, 'sk-ctry', wrap, right, TB_CTRY[m.country] || null)];
        }
        return [];
    }

    function tbWatch(wrap) {
        // анімація стартує, коли картка справді з'являється на екрані
        if (!wrap.__tbVisT && window.IntersectionObserver) {
            wrap.classList.add('tb-wait');
            if (!wrap.__tbIO) {
                wrap.__tbIO = new IntersectionObserver(function (es) {
                    for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) {
                        wrap.__tbVisT = Date.now();
                        wrap.classList.remove('tb-wait');
                        wrap.__tbIO.disconnect();
                        if (wrap.__onVis) { var ov = wrap.__onVis; wrap.__onVis = null; ov(); }
                        break;
                    }
                });
                wrap.__tbIO.observe(wrap);
            }
        }
    }

    function render(wrap, model) {
        wrap.innerHTML = '';
        var st = badgeStyle();
        wrap.setAttribute('data-style', st);
        if (st === 'spark') {
            wrap.__tbN = 0; wrap.__skQ = [];
            renderGrid(wrap, model, function (k, m, p) { return sparkUnit(k, m, p, wrap); }, false);
            if (wrap.__tbVisT || !window.IntersectionObserver) setTimeout(function () { skRun(wrap); }, 30);
            else { wrap.__onVis = function () { skRun(wrap); }; tbWatch(wrap); }
        }
        else if (st === 'obsid') {
            wrap.__tbN = 0;
            renderGrid(wrap, model, function (k, m, p) { return obsidUnit(k, m, p, wrap); }, false);
            tbWatch(wrap);
        }
        else if (st === 'bolt') {
            wrap.__tbN = 0; wrap.__bxAnim = false;
            renderGrid(wrap, model, function (k, m, p) { return boltUnit(k, m, p, wrap); }, false);
            if (wrap.__bxAnim && !wrap.__bxStruck) {
                wrap.__bxStruck = true;
                var z = el('div', 'bx-strike', '<svg viewBox="0 0 44 110" preserveAspectRatio="none"><path d="M30 0 L14 42 L28 44 L8 110"/></svg>');
                z.style.left = (25 + Math.floor(Math.random() * 45)) + '%';
                var fl = el('div', 'bx-flash');
                wrap.__bxZ = [fl, z];
            }
            if (wrap.__bxZ) for (var zi = wrap.__bxZ.length - 1; zi >= 0; zi--) wrap.insertBefore(wrap.__bxZ[zi], wrap.firstChild);
            tbWatch(wrap);
        }
        else if (st === 'tablo') {
            wrap.__tbN = 0;
            renderGrid(wrap, model, function (k, m, p) { return tabloUnit(k, m, p, wrap); }, false);
            // анімація стартує, коли картка справді з'являється на екрані
            if (!wrap.__tbVisT && window.IntersectionObserver) {
                wrap.classList.add('tb-wait');
                if (!wrap.__tbIO) {
                    wrap.__tbIO = new IntersectionObserver(function (es) {
                        for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) {
                            wrap.__tbVisT = Date.now();
                            wrap.classList.remove('tb-wait');
                            wrap.__tbIO.disconnect();
                            break;
                        }
                    });
                    wrap.__tbIO.observe(wrap);
                }
            }
        }
        else if (st === 'minimal') renderMinimal(wrap, model);
        else if (st === 'color') renderColor(wrap, model);
        else renderPanel(wrap, model); // Obsidian, неонова, Apple TV, кінотеатр
    }

    /* ---------------- Розумний контраст: яскравість постера під мітками ---------------- */
    var lumCache = {};

    function lumOf(src, done) {
        if (lumCache[src]) return done(lumCache[src]);
        var im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = function () {
            try {
                var w = 12, h = 18, c = document.createElement('canvas');
                c.width = w; c.height = h;
                var x = c.getContext('2d');
                x.drawImage(im, 0, 0, w, h);
                var d = x.getImageData(0, 0, w, h).data;
                function avg(y0, y1) {
                    var sum = 0, n = 0;
                    for (var y = y0; y < y1; y++) for (var i = 0; i < w; i++) {
                        var k = (y * w + i) * 4;
                        sum += (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255; n++;
                    }
                    return n ? sum / n : 0.5;
                }
                function cls(v) { return v > 0.55 ? 'light' : v < 0.28 ? 'dark' : 'mid'; }
                lumCache[src] = { t: cls(avg(0, 5)), b: cls(avg(h - 5, h)) };
                done(lumCache[src]);
            } catch (e) { lumCache[src] = { t: 'mid', b: 'mid' }; }
        };
        var tried = false;
        im.onerror = function () {
            // проксі картинок Lampac без CORS — пробуємо той самий постер напряму з TMDB
            var k = src.indexOf('/t/p/');
            if (!tried && k > 0 && src.indexOf('image.tmdb.org') < 0) { tried = true; im.src = 'https://image.tmdb.org' + src.slice(k); return; }
            lumCache[src] = { t: 'mid', b: 'mid' };
        };
        im.src = src;
    }

    function measure(card, wrap) {
        if ((Lampa.Storage.get(ID + '_contrast', 'smart') + '') !== 'smart') return;
        var img = card.querySelector('.card__img');
        if (!img) return;
        function go() {
            var src = img.currentSrc || img.src || '';
            if (!src || src.indexOf('data:') === 0 || /img\/img_(load|broken)/.test(src)) return;
            lumOf(src, function (r) {
                wrap.setAttribute('data-top', r.t);
                wrap.setAttribute('data-bot', r.b);
            });
        }
        if (img.complete && img.naturalWidth) go();
        img.addEventListener('load', go);
    }

    function decorate(card) {
        if (card.ls_done) return;
        var data = card.card_data;
        var view = card.querySelector('.card__view');
        if (!data || !view) return;
        // актори, колекції, епізоди тощо — пропускаємо
        if (data.kg_col || data.gender !== undefined || data.profile_path || card.classList.contains('card--collection') || card.classList.contains('card-episode')) return;
        // плитки меню («Головна», «Обране», «Розділи»…) та інші службові картки — без постера/id — пропускаємо
        if (!data.id || !(data.title || data.name || data.original_title || data.original_name)) return;
        if (!(data.poster_path || data.backdrop_path || data.img || data.poster || data.cover || data.background_image)) return;
        if (!view.querySelector('.card__img')) return;

        card.ls_done = true;

        var model = buildModel(data);
        var wrap = el('div', 'ls-badges-wrap');
        render(wrap, model);
        view.appendChild(wrap);
        whenVisible(card, function () { measure(card, wrap); });

        // TMDB-картки: tmdb, cub, а також добірки на даних TMDB (NUM parser, LNUM тощо)
        var tmdbLike = !data.source || data.source === 'tmdb' || data.source === 'cub' ||
            (!isNaN(+data.id) && (/^(l?num|numparser)/i.test(data.source + '') ||
                /^\/[A-Za-z0-9]+\.(jpg|png|webp)$|image\.tmdb\.org|\/t\/p\//.test((data.poster_path || data.backdrop_path || '') + '')));

        if (model.tv && data.id && opt('series') && tmdbLike) {
            whenVisible(card, function () {
                tvInfo(data.id, function (info) {
                    if (!info || !wrap.parentNode) return;
                    if (!model.country && info.countries && info.countries[0]) model.country = (info.countries[0] + '').toUpperCase();
                    applySeries(model, info);
                    render(wrap, model);
                });
            });
        }

        // фільми в списках Lampa приходять без країни — беремо з TMDB
        if (!model.tv && !model.country && data.id && tmdbLike && layoutOf('country').pos !== 'off') {
            whenVisible(card, function () {
                tmdbInfo('movie', data.id, function (info) {
                    if (!info || !wrap.parentNode || model.country) return;
                    if (info.countries && info.countries[0]) {
                        model.country = (info.countries[0] + '').toUpperCase();
                        render(wrap, model);
                    }
                });
            });
        }
        // серіал без даних серіалу (вимкнено) — теж довантажуємо країну
        if (model.tv && !model.country && data.id && tmdbLike && !opt('series') && layoutOf('country').pos !== 'off') {
            whenVisible(card, function () {
                tvInfo(data.id, function (info) {
                    if (!info || !wrap.parentNode || model.country) return;
                    if (info.countries && info.countries[0]) {
                        model.country = (info.countries[0] + '').toUpperCase();
                        render(wrap, model);
                    }
                });
            });
        }

        var needQuality = !model.quality && layoutOf('quality').pos !== 'off';

        if (data.id && (opt('audio') || needQuality) && useParser()) {
            whenVisible(card, function () {
                audioInfo(data, function (found) {
                    if (!found || !wrap.parentNode) return;
                    var langs = found.a || [];

                    if (opt('audio')) {
                        // якщо щось знайшли — оригінал теж є (як EN, якщо не UA/PL)
                        if (langs.length && !model.audio.length) addAudio(model, 'EN');
                        for (var i = 0; i < langs.length; i++) addAudio(model, langs[i]);
                    }
                    if (!model.quality && found.q) model.quality = found.q;

                    render(wrap, model);
                });
            });
        }
    }

    /* Ліниве завантаження: запит до TMDB лише коли картка на екрані */
    var io = null;
    var ioCallbacks = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

    function whenVisible(el, fn) {
        if (!('IntersectionObserver' in window) || !ioCallbacks) return fn();

        if (!io) {
            io = new IntersectionObserver(function (entries) {
                for (var i = 0; i < entries.length; i++) {
                    if (entries[i].isIntersecting) {
                        var target = entries[i].target;
                        var cbs = ioCallbacks.get(target) || [];
                        io.unobserve(target);
                        ioCallbacks['delete'](target);
                        for (var k = 0; k < cbs.length; k++) cbs[k]();
                    }
                }
            }, { rootMargin: '300px' });
        }

        var list = ioCallbacks.get(el);
        if (list) return list.push(fn);
        ioCallbacks.set(el, [fn]);
        io.observe(el);
    }

    /* Стежимо за появою нових карток */
    function observeCards() {
        var pending = [];
        var torrents = [];
        var scheduled = false;

        function flush() {
            scheduled = false;
            var tl = torrents;
            torrents = [];
            var parents = [];
            for (var t = 0; t < tl.length; t++) {
                decorateTorrent(tl[t], null);
                if (tl[t].parentNode && parents.indexOf(tl[t].parentNode) < 0) parents.push(tl[t].parentNode);
            }
            parents.forEach(arrangeTorrents);
            if (!document.body.classList.contains('ls-badges')) { pending = []; return; }
            var list = pending;
            pending = [];
            for (var i = 0; i < list.length; i++) decorate(list[i]);
        }

        function collect(node) {
            if (node.nodeType !== 1) return;

            // рядки торентів — на випадок, якщо подія Lampa не прийшла
            if (node.classList.contains('torrent-item')) torrents.push(node);
            else if (node.querySelectorAll) {
                var tl = node.querySelectorAll('.torrent-item');
                for (var k = 0; k < tl.length; k++) torrents.push(tl[k]);
            }
            if (node.classList.contains('card')) pending.push(node);
            else if (node.querySelectorAll) {
                var found = node.querySelectorAll('.card');
                for (var i = 0; i < found.length; i++) pending.push(found[i]);
            }
        }

        new MutationObserver(function (mutations) {
            for (var i = 0; i < mutations.length; i++) {
                var added = mutations[i].addedNodes;
                for (var j = 0; j < added.length; j++) collect(added[j]);
            }
            if ((pending.length || torrents.length) && !scheduled) {
                scheduled = true;
                setTimeout(flush, 50);
            }
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* ------------------------------------------------------------------ */
    /*  Повна картка                                                       */
    /* ------------------------------------------------------------------ */

    function onFull(e) {
        if (e.type !== 'complite' || !opt('enabled')) return;

        var movie = e.data && e.data.movie;
        var body = e.body || (e.object && e.object.activity && e.object.activity.render());
        if (!movie || !body) return;

        var root = body.jquery ? body[0] : body;
        var line = root.querySelector('.full-start-new__rate-line');
        // яскраві кольори для тривалості й жанрів (їх малює інший плагін — перефарбовуємо, щоб не було однотонно)
        // жанри: кольори, яких немає у віку (червоний), статусі (світло-коричневий) і тривалості (синій)
        var PAL = ['#facc15', '#16a34a', '#ff7a1a', '#06b6d4', '#a855f7', '#ec4899', '#84cc16', '#6366f1'];
        var paint = function () {
            var spans = root.querySelectorAll('span'), dur = null;
            for (var i = 0; i < spans.length; i++) if (/^(Тривалість|Продолжительность|Тривалість серії|Duration)/.test((spans[i].textContent || '').trim())) { dur = spans[i]; break; }
            if (!dur) return;
            dur.style.setProperty('background', '#1e6fff', 'important');
            dur.style.setProperty('color', '#fff', 'important');
            var box = dur.parentNode && dur.parentNode.parentNode;
            if (!box) return;
            var tags = box.querySelectorAll('span'), k = 0;
            for (var j = 0; j < tags.length; j++) {
                var sp = tags[j];
                if (sp === dur || sp.children.length || !(sp.textContent || '').trim() || sp.textContent.length > 25) continue;
                var c = PAL[k++ % PAL.length];
                sp.style.setProperty('background', c, 'important');
                sp.style.setProperty('color', (c === '#facc15' || c === '#84cc16') ? '#1a1a1a' : '#fff', 'important');
            }
        };
        [100, 800, 2500].forEach(function (ms) { setTimeout(paint, ms); });

        // колір статусу за змістом
        var st = root.querySelector('.full-start__status');
        if (st) {
            var t = (st.textContent || '').toLowerCase();
            st.classList.remove('ls-st--prod', 'ls-st--plan', 'ls-st--end', 'ls-st--on');
            if (/виробн|производ|production|знімаєть|post/.test(t)) st.classList.add('ls-st--prod');
            else if (/заплан|план|анонс|planned|rumor/.test(t)) st.classList.add('ls-st--plan');
            else if (/скасов|отмен|cancel|заверш|ended|закінч/.test(t)) st.classList.add('ls-st--end');
            else if (/виход|триває|продовж|returning|онгоїнг/.test(t)) st.classList.add('ls-st--on');
        }
        var q = qualityOf(movie);

        if (line && q && !line.querySelector('.ls-full-quality')) {
            var el = document.createElement('div');
            el.className = 'ls-full-quality';
            el.textContent = q;
            var pg = line.querySelector('.full-start__pg');
            if (pg && pg.nextSibling) line.insertBefore(el, pg.nextSibling);
            else line.appendChild(el);
        }
    }

    /* ------------------------------------------------------------------ */
    /*  Прапорці доріжок у списку торентів                                 */
    /* ------------------------------------------------------------------ */

    /* Вбудовані прапорці EN / UA / PL — без завантаження з інтернету */
    var LANG_FLAG = {
        UA: '<svg class="ls-flag ls-flag--svg" viewBox="0 0 3 2" preserveAspectRatio="none"><rect width="3" height="1" fill="#0057B7"/><rect y="1" width="3" height="1" fill="#FFD700"/></svg>',
        PL: '<svg class="ls-flag ls-flag--svg" viewBox="0 0 8 5" preserveAspectRatio="none"><rect width="8" height="5" fill="#DC143C"/><rect width="8" height="2.5" fill="#FFFFFF"/></svg>',
        EN: '<svg class="ls-flag ls-flag--svg" viewBox="0 0 60 30" preserveAspectRatio="none"><rect width="60" height="30" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#FFF" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" stroke="#C8102E" stroke-width="2"/><path d="M30,0V30M0,15H60" stroke="#FFF" stroke-width="10"/><path d="M30,0V30M0,15H60" stroke="#C8102E" stroke-width="6"/></svg>'
    };

    /* Мови роздачі: дані від парсера + те, що Lampa сама показує в рядку (назва, мови аудіо) */
    function torrentLangs(node, element) {
        var r = { Title: '', languages: [], ffprobe: [], info: {} };

        if (element) {
            r.Title = (element.Title || element.title || '') + '';
            r.languages = [].concat(element.languages || element.Languages || []);
            r.ffprobe = element.ffprobe || [];
            r.info = element.info || {};
        }

        var title = node.querySelector('.torrent-item__title');
        if (title) r.Title += ' ' + title.textContent;

        // Lampa виводить аудіо як «UKR - Дубляж», «POL», «ENG»
        var audio = node.querySelectorAll('.torrent-item__ffprobe .m-audio');
        for (var i = 0; i < audio.length; i++) {
            var txt = (audio[i].textContent || '').replace(/^\s+/, '');
            var code = txt.match(/^([A-Za-z]{2,3})\b/);
            if (code) r.languages.push(code[1].toLowerCase());
            else r.Title += ' ' + txt;
        }

        return sortAudio(detectLangs([r]));
    }

    function decorateTorrent(node, element) {
        if (!node || node.ls_t || !opt('enabled')) return;

        var langs = torrentLangs(node, element);
        node.ls_pl = langs.indexOf('PL') >= 0;
        if (node.ls_pl) node.classList.add('ls-pl');

        // прапорці доріжок у торентах малює «Стильний інтерфейс» (розділ торентів) — тут лише позначка PL
        if (!langs.length || true) return;
        node.ls_t = true;

        var old = node.querySelector('.ls-tflags');
        if (old && old.parentNode) old.parentNode.removeChild(old);

        var box = el('div', 'ls-tflags');
        for (var i = 0; i < langs.length; i++) {
            var span = el('span', 'ls-tflag', LANG_FLAG[langs[i]] || '');
            span.setAttribute('title', langs[i]);
            box.appendChild(span);
        }

        var title = node.querySelector('.torrent-item__title');
        if (title && title.parentNode) title.parentNode.insertBefore(box, title.nextSibling);
        else node.insertBefore(box, node.firstChild);
    }

    /* Роздачі з польською — першими або лише вони */
    var plNotified = null;

    function arrangeTorrents(parent) {
        var mode = Lampa.Storage.get(ID + '_pl_priority', 'up') + '';
        if (!parent || mode === 'off' || !opt('enabled')) return;

        var items = [];
        for (var i = 0; i < parent.children.length; i++) {
            var n = parent.children[i];
            if (!n.classList || !n.classList.contains('torrent-item')) continue;
            if (n.ls_pl === undefined) {
                n.ls_pl = torrentLangs(n, null).indexOf('PL') >= 0;
                if (n.ls_pl) n.classList.add('ls-pl');
            }
            items.push(n);
        }
        if (!items.length) return;

        var pl = items.filter(function (n) { return n.ls_pl; });

        // польські — на початок, у тому ж порядку, що й були
        var firstOther = null;
        for (var j = 0; j < items.length; j++) if (!items[j].ls_pl) { firstOther = items[j]; break; }
        if (firstOther) {
            pl.forEach(function (n) {
                if (items.indexOf(n) > items.indexOf(firstOther)) parent.insertBefore(n, firstOther);
            });
        }

        // «лише з польською»: інші ховаємо, але не все підряд — якщо PL немає, показуємо всі
        var hide = mode === 'only' && pl.length > 0;
        items.forEach(function (n) {
            var off = hide && !n.ls_pl;
            n.classList.toggle('ls-nopl-hidden', off);
            if (off) n.classList.remove('selector');
            else if (n.classList.contains('ls-was-selector') || !n.classList.contains('selector')) n.classList.add('selector');
            n.classList.add('ls-was-selector');
        });

        if (mode === 'only' && !pl.length && plNotified !== parent) {
            plNotified = parent;
            Lampa.Noty.show(t('ls_plp_none'));
        }
    }

    function onTorrent(e) {
        if (e.type !== 'render' || !e.item) return;
        var node = e.item.jquery ? e.item[0] : e.item;
        decorateTorrent(node, e.element);
    }

    /* ------------------------------------------------------------------ */
    /*  Старт                                                              */
    /* ------------------------------------------------------------------ */

    function start() {
        addSettings();
        addLayoutSettings();
        injectCss();
        loadCache();
        observeCards();
        Lampa.Listener.follow('full', onFull);
        Lampa.Listener.follow('torrent', onTorrent);
        apply();

        // шапка може перемальовуватися — повертаємо годинник
        setInterval(function () {
            if (document.body.classList.contains('ls-clock') && !document.querySelector('.ls-hclock')) renderClock();
        }, 3000);

        console.log('Стильний інтерфейс', VERSION, 'завантажено');
    }

    if (window.appready) start();
    else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') start();
        });
    }
})();

/* ==========================================================================
 * Стильний інтерфейс 3.0 — розділ «6. Особливе»
 *   • Ambilight у картці фільму — сяйво кольору постера по краях екрана
 *   • Моя озвучка — підсвічує роздачі й озвучки, які ти любиш
 *   • Нові серії — значок у меню, коли в серіалі з закладок вийшла нова серія
 *   • Свій стиль на цьому пристрої — тема не переходить на інші пристрої через CUB
 * ========================================================================== */
(function () {
    'use strict';

    if (window.__sui3) return;
    window.__sui3 = true;

    var SUI = 'stylish_ui', SP = 'stylish_ui_special';
    var P = 'sui3_';

    function S(k, d) { var v = Lampa.Storage.get(P + k, d); return v === undefined || v === null ? d : v; }
    function on(k, d) { var v = S(k, d); return !(v === false || v === 'false'); }

    /* ---------------- CSS ---------------- */
    var CSS = [
        '#sui-amb{position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .8s ease;',
        'background:radial-gradient(ellipse 75% 70% at 50% 50%,rgba(0,0,0,0) 55%,var(--sui-amb,rgba(0,0,0,0)) 100%)}',
        '#sui-amb.on{opacity:var(--sui-amb-o,.65)}',
        '.torrent-item.sui-myvoice{box-shadow:inset .35em 0 0 #ffc400 !important}',
        '.torrent-item.sui-myvoice .torrent-item__title::before,.online-prestige.sui-myvoice .online-prestige__title::before{content:"★ ";color:#ffc400}',
        '.online-prestige.sui-myvoice{box-shadow:inset .3em 0 0 #ffc400}',
        '.selectbox-item.sui-myvoice .selectbox-item__title{color:#ffc400}',
        '.selectbox-item.sui-myvoice .selectbox-item__title::before{content:"★ "}',
        '.menu__item[data-action="sui_new_eps"] .sui-badge{display:inline-flex;align-items:center;justify-content:center;min-width:1.5em;height:1.5em;margin-left:.6em;padding:0 .4em;border-radius:1em;background:#ff3b5c;color:#fff;font-size:.8em;font-weight:800}',
        '.menu__item[data-action="sui_new_eps"].sui-empty{display:none}'
    ].join('\n');

    function injectCss() {
        if (document.getElementById('sui3-css')) return;
        var st = document.createElement('style');
        st.id = 'sui3-css';
        st.textContent = CSS;
        document.head.appendChild(st);
    }

    /* =====================================================================
     * 1. Ambilight
     * ===================================================================== */
    var amb = null;

    function ambEl() {
        if (!amb) {
            amb = document.createElement('div');
            amb.id = 'sui-amb';
            document.body.appendChild(amb);
        }
        return amb;
    }

    function ambColor(src, done) {
        var im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = function () {
            try {
                var c = document.createElement('canvas'); c.width = 24; c.height = 24;
                var x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24);
                var d = x.getImageData(0, 0, 24, 24).data, r = 0, g = 0, b = 0, w = 0;
                for (var i = 0; i < d.length; i += 4) {
                    var mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]);
                    var sat = mx ? (mx - mn) / mx : 0, k = 0.15 + sat * sat * 2 + (mx > 40 ? 0.2 : 0); // яскраві й насичені — важливіші
                    r += d[i] * k; g += d[i + 1] * k; b += d[i + 2] * k; w += k;
                }
                r = r / w; g = g / w; b = b / w;
                // трохи підсилюємо насиченість
                var avg = (r + g + b) / 3;
                r = Math.min(255, avg + (r - avg) * 1.6); g = Math.min(255, avg + (g - avg) * 1.6); b = Math.min(255, avg + (b - avg) * 1.6);
                done('rgba(' + Math.max(0, r | 0) + ',' + Math.max(0, g | 0) + ',' + Math.max(0, b | 0) + ',.9)');
            } catch (e) { }
        };
        var tried = false;
        im.onerror = function () { var k = src.indexOf('/t/p/'); if (!tried && k > 0) { tried = true; im.src = 'https://image.tmdb.org' + src.slice(k); } };
        im.src = src;
    }

    function ambShow(movie) {
        if (!on('amb', true) || !movie) return;
        var path = movie.backdrop_path || movie.poster_path;
        if (!path) return;
        var src = Lampa.TMDB && Lampa.TMDB.image ? Lampa.TMDB.image('t/p/w300' + path) : 'https://image.tmdb.org/t/p/w300' + path;
        ambColor(src, function (col) {
            var el = ambEl();
            el.style.setProperty('--sui-amb', col);
            el.style.setProperty('--sui-amb-o', { low: '.4', mid: '.65', high: '.9' }[S('amb_power', 'mid')] || '.65');
            el.classList.add('on');
        });
    }

    function ambHide() { if (amb) amb.classList.remove('on'); }

    /* =====================================================================
     * 2. Моя озвучка
     * ===================================================================== */
    var ALIASES = {
        UA: '(^|[^a-zа-яіїє])(ukr|ua|україн|укр)',
        PL: '(^|[^a-z])(pl|pldub|polsk|polski|lektor|dubbing)([^a-z]|$)',
        EN: '(^|[^a-z])(eng|en|english)([^a-z]|$)'
    };
    var voiceRe = null, voiceKey = null;

    function myVoices() {
        var raw = (S('voices', 'UA') + '').trim();
        if (!on('voices_on', true) || !raw) return null;
        if (raw === voiceKey) return voiceRe;
        voiceKey = raw;
        var parts = raw.split(/[,;]+/).map(function (x) { return x.trim(); }).filter(Boolean).map(function (x) {
            return ALIASES[x.toUpperCase()] || x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        });
        voiceRe = parts.length ? new RegExp(parts.join('|'), 'i') : null;
        return voiceRe;
    }

    function markVoice(node) {
        var re = myVoices();
        if (!re || !node || node.nodeType !== 1 || node.sui_v) return;
        node.sui_v = true;
        var txt = (node.textContent || '').replace(/Napisy\s*PL|PL\s*sub/ig, ' ');
        if (re.test(txt)) node.classList.add('sui-myvoice');
    }

    var VOICE_SEL = '.torrent-item,.online-prestige,.selectbox-item';

    function watchVoices() {
        new MutationObserver(function (ms) {
            if (!myVoices()) return;
            for (var i = 0; i < ms.length; i++) {
                var a = ms[i].addedNodes;
                for (var j = 0; j < a.length; j++) {
                    var n = a[j];
                    if (n.nodeType !== 1) continue;
                    if (n.matches && n.matches(VOICE_SEL)) markVoice(n);
                    else if (n.querySelectorAll) {
                        var l = n.querySelectorAll(VOICE_SEL);
                        for (var k = 0; k < l.length; k++) markVoice(l[k]);
                    }
                }
            }
        }).observe(document.body, { childList: true, subtree: true });
    }

    /* =====================================================================
     * 3. Нові серії
     * ===================================================================== */
    var SEEN = 'sui3_eps_seen', CACHE = 'sui3_eps_cache';
    var fresh = [];

    function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v || d; } catch (e) { return d; } }
    function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }

    function favTv() {
        var out = [], ids = {};
        ['book', 'like', 'wath'].forEach(function (type) {
            try {
                (Lampa.Favorite.get({ type: type }) || []).forEach(function (c) {
                    var tv = c && (c.original_name || c.name || c.number_of_seasons || c.first_air_date);
                    if (tv && c.id && !ids[c.id] && (!c.source || c.source === 'tmdb' || c.source === 'cub')) { ids[c.id] = 1; out.push(c); }
                });
            } catch (e) { }
        });
        return out.slice(0, 40);
    }

    function tmdbTv(id, done) {
        var url = 'tv/' + id + '?api_key=' + Lampa.TMDB.key() + '&language=' + (Lampa.Storage.get('language', 'uk') || 'uk');
        var x = new XMLHttpRequest();
        x.open('GET', Lampa.TMDB.api(url), true);
        x.timeout = 10000;
        x.onload = function () { try { done(JSON.parse(x.responseText)); } catch (e) { done(null); } };
        x.onerror = x.ontimeout = function () { done(null); };
        x.send();
    }

    function epsCheck(force) {
        if (!on('eps', true)) { fresh = []; return epsBadge(); }
        var cache = jget(CACHE, {});
        var list = favTv(), left = list.length, now = Date.now();
        if (!left) { fresh = []; return epsBadge(); }
        list.forEach(function (c) {
            var hit = cache[c.id];
            function fin(info) {
                if (info) cache[c.id] = info;
                if (--left === 0) { jset(CACHE, cache); epsCollect(list, cache); }
            }
            if (!force && hit && now - hit.t < 6 * 3600 * 1000) return fin(null);
            tmdbTv(c.id, function (j) {
                var ep = j && j.last_episode_to_air;
                fin(ep ? { t: now, d: ep.air_date || '', s: ep.season_number, e: ep.episode_number, name: j.name || c.name } : { t: now, d: '' });
            });
        });
    }

    function epsCollect(list, cache) {
        var seen = jget(SEEN, {}), now = Date.now(), days = 10 * 864e5;
        fresh = [];
        list.forEach(function (c) {
            var i = cache[c.id];
            if (!i || !i.d) return;
            var at = Date.parse(i.d);
            if (!at || now - at > days || at > now + 864e5) return;
            var key = i.d + ':' + i.s + ':' + i.e;
            if (seen[c.id] === key) return;
            fresh.push({ card: c, info: i, key: key });
        });
        epsBadge();
    }

    var EPS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 2l4 4 4-4"/><circle cx="18" cy="9" r="3" fill="#ff3b5c" stroke="none"/></svg>';

    function epsBadge() {
        try {
            var list = document.querySelector('.menu .menu__list') || document.querySelector('.menu__list');
            if (!list) return;
            var li = list.querySelector('.menu__item[data-action="sui_new_eps"]');
            if (!li) {
                li = document.createElement('li');
                li.className = 'menu__item selector';
                li.setAttribute('data-action', 'sui_new_eps');
                li.innerHTML = '<div class="menu__ico">' + EPS_ICON + '</div><div class="menu__text">Нові серії<span class="sui-badge"></span></div>';
                if (window.$) $(li).on('hover:enter', epsOpen); else li.addEventListener('click', epsOpen);
                list.insertBefore(li, list.children[1] || null);
            }
            li.classList.toggle('sui-empty', !fresh.length || !on('eps', true));
            var b = li.querySelector('.sui-badge');
            if (b) b.textContent = fresh.length;
        } catch (e) { }
    }

    function epsOpen() {
        if (!fresh.length) return Lampa.Noty.show('Нових серій немає');
        Lampa.Select.show({
            title: 'Нові серії',
            items: fresh.map(function (f) {
                return { title: f.info.name || f.card.name || f.card.title, subtitle: 'S' + f.info.s + ' E' + f.info.e + ' · ' + f.info.d, f: f };
            }).concat([{ title: 'Позначити всі переглянутими', all: true }]),
            onSelect: function (a) {
                var seen = jget(SEEN, {});
                if (a.all) {
                    fresh.forEach(function (f) { seen[f.card.id] = f.key; });
                    jset(SEEN, seen); fresh = []; epsBadge();
                    return Lampa.Controller.toggle('menu');
                }
                seen[a.f.card.id] = a.f.key; jset(SEEN, seen);
                fresh = fresh.filter(function (x) { return x !== a.f; }); epsBadge();
                Lampa.Activity.push({ url: '', component: 'full', id: a.f.card.id, method: 'tv', card: a.f.card, source: a.f.card.source || 'tmdb' });
            },
            onBack: function () { Lampa.Controller.toggle('menu'); }
        });
    }

    /* =====================================================================
     * 4. Свій стиль на цьому пристрої
     * ===================================================================== */
    function devStyleWatch() {
        if (!Lampa.Storage.listener || !Lampa.Storage.listener.follow) return;
        Lampa.Storage.listener.follow('change', function (e) {
            // «sui_style_just» ставить лише вибір стилю в меню (не синхронізація CUB)
            if (e && e.name === 'sui_style_just' && devOn()) {
                try { localStorage.setItem('sui_dev_style', String(Lampa.Storage.get('sui_style_active', '') || '')); } catch (x) { }
            }
        });
    }
    function devOn() { try { return localStorage.getItem('sui_dev_on') === '1'; } catch (e) { return false; } }


    /* =====================================================================
     * 5. Фокус на «Дивитись» при відкритті картки
     * ===================================================================== */
    function focusPlay(e) {
        if (!on('play_focus', true)) return;
        var root;
        try { root = e.object.activity.render(); } catch (x) { return; }
        var touched = false, n = 0;
        function key() { touched = true; }
        // перші 4 с: поки користувач нічого не натиснув — тримаємо фокус на «Дивитись»/«Онлайн»
        // (студії, лого й інші елементи можуть з'явитися пізніше і забрати фокус)
        setTimeout(function () { document.addEventListener('keydown', key, true); }, 50);
        var t = setInterval(function () {
            if (touched || ++n > 27) { clearInterval(t); document.removeEventListener('keydown', key, true); return; }
            var c = Lampa.Controller.enabled && Lampa.Controller.enabled();
            if (!c || c.name !== 'full_start') return;
            var box = root.find('.full-start-new__buttons, .full-start__buttons').first();
            var btn = box.find('.button--play:not(.hide)').first();
            if (!btn.length) btn = box.find('.view--online:not(.hide):not(.shots-view-button)').first();
            if (!btn.length) btn = box.find('.button--priority:not(.hide)').first();
            if (!btn.length) btn = box.find('.full-start__button.selector:not(.hide)').first();
            if (!btn.length || btn.hasClass('focus')) return;
            Lampa.Controller.collectionFocus(btn[0], root.find('.full-start-new, .full-start').first());
        }, 150);
    }

    /* =====================================================================
     * Налаштування: «6. Особливе»
     * ===================================================================== */
    function settings() {
        Lampa.Template.add('settings_' + SP, '<div></div>');
        function open() { Lampa.Settings.create(SP, { onBack: function () { Lampa.Settings.create(SUI); } }); }
        var add = Lampa.SettingsApi.addParam;

        add({ component: SUI, param: { name: P + 'go', type: 'button' }, field: { name: '6. Особливе', description: 'Ambilight, моя озвучка, нові серії, свій стиль на пристрої' }, onChange: open });

        add({ component: SP, param: { name: P + 'h1', type: 'title' }, field: { name: 'Ambilight у картці фільму' } });
        add({ component: SP, param: { name: P + 'amb', type: 'trigger', 'default': true }, field: { name: 'Сяйво кольору постера', description: 'М\'яке світіння по краях екрана в кольорі фільму' }, onChange: function () { if (!on('amb', true)) ambHide(); } });
        add({ component: SP, param: { name: P + 'amb_power', type: 'select', values: { low: 'Слабке', mid: 'Середнє', high: 'Сильне' }, 'default': 'mid' }, field: { name: 'Сила сяйва' } });

        add({ component: SP, param: { name: P + 'play_focus', type: 'trigger', 'default': true }, field: { name: 'Фокус на «Дивитись»', description: 'При відкритті картки фільму виділена кнопка «Дивитись»' } });

        add({ component: SP, param: { name: P + 'h2', type: 'title' }, field: { name: 'Моя озвучка' } });
        add({ component: SP, param: { name: P + 'voices_on', type: 'trigger', 'default': true }, field: { name: 'Підсвічувати мою озвучку', description: 'Жовта зірка й смуга в роздачах і онлайн-балансерах' } });
        add({ component: SP, param: { name: P + 'voices', type: 'input', values: '', 'default': 'UA', placeholder: 'UA, PL, LeDoyen' }, field: { name: 'Які озвучки', description: 'Через кому: UA, PL, EN або назви студій (LeDoyen, Цікава ідея, HDrezka…)' }, onChange: function () { voiceKey = null; } });

        add({ component: SP, param: { name: P + 'h3', type: 'title' }, field: { name: 'Нові серії' } });
        add({ component: SP, param: { name: P + 'eps', type: 'trigger', 'default': true }, field: { name: 'Пункт «Нові серії» в меню', description: 'Серіали із закладок, у яких за 10 днів вийшла нова серія' }, onChange: function () { epsCheck(false); } });
        add({ component: SP, param: { name: P + 'eps_now', type: 'button' }, field: { name: 'Перевірити зараз' }, onChange: function () { Lampa.Noty.show('Перевіряю закладки…'); epsCheck(true); setTimeout(function () { Lampa.Noty.show('Нових серій: ' + fresh.length); }, 4000); } });

        add({ component: SP, param: { name: P + 'h4', type: 'title' }, field: { name: 'Цей пристрій' } });
        add({
            component: SP,
            param: { name: P + 'dev_btn', type: 'button' },
            field: { name: 'Свій стиль на цьому пристрої', description: devOn() ? 'Увімкнено — тема цього пристрою не змінюється з інших' : 'Вимкнено — тема однакова на всіх пристроях з одним CUB' },
            onChange: function () {
                try {
                    if (devOn()) { localStorage.removeItem('sui_dev_on'); localStorage.removeItem('sui_dev_style'); Lampa.Noty.show('Свій стиль вимкнено'); }
                    else { localStorage.setItem('sui_dev_on', '1'); localStorage.setItem('sui_dev_style', String(Lampa.Storage.get('sui_style_active', '') || '')); Lampa.Noty.show('Тепер у цього пристрою свій стиль'); }
                } catch (e) { }
                open();
            }
        });
    }

    /* ---------------- старт ---------------- */
    function start() {
        injectCss();
        settings();
        watchVoices();
        devStyleWatch();

        Lampa.Listener.follow('full', function (e) {
            if (e.type === 'complite') { ambShow(e.data && e.data.movie); focusPlay(e); }
        });
        Lampa.Listener.follow('activity', function (e) {
            if (e.type === 'start' && e.component !== 'full') ambHide();
        });

        setTimeout(function () { epsCheck(false); }, 8000);
        setInterval(function () { epsCheck(false); }, 3 * 3600 * 1000);
        setInterval(epsBadge, 4000); // меню може перемальовуватися (стилі)
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();

/* ==========================================================================
 * Стильний інтерфейс 3.0 — розділ «7. Свята й бейджі торентів»
 *   • Святкова іконка у шапці — українські свята, 5 стилів анімації
 *   • Бейджі торентів — графічні мітки якості/звуку/HDR у списку роздач.
 *     Набори у форматі Nuvio (JSON з filters: name, pattern, imageURL),
 *     понад 40 готових наборів + свій URL.
 * ========================================================================== */
(function () {
    'use strict';

    if (window.__sui_extras) return;
    window.__sui_extras = true;

    var SUI = 'stylish_ui', SX = 'stylish_ui_extras';
    var P = 'suix_';

    function S(k, d) { var v = Lampa.Storage.get(P + k, d); return v === undefined || v === null || v === '' ? d : v; }
    function on(k, d) { var v = S(k, d); return !(v === false || v === 'false'); }

    /* =====================================================================
     * 1. Святкова іконка
     * ===================================================================== */
    // Великдень за юліанською пасхалією → григоріанська дата (1900–2099: +13 днів)
    function easter(y) {
        var a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
        var m = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
        var dt = new Date(y, m - 1, day); dt.setDate(dt.getDate() + 13); return dt;
    }
    function fixed(m, d) { return function (y) { return new Date(y, m - 1, d); }; }
    function rel(base, k) { return function (y) { var d = base(y); d.setDate(d.getDate() + k); return d; }; }

    var HOL = [
        { id: 'ny',     name: 'Новий рік',              e: '🎆', c: '#ffd54a', at: fixed(1, 1) },
        { id: 'xmas',   name: 'Різдво Христове',        e: '🎄', c: '#4cd964', at: fixed(12, 25) },
        { id: 'nick',   name: 'День святого Миколая',   e: '🎅', c: '#ff4d4d', at: fixed(12, 6) },
        { id: 'val',    name: 'День закоханих',         e: '❤️', c: '#ff4f8b', at: fixed(2, 14) },
        { id: 'women',  name: 'Міжнародний жіночий день', e: '🌷', c: '#ff7ab6', at: fixed(3, 8) },
        { id: 'fool',   name: 'День сміху',             e: '🤡', c: '#ffb020', at: fixed(4, 1) },
        { id: 'easter', name: 'Великдень',              e: '🥚', c: '#ffcf5a', at: easter },
        { id: 'trinity', name: 'Трійця',                e: '🌿', c: '#5fd068', at: rel(easter, 49) },
        { id: 'kids',   name: 'День захисту дітей',     e: '🎈', c: '#4fc3ff', at: fixed(6, 1) },
        { id: 'const',  name: 'День Конституції України', e: '📜', c: '#ffd500', at: fixed(6, 28) },
        { id: 'kupala', name: 'Івана Купала',           e: '🔥', c: '#ff8a3d', at: fixed(6, 24) },
        { id: 'flag',   name: 'День Державного Прапора', e: '💙', c: '#2f7bff', at: fixed(8, 23) },
        { id: 'indep',  name: 'День Незалежності України', e: '🌻', c: '#ffd500', at: fixed(8, 24) },
        { id: 'def',    name: 'День захисників і захисниць', e: '🛡️', c: '#7fbf3f', at: fixed(10, 1) },
        { id: 'hallo',  name: 'Хелловін',               e: '🎃', c: '#ff8a00', at: fixed(10, 31) }
    ];

    function day0(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); return x; }
    function daysTo(h, now) {
        var t = day0(now), y = t.getFullYear(), best = 9999;
        [y - 1, y, y + 1].forEach(function (yy) {
            var n = Math.round((day0(h.at(yy)) - t) / 86400000);
            if (n >= 0 && n < best) best = n;
        });
        return best;
    }
    function holToday() {
        var force = S('hol_force', 'auto');
        var now = new Date();
        if (force !== 'auto') {
            var f = HOL.filter(function (h) { return h.id === force; })[0];
            return f ? { h: f, n: daysTo(f, now) } : null;
        }
        var lead = parseInt(S('hol_lead', '7'), 10) || 0, best = null;
        HOL.forEach(function (h) {
            if (S('hol_skip_' + h.id, false) === true) return;
            var n = daysTo(h, now);
            if (n <= lead && (!best || n < best.n)) best = { h: h, n: n };
        });
        return best;
    }

    var holEl = null;
    function holText(r) {
        if (!r) return '';
        if (r.n === 0) return 'Сьогодні — ' + r.h.name + '! ' + r.h.e;
        var w = r.n === 1 ? 'день' : (r.n < 5 ? 'дні' : 'днів');
        return r.h.e + ' ' + r.h.name + ' — через ' + r.n + ' ' + w;
    }
    function holRender() {
        var style = S('hol_style', 'ring_p');
        var r = style === 'off' ? null : holToday();
        if (!holEl) {
            if (!r) return;
            var html = '<div class="sui-hol"><span class="sui-hol__e"></span><i></i><i></i><i></i><i></i><i></i></div>';
            try {
                if (Lampa.Head && Lampa.Head.addIcon) {
                    var j = Lampa.Head.addIcon(html, function () { Lampa.Noty.show(holText(holToday())); });
                    holEl = j && j[0] ? j[0] : j;
                }
            } catch (e) { holEl = null; }
            if (!holEl) {
                var box = document.querySelector('.head__actions');
                if (!box) return;
                holEl = document.createElement('div');
                holEl.className = 'head__action selector';
                holEl.innerHTML = html;
                box.insertBefore(holEl, box.firstChild);
                try { $(holEl).on('hover:enter', function () { Lampa.Noty.show(holText(holToday())); }); } catch (e) { }
            }
            if (holEl.classList) holEl.classList.add('sui-hol-wrap');
        }
        if (!r) { holEl.style.display = 'none'; return; }
        holEl.style.display = '';
        var b = holEl.querySelector('.sui-hol');
        b.className = 'sui-hol sui-hol--' + style + (r.n === 0 ? ' sui-hol--today' : '');
        b.style.setProperty('--hc', r.h.c);
        b.querySelector('.sui-hol__e').textContent = r.h.e;
        holEl.setAttribute('title', holText(r));
    }

    /* =====================================================================
     * 2. Бейджі торентів (формат Nuvio)
     * ===================================================================== */
    var GH = 'https://raw.githubusercontent.com/';
    var KIT = GH + 'jyotiprakash101/nuvio-badge-kit/main/';
    var FR = GH + 'farizmohd70/FR-Badges/main/badges-';
    var SETS = [
        ['min_white',  'Minimalist — білі',            GH + 'sweatycab/nuvio-minimalist-badges/main/badges-white.json'],
        ['min_white2', 'Minimalist — білі, без кодеків', GH + 'sweatycab/nuvio-minimalist-badges/main/badges-white-no-codecs.json'],
        ['min_mixed',  'Minimalist — кольорові',       GH + 'sweatycab/nuvio-minimalist-badges/main/badges-mixed.json'],
        ['min_mixed2', 'Minimalist — кольорові, без кодеків', GH + 'sweatycab/nuvio-minimalist-badges/main/badges-mixed-no-codecs.json'],
        ['pb_logos',   'Логотипи сервісів (Netflix, HBO, Disney+…)', GH + 'crux1974/Lampa/main/badges/pastebin-5xiu5fLL.json'],
        ['elite',      'Elite',                        GH + 'leonevz/Elite-Badges/main/badges.json'],
        ['nard',       'Nard — повний',                GH + 'vowl313/NardBadges/refs/heads/main/NardBadges.json'],
        ['nard_slim',  'Nard — компактний',            GH + 'vowl313/NardBadges/refs/heads/main/NardBadges_Slim.json'],
        ['bf_color',   'BetterFormatter — кольоровий', GH + '9mousaa/BetterFormatter/main/presets/colored-bgb-combo-nodv.json'],
        ['bf_mono',    'BetterFormatter — моно',       GH + '9mousaa/BetterFormatter/main/presets/mono-bgb-combo-nodv.json']
    ];
    ['Cinema', 'Dot', 'Enamel', 'Glitch', 'Glyph', 'Keycap', 'Line', 'Liquid', 'Neon', 'Obsidian', 'Pixel', 'Prism', 'VHS'].forEach(function (n) {
        SETS.push(['kit_' + n.toLowerCase(), 'Badge Kit — ' + n, KIT + n.toLowerCase() + '.json']);
    });
    [['black-white', 'Black & White'], ['frost', 'Frost'], ['glass-vibrant', 'Glass Vibrant'], ['glow-bar', 'Glow Bar'],
     ['icon-dark', 'Icon Dark'], ['icon-light', 'Icon Light'], ['light', 'Light'], ['midnight-teal', 'Midnight Teal (анім.)'],
     ['minimal', 'Minimal'], ['neon-icon', 'Neon Icon'], ['neon', 'Neon'], ['pastel', 'Pastel'], ['pixel', 'Pixel'],
     ['shimmer', 'Shimmer (анім.)'], ['solid', 'Solid'], ['split', 'Split'], ['text-black', 'Text Black'],
     ['text-white', 'Text White'], ['typewriter-icon', 'Typewriter Icon (анім.)'], ['typewriter', 'Typewriter (анім.)']
    ].forEach(function (a) { SETS.push(['fr_' + a[0], 'FR — ' + a[1], FR + a[0] + '.json']); });

    var PB_COPY = { '5xiu5fLL': GH + 'crux1974/Lampa/main/badges/pastebin-5xiu5fLL.json' };
    function setUrl(skipOwn) {
        // у полі може бути кілька адрес, пробіли чи переноси — беремо першу справжню адресу
        var m = skipOwn ? null : String(S('bdg_url', '') || '').match(/https?:\/\/[^\s,;"'<>]+/);
        if (m) {
            var u = m[0], pb = /pastebin\.com\/(?:raw\/)?([A-Za-z0-9]+)/.exec(u);
            if (pb && PB_COPY[pb[1]]) return PB_COPY[pb[1]];
            return u;
        }
        var id = S('bdg_set', 'min_mixed');
        for (var i = 0; i < SETS.length; i++) if (SETS[i][0] === id) return SETS[i][2];
        return SETS[0][2];
    }

    // Java-regex (Nuvio) → JS
    function conv(p) {
        var fl = '';
        p = String(p).replace(/\(\?([imsux]+)\)/g, function (m, f) { if (f.indexOf('i') >= 0) fl = 'i'; return ''; });
        p = p.replace(/\(\?[imsux]+(-[imsux]+)?:/g, function (m) { if (m.indexOf('i') >= 0 && m.indexOf('-') < 0) fl = 'i'; return '(?:'; });
        p = p.replace(/\(\?>/g, '(?:').replace(/\\[Zz]/g, '$').replace(/\\A/g, '^').replace(/([*+?}])\+/g, '$1');
        try { return new RegExp(p, fl); } catch (e) { return null; }
    }
    function argb(c) { // #AARRGGBB / #RRGGBB → css
        c = String(c || '');
        var m = /^#([0-9a-f]{2})([0-9a-f]{6})$/i.exec(c);
        if (m) { var a = parseInt(m[1], 16) / 255, h = m[2]; return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4), 16) + ',' + a.toFixed(2) + ')'; }
        return /^#[0-9a-f]{6}$/i.test(c) ? c : '';
    }

    var rules = null, rulesUrl = '', loading = false, waiting = [];
    function loadRules(cb) {
        var url = setUrl(), key = url;
        if (rules && rulesUrl === key) return cb(rules);
        waiting.push(cb);
        if (loading) return;
        loading = true;
        var x = new XMLHttpRequest();
        try { x.open('GET', url, true); }
        catch (e) {                                   // хибна адреса у «Свій набір» — беремо вибраний набір
            Lampa.Noty.show('Бейджі: неправильна адреса набору, беру вибраний зі списку');
            url = setUrl(true);
            try { x.open('GET', url, true); } catch (e2) { rules = []; rulesUrl = key; loading = false; waiting = []; return; }
        }
        x.timeout = 20000;
        x.onload = function () {
            var list = [];
            try {
                var j = JSON.parse(x.responseText);
                (j.filters || []).forEach(function (f) {
                    if (!f || !f.name || !f.pattern || f.isEnabled === false) return;
                    var re = conv(f.pattern); if (!re) return;
                    list.push({ re: re, name: f.name, img: f.imageURL || '', bg: argb(f.tagColor), fg: argb(f.textColor), bd: argb(f.borderColor) });
                });
            } catch (e) { }
            rules = list; rulesUrl = key; fin();
            if (!list.length) Lampa.Noty.show('Бейджі: набір не завантажився або порожній');
        };
        x.onerror = x.ontimeout = function () { rules = []; rulesUrl = key; fin(); Lampa.Noty.show('Бейджі: не вдалося завантажити набір'); };
        function fin() { loading = false; var w = waiting; waiting = []; w.forEach(function (f) { try { f(rules); } catch (e) { } }); }
        x.send();
    }

    /* ---- Прапори озвучок: свої чисті прапори без написів (замість картинок із «RU», «UA» тощо) ---- */
    function fsv(inner, vb) { return '<svg class="sui-flag" viewBox="' + (vb || '0 0 30 20') + '" preserveAspectRatio="none">' + inner + '</svg>'; }
    function stripes(cols, vert) {
        var n = cols.length, o = '';
        cols.forEach(function (c, i) { o += vert ? '<rect x="' + (30 / n * i).toFixed(2) + '" width="' + (30 / n + .1).toFixed(2) + '" height="20" fill="' + c + '"/>' : '<rect y="' + (20 / n * i).toFixed(2) + '" width="30" height="' + (20 / n + .1).toFixed(2) + '" fill="' + c + '"/>'; });
        return o;
    }
    var FLAGS = {
        UA: fsv(stripes(['#0057B7', '#FFD700'])),
        RU: fsv(stripes(['#fff', '#0039A6', '#D52B1E'])),
        GB: fsv('<rect width="60" height="30" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" stroke="#C8102E" stroke-width="2"/><path d="M30,0V30M0,15H60" stroke="#fff" stroke-width="10"/><path d="M30,0V30M0,15H60" stroke="#C8102E" stroke-width="6"/>', '0 0 60 30'),
        PL: fsv(stripes(['#fff', '#DC143C'])),
        DE: fsv(stripes(['#000', '#DD0000', '#FFCE00'])),
        FR: fsv(stripes(['#0055A4', '#fff', '#EF4135'], 1)),
        IT: fsv(stripes(['#009246', '#fff', '#CE2B37'], 1)),
        ES: fsv('<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>'),
        PT: fsv('<rect width="30" height="20" fill="#DA291C"/><rect width="12" height="20" fill="#046A38"/><circle cx="12" cy="10" r="3.6" fill="#FFE900"/>'),
        BR: fsv('<rect width="30" height="20" fill="#009C3B"/><path d="M15 2.5L27.5 10 15 17.5 2.5 10z" fill="#FFDF00"/><circle cx="15" cy="10" r="4.2" fill="#002776"/>'),
        TR: fsv('<rect width="30" height="20" fill="#E30A17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.3" cy="10" r="4" fill="#E30A17"/><circle cx="17" cy="10" r="1.6" fill="#fff"/>'),
        JP: fsv('<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/>'),
        KR: fsv('<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5" fill="#003478"/><path d="M10 10a5 5 0 0 1 10 0z" fill="#C60C30"/>'),
        CN: fsv('<rect width="30" height="20" fill="#DE2910"/><path d="M6 3l1.2 3.6H11L8 8.8l1.1 3.6L6 10.2 2.9 12.4 4 8.8 1 6.6h3.8z" fill="#FFDE00"/>'),
        IN: fsv(stripes(['#FF9933', '#fff', '#138808']) + '<circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" stroke-width=".7"/>'),
        SA: fsv('<rect width="30" height="20" fill="#006C35"/><rect x="8" y="12" width="14" height="1.2" fill="#fff"/>'),
        GR: fsv(stripes(['#0D5EAF', '#fff', '#0D5EAF', '#fff', '#0D5EAF', '#fff', '#0D5EAF', '#fff', '#0D5EAF']) + '<rect width="11" height="11.2" fill="#0D5EAF"/><rect x="4.3" width="2.4" height="11.2" fill="#fff"/><rect y="4.4" width="11" height="2.4" fill="#fff"/>'),
        ID: fsv(stripes(['#CE1126', '#fff'])),
        TH: fsv(stripes(['#A51931', '#F4F5F8', '#2D2A4A', '#2D2A4A', '#F4F5F8', '#A51931'])),
        VN: fsv('<rect width="30" height="20" fill="#DA251D"/><path d="M15 4l1.6 4.8h5l-4 3 1.5 4.8-4.1-3-4.1 3 1.5-4.8-4-3h5z" fill="#FFFF00"/>'),
        MULTI: fsv('<rect width="30" height="20" rx="3" fill="#1d2a3a"/><circle cx="15" cy="10" r="6.5" fill="none" stroke="#8fd3ff" stroke-width="1.3"/><ellipse cx="15" cy="10" rx="3" ry="6.5" fill="none" stroke="#8fd3ff" stroke-width="1.1"/><path d="M8.5 10h13" stroke="#8fd3ff" stroke-width="1.1"/>')
    };
    var FLAG_NAME = { UA: 'Українська', RU: 'Російська', GB: 'Англійська', PL: 'Польська', DE: 'Німецька', FR: 'Французька', IT: 'Італійська', ES: 'Іспанська', PT: 'Португальська', BR: 'Португальська (Бразилія)', TR: 'Турецька', JP: 'Японська', KR: 'Корейська', CN: 'Китайська', IN: 'Хінді', SA: 'Арабська', GR: 'Грецька', ID: 'Індонезійська', TH: 'Тайська', VN: "В'єтнамська", MULTI: 'Кілька мов' };
    // 🇺🇦 → UA (емодзі-прапор із назви правила набору)
    function emojiCode(name) {
        var cps = []; for (var i = 0; i < name.length; i++) { var c = name.charCodeAt(i); if (c >= 0xD800 && c <= 0xDBFF) { var c2 = name.charCodeAt(++i); c = (c - 0xD800) * 0x400 + (c2 - 0xDC00) + 0x10000; } if (c >= 0x1F1E6 && c <= 0x1F1FF) cps.push(String.fromCharCode(c - 0x1F1E6 + 65)); }
        if (cps.length === 2) return cps.join('');
        if (/🌐/.test(name) || /^multi$/i.test(name)) return 'MULTI';
        return '';
    }
    function isLangRule(r) { return !!emojiCode(r.name) || /^latino$/i.test(r.name); }
    // мови озвучки з назви роздачі та з доріжок, які показує Lampa
    function voiceLangs(node, title) {
        var t = ' ' + title + ' ', out = [];
        function add(c) { if (out.indexOf(c) < 0) out.push(c); }
        var audio = node.querySelectorAll('.torrent-item__ffprobe .m-audio');
        for (var i = 0; i < audio.length; i++) {
            var a = (audio[i].textContent || '').toLowerCase();
            if (/^\s*(ukr|uk)\b|укр/.test(a)) add('UA'); else if (/^\s*(rus|ru)\b|рус/.test(a)) add('RU'); else if (/^\s*(eng|en)\b|англ/.test(a)) add('GB');
            else if (/^\s*pol\b/.test(a)) add('PL'); else if (/^\s*(ger|deu)\b/.test(a)) add('DE'); else if (/^\s*(fre|fra)\b/.test(a)) add('FR'); else if (/^\s*(jpn|jap)\b/.test(a)) add('JP');
        }
        if (/[\s|\[(_.,\/-](ukr|ua|ukrainian)[\s|\])_.,\/-]|укр|україн/i.test(t)) add('UA');
        // українські літери в назві роздачі — теж українська
        if (/[іїєґІЇЄҐ]/.test(title)) add('UA');
        if (/[\s|\[(_.,\/-](rus|russian)[\s|\])_.,\/-]|рус|дубляж|\|\s*(d|p|mvo|dvo|avo|vo)\s*\|/i.test(t)) add('RU');
        // кирилична назва з російського трекера (rutor, nnmclub, kinozal, rutracker) — російська озвучка
        else if (/[а-яё]/i.test(title) && !/[іїєґ]/i.test(title) && /rutor|nnm|kinozal|rutracker|selezen|megapeer|bitru/i.test(node.textContent || '')) add('RU');
        if (/[\s|\[(_.,\/-](eng|english|original|orig)[\s|\])_.,\/-]|оригинал|оригінал/i.test(t)) add('GB');
        // польська: PL / Pol / Polish / Lektor / Napisy / польські літери
        if (/[\s|\[(_.,\/-](pl|pol|polish|polski|plsub|pldub)[\s|\])_.,\/-]|lektor|napisy|dubbing[\s._-]*pl|польськ|польск/i.test(t) || /[ąćęłńśźżĄĆĘŁŃŚŹŻ]/.test(title)) add('PL');
        // західна роздача без кирилиці й без позначок мови — зазвичай англійська доріжка
        if (!out.length && !/[а-яёіїєґ]/i.test(title)) add('GB');
        return out;
    }
    function flagRow(codes) {
        if (!codes.length) return null;
        var row = document.createElement('div');
        row.className = 'sui-flags sui-flags--' + S('bdg_size', 'm');
        codes.forEach(function (c) { if (!FLAGS[c]) return; var s = document.createElement('span'); s.className = 'sui-flagw'; s.title = FLAG_NAME[c] || c; s.innerHTML = FLAGS[c]; row.appendChild(s); });
        return row.children.length ? row : null;
    }

    function badgeRow(title, list) {
        var max = parseInt(S('bdg_max', '8'), 10) || 8, seen = {}, out = [];
        for (var i = 0; i < list.length && out.length < max; i++) {
            var r = list[i];
            if (isLangRule(r)) continue;
            r.re.lastIndex = 0;
            if (!r.re.test(title)) continue;
            var key = r.img || ('t:' + r.name);
            if (seen[key]) continue; seen[key] = 1;
            out.push(r);
        }
        if (!out.length) return null;
        var row = document.createElement('div');
        row.className = 'sui-tbdg sui-tbdg--' + S('bdg_size', 'm');
        out.forEach(function (r) {
            if (r.img) {
                var im = document.createElement('img');
                im.src = r.img; im.alt = r.name;
                im.onerror = function () { var s = document.createElement('span'); s.className = 'sui-tbdg__t'; s.textContent = r.name; if (im.parentNode) im.parentNode.replaceChild(s, im); };
                row.appendChild(im);
            } else {
                var s = document.createElement('span');
                s.className = 'sui-tbdg__t'; s.textContent = r.name;
                if (r.bg) s.style.background = r.bg;
                if (r.fg) s.style.color = r.fg;
                if (r.bd) s.style.borderColor = r.bd;
                row.appendChild(s);
            }
        });
        return row;
    }

    function markTorrent(node) {
        if (!on('bdg_on', true) || node.__suiBdg) return;
        var t = node.querySelector('.torrent-item__title');
        if (!t) return;
        node.__suiBdg = 1;
        var title = t.textContent || '';
        loadRules(function (list) {
            if (!list.length) return;
            var old = node.querySelector('.sui-tbdg'); if (old) old.parentNode.removeChild(old);
            var row = badgeRow(title, list) || document.createElement('div');
            if (!row.className) row.className = 'sui-tbdg sui-tbdg--' + S('bdg_size', 'm');
            if (on('bdg_flags', true)) {
                // прапори озвучок з правил набору + власне визначення
                var codes = voiceLangs(node, title);
                list.forEach(function (r) { if (!isLangRule(r)) return; var c = emojiCode(r.name) || 'MULTI'; if (c === 'RU') return; r.re.lastIndex = 0; if (r.re.test(title) && codes.indexOf(c) < 0) codes.push(c); });
                // польська озвучка — червона планка і зірочка
                node.classList.toggle('sui-plvoice', codes.indexOf('PL') >= 0);
                var fr = flagRow(codes);
                // прапори — після значків якості
                if (fr) while (fr.firstChild) row.appendChild(fr.firstChild);
            }
            if (row.children.length) t.parentNode.insertBefore(row, t.nextSibling);
        });
    }
    /* Польські роздачі — лише адмінам. Друзі й решта їх не бачать (роль бере сервер: /jm/whoami).
       Поки роль невідома — ховаємо (безпечніше), адміну одразу показуємо назад. */
    var PL_ROLE = { admin: false, asked: false };
    var PL_TRACKERS = /devil[\s-]?torrents|best[\s-]?torrents|hell[\s-]?torrents|ex[\s-]?torrenty|electro[\s-]?torrent|polish[\s-]?(torrent|tracker)|cinemamovies|exitorrent|redstartorrent/i;
    function plRole() {
        if (PL_ROLE.asked) return;
        PL_ROLE.asked = true;
        var id = ''; try { id = localStorage.getItem('kg_fx_dev') || ''; } catch (e) { }
        try {
            var x = new XMLHttpRequest();
            x.open('GET', '/jm/whoami?box_mac=' + encodeURIComponent(id), true);
            x.onload = function () {
                var d = {}; try { d = JSON.parse(x.responseText); } catch (e) { }
                if (d.role === 'admin' || (d.admins === 0 && x.status === 200)) {
                    PL_ROLE.admin = true;
                    var l = document.querySelectorAll('.torrent-item.sui-plhide');
                    for (var i = 0; i < l.length; i++) l[i].classList.remove('sui-plhide');
                }
            };
            x.send();
        } catch (e) { }
    }
    function plHide(node) {
        if (node.__suiPl) return;
        node.__suiPl = 1;
        plRole();
        if (PL_ROLE.admin) return;
        var t = node.querySelector('.torrent-item__title'), title = t ? t.textContent || '' : '';
        var codes = voiceLangs(node, title);
        // польська роздача: з польського трекера або польська озвучка без української
        if (PL_TRACKERS.test(node.textContent || '') || (codes.indexOf('PL') >= 0 && codes.indexOf('UA') < 0)) node.classList.add('sui-plhide');
    }
    /* LG: Dolby Vision P5 телевізор у Каганці не грає — позначка «LG ✕» і вниз списку */
    function lgMark(node) {
        if (node.__suiLgx) return;
        node.__suiLgx = 1;
        try { if (!Lampa.Platform.is('webos')) return; } catch (e) { return; }
        var t = node.querySelector('.torrent-item__title');
        if (!t || !DVP5.test(t.textContent || '')) return;
        node.classList.add('sui-lgx');
        var b = document.createElement('span'); b.className = 'sui-lgx__b'; b.textContent = 'LG ✕ DV P5';
        t.insertBefore(b, t.firstChild);
        var p = node.parentNode;
        if (p) setTimeout(function () { try { if (node.parentNode === p && !node.classList.contains('focus')) p.appendChild(node); } catch (e) { } }, 0);
    }
    function scan(root) {
        if (!root || !root.querySelectorAll) return;
        if (root.classList && root.classList.contains('torrent-item')) { plHide(root); markTorrent(root); lgMark(root); }
        var l = root.querySelectorAll('.torrent-item');
        for (var i = 0; i < l.length; i++) { plHide(l[i]); markTorrent(l[i]); lgMark(l[i]); }
    }
    function watchTorrents() {
        new MutationObserver(function (ms) {
            if (!on('bdg_on', true)) return;
            for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
                var n = ms[i].addedNodes[j];
                if (n.nodeType === 1) scan(n);
            }
        }).observe(document.body, { childList: true, subtree: true });
    }
    function rescan() {
        var l = document.querySelectorAll('.torrent-item');
        for (var i = 0; i < l.length; i++) { l[i].__suiBdg = 0; var o = l[i].querySelector('.sui-tbdg'); if (o) o.parentNode.removeChild(o); }
        if (on('bdg_on', true)) scan(document.body);
    }

    /* ---------------- CSS ---------------- */
    var CSS = [
        '.kg-actors .items-line:first-child .items-line__head{display:none}.kg-actors .card.kg-chip{width:9em!important;margin-right:.6em!important;padding:0!important}.kg-actors .kg-chip .card__view{padding-bottom:26.7%!important;border-radius:2em;margin-bottom:0}.kg-actors .kg-chip .card__img{border-radius:2em}.kg-actors .kg-chip .card__title,.kg-actors .kg-chip .card__age,.kg-actors .kg-chip .card__promo{display:none}.kg-actors .kg-chip.focus .card__view::after,.kg-actors .kg-chip.hover .card__view::after{border-radius:2.3em}.kg-chip-br{flex-basis:100%;width:100%;height:.5em;grid-column:1/-1}',
        '.kg-actors .card__type,.kg-actors .ifx-pill,.kg-actors .card__vote{display:none!important}',
        '.sui-hol{position:relative;width:1.9em;height:1.9em;display:flex;align-items:center;justify-content:center;--hc:#ffd54a}',
        '.sui-hol__e{font-size:1.25em;line-height:1;position:relative;z-index:2}',
        '.sui-hol>i{display:none}',
        '.sui-hol--ring::before,.sui-hol--ring_p::before{content:"";position:absolute;inset:0;left:0;top:0;right:0;bottom:0;border-radius:50%;border:.14em solid;border-color:var(--hc) transparent var(--hc) transparent;animation:suiHolSpin 2.6s linear infinite}',
        '.sui-hol--ring::after,.sui-hol--ring_p::after{content:"";position:absolute;left:.12em;top:.12em;right:.12em;bottom:.12em;border-radius:50%;box-shadow:0 0 .6em var(--hc);opacity:.45}',
        '.sui-hol--ring_p>i{display:block;position:absolute;width:.22em;height:.22em;border-radius:50%;background:var(--hc);box-shadow:0 0 .35em var(--hc);opacity:0;animation:suiHolPart 2.4s ease-out infinite}',
        '.sui-hol--ring_p>i:nth-child(2){left:10%;bottom:15%;animation-delay:0s}',
        '.sui-hol--ring_p>i:nth-child(3){left:45%;bottom:5%;animation-delay:.5s}',
        '.sui-hol--ring_p>i:nth-child(4){right:8%;bottom:20%;animation-delay:1s}',
        '.sui-hol--ring_p>i:nth-child(5){left:25%;bottom:30%;animation-delay:1.5s}',
        '.sui-hol--ring_p>i:nth-child(6){right:25%;bottom:35%;animation-delay:1.9s}',
        '.sui-hol--glow .sui-hol__e{animation:suiHolGlow 2s ease-in-out infinite}',
        '.sui-hol--bounce .sui-hol__e{animation:suiHolBounce 1.6s ease-in-out infinite}',
        '.sui-hol--today .sui-hol__e{animation:suiHolBounce 1.2s ease-in-out infinite}',
        '.sui-hol--glow.sui-hol--today .sui-hol__e{animation:suiHolGlow 1.4s ease-in-out infinite}',
        '@keyframes suiHolSpin{to{transform:rotate(360deg)}}',
        '@keyframes suiHolPart{0%{opacity:0;transform:translateY(0) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translateY(-1.6em) scale(1)}}',
        '@keyframes suiHolGlow{0%,100%{filter:drop-shadow(0 0 .1em var(--hc))}50%{filter:drop-shadow(0 0 .55em var(--hc)) brightness(1.25)}}',
        '@keyframes suiHolBounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-.18em) scale(1.08)}}',
        '.sui-tbdg{display:flex;flex-wrap:wrap;align-items:center;gap:.35em;margin:.35em 0 .2em}',
        '.sui-tbdg>img{height:1.5em;width:auto;display:block}',
        '.sui-flagw{display:inline-block;height:1.15em;width:1.72em;border-radius:.18em;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 1px 3px rgba(0,0,0,.6);flex-shrink:0}',
        '.sui-flagw .sui-flag{display:block;width:100%;height:100%}',
        '.torrent-item.sui-plvoice{box-shadow:inset .35em 0 0 #e3122d !important}',
        '.torrent-item.sui-lgx{opacity:.55}.torrent-item.sui-lgx.focus{opacity:1}',
        '.torrent-item.sui-plhide{display:none !important}',
        '.sui-lgx__b{display:inline-block;background:#e3122d;color:#fff;font-weight:800;font-size:.75em;padding:.1em .45em;border-radius:.3em;margin-right:.5em;vertical-align:.12em}',
        '.torrent-item.sui-plvoice .torrent-item__title::before{content:"★ ";color:#e3122d}',
        '.torrent-item.sui-plvoice.sui-myvoice .torrent-item__title::before{content:"★ ";color:#e3122d}',
        '.sui-tbdg--s .sui-flagw{height:.95em;width:1.42em}.sui-tbdg--l .sui-flagw{height:1.5em;width:2.25em}',
        '.sui-tbdg--s>img{height:1.15em}.sui-tbdg--l>img{height:2em}',
        '.sui-tbdg__t{display:inline-block;padding:.1em .45em;border-radius:.35em;border:1px solid rgba(255,255,255,.5);font-size:.8em;font-weight:700;line-height:1.3;color:#fff;background:rgba(255,255,255,.08)}'
    ].join('\n');
    function injectCss() {
        if (document.getElementById('suix-css')) return;
        var st = document.createElement('style'); st.id = 'suix-css'; st.textContent = CSS;
        document.head.appendChild(st);
    }

    /* =====================================================================
     * 3. Українські назви й постери: картки з російською назвою (стрічки CUB,
     *    NUM parser, історія, закладки…) → назва з TMDB українською і постер
     *    UA → EN → без тексту. Англійські назви не чіпаємо. Заголовки рядків NUM — українською.
     * ===================================================================== */
    var UKC = null, UK_KEY = 'kg_uk_cards4';
    var UA_L = /[іїєґІЇЄҐ]/, RU_L = /[ыэъёЫЭЪЁ]/, CYR = /[а-яА-Я]/;
    function ukCache() {
        if (!UKC) { try { UKC = JSON.parse(localStorage.getItem(UK_KEY) || '{}') || {}; } catch (e) { UKC = {}; } }
        return UKC;
    }
    var ukSaveT = 0;
    function ukSave() {
        clearTimeout(ukSaveT);
        ukSaveT = setTimeout(function () {
            try {
                var k = Object.keys(UKC);
                if (k.length > 2500) k.slice(0, k.length - 2000).forEach(function (x) { delete UKC[x]; });
                localStorage.setItem(UK_KEY, JSON.stringify(UKC));
            } catch (e) { }
        }, 1500);
    }
    function isRu(t) { return !!t && CYR.test(t) && !UA_L.test(t); }
    // латиниця або кирилиця без російських літер — читабельно; китайська, корейська тощо — ні
    function readable(t) { return !!t && !RU_L.test(t) && !/[^\u0000-ɏЀ-ӿ -⁯\s]/.test(t); }
    var ukWait = {}, ukQueue = [], ukActive = 0;
    function ukNext() {
        while (ukActive < 4 && ukQueue.length) (function (key) {
            ukActive++;
            var type = key.charAt(0) === 't' ? 'tv' : 'movie', id = key.slice(1), done = false, res = { t: '', p: '', o: '' };
            function fin(ok) {
                if (done) return; done = true; ukActive--;
                if (ok) { ukCache()[key] = res; ukSave(); }
                var cbs = ukWait[key] || []; delete ukWait[key];
                cbs.forEach(function (cb) { try { cb(res); } catch (e) { } });
                ukNext();
            }
            function get(q, ok) {
                try {
                    var url = Lampa.TMDB.api(type + '/' + id + '?' + q);
                    url += '&api_key=' + Lampa.TMDB.key();
                    var x = new XMLHttpRequest();
                    x.open('GET', url, true); x.timeout = 15000;
                    x.onload = function () {
                        if (x.status !== 200) return fin(x.status === 404);
                        var j = {}; try { j = JSON.parse(x.responseText); } catch (e) { }
                        ok(j);
                    };
                    x.onerror = x.ontimeout = function () { fin(false); };
                    x.send();
                } catch (e) { fin(false); }
            }
            get('language=uk&append_to_response=images&include_image_language=uk,en,null', function (j) {
                var ps = (j.images && j.images.posters) || [];
                ['uk', 'en', null].some(function (l) {
                    for (var i = 0; i < ps.length; i++) if (ps[i].iso_639_1 === l) { res.p = ps[i].file_path; return true; }
                    return false;
                });
                var ov = (j.overview || '') + ''; if (ov && !RU_L.test(ov) && UA_L.test(ov)) res.o = ov.length > 400 ? ov.slice(0, 400) + '…' : ov;
                var t = (j.title || j.name || '') + '';
                if (readable(t)) { res.t = t; return fin(true); }
                get('language=en-US', function (e) { var et = (e.title || e.name || '') + ''; if (readable(et)) res.t = et; fin(true); });
            });
        })(ukQueue.shift());
    }
    function ukGet(type, id, cb) {
        var key = (type === 'tv' ? 't' : 'm') + id, c = ukCache();
        if (Object.prototype.hasOwnProperty.call(c, key)) return cb(c[key]);
        if (ukWait[key]) return ukWait[key].push(cb);
        ukWait[key] = [cb]; ukQueue.push(key); ukNext();
    }
    function ukPoster(card) {
        var p = card.__ukPoster, img = card.querySelector('.card__img');
        if (!p || !img || card.__ukPosterBad) return;
        var src = img.getAttribute('src') || '';
        if (!src || src.indexOf(p) >= 0) return;
        // міняємо лише назву файлу в тому ж посиланні, яке побудувала Lampa (з її проксі/дзеркалом картинок)
        var m = src.match(/^(.*\/t\/p\/[a-z0-9_]+)\/+[^\/?#]+(.*)$/i);
        if (!m) return;
        var u = m[1] + '/' + p.replace(/^\/+/, '') + m[2];
        img.onerror = function () { card.__ukPosterBad = true; img.onerror = null; img.setAttribute('src', src); };
        img.setAttribute('src', u);
    }
    var UK_LINES = {
        'Аниме': 'Аніме', 'В высоком качестве (новые)': 'У високій якості (нові)', 'В высоком качестве': 'У високій якості',
        'Мультсериалы': 'Мультсеріали', 'Мультфильмы': 'Мультфільми', 'Новые русские фильмы': 'Нові російські фільми',
        'Новые фильмы': 'Нові фільми', 'Русские сериалы': 'Російські серіали', 'Русские фильмы': 'Російські фільми',
        'Сериалы': 'Серіали', 'Топ фильмы': 'Топ фільми', 'Фильмы': 'Фільми',
        'Название источника': 'Назва джерела', 'Порог просмотра': 'Поріг перегляду', 'Скрыть просмотренные': 'Приховати переглянуте',
        'Скрывать просмотренные фильмы и сериалы': 'Приховувати переглянуті фільми й серіали',
        'Минимальный процент просмотра для скрытия контента': 'Мінімальний відсоток перегляду, щоб приховати',
        'Изменение названия источника в меню': 'Змінити назву джерела в меню',
        'Введите название': 'Введіть назву', 'Мультфильм': 'Мультфільм', 'Сериал': 'Серіал', 'Фильм': 'Фільм'
    };
    var UK_NAMES = {
        'Первый канал': 'Перший канал', 'Россия 1': 'Росія 1', 'Кинопоиск HD': 'Кінопошук HD', 'Кинопоиск': 'Кінопошук',
        'Пятница!': "П'ятниця!", 'Пятница': "П'ятниця", 'Киностудия Горького': 'Кіностудія Горького',
        'Дирекция кино': 'Дирекція кіно', 'Воронежская анимационная студия': 'Воронезька анімаційна студія',
        'Мельница': 'Млин', 'Водород': 'Водень', 'Централ Партнершип': 'Централ Партнершип', 'Паровоз': 'Паровоз'
    };
    function ukLines() {
        var els = document.querySelectorAll('.items-line__title, .head__title, .settings-param__name, .settings-param__descr, .settings-folder__name, .menu__text, .selectbox-item__title, .selectbox__title, .activity__title, .head__action-title');
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.children.length) continue;
            var t = el.textContent.trim(), n = UK_LINES[t];
            if (!n && /^Фильмы \d/.test(t)) n = t.replace('Фильмы', 'Фільми').replace(/ года$/, ' року');
            if (!n && el.classList.contains('items-line__title')) {
                // назви каналів і студій у рядах SURS
                var r2 = t; for (var nm in UK_NAMES) if (r2.indexOf(nm) >= 0) r2 = r2.split(nm).join(UK_NAMES[nm]);
                if (r2 !== t) n = r2;
            }
            if (n) el.textContent = n;
        }
        // поле введення назви джерела
        var inp = document.querySelectorAll('input[placeholder="Введите название"]');
        for (var q = 0; q < inp.length; q++) inp[q].setAttribute('placeholder', 'Введіть назву');
    }
    function ukScan() {
        if (!on('uk_titles', true)) return;
        ukLines();
        var done = document.querySelectorAll('.card.kg-uk-p');
        for (var k = 0; k < done.length; k++) ukPoster(done[k]);
        // звичайні картки, широкі (трейлери), Shots — усе, що має card_data
        var cards = document.querySelectorAll('.card:not(.kg-uk), .selector:not(.kg-uk)');
        function leaf(root, text) {
            if (!text) return null;
            text = (text + '').trim().slice(0, 30);
            var all = root.querySelectorAll('div, span');
            for (var j = 0; j < all.length; j++) {
                var n = all[j];
                if (n.children.length) continue;
                if ((n.textContent || '').trim().slice(0, 30) === text) return n;
            }
            return null;
        }
        for (var i = 0; i < cards.length; i++) (function (card) {
            card.classList.add('kg-uk');
            var d = card.card_data;
            if (!d) return;
            if (d.known_for_department || d.known_for || (d.profile_path !== undefined && !d.poster_path) || d.gender !== undefined) return; // особа, не фільм
            var id, type, shown;
            if (d.card_id && !isNaN(+d.card_id)) { // Shots: кліп, а фільм — у card_id / card_type
                id = d.card_id; type = d.card_type === 'tv' ? 'tv' : 'movie'; shown = d.card_title;
            } else {
                if (!d.id || isNaN(+d.id)) return;
                var ns = (Lampa.Storage.get('numparser_source_name', 'NUMParser') + '').toLowerCase();
                var tm = /^\/[A-Za-z0-9]+\.(jpg|png|webp)$|image\.tmdb\.org|\/t\/p\//.test((d.poster_path || d.backdrop_path || '') + '');
                if (d.source && !/^(tmdb|cub|l?num|numparser|surs)/i.test(d.source) && (d.source + '').toLowerCase() !== ns && !tm) return;
                id = d.id; shown = d.title || d.name;
                type = d.media_type === 'tv' || d.media_type === 'movie' ? d.media_type
                    : (+d.number_of_seasons > 0 || d.first_air_date || d.original_name || (d.name && !d.title && !d.original_title && !d.release_date)) ? 'tv' : 'movie';
            }
            var el = card.querySelector('.card__title') || leaf(card, shown);
            var numSrc = d.source && (/^l?num|numparser|surs/i.test(d.source) || (d.source + '').toLowerCase() === ns);
            if (!el || (!isRu(el.textContent) && !(numSrc && !d.card_id && on('uk_posters', true)))) return;
            var de = d.overview && isRu(d.overview) ? (card.querySelector('.card__descr, .card__description') || leaf(card, d.overview)) : null;
            ukGet(type, id, function (r) {
                if (!r) return;
                if (r.t && el.textContent !== r.t) el.textContent = r.t;
                if (r.o && de && de.textContent !== r.o) de.textContent = r.o;
                if (r.p && !d.card_id && on('uk_posters', true)) { card.__ukPoster = r.p; card.classList.add('kg-uk-p'); ukPoster(card); }
            });
        })(cards[i]);
    }
    function ukStart() { setInterval(ukScan, 1000); setTimeout(ukScan, 300); }

    /* ---------------- «Особи»: усі люди кіно за абеткою + пошук (текст, голос, AI) ---------------- */
    var UA_ABC = 'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЮЯ', LAT_ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var PIDX_KEY = 'kg_persons_idx2', PIDX_PAGES = 150, pIdx = null, pIdxLang = '', pIdxWait = [];
    var ICO_SEARCH = '<circle cx="92" cy="132" r="38" fill="none" stroke="#fff" stroke-width="12"/><path d="M120 160l32 32" stroke="#fff" stroke-width="14" stroke-linecap="round"/>';
    var ICO_MIC = '<rect x="78" y="88" width="44" height="78" rx="22" fill="#fff"/><path d="M60 140a40 40 0 0 0 80 0M100 180v26M78 206h44" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M150 82l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#fff"/>';
    var ICO_PERSON = '<circle cx="100" cy="118" r="34" fill="#5b6270"/><path d="M38 236c4-46 30-70 62-70s58 24 62 70z" fill="#5b6270"/>';
    function svgCard(inner, sq) {
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (sq ? '0 50 200 200' : '0 0 200 300') + '"><rect y="0" width="200" height="300" fill="#2a2f3a"/>' + inner + '</svg>';
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    function tile(ico, txt, act) {
        return { id: -1, title: txt, gender: 0, kg_action: act, img: svgCard(ico, true) };
    }
    var NOPHOTO = null;
    // плашки зверху: невеликі «таблетки» з іконкою і підписом
    var CH_LENS = '<circle cx="40" cy="39" r="13" fill="none" stroke="C" stroke-width="5"/><path d="M50 49l11 11" stroke="C" stroke-width="6" stroke-linecap="round"/>';
    var CH_MIC = '<rect x="33" y="20" width="15" height="27" rx="7.5" fill="C"/><path d="M26 39a14.5 14.5 0 0 0 29 0M40.5 54v9M33 63h15" fill="none" stroke="C" stroke-width="4.5" stroke-linecap="round"/><path d="M60 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="C"/>';
    function chipTxt(t) { return '<text x="X" y="54" font-size="30" font-family="Arial,sans-serif" font-weight="bold" fill="C">' + t + '</text>'; }
    function chip(ico, txt, act, active) {
        var fg = active ? '#16181d' : '#fff', bg = active ? '#e9edf2' : '#2f3542';
        var body = ico ? ico + chipTxt(txt).replace('X', 78) : chipTxt(txt).replace('X', 28);
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80"><rect width="300" height="80" rx="40" fill="' + bg + '"/>' + body.replace(/="C"/g, '="' + fg + '"') + '</svg>';
        return { id: -1, title: '', gender: 0, kg_action: act, img: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) };
    }
    function chips() {
        var en = pLang() === 'en';
        var l = [chip(CH_LENS, 'Пошук', 'type'), chip(CH_MIC, 'Голос AI', 'voice'), chip('', 'Імена EN', 'lang_en', en), chip('', 'Імена UA', 'lang_uk', !en)];
        l.forEach(function (c, i) { c.id = -1 - i; });
        return l;
    }
    // позначаємо плашки класом (і в рядах, і в сітці «Ще»), щоб показати їх маленькими
    function markChips(root) {
        var mark = function () {
            var last = null;
            root.find('.card').each(function () {
                if (this.card_data && this.card_data.kg_action) { if (!$(this).hasClass('kg-chip')) $(this).addClass('kg-chip'); last = this; }
            });
            if (last && ($(last).parent().hasClass('category-full') || $(last).parent().hasClass('mapping--grid')) && !$(last).next().hasClass('kg-chip-br')) $(last).after('<div class="kg-chip-br"></div>');
        };
        mark();
        try { var mo = new MutationObserver(mark); mo.observe(root[0], { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 20000); } catch (e) { }
    }
    function pLang() { try { return localStorage.getItem('kg_persons_lang') === 'en' ? 'en' : 'uk'; } catch (e) { return 'uk'; } }
    function tmdbUrl(path, extra) {
        var u = path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + Lampa.TMDB.key() + '&language=' + (pLang() === 'en' ? 'en-US' : (Lampa.Storage.field('tmdb_lang') || 'uk')) + (extra || '');
        return Lampa.TMDB.api(u);
    }
    function tmdbGet(path, extra, ok, fail) {
        var net = new Lampa.Reguest();
        net.timeout(15000);
        net.silent(tmdbUrl(path, extra), ok, fail || function () { ok({}); });
    }
    function pMini(p) { var o = { id: p.id, name: p.name, original_name: p.original_name, profile_path: p.profile_path || '', known_for_department: p.known_for_department || 'Acting', gender: p.gender || 0, popularity: p.popularity || 0, source: 'tmdb' };
        return o; }
    function letterOf(n) {
        var c = (n || '').trim().charAt(0).toUpperCase();
        c = ({ 'Ё': 'Е', 'Э': 'Е', 'Ы': 'И', 'Ъ': 'Ь' })[c] || c;
        try { c = c.normalize('NFD').charAt(0); } catch (e) { }
        return UA_ABC.indexOf(c) >= 0 || LAT_ABC.indexOf(c) >= 0 ? c : '#';
    }
    function sortName(a, b) { return (a.name || '').localeCompare(b.name || '', 'uk'); }
    // індекс: перші 3000 найпопулярніших людей (актори, режисери, сценаристи…), кеш на 3 дні
    function personsIndex(cb) {
        if (pIdxLang !== pLang()) { pIdx = null; pIdxLang = pLang(); }
        if (pIdx) return cb(pIdx);
        var IKEY = PIDX_KEY + (pLang() === 'en' ? '_en' : '');
        try { var c = JSON.parse(localStorage.getItem(IKEY) || 'null'); if (c && c.t > Date.now() - 3 * 864e5 && c.l && c.l.length > 200) { pIdx = c.l; return cb(pIdx); } } catch (e) { }
        pIdxWait.push(cb);
        if (pIdxWait.length > 1) return;
        var all = {}, page = 1, running = 0, done = 0;
        var finish = function () {
            pIdx = Object.keys(all).map(function (k) { return all[k]; });
            try { localStorage.setItem(IKEY, JSON.stringify({ t: Date.now(), l: pIdx })); } catch (e) { }
            var w = pIdxWait; pIdxWait = []; w.forEach(function (f) { f(pIdx); });
        };
        var pump = function () {
            while (running < 8 && page <= PIDX_PAGES) (function (pg) {
                running++;
                tmdbGet('person/popular', '&page=' + pg, function (j) {
                    (j.results || []).forEach(function (p) { if (p.name && !p.adult) all[p.id] = pMini(p); });
                    running--; done++;
                    if (done >= PIDX_PAGES) finish(); else pump();
                });
            })(page++);
        };
        pump();
    }
    // пошук людини: TMDB + варіанти написання (і→и…) + Gemini, якщо є ключ
    function translit(q) {
        var m = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'h', 'ґ': 'g', 'д': 'd', 'е': 'e', 'є': 'ye', 'ж': 'zh', 'з': 'z', 'и': 'y', 'і': 'i', 'ї': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ь': '', 'ю': 'yu', 'я': 'ya', "'": '', 'ʼ': '', 'ы': 'y', 'э': 'e', 'ё': 'e', 'ъ': '' };
        return q.toLowerCase().split('').map(function (ch) { return m[ch] !== undefined ? m[ch] : ch; }).join('');
    }
    function variants(q) {
        var v = [q];
        var ru = q.replace(/і/g, 'и').replace(/І/g, 'И').replace(/ї/g, 'и').replace(/є/g, 'е').replace(/[ʼ']/g, '');
        if (ru !== q) v.push(ru);
        if (/[а-яіїєґ]/i.test(q)) v.push(translit(q));
        return v;
    }
    function aiNames(q, cb) {
        var key = (Lampa.Storage.get('sui_ai_key', '') + '').trim();
        if (!key) return cb([]);
        var model = (Lampa.Storage.get('sui_ai_model_auto', '') + '').trim() || 'gemini-flash-lite-latest';
        var x = new XMLHttpRequest(), fin = false;
        var end = function (r) { if (fin) return; fin = true; cb(r); };
        setTimeout(function () { end([]); }, 12000);
        try {
            x.open('POST', 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key), true);
            x.setRequestHeader('Content-Type', 'application/json');
            x.onload = function () {
                var t = ''; try { JSON.parse(x.responseText).candidates[0].content.parts.forEach(function (p) { if (p.text && !p.thought) t += p.text; }); } catch (e) { }
                var r = []; try { var o = JSON.parse((t.match(/\{[\s\S]*\}/) || [t])[0]); r = o.names || []; } catch (e) { }
                end(r.filter(function (n) { return typeof n === 'string' && n.trim(); }).slice(0, 5));
            };
            x.onerror = function () { end([]); };
            x.send(JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'A user of a movie app searches for a person of the film industry (actor, director, writer, composer…). Query (may be misspelled, in Ukrainian/Russian/English, or a description like "director of Titanic"): «' + q + '». Return ONLY JSON {"names":["Full Name in English as on TMDB"]} with 1 to 5 real people, best match first.' }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 300, responseMimeType: 'application/json' } }));
        } catch (e) { end([]); }
    }
    function personFind(q, cb) {
        var found = {}, order = [], left = 0;
        var add = function (j) { (j.results || []).forEach(function (p) { if (!found[p.id] && !p.adult) { found[p.id] = pMini(p); order.push(p.id); } }); };
        var fin = function () {
            if (--left > 0) return;
            var list = order.map(function (id) { var o = found[id]; if (!o.profile_path) o.img = NOPHOTO || (NOPHOTO = svgCard(ICO_PERSON)); return o; });
            list.sort(function (a, b) { return b.popularity - a.popularity; });
            cb(list);
        };
        var qs = variants(q);
        left = qs.length + 1;
        qs.forEach(function (v) { tmdbGet('search/person', '&query=' + encodeURIComponent(v), function (j) { add(j); fin(); }); });
        aiNames(q, function (names) {
            left += names.length;
            names.forEach(function (n) { tmdbGet('search/person', '&query=' + encodeURIComponent(n), function (j) { add(j); fin(); }); });
            fin();
        });
    }
    // голос: застосунок «Каганець UA» → системне розпізнавання; браузер → SpeechRecognition; ТВ → клавіатура з мікрофоном
    function personVoice(cb) {
        var lang = ({ uk: 'uk-UA', ru: 'ru-RU', en: 'en-US' })[Lampa.Storage.get('language', 'uk')] || 'uk-UA';
        try {
            if (window.KgApp && KgApp.voice && (!KgApp.canVoice || KgApp.canVoice())) {
                window.__kgVoice = function (t) { t = (t || '').trim(); if (t) cb(t); };
                window.__kgVoicePart = function (t) { if (t) Lampa.Noty.show('🎤 ' + t); };
                window.__kgVoiceReady = function () { Lampa.Noty.show('🎤 Скажіть ім’я…'); };
                window.__kgVoiceErr = function (e) { Lampa.Noty.show(e === 'perm' ? 'Дозвольте застосунку мікрофон' : e === 'silent' ? 'Мікрофон не дає звуку' : 'Не розібрав — скажіть ще раз'); };
                KgApp.voice(lang); return;
            }
        } catch (e) { }
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        var tv = /Web0S|webOS|Tizen|SMART-TV|SmartTV|NetCast/i.test(navigator.userAgent || '');
        if (!SR || tv || /; wv\)/.test(navigator.userAgent || '')) return personType(cb, 'Скажіть ім’я (мікрофон на пульті) або наберіть');
        try {
            var rec = new SR(), heard = '', sent = false;
            rec.lang = lang; rec.interimResults = true; rec.continuous = false;
            rec.onresult = function (ev) { heard = ''; for (var i = 0; i < ev.results.length; i++) heard += ev.results[i][0].transcript; if (heard) Lampa.Noty.show('🎤 ' + heard); };
            rec.onerror = function (ev) { if (ev && /not-allowed|service|network|audio/.test(ev.error)) { sent = true; personType(cb, 'Пошук особи'); } };
            rec.onend = function () { if (!sent && heard.trim()) { sent = true; cb(heard.trim()); } else if (!sent) Lampa.Noty.show('Нічого не почуто — спробуйте ще раз'); };
            rec.start();
            Lampa.Noty.show('🎤 Скажіть ім’я…');
        } catch (e) { personType(cb, 'Пошук особи'); }
    }
    function personType(cb, title) {
        Lampa.Input.edit({ title: title || 'Пошук особи', value: '', free: true, nosave: true }, function (v) {
            v = (v || '').trim();
            if (v) cb(v); else Lampa.Controller.toggle('content');
        });
    }
    function personsSearchOpen(q) {
        Lampa.Activity.push({ url: 'find', query: q, title: 'Особи: ' + q, component: 'category_full', source: 'kgp', page: 1, kg_actors: true });
    }
    // джерело для екранів «Особи»
    var KGP = {
        category: function (params, oncomplete, onerror) {
            var rows = [{ title: '', results: chips() }];
            var restRows = null, waiting = null;
            var fill = function (idx) {
                restRows = [];
                var pop = idx.slice().sort(function (a, b) { return b.popularity - a.popularity; });
                var dir = pop.filter(function (p) { return p.known_for_department !== 'Acting' && p.profile_path; });
                if (dir.length) restRows.push({ title: 'Режисери, сценаристи та інші', results: dir.slice(0, 20), total_pages: Math.ceil(dir.length / 20), url: 'crew', source: 'kgp' });
                var groups = {};
                idx.forEach(function (p) { if (!p.profile_path) return; var l = letterOf(p.name); (groups[l] = groups[l] || []).push(p); });
                (UA_ABC + LAT_ABC).split('').forEach(function (l) {
                    if (!groups[l]) return;
                    var g = groups[l].sort(sortName);
                    restRows.push({ title: l + ' · ' + g.length, results: g.slice(0, 20), total_pages: Math.ceil(g.length / 20), url: 'letter/' + l, source: 'kgp' });
                });
                if (waiting) { var w = waiting; waiting = null; w(); }
            };
            var popular = function () {
                tmdbGet('person/popular', '&page=1', function (j) {
                    var r = (j.results || []).filter(function (p) { return !p.adult; }).map(pMini);
                    if (r.length) rows.push({ title: 'Популярні зараз', results: r, total_pages: Math.min(500, j.total_pages || 500), url: 'popular', source: 'kgp' });
                    oncomplete(rows);
                    personsIndex(fill);
                });
            };
            try {
                Lampa.Account.Api.persons(function (data) {
                    var my = (data || []).map(function (x) { return x.person; }).filter(Boolean);
                    if (my.length) rows.push({ title: 'Мої підписки', results: my });
                    popular();
                }, popular);
            } catch (e) { popular(); }
            return function (resolve, reject) {
                var give = function () { if (restRows.length) resolve(restRows.splice(0, 4)); else reject(); };
                if (restRows) give(); else waiting = give;
            };
        },
        list: function (params, oncomplete, onerror) {
            var page = params.page || 1, per = 20;
            var give = function (arr) {
                var r = arr.slice((page - 1) * per, page * per);
                oncomplete({ results: page === 1 ? chips().concat(r) : r, page: page, total_pages: Math.max(1, Math.ceil(arr.length / per)), total_results: arr.length });
            };
            if (params.url === 'popular') return tmdbGet('person/popular', '&page=' + page, function (j) {
                var r = (j.results || []).filter(function (p) { return !p.adult && p.profile_path; }).map(pMini);
                oncomplete({ results: page === 1 ? chips().concat(r) : r, page: page, total_pages: Math.min(500, j.total_pages || 1), total_results: j.total_results || 0 });
            });
            if (params.url === 'find') return personFind(decodeURIComponent(params.query || ''), function (l) { if (l.length || page > 1) give(l); else { Lampa.Noty.show('Нікого не знайдено'); give([]); } });
            personsIndex(function (idx) {
                if (params.url === 'crew') return give(idx.filter(function (p) { return p.known_for_department !== 'Acting' && p.profile_path; }).sort(function (a, b) { return b.popularity - a.popularity; }));
                var l = (params.url || '').split('/')[1];
                give(idx.filter(function (p) { return p.profile_path && letterOf(p.name) === l; }).sort(sortName));
            });
        },
        full: function (p, a, b) { Lampa.Api.sources.tmdb.full(p, a, b); },
        person: function (p, a, b) { Lampa.Api.sources.tmdb.person(p, a, b); }
    };
    function personsOpen() {
        Lampa.Activity.push({ url: '', title: 'Особи', component: 'category', source: 'kgp', page: 1, kg_actors: true });
    }
    function actorsStart() {
        if (!on('actors_menu', true)) return;
        try { Lampa.Api.sources.kgp = KGP; } catch (e) { }
        // «Особи» в меню відкривають наш екран (з підписками всередині)
        Lampa.Listener.follow('menu', function (e) {
            if (e.type === 'action' && e.action === 'myperson') { e.abort(); personsOpen(); }
        });
        Lampa.Listener.follow('activity', function (e) {
            if (e.type === 'start' && e.object && (e.object.kg_actors || e.object.source === 'kgp')) { try { var r = e.object.activity.render(); r.addClass('kg-actors'); markChips(r); } catch (er) { } }
        });
        // картки людей → сторінка особи; плитки пошуку → пошук
        var A = Lampa.Activity;
        if (!A.__kgActors) {
            A.__kgActors = true;
            var push = A.push;
            A.push = function (o) {
                var c = o && (o.card || (o.component === 'full' ? o : null));
                if (c && c.kg_action) {
                    if (c.kg_action === 'lang_en' || c.kg_action === 'lang_uk') {
                        var l = c.kg_action === 'lang_en' ? 'en' : 'uk';
                        if (l !== pLang()) { try { localStorage.setItem('kg_persons_lang', l); } catch (e) { } var cur = Lampa.Activity.active() || {}; if (/^letter\//.test(cur.url || '')) cur = {}; Lampa.Activity.replace({ url: cur.url || '', query: cur.query, title: cur.title || 'Особи', component: cur.component || 'category', source: 'kgp', page: 1, kg_actors: true }); }
                        return;
                    }
                    if (c.kg_action === 'voice') personVoice(personsSearchOpen); else personType(personsSearchOpen);
                    return;
                }
                if (o && o.component === 'full' && c && !c.poster_path && !c.media_type && (c.known_for_department || c.known_for || c.profile_path !== undefined)) {
                    return push.call(A, { url: '', title: Lampa.Lang.translate('title_person'), component: 'actor', id: c.id, source: 'tmdb', job: (c.known_for_department || 'acting').toLowerCase() });
                }
                return push.apply(A, arguments);
            };
        }
        setTimeout(function () { personsIndex(function () { }); }, 20000);   // індекс заздалегідь, у фоні
    }

    /* ---------------- Ключ Gemini зберігається на своєму сервері (не злітає після перевстановлення) ---------------- */
    function aiKeySync() {
        var id = '', pulling = false;
        try { id = localStorage.getItem('srv_device_id') || 'all'; } catch (e) { id = 'all'; }
        if (!id || !/^https?:$/.test(location.protocol)) return;
        var cur = function () { return (Lampa.Storage.get('sui_ai_key', '') + '').trim(); };
        var push = function (k) {
            try {
                var x = new XMLHttpRequest();
                x.open('POST', '/jm/aikey', true);
                x.setRequestHeader('Content-Type', 'application/json');
                x.send(JSON.stringify({ box_mac: id, key: k }));
            } catch (e) { }
        };
        try {
            var x = new XMLHttpRequest();
            x.open('GET', '/jm/aikey?box_mac=' + encodeURIComponent(id), true);
            x.timeout = 10000;
            x.onload = function () {
                var d = {}; try { d = JSON.parse(x.responseText); } catch (e) { return; }
                if (!d.ok) return;
                if (d.key && !cur()) { pulling = true; Lampa.Storage.set('sui_ai_key', d.key); pulling = false; }
                else if (!d.key && cur()) push(cur());
            };
            x.send();
        } catch (e) { }
        Lampa.Storage.listener.follow('change', function (e) {
            if (e.name === 'sui_ai_key' && !pulling) push(cur());
        });
    }

    /* ---------------- Відео на весь екран без чорних смуг (без спотворення) ---------------- */
    var NB = { v: null, src: '', bars: null, timers: [] };
    // за замовчуванням увімкнено на телевізорах і на Android (телефон, приставка, застосунок «Каганець UA»)
    function nbDefault() {
        var ua = navigator.userAgent || '';
        return Lampa.Platform.is('webos') || Lampa.Platform.is('tizen') || Lampa.Platform.is('android') || /Android|AlcopacUA|Kaganets/i.test(ua) ? 'full' : 'off';
    }
    function nbMode() { return (NB.player === 'system' || NB.player === 'lampa') ? 'off' : 'full'; }   // Каганець — завжди без смуг
    // «Чорні смуги»: auto — шукати самому; z185 / z239 — смуги вшиті у відео (кіно 1.85 / 2.39), обрізати; off — як є
    var ZOOM_NAMES = { auto: 'Авто', z185: 'Обрізати смуги (1.85)', z200: 'Обрізати смуги (2.00)', z239: 'Обрізати смуги (2.39)', z276: 'Обрізати смуги (2.76)', off: 'Як є' };
    var ZOOM_R = { z185: 1.85, z200: 2.0, z239: 2.39, z276: 2.76 };
    function zoomGlobal() { var z = Lampa.Storage.get('kg_zoom', 'auto') + ''; return ZOOM_NAMES[z] ? z : 'auto'; }
    // фільм/серіал, що зараз грає
    function zoomCard() {
        try { var a = Lampa.Activity.active(), c = (NB.data && NB.data.card) || (a && (a.card || a.movie)) || null; return c && c.id ? c : null; } catch (e) { return null; }
    }
    function zoomKey(c) { return (c.name && !c.title ? 't' : 'm') + c.id; }
    function zoomFilms() { var o = Lampa.Storage.get('kg_zoom_film', '{}'); if (typeof o === 'string') try { o = JSON.parse(o); } catch (e) { o = {}; } return o || {}; }
    // Авто: вибір для цього фільму → фільми обрізаємо під 2.39, серіали — як є
    function zoomMode() {
        var g = zoomGlobal();
        if (g !== 'auto') return g;
        var c = zoomCard();
        if (!c) return 'auto';
        var f = zoomFilms()[zoomKey(c)];
        if (f && ZOOM_NAMES[f]) return f;
        var tv = !!(c.name && !c.title) || c.number_of_seasons > 0 || !!c.first_air_date;
        return tv ? 'off' : 'z239';
    }
    function zoomBars(vw, vh) {
        var z = zoomMode(), R = ZOOM_R[z] || 0;
        if (!R || vw / vh >= R - 0.02) return null;
        var h = vw / R, q = (1 - h / vh) / 2;
        return { t: q, b: q, l: 0, r: 0 };
    }
    function lunaCall(uri, params, ok, fail) {
        try {
            if (window.webOS && webOS.service && webOS.service.request) {
                var m = uri.replace(/^luna:\/\/[^\/]+\//, ''), svc = uri.slice(0, uri.length - m.length - 1);
                return webOS.service.request(svc, { method: m, parameters: params, onSuccess: ok || function () { }, onFailure: fail || function () { } });
            }
            var b = new PalmServiceBridge();
            NB.bridges = (NB.bridges || []).concat(b).slice(-6);
            b.onservicecallback = function (r) { var j = {}; try { j = JSON.parse(r); } catch (e) { } (j.returnValue === false ? fail : ok || function () { })(j); };
            b.call(uri, JSON.stringify(params));
        } catch (e) { if (fail) fail({ errorText: String(e) }); }
    }
    // шукаємо чорні смуги, «вшиті» в саме відео (часто в рипах 16:9 з кіно 2.39)
    function nbDetect(v) {
        try {
            var W = 160, H = 180, c = document.createElement('canvas'); c.width = W; c.height = H;
            var x = c.getContext('2d'); x.drawImage(v, 0, 0, W, H);
            var d = x.getImageData(0, 0, W, H).data, row = [], col = [], all = 0, i, j;
            for (j = 0; j < H; j++) row[j] = 0;
            for (i = 0; i < W; i++) col[i] = 0;
            for (j = 0; j < H; j++) for (i = 0; i < W; i++) {
                var k = (j * W + i) * 4, l = 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2];
                if (l > row[j]) row[j] = l; if (l > col[i]) col[i] = l; if (l > all) all = l;
            }
            if (all < 40) return null;                       // темна сцена або телевізор не дає кадр — не вгадуємо
            var dark = function (a) { return a < 30; }, t = 0, b = 0, le = 0, r = 0;
            while (t < H / 2 && dark(row[t])) t++;
            while (b < H / 2 && dark(row[H - 1 - b])) b++;
            while (le < W / 2 && dark(col[le])) le++;
            while (r < W / 2 && dark(col[W - 1 - r])) r++;
            var o = { t: t / H, b: b / H, l: le / W, r: r / W };
            ['t', 'b', 'l', 'r'].forEach(function (q) { if (o[q] < 0.025 || o[q] > 0.3) o[q] = 0; });
            return o;
        } catch (e) {                                       // кадр недоступний (інше джерело) — смуги самі не знайду, підказуємо кнопку
            if (!NB.hinted && zoomMode() === 'auto' && v.videoWidth / v.videoHeight < 1.9) { NB.hinted = 1; }
            return null;
        }
    }
    function nbApply() {
        var v = NB.v;
        if (!v || !v.videoWidth || !document.body.contains(v)) return;
        var m = nbMode();
        if (m === 'off') {
            if (v.__kgnb) { v.__kgnb = false; $(v).css({ marginLeft: '', marginTop: '', left: '', top: '', width: window.innerWidth + 'px', height: window.innerHeight + 'px', objectFit: 'contain', maxWidth: '', maxHeight: '', transform: '' }); }
            return;
        }
        var zm = zoomMode();
        if (zm === 'off') {
            if (v.__kgnb) { v.__kgnb = false; $(v).css({ marginLeft: '', marginTop: '', width: window.innerWidth + 'px', height: window.innerHeight + 'px', objectFit: 'contain', maxWidth: '', maxHeight: '', transform: '' }); }
            if (Lampa.Platform.is('webos')) nbLuna(v, 0, true);
            return;
        }
        v.__kgnb = true;
        var W = window.innerWidth, H = window.innerHeight, vw = v.videoWidth, vh = v.videoHeight;
        var b = zoomBars(vw, vh) || NB.bars || { t: 0, b: 0, l: 0, r: 0 };
        // Телевізори: відео малює апаратний шар — CSS його кривить. Лишаємо відео як у Лампі (на весь екран),
        // а на LG просимо сам телевізор обрізати кадр під екран (luna setDisplayWindow): без смуг і без розтягування.
        if (Lampa.Platform.is('webos') || Lampa.Platform.is('tizen')) {
            if (Lampa.Platform.is('webos')) nbLuna(v, 0);
            if (!zoomBars(vw, vh)) return;   // без явного вибору обрізки відео лишаємо як у Лампі
        }
        var cw = vw * (1 - b.l - b.r), ch = vh * (1 - b.t - b.b);
        var kfit = Math.min(W / cw, H / ch), kfill = Math.max(W / cw, H / ch);
        var k = m === 'soft' ? Math.min(kfill, kfit * 1.15) : kfill * (NB.bars && (b.t || b.b || b.l || b.r) ? 1.01 : 1);
        var nw = vw * k, nh = vh * k;
        $(v).css({
            width: Math.round(nw) + 'px', height: Math.round(nh) + 'px',
            marginLeft: Math.round((W - nw) / 2 - (b.l - b.r) / 2 * nw) + 'px',
            marginTop: Math.round((H - nh) / 2 - (b.t - b.b) / 2 * nh) + 'px',
            transform: 'none', objectFit: 'fill', maxWidth: 'none', maxHeight: 'none'
        });
        $(v).parent().css('overflow', 'hidden');
        NB.want = { w: Math.round(nw) + 'px', h: Math.round(nh) + 'px' };
        nbGuard(v);
    }
    // Лампа сама скидає розмір відео (пауза, панель, буфер) — тоді кадр з'їжджає вліво-вгору. Повертаємо обрізку.
    function nbGuard(v) {
        if (v.__kgguard || !window.MutationObserver) return;
        v.__kgguard = 1;
        var busy = 0;
        new MutationObserver(function () {
            if (busy || !v.__kgnb || !NB.want || NB.v !== v) return;
            if (v.style.width === NB.want.w && v.style.height === NB.want.h) return;
            busy = 1; setTimeout(function () { busy = 0; if (v.__kgnb && NB.v === v) nbApply(); }, 30);
        }).observe(v, { attributes: true, attributeFilter: ['style', 'width', 'height'] });
    }
    function nbLuna(v, tries, reset) {
        try {
            var id = v.mediaId;
            if (!id) { if (tries < 20) setTimeout(function () { if (NB.v === v) nbLuna(v, tries + 1, reset); }, 500); return; }
            var vw = v.videoWidth, vh = v.videoHeight, sc = 16 / 9;
            if (!vw || !vh) return;
            // область кадру без смуг: з урахуванням вшитих смуг (вибір «Обрізати смуги») і широкого формату
            var zb = reset ? null : zoomBars(vw, vh), ch = zb ? vh * (1 - zb.t - zb.b) : vh, cy = zb ? vh * zb.t : 0;
            var key = id + ':' + vw + 'x' + vh + ':' + (reset ? 'off' : zoomMode());
            if (NB.luna === key) return;
            NB.luna = key;
            var src;
            if (reset || vw / ch < sc + 0.05) {
                if (!zb && !reset) return;   // 16:9 без вибору обрізки — лишаємо як є
                src = reset ? { x: 0, y: 0, width: vw, height: vh } : { x: Math.round((vw - ch * sc) / 2), y: Math.round(cy), width: Math.round(ch * sc), height: Math.round(ch) };
                if (!reset && src.width > vw) { var w2 = vw, h2 = vw / sc; src = { x: 0, y: Math.round(cy + (ch - h2) / 2), width: w2, height: Math.round(h2) }; }
            } else {
                var w = Math.round(ch * sc); src = { x: Math.round((vw - w) / 2), y: Math.round(cy), width: w, height: Math.round(ch) };
            }
            var send = function () {
                if (NB.v !== v) return;
                lunaCall('luna://com.webos.media/setDisplayWindow', { mediaId: id, source: src, destination: { x: 0, y: 0, width: 1920, height: 1080 } },
                    function () { NB.lunaSaid = 1; },
                    function () { NB.lunaSaid = 1; });
            };
            // плеєр сам ще кілька разів виставляє вікно відео — повторюємо, щоб наше лишилось останнім
            [0, 700, 2000, 5000].forEach(function (t) { setTimeout(send, t); });
        } catch (e) { }
    }
    function nbSample() {
        var o = NB.v && nbDetect(NB.v);
        if (!o) return;
        // смуга має бути в усіх пробах (так темні сцени не обманюють)
        NB.bars = NB.bars ? { t: Math.min(NB.bars.t, o.t), b: Math.min(NB.bars.b, o.b), l: Math.min(NB.bars.l, o.l), r: Math.min(NB.bars.r, o.r) } : o;
        nbApply();
    }
    function zoomCycle() {
        var order = ['z185', 'z200', 'z239', 'z276', 'off'], cur = zoomMode(), z = order[(order.indexOf(cur) + 1) % order.length];
        var c = zoomCard();
        if (zoomGlobal() === 'auto' && c) {
            // запам'ятовуємо для цього фільму / серіалу
            var o = zoomFilms(), keys = Object.keys(o); o[zoomKey(c)] = z;
            if (keys.length > 300) delete o[keys[0]];
            Lampa.Storage.set('kg_zoom_film', JSON.stringify(o));
        } else Lampa.Storage.set('kg_zoom', z);
        NB.applied = ''; NB.luna = ''; NB.lunaSaid = 0;
        Lampa.Noty.show('Чорні смуги: ' + ZOOM_NAMES[z] + (zoomGlobal() === 'auto' && c ? ' — для цього ' + (c.name && !c.title ? 'серіалу' : 'фільму') : ''));
        zoomLabel(); nbApply();
    }
    function zoomLabel() { $('.player-panel__kgzoom span').text('Смуги: ' + ZOOM_NAMES[zoomMode()].replace('Обрізати смуги ', '')); }
    function zoomButton() {
        var right = $('.player-panel__right').first();
        if (!right.length || right.find('.player-panel__kgzoom').length) return;
        var btn = $('<div class="button selector player-panel__kgzoom" style="width:auto;padding:0 .8em;font-size:.9em;white-space:nowrap"><span></span></div>');
        btn.on('hover:enter click', zoomCycle);
        right.prepend(btn); zoomLabel();
    }
    function nbStart() {
        try {
            Lampa.Player.listener.follow('start', function () { setTimeout(zoomButton, 300); });
            Lampa.Player.listener.follow('ready', function () { setTimeout(zoomButton, 100); });
            Lampa.PlayerVideo.listener.follow('videosize', function () {
                var v = document.querySelector('.player-video__video');
                if (!v) return;
                var src = v.currentSrc || v.src || '';
                if (v !== NB.v || src !== NB.src) {
                    NB.v = v; NB.src = src; NB.bars = null; NB.applied = '';
                    NB.timers.forEach(clearTimeout);
                    NB.timers = [3000, 8000, 15000, 30000].map(function (t) { return setTimeout(nbSample, t); });
                    NB.timers.push(setTimeout(audioCheck, 6000), setTimeout(audioCheck, 12000));
                    // LG вмикає відео поступово — повторюємо обрізку на старті, щоб не тиснути «Смуги» вручну
                    [400, 1200, 2500, 5000, 9000].forEach(function (t) { NB.timers.push(setTimeout(function () { if (NB.v === v) nbApply(); }, t)); });
                    if (!v.__kgplay) { v.__kgplay = 1; ['playing', 'loadeddata', 'resize'].forEach(function (ev) { v.addEventListener(ev, function () { if (NB.v === v) setTimeout(nbApply, 50); }); }); }
                }
                var key = v.videoWidth + 'x' + v.videoHeight + JSON.stringify(NB.bars) + window.innerWidth;
                if (NB.applied !== key) { NB.applied = key; nbApply(); }
            });
            Lampa.Listener.follow('resize_end', function () { setTimeout(nbApply, 50); });
        } catch (e) { }
    }

    /* ---------------- Плеєр: Каганець (без чорних смуг) або Системний ---------------- */
    function kgApp() { return window.KgApp && typeof KgApp.play === 'function' ? KgApp : null; }
    function absUrl(u) { try { return new URL(u, location.href).href; } catch (e) { return u; } }
    function hasSystem() { return Lampa.Platform.is('tizen') || !!kgApp(); }   // LG: системний плеєр («photovideo») на нових прошивках не грає мережеве відео
    // для підказки «немає звуку»
    function playerOptions() {
        var l = [];
        if (Lampa.Platform.is('webos')) l.push({ title: 'Системний LG', v: 'webos' });
        if (Lampa.Platform.is('tizen')) l.push({ title: 'Системний Samsung', v: 'tizen' });
        var app = kgApp();
        if (app) {
            try { JSON.parse(app.players() || '[]').forEach(function (p) { l.push({ title: p.name, v: 'pkg:' + p.pkg }); }); } catch (e) { }
            l.push({ title: 'Інша програма…', v: 'ask' });
        }
        return l;
    }
    function runExternal(c, data) {
        var url = absUrl(Lampa.Torserver ? Lampa.Torserver.toPlayUrl(data.url) : data.url);
        var pos = data.timeline && data.timeline.time ? Math.round(data.timeline.time * 1000) : 0;
        kgApp().play(c === 'ask' ? '' : c.slice(4), url, (data.title || '').replace(/<[^>]+>/g, '').trim(), pos);
    }
    /* без вибору — спитати один раз (застосунок Android і LG), інакше Каганець */
    function askDef() { return kgApp() ? 'ask' : 'kaganets'; }
    /* LG: Dolby Vision P5 вебплеєр телевізора не грає — такі роздачі одразу в системний плеєр LG */
    var DVP5 = /(\bP5\b|profile\s*5\b|\bDV\s*P?5\b|\bdovi\s*p?5\b|dolby\s*vision\s*tv\b)/i, KG_TOR = { t: '', at: 0 };
    function torTrack() {
        if (KG_TOR.on) return; KG_TOR.on = 1;
        ['hover:focus', 'hover:enter'].forEach(function (n) {
            document.addEventListener(n, function (e) {
                var it = e.target && e.target.closest && e.target.closest('.torrent-item');
                if (it) { var t = it.querySelector('.torrent-item__title'); KG_TOR.t = t ? t.textContent : ''; KG_TOR.at = Date.now(); }
            }, true);
        });
    }
    function isDvP5(data) {
        var t = ((data && data.title) || '') + ' ' + ((data && data.path) || '');
        if (Date.now() - KG_TOR.at < 600000) t += ' ' + KG_TOR.t;
        return DVP5.test(t.replace(/<[^>]+>/g, ' '));
    }
    function playersHook() {
        torTrack();
        var PL = Lampa.Player;
        if (!PL || PL.__kgp) return;
        PL.__kgp = true;
        var orig = PL.play;
        PL.play = function (data) {
            var self = this, args = arguments;
            try {
                if (data && data.__kgAsked && data.launch_player) { NB.data = data; return orig.apply(self, args); }   // плеєр уже вибрано
                /* «Питати щоразу» (застосунок Android): вибір плеєра перед кожним відео */
                if (Lampa.Storage.get('kg_player', askDef()) === 'ask' && kgApp() && !data.__kgAsked) {
                    var en = Lampa.Controller.enabled().name;
                    Lampa.Select.show({
                        title: 'Яким плеєром дивитися? (спитаю один раз)',
                        items: [{ title: 'Каганець', subtitle: 'Вбудований, без чорних смуг', v: 'k' }, { title: 'Системний', subtitle: kgApp() ? 'Vimu або інша встановлена програма' : 'Плеєр телевізора LG', v: 's' }],
                        onSelect: function (it) {
                            Lampa.Controller.toggle(en);
                            data.__kgAsked = true;
                            /* питаємо один раз: вибір запам'ятовується */
                            Lampa.Storage.set('kg_player', it.v === 's' ? 'system' : 'kaganets');
                            Lampa.Noty.show('Запам’ятав плеєр: ' + (it.v === 's' ? 'Системний' : 'Каганець') + '. Змінити — Налаштування → Плеєр');
                            if (it.v === 's') { NB.player = 'system'; NB.data = data; if (kgApp()) return runExternal('ask', data); data.launch_player = 'webos'; return orig.apply(self, args); }
                            NB.player = 'kaganets'; NB.data = data; data.launch_player = 'inner';
                            orig.apply(self, args);
                        },
                        onBack: function () { Lampa.Controller.toggle(en); }
                    });
                    return;
                }
                if (Lampa.Platform.is('webos') && !data.__kgAsked && isDvP5(data)) {
                    var en5 = Lampa.Controller.enabled().name;
                    Lampa.Select.show({
                        title: 'Dolby Vision P5 на LG не грає',
                        items: [{ title: 'Зрозуміло', subtitle: 'Виберіть HDR10, DV 8.1 або SDR — або дивіться через приставку (Vimu)', v: 'n' }, { title: 'Все одно спробувати', v: 'y' }],
                        onSelect: function (it) {
                            Lampa.Controller.toggle(en5);
                            if (it.v !== 'y') return;
                            data.__kgAsked = true; NB.player = 'kaganets'; NB.data = data; data.launch_player = 'inner';
                            orig.apply(self, args);
                        },
                        onBack: function () { Lampa.Controller.toggle(en5); }
                    });
                    return;
                }
                var sys = Lampa.Storage.get('kg_player', askDef()) === 'system' && hasSystem();
                // LG: «Звичайний» — вбудований плеєр Lampa як є, без обрізання чорних смуг
                var plain = !sys && Lampa.Platform.is('webos') && Lampa.Storage.get('kg_player', '') === 'lampa';
                NB.player = sys ? 'system' : plain ? 'lampa' : 'kaganets';
                NB.data = data;
                if (!sys) data.launch_player = 'inner';
                else if (Lampa.Platform.is('webos')) data.launch_player = 'webos';
                else if (Lampa.Platform.is('tizen')) data.launch_player = 'tizen';
                else if (kgApp()) return runExternal('ask', data);
            } catch (e) { }
            return orig.apply(this, arguments);
        };
    }
    // немає звуку (AC3/E-AC3/DTS, яких пристрій не декодує) — пропонуємо іншу доріжку або інший плеєр
    function audioCheck() {
        var v = NB.v;
        if (Lampa.Platform.is('webos') || Lampa.Platform.is('tizen')) return;   // у ТВ звук декодує сам телевізор — лічильник браузера тут неточний
        if (!v || v.paused || v.muted || v.currentTime < 2 || typeof v.webkitAudioDecodedByteCount !== 'number') return;
        if (v.webkitAudioDecodedByteCount > 0 || NB.audioWarned === NB.src) return;
        NB.audioWarned = NB.src;
        var en = Lampa.Controller.enabled().name, data = NB.data || {};
        var items = [{ title: 'Інша аудіодоріжка', subtitle: 'Спробувати іншу озвучку (часто є AAC)', v: 'tracks' }];
        playerOptions().forEach(function (o) { o.title = 'Відкрити в: ' + o.title; items.push(o); });
        items.push({ title: 'Дивитися без звуку', v: 'none' });
        Lampa.Select.show({
            title: 'Немає звуку: цей формат доріжки (AC3, DTS…) пристрій не відтворює',
            items: items,
            onSelect: function (it) {
                Lampa.Controller.toggle(en);
                if (it.v === 'tracks') { try { $('.player-panel__tracks').trigger('hover:enter'); } catch (e) { } return; }
                if (it.v === 'none' || !data.url) return;
                var d = $.extend({}, data, { timeline: { time: v.currentTime } });
                try { Lampa.Player.close(); } catch (e) { }
                if (it.v === 'webos' || it.v === 'tizen') { d.launch_player = it.v; setTimeout(function () { Lampa.Player.play(d); }, 300); }
                else runExternal(it.v, d);
            },
            onBack: function () { Lampa.Controller.toggle(en); }
        });
    }
    function playersStart() {
        playersHook();
        var c = Lampa.Storage.get('kg_player', '') + '';
        if (c && c !== 'kaganets' && c !== 'system' && c !== 'ask') Lampa.Storage.set('kg_player', 'kaganets');
        if (Lampa.Platform.is('webos') && c && c !== 'kaganets' && c !== 'lampa') Lampa.Storage.set('kg_player', 'kaganets');   // LG: Каганець або звичайний Lampa
        /* відео в Каганці не грає — пропонуємо системний плеєр (Android) */
        try {
            Lampa.PlayerVideo.listener.follow('error', function (ev) {
                if (!kgApp() || !NB.data || !NB.data.url || NB.errAsked === NB.data.url) return;
                NB.errAsked = NB.data.url;
                var d = NB.data, v = document.querySelector('.player-video__video');
                setTimeout(function () {
                    var en = Lampa.Controller.enabled().name;
                    Lampa.Select.show({
                        title: 'Відео не грає в Каганці',
                        items: [{ title: 'Відкрити в системному плеєрі', subtitle: kgApp() ? 'Vimu або інша встановлена програма' : 'Плеєр телевізора LG', v: 's' }, { title: 'Залишитись', v: 'n' }],
                        onSelect: function (it) {
                            Lampa.Controller.toggle(en);
                            if (it.v !== 's') return;
                            var dd = $.extend({}, d, { timeline: { time: v && v.currentTime ? v.currentTime : (d.timeline && d.timeline.time) || 0 } });
                            try { Lampa.Player.close(); } catch (x) { }
                            setTimeout(function () { if (kgApp()) runExternal('ask', dd); else { dd.launch_player = 'webos'; dd.__kgAsked = true; Lampa.Player.play(dd); } }, 300);
                        },
                        onBack: function () { Lampa.Controller.toggle(en); }
                    });
                }, 600);
            });
        } catch (e) { }
        Lampa.SettingsApi.addParam({ component: 'player', param: { name: 'kg_zoom', type: 'select', values: ZOOM_NAMES, 'default': 'auto' }, field: { name: 'Чорні смуги', description: 'Авто — фільми обрізаються під 2.39, серіали — як є; кнопка «Смуги» в плеєрі запам’ятовує вибір для кожного фільму окремо. Інше значення — для всіх відео' }, onChange: function () { NB.applied = ''; NB.luna = ''; nbApply(); } });
        if (!hasSystem()) {
            var v1 = { kaganets: 'Каганець' }; if (Lampa.Platform.is('webos')) v1.lampa = 'Звичайний (Lampa)';
            Lampa.SettingsApi.addParam({ component: 'player', param: { name: 'kg_player', type: 'select', values: v1, 'default': 'kaganets' }, field: { name: 'Плеєр', description: 'Каганець — вбудований плеєр без чорних смуг' + (Lampa.Platform.is('webos') ? '. Звичайний — той самий плеєр Lampa, але без обрізання смуг. Системний плеєр LG на цій прошивці не грає мережеве відео' : '') } });
        }
        if (hasSystem()) {
            var vals = { kaganets: 'Каганець', system: 'Системний' };
            if (kgApp()) vals.ask = 'Спитати один раз';
            Lampa.SettingsApi.addParam({ component: 'player', param: { name: 'kg_player', type: 'select', values: vals, 'default': askDef() }, field: { name: 'Плеєр', description: 'Каганець — на весь екран без чорних смуг. Системний — плеєр ' + (Lampa.Platform.is('webos') ? 'телевізора LG' : Lampa.Platform.is('tizen') ? 'телевізора Samsung' : 'Android (вибір встановленої програми)') + (kgApp() || Lampa.Platform.is('webos') ? '. Якщо відео в Каганці не грає — Каганець сам запропонує системний' : '') } });
        }
        // «Плеєр» — нагору розділу; старі «Тип плеєра» Лампи ховаємо
        Lampa.Settings.listener.follow('open', function (e) {
            if (e.name !== 'player') return;
            var body = $(e.body), first = body.find('.settings-param, .settings-param-title').first(), me = body.find('[data-name="kg_player"]');
            if (me.length && first.length && me[0] !== first[0]) me.insertBefore(first);
            var zz = body.find('[data-name="kg_zoom"]'); if (zz.length && me.length) zz.insertAfter(me);
            body.find('[data-name="player"],[data-name="player_torrent"],[data-name="player_iptv"]').hide();
        });
    }

    /* ---------------- LG без DTS: одразу вмикаємо доріжку, яку телевізор відтворює ---------------- */
    function dtsOff() {
        var v = window.webOS && webOS.sdk_version ? parseFloat(webOS.sdk_version) : 0;
        return !v || (v >= 5 && v < 8) || v >= 10;          // webOS 5–7 (2020–2022) і 10+ (2025+) — без DTS
    }
    function isDts(t) { return /dts|dca/i.test(String(t && (t.codec || (t.extra && t.extra.fourCC)) || '')); }
    function dtsStart() {
        if (!Lampa.Platform.is('webos')) return;
        Lampa.PlayerVideo.listener.follow('webos_tracks', function (e) {
            var tracks = e && e.tracks;
            if (!tracks || !tracks.length || !dtsOff()) return;
            setTimeout(function () {
                var cur = null;
                for (var i = 0; i < tracks.length; i++) if (tracks[i].selected) cur = tracks[i];
                if (!cur) cur = tracks[0];
                if (!isDts(cur)) return;
                var ok = tracks.filter(function (t) { return !isDts(t); });
                if (!ok.length) return Lampa.Noty.show('У цьому файлі лише звук DTS — телевізор його не відтворює');
                var lang = /^(uk|ukr)$/i, alt = ok.filter(function (t) { return lang.test(t.language || '') || /укр|ukr/i.test(t.label || t.title || ''); })[0] || ok[0];
                tracks.forEach(function (t) { t.selected = false; });
                alt.enabled = true; alt.selected = true;
                Lampa.Noty.show('DTS телевізор не відтворює — увімкнено іншу доріжку' + (alt.label || alt.language ? ': ' + (alt.label || alt.language) : ''));
            }, 1500);
        });
    }

    /* ---------------- Налаштування ---------------- */
    function settings() {
        Lampa.Template.add('settings_' + SX, '<div></div>');
        function open() { Lampa.Settings.create(SX, { onBack: function () { Lampa.Settings.create(SUI); } }); }
        var add = Lampa.SettingsApi.addParam;
        add({ component: SUI, param: { name: P + 'go', type: 'button' }, field: { name: '7. Свята й бейджі торентів', description: 'Святкова іконка в шапці; графічні мітки якості в роздачах (40+ наборів)' }, onChange: open });

        add({ component: SX, param: { name: P + 'h1', type: 'title' }, field: { name: 'Святкова іконка у шапці' } });
        add({ component: SX, param: { name: P + 'hol_style', type: 'select', values: { off: 'Вимкнено', plain: 'Лише значок', ring: 'Кільце', ring_p: 'Кільце + частинки', glow: 'Сяйво', bounce: 'Підстрибує' }, 'default': 'ring_p' }, field: { name: 'Стиль святкової іконки', description: 'Як виглядатиме індикатор свята у шапці. Натисни на іконку — покаже назву свята' }, onChange: holRender });
        add({ component: SX, param: { name: P + 'hol_lead', type: 'select', values: { '0': 'Лише в день свята', '3': 'За 3 дні', '7': 'За тиждень', '14': 'За 2 тижні' }, 'default': '7' }, field: { name: 'Коли показувати' }, onChange: holRender });
        var fv = { auto: 'Автоматично (найближче)' };
        HOL.forEach(function (h) { fv[h.id] = h.e + ' ' + h.name; });
        add({ component: SX, param: { name: P + 'hol_force', type: 'select', values: fv, 'default': 'auto' }, field: { name: 'Свято', description: 'Можна закріпити будь-яке свято вручну (і для перевірки вигляду)' }, onChange: holRender });

        add({ component: SX, param: { name: P + 'h3', type: 'title' }, field: { name: 'Назви' } });
        add({ component: SX, param: { name: P + 'uk_titles', type: 'trigger', 'default': true }, field: { name: 'Українські назви замість російських', description: 'В історії, закладках, стрічках — назва з TMDB українською (якщо є). Англійські назви не змінюються' } });
        add({ component: SX, param: { name: P + 'uk_posters', type: 'trigger', 'default': true }, field: { name: 'Українські постери замість російських', description: 'Для таких карток постер з TMDB: український → англійський → без тексту' } });
        add({ component: SX, param: { name: P + 'actors_menu', type: 'trigger', 'default': true }, field: { name: 'Розширені «Особи»', description: 'Особи в меню: пошук (текст, голос, AI), популярні, режисери, усі за абеткою, мої підписки. Діє після перезапуску' } });
        add({ component: SX, param: { name: P + 'h2', type: 'title' }, field: { name: 'Бейджі в торентах' } });
        add({ component: SX, param: { name: P + 'bdg_on', type: 'trigger', 'default': true }, field: { name: 'Показувати бейджі', description: 'Значки 4K, HDR, Dolby Vision, Atmos, кодек, джерело — під назвою роздачі' }, onChange: rescan });
        add({ component: SX, param: { name: P + 'bdg_flags', type: 'trigger', 'default': true }, field: { name: 'Прапори озвучки', description: 'Чисті прапори мов озвучки (без написів) після значків якості' }, onChange: rescan });
        var sv = {};
        SETS.forEach(function (s) { sv[s[0]] = s[1]; });
        add({ component: SX, param: { name: P + 'bdg_set', type: 'select', values: sv, 'default': 'min_mixed' }, field: { name: 'Набір бейджів', description: 'Відкрий список торентів, щоб побачити вигляд' }, onChange: rescan });
        add({ component: SX, param: { name: P + 'bdg_size', type: 'select', values: { s: 'Малі', m: 'Середні', l: 'Великі' }, 'default': 'm' }, field: { name: 'Розмір бейджів' }, onChange: rescan });
        add({ component: SX, param: { name: P + 'bdg_max', type: 'select', values: { '4': '4', '6': '6', '8': '8', '12': '12', '20': '20' }, 'default': '8' }, field: { name: 'Найбільше бейджів на роздачу' }, onChange: rescan });
        add({ component: SX, param: { name: P + 'bdg_url', type: 'input', values: '', 'default': '', placeholder: 'https://…/badges.json' }, field: { name: 'Свій набір (URL)', description: 'Одна адреса JSON у форматі Nuvio. Якщо заповнено — замість вибраного вище. Pastebin не працює (крім уже доданих)' }, onChange: rescan });
    }

    /* Вдома через роутер (192.168.8.1:8095): TorrServer на тому ж роутері — прописуємо сам, якщо адреси ще немає */
    function homeTorr() {
        try {
            var cur = Lampa.Storage.get('torrserver_url', '');
            /* вдома (адреса роутера): домашній TorrServer; https-адресу з версії 1.0.15 повертаємо назад */
            if (location.host === '192.168.8.1:8095' && (!cur || cur === 'https://kaganets.pp.ua:8091')) Lampa.Storage.set('torrserver_url', 'http://192.168.8.1:8090');
        } catch (e) { }
    }


    /* ======================================================================
     * Меню «Стильного інтерфейсу» за категоріями: кожен пункт — поруч зі своєю темою.
     * Пункти не переписуються, лише переставляються між розділами (значення налаштувань ті самі).
     * ==================================================================== */
    var RG = {
        'stylish_ui': ['stylish_ui_head', 'stylish_ui_open_themes', 'stylish_ui_open_look', 'sui_go_posters', 'suix_go', 'stylish_ui_open_styles', 'sui_go_ai', 'sui3_go', 'stylish_ui_open_info'],
        'stylish_ui_look': ['#Сторінка фільму',
            '#Назва', 'sui_go_logo', 'interface_mod_new_title_mode_v1', 'interface_mod_new_title_size', 'sui_slogan',
            '#Рейтинги, вік і статус', 'sui_go_rates', 'interface_mod_new_show_status', 'interface_mod_new_show_age', 'interface_mod_new_colored_age',
            '#Розміщення', 'sui_go_minfo', 'sui_full_poster', 'lampa_style_full_poster', 'lampa_style_full_bg',
            '#Кнопки, студії, Uator', 'sui_go_btns', 'lampa_style_full_round', 'sui3_play_focus', 'sui_go_studios', 'sui_go_uator',
            '#Інфопанель і сяйво', 'interface_mod_new_info_panel', 'interface_mod_new_mono_mode', 'sui3_amb', 'sui3_amb_power'],
        'lampa_style': ['lampa_style_version', 'lampa_style_enabled', 'lampa_style_accent', 'lampa_style_badges', 'lampa_style_style', 'lampa_style_tablo_anim', 'lampa_style_contrast',
            'lampa_style_layout_open', 'lampa_style_font', 'lampa_style_country_view', 'lampa_style_series',
            '#Звукові доріжки', 'lampa_style_audio', 'lampa_style_audio_view', 'lampa_style_audio_src', 'lampa_style_audio_fallback', 'lampa_style_pl_dub', 'lampa_style_audio_test',
            'sui_bot_head', 'sui_bot_panel', 'sui_bot_style', 'sui_card_design', 'sui_bot_size', 'sui_bot_rate_pos', 'sui_bot_badges_head', 'sui_bot_year', 'sui_bot_season', 'sui_bot_rating', 'sui_native_vote',
            '#Ще для постерів', 'interface_mod_new_colored_bookmarks', 'suix_uk_posters'],
        'stylish_ui_extras': ['#Торенти й онлайн',
            'suix_h2', 'suix_bdg_on', 'suix_bdg_flags', 'suix_bdg_set', 'suix_bdg_size', 'suix_bdg_max', 'suix_bdg_url',
            '#Кольори в списку торентів', 'interface_mod_new_tor_frame', 'interface_mod_new_tor_bitrate', 'interface_mod_new_tor_seeds',
            '#Озвучка', 'lampa_style_pl_priority', 'sui3_voices_on', 'sui3_voices',
            '#Онлайн', 'sui_crown_4k'],
        'stylish_ui_ai': ['sui_ai_head', 'sui_ai_go', 'sui_ai_first', 'sui_back_search', 'sui_ai_key', 'sui_ai_phone', 'sui_ai_test', 'sui_ai_kbd', 'sui_ai_model', 'sui_ai_clear',
            '#Назви й особи', 'suix_uk_titles', 'suix_actors_menu'],
        'stylish_ui_special': ['#Шапка й меню',
            '#Годинник', 'lampa_style_clock',
            'suix_h1', 'suix_hol_style', 'suix_hol_lead', 'suix_hol_force',
            '#Пошук у шапці', 'sui_ai_lens', 'sui_ai_lens_voice',
            'sui3_h3', 'sui3_eps', 'sui3_eps_now'],
        'stylish_ui_info': ['#Пристрій і обслуговування',
            'sui3_dev_btn', 'interface_mod_new_tmdb_api_key',
            '#Стартові налаштування', 'sui_defaults_save',
            '#Кеш', 'sui_mem_clear', 'lampa_style_clear']
    };
    // підписи головного меню і заголовки розділів
    var RG_NAMES = {
        stylish_ui_open_look: ['1. Сторінка фільму', 'Назва й лого, рейтинги, розміщення, кнопки, студії, Uator, сяйво'],
        sui_go_posters: ['2. Постери', 'Мітки на постерах, доріжки, нижня панель, серіали'],
        suix_go: ['3. Торенти й онлайн', 'Бейджі й прапори озвучки, кольори списку, моя озвучка, польська'],
        stylish_ui_open_themes: ['🔥 Теми', null],
        stylish_ui_open_styles: ['4. Стилі', null],
        sui_go_ai: ['5. Пошук', 'Розумний пошук, ключ Gemini, клавіатура, українські назви, особи'],
        sui3_go: ['6. Шапка й меню', 'Годинник, святкова іконка, лінза й мікрофон, нові серії'],
        stylish_ui_open_info: ['7. Пристрій і обслуговування', 'Свій стиль на пристрої, ключ TMDB, очищення кешу']
    };
    function rgTitle(comp, text) {
        var name = 'sui_rg_' + comp + '_' + text.replace(/[^a-zA-Zа-яіїєґА-ЯІЇЄҐ0-9]+/g, '_');
        return { component: comp, param: { name: name, type: 'title' }, field: { name: text }, __kgRg: 1 };
    }
    var rgTitles = {};
    function reorgMenu() {
        var all; try { all = Lampa.SettingsApi.allParams(); } catch (e) { return; }
        if (!all) return;
        var comps = Object.keys(RG), pool = {}, seen = [];
        comps.forEach(function (c) {
            (all[c] || []).forEach(function (p) {
                if (!p || !p.param || p.__kgRg) return;
                if (!p.__kgOrig) p.__kgOrig = c;
                if (!pool[p.param.name]) { pool[p.param.name] = p; seen.push(p); }
            });
        });
        if (!seen.length) return;
        var used = {}, out = {};
        comps.forEach(function (c) {
            out[c] = [];
            RG[c].forEach(function (k) {
                if (k.charAt(0) === '#') {
                    var key = c + k; if (!rgTitles[key]) rgTitles[key] = rgTitle(c, k.slice(1));
                    out[c].push(rgTitles[key]); return;
                }
                var p = pool[k]; if (!p || used[k]) return;
                used[k] = 1; p.component = c; out[c].push(p);
            });
        });
        // нові чи невідомі пункти лишаються у своєму розділі, в кінці
        seen.forEach(function (p) { if (used[p.param.name]) return; var c = p.__kgOrig; p.component = c; out[c].push(p); used[p.param.name] = 1; });
        // заголовок, після якого немає жодного пункту, не показуємо
        comps.forEach(function (c) {
            var l = out[c], res = [];
            for (var i = 0; i < l.length; i++) {
                // заголовок без жодного пункту під ним не показуємо (крім першого — назви розділу)
                if (l[i].param.type === 'title' && i > 0) {
                    var next = l[i + 1];
                    if (!next || next.param.type === 'title') continue;
                }
                res.push(l[i]);
            }
            all[c] = res;
        });
        (all.stylish_ui || []).forEach(function (p) {
            var n = RG_NAMES[p.param.name]; if (!n) return;
            p.field = p.field || {}; p.field.name = n[0]; if (n[1] !== null) p.field.description = n[1];
        });
    }
    /* Кнопка «Зробити мої налаштування стартовими» (лише адмін): зберігає вигляд цього пристрою на сервері */
    var DEF_RE = /^(sui_|suix_|sui3_|lampa_style_|interface_mod_new_)/;
    var DEF_SKIP = /ai_key|tmdb_api_key|_hist|ai_model_auto|^sui_img|cache|^sui_dev_|style_just|_v\d+$|^sui_mem|^sui_ai$/i;
    function defCollect() {
        var o = {}, n = 0;
        for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (!DEF_RE.test(k) || DEF_SKIP.test(k)) continue;
            var v = localStorage.getItem(k);
            if (v == null || v.length > 4000) continue;
            o[k] = v; n++;
        }
        return { data: o, count: n };
    }
    function defSave() {
        var c = defCollect(), dev = '';
        try { dev = localStorage.getItem('kg_fx_dev') || ''; } catch (e) { }
        if (!c.count) return Lampa.Noty.show('Немає налаштувань для збереження');
        var x = new XMLHttpRequest();
        x.open('POST', '/jm/defaults', true);
        x.setRequestHeader('Content-Type', 'application/json');
        x.timeout = 15000;
        x.onload = function () {
            if (x.status === 200) Lampa.Noty.show('Готово: ' + c.count + ' налаштувань — тепер стартові для нових пристроїв');
            else if (x.status === 403) Lampa.Noty.show('Зберігати стартові налаштування може лише адмін');
            else Lampa.Noty.show('Не вдалося зберегти (' + x.status + ')');
        };
        x.onerror = x.ontimeout = function () { Lampa.Noty.show('Сервер недоступний'); };
        x.send(JSON.stringify({ box_mac: dev, data: c.data }));
    }
    function defMenu() {
        try {
            Lampa.SettingsApi.addParam({ component: 'stylish_ui_info', param: { name: 'sui_defaults_save', type: 'button' },
                field: { name: 'Зробити мої налаштування стартовими', description: 'Нові пристрої (твої й друзів) одразу стартують з таким виглядом. Ключі не передаються. Лише для адміна' },
                onChange: defSave });
        } catch (e) { }
    }

    function reorgStart() {
        defMenu();
        try {
            var orig = Lampa.Settings.create;
            if (orig && !orig.__kgRg) {
                Lampa.Settings.create = function () { try { reorgMenu(); } catch (e) { } return orig.apply(this, arguments); };
                Lampa.Settings.create.__kgRg = 1;
            }
            Lampa.Settings.listener.follow('open', function () { try { reorgMenu(); } catch (e) { } });
        } catch (e) { }
        [0, 1500, 5000].forEach(function (t) { setTimeout(function () { try { reorgMenu(); } catch (e) { } }, t); });
    }


    /* Постери з подвійним шляхом TMDB (…/t/p/w300//t/p/w342/xxx.jpg — джерело вже дало повну адресу): лагодимо адресу */
    function fixImgSrc(u) {
        if (!u || u.indexOf('/t/p/') < 0) return '';
        var f = u.replace(/\/t\/p\/w\d+\/+(?=t\/p\/)/, '/').replace(/([^:])\/\/+t\/p\//, '$1/t/p/');
        // вкладена повна адреса: …/t/p/w300/https://image.tmdb.org/t/p/w342/xxx.jpg
        var m = /\/t\/p\/w\d+\/+(https?:\/\/.+)$/.exec(u); if (m) f = m[1];
        return f !== u ? f : '';
    }
    /* Постери TMDB, що не вантажаться напряму (VPN, повільний зв'язок): беремо через свій сервер Каганця.
       Lampa після 4 невдач малює заглушку з кодом країни VPN («CZ») і адресою — таку заглушку теж лагодимо. */
    var KG_IMG = 'https://kaganets.pp.ua/tmdb/img/';
    function viaOwn(u) {
        var m = /image\.tmdb\.org\/+(t\/p\/[^?]+)/.exec(u || '');
        return m ? KG_IMG + m[1].replace(/\/\/+/g, '/') : '';
    }
    function ownRetry(im, src) {
        var p = viaOwn(src);
        if (!p || im.__kgOwn) return false;
        im.__kgOwn = 1;
        setTimeout(function () {
            var b = im.parentNode && im.parentNode.querySelector('.card__img-broken');
            if (b) b.parentNode.removeChild(b);
            im.onload = im.onload || null;
            im.src = p;
            var c = im.closest ? im.closest('.card') : null; if (c) c.classList.remove('card--no-image');
        }, 40);
        return true;
    }
    function ownImgStart() {
        window.addEventListener('error', function (e) {
            var im = e.target;
            if (!im || im.tagName !== 'IMG' || !/card__img|kg-hero|full-start/.test((im.className || '') + ' ' + ((im.parentNode || {}).className || ''))) return;
            ownRetry(im, im.getAttribute('src') || im.src);
        }, true);
        // заглушки, що вже з'явились (Lampa чекала 15 с і здалась без події помилки)
        setInterval(function () {
            var bs = document.querySelectorAll('.card__img-broken');
            for (var i = 0; i < bs.length; i++) {
                var b = bs[i], im = b.parentNode && b.parentNode.querySelector('img.card__img');
                if (!im) continue;
                var t = b.textContent || '', m = /https?:\/\/image\.tmdb\.org\S+/.exec(t);
                if (m && !im.__kgOwn) ownRetry(im, m[0]);
            }
        }, 3000);
    }

    function posterFixStart() {
        try { ownImgStart(); } catch (e) { }
        window.addEventListener('error', function (e) {
            var im = e.target;
            if (!im || im.tagName !== 'IMG' || im.__kgFix) return;
            var f = fixImgSrc(im.getAttribute('src') || im.src);
            if (!f) return;
            im.__kgFix = 1;
            // після власного обробника Lampa (він ставить «зламаний» значок)
            setTimeout(function () { im.src = f; var c = im.closest ? im.closest('.card') : null; if (c) c.classList.remove('card--no-image'); }, 30);
        }, true);
        // і ті, що вже зламались до старту
        [].forEach.call(document.querySelectorAll('img'), function (im) { var f = fixImgSrc(im.getAttribute('src') || ''); if (f && !im.__kgFix) { im.__kgFix = 1; im.src = f; } });
    }


    /* ---------------- LG: пошук з телефона (kaganets.pp.ua/jm/say) ----------------
       Мікрофон пульта LG для сторонніх застосунків закритий. Фразу кажуть на телефоні —
       телевізор забирає її з сервера (код живе 30 днів) і сам відкриває пошук. */
    var SAY = { code: '', cb: null, pend: '', modal: null, t: null };
    function sayLG() { try { if (Lampa.Platform.is('webos')) return true; } catch (e) { } return /Web0S|webOS/i.test(navigator.userAgent || ''); }
    function sayXhr(url, f) {
        var x = new XMLHttpRequest(); x.open('GET', url, true); x.timeout = 15000;
        x.onload = function () { var d = {}; try { d = JSON.parse(x.responseText); } catch (e) { } f(d); };
        x.onerror = x.ontimeout = function () { f(null); }; x.send();
    }
    function sayUrl() { return 'crux1974.github.io/Lampa/tv'; }
    function sayPair(cb) {
        sayXhr('/jm/saypair', function (r) {
            if (r && r.code) { SAY.code = r.code; try { localStorage.setItem('kg_say_code', r.code); } catch (e) { } }
            if (cb) cb();
        });
    }
    function sayInPlayer() { try { return !!(Lampa.Player.opened && Lampa.Player.opened()); } catch (e) { return false; } }
    function sayOpen(t) {
        t = (t + '').trim(); if (!t) return;
        if (SAY.modal) sayClose();
        var cb = SAY.cb; SAY.cb = null;
        if (cb) { try { cb(t); } catch (e) { } return; }
        if (sayInPlayer()) { SAY.pend = t; Lampa.Noty.show('📱 «' + t + '» — відкрию пошук після перегляду'); return; }
        Lampa.Noty.show('📱 ' + t);
        var inp = $('.search .simple-keyboard-input, .simple-keyboard-input').first();
        if (inp.length && $('.search').is(':visible')) {
            inp.val(t);
            ['input', 'keyup', 'change'].forEach(function (n) { try { inp[0].dispatchEvent(new Event(n, { bubbles: true })); } catch (x) { } inp.trigger(n); });
            return;
        }
        try { Lampa.Search.close(); } catch (x) { }
        setTimeout(function () { try { Lampa.Search.open({ input: t }); } catch (x) { } }, 400);
    }
    /* команди пульта з телефона: #kg:up / ok / back / play / fwd / film:Назва … */
    function sayKey(code) {
        ['keydown', 'keyup'].forEach(function (type) {
            try {
                var e = new KeyboardEvent(type, { bubbles: true, cancelable: true });
                Object.defineProperty(e, 'keyCode', { get: function () { return code; } });
                Object.defineProperty(e, 'which', { get: function () { return code; } });
                window.dispatchEvent(e);
            } catch (x) { }
        });
    }
    function sayVideo() { var v = document.querySelector('.player-video__video'); return v && sayInPlayer() ? v : null; }
    function sayFilm(t) {
        Lampa.Noty.show('🎬 ' + t);
        try {
            var url = Lampa.TMDB.api('search/multi?query=' + encodeURIComponent(t) + '&language=' + (Lampa.Storage.get('language', 'uk') || 'uk') + '&api_key=' + Lampa.TMDB.key());
            sayXhr(url, function (d) {
                var r = ((d && d.results) || []).filter(function (x) { return x.media_type === 'movie' || x.media_type === 'tv'; })[0];
                if (!r) { Lampa.Noty.show('Не знайшов «' + t + '» — відкриваю пошук'); SAY.cb = null; return sayOpen(t); }
                if (sayInPlayer()) try { Lampa.Player.close(); } catch (e) { }
                try { Lampa.Search.close(); } catch (e) { }
                Lampa.Activity.push({ url: '', component: 'full', id: r.id, method: r.media_type === 'tv' ? 'tv' : 'movie', card: r, source: 'tmdb' });
            });
        } catch (e) { sayOpen(t); }
    }
    function sayCmd(c) {
        var v = sayVideo(), keys = { up: 38, down: 40, left: 37, right: 39, ok: 13 };
        if (c.indexOf('film:') === 0) return sayFilm(c.slice(5).trim());
        if (keys[c]) {
            if (SAY.modal) sayClose();
            return sayKey(keys[c]);
        }
        if (c === 'back') { try { Lampa.Controller.back(); } catch (e) { } return; }
        if (c === 'play') { if (v) { if (v.paused) v.play(); else v.pause(); } return; }
        if (c === 'fwd' || c === 'rew') { if (v) { v.currentTime = Math.max(0, v.currentTime + (c === 'fwd' ? 30 : -30)); Lampa.Noty.show(c === 'fwd' ? '⏩ +30 с' : '⏪ −30 с'); } return; }
        if (c === 'home') { if (sayInPlayer()) try { Lampa.Player.close(); } catch (e) { } try { Lampa.Activity.push({ url: '', title: Lampa.Lang.translate('title_main'), component: 'main', source: Lampa.Storage.get('source', 'cub') }); } catch (e) { } return; }
        if (c === 'search') { try { Lampa.Search.open({ input: '' }); } catch (e) { } return; }
    }
    function sayPoll() {
        if (document.hidden) return;
        if (Date.now() - (SAY.busyAt || 0) < 600) return;
        if (SAY.pend && !sayInPlayer()) { var p = SAY.pend; SAY.pend = ''; sayOpen(p); }
        if (!SAY.code) return;
        SAY.busyAt = Date.now();
        sayXhr('/jm/sayget?code=' + SAY.code, function (d) {
            SAY.busyAt = 0;
            if (!d) return;
            if (d.gone) { SAY.code = ''; sayPair(function () { if (SAY.modal) sayShow(SAY.cb); }); return; }
            var it = d.items || [], text = '';
            if (it.length) SAY.last = Date.now();
            it.forEach(function (x) { x = (x + '').trim(); if (x.indexOf('#kg:') === 0) sayCmd(x.slice(4).trim()); else if (x) text = x; });
            if (text) sayOpen(text);
        });
    }
    function sayClose() {
        if (!SAY.modal) return;
        SAY.modal = null;
        try { Lampa.Modal.close(); } catch (e) { }
        try { Lampa.Controller.toggle('content'); } catch (e) { }
    }
    // вікно з кодом; cb — куди віддати фразу (за замовчуванням — пошук)
    function sayShow(cb) {
        SAY.cb = cb || null;
        if (!SAY.code) { sayPair(function () { if (SAY.code) sayShow(cb); else Lampa.Noty.show('Сервер не відповів — спробуйте пізніше'); }); return; }
        var box = $('<div style="padding:1em 1.2em;text-align:center">' +
            '<div style="text-align:left;line-height:1.6;opacity:.9">На телефоні відкрийте <b>' + sayUrl() + '</b> і введіть код:</div>' +
            '<div style="font-size:4.2em;font-weight:900;letter-spacing:.18em;color:#ffc81e;font-family:monospace;margin:.1em 0 .3em">' + SAY.code + '</div>' +
            '<div style="text-align:left;line-height:1.6;opacity:.9">Там: 🔎 «Знайти», 🎬 «Відкрити фільм» і пульт (стрілки, OK, пауза, ±30 с).<br>Код запам’ятається на телефоні. Користуватися можна будь-коли.</div>' +
            '<div class="selector" style="display:inline-block;margin-top:1.1em;padding:.6em 1.4em;border-radius:.6em;background:rgba(255,255,255,.12)">Закрити</div></div>');
        if (SAY.modal) try { Lampa.Modal.close(); } catch (e) { }
        SAY.modal = box;
        Lampa.Modal.open({ title: '📱 Пошук з телефона', html: box, size: 'medium', onBack: function () { SAY.cb = null; sayClose(); } });
        box.find('.selector').on('hover:enter click', function () { SAY.cb = null; sayClose(); });
        try { Lampa.Controller.collectionSet(box); Lampa.Controller.collectionFocus(box.find('.selector')[0], box); } catch (e) { }
    }
    function sayStart() {
        if (!sayLG()) return;
        window.__kgSayShow = sayShow;
        try { SAY.code = localStorage.getItem('kg_say_code') || ''; } catch (e) { }
        if (!SAY.code) sayPair();
        // після команди з телефона — опитуємо часто (пульт), інакше раз на 3 с
        (function tick() { sayPoll(); SAY.t = setTimeout(tick, Date.now() - (SAY.last || 0) < 120000 ? 500 : 3000); })();
        try {
            Lampa.SettingsApi.addParam({ component: 'interface', param: { name: 'kg_say_phone', type: 'button' },
                field: { name: '📱 Телефон як пульт', description: 'Голос, пошук і пульт з телефона: ' + sayUrl() + ' і код з телевізора' },
                onChange: function () { sayShow(); } });
        } catch (e) { }
    }

    function start() {
        homeTorr();
        try { posterFixStart(); } catch (e) { }
        injectCss();
        settings();
        try { if (window.__suiMemClear) window.__suiMemClear(); } catch (e) { }
        watchTorrents();
        ukStart();
        try { actorsStart(); } catch (e) { }
        try { nbStart(); } catch (e) { }
        try { sayStart(); } catch (e) { }
        try { playersStart(); } catch (e) { }
        try { dtsStart(); } catch (e) { }
        setTimeout(function () { try { aiKeySync(); } catch (e) { } }, 4000);
        setTimeout(holRender, 1500);
        setInterval(holRender, 30 * 60 * 1000);
        reorgStart();
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();

/* ==========================================================================
 * Стильний інтерфейс 3.0 — «🔥 Каганець світить»: своя головна сторінка
 *   • ряди: Гаряче в Каганці, Хіти тижня, Сьогодні на вустах, Золотий фонд,
 *     Випадкові фільми, Тихий вечір, Марафон на вихідні (щотижня нова серія),
 *     Серіальний марафон, Каганець для малечі, Українська полиця, Польський кінозал,
 *     Коли хочеться думати, Ігри розуму, Вечір з родиною, Нерви на межі
 *   • дані — TMDB (як і решта Каганця)
 * ========================================================================== */
(function () {
    'use strict';

    if (window.__sui_svityt) return;
    window.__sui_svityt = true;

    var P = 'suix_';
    function S(k, d) { var v = Lampa.Storage.get(P + k, d); return v === undefined || v === null || v === '' ? d : v; }
    function on(k, d) { var v = S(k, d); return !(v === false || v === 'false'); }

    var SRC = 'kgsv';

    /* ---------------- TMDB ---------------- */
    function lang() { return Lampa.Storage.field ? (Lampa.Storage.field('tmdb_lang') || 'uk') : 'uk'; }
    function tUrl(path, extra) {
        var u = path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + Lampa.TMDB.key() + '&language=' + lang() + (extra || '');
        return Lampa.TMDB.api(u);
    }
    /* TMDB: спершу як налаштовано в Lampa; якщо не відповів (VPN, проксі Lampa лежить) —
       через свій сервер Каганця, а потім напряму. Інакше головна лишалась порожньою. */
    function tGet(path, extra, ok) {
        var q = path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + Lampa.TMDB.key() + '&language=' + lang() + (extra || '');
        var urls = [tUrl(path, extra), 'https://kaganets.pp.ua/tmdb/api/3/' + q, 'https://api.themoviedb.org/3/' + q];
        var good = function (j) { return j && (j.results || j.parts || j.id); };
        (function next(i) {
            if (i >= urls.length) return ok({});
            var net = new Lampa.Reguest();
            net.timeout(i ? 10000 : 12000);
            net.silent(urls[i], function (j) { if (good(j)) ok(j); else next(i + 1); }, function () { next(i + 1); });
        })(0);
    }
    function clean(list) {
        return (list || []).filter(function (m) { return m && m.poster_path && !m.adult; }).map(function (m) {
            if (!m.media_type) m.media_type = m.first_air_date && !m.release_date ? 'tv' : 'movie';
            m.source = 'tmdb';   // теми (Obsidian…) оформлюють лише картки tmdb/cub
            return m;
        });
    }

    /* настрої: жанри TMDB (| — будь-який із), рейтинг, мінімум голосів */
    var MOODS = [
        { id: 'calm',   title: '☕ Тихий вечір',            q: '&with_genres=10749|18&without_genres=16,27,53,28,878,80,10752&vote_average.gte=7&vote_count.gte=1000' },
        { id: 'think',  title: '🧠 Коли хочеться думати',  q: '&with_genres=9648|878|18&without_genres=28,12,16,10751&vote_average.gte=7.6&vote_count.gte=3000' },
        { id: 'family', title: '👨‍👩‍👧 Вечір з родиною',   q: '&with_genres=10751|35|12&without_genres=16,27,53,80,10752,18&vote_average.gte=6.8&vote_count.gte=1500' },
        { id: 'nerves', title: '⚡ Нерви на межі',         q: '&with_genres=53|80|9648&without_genres=16,10751&vote_average.gte=7&vote_count.gte=1500' }
    ];
    function mood(id) { for (var i = 0; i < MOODS.length; i++) if (MOODS[i].id === id) return MOODS[i]; return MOODS[0]; }

    /* марафони: колекції TMDB, щодня наступна (раніше — раз на тиждень, і одна серія висіла довго) */
    var COLS = [264, 119, 230, 10194, 1241, 84, 2344, 263, 10, 528, 295, 304, 328, 2150, 8945, 87359, 404609, 31562, 121938, 8091,
        9485, 748, 86311, 1575, 556, 87096, 131635, 645, 9743, 1570, 131296, 89137, 14740, 77816, 8354, 86066];
    /* «Марафон на вихідні»: у ряду — по одному постеру на серію, всередині — усі частини по порядку */
    function colName(n) { return String(n || '').replace(/\s*\|.*$/, '').replace(/\s*[-—:]?\s*(Колекція|Collection)\s*$/i, '').replace(/^(Колекція|Collection)\s*/i, ''); }
    function colParts(j) {
        var today = new Date().toISOString().slice(0, 10);
        return clean(j.parts).filter(function (m) { return m.release_date && m.release_date <= today; })
            .sort(function (a, b) { return a.release_date.localeCompare(b.release_date); });
    }
    function colCard(j) {
        var parts = colParts(j);
        if (parts.length < 2 || !(j.poster_path || parts[0].poster_path)) return null;
        var votes = parts.filter(function (m) { return m.vote_average; }), avg = 0;
        votes.forEach(function (m) { avg += m.vote_average; });
        var y1 = parts[0].release_date.slice(0, 4), y2 = parts[parts.length - 1].release_date.slice(0, 4);
        return {
            id: j.id, kg_col: j.id, source: 'tmdb', media_type: 'movie',
            title: colName(j.name) + ' · ' + parts.length + ' ' + (parts.length < 5 ? 'фільми' : 'фільмів'),
            original_title: colName(j.name),
            poster_path: j.poster_path || parts[0].poster_path,
            backdrop_path: j.backdrop_path || parts[0].backdrop_path,
            overview: (j.overview ? j.overview + ' ' : '') + 'Усі частини по порядку: ' + y1 + (y2 !== y1 ? '–' + y2 : '') + '.',
            vote_average: votes.length ? Math.round(avg / votes.length * 10) / 10 : 0,
            release_date: parts[0].release_date
        };
    }
    // серії на сьогодні: щодня інша перша, далі по колу
    function colsToday(n) {
        var start = COLS.indexOf(weekCol()), out = [];
        for (var i = 0; i < (n || COLS.length); i++) out.push(COLS[(start + i * 5) % COLS.length]);
        return out.filter(function (v, i, a) { return a.indexOf(v) === i; });
    }
    function colCards(ids, ok) {
        var res = new Array(ids.length), left = ids.length;
        if (!left) return ok([]);
        ids.forEach(function (id, i) {
            tGet('collection/' + id, '', function (j) {
                res[i] = j && j.id ? colCard(j) : null;
                if (--left === 0) ok(res.filter(Boolean));
            });
        });
    }
    function weekCol() {
        var day = Math.floor(Date.now() / 864e5);   // новий марафон щодня
        return COLS[(day * 7) % COLS.length];       // крок 7 — сусідні дні не дають схожих серій
    }

    /* «Випадкові фільми»: пам'ять показаного, щоб ті самі фільми не крутились по колу */
    var SEEN_KEY = 'kg_rand_seen';
    function seenGet() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch (e) { return []; } }
    function seenAdd(ids) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(ids.concat(seenGet()).slice(0, 240))); } catch (e) { } }
    function freshOnly(list) {
        var seen = {}; seenGet().forEach(function (id) { seen[id] = 1; });
        var fresh = list.filter(function (m) { return !seen[m.id]; });
        var out = fresh.length >= 8 ? fresh : list;
        seenAdd(out.map(function (m) { return m.id; }));
        return out;
    }

    /* шляхи для рядів і «Ще» */
    function rnd(n) { return 1 + Math.floor(Math.random() * n); }
    function shuffle(l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
    function feed(url) {
        // «Гаряче» — свіжі прем'єри останніх ~2 місяців (а не загальна популярність, що дублює «Хіти тижня»)
        if (url === 'pop') { var d = new Date(), t = d.toISOString().slice(0, 10); d.setDate(d.getDate() - 60); return ['discover/movie', '&sort_by=popularity.desc&primary_release_date.gte=' + d.toISOString().slice(0, 10) + '&primary_release_date.lte=' + t + '&vote_count.gte=10']; }
        if (url === 'week') return ['trending/movie/week', ''];
        if (url === 'day') return ['trending/tv/day', '']; // серіали дня — не повторюють фільмові ряди вище
        // Золотий фонд — щоразу інша сторінка з перших 10 і перемішаний порядок
        if (url === 'top') return ['discover/movie', '&sort_by=vote_average.desc&vote_count.gte=5000', 10];
        // Випадкові — випадковий проміжок у 3 роки (1985 — минулий рік) і випадкове сортування, без вічних хітів
        if (url === 'rand') {
            var y1 = 1985 + Math.floor(Math.random() * (new Date().getFullYear() - 1987)), sorts = ['popularity.desc', 'vote_average.desc', 'revenue.desc', 'vote_count.desc'];
            return ['discover/movie', '&sort_by=' + sorts[Math.floor(Math.random() * sorts.length)] + '&primary_release_date.gte=' + y1 + '-01-01&primary_release_date.lte=' + (y1 + 2) + '-12-31&vote_average.gte=6.5&vote_count.gte=300&vote_count.lte=6000', 3];
        }
        if (url === 'kids') return ['discover/movie', '&sort_by=popularity.desc&with_genres=16|10751&without_genres=27,53,80&vote_average.gte=6.5&vote_count.gte=300', 15];
        if (url === 'series') return ['discover/tv', '&sort_by=popularity.desc&vote_average.gte=8&vote_count.gte=1500&without_genres=16,10762,10764,10767&with_status=3|4'];
        // Українська полиця — лише відомі українські фільми (мінімум 25 оцінок), щоразу інша сторінка
        if (url === 'ua') return ['discover/movie', '&with_origin_country=UA&sort_by=popularity.desc&vote_count.gte=25', 3];
        // Польський кінозал — польські фільми з рейтингом від 6,2
        if (url === 'pl') return ['discover/movie', '&with_original_language=pl&sort_by=popularity.desc&vote_count.gte=80&vote_average.gte=6.2', 5];
        // Ігри розуму — психологічні трилери й драми, фільми про психологію
        if (url === 'psy') return ['discover/movie', '&with_keywords=12565|309029&sort_by=popularity.desc&vote_count.gte=300&vote_average.gte=6.5', 5];
        if (/^mood\//.test(url)) return ['discover/movie', '&sort_by=popularity.desc' + mood(url.split('/')[1]).q];
        return null;
    }
    // випадкові ряди: кожного разу інша сторінка і перемішаний порядок
    function page(f, p) { return f[2] ? rnd(f[2]) : p; }

    /* ---------------- джерело для екрана ---------------- */
    var homeCache = null;
    var KGSV = {
        category: function (params, oncomplete) {
            // повернення на головну — з пам'яті (10 хв), без повторних 15 запитів до TMDB
            // спершу малюємо 5 рядів (на ТВ це в рази швидше), решту — порціями, коли пульт доходить донизу
            var rest = [], FIRST = 5;
            var give = function (out) { rest = out.slice(FIRST); oncomplete(out.slice(0, FIRST)); };
            var next = function (resolve, reject) { if (rest.length) resolve(rest.splice(0, 4)); else reject(); };
            if (homeCache && Date.now() - homeCache.t < 600000) {
                setTimeout(function () { give(JSON.parse(homeCache.d)); }, 0);
                return next;
            }
            var plan = [
                { title: '🔥 Гаряче в Каганці', url: 'pop' },
                { title: '🏆 Хіти тижня', url: 'week' },
                { title: '💬 Серіали на вустах', url: 'day' },
                { title: '⭐ Золотий фонд Каганця', url: 'top' },
                { title: '🎲 Випадкові фільми', url: 'rand' },
                { title: MOODS[0].title, url: 'mood/calm' },
                { title: '🍿 Марафон на вихідні', col: 1 },
                { title: '📺 Серіальний марафон', url: 'series' },
                { title: '🧸 Каганець для малечі', url: 'kids' },
                { title: '🇺🇦 Українська полиця', url: 'ua' },
                { title: '🇵🇱 Польський кінозал', url: 'pl' },
                { title: MOODS[1].title, url: 'mood/think' },
                { title: '🧩 Ігри розуму', url: 'psy' },
                { title: MOODS[2].title, url: 'mood/family' },
                { title: MOODS[3].title, url: 'mood/nerves' }
            ];
            var rows = new Array(plan.length), left = plan.length;
            var done = function () {
                if (--left > 0) return;
                var out = [], seen = {};
                // без повторів: фільм, уже показаний у ряду вище, у нижчих рядах не повторюємо
                rows.forEach(function (r) {
                    if (!r || !r.results || !r.results.length) return;
                    var uniq = r.results.filter(function (m) { return !seen[(m.media_type || 'movie') + m.id]; });
                    if (uniq.length >= 4) r.results = uniq;
                    r.results.forEach(function (m) { seen[(m.media_type || 'movie') + m.id] = 1; });
                    out.push(r);
                });
                // порожню чи неповну головну (мережа підвела) не запам'ятовуємо — наступного разу спробуємо знову
                if (out.length >= 5) try { homeCache = { t: Date.now(), d: JSON.stringify(out) }; } catch (e) { }
                give(out);
            };
            plan.forEach(function (p, i) {
                if (p.col) return colCards(colsToday(12), function (cards) {
                    rows[i] = { title: p.title, results: cards, total_pages: 1, url: 'cols', source: SRC };
                    done();
                });
                var f = feed(p.url);
                tGet(f[0], f[1] + '&page=' + page(f, 1), function (j) {
                    var r = clean(j.results);
                    if (f[2]) shuffle(r);
                    if (p.url === 'rand') r = freshOnly(r);
                    rows[i] = { title: p.title, results: r, total_pages: Math.min(f[2] || 50, j.total_pages || 1), url: p.url, source: SRC };
                    done();
                });
            });
            return next;
        },
        list: function (params, oncomplete) {
            var u = params.url || '';
            // усі серії марафонів
            if (u === 'cols') return colCards(colsToday(), function (cards) { oncomplete({ results: cards, page: 1, total_pages: 1, total_results: cards.length }); });
            // одна серія — усі частини по порядку виходу
            if (/^col\//.test(u)) return tGet('collection/' + u.split('/')[1], '', function (j) {
                var parts = colParts(j);
                oncomplete({ results: parts, page: 1, total_pages: 1, total_results: parts.length });
            });
            var pg = params.page || 1, f = feed(params.url || 'top') || feed('top');
            tGet(f[0], f[1] + '&page=' + page(f, pg), function (j) {
                var r = clean(j.results);
                if (f[2]) shuffle(r);
                oncomplete({ results: r, page: pg, total_pages: Math.min(f[2] || 50, j.total_pages || 1), total_results: j.total_results || 0 });
            });
        },
        full: function (p, a, b) { Lampa.Api.sources.tmdb.full(p, a, b); },
        person: function (p, a, b) { Lampa.Api.sources.tmdb.person(p, a, b); }
    };

    // підміняємо лише звичайну головну (CUB/TMDB); чужі головні (SURS та ін.) не чіпаємо
    function isPlainMain(o) { return !!o && o.component === 'main' && !o.kg_classic && (!o.source || o.source === 'cub' || o.source === 'tmdb'); }

    function homeObj() { return { url: '', title: '🔥 Каганець світить', component: 'category', source: SRC, page: 1, kg_sv_home: true }; }

    /* фокус стоїть поза нашою сторінкою — у пошуку чи іншому вікні поверх головної; тоді пульт не чіпаємо */
    function focusElsewhere(r) {
        var root = r && r[0], f = document.querySelectorAll('.focus');
        for (var i = 0; i < f.length; i++) {
            if (root && root.contains(f[i])) continue;
            if (f[i].closest && f[i].closest('.head, .menu, .wrap__left')) continue;
            if (f[i].offsetWidth || f[i].offsetHeight) return true;
        }
        return false;
    }

    /* після підміни класична головна ще дозавантажується й забирає пульт — повертаємо фокус на нашу сторінку */
    function refocus() {
        var t0 = Date.now(), okCount = 0;
        var tick = function () {
            if (Date.now() - t0 > 40000) return;
            try {
                var cur = Lampa.Activity.active();
                if (!cur || cur.source !== SRC) return;
                var en = Lampa.Controller.enabled().name;
                if (en !== 'items_line' && en !== 'content') return setTimeout(tick, 600);   // меню, налаштування — чекаємо
                var r = cur.activity.render();
                if (!r.find('.items-line').length) return setTimeout(tick, 400);          // наша сторінка ще будується
                if (r.find('.focus').length || focusElsewhere(r)) { okCount++; }   // фокус на сторінці або в пошуку / іншому вікні поверх                               // фокус є — стежимо далі (повільна класична може вкрасти)
                else { okCount = 0; try { cur.activity.toggle(); } catch (er) { Lampa.Controller.toggle('content'); } }
            } catch (e) { }
            setTimeout(tick, 500);
        };
        setTimeout(tick, 300);
    }

    /* Теми карток (Obsidian тощо) оформлюють лише картки з джерелом tmdb/cub. Картки сторонніх
       підбірок (SURS, NUM…) — ті самі фільми з TMDB, тож для оформлення позначаємо їх як tmdb
       (оригінальне джерело зберігаємо в kg_src). Обгортку ставимо поверх теми — вона виконується першою. */
    function themeForeign() {
        try {
            var mp = Lampa.Maker && Lampa.Maker.map && Lampa.Maker.map('Card');
            if (!mp || !mp.Card || !mp.Card.onCreate || mp.Card.onCreate.__kgTh) return;
            var orig = mp.Card.onCreate;
            var wrap = function () {
                try {
                    var d = this.data;
                    if (d && d.source && !/^(tmdb|cub)$/.test(d.source) && typeof d.id === 'number' && d.id > 0 && (d.poster_path || d.backdrop_path) && !d.kg_sv) {
                        d.kg_src = d.source;
                        d.source = 'tmdb';
                    }
                } catch (e) { }
                return orig.apply(this, arguments);
            };
            wrap.__kgTh = true;
            mp.Card.onCreate = wrap;
        } catch (e) { }
    }

    /* запобіжник: якщо стрілка натиснута, а на нашій сторінці фокусу немає — повертаємо пульт сторінці */
    function navGuard() {
        if (window.__kgSvGuard) return;
        window.__kgSvGuard = true;
        var keys = { 37: 1, 38: 1, 39: 1, 40: 1, 13: 1 };
        window.addEventListener('keydown', function (e) {
            if (!keys[e.keyCode]) return;
            try {
                var cur = Lampa.Activity.active();
                if (!cur || cur.source !== SRC) return;
                var en = Lampa.Controller.enabled().name;
                if (en !== 'items_line' && en !== 'content') return;
                var r = cur.activity.render();
                if (!r.find('.items-line').length || r.find('.focus').length || focusElsewhere(r)) return;
                e.stopImmediatePropagation(); e.preventDefault();
                cur.activity.toggle();
            } catch (er) { }
        }, true);
    }

    /* ---------------- старт ---------------- */
    function start() {
        try { Lampa.Api.sources[SRC] = KGSV; } catch (e) { }
        // постер серії марафону відкриває не картку фільму, а всі частини серії по порядку
        if (!Lampa.Activity.__kgCol) try {
            Lampa.Activity.__kgCol = true;
            var push0 = Lampa.Activity.push;
            Lampa.Activity.push = function (o) {
                var c = o && o.card;
                if (o && o.component === 'full' && c && c.kg_col) {
                    return push0.call(this, { url: 'col/' + c.kg_col, title: '🍿 ' + (c.original_title || c.title), component: 'category_full', source: SRC, page: 1 });
                }
                return push0.apply(this, arguments);
            };
        } catch (e) { }
        navGuard();
        // тема може завантажитись пізніше — переставляємо обгортку поверх неї
        [0, 2000, 6000, 15000].forEach(function (ms) { setTimeout(themeForeign, ms); });
        var A = Lampa.Activity;
        if (!A.__kgSv) {
            A.__kgSv = true;
            var push = A.__kgSvPush = A.push;
            A.push = function (o) {
                if (isPlainMain(o) && on('svityt_main', true)) return push.call(A, homeObj());
                return push.apply(A, arguments);
            };
        }
        // «Головна» в меню завжди веде на «Каганець світить», навіть після класичної
        Lampa.Listener.follow('menu', function (e) {
            if (e.type === 'action' && e.action === 'main' && on('svityt_main', true) && /^(cub|tmdb|)$/.test(Lampa.Storage.field('source') || '')) { try { e.abort(); } catch (er) { } (A.__kgSvPush || A.push).call(A, homeObj()); }
        });
        Lampa.Listener.follow('activity', function (e) {
            if (e.type === 'start' && e.object && e.object.source === SRC) { try { var r = e.object.activity.render(); r.addClass('kg-svityt'); } catch (er) { } }
            // класична головна відкрилась в обхід push (старт застосунку, «Головна» в меню) — підміняємо
            if (e.type === 'start' && isPlainMain(e.object) && on('svityt_main', true)) {
                document.documentElement.classList.add('kg-sv-wait');   // класичну не показуємо, поки не підмінимо
                setTimeout(function () { try { var cur = Lampa.Activity.active(); if (isPlainMain(cur)) { Lampa.Activity.replace(homeObj()); refocus(); } } catch (er) { } document.documentElement.classList.remove('kg-sv-wait'); }, 1500);
            }
        });
        try {
            var st = document.createElement('style');
            st.textContent = 'html.kg-sv-wait .activity--active .scroll{opacity:0 !important}';
            document.head.appendChild(st);
        } catch (e) { }
        try {
            Lampa.SettingsApi.addParam({ component: 'interface', param: { name: P + 'svityt_main', type: 'trigger', default: true },
                field: { name: '🔥 Головна — «Каганець світить»', description: 'Своя підбірка замість звичайної головної. Вимкніть, щоб повернути класичну' } });
        } catch (e) { }
        // якщо класична головна вже відкрилась до нашого старту — підміняємо
        setTimeout(function () {
            try {
                var cur = Lampa.Activity.active();
                if (on('svityt_main', true) && isPlainMain(cur)) { Lampa.Activity.replace(homeObj()); refocus(); }
            } catch (e) { }
        }, 300);
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
