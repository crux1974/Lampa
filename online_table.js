/*!
 * Каганець: онлайн в одному плагіні 0.7.0
 *
 * Частина 1. Сторінка «Онлайн» таблицею: логотипи якості, назва, прапорці озвучки, час, джерело.
 *            Логотипи беруться з набору бейджів торентів (типово Elite), з адреси їхнього автора.
 * Частина 2. Кнопка «Джерела» у плеєрі: якості потоку, інші озвучки та інші балансери Lampac однією таблицею.
 *
 * Встановлення: Налаштування → Розширення → Додати плагін → URL до цього файлу.
 */

/* ======================================================================== */
/*  Частина 1. Сторінка «Онлайн»                                             */
/* ======================================================================== */

(function () {
    'use strict';

    if (window.lampa_online_table_plugin) return;
    window.lampa_online_table_plugin = true;

    var VERSION = '0.7.0';
    var RX_COMPONENT = /lampac|bwarch|online/i;

    var UA = {
        auto:   'Авто',
        ok:     'Дивитися',
        back:   'Назад',
        long:   'Утримуйте OK: дії',
        hour:   ' г ',
        min:    ' хв',
        left:   'лишилось ',
        done:   'переглянуто',
        seeds:  'сіди ',
        cam:    'екранка',
        sound:  'звук'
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

    function inside(node, selector) {
        return !!(node.closest && node.closest(selector));
    }

    var ICON = {
        bolt:   '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M13.4 3.5L6 13.4h4.8l-1 7.1L17.4 10h-5z" fill="currentColor"/></svg>',
        check:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.5 12.5l3.8 3.8 7.4-8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        back:   '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 6L4.5 10.5 9 15M5 10.5h9.5a4.5 4.5 0 0 1 0 9H11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        sound:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 9.2v5.6h3.6l5 4.2V5l-5 4.2z" fill="currentColor"/><path d="M15 8.6a4.8 4.8 0 0 1 0 6.8M17.8 5.8a8.8 8.8 0 0 1 0 12.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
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
    var badgesWait = null; // сторінки, що чекають на набір; null — нічого не вантажиться

    function loadBadges(done) {
        var url = badgeUrl();
        if (url === badgesUrl) {
            if (badgesWait) badgesWait.push(done);
            return;
        }
        badgesUrl = url;
        badges = [];
        badgesWait = [done];

        // без набору лишаються звичайні плашки 4K / FHD
        function fail() {
            if (url !== badgesUrl) return;
            badgesUrl = '';
            badgesWait = null;
        }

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
                var waiting = badgesWait || [];
                badgesWait = null;
                waiting.forEach(function (call) { call(); });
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

    /* Плашка екранки в дусі набору Elite: чорний верх із металевим написом, кольорова смуга з підписом */
    function camPlate(name, sound) {
        var node = el('span', 'ot-plate' + (sound ? ' ot-plate--sound' : ''));
        var top = el('span', 'ot-plate__top');
        if (sound) top.appendChild(icon('ot-plate__icon', ICON.sound));
        top.appendChild(el('b', '', name));
        node.appendChild(top);
        node.appendChild(el('span', 'ot-plate__bar', sound ? UA.sound : UA.cam));
        return node;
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
        if (/720|\bhd\b(?!-?(ts|cam|r))/i.test(text)) return 'HD';
        // лише справжні розміри кадру: «777.UA Studio» — це назва студії, а не 777p
        var low = text.match(/(^|[^\d.])(240|360|480|540|576)p?(?![\d.])/i);
        return low ? low[2] + 'p' : '';
    }

    /* Запис з екрана кінотеатру: TS, CAM, Telesync… Повертає позначку або '' */
    var RX_CAM = /(^|[\s●,;·(\[|\/])(hd-?ts|hd-?cam|cam-?rip|cam|telesync|telecine|ts-?rip|ts|tc|hd-?тс|тс|екранка|экранка)(?=$|[\s●,;·)\]|\/])/i;

    /* «Звук с TS» — з екранки взято лише звук, зображення звичайне */
    var RX_CAM_SOUND = /звук\s+(с|з|із)\s+(ts|тс|cam|екранки|экранки)/i;

    function camOf(text) {
        text = text.replace(new RegExp(RX_CAM_SOUND.source, 'gi'), ' ');
        var found = text.match(RX_CAM);
        if (!found) return '';
        return /cam/i.test(found[2]) ? 'CAM' : /^(tc|telecine)$/i.test(found[2]) ? 'TC' : 'TS';
    }

    /* Російські позначки озвучки з джерел показуємо українською */
    var WORDS = [
        [/дублированный/gi, 'Дубльований'], [/многоголосый/gi, 'Багатоголосий'], [/двухголосый/gi, 'Двоголосий'],
        [/одноголосый/gi, 'Одноголосий'], [/авторский/gi, 'Авторський'], [/украинский|украинская/gi, 'Українською'],
        [/польский|польская/gi, 'Польською'], [/оригинал(ьный)?/gi, 'Оригінал'], [/субтитры/gi, 'Субтитри'],
        [/закадровый/gi, 'закадровий'], [/профессиональный/gi, 'Професійний'], [/любительский/gi, 'Аматорський'],
        [/официальный/gi, 'офіційний'], [/студия/gi, 'Студія'], [/чистый звук/gi, 'чистий звук'], [/звук с(?=\s)/gi, 'звук із']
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
        ['PL', / (pl|pol|polish|polski|lektor|dubbing(?! pro)|польськ[а-яіїєґ]*|польск[а-я]*) /],
        ['RU', / (ru|rus|russian|рус|русск[а-я]*|російськ[а-яіїєґ]*) /],
        ['DE', / (ger|deu|german|німецьк[а-яіїєґ]*|немецк[а-я]*) /],
        ['FR', / (fr|fre|fra|french|французьк[а-яіїєґ]*|французск[а-я]*) /],
        ['IT', / (ita|italian|італійськ[а-яіїєґ]*|итальянск[а-я]*) /],
        ['ES', / (spa|spanish|іспанськ[а-яіїєґ]*|испанск[а-я]*) /],
        ['JP', / (jp|jpn|jap|japanese|японськ[а-яіїєґ]*|японск[а-я]*) /]
    ];

    /* Студії, які озвучують однією мовою: у назві рядка мову вони зазвичай не пишуть */
    var STUDIOS = [
        ['UA', /ledoyen|ua ?flix|ua ?film|цікава ідея|dniprofilm|дніпрофільм|postmodern|постмодерн|так треба продакшн|в одне рило|колодій|гуртом|uateam|ukrdub|cinemavoice|novator ?film|pryanik|treLemore|exit studio|fanvox|amanogawa|gwean|melodic ?voice|inari|1\+1|новий канал|(^|[^a-zа-я])(ictv|стб)([^a-zа-я]|$)/i],
        ['RU', /win ?media|яроцк|продубляж|tvo[ёе]|твоё|dubbing ?-?pro|dragon ?money|riobest|viruse ?project|resound|baibako|байбако|hdrezka|rezka|lostfilm|newstudio|tvshows|red ?head ?sound|jaskier|alexfilm|кубик в кубе|кураж|пифагор|невафильм|мосфильм|flarrow|le-production|ideafilm|coldfilm|gears ?media|novafilm|amedia|кинопоиск|jetvis|видеосервис|omskbird|anilibria|anidub|animevost|shiza/i],
        ['PL', /lektor|canal\+|(^|[^a-z])(tvp|tvn|polsat)([^a-z]|$)/i]
    ];

    /* Джерела, де озвучка майже завжди однією мовою: підказка, коли рядок про мову мовчить */
    var SOURCES = [
        ['UA', /махно|makhno|kinoukr|eneyida|ua ?film|ua ?flix|uakino|uaserial|bamboo|ashdi|klon ?fun|unimay|(^|[^a-z])ua|ua([^a-z]|$)/i],
        ['RU', /vibix|hdvb|collaps|zetflix|videohub|pizdatoehd|kinobase|kinogo|kinotochka|kinoteatr|rutube|vk ?вид|leproduction|alloha|lumex|videodb|(^|[^a-z])(lift|rhs)([^a-z]|$)/i]
    ];

    function matchLang(list, text) {
        for (var i = 0; i < list.length; i++) if (list[i][1].test(text)) return [list[i][0]];
        return [];
    }

    /* Кілька озвучок через кому («LeDoyen, TVShows») — збираємо мови всіх, у сталому порядку */
    function voiceLangs(text) {
        var found = {};
        text.split(/[,;|●]/).forEach(function (part) {
            var codes = langsOf(part);
            if (!codes.length) codes = matchLang(STUDIOS, part);
            codes.forEach(function (code) { found[code] = true; });
        });
        return LANGS.map(function (item) { return item[0]; }).filter(function (code) { return found[code]; });
    }

    /* Мову не названо: дивимося на вибрану озвучку, назву джерела і правопис */
    function guessLangs(voice, context) {
        var letters = voice.replace(/субтитр[а-яіїєґ]*/gi, '');
        var found = voiceLangs(context.voice);
        if (!found.length) found = langsOf(context.name);
        if (found.length) return found;
        if (/[іїєґ]/i.test(letters)) return ['UA'];
        if (/[ыэъё]|студия|звук с /i.test(letters)) return ['RU'];
        return matchLang(SOURCES, context.source);
    }

    /* Розбір назв потрібен і меню «Джерела» у плеєрі (частина 2) */
    window.lampa_online_table_shared = {
        flags: FLAG,
        voice: function (name, source) { return guessLangs(name, { voice: name, name: '', source: source || '' }); },
        source: function (name) { return splitSource(name).title; },
        quality: qualityOf,
        cam: camOf,
        translate: translate
    };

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
        var date = /^\d{1,2}\s+(січ|лют|бер|квіт|трав|черв|лип|серп|вер|жовт|лист|груд|янв|фев|мар|апр|ма[яй]|июн|июл|авг|сен|окт|ноя|дек)[а-яіїєґё]*\.?(\s+\d{4})?(\s*р\.?)?$/i;
        return info.split('●').map(function (part) { return part.replace(/^\s+|\s+$/g, ''); }).filter(function (part) {
            if (!part || (/^\d{1,2}([.,]\d)?$/.test(part) && !/^(2\.0|5\.1|7\.1)$/.test(part))) return false; // 5.1 — це звук, а не рейтинг
            if (context.serial) return true;
            return part.toLowerCase() !== context.tagline && !date.test(part) && !/^(\d{1,2}\s+\S+\s+)?(19|20)\d\d(\s*р\.?)?$/.test(part);
        }).join(' ● ');
    }

    /* Lampac часто повторює назву озвучки в описі (довгу — обрізає трьома крапками) */
    function sameText(a, b) {
        function norm(text) { return text.toLowerCase().replace(/\s+/g, ' ').replace(/^ | $/g, ''); }
        a = norm(a);
        b = norm(b);
        return a === b || (/\.\.\.$/.test(a) && b.indexOf(a.slice(0, -3)) === 0);
    }

    /* ---------------- рядки таблиці ---------------- */

    function leftText(total, percent) {
        return percent >= 95 ? UA.done : UA.left + duration(Math.max(1, Math.round(total * (100 - percent) / 100)));
    }

    function progressLine(percent) {
        var line = el('span', 'ot-line');
        line.appendChild(el('i')).style.width = Math.min(100, percent) + '%';
        return line;
    }

    function percentOf(row) {
        var bar = row.querySelector('.time-line > div');
        return bar ? Math.round(parseFloat(bar.style.width)) || 0 : 0;
    }

    /* Верхній рядок «продовжити перегляд»: у фільму прогрес спільний для всіх озвучок */
    function decorateWatched(row, list, context) {
        var percent = 0;
        if (!context.serial) list.forEach(function (item) { percent = Math.max(percent, percentOf(item)); });

        var key = percent + '|' + context.runtime;
        if (row.ot_key === key) return;
        row.ot_key = key;

        var old = row.querySelector('.ot-resume');
        if (old) row.removeChild(old);
        if (!percent) return;

        var box = el('span', 'ot-resume');
        box.appendChild(el('span', '', percent + '%' + (context.runtime ? ' · ' + leftText(context.runtime, percent) : '')));
        box.appendChild(progressLine(percent));
        row.appendChild(box);
    }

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
        var title = translate(rawTitle).replace(/[\s\\]+$/, ''); // буває обірвана назва: «Студия \\»
        var info = translate(sameText(rawInfo, rawTitle) ? '' : rawInfo);
        var quality = textOf(row, '.online-prestige__quality');
        var time = textOf(row, '.online-prestige__time');
        var episode = textOf(row, '.online-prestige__episode-number');
        var viewed = !!row.querySelector('.online-prestige__viewed');
        var percent = percentOf(row);

        var key = [title, info, quality, time, episode, viewed, percent, source, context.quality, context.voice, badges.length ? badgesUrl : ''].join('|');
        if (row.ot_key === key && row.querySelector('.ot-cells')) return;
        row.ot_key = key;

        var old = row.querySelector('.ot-cells');
        if (old) row.removeChild(old);

        var all = title + ' ' + info + ' ' + quality;
        var cells = el('div', 'ot-cells');

        if (episode) cells.appendChild(el('span', 'ot-state ot-state--episode' + (viewed ? ' ot-state--viewed' : ''), episode));
        else cells.appendChild(icon('ot-state' + (viewed ? ' ot-state--viewed' : '') + (folder ? ' ot-state--folder' : ''), folder ? ICON.folder : viewed ? ICON.check : ICON.bolt));

        var cam = folder ? '' : camOf(rawTitle + ' ● ' + rawInfo + ' ● ' + quality);
        var own = qualityOf(quality) || qualityOf(all);
        // рядок мовчить про якість — показуємо заявлену джерелом; для екранки це було б неправдою
        var size = own || (cam ? cam : context.quality);
        var picked = folder ? { main: null, extras: [] } : pickBadges(size, all);
        if (!folder) {
            var box = el('span', 'ot-size');
            var plate = 'ot-quality ot-quality--' + (RESOLUTION[size] || 'sd');
            box.appendChild(picked.main ? badgeNode(picked.main) : cam && size === cam ? camPlate(cam) : el('span', plate, size || UA.auto));
            cells.appendChild(box);
        }

        // торентові джерела пишуть «якість / розмір / … / скільки роздають»
        var seeds = rawInfo.match(/\d\s?[GMГМ][BБ]\b.*\/\s*(\d+)$/i) || rawInfo.match(/\d\s?[GMГМ][BБ]\s.*\/\s*(\d+)$/i);

        var name = el('span', 'ot-name');
        name.appendChild(el('span', 'ot-title', title));
        // те, що вже показано позначками (HDR, 5.1), удруге словами не пишемо
        picked.extras.forEach(function (item) { info = info.replace(new RegExp(item.rx.source, 'gi'), ''); });
        info = info.replace(new RegExp(RX_CAM_SOUND.source, 'gi'), ''); // є окрема плашка
        if (cam) info = info.split('●').map(function (part) { return part.replace(RX_CAM, '$1'); }).join('●');
        info = info.replace(/dolby ?vision|\bdv\b|hdr10\+?|\bhdr\b|(dolby ?)?atmos|\b5\.1\b|\b(2160|1440|1080|720|576|540|480|360|240)[pi]\b/gi, '')
            .split(/[●,;·]|\s\/|\/\s/).map(function (part) { return part.replace(/^[\s\/+-]+|[\s\/+-]+$/g, ''); })
            .filter(function (part) { return part; })
            .map(function (part, i) { return i && seeds && part === seeds[1] ? UA.seeds + part : part; }).join(' · ');
        if (info) name.appendChild(el('span', 'ot-info', info));
        cells.appendChild(name);

        var extras = el('span', 'ot-extras');
        if (RX_CAM_SOUND.test(rawTitle + ' ' + rawInfo)) extras.appendChild(camPlate('TS', true));
        if (cam && own) extras.appendChild(camPlate(cam));
        if (badges.length) picked.extras.forEach(function (item) { extras.appendChild(badgeNode(item)); });
        else extrasOf(all).forEach(function (text) { extras.appendChild(el('span', 'ot-chip', text)); });
        cells.appendChild(extras);

        var langs = el('span', 'ot-langs');
        // назву серії чи самого фільму за озвучку не вважаємо
        var voice = episode || !rawTitle || rawTitle.toLowerCase().indexOf(context.film) >= 0 ? '' : rawTitle;
        var codes = voiceLangs(voice);
        if (!codes.length) codes = voiceLangs(rawInfo);
        if (!codes.length && !folder) codes = guessLangs(voice, context);
        if (codes.length > 3) langs.classList.add('ot-langs--many');
        codes.forEach(function (lang) {
            var flag = icon('ot-flag', FLAG[lang]);
            flag.setAttribute('title', FLAG_NAME[lang]);
            langs.appendChild(flag);
        });
        cells.appendChild(langs);

        var total = folder ? 0 : minutesOf(time) || context.runtime;
        var clock = el('span', 'ot-time');
        if (total) {
            clock.appendChild(el('span', 'ot-total', duration(total)));
            if (percent > 0) clock.appendChild(el('span', 'ot-left', leftText(total, percent)));
            clock.appendChild(progressLine(percent)); // порожня смужка — ще не дивилися
        }
        cells.appendChild(clock);
        cells.appendChild(el('span', 'ot-source', source));

        row.appendChild(cells);
    }

    /* ---------------- сторінка ---------------- */

    /* «★ Aladin ~ 2160p» → назва без позначок і заявлена якість */
    function splitSource(name) {
        // буває і «Aladin - 2160pVIP»; дефіс усередині назви не чіпаємо
        var parts = name.match(/^(.*?)\s*(?:[~≈]|\s[-–—]\s*(?=\d{3,4}(?:p|\b)|[248]k|f?hd))(.*)$/i) || ['', name, ''];
        return {
            title: parts[1].replace(/^[★☆\s]+/, '').replace(/\s*\((укра[иї]нс[а-яіїєґ]*|рус[а-яіїєґ]*)\)/i, '') || name,
            quality: qualityOf(parts[2])
        };
    }

    function Page(root, object) {
        var movie = object.movie || {};
        var self = this;

        root.classList.add('ot-page');

        var foot = el('div', 'ot-foot');
        [['OK', UA.ok], ['', UA.back]].forEach(function (hint) {
            var item = el('span', 'ot-hint');
            item.appendChild(hint[0] ? el('b', '', hint[0]) : icon('ot-key', ICON.back));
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

            // «Aladin ~ 2160p»: окремо назва джерела, окремо заявлена ним якість
            var sourceName = source();
            var parts = splitSource(sourceName);
            var context = {
                name: sourceName,
                source: parts.title,
                quality: parts.quality,
                voice: textOf(root, '.filter--filter > div'),
                serial: !!(movie.name || movie.original_name),
                tagline: String(movie.tagline || '').replace(/\s+/g, ' ').replace(/^ | $/g, '').toLowerCase(),
                film: String(movie.title || movie.name || '').toLowerCase() || '\n',
                runtime: movie.name ? 0 : parseInt(movie.runtime, 10) || 0
            };
            var list = rows();
            list.forEach(function (row) { decorateRow(row, context); });
            var watched = root.querySelector('.online-prestige-watched');
            if (watched) decorateWatched(watched, list, context);
            self.count();
        };

        var observer = new MutationObserver(function (list) {
            var changed = false;
            for (var i = 0; i < list.length; i++) {
                var target = list[i].target;
                if (list[i].type === 'attributes') {
                    if (target.classList.contains('online-prestige')) self.count();
                    // після плеєра Lampa змінює лише ширину смужки прогресу
                    else if (inside(target, '.time-line')) changed = true;
                } else if (!inside(target, '.ot-cells,.ot-foot,.ot-resume')) changed = true;
            }
            if (changed) self.render();
        });
        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });

        var destroyed = false;

        this.destroy = function () {
            destroyed = true;
            observer.disconnect();
        };

        this.render();
        loadBadges(function () { if (!destroyed) self.render(); });
    }

    /* Оформлення прив'язане до самої сторінки, а не до її даних: коли змінюють джерело,
     * Lampa копіює дані на нову сторінку, і таблицю треба збудувати заново. */
    function rootOf(object) {
        try {
            var root = object.activity.render();
            return root && root.jquery ? root[0] : root;
        } catch (e) { return null; }
    }

    function onActivity(e) {
        if (!e || !e.object || !RX_COMPONENT.test(e.component || '')) return;
        if (e.type !== 'start' && e.type !== 'destroy') return;

        var root = rootOf(e.object);
        if (!root) return;

        if (e.type === 'destroy') {
            if (root.ot_view) root.ot_view.destroy();
            root.ot_view = null;
            return;
        }

        try {
            if (root.ot_view) root.ot_view.render();
            else root.ot_view = new Page(root, e.object);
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
        '.ot-langs--many .ot-flag{margin-left:.25em}.ot-langs--many .ot-flag svg{width:1.5em;height:1em}',
        '.ot-time{display:flex;flex-direction:column;align-items:flex-end;width:10.5em;white-space:nowrap;line-height:1.3;color:rgba(255,255,255,.85)}',
        '.ot-total{font-size:1.15em}',
        '.ot-left{font-size:.95em;color:#ffd24a}',
        '.ot-line{display:block;width:100%;height:.2em;margin-top:.25em;border-radius:1em;background:rgba(255,255,255,.22);overflow:hidden}',
        '.ot-line i{display:block;height:100%;background:#ffd24a}',
        '.ot-source{box-sizing:border-box;width:9.5em;padding-left:1.6em;font-size:1.15em;color:rgba(255,255,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.online-prestige.focus .ot-info,.online-prestige.focus .ot-time,.online-prestige.focus .ot-source{color:#fff}',

        /* «продовжити перегляд» — тонким рядком */
        '.ot-page .online-prestige-watched{margin:0 0 .5em !important;border-radius:.25em}',
        '.ot-resume{flex-shrink:0;width:15em;margin-left:auto;padding-left:1em;text-align:right;white-space:nowrap;color:#ffd24a}',

        '.ot-foot{position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;align-items:center;padding:.9em 2.9em 1.1em;font-size:1.1em;color:rgba(255,255,255,.7);background:linear-gradient(to top,rgba(10,13,22,1) 78%,rgba(10,13,22,0))}',
        '.ot-hint{display:flex;align-items:center;margin-right:2em}',
        '.ot-key{display:flex;margin-right:.6em;padding:.2em .45em;border-radius:.25em;color:#fff;background:rgba(255,255,255,.2)}',
        '.ot-key svg{width:1.2em;height:1.2em}',
        '.ot-plate{display:flex;flex-direction:column;box-sizing:border-box;width:3.7em;height:2.1em;border:.08em solid #ffb199;border-radius:.3em;overflow:hidden;background:#000}',
        '.ot-plate__top{display:flex;flex:1 1 0;align-items:center;justify-content:center;min-height:0}',
        '.ot-plate__top b{font-size:1.12em;font-weight:800;line-height:1;letter-spacing:.03em;color:#ff7a45;background:linear-gradient(to bottom,#ffd0b5,#ff7a45 50%,#e0401a);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}',
        '.ot-plate__icon{display:flex;margin-right:.2em;color:#ffb52e}',
        '.ot-plate__icon svg{width:1.05em;height:1.05em}',
        '.ot-plate__bar{flex-shrink:0;height:1.4em;font-size:.56em;font-weight:800;line-height:1.4em;letter-spacing:.04em;text-align:center;text-transform:uppercase;color:#fff;background:linear-gradient(to right,#c42a0c,#f0562a 50%,#c42a0c)}',
        '.ot-plate--sound{border-color:#ffe3a0}',
        '.ot-plate--sound .ot-plate__top b{color:#ffb52e;background-image:linear-gradient(to bottom,#ffe9b0,#ffb52e 50%,#e08a00)}',
        '.ot-plate--sound .ot-plate__bar{color:#1a0f00;background:linear-gradient(to right,#e08a00,#ffc247 50%,#e08a00)}',
        '.ot-extras .ot-plate{margin-right:.5em}',
        '.ot-size .ot-plate{font-size:1.12em}',
        '.ot-hint b{margin-right:.6em;padding:.15em .5em;border-radius:.25em;font-weight:600;color:#fff;background:rgba(255,255,255,.2)}',
        '.ot-count{margin-left:auto}',

        '@media screen and (max-width:767px){',
        '.ot-page .explorer__files-head{padding:0 1em .5em !important}',
        '.ot-page .torrent-list{padding:0 .5em 2em !important}',
        '.ot-title-line{font-size:1.6em}',
        '.ot-foot{display:none}',
        '.ot-langs{min-width:0;margin:0}',
        /* два поверхи: назва з прапорцями, під нею позначки, джерело і час */
        '.ot-cells{flex-wrap:wrap;padding:.6em}',
        '.ot-cells::before{content:"";order:1;width:100%;height:.35em}',
        '.ot-cells > .ot-name{flex-direction:column;align-items:stretch}',
        '.ot-info{margin-left:0;font-size:1em}',
        '.ot-extras{order:2}',
        '.ot-extras .ot-badge{height:1.5em}',
        '.ot-source{order:3;flex:1 1 4em;min-width:0;width:auto;padding-left:0;font-size:1em}',
        '.ot-time{order:4;width:auto;min-width:7em;margin-left:1em}',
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

/* ======================================================================== */
/*  Частина 2. Кнопка «Джерела» у плеєрі                                     */
/* ======================================================================== */

(function () {
    'use strict';

    if (window.lampa_stream_nodes_plugin) return;
    window.lampa_stream_nodes_plugin = true;

    var VERSION = '2.0.0';
    var CONTROLLER = 'stream_nodes';
    var shared = window.lampa_online_table_shared; // розбір назв із частини 1
    var LOAD_TIMEOUT = 10000; // мс на відповідь одного джерела

    /* ------------------------------------------------------------------ */
    /*  Тексти                                                             */
    /* ------------------------------------------------------------------ */

    var UA = {
        button:       'Джерела',
        title:        'Джерела трансляції',
        current:      'Поточний потік',
        no_provider:  'Без назви',
        auto:         'Авто',
        playing:      'Відтворюється',
        failed:       'Не відповідає',
        mbps:         '{n} Мбіт/с',
        hint_ok:      'Увімкнути',
        hint_back:    'Закрити',
        close:        'Закрити меню',
        switched:     'Увімкнено: {name}',
        node_failed:  'Вузол «{name}» не відповідає. Виберіть інше джерело',
        episode:      'сезон {s}, серія {e}',
        autoswitch:   'Автозаміна',
        opening:      'Відкриваю: {name}',
        no_voice:     'Озвучку не вказано',
        broken:       'Потік не відтворюється — виберіть інше джерело',
        searching:    'Шукаю в інших джерелах: {done} з {total}',
        nothing:      'Інших джерел не знайдено'
    };

    function t(key, vars) {
        var text = UA[key] || key;
        for (var name in vars || {}) text = text.replace('{' + name + '}', function () { return vars[name]; });
        return text;
    }

    /* ------------------------------------------------------------------ */
    /*  Допоміжні функції                                                  */
    /* ------------------------------------------------------------------ */

    function str(value) {
        return value === null || value === undefined ? '' : String(value).replace(/^\s+|\s+$/g, '');
    }

    function plain(value) {
        return str(str(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
    }

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text; // лише текст: дані джерел не можуть вставити HTML
        return node;
    }

    function icon(cls, markup) {
        var node = el('span', cls);
        node.innerHTML = markup; // тільки вбудовані в плагін іконки
        return node;
    }

    function absUrl(url, base) {
        url = str(url);
        if (!url) return '';
        try { return new URL(url, new URL(base || '', location.href).href).href; } catch (e) { return url; }
    }

    /* Дозволяємо тільки медіапосилання, а не javascript: чи data: */
    function isPlayable(url) {
        return /^(https?|file|blob):/i.test(url);
    }

    function hostOf(url) {
        var m = absUrl(url).match(/^[a-z]+:\/\/([^\/?#]+)/i);
        return m ? m[1].replace(/^[^@]*@/, '').replace(/^www\./i, '') : '';
    }

    function formatOf(url) {
        var m = str(url).split(/[?#]/)[0].match(/\.(m3u8|mpd|mp4|mkv|webm|ts|avi|mov)$/i);
        if (!m) return '';
        var ext = m[1].toLowerCase();
        return ext === 'm3u8' ? 'HLS' : ext === 'mpd' ? 'DASH' : ext.toUpperCase();
    }

    function sameUrl(a, b) {
        function norm(url) { return absUrl(url).replace('&preload', '&play'); }
        return !!a && !!b && norm(a) === norm(b);
    }

    /* ------------------------------------------------------------------ */
    /*  Модель даних                                                       */
    /* ------------------------------------------------------------------ */

    /**
     * Вузол трансляції
     * @param {string} id           унікальний ідентифікатор
     * @param {string} providerName назва провайдера, за нею групується меню
     * @param {string} label        назва вузла для користувача
     * @param {string} streamUrl    посилання на потік
     * @param {string} resolution   якість: «2160p», «4K», «1920x1080»
     * @param {string} audioTrack   мова доріжки: «UA» або кілька через кому «UA, EN»
     */
    function StreamNode(id, providerName, label, streamUrl, resolution, audioTrack) {
        this.id = str(id);
        this.providerName = plain(providerName) || t('no_provider');
        this.label = plain(label);
        this.streamUrl = str(streamUrl);
        this.resolution = str(resolution);
        this.audioTrack = plain(audioTrack);
        if (Object.freeze) Object.freeze(this);
    }

    /* Створює вузол зі звичайного об'єкта; null — якщо посилання непридатне */
    function toNode(raw, defaults) {
        if (!raw || typeof raw !== 'object') return null;
        defaults = defaults || {};

        var url = absUrl(raw.streamUrl, defaults.base);
        if (!isPlayable(url)) return null;

        var provider = raw.providerName || defaults.providerName || hostOf(url);
        var audio = Array.isArray(raw.audioTrack) ? raw.audioTrack.join(', ') : raw.audioTrack;

        return new StreamNode(raw.id || provider + '|' + url, provider, raw.label || formatOf(url), url, raw.resolution, audio);
    }

    function toNodes(list, defaults) {
        var out = [];
        for (var i = 0; i < (list || []).length; i++) {
            var node = toNode(list[i], defaults);
            if (node) out.push(node);
        }
        return out;
    }

    /* ------------------------------------------------------------------ */
    /*  Якість і мова                                                      */
    /* ------------------------------------------------------------------ */

    /* Числова якість для сортування: «4K» → 2160, «1920x800» → 1080 */
    function resolutionRank(value) {
        var s = str(value).toLowerCase();
        var size = s.match(/(\d{3,5})\s*[x×х]\s*(\d{3,5})/);

        if (size) {
            // широкоекранне відео має меншу висоту, тому клас визначає ширина
            var w = +size[1], h = +size[2];
            var byWidth = w >= 3200 ? 2160 : w >= 2300 ? 1440 : w >= 1800 ? 1080 : w >= 1200 ? 720 : 0;
            return Math.max(byWidth, h);
        }

        if (/8k/.test(s)) return 4320;
        if (/4k|uhd/.test(s)) return 2160;
        if (/2k|qhd/.test(s)) return 1440;

        var num = s.match(/\d{3,4}/);
        if (num) return +num[0];

        if (/fhd|full/.test(s)) return 1080;
        if (/hd/.test(s)) return 720;
        if (/sd/.test(s)) return 480;
        return 0;
    }

    function resolutionText(value) {
        var rank = resolutionRank(value);
        if (rank >= 4320) return '8K';
        if (rank >= 2160) return '4K';
        if (rank >= 1440) return '2K';
        if (rank >= 1080) return 'FHD';
        if (rank >= 720) return 'HD';
        return rank ? rank + 'p' : t('auto');
    }

    var AUDIO_ORDER = ['UA', 'EN', 'PL']; // той самий порядок, що й на постерах

    var AUDIO_ALIAS = {
        uk: 'UA', ua: 'UA', ukr: 'UA', ukrainian: 'UA', 'українська': 'UA', 'укр': 'UA',
        en: 'EN', eng: 'EN', english: 'EN', 'англійська': 'EN', 'англ': 'EN',
        pl: 'PL', pol: 'PL', polish: 'PL', polski: 'PL', 'польська': 'PL',
        ru: 'RU', rus: 'RU', russian: 'RU', 'російська': 'RU'
    };

    function audioList(value) {
        var out = [];
        str(value).split(/[,;|\/+]/).forEach(function (part) {
            part = str(part);
            if (!part) return;
            // «uk-UA» і «en_US» — це мова з регіоном
            var key = part.toLowerCase().replace(/^([a-z]{2,3})[-_][a-z0-9]{2,4}$/, '$1');
            var name = AUDIO_ALIAS[key] || (part.length <= 3 ? part.toUpperCase() : part);
            if (out.indexOf(name) < 0) out.push(name);
        });
        return out.sort(function (a, b) { return audioRank(a) - audioRank(b); });
    }

    /* Lampac передає не мову, а назву озвучки: мову визначаємо так само, як у таблиці «Онлайн» */
    function audioOf(playData) {
        if (playData.audioTrack) return playData.audioTrack;
        var voice = plain(playData.voice_name);
        return voice ? shared.voice(voice, playData.providerName).join(', ') : '';
    }

    function audioRank(name) {
        var i = AUDIO_ORDER.indexOf(name);
        return i < 0 ? AUDIO_ORDER.length : i;
    }

    function compareText(a, b) {
        try { return a.localeCompare(b, 'uk', { numeric: true, sensitivity: 'base' }); }
        catch (e) { return a < b ? -1 : a > b ? 1 : 0; }
    }

    /* Спершу краща якість, потім мова (UA, EN, PL, інші, без мови), потім назва */
    function compareNodes(a, b) {
        var res = resolutionRank(b.resolution) - resolutionRank(a.resolution);
        if (res) return res;

        var la = audioList(a.audioTrack), lb = audioList(b.audioTrack);
        if (!la.length || !lb.length) {
            if (la.length !== lb.length) return la.length ? -1 : 1;
        } else {
            var lang = audioRank(la[0]) - audioRank(lb[0]) || compareText(la[0], lb[0]) || lb.length - la.length;
            if (lang) return lang;
        }
        return compareText(a.label, b.label);
    }

    /**
     * Групування за providerName і сортування всередині груп
     * @param {StreamNode[]} nodes
     * @returns {{name: string, nodes: StreamNode[]}[]}
     */
    function groupNodes(nodes) {
        var index = {}, groups = [];

        nodes.forEach(function (node) {
            var key = '$' + node.providerName.toLowerCase();
            if (!index[key]) {
                index[key] = { name: node.providerName, nodes: [] };
                groups.push(index[key]);
            }
            index[key].nodes.push(node);
        });

        groups.sort(function (a, b) { return compareText(a.name, b.name); });
        groups.forEach(function (group) { group.nodes.sort(compareNodes); });
        return groups;
    }

    /* ------------------------------------------------------------------ */
    /*  Розбір форматів JSON, M3U8, XML                                    */
    /* ------------------------------------------------------------------ */

    /* [ {...}, {...} ] або { "providerName": "...", "nodes": [ {...} ] } */
    function parseJson(text, defaults) {
        var json = typeof text === 'string' ? JSON.parse(text) : text;
        if (Array.isArray(json)) return toNodes(json, defaults);
        if (!json || !Array.isArray(json.nodes)) throw new Error('JSON: немає масиву nodes');
        return toNodes(json.nodes, { base: defaults.base, providerName: json.providerName || defaults.providerName });
    }

    /* Атрибути рядка M3U8: KEY=value, KEY="value" */
    function m3uAttrs(line) {
        var out = {}, rx = /([A-Za-z0-9-]+)=("([^"]*)"|[^",\s]+)/g, m;
        while ((m = rx.exec(line))) out[m[1].toLowerCase()] = m[3] !== undefined ? m[3] : m[2];
        return out;
    }

    /* Майстер-плейлист HLS або звичайний список #EXTINF */
    function parseM3u8(text, defaults) {
        text = str(text).replace(/^\uFEFF/, '');
        if (text.indexOf('#EXTM3U') !== 0) throw new Error('M3U8: немає заголовка #EXTM3U');

        // медіаплейлист одного потоку: це сегменти, а не перелік вузлів
        if (/#EXT-X-TARGETDURATION/i.test(text)) return toNodes([{ streamUrl: defaults.base }], defaults);

        var raw = [], audio = {}, pending = null, split = null;

        text.split(/\r?\n/).forEach(function (line) {
            line = str(line);
            if (!line) return;
            var a;

            if (/^#EXT-X-MEDIA:/i.test(line)) {
                a = m3uAttrs(line);
                if (a.type !== 'AUDIO') return;
                var group = audio[a['group-id']] || (audio[a['group-id']] = { langs: [], external: false });
                if (a.language || a.name) group.langs.push(a.language || a.name);
                if (a.uri) group.external = true;
            } else if (/^#EXT-X-STREAM-INF:/i.test(line)) {
                a = m3uAttrs(line);
                pending = { resolution: a.resolution, label: a.name, group: a.audio };
            } else if (/^#EXTINF:/i.test(line)) {
                a = m3uAttrs(line);
                pending = {
                    id: a['tvg-id'],
                    providerName: a['group-title'],
                    resolution: a.resolution,
                    audioTrack: a['audio-track'] || a['tvg-language'],
                    label: line.replace(/^.*",/, '').replace(/^#EXTINF:[^,]*,/i, '')
                };
            } else if (line.charAt(0) !== '#') {
                pending = pending || {};
                pending.streamUrl = line;
                raw.push(pending);
                pending = null;
            }
        });

        var nodes = [];
        raw.forEach(function (item) {
            var group = item.group && audio[item.group];
            if (group) item.audioTrack = group.langs.join(', ');

            // звук лежить окремо від відео: варіант сам по собі був би німим, тому беремо майстер цілком
            if (group && group.external) {
                if (!split) split = { streamUrl: defaults.base, label: 'HLS', resolution: item.resolution, audioTrack: item.audioTrack };
                else if (resolutionRank(item.resolution) > resolutionRank(split.resolution)) split.resolution = item.resolution;
                return;
            }
            nodes.push(item);
        });
        if (split) nodes.push(split);

        return toNodes(nodes, defaults);
    }

    /* <nodes providerName="..."><node id="" resolution="" audioTrack=""><label/><streamUrl/></node></nodes> */
    function parseXml(text, defaults) {
        var doc = typeof text === 'string' ? new DOMParser().parseFromString(text, 'application/xml') : text;
        if (!doc || !doc.documentElement || doc.getElementsByTagName('parsererror').length) throw new Error('XML: документ пошкоджено');

        function field(node, name) {
            if (node.hasAttribute(name)) return node.getAttribute(name);
            var child = node.getElementsByTagName(name)[0];
            return child ? child.textContent : '';
        }

        var raw = [], list = doc.getElementsByTagName('node');
        for (var i = 0; i < list.length; i++) {
            var item = {};
            ['id', 'providerName', 'label', 'streamUrl', 'resolution', 'audioTrack'].forEach(function (name) {
                item[name] = field(list[i], name);
            });
            raw.push(item);
        }

        return toNodes(raw, {
            base: defaults.base,
            providerName: doc.documentElement.getAttribute('providerName') || defaults.providerName
        });
    }

    /* ------------------------------------------------------------------ */
    /*  Джерела: MediaSourceInterface та реалізації                         */
    /* ------------------------------------------------------------------ */

    /**
     * Абстрактний інтерфейс джерела медіа.
     * Реалізація повинна мати метод load(playData, done, fail):
     *   playData — об'єкт, переданий у Lampa.Player.play;
     *   done(StreamNode[]) — успіх, fail(Error) — помилка.
     */
    function MediaSourceInterface(name) {
        this.name = str(name);
    }

    MediaSourceInterface.prototype.load = function () {
        throw new Error('MediaSourceInterface: метод load() не реалізовано');
    };

    function extend(Child) {
        Child.prototype = Object.create(MediaSourceInterface.prototype);
        Child.prototype.constructor = Child;
        return Child;
    }

    /* Спільна логіка джерел, що читають файл за адресою */
    function remoteSource(parser) {
        var Source = extend(function (options) {
            options = options || {};
            MediaSourceInterface.call(this, options.name);
            this.url = options.url;
        });

        Source.prototype.load = function (playData, done, fail) {
            var url = absUrl(typeof this.url === 'function' ? this.url(playData) : this.url);
            if (!url) return done([]);

            var defaults = { base: url, providerName: this.name };
            var xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = LOAD_TIMEOUT;
            xhr.onload = function () {
                if (xhr.status && (xhr.status < 200 || xhr.status >= 300)) return fail(new Error('HTTP ' + xhr.status));
                var nodes;
                try { nodes = parser(xhr.responseText, defaults); } catch (e) { return fail(e); }
                done(nodes);
            };
            xhr.onerror = function () { fail(new Error('немає з\'єднання')); };
            xhr.ontimeout = function () { fail(new Error('час очікування вичерпано')); };
            xhr.send();
        };

        return Source;
    }

    var JsonMediaSource = remoteSource(parseJson);
    var M3u8MediaSource = remoteSource(parseM3u8);
    var XmlMediaSource = remoteSource(parseXml);

    /* Назва групи для потоку, який уже грає: балансер із даних картки або адреса сервера */
    function currentProvider(playData) {
        if (playData.providerName) return playData.providerName;

        var activity = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
        var card = playData.card || (activity && activity.movie);
        var title = plain(playData.title);

        // перегляд зі сторінки «Онлайн»: джерело відоме з її запиту
        var list = catalogFor(playData);
        if (list && list.page) {
            for (var i = 0; i < list.sources.length; i++) if (list.sources[i].key === list.page.key) return sourceTitle(list.sources[i]);
        }

        // у фільмів онлайн-джерела пишуть у title свою назву («Uaflix»), у серіалів там номер серії
        if (card && card.title && !card.name && title && title !== plain(card.title)) return title;
        return hostOf(playData.url);
    }

    /* Озвучка потоку, який грає; у фільмів без озвучки Lampac підставляє назву фільму — її не беремо */
    function voiceLabel(playData) {
        var voice = plain(playData.voice_name);
        var activity = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
        var movie = activity && activity.movie || playData.card || {};
        if (!voice || /^неизвестно$/i.test(voice) || voice === plain(movie.title || movie.name)) return '';
        return shared.translate(voice);
    }

    /* Вузли, які вже є в даних відтворення: stream_nodes і quality */
    var PlayDataMediaSource = extend(function () {
        MediaSourceInterface.call(this, 'Дані плеєра');
    });

    PlayDataMediaSource.prototype.load = function (playData, done) {
        var nodes = toNodes(playData.stream_nodes);
        var quality = playData.quality;

        if (quality && typeof quality === 'object') {
            for (var name in quality) {
                var item = quality[name];
                var url = item && typeof item === 'object' ? item.url : item;
                if (typeof url !== 'string') continue; // посилання видається лише за запитом — лишаємо рідній кнопці

                var node = toNode({
                    streamUrl: url,
                    label: item && typeof item === 'object' && item.label || voiceLabel(playData),
                    resolution: name,
                    audioTrack: audioOf(playData)
                }, { providerName: currentProvider(playData) });
                if (node) nodes.push(node);
            }
        }
        done(nodes);
    };

    /* Чи всі якості з рідної кнопки Lampa потрапили в меню */
    function qualityCovered(playData) {
        var quality = playData && playData.quality;
        if (!quality || typeof quality !== 'object') return false;
        var names = Object.keys(quality);
        return names.length > 0 && names.every(function (name) {
            var item = quality[name];
            var url = item && typeof item === 'object' ? item.url : item;
            return typeof url === 'string' && isPlayable(absUrl(url));
        });
    }

    var sources = [new PlayDataMediaSource()];

    function register(source) {
        if (!source || typeof source.load !== 'function') throw new Error('StreamNodes: джерело має реалізувати MediaSourceInterface');
        if (sources.indexOf(source) < 0) sources.push(source);
        if (session) loadSource(session, source);
        return source;
    }

    function unregister(source) {
        var i = sources.indexOf(source);
        if (i > 0) sources.splice(i, 1);
    }

    /* ------------------------------------------------------------------ */
    /*  Сеанс відтворення                                                  */
    /* ------------------------------------------------------------------ */

    var session = null;

    function startSession(data) {
        endSession();
        if (!data || data.iptv || !data.url) return;

        session = { data: data, nodes: [], activeId: '', failed: {}, resume: 0, levels: {}, parent: null,
            catalog: catalogFor(data), search: null, subtitles: false, lazy: {}, origin: {}, media: null, requests: [], timers: [], rch: null, ticket: null,
            reserve: !!data.url_reserve, handoff: false, broken: false, wanted: '' };
        var own = session;
        own.media = snapshot(data);
        sources.slice().forEach(function (source) {
            if (session === own) loadSource(own, source);
        });
        // якостей у даних немає, зате є інші джерела: кнопка все одно потрібна
        if (session === own) {
            ensureCurrent(own);
            renderButton();
        }
    }

    function endSession() {
        if (session) {
            session.requests.splice(0).forEach(function (xhr) { xhr.abort(); });
            session.timers.forEach(clearTimeout);
        }
        session = null;
        menu.destroy();
        renderButton();
    }

    function loadSource(own, source) {
        var finished = false;

        function finish(nodes) {
            if (finished) return;
            finished = true;
            if (session === own) addNodes(own, nodes || []);
        }

        function fail(error) {
            if (!finished) console.log('StreamNodes', source.name, 'помилка:', error && error.message || error);
            finish([]);
        }

        try { source.load(own.data, finish, fail); } catch (e) { fail(e); }
    }

    function addNodes(own, nodes) {
        var added = false;

        nodes.forEach(function (node) {
            if (!own.origin[node.id] && !own.lazy[node.id]) own.origin[node.id] = own.media;
            // той самий потік того самого провайдера не показуємо двічі
            for (var i = 0; i < own.nodes.length; i++) {
                if (own.nodes[i].id === node.id) return;
                if (own.nodes[i].providerName === node.providerName && sameUrl(own.nodes[i].streamUrl, node.streamUrl)) return;
            }
            own.nodes.push(node);
            added = true;
        });
        if (!added) return;

        ensureCurrent(own);
        renderButton();
        menu.refresh();
    }

    /* Якості всередині HLS або DASH потоку Lampa повідомляє окремою подією вже після старту */
    function onLevels(e) {
        var own = session;
        if (!own || !e) return;

        var levels = Array.prototype.slice.call(e.levels || []);
        var quality = own.data.quality;
        if (quality && Object.keys(quality).length > 1) return; // тоді й сама Lampa показує передані якості

        clearLevels(own);
        if (levels.length > 1) {
            var parent = findNode(own, own.activeId) || currentNode(own);
            var provider = parent.id === '@current' ? currentProvider(own.data) : parent.providerName;
            var selected = '';
            own.parent = parent;
            own.nodes = own.nodes.filter(function (node) { return node.id !== parent.id; });

            levels.forEach(function (level, i) {
                var url = Array.isArray(level.url) ? level.url[0] : level.url;
                var speed = level.bitrate > 0 ? t('mbps', { n: (level.bitrate / 1000000).toFixed(1) }) : '';
                var name = resolutionRank(level.title) ? level.title : '';
                var node = new StreamNode('@level' + i + '|' + parent.id, provider, speed || formatOf(parent.streamUrl), absUrl(url || parent.streamUrl), name, parent.audioTrack);
                own.levels[node.id] = level;
                own.nodes.push(node);
                if (level.selected || (!selected && level.title === e.current)) selected = node.id;
            });
            own.activeId = selected || '@level0|' + parent.id;
        }
        renderButton();
        menu.refresh();
    }

    /* Прибирає якості попереднього потоку й повертає на їхнє місце сам потік */
    function clearLevels(own) {
        if (!own.parent) return;
        var parent = own.parent;
        own.nodes = own.nodes.filter(function (node) { return !own.levels[node.id]; });
        if (own.levels[own.activeId]) own.activeId = parent.id;
        own.nodes.push(parent);
        own.levels = {};
        own.parent = null;
    }

    function hasOwnUrls(levels) {
        return Object.keys(levels).every(function (id) { return !!levels[id].change_quality; });
    }

    function currentNode(own) {
        var url = absUrl(own.data.url);
        return new StreamNode('@current', own.catalog ? currentProvider(own.data) : t('current'), voiceLabel(own.data) || own.data.title || formatOf(url), url, '', audioOf(own.data));
    }

    /* Потік, з якого почалося відтворення, завжди є в меню, щоб до нього можна було повернутися */
    function ensureCurrent(own) {
        var active = findNode(own, own.activeId);
        if (active && active.id !== '@current') return;

        for (var i = 0; i < own.nodes.length; i++) {
            if (own.nodes[i].id !== '@current' && sameUrl(own.nodes[i].streamUrl, own.data.url)) {
                own.activeId = own.nodes[i].id;
                own.nodes = own.nodes.filter(function (node) { return node.id !== '@current'; });
                return;
            }
        }

        if (!active) {
            var current = currentNode(own);
            own.nodes.push(current);
            own.activeId = current.id;
        }
    }

    function findNode(own, id) {
        for (var i = 0; own && i < own.nodes.length; i++) if (own.nodes[i].id === id) return own.nodes[i];
        return null;
    }

    function nodeTitle(node) {
        return node.providerName + ' · ' + resolutionText(node.resolution);
    }

    /* Передає streamUrl у плеєр. Позиція, субтитри й дані картки зберігаються */
    function selectNode(node) {
        var own = session;
        if (!own || !node) return;
        if (node.id === own.activeId && !own.failed[node.id]) return;
        own.broken = false;
        own.ticket = null;
        if (own.lazy[node.id]) return resolveNode(own, node);

        var level = own.levels[node.id];
        if (level && !level.change_quality) {
            // програмний HLS/DASH перемикає якість на льоту, не перезапускаючи потік
            level.enabled = true;
            own.activeId = node.id;
            renderButton();
            Lampa.Noty.show(escapeHtml(t('switched', { name: nodeTitle(node) })));
            return;
        }
        // ідемо на інший вузол: якості без власних посилань живуть лише в старому потоці, тож прибираємо їх
        if (!level && !hasOwnUrls(own.levels)) clearLevels(own);

        keepPosition(own);
        // рядок іншого джерела, з якого вже дивилися: повертаємо і його субтитри та якості
        if (own.origin[node.id] && own.origin[node.id] !== own.media) {
            clearLevels(own);
            applyMedia(own, own.origin[node.id]);
            if (Lampa.PlayerPanel.quality) Lampa.PlayerPanel.quality(own.data.quality, node.streamUrl);
            own.subtitles = true;
        }

        delete own.data.url_reserve; // резервне посилання належало попередньому вузлу
        delete own.failed[node.id];
        own.reserve = false;
        play(own, node);
    }

    function play(own, node) {
        own.activeId = node.id;
        own.handoff = false;
        renderButton();

        // штатна подія Lampa: плеєр сам закриває старий потік і відкриває новий
        Lampa.PlayerPanel.listener.send('quality', { name: node.resolution || node.label, url: node.streamUrl });
        Lampa.Noty.show(escapeHtml(t('switched', { name: nodeTitle(node) })));
    }

    /* Якість змінили рідним меню Lampa (на телефоні: «Ще» → «Якість») — оновлюємо кнопку */
    function onNativeSwitch(e) {
        var own = session;
        if (!own || !e || !e.url) return;

        var active = findNode(own, own.activeId);
        if (active && sameUrl(active.streamUrl, e.url)) return;

        for (var i = 0; i < own.nodes.length; i++) {
            if (!sameUrl(own.nodes[i].streamUrl, e.url)) continue;
            own.activeId = own.nodes[i].id;
            own.resume = 0;
            renderButton();
            return;
        }
    }

    function escapeHtml(text) {
        return el('div', '', text).innerHTML;
    }

    function onVideoLoaded() {
        var own = session, video = Lampa.PlayerVideo.video();
        if (!own || !video) return;

        var active = findNode(own, own.activeId);
        if (active && own.failed[active.id]) {
            delete own.failed[active.id];
            renderButton();
            menu.refresh();
        }

        own.broken = false;
        if (own.handoff) { // Lampac сам перейшов на інше джерело: оновлюємо рядок, який грає
            own.handoff = false;
            if (!sameUrl(own.media.url, own.data.url)) {
                clearLevels(own);
                own.data.providerName = t('autoswitch');
                own.media = snapshot(own.data);
                rebase(own, '');
            }
        }
        if (own.subtitles) {
            own.subtitles = false;
            if (Lampa.Player.subtitles) Lampa.Player.subtitles(own.data.subtitles || []);
        }

        var position = own.resume;
        own.resume = 0;
        if (position > 1 && isFinite(video.duration) && position < video.duration && Math.abs(video.currentTime - position) > 2) {
            Lampa.PlayerVideo.to(position);
        }
    }

    function onVideoError(e) {
        var own = session;
        if (!own || !e || !e.fatal) return;
        if (own.reserve) { own.reserve = false; return; } // Lampa сама пробує резервне посилання
        if (own.data.error) own.handoff = true;
        if (own.nodes.length < 2 && !own.catalog) return;

        var node = findNode(own, own.activeId);
        if (!node || own.failed[node.id]) return;

        own.failed[node.id] = true;
        renderButton();
        menu.refresh();
        Lampa.Noty.show(escapeHtml(t('node_failed', { name: nodeTitle(node) })));
        if (!own.data.error) suggest(own); // для серій наступне джерело шукає сам Lampac
    }

    /* ------------------------------------------------------------------ */
    /*  Інші джерела Lampac                                                */
    /* ------------------------------------------------------------------ */

    /* Lampa повідомляє про кожну відповідь сервера. Зі сторінки «Онлайн» беремо вже готове:
     * перелік балансерів, параметри запиту і список озвучок поточного джерела. */
    var SOURCE_TIMEOUT = 25000; // мс на одне джерело разом з усіма його кроками
    var SOURCE_THREADS = 3;     // скільки джерел питаємо одночасно
    var catalog = null;

    function queryOf(url) {
        var out = {};
        (url.split('?')[1] || '').split('#')[0].split('&').forEach(function (pair) {
            var i = pair.indexOf('=');
            if (i > 0) out[pair.slice(0, i)] = pair.slice(i + 1); // значення лишаємо закодованими
        });
        return out;
    }

    function balancerOf(url) {
        var m = url.split('?')[0].match(/\/lite\/([^\/]+)/i);
        return m ? m[1].toLowerCase() : '';
    }

    function originOf(url) {
        var m = absUrl(url).match(/^https?:\/\/[^\/?#]+/i);
        return m ? m[0].toLowerCase() : '';
    }

    function onResponse(e) {
        var url = e && e.params && typeof e.params.url === 'string' ? e.params.url : '';
        var events = /\/lite\/events\?/i.test(url);
        if (!events && !/\/(lifeevents\?|lite\/)/i.test(url)) return;

        var data = e.data;
        if (events || /\/lifeevents\?/i.test(url)) {
            if (typeof data === 'string') try { data = JSON.parse(data); } catch (error) { return; }
            var query = queryOf(url);
            if (events) catalog = { id: query.id, origin: originOf(url), query: query, headers: e.params.headers || {}, sources: [], page: null };
            var list = Array.isArray(data) ? data : data && data.online;
            if (!catalog || catalog.id !== query.id || !Array.isArray(list)) return;

            catalog.sources = list.filter(function (item) {
                // адреса з ключами користувача йде лише на той самий сервер
                return item && typeof item.url === 'string' && item.show !== false && balancerOf(item.url) && originOf(item.url) === catalog.origin;
            }).map(function (item) {
                return { key: balancerOf(item.url), title: plain(item.name), url: item.url };
            });
            if (session && session.search) enqueue(session);
            else renderButton();
        } else if (catalog && typeof data === 'string' && /videos__(item|button)/.test(data) && originOf(url) === catalog.origin) {
            catalog.page = { key: balancerOf(url), html: data };
        }
    }

    /* Перелік стосується лише того фільму, з чиєї сторінки «Онлайн» почали перегляд */
    function catalogFor(playData) {
        if (!catalog || !playData || playData.iptv || playData.torrent_hash) return null;
        var activity = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
        var movie = activity && activity.movie;
        if (!movie || !/lampac|bwarch|online/i.test(activity.component || '')) return null;
        return encodeURIComponent(movie.id) === catalog.id ? catalog : null;
    }

    function requestUrl(own, url) {
        var have = queryOf(url), add = [];
        for (var name in own.catalog.query) {
            if (!(name in have) && !/^(life|memkey|seen|nws_id)$/.test(name)) add.push(name + '=' + own.catalog.query[name]);
        }
        var nws = Lampa.Storage.get('lampac_nws_id', '') || '';
        if (nws && !('nws_id' in have)) add.push('nws_id=' + encodeURIComponent(nws));
        return url + (add.length ? (url.indexOf('?') < 0 ? '?' : '&') + add.join('&') : '');
    }

    /* Запит до сервера Lampac; done(відповідь) або done(null) */
    function ask(own, url, json, done, repeated) {
        url = absUrl(url, own.catalog.origin + '/');
        if (session !== own || originOf(url) !== own.catalog.origin) return done(null);

        var xhr = new XMLHttpRequest();
        own.requests.push(xhr);
        function finish(value) {
            var i = own.requests.indexOf(xhr);
            if (i < 0) return;
            own.requests.splice(i, 1);
            if (session === own) done(value);
        }

        xhr.open('GET', requestUrl(own, url), true);
        xhr.timeout = SOURCE_TIMEOUT;
        for (var name in own.catalog.headers) xhr.setRequestHeader(name, own.catalog.headers[name]);
        xhr.onload = function () {
            var data = null;
            if (xhr.status >= 200 && xhr.status < 300) {
                try { data = JSON.parse(xhr.responseText); } catch (e) { data = json ? null : xhr.responseText; }
            }
            // джерело просить з'єднання через пристрій — його встановлює сам Lampac
            if (data && data.rch) return repeated ? finish(null) : connect(own, data, function () {
                if (own.requests.indexOf(xhr) < 0) return;
                own.requests.splice(own.requests.indexOf(xhr), 1);
                ask(own, url, json, done, true);
            }, function () { finish(null); });
            finish(data && data.accsdb ? null : data);
        };
        xhr.onerror = xhr.ontimeout = function () { finish(null); };
        xhr.send();
    }

    /* З'єднання спільне: поки воно встановлюється, решта джерел чекає в черзі */
    function connect(own, json, done, fail) {
        var activity = Lampa.Activity.active();
        var page = activity && activity.activity && activity.activity.component;
        if (!page || typeof page.rch !== 'function') return fail();
        if (own.rch === true) return done();
        if (own.rch) return own.rch.push(done);
        own.rch = [done];
        try {
            page.rch(json, function () {
                var waiting = own.rch;
                own.rch = true;
                if (session === own && Array.isArray(waiting)) waiting.forEach(function (call) { call(); });
            });
        } catch (e) { own.rch = null; fail(); }
    }

    function voiceKey(text) {
        return plain(text).toLowerCase();
    }

    function parseRows(html, selector) {
        var out = [];
        if (typeof html !== 'string') return out;
        var doc = new DOMParser().parseFromString(html, 'text/html'); // скрипти й картинки тут не виконуються
        Array.prototype.forEach.call(doc.querySelectorAll(selector + '[data-json]'), function (node) {
            var row;
            try { row = JSON.parse(node.getAttribute('data-json')); } catch (e) { return; }
            if (!row || typeof row.url !== 'string') return;
            row.text = plain(node.textContent);
            row.season = Number(node.getAttribute('s') || row.s) || 0;
            row.episode = Number(node.getAttribute('e') || row.e) || 0;
            row.active = node.classList.contains('active');
            out.push(row);
        });
        return out;
    }

    function isVideo(row) {
        return row.method === 'play' || row.method === 'call';
    }

    function episodeOf(own, html) {
        return parseRows(html, '.videos__item').filter(function (row) {
            return isVideo(row) && row.season === Number(own.data.season) && row.episode === Number(own.data.episode);
        })[0] || null;
    }

    function sourceTitle(source) {
        return shared.source(source.title) || source.key;
    }

    /* Рядок меню, посилання якого беремо лише після вибору */
    function addLazy(own, source, voice, row, out) {
        var best = row.maxquality || Object.keys(row.quality || {})[0] || '';
        var text = voice + ' ' + (row.text || '') + ' ' + (row.details || '');
        var cam = shared.cam(text);
        var quality = shared.quality(String(best)) || shared.quality(text) || (cam ? '' : shared.quality(source.title));
        var langs = shared.voice(voice, sourceTitle(source)).join(', ');
        var label = shared.translate(voice) || t('no_voice');
        if (cam && !shared.cam(voice)) label += ' · ' + cam; // про екранку попереджаємо і тут
        var id = '@src|' + source.key + '|' + voiceKey(voice) + '|' + row.url;
        var node = new StreamNode(id, sourceTitle(source), label, absUrl(row.url, own.catalog.origin + '/'), quality, langs);
        if (!isPlayable(node.streamUrl)) return;
        own.lazy[id] = { source: source, voice: voice, row: row };
        out.push(node);
    }

    /* Відповідь джерела → рядки меню: у фільму це озвучки, у серіалу — озвучки потрібної серії */
    function rowsToNodes(own, source, html, current) {
        var out = [];
        var playing = current ? voiceKey(own.data.voice_name) : null;
        var buttons = parseRows(html, '.videos__button');

        if (own.data.season) {
            var episode = episodeOf(own, html);
            if (!buttons.length && episode) buttons = [{ text: plain(episode.voice_name || episode.details), active: true }];
            buttons.forEach(function (button) {
                if (playing !== null && (button.active || voiceKey(button.text) === playing)) return;
                if (button.active && !episode) return; // цієї серії в озвучці немає
                addLazy(own, source, button.text, button.active ? episode : { method: 'voice', url: button.url }, out);
            });
            return out;
        }

        parseRows(html, '.videos__item').filter(isVideo).forEach(function (row) {
            var name = plain(row.translate || row.voice_name || row.text);
            if (row.episode) return; // серія без номера в плеєрі: не вгадуємо
            if (/^\d{3,4}p?$/.test(name) || /^(по умолчанию|за замовчуванням)$/i.test(name)) name = plain(row.voice_name || row.details);
            if (playing !== null && (voiceKey(name) === playing || voiceKey(row.text) === playing || sameUrl(row.url, own.data.url))) return;
            addLazy(own, source, name, row, out);
        });
        return out;
    }

    function searchSource(own, source, done) {
        var finished = false;
        function finish(nodes) {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            done(nodes);
        }
        var timer = setTimeout(function () { finish([]); }, SOURCE_TIMEOUT);
        own.timers.push(timer);

        ask(own, source.url, false, function (html) {
            var seasons = !own.data.season ? [] : parseRows(html, '.videos__item').filter(function (row) {
                return row.method === 'link' && !row.similar;
            });
            if (!seasons.length || episodeOf(own, html)) return finish(rowsToNodes(own, source, html, false));

            var number = Number(own.data.season);
            var season = seasons.filter(function (row) {
                return Number(row.id) === number || row.season === number || Number((row.text.match(/\d+/) || [])[0]) === number;
            })[0];
            if (!season) return finish([]);
            ask(own, season.url, false, function (page) { finish(rowsToNodes(own, source, page, false)); });
        });
    }

    /* Пошук починається, лише коли меню відкрили */
    function startSearch(own) {
        if (own.search || !own.catalog) return;
        own.search = { asked: {}, queue: [], active: 0, total: 0, done: 0 };

        var page = own.catalog.page;
        if (page) {
            own.search.asked[page.key] = true;
            var source = own.catalog.sources.filter(function (item) { return item.key === page.key; })[0] || { key: page.key, title: page.key };
            addNodes(own, rowsToNodes(own, source, page.html, true)); // уже завантажено — без запиту
        }
        enqueue(own);
    }

    function enqueue(own) {
        own.catalog.sources.forEach(function (source) {
            if (own.search.asked[source.key]) return;
            own.search.asked[source.key] = true;
            own.search.queue.push(source);
            own.search.total++;
        });
        pump(own);
    }

    function pump(own) {
        var search = own.search;
        function next(source) {
            search.active++;
            searchSource(own, source, function (nodes) {
                if (session !== own) return;
                search.active--;
                search.done++;
                addNodes(own, nodes);
                pump(own);
            });
        }
        while (search.active < SOURCE_THREADS && search.queue.length) next(search.queue.shift());
        menu.status();
    }

    function searching(own) {
        return !!own.search && own.search.done < own.search.total;
    }

    var MEDIA = ['url', 'quality', 'headers', 'segments', 'subtitles', 'subtitles_call', 'hls_manifest_timeout', 'url_reserve', 'voice_name', 'providerName'];

    function snapshot(data) {
        var out = {};
        MEDIA.forEach(function (name) { out[name] = data[name]; });
        return out;
    }

    function applyMedia(own, media) {
        MEDIA.forEach(function (name) {
            if (media[name] === undefined) delete own.data[name];
            else own.data[name] = media[name];
        });
        own.media = media;
    }

    /* Посилання на потік беремо для вибраного рядка; старе відео тим часом грає далі */
    function resolveNode(own, node) {
        var lazy = own.lazy[node.id], ticket = own.ticket = {};
        Lampa.Noty.show(escapeHtml(t('opening', { name: nodeTitle(node) })));

        function ready(media) {
            if (session !== own || own.ticket !== ticket) return; // тим часом вибрали інше
            own.ticket = null;
            var url = media && typeof media.url === 'string' ? media.url : '';
            if (!isPlayable(absUrl(url, own.catalog.origin + '/'))) {
                own.failed[node.id] = true;
                menu.refresh();
                Lampa.Noty.show(escapeHtml(t('node_failed', { name: nodeTitle(node) })));
                return;
            }

            var links = url.split(' or '), quality = {}, chosen = absUrl(links[0], own.catalog.origin + '/'), reserve = links[1];
            Object.keys(media.quality || {}).forEach(function (name) {
                var item = media.quality[name];
                if (typeof item !== 'string') return;
                quality[name] = absUrl(item.split(' or ')[0], own.catalog.origin + '/');
                if (parseInt(name, 10) === Number(Lampa.Storage.field('video_quality_default'))) {
                    chosen = quality[name];
                    reserve = item.split(' or ')[1];
                }
            });

            keepPosition(own);
            clearLevels(own);
            own.nodes = own.nodes.filter(function (item) { return item.id !== node.id; });
            delete own.failed[node.id];
            applyMedia(own, {
                url: chosen, quality: Object.keys(quality).length ? quality : undefined, headers: media.headers, segments: media.segments,
                subtitles: media.subtitles, subtitles_call: media.subtitles_call, hls_manifest_timeout: media.hls_manifest_timeout,
                url_reserve: reserve, voice_name: lazy.voice || undefined, providerName: node.providerName
            });
            rebase(own, node.resolution);
            own.reserve = !!reserve;
            own.subtitles = true;
            play(own, findNode(own, own.activeId) || node);
        }

        function open(row) {
            if (!row) return ready(null);
            if (row.method === 'play') return ready(row);
            if (row.method === 'call') return ask(own, row.url, true, function (json) {
                if (json && !json.quality) json.quality = row.quality;
                ready(json);
            });
            ask(own, row.url, false, function (html) { open(episodeOf(own, html)); }); // інша озвучка серіалу
        }
        own.timers.push(setTimeout(function () { ready(null); }, SOURCE_TIMEOUT * 2));
        open(lazy.row);
    }

    /* Дані плеєра змінилися: перебудовуємо рядки потоку, який тепер грає */
    function rebase(own, resolution) {
        own.activeId = '';
        new PlayDataMediaSource().load(own.data, function (nodes) {
            if (!nodes.length) nodes = [new StreamNode('@now|' + own.data.url, currentProvider(own.data), voiceLabel(own.data) || formatOf(own.data.url), own.data.url, resolution, audioOf(own.data))];
            nodes.forEach(function (node) { own.origin[node.id] = own.media; });
            addNodes(own, nodes);
            ensureCurrent(own);
        });
        if (Lampa.PlayerPanel.quality) Lampa.PlayerPanel.quality(own.data.quality, own.data.url);
    }

    function keepPosition(own) {
        // якщо попередній вузол не встиг завантажитися, тримаємо позицію, збережену раніше
        var video = Lampa.PlayerVideo.video();
        if (video && isFinite(video.duration) && video.currentTime > 0) own.resume = video.currentTime;
    }

    /* Потік не грає: відкриваємо меню на джерелі з тією ж озвучкою */
    function suggest(own) {
        if (!own.catalog) return;
        own.wanted = voiceKey(own.data.voice_name) || '\n';
        own.broken = true;
        if (menu.root) menu.status();
        else menu.open();
    }

    /* ------------------------------------------------------------------ */
    /*  Іконки                                                             */
    /* ------------------------------------------------------------------ */

    var ICON = {
        nodes: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="6.5" rx="2" stroke="currentColor" stroke-width="2"/><rect x="3" y="13.5" width="18" height="6.5" rx="2" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="7.25" r="1.2" fill="currentColor"/><circle cx="7" cy="16.75" r="1.2" fill="currentColor"/><path d="M11 7.25h6M11 16.75h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        bolt:  '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M13.4 3.5L6 13.4h4.8l-1 7.1L17.4 10h-5z" fill="currentColor"/></svg>',
        play:  '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 5.8v12.4L18.6 12z" fill="currentColor"/></svg>',
        fail:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 7.5l9 9M16.5 7.5l-9 9" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
    };

    var FLAG = shared.flags;

    /* ------------------------------------------------------------------ */
    /*  Єдина кнопка у плеєрі                                              */
    /* ------------------------------------------------------------------ */

    var button = null, buttonText = null;

    function createButton() {
        if (button) return;
        var panel = Lampa.PlayerPanel.render()[0];

        button = el('div', 'player-panel__stream-nodes button selector hide');
        button.appendChild(icon('sn-button__icon', ICON.nodes));
        buttonText = el('span', 'sn-button__text');
        button.appendChild(buttonText);
        button.appendChild(el('div', 'tooltip', t('button')));
        $(button).on('hover:enter', function () { menu.open(); });

        var native = panel.querySelector('.player-panel__quality');
        if (native) native.parentNode.insertBefore(button, native);
        else (panel.querySelector('.player-panel__right') || panel).appendChild(button);
    }

    function renderButton() {
        if (!button) return;
        var visible = !!session && (session.nodes.length > 1 || (!!session.catalog && session.nodes.length > 0 && (session.catalog.sources.length > 1 || !!session.catalog.page)));
        var panel = Lampa.PlayerPanel.render()[0];

        button.classList.toggle('hide', !visible);
        // рідна кнопка якості лишається, тільки якщо частину її пунктів неможливо показати в нашому меню
        panel.classList.toggle('sn-replace-quality', visible && (!session.data.quality || qualityCovered(session.data)));
        if (!visible) return;

        var node = findNode(session, session.activeId);
        var parts = [];
        if (node) {
            if (resolutionRank(node.resolution)) parts.push(resolutionText(node.resolution));
            parts = parts.concat(audioList(node.audioTrack).slice(0, 1));
        }
        buttonText.textContent = parts.join(' · ') || t('button');
        button.classList.toggle('sn-button--failed', !!node && !!session.failed[node.id]);
    }

    /* ------------------------------------------------------------------ */
    /*  Меню вузлів                                                        */
    /* ------------------------------------------------------------------ */

    var menu = {
        root: null,
        scroll: null,
        rows: [],
        index: 0,
        opener: '',
        entry: null,

        open: function () {
            if (menu.root || !session || !session.nodes.length) return;

            menu.opener = Lampa.Controller.enabled().name;
            menu.build();
            menu.fill(menu.wantedId() || session.activeId);
            document.body.appendChild(menu.root);
            Lampa.Player.render().addClass('sn-player-dim'); // щоб панель плеєра не просвічувала

            Lampa.Controller.add(CONTROLLER, {
                toggle: function () {
                    Lampa.Controller.collectionSet(menu.root);
                    menu.focus(menu.index);
                },
                up: function () { session.wanted = ''; menu.focus(menu.index - 1); },
                down: function () { session.wanted = ''; menu.focus(menu.index + 1); },
                left: function () {},
                right: function () {},
                playpause: function () { Lampa.PlayerVideo.playpause(); },
                back: menu.close
            });

            // реєструємо вікно, щоб потрійне «Назад» у Lampa теж його закривало
            if (Lampa.Controller.windowOpen) {
                menu.entry = Lampa.Controller.windowOpen(CONTROLLER, function () { return !!menu.root; });
            }
            Lampa.Controller.toggle(CONTROLLER);
            startSearch(session);
            menu.status();
        },

        build: function () {
            var root = el('div', 'sn-menu');
            var head = el('div', 'sn-menu__head');
            var titles = el('div', 'sn-menu__titles');
            titles.appendChild(el('div', 'sn-menu__title', t('title')));
            var film = menu.film();
            if (film) titles.appendChild(el('div', 'sn-menu__film', film));
            titles.appendChild(el('div', 'sn-menu__status'));
            head.appendChild(titles);

            var close = icon('sn-menu__close', ICON.close);
            close.setAttribute('aria-label', t('close'));
            close.addEventListener('click', function () { menu.close(); });
            head.appendChild(close);

            menu.scroll = new Lampa.Scroll({ over: true, nopadding: true });
            menu.scroll.render(true).classList.add('sn-menu__list');

            var foot = el('div', 'sn-menu__foot');
            [['OK', 'hint_ok'], ['↩', 'hint_back']].forEach(function (hint) {
                var item = el('span', 'sn-menu__hint');
                item.appendChild(el('b', '', hint[0]));
                item.appendChild(el('span', '', t(hint[1])));
                foot.appendChild(item);
            });
            foot.appendChild(el('span', 'sn-menu__count'));

            root.appendChild(head);
            root.appendChild(menu.scroll.render(true));
            root.appendChild(foot);
            menu.root = root;
        },

        fill: function (focusId) {
            menu.scroll.clear();
            menu.rows = [];
            menu.index = 0;

            menu.sorted().forEach(function (node) {
                var row = menu.row(node, menu.rows.length);
                if (node.id === focusId) menu.index = menu.rows.length;
                menu.rows.push({ id: node.id, el: row });
                menu.scroll.append(row);
            });
        },

        /* Одна таблиця: спершу якість, далі мова, потім провайдер */
        sorted: function () {
            return session.nodes.slice().sort(function (a, b) {
                return compareNodes(a, b) || compareText(a.providerName, b.providerName);
            });
        },

        row: function (node, index) {
            var active = node.id === session.activeId;
            var failed = !!session.failed[node.id];
            var row = el('div', 'sn-row selector' + (active ? ' sn-row--active' : '') + (failed ? ' sn-row--failed' : ''));

            row.appendChild(icon('sn-row__state', failed ? ICON.fail : active ? ICON.play : ICON.bolt));
            row.appendChild(el('span', 'sn-row__res', resolutionText(node.resolution)));
            row.appendChild(el('span', 'sn-row__label', node.label || formatOf(node.streamUrl) || node.providerName));

            var audio = el('span', 'sn-row__audio');
            audioList(node.audioTrack).forEach(function (name) {
                var flag = FLAG[name] ? icon('sn-row__flag', FLAG[name]) : el('span', 'sn-row__lang', name);
                flag.setAttribute('title', name);
                audio.appendChild(flag);
            });
            row.appendChild(audio);
            row.appendChild(el('span', 'sn-row__note', failed ? t('failed') : active ? t('playing') : ''));
            row.appendChild(el('span', 'sn-row__provider', node.providerName));

            $(row).on('hover:focus hover:hover hover:touch', function (e) {
                menu.index = index;
                menu.count();
                if (e.type === 'hover:focus' || e.namespace === 'focus') menu.scroll.update(row, true);
            }).on('hover:enter', function () {
                menu.close();
                selectNode(node);
            });
            return row;
        },

        focus: function (index) {
            if (!menu.root || !menu.rows.length) return;
            index = Math.max(0, Math.min(menu.rows.length - 1, index));
            menu.index = index;
            Lampa.Controller.collectionFocus(menu.rows[index].el, menu.root);
            menu.count();
        },

        count: function () {
            if (menu.root) menu.root.querySelector('.sn-menu__count').textContent = (menu.index + 1) + ' / ' + menu.rows.length;
        },

        /* На сторінці «Онлайн» title — це озвучка, тому назву беремо з картки */
        film: function () {
            var data = session.data, movie = session.catalog && Lampa.Activity.active().movie;
            if (!movie) return plain(data.title);
            return plain(movie.name || movie.title) + (data.season ? ' · ' + t('episode', { s: data.season, e: data.episode }) : '');
        },

        /* Рядок під назвою: хід пошуку або пояснення, чому меню відкрилося само */
        status: function () {
            var own = session;
            if (!menu.root || !own) return;
            var node = menu.root.querySelector('.sn-menu__status');
            var search = own.search;
            var text = searching(own) ? t('searching', { done: search.done, total: search.total })
                : search && !Object.keys(own.lazy).length ? t('nothing') : '';
            node.textContent = (own.broken ? t('broken') + (text ? ' · ' : '') : '') + text;
            node.classList.toggle('sn-menu__status--broken', own.broken);
        },

        /* Після збою фокус стає на робочий рядок із тією ж озвучкою, щойно такий знайдеться */
        wantedId: function () {
            var own = session, found = '';
            if (!own.wanted) return '';
            menu.sorted().forEach(function (node) {
                var from = own.lazy[node.id] || own.origin[node.id];
                if (found || !from || from === own.media || own.failed[node.id]) return;
                if (voiceKey(from.source ? from.voice : from.voice_name) === own.wanted) found = node.id;
            });
            if (found) own.wanted = '';
            return found;
        },

        /* Нові вузли надійшли, поки меню відкрите: перемальовуємо, фокус лишається на місці */
        refresh: function () {
            if (!menu.root || !session) return;
            var current = menu.rows[menu.index];
            menu.fill(menu.wantedId() || (current ? current.id : session.activeId));
            menu.status();
            if (Lampa.Controller.enabled().name === CONTROLLER) {
                Lampa.Controller.collectionSet(menu.root);
                menu.focus(menu.index);
            }
        },

        /* Прибирає меню з екрана, не чіпаючи керування */
        destroy: function () {
            if (!menu.root) return;
            var root = menu.root, entry = menu.entry;
            menu.root = menu.entry = null;
            menu.rows = [];
            menu.scroll.destroy();
            menu.scroll = null;
            if (root.parentNode) root.parentNode.removeChild(root);
            Lampa.Player.render().removeClass('sn-player-dim');
            if (entry && Lampa.Controller.windowClose) Lampa.Controller.windowClose(entry, true);
        },

        /* Закриває меню й повертає керування туди, звідки його відкрили */
        close: function () {
            if (!menu.root) return;
            var opener = menu.opener;
            menu.destroy();

            if (opener === 'player_panel') {
                Lampa.PlayerPanel.toggle(); // панель могла сховатися, поки меню було відкрите
                Lampa.Controller.collectionFocus(button, Lampa.PlayerPanel.render());
            } else Lampa.Controller.toggle(opener || 'player');
        }
    };

    /* ------------------------------------------------------------------ */
    /*  Стилі                                                              */
    /* ------------------------------------------------------------------ */

    var CSS = [
        '.player-panel .player-panel__stream-nodes{width:auto;padding:0 1.1em;border-radius:5em;white-space:nowrap}',
        '.sn-button__icon{display:flex;flex-shrink:0}',
        '.sn-button__text{margin-left:.55em;font-weight:600}',
        '.sn-button--failed .sn-button__icon{color:#ff5a5f}',
        '.sn-replace-quality .player-panel__quality{display:none !important}',

        '.sn-menu{position:fixed;top:0;left:0;right:0;bottom:0;z-index:54;display:flex;flex-direction:column;box-sizing:border-box;padding:2.2em 3em 1.6em;color:#fff;background:rgba(14,14,16,.86)}',
        '.sn-menu__head{display:flex;align-items:flex-start;flex-shrink:0;padding-bottom:1em}',
        '.sn-menu__titles{flex:1 1 auto;min-width:0}',
        '.sn-menu__title{font-size:2em;font-weight:600;line-height:1.2}',
        '.sn-menu__film{margin-top:.25em;font-size:1.2em;line-height:1.5;color:rgba(255,255,255,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.sn-menu__status{min-height:1.5em;margin-top:.15em;font-size:1.05em;line-height:1.5;color:#ffd24a}',
        '.sn-menu__status--broken{color:#ff8a65}',
        '.sn-menu__close{display:none;flex-shrink:0;padding:.6em;margin:-.3em -.6em 0 .6em;cursor:pointer}',
        '.sn-menu__close svg{width:1.8em;height:1.8em}',
        'body.true--mobile .sn-menu__close{display:block}',
        '.sn-menu__list{flex:1 1 auto;min-height:0;height:auto !important}',
        '.sn-player-dim .player-panel,.sn-player-dim .player-info{visibility:hidden}',

        '.sn-row{display:flex;align-items:center;box-sizing:border-box;min-height:3.4em;padding:.4em 1em;border-radius:.4em;cursor:pointer}',
        '.sn-row > *{flex-shrink:0}',
        '.sn-row__state{display:flex;align-items:center;justify-content:center;width:1.9em;height:1.9em;border-radius:50%;color:#fff;background:#2fb457}',
        '.sn-row__state svg{width:1.3em;height:1.3em}',
        '.sn-row--active .sn-row__state{color:#10131a;background:#fff}',
        '.sn-row--failed .sn-row__state{color:#fff;background:#d23b40}',
        '.sn-row__res{box-sizing:border-box;min-width:3.6em;margin-left:.9em;padding:.3em .5em;border-radius:.3em;text-align:center;font-size:1.15em;font-weight:700;background:rgba(0,0,0,.45)}',
        '.sn-row > .sn-row__label{flex:1 1 0;min-width:0;margin:0 1em;font-size:1.25em;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.sn-row__audio{display:flex;align-items:center;min-width:7em}',
        '.sn-row__flag{display:flex;margin-right:.45em;overflow:hidden;border-radius:.15em}',
        '.sn-row__flag svg{display:block;width:2em;height:1.35em}',
        '.sn-row__lang{margin-right:.5em;font-size:1.05em;font-weight:600}',
        '.sn-row__note{min-width:9em;text-align:right;font-size:1.05em;color:rgba(255,255,255,.7)}',
        '.sn-row__provider{box-sizing:border-box;width:13em;padding-left:1.6em;font-size:1.05em;line-height:1.5;color:rgba(255,255,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.sn-row.focus .sn-row__provider{color:#fff}',
        '.sn-row.focus{background:#2c4fc0}',
        '.sn-row.focus .sn-row__note{color:#fff}',

        '.sn-menu__foot{display:flex;align-items:center;flex-shrink:0;padding-top:1em;font-size:1.1em;color:rgba(255,255,255,.7)}',
        '.sn-menu__hint{display:flex;align-items:center;margin-right:2em}',
        '.sn-menu__hint b{margin-right:.6em;padding:.15em .5em;border-radius:.25em;font-weight:600;color:#fff;background:rgba(255,255,255,.2)}',
        '.sn-menu__count{margin-left:auto}',
        'body.true--mobile .sn-menu__hint{display:none}',

        '@media screen and (max-width:580px){',
        '.sn-menu{padding:1.4em 1em 1em}',
        '.sn-menu__title{font-size:1.6em}',
        '.sn-row{padding:.4em .6em}',
        '.sn-row > .sn-row__label{margin:0 .7em}',
        '.sn-row__audio{min-width:0}',
        '.sn-row__note{display:none}',
        '.sn-row__provider{width:7em;padding-left:.8em;font-size:.95em}',
        '}'
    ].join('\n');

    function injectCss() {
        if (document.getElementById('sn-style')) return;
        var style = document.createElement('style');
        style.id = 'sn-style';
        style.textContent = CSS;
        document.head.appendChild(style);
    }

    /* ------------------------------------------------------------------ */
    /*  Старт                                                              */
    /* ------------------------------------------------------------------ */

    window.StreamNodes = {
        version: VERSION,
        StreamNode: StreamNode,
        MediaSourceInterface: MediaSourceInterface,
        JsonMediaSource: JsonMediaSource,
        M3u8MediaSource: M3u8MediaSource,
        XmlMediaSource: XmlMediaSource,
        register: register,
        unregister: unregister,
        group: groupNodes
    };

    function start() {
        injectCss();
        createButton();

        Lampa.Listener.follow('request_secuses', onResponse);
        Lampa.Player.listener.follow('start', startSession);
        // якщо інший плагін зламав обробку «start», сеанс почнеться на «ready»
        Lampa.Player.listener.follow('ready', function (data) {
            if (!session || session.data !== data) startSession(data);
        });
        Lampa.Player.listener.follow('destroy', endSession);
        Lampa.PlayerPanel.listener.follow('quality', onNativeSwitch);
        Lampa.PlayerVideo.listener.follow('levels', onLevels);
        Lampa.PlayerVideo.listener.follow('loadeddata', onVideoLoaded);
        Lampa.PlayerVideo.listener.follow('error', onVideoError);

        // плагін могли завантажити вже під час перегляду — підхоплюємо відео, що грає
        if (Lampa.Player.opened && Lampa.Player.opened()) startSession(Lampa.Player.playdata());

        console.log('Джерела трансляції', VERSION, 'завантажено');
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
