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
