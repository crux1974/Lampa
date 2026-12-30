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

    var VERSION = '0.2.0';
    var RX_COMPONENT = /lampac|bwarch|online/i;

    var UA = {
        auto:   'Авто',
        ok:     'Дивитися',
        back:   'Назад',
        long:   'Утримуйте OK: дії',
        hour:   ' г ',
        min:    ' хв',
        left:   'лишилось ',
        done:   'переглянуто'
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

    function stripes(colors, vertical) {
        var size = (vertical ? 30 : 20) / colors.length;
        return '<svg viewBox="0 0 30 20" preserveAspectRatio="none">' + colors.map(function (color, i) {
            var from = (size * i).toFixed(2), length = (size + 0.1).toFixed(2);
            return vertical
                ? '<rect x="' + from + '" width="' + length + '" height="20" fill="' + color + '"/>'
                : '<rect y="' + from + '" width="30" height="' + length + '" fill="' + color + '"/>';
        }).join('') + '</svg>';
    }

    var FLAG = {
        UA: stripes(['#0057B7', '#FFD700']),
        EN: '<svg viewBox="0 0 60 30" preserveAspectRatio="none"><rect width="60" height="30" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#FFF" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" stroke="#C8102E" stroke-width="2"/><path d="M30,0V30M0,15H60" stroke="#FFF" stroke-width="10"/><path d="M30,0V30M0,15H60" stroke="#C8102E" stroke-width="6"/></svg>',
        PL: stripes(['#FFFFFF', '#DC143C']),
        RU: stripes(['#FFFFFF', '#0039A6', '#D52B1E']),
        DE: stripes(['#000000', '#DD0000', '#FFCE00']),
        FR: stripes(['#0055A4', '#FFFFFF', '#EF4135'], true),
        IT: stripes(['#009246', '#FFFFFF', '#CE2B37'], true),
        ES: stripes(['#AA151B', '#F1BF00', '#F1BF00', '#AA151B']),
        JP: '<svg viewBox="0 0 30 20" preserveAspectRatio="none"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#BC002D"/></svg>'
    };

    var FLAG_NAME = { UA: 'Українська', EN: 'Англійська', PL: 'Польська', RU: 'Російська', DE: 'Німецька', FR: 'Французька', IT: 'Італійська', ES: 'Іспанська', JP: 'Японська' };

    /* ---------------- плашки якості: той самий набір, що й у торентах ---------------- */

    /* Набір вибирають у «Стильному інтерфейсі» (бейджі торентів); тут лише читаємо цей вибір */
    var GH = 'https://raw.githubusercontent.com/';
    var BADGE_PREFIX = 'suix_';
    var BADGE_SETS = {
        min_white:  GH + 'sweatycab/nuvio-minimalist-badges/main/badges-white.json',
        min_white2: GH + 'sweatycab/nuvio-minimalist-badges/main/badges-white-no-codecs.json',
        min_mixed:  GH + 'sweatycab/nuvio-minimalist-badges/main/badges-mixed.json',
        min_mixed2: GH + 'sweatycab/nuvio-minimalist-badges/main/badges-mixed-no-codecs.json',
        pb_logos:   GH + 'crux1974/Lampa/main/badges/pastebin-5xiu5fLL.json',
        elite:      GH + 'leonevz/Elite-Badges/main/badges.json',
        nard:       GH + 'vowl313/NardBadges/refs/heads/main/NardBadges.json',
        nard_slim:  GH + 'vowl313/NardBadges/refs/heads/main/NardBadges_Slim.json',
        bf_color:   GH + '9mousaa/BetterFormatter/main/presets/colored-bgb-combo-nodv.json',
        bf_mono:    GH + '9mousaa/BetterFormatter/main/presets/mono-bgb-combo-nodv.json'
    };

    function badgeUrl() {
        var own = String(Lampa.Storage.get(BADGE_PREFIX + 'bdg_url', '') || '').match(/https?:\/\/[^\s,;"'<>]+/);
        if (own) return /pastebin\.com\/(raw\/)?5xiu5fLL/.test(own[0]) ? BADGE_SETS.pb_logos : own[0];

        var id = String(Lampa.Storage.get(BADGE_PREFIX + 'bdg_set', 'elite') || 'elite');
        if (id.indexOf('kit_') === 0) return GH + 'jyotiprakash101/nuvio-badge-kit/main/' + id.slice(4) + '.json';
        if (id.indexOf('fr_') === 0) return GH + 'farizmohd70/FR-Badges/main/badges-' + id.slice(3) + '.json';
        return BADGE_SETS[id] || BADGE_SETS.elite;
    }

    /* Регулярні вирази наборів записані для Java — переводимо в JS */
    function toRegExp(pattern) {
        var flags = '';
        var text = String(pattern)
            .replace(/\(\?([imsux]+)\)/g, function (m, f) { if (f.indexOf('i') >= 0) flags = 'i'; return ''; })
            .replace(/\(\?([imsux]+)(-[imsux]+)?:/g, function (m, f, off) { if (f.indexOf('i') >= 0 && !off) flags = 'i'; return '(?:'; })
            .replace(/\(\?>/g, '(?:').replace(/\\[Zz]/g, '$').replace(/\\A/g, '^').replace(/([*+?}])\+/g, '$1');
        try { return new RegExp(text, flags); } catch (e) { return null; }
    }

    /* #AARRGGBB → rgba() */
    function color(value) {
        var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value || '');
        if (m) return 'rgba(' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + parseInt(m[4], 16) + ',' + (parseInt(m[1], 16) / 255).toFixed(2) + ')';
        return /^#[0-9a-f]{6}$/i.test(value || '') ? value : '';
    }

    var badges = [];
    var badgesUrl = '';

    function loadBadges(done) {
        var url = badgeUrl();
        if (url === badgesUrl) return;
        badgesUrl = url;
        badges = [];

        function fail() { badgesUrl = ''; } // без набору лишаються звичайні плашки 4K / FHD

        try {
            var xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = 15000;
            xhr.onload = function () {
                if (url !== badgesUrl) return;
                try {
                    badges = (JSON.parse(xhr.responseText).filters || []).map(function (item) {
                        var rx = item && item.name && item.pattern && item.isEnabled !== false ? toRegExp(item.pattern) : null;
                        // прапорці мов із набору не беремо: для мов є окрема колонка
                        if (!rx || /[\uD83C][\uDDE6-\uDDFF]/.test(item.name) || /^(multi|latino)$/i.test(item.name)) return null;
                        return {
                            rx: rx, name: item.name, image: /^https:\/\//i.test(item.imageURL || '') ? item.imageURL : '',
                            back: color(item.tagColor), text: color(item.textColor), border: color(item.borderColor)
                        };
                    }).filter(function (item) { return item; });
                } catch (e) { return fail(); }
                done();
            };
            xhr.onerror = xhr.ontimeout = fail;
            xhr.send();
        } catch (e) { fail(); }
    }

    function badgeNode(item) {
        function label() {
            var node = el('span', 'ot-chip', item.name);
            if (item.back) node.style.background = item.back;
            if (item.text) node.style.color = item.text;
            if (item.border) node.style.boxShadow = 'inset 0 0 0 1px ' + item.border;
            return node;
        }
        if (!item.image) return label();

        var image = el('img', 'ot-badge');
        image.alt = item.name;
        image.onerror = function () { if (image.parentNode) image.parentNode.replaceChild(label(), image); };
        image.src = item.image;
        return image;
    }

    var RESOLUTION = { '4K': '2160p', '2K': '1440p', FHD: '1080p', HD: '720p' };

    /* Плашка роздільності окремо, щоб назви в таблиці стояли рівно одна під одною */
    function pickBadges(quality, text) {
        var result = { main: null, extras: [] };
        var size = RESOLUTION[quality] || quality;
        var used = {};

        badges.forEach(function (item) {
            var isSize = item.rx.test('2160p') || item.rx.test('1440p') || item.rx.test('1080p') || item.rx.test('720p') || item.rx.test('480p');
            var id = item.image || item.name;
            if (used[id]) return;
            if (isSize) {
                if (!result.main && size && item.rx.test(size)) { result.main = item; used[id] = true; }
            } else if (item.rx.test(size + ' ' + text) && result.extras.length < 4) {
                result.extras.push(item);
                used[id] = true;
            }
        });
        return result;
    }

    /* ---------------- тривалість ---------------- */

    /* «01:38» → 98 хвилин */
    function minutesOf(text) {
        var m = text.match(/^(\d{1,2}):(\d{2})(:\d{2})?$/);
        return m ? +m[1] * 60 + +m[2] : 0;
    }

    function duration(minutes) {
        var h = Math.floor(minutes / 60), m = minutes % 60;
        return h ? h + (m ? UA.hour + m + UA.min : UA.hour.replace(/ $/, '')) : m + UA.min;
    }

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
        return LANGS.filter(function (item) { return item[1].test(s); }).map(function (item) { return item[0]; });
    }

    var LANGS = [
        ['UA', / (ua|ukr|ukrainian|укр|українськ[а-яіїєґ]*|украинск[а-я]*) /],
        ['EN', / (en|eng|english|original|оригінал[а-яіїєґ]*|оригинал[а-я]*|англ[а-яіїєґ]*) /],
        ['PL', / (pl|pol|polish|polski|lektor|dubbing|польськ[а-яіїєґ]*|польск[а-я]*) /],
        ['RU', / (ru|rus|russian|рус|русск[а-я]*|російськ[а-яіїєґ]*) /],
        ['DE', / (ger|deu|german|німецьк[а-яіїєґ]*|немецк[а-я]*) /],
        ['FR', / (fr|fre|fra|french|французьк[а-яіїєґ]*|французск[а-я]*) /],
        ['IT', / (ita|italian|італійськ[а-яіїєґ]*|итальянск[а-я]*) /],
        ['ES', / (spa|spanish|іспанськ[а-яіїєґ]*|испанск[а-я]*) /],
        ['JP', / (jp|jpn|jap|japanese|японськ[а-яіїєґ]*|японск[а-я]*) /]
    ];

    /* Мову не названо: дивимося на вибрану озвучку, назву джерела і правопис */
    function guessLangs(voice, context) {
        var found = langsOf(context.voice);
        if (found.length) return found;
        if (/(^|[^a-z])ua|ua([^a-z]|$)|ukr/i.test(context.source)) return ['UA'];
        if (/[іїєґ]/i.test(voice.replace(/субтитри/gi, ''))) return ['UA'];
        if (/[ыэъё]/i.test(voice.replace(/субтитры/gi, ''))) return ['RU'];
        return [];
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

    /* Прибираємо рейтинг, а у фільмів ще й дату виходу та слоган */
    function cleanInfo(info, context) {
        return info.split('●').map(function (part) { return part.replace(/^\s+|\s+$/g, ''); }).filter(function (part) {
            if (!part || (/^\d{1,2}([.,]\d)?$/.test(part) && !/^(2\.0|5\.1|7\.1)$/.test(part))) return false; // 5.1 — це звук, а не рейтинг
            if (context.serial) return true;
            return part.toLowerCase() !== context.tagline && !/^(\d{1,2}\s+\S+\s+)?(19|20)\d\d(\s*р\.?)?$/.test(part);
        }).join(' ● ');
    }

    /* ---------------- рядки таблиці ---------------- */

    function decorateRow(row, context) {
        var source = context.source;
        if (row.classList.contains('online-prestige-watched')) return;

        var folder = row.classList.contains('online-prestige--folder');
        // «Стильний інтерфейс» вставляє прапорці просто в назву; у таблиці вони мають свою колонку
        ['.online-prestige__title', '.online-prestige__info'].forEach(function (selector) {
            var node = row.querySelector(selector);
            if (node) node.classList.add('ua-flag-processed');
        });

        var rawTitle = textOf(row, '.online-prestige__title');
        var rawInfo = cleanInfo(textOf(row, '.online-prestige__info'), context);
        var title = translate(rawTitle);
        var info = translate(rawInfo);
        var quality = textOf(row, '.online-prestige__quality');
        var time = textOf(row, '.online-prestige__time');
        var episode = textOf(row, '.online-prestige__episode-number');
        var viewed = !!row.querySelector('.online-prestige__viewed');
        var bar = row.querySelector('.time-line > div');
        var percent = bar ? parseInt(bar.style.width, 10) || 0 : 0;

        var key = [title, info, quality, time, episode, viewed, percent, source, context.voice, badges.length ? badgesUrl : ''].join('|');
        if (row.ot_key === key && row.querySelector('.ot-cells')) return;
        row.ot_key = key;

        var old = row.querySelector('.ot-cells');
        if (old) row.removeChild(old);

        var all = title + ' ' + info + ' ' + quality;
        var cells = el('div', 'ot-cells');

        if (episode) cells.appendChild(el('span', 'ot-state ot-state--episode' + (viewed ? ' ot-state--viewed' : ''), episode));
        else cells.appendChild(icon('ot-state' + (viewed ? ' ot-state--viewed' : '') + (folder ? ' ot-state--folder' : ''), folder ? ICON.folder : viewed ? ICON.check : ICON.bolt));

        var size = qualityOf(quality) || qualityOf(all);
        var picked = folder ? { main: null, extras: [] } : pickBadges(size, all);
        if (!folder) {
            var box = el('span', 'ot-size');
            box.appendChild(picked.main ? badgeNode(picked.main) : el('span', 'ot-quality ot-quality--' + (RESOLUTION[size] || 'sd'), size || UA.auto));
            cells.appendChild(box);
        }

        var name = el('span', 'ot-name');
        name.appendChild(el('span', 'ot-title', title));
        // те, що вже показано позначками (HDR, 5.1), удруге словами не пишемо
        picked.extras.forEach(function (item) { info = info.replace(new RegExp(item.rx.source, 'gi'), ''); });
        info = info.replace(/dolby ?vision|\bdv\b|hdr10\+?|\bhdr\b|(dolby ?)?atmos|\b5\.1\b/gi, '')
            .split(/[●,;·]/).map(function (part) { return part.replace(/^[\s\/+-]+|[\s\/+-]+$/g, ''); })
            .filter(function (part) { return part; }).join(' · ');
        if (info) name.appendChild(el('span', 'ot-info', info));
        cells.appendChild(name);

        var extras = el('span', 'ot-extras');
        if (badges.length) picked.extras.forEach(function (item) { extras.appendChild(badgeNode(item)); });
        else extrasOf(all).forEach(function (text) { extras.appendChild(el('span', 'ot-chip', text)); });
        cells.appendChild(extras);

        var langs = el('span', 'ot-langs');
        var codes = langsOf(rawTitle + ' ' + rawInfo);
        // назву серії чи самого фільму за озвучку не вважаємо
        var voice = episode || !rawTitle || rawTitle.toLowerCase().indexOf(context.film) >= 0 ? '' : rawTitle;
        if (!codes.length && !folder) codes = guessLangs(voice, context);
        codes.forEach(function (lang) {
            var flag = icon('ot-flag', FLAG[lang]);
            flag.setAttribute('title', FLAG_NAME[lang]);
            langs.appendChild(flag);
        });
        cells.appendChild(langs);

        var total = folder ? 0 : minutesOf(time) || context.runtime;
        var clock = el('span', 'ot-time');
        if (total) clock.appendChild(el('span', 'ot-total', duration(total)));
        if (total && percent > 0) {
            var left = Math.max(1, Math.round(total * (100 - percent) / 100));
            clock.appendChild(el('span', 'ot-left', percent >= 95 ? UA.done : UA.left + duration(left)));
            var line = el('span', 'ot-line');
            line.appendChild(el('i')).style.width = Math.min(100, percent) + '%';
            clock.appendChild(line);
        }
        cells.appendChild(clock);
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

            var context = {
                source: source(),
                voice: textOf(root, '.filter--filter > div'),
                serial: !!(movie.name || movie.original_name),
                tagline: String(movie.tagline || '').replace(/\s+/g, ' ').replace(/^ | $/g, '').toLowerCase(),
                film: String(movie.title || movie.name || '').toLowerCase() || '\n',
                runtime: movie.name ? 0 : parseInt(movie.runtime, 10) || 0
            };
            rows().forEach(function (row) { decorateRow(row, context); });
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
        loadBadges(function () { self.render(); });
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
        '.ot-size{display:flex;align-items:center;justify-content:center;width:4.9em;margin-left:.9em}',
        '.ot-quality{box-sizing:border-box;min-width:3.6em;padding:.3em .5em;border-radius:.3em;line-height:1.2;text-align:center;font-size:1.15em;font-weight:700;background:#4b5563}',
        '.ot-quality--2160p{background:#7c3aed}.ot-quality--1440p{background:#2563eb}.ot-quality--1080p{background:#0f8a6d}.ot-quality--720p{background:#b45f06}',
        '.ot-badge{display:block;width:auto;height:1.9em;max-width:7em;object-fit:contain}',
        '.ot-size .ot-badge{height:2.4em;max-width:4.7em}',
        '.ot-extras .ot-badge{margin-right:.5em}',
        '.ot-cells > .ot-name{display:flex;align-items:baseline;flex:1 1 0;min-width:0;margin:0 1em}',
        '.ot-title{flex:0 1 auto;font-size:1.3em;font-weight:600;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ot-info{flex:0 4 auto;min-width:0;margin-left:1em;font-size:1.05em;line-height:1.5;color:rgba(255,255,255,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ot-extras{display:flex;align-items:center}',
        '.ot-chip{margin-right:.5em;padding:.3em .6em;border-radius:.3em;font-size:.95em;font-weight:600;background:rgba(0,0,0,.5)}',
        '.ot-langs{display:flex;justify-content:flex-end;min-width:7em;margin:0 .6em}',
        '.ot-flag{display:flex;margin-left:.4em;border-radius:.12em;overflow:hidden}',
        '.ot-flag svg{display:block;width:2em;height:1.3em}',
        '.ot-time{display:flex;flex-direction:column;align-items:flex-end;width:10.5em;white-space:nowrap;line-height:1.3;color:rgba(255,255,255,.85)}',
        '.ot-total{font-size:1.15em}',
        '.ot-left{font-size:.95em;color:#ffd24a}',
        '.ot-line{display:block;width:100%;height:.2em;margin-top:.25em;border-radius:1em;background:rgba(255,255,255,.22);overflow:hidden}',
        '.ot-line i{display:block;height:100%;background:#ffd24a}',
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
