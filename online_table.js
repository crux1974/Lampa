/*!
 * Онлайн-таблиця для Lampa / Lampac
 * Сторінка «Онлайн» у вигляді таблиці на весь екран: якість, назва, мови, тривалість, джерело.
 * Змінює лише вигляд: список, вибір джерела, фільтр і запуск відео лишаються від самого Lampac.
 *
 * Встановлення: Налаштування → Розширення → Додати плагін → URL до цього файлу.
 */
(function () {
    'use strict';

    if (window.lampa_online_table_plugin) return;
    window.lampa_online_table_plugin = true;

    var VERSION = '0.1.0';
    var RX_COMPONENT = /lampac|bwarch|online/i;

    var UA = {
        auto:   'Авто',
        ok:     'Дивитися',
        back:   'Назад',
        long:   'Утримуйте OK: дії'
    };

    /* ---------------- допоміжне ---------------- */

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text; // лише текст, без HTML із джерел
        return node;
    }

    function icon(cls, markup) {
        var node = el('span', cls);
        node.innerHTML = markup; // тільки вбудовані іконки
        return node;
    }

    function textOf(root, selector) {
        var node = root.querySelector(selector);
        return node ? node.textContent.replace(/\s+/g, ' ').replace(/^ | $/g, '') : '';
    }

    var ICON = {
        bolt:   '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M13.4 3.5L6 13.4h4.8l-1 7.1L17.4 10h-5z" fill="currentColor"/></svg>',
        check:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.5 12.5l3.8 3.8 7.4-8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        folder: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 7.5a2 2 0 0 1 2-2h3.6l2 2H18a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="currentColor"/></svg>'
    };

    var FLAG = {
        UA: '<svg viewBox="0 0 3 2" preserveAspectRatio="none"><rect width="3" height="1" fill="#0057B7"/><rect y="1" width="3" height="1" fill="#FFD700"/></svg>',
        PL: '<svg viewBox="0 0 8 5" preserveAspectRatio="none"><rect width="8" height="5" fill="#DC143C"/><rect width="8" height="2.5" fill="#FFFFFF"/></svg>',
        EN: '<svg viewBox="0 0 60 30" preserveAspectRatio="none"><rect width="60" height="30" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#FFF" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" stroke="#C8102E" stroke-width="2"/><path d="M30,0V30M0,15H60" stroke="#FFF" stroke-width="10"/><path d="M30,0V30M0,15H60" stroke="#C8102E" stroke-width="6"/></svg>'
    };

    /* ---------------- розбір підписів рядка ---------------- */

    function qualityOf(text) {
        if (/2160|\b4k\b|uhd/i.test(text)) return '4K';
        if (/1440|\b2k\b/i.test(text)) return '2K';
        if (/1080|fhd|full ?hd/i.test(text)) return 'FHD';
        if (/720|\bhd\b/i.test(text)) return 'HD';
        var low = text.match(/\b(\d{3})p?\b/);
        return low ? low[1] + 'p' : '';
    }

    /* Російські позначки озвучки з джерел показуємо українською */
    var WORDS = [
        [/дублированный/gi, 'Дубльований'], [/многоголосый/gi, 'Багатоголосий'], [/двухголосый/gi, 'Двоголосий'],
        [/одноголосый/gi, 'Одноголосий'], [/авторский/gi, 'Авторський'], [/украинский|украинская/gi, 'Українською'],
        [/польский|польская/gi, 'Польською'], [/оригинал(ьный)?/gi, 'Оригінал'], [/субтитры/gi, 'Субтитри']
    ];

    function translate(text) {
        WORDS.forEach(function (pair) { text = text.replace(pair[0], pair[1]); });
        return text;
    }

    /* Прапорець ставимо, лише коли мову прямо названо; \b у JS не працює з кирилицею */
    function langsOf(text) {
        // субтитри — не доріжка: їхню мову не враховуємо
        text = text.replace(/(субтитр[а-яіїєґё]*|napisy|\bsubs?\b)[^,;|●·+]*/gi, ' ');
        var s = ' ' + text.toLowerCase().replace(/[^a-zа-яіїєґё0-9]+/g, ' ') + ' ';
        var out = [];
        if (/ (ua|ukr|ukrainian|укр|українськ[а-яіїєґ]*|украинск[а-я]*) /.test(s)) out.push('UA');
        if (/ (en|eng|english|original|оригінал|оригинал|англ[а-яіїєґ]*) /.test(s)) out.push('EN');
        if (/ (pl|pol|polish|polski|lektor|dubbing|польськ[а-яіїєґ]*|польск[а-я]*) /.test(s)) out.push('PL');
        return out;
    }

    function extrasOf(text) {
        var out = [];
        if (/dolby ?vision|\bdv\b/i.test(text)) out.push('Dolby Vision');
        if (/hdr10\+/i.test(text)) out.push('HDR10+');
        else if (/\bhdr/i.test(text)) out.push('HDR');
        if (/atmos/i.test(text)) out.push('Atmos');
        else if (/\b5\.1\b/.test(text)) out.push('5.1');
        return out;
    }

    /* ---------------- рядки таблиці ---------------- */

    function decorateRow(row, source) {
        if (row.classList.contains('online-prestige-watched')) return;

        var folder = row.classList.contains('online-prestige--folder');
        // «Стильний інтерфейс» вставляє прапорці просто в назву; у таблиці вони мають свою колонку
        ['.online-prestige__title', '.online-prestige__info'].forEach(function (selector) {
            var node = row.querySelector(selector);
            if (node) node.classList.add('ua-flag-processed');
        });

        var title = translate(textOf(row, '.online-prestige__title'));
        var info = translate(textOf(row, '.online-prestige__info'));
        var quality = textOf(row, '.online-prestige__quality');
        var time = textOf(row, '.online-prestige__time');
        var episode = textOf(row, '.online-prestige__episode-number');
        var viewed = !!row.querySelector('.online-prestige__viewed');
        var bar = row.querySelector('.time-line > div');
        var percent = bar ? parseInt(bar.style.width, 10) || 0 : 0;

        var key = [title, info, quality, time, episode, viewed, percent, source].join('|');
        if (row.ot_key === key && row.querySelector('.ot-cells')) return;
        row.ot_key = key;

        var old = row.querySelector('.ot-cells');
        if (old) row.removeChild(old);

        var all = title + ' ' + info + ' ' + quality;
        var cells = el('div', 'ot-cells');

        if (episode) cells.appendChild(el('span', 'ot-state ot-state--episode' + (viewed ? ' ot-state--viewed' : ''), episode));
        else cells.appendChild(icon('ot-state' + (viewed ? ' ot-state--viewed' : '') + (folder ? ' ot-state--folder' : ''), folder ? ICON.folder : viewed ? ICON.check : ICON.bolt));

        if (!folder) cells.appendChild(el('span', 'ot-quality', qualityOf(quality) || qualityOf(all) || UA.auto));

        var name = el('span', 'ot-name');
        name.appendChild(el('span', 'ot-title', title));
        // те, що вже показано позначками (HDR, 5.1), удруге словами не пишемо
        info = info.replace(/dolby ?vision|\bdv\b|hdr10\+?|\bhdr\b|(dolby ?)?atmos|\b5\.1\b/gi, '')
            .split(/[●,;·]/).map(function (part) { return part.replace(/^\s+|\s+$/g, ''); })
            .filter(function (part) { return part; }).join(' · ');
        if (info) name.appendChild(el('span', 'ot-info', info));
        cells.appendChild(name);

        var extras = el('span', 'ot-extras');
        extrasOf(all).forEach(function (text) { extras.appendChild(el('span', 'ot-chip', text)); });
        cells.appendChild(extras);

        var langs = el('span', 'ot-langs');
        langsOf(all).forEach(function (lang) {
            var flag = icon('ot-flag', FLAG[lang]);
            flag.setAttribute('title', lang);
            langs.appendChild(flag);
        });
        cells.appendChild(langs);

        cells.appendChild(el('span', 'ot-time', percent > 0 ? percent + '%' : time));
        cells.appendChild(el('span', 'ot-source', source));

        row.appendChild(cells);
    }

    /* ---------------- сторінка ---------------- */

    function Page(root, object) {
        var movie = object.movie || {};
        var self = this;

        root.classList.add('ot-page');

        var foot = el('div', 'ot-foot');
        [['OK', UA.ok], ['↩', UA.back]].forEach(function (hint) {
            var item = el('span', 'ot-hint');
            item.appendChild(el('b', '', hint[0]));
            item.appendChild(el('span', '', hint[1]));
            foot.appendChild(item);
        });
        foot.appendChild(el('span', 'ot-hint', UA.long));
        var count = el('span', 'ot-count');
        foot.appendChild(count);

        function source() {
            return textOf(root, '.filter--sort > div');
        }

        function rows() {
            return Array.prototype.slice.call(root.querySelectorAll('.online-prestige:not(.online-prestige-watched)'));
        }

        this.count = function () {
            var list = rows(), index = -1;
            for (var i = 0; i < list.length; i++) if (list[i].classList.contains('focus')) index = i;
            count.textContent = list.length ? (index < 0 ? '' : index + 1 + ' / ') + list.length : '';
        };

        this.render = function () {
            var head = root.querySelector('.explorer__files-head');
            if (head && !head.querySelector('.ot-title-line')) {
                var year = ((movie.release_date || movie.first_air_date || '') + '').slice(0, 4);
                head.insertBefore(el('div', 'ot-title-line', (movie.name || movie.title || object.title || '') + (year ? ' (' + year + ')' : '')), head.firstChild);
                if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update(root); // шапка стала вищою — перерахувати висоту списку
            }
            if (!foot.parentNode) root.appendChild(foot);

            var name = source();
            rows().forEach(function (row) { decorateRow(row, name); });
            self.count();
        };

        var observer = new MutationObserver(function (list) {
            var changed = false;
            for (var i = 0; i < list.length; i++) {
                var target = list[i].target;
                if (list[i].type === 'attributes') {
                    if (target.classList.contains('online-prestige')) self.count();
                } else if (!target.closest || !target.closest('.ot-cells,.ot-foot')) changed = true;
            }
            if (changed) self.render();
        });
        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

        this.destroy = function () {
            observer.disconnect();
        };

        this.render();
    }

    function onActivity(e) {
        if (!e || !e.object || !RX_COMPONENT.test(e.component || '')) return;

        if (e.type === 'destroy') {
            if (e.object.ot_view) e.object.ot_view.destroy();
            e.object.ot_view = null;
            return;
        }
        if (e.type !== 'start') return;

        try {
            var root = e.object.activity.render();
            root = root.jquery ? root[0] : root;
            if (e.object.ot_view) e.object.ot_view.render();
            else e.object.ot_view = new Page(root, e.object);
        } catch (error) {
            console.log('Онлайн-таблиця', 'помилка:', error.message); // лишається звичайний вигляд
        }
    }

    /* ---------------- стилі ---------------- */

    var CSS = [
        '.ot-page .explorer__left{display:none !important}',
        '.ot-page .explorer__files{width:100% !important;max-width:none !important;padding-left:0 !important}',
        '.ot-page .explorer__files-head{display:block !important;padding:0 2em .2em !important}',
        '.ot-page .scroll__content{padding-top:.4em !important}',
        '.ot-page .scroll--mask{-webkit-mask-image:none !important;mask-image:none !important}',
        '.ot-title-line{padding:.1em 0 .45em;font-size:2.1em;font-weight:400;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',

        /* кнопки «Джерело» і «Фільтр» — вкладками */
        '.ot-page .torrent-filter{margin:0 !important;padding:0 !important}',
        '.ot-page .torrent-filter .simple-button{height:2.6em;margin-right:1em;padding:0 .9em;background:none !important;border-radius:0 !important;border-bottom:.15em solid transparent;color:rgba(255,255,255,.75);box-shadow:none !important}',
        '.ot-page .torrent-filter .filter--sort{border-bottom-color:rgba(255,255,255,.8)}',
        '.ot-page .torrent-filter .simple-button > div{background:none;padding:0 0 0 .5em;color:#fff}',
        '.ot-page .torrent-filter .simple-button.focus{background:#2c4fc0 !important;border-radius:.3em !important;color:#fff !important}',

        /* рядки */
        '.ot-page .torrent-list{padding:0 2em 3.6em !important}',
        '.ot-page .online-prestige:not(.online-prestige-watched){display:block;min-height:0;margin:0 !important;padding:0;border:0;border-radius:.25em;background:none !important;box-shadow:none !important;-webkit-transform:none !important;transform:none !important}',
        '.ot-page .online-prestige:not(.online-prestige-watched)::after{display:none !important}',
        '.ot-page .online-prestige:not(.online-prestige-watched) > *:not(.ot-cells){display:none !important}',
        '.ot-page .online-prestige.focus:not(.online-prestige-watched){background:#2c4fc0 !important}',
        '.ot-cells{display:flex;align-items:center;min-height:3.5em;padding:.25em .9em;color:#fff}',
        '.ot-cells > *{flex-shrink:0}',
        '.ot-state{display:flex;align-items:center;justify-content:center;width:1.9em;height:1.9em;border-radius:50%;color:#fff;background:#2fb457}',
        '.ot-state svg{width:1.3em;height:1.3em}',
        '.ot-state--viewed{background:rgba(255,255,255,.28)}',
        '.ot-state--folder{background:#c98a1b}',
        '.ot-state--episode{border-radius:.3em;font-weight:700}',
        '.ot-quality{box-sizing:border-box;line-height:1.2;min-width:3.9em;margin-left:.9em;padding:.32em .5em;border-radius:.3em;text-align:center;font-size:1.15em;font-weight:700;background:rgba(0,0,0,.5)}',
        '.ot-cells > .ot-name{display:flex;align-items:baseline;flex:1 1 0;min-width:0;margin:0 1em}',
        '.ot-title{flex:0 1 auto;font-size:1.3em;font-weight:600;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ot-info{flex:0 4 auto;min-width:0;margin-left:1em;font-size:1.05em;line-height:1.5;color:rgba(255,255,255,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ot-extras{display:flex}',
        '.ot-chip{margin-right:.5em;padding:.3em .6em;border-radius:.3em;font-size:.95em;font-weight:600;background:rgba(0,0,0,.5)}',
        '.ot-langs{display:flex;justify-content:flex-end;min-width:7em;margin:0 .6em}',
        '.ot-flag{display:flex;margin-left:.4em;border-radius:.12em;overflow:hidden}',
        '.ot-flag svg{display:block;width:2em;height:1.3em}',
        '.ot-time{min-width:4.6em;text-align:right;font-size:1.15em;color:rgba(255,255,255,.8)}',
        '.ot-source{box-sizing:border-box;width:9.5em;padding-left:1.6em;font-size:1.15em;color:rgba(255,255,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.online-prestige.focus .ot-info,.online-prestige.focus .ot-time,.online-prestige.focus .ot-source{color:#fff}',

        /* «продовжити перегляд» — тонким рядком */
        '.ot-page .online-prestige-watched{margin:0 0 .5em !important;border-radius:.25em}',

        '.ot-foot{position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;align-items:center;padding:.9em 2.9em 1.1em;font-size:1.1em;color:rgba(255,255,255,.7);background:linear-gradient(to top,rgba(10,13,22,1) 78%,rgba(10,13,22,0))}',
        '.ot-hint{display:flex;align-items:center;margin-right:2em}',
        '.ot-hint b{margin-right:.6em;padding:.15em .5em;border-radius:.25em;font-weight:600;color:#fff;background:rgba(255,255,255,.2)}',
        '.ot-count{margin-left:auto}',

        '@media screen and (max-width:767px){',
        '.ot-page .explorer__files-head{padding:0 1em .5em !important}',
        '.ot-page .torrent-list{padding:0 .5em 2em !important}',
        '.ot-title-line{font-size:1.6em}',
        '.ot-foot,.ot-info,.ot-extras,.ot-source,.ot-time{display:none}',
        '.ot-langs{min-width:0;margin:0}',
        '.ot-cells{padding:.25em .6em}',
        '}'
    ].join('\n');

    function start() {
        var style = document.createElement('style');
        style.id = 'ot-style';
        style.textContent = CSS;
        document.head.appendChild(style);
        Lampa.Listener.follow('activity', onActivity);
        console.log('Онлайн-таблиця', VERSION, 'завантажено');
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
