/*!
 * Каганець: онлайн-таблиця 1.0.3
 *
 * Сторінка «Онлайн» картками: озвучка з прапорцями, назва, якість, звук, перегляд, джерело.
 * Основа — режим «Всі»: в одній таблиці рядки всіх джерел, які дає сервер Lampac.
 * Усі плашки намальовано стилями, жодних картинок із мережі.
 *
 * Встановлення: Налаштування → Розширення → Додати плагін → URL до цього файлу.
 */

(function () {
    'use strict';

    if (window.lampa_online_table_plugin) return;
    window.lampa_online_table_plugin = true;

    var VERSION = '1.0.3';
    var RX_COMPONENT = /lampac|bwarch|online/i;

    var UA = {
        upto:   'до ',
        mbit:   ' Мбіт/с',
        auto:   'Авто',
        ok:     'Дивитися',
        back:   'Назад',
        watch:  'Дивитися (OK)',
        hold:   'Утримуйте OK',
        info:   'Інформація',
        subs:   'субтитри',
        nolang: 'Мова не вказана',
        maybe:  'ймовірно',
        dub:    'Дубляж',
        orig:   'Оригінал',
        torrent: 'Торент',
        online: 'Онлайн',
        quality: 'Якість',
        picture: 'Колір',
        audio:  'Звук',
        codec:  'Відео',
        open:   'Відкрити',
        facts:  { voice: 'Озвучка', tracks: 'Доріжки', quality: 'Якість', size: 'Розмір', seeds: 'Роздають', rate: 'Бітрейт', from: 'Джерело', same: 'Те саме є в' },
        hour:   ' г ',
        min:    ' хв',
        left:   'лишилось ',
        done:   'переглянуто',
        seeds:  'сіди ',
        sound:  'Звук TS',
        voice:  'Озвучку не вказано',
        other:  'Те саме в іншому джерелі',
        next:   '{from} не відповідає, пробую {to}',
        all:    'Всі',
        from:   'Джерело',
        sort:   'Сортувати',
        orders: { quality: 'За якістю', lang: 'За мовою', source: 'За джерелом', size: 'За розміром', seeds: 'За сідами', episode: 'За серіями' },
        search: 'Шукаю в інших джерелах: {done} з {total}'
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
        back:   '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 6L4.5 10.5 9 15M5 10.5h9.5a4.5 4.5 0 0 1 0 9H11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        globe:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" stroke="currentColor" stroke-width="1.8"/></svg>',
        magnet: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 4v8a5 5 0 0 0 10 0V4M5 8h4M15 8h4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
        play:   '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 5.5L18.5 12l-10 6.5z" fill="currentColor"/></svg>',
        crown:  '<svg viewBox="0 0 20 16" xmlns="http://www.w3.org/2000/svg"><path d="M1 2l5 5 4-6 4 6 5-5-2 13H3z" fill="#ffc72c"/></svg>',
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

    /* ---------------- плашки якості й формату ---------------- */

    /* Чорний верх із цифрою, кольоровий низ із підписом: кожна якість має свій колір */
    var PLATE = {
        '4K': ['4K', 'Ultra HD', '4k'], '2K': ['2K', 'Quad HD', '2k'], FHD: ['1080p', 'Full HD', 'fhd'], HD: ['720p', 'HD', 'hd'],
        TS: ['TS', 'екранка', 'cam'], TC: ['TC', 'екранка', 'cam'], CAM: ['CAM', 'екранка', 'cam']
    };

    function plateNode(top, bar, look) {
        var node = el('span', 'ot-plate ot-plate--' + look);
        node.appendChild(el('b', '', top));
        node.appendChild(el('span', '', bar));
        return node;
    }

    function plate(size) {
        var look = PLATE[size] || (size ? ['SD', size, 'sd'] : [UA.auto, UA.quality, 'sd']);
        return plateNode(look[0], look[1], look[2]);
    }

    /* Такі самі плашки для формату, звуку й кодека: напис, підпис, колір */
    var TECH = {
        'Dolby Vision': ['Dolby', 'Vision', 'dv'], 'HDR10+': ['HDR10+', UA.picture, 'hdrp'], HDR10: ['HDR10', UA.picture, 'hdrx'], HDR: ['HDR', UA.picture, 'hdr'], SDR: ['SDR', UA.picture, 'sd'],
        HEVC: ['HEVC', 'H.265', 'hevc'], AVC: ['AVC', 'H.264', 'avc'], AV1: ['AV1', UA.codec, 'hevc'], VP9: ['VP9', UA.codec, 'avc']
    };
    var SOUND_LOOK = { AAC: 'aac', Opus: 'aac', AC3: 'dd', 'DD+': 'dd', Atmos: 'atmos', TrueHD: 'atmos', DTS: 'dts', 'DTS-HD': 'dts' };

    function techPlate(mark) {
        var look = TECH[mark.name], m;
        if (mark.kind === 'cam') look = ['TS', UA.audio, 'cam'];
        else if (mark.kind === 'sound') {
            m = mark.name.match(/^(.*?) ?([257]\.[01])?$/); // «DD+ 5.1» → назва і канали
            look = [m[1] || m[2], m[1] && m[2] || UA.audio, SOUND_LOOK[m[1]] || 'dd'];
        } else if (!look && (m = mark.name.match(/^(\d+) fps$/))) look = [m[1], 'fps', 'fps'];
        var node = look ? plateNode(look[0], look[1], look[2]) : plateNode(mark.name, UA.codec, 'sd');
        node.classList.add('ot-plate--tech');
        node.setAttribute('title', mark.name);
        return node;
    }

    /* Формат зображення, звук і кодек — лише те, що прямо написано в рядку чи в потоці */
    function techOf(text, tags) {
        var out = [], m;
        function add(kind, name) { out.push({ kind: kind, name: name }); }

        if (/dolby ?vision|\bdv\b/i.test(text)) add('hdr', 'Dolby Vision');
        else if (/hdr10\+/i.test(text)) add('hdr', 'HDR10+');
        else if (/\bhdr10\b/i.test(text)) add('hdr', 'HDR10');
        else if (/\bhdr\b/i.test(text)) add('hdr', 'HDR');
        else if (/\bsdr\b/i.test(text)) add('hdr', 'SDR');

        var aac = tags.filter(function (tag) { return /^(aac|opus)/i.test(tag); })[0];
        var sound = /atmos/i.test(text) ? 'Atmos' : /true-?hd/i.test(text) ? 'TrueHD' : /dts-?(hd|x)/i.test(text) ? 'DTS-HD' : /\bdts\b/i.test(text) ? 'DTS'
            : /\b(ddp|dd\+|e-?ac-?3)/i.test(text) ? 'DD+' : /\b(ac-?3|dd(?=[ .]?\d))/i.test(text) ? 'AC3' : aac ? aac : /\baac/i.test(text) ? 'AAC' : '';
        m = text.match(/(?:^|[^\d.])([257]\.[01])(?![\d.]| ?[GMГМ][BБ])/i);
        if (m && sound.indexOf(m[1]) < 0) sound = (sound ? sound + ' ' : '') + m[1];
        if (sound) add('sound', sound);

        if (/\b(hevc|[hx]\.?265)\b/i.test(text)) add('hevc', 'HEVC');
        else if (/\b(avc|[hx]\.?264)\b/i.test(text)) add('avc', 'AVC');
        tags.forEach(function (tag) { if (tag !== aac) add(/fps/.test(tag) ? 'hdr' : 'avc', tag); });
        return out;
    }

    /* Ці слова вже стоять позначками — удруге не пишемо */
    var RX_TECH = /dolby ?vision|\bdv\b|hdr10\+?|\b[hs]dr\b|(dolby ?)?atmos|dolby ?digital( ?plus)?|true-?hd|\bdts(-?(hd|x))?\b|\b(ddp|dd\+|e-?ac-?3|ac-?3|aac)\b|\b(hevc|avc|[hx]\.?26[45])\b|(^|[^\d.])[257]\.[01](?![\d.]| ?[GMГМ][BБ])|\b(2160|1440|1080|720|576|540|480|360|240)[pi]\b/gi;

    var RESOLUTION = { '4K': '2160p', '2K': '1440p', FHD: '1080p', HD: '720p' };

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

    /* Найвища якість із набору посилань {'720p': …, '1080p': …} */
    function bestOf(map) {
        return Object.keys(map && typeof map === 'object' ? map : {}).filter(qualityOf).sort(function (a, b) { return heightOf(b) - heightOf(a); })[0] || '';
    }

    function heightOf(text) {
        var size = qualityOf(String(text));
        return parseInt(RESOLUTION[size] || size, 10) || 0;
    }

    /* Найвища роздільність зі списку потоків .m3u8. Рахуємо за шириною: широкоекранне 1920x800 — це теж 1080p */
    function playlistQuality(text) {
        var best = 0;
        String(text).split('\n').forEach(function (line) {
            if (line.indexOf('#EXT-X-STREAM-INF') !== 0) return;
            var m = line.match(/RESOLUTION=(\d+)x(\d+)/i), name = line.match(/NAME="([^"]*)"/i);
            var height = 0;
            if (m) [[3200, 2160], [2200, 1440], [1700, 1080], [1100, 720], [800, 480], [1, 360]].some(function (step) {
                if (Math.max(+m[1], Math.round(m[2] * 16 / 9)) < step[0]) return false;
                height = step[1];
                return true;
            });
            best = Math.max(best, height || (name ? heightOf(name[1]) : 0));
        });
        return best ? best + 'p' : '';
    }

    var CODE_LANG = { uk: 'UA', en: 'EN', pl: 'PL', ru: 'RU', de: 'DE', fr: 'FR', it: 'IT', es: 'ES', ja: 'JP' };

    /* Що список потоків каже про найкращий варіант: кодек, HDR, звук, бітрейт і мови доріжок.
     * Показуємо лише написане там прямо; чого немає — того не вигадуємо */
    function playlistMeta(text) {
        var lines = String(text).split(/\r?\n/), best = null, score = -1;
        function attr(line, name) {
            var m = line.match(new RegExp('[:,]' + name + '=(?:"([^"]*)"|([^,]*))', 'i'));
            return m ? m[1] !== undefined ? m[1] : m[2] : '';
        }

        lines.forEach(function (line) {
            if (line.indexOf('#EXT-X-STREAM-INF') !== 0) return;
            var width = parseInt(attr(line, 'RESOLUTION'), 10) || heightOf(attr(line, 'NAME')) * 16 / 9;
            var own = width * 1e9 + (parseInt(attr(line, 'BANDWIDTH'), 10) || 0);
            if (own > score) { score = own; best = line; }
        });
        var meta = { quality: playlistQuality(text), words: '', tags: [], rate: '', langs: [] };
        if (!best) return meta;

        var codecs = attr(best, 'CODECS').toLowerCase(), range = attr(best, 'VIDEO-RANGE').toUpperCase(), words = [];
        if (/dvh|dva/.test(codecs)) words.push('Dolby Vision');
        else if (range === 'PQ') words.push('HDR10');
        else if (range === 'HLG') words.push('HDR');
        if (/hvc1|hev1|dvh/.test(codecs)) words.push('HEVC');
        else if (/avc[13]/.test(codecs)) words.push('AVC');
        else if (/av01/.test(codecs)) meta.tags.push('AV1');
        else if (/vp0?9/.test(codecs)) meta.tags.push('VP9');

        var group = attr(best, 'AUDIO'), channels = 0, joc = false, found = {};
        lines.forEach(function (line) {
            if (line.indexOf('#EXT-X-MEDIA:') !== 0 || attr(line, 'TYPE').toUpperCase() !== 'AUDIO' || group && attr(line, 'GROUP-ID') !== group) return;
            var count = attr(line, 'CHANNELS');
            channels = Math.max(channels, parseInt(count, 10) || 0);
            if (/joc/i.test(count)) joc = true;
            var codes = voiceLangs(attr(line, 'NAME'));
            var code = attr(line, 'LANGUAGE').toLowerCase().split('-')[0];
            if (!codes.length) codes = CODE_LANG[code] ? [CODE_LANG[code]] : langsOf(code);
            codes.forEach(function (lang) { found[lang] = true; });
        });
        meta.langs = LANGS.map(function (item) { return item[0]; }).filter(function (code) { return found[code]; });

        if (joc) words.push('Atmos');
        if (/ec-3/.test(codecs)) words.push('DDP');
        else if (/ac-3/.test(codecs)) words.push('AC3');
        else if (/dts/.test(codecs)) words.push('DTS');
        else if (/mp4a\.40/.test(codecs)) meta.tags.push(channels === 2 ? 'AAC 2.0' : 'AAC');
        else if (/opus/.test(codecs)) meta.tags.push('Opus');
        if (!joc && channels === 8) words.push('7.1');
        else if (!joc && channels === 6) words.push('5.1');
        if (parseFloat(attr(best, 'FRAME-RATE')) >= 47) meta.tags.push(Math.round(parseFloat(attr(best, 'FRAME-RATE'))) + ' fps');

        var average = parseInt(attr(best, 'AVERAGE-BANDWIDTH'), 10) || 0, peak = parseInt(attr(best, 'BANDWIDTH'), 10) || 0;
        var rate = (average || peak) / 1e6;
        if (rate >= 0.3) meta.rate = (average ? '' : UA.upto) + (rate < 10 ? rate.toFixed(1).replace('.0', '').replace('.', ',') : Math.round(rate)) + UA.mbit;
        meta.words = words.join(' ');
        return meta;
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
        ['PL', / (pl|pol|polish|polski|lektor|польськ[а-яіїєґ]*|польск[а-я]*) /],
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
        ['RU', /win ?media|яроцк|продубляж|tvo[ёе]|твоё|dubbing ?-?pro|movie ?dubbing|dragon ?money|riobest|viruse ?project|resound|baibako|байбако|hdrezka|rezka|lostfilm|newstudio|tvshows|red ?head ?sound|jaskier|alexfilm|кубик в кубе|кураж|пифагор|невафильм|мосфильм|flarrow|le-production|ideafilm|coldfilm|gears ?media|novafilm|amedia|кинопоиск|jetvis|видеосервис|omskbird|anilibria|anidub|animevost|shiza/i],
        ['PL', /lektor|^\s*(pl(?:\s|-))?dubbing(\s+(pl|kino|kinowy|polski))?\s*$|canal\+|(^|[^a-z])(tvp|tvn|polsat)([^a-z]|$)/i]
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

    /* Вид озвучки для підпису біля прапорця; не названо — лишається сам прапорець */
    function kindOf(text) {
        if (/lektor/i.test(text)) return 'Lektor';
        if (/дубл|дубльов|dubbing(?! ?-?pro)|(^|[^а-яіїєґ])дуб([^а-яіїєґ]|$)/i.test(text)) return UA.dub;
        if (/оригінал|оригинал|original/i.test(text)) return UA.orig;
        if (/багатоголос|многоголос|двоголос|двухголос|закадр|\b[md]vo\b/i.test(text)) return 'Закадровий';
        if (/одноголос|авторськ|авторск|\bavo\b/i.test(text)) return 'Авторський';
        return '';
    }

    /* Яку мову показувати великим прапором, коли доріжок кілька; решта йде маленькими */
    var MAIN_LANGS = ['UA', 'PL'];

    /* Озвучка: великий прапор, назва мови словом, під нею вид озвучки й прапорці решти доріжок */
    function voiceCell(codes, voice, subs, maybe) {
        var order = MAIN_LANGS.filter(function (code) { return codes.indexOf(code) >= 0; });
        // англійська поруч з іншою — зазвичай оригінал, тож іде останньою
        order = order.concat(codes.filter(function (code) { return order.indexOf(code) < 0 && code !== 'EN'; }), codes.indexOf('EN') >= 0 ? ['EN'] : []);
        var main = order[0], kind = '';

        voice.split(/[,;|●]/).forEach(function (part) {
            var own = voiceLangs(part), name = kindOf(part);
            if (name === UA.orig && !own.length) own = ['EN'];
            if (!kind && name && own.indexOf(main) >= 0) kind = name;
        });
        if (!kind && codes.length < 2) kind = kindOf(voice);

        var box = el('span', 'ot-langs');
        box.appendChild(icon('ot-flag' + (main ? '' : ' ot-flag--none'), main ? FLAG[main] : ICON.globe));
        var text = el('span', 'ot-voice');
        text.appendChild(el('span', 'ot-voice__name', main ? FLAG_NAME[main] : UA.nolang));

        var note = [maybe ? UA.maybe : kind, subs ? UA.subs : ''].filter(Boolean).join(' · ');
        var sub = el('span', 'ot-sub');
        if (note) sub.appendChild(el('span', 'ot-sub__text', note));
        var rest = order.slice(1), shown = rest.length > 4 ? 3 : rest.length;
        rest.slice(0, shown).forEach(function (code) {
            var flag = icon('ot-mini', FLAG[code]);
            flag.setAttribute('title', FLAG_NAME[code]);
            sub.appendChild(flag);
        });
        if (rest.length > shown) sub.appendChild(el('span', 'ot-mini ot-mini--more', '+' + (rest.length - shown)));
        if (sub.firstChild) text.appendChild(sub);

        var ok = icon('ot-sub ot-sub--ok', ICON.play);
        ok.appendChild(el('span', '', UA.watch));
        text.appendChild(ok);
        box.appendChild(text);
        return box;
    }

    /* Значок джерела: зелений магніт — торент, синій трикутник — онлайн. Це вид джерела, а не його логотип */
    function sourceCell(name, torrent, vip) {
        var box = el('span', 'ot-source' + (torrent ? ' ot-source--torrent' : ''));
        box.appendChild(icon('ot-mark', torrent ? ICON.magnet : ICON.play));
        var text = el('span', 'ot-from');
        text.appendChild(el('span', 'ot-from__name', name));
        var kind = el('span', 'ot-kind', torrent ? UA.torrent : UA.online);
        if (vip) kind.appendChild(icon('ot-crown', ICON.crown));
        text.appendChild(kind);
        box.appendChild(text);
        return box;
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

    /* ---------------- справжні доріжки ---------------- */

    /* Назва рядка не завжди каже про всі мови, а плеєр їх знає. Після запуску запам'ятовуємо їх для цього рядка */
    var TRACKS_KEY = 'online_table_tracks', TRACKS_MAX = 400;
    var playing = null; // рядок, який щойно вмикали
    var known = null;

    function knownTracks() {
        if (!known) {
            known = Lampa.Storage.get(TRACKS_KEY, '[]');
            if (!Array.isArray(known)) known = [];
        }
        return known;
    }

    function tracksOf(key) {
        var list = knownTracks();
        for (var i = 0; i < list.length; i++) if (list[i] && list[i][0] === key && Array.isArray(list[i][1])) return list[i][1].filter(function (code) { return FLAG[code]; });
        return [];
    }

    function learnTracks(tracks) {
        if (!playing || !tracks || !tracks.length) return;
        var found = {};
        Array.prototype.slice.call(tracks).forEach(function (track) {
            if (!track) return;
            var code = String(track.language || track.lang || '').toLowerCase().split('-')[0];
            var codes = CODE_LANG[code] ? [CODE_LANG[code]] : langsOf(code);
            if (!codes.length) codes = voiceLangs(String(track.label || track.title || track.name || ''));
            codes.forEach(function (lang) { found[lang] = true; });
        });
        var langs = LANGS.map(function (item) { return item[0]; }).filter(function (code) { return found[code]; });
        if (!langs.length || langs.join() === tracksOf(playing.key).join()) return;

        var key = playing.key;
        known = [[key, langs]].concat(knownTracks().filter(function (item) { return item && item[0] !== key; })).slice(0, TRACKS_MAX);
        Lampa.Storage.set(TRACKS_KEY, known);
        playing.render();
    }

    function watchTracks() {
        function heard(e) { try { learnTracks(e && e.tracks); } catch (error) { console.log('Онлайн-таблиця', 'доріжки:', error.message); } }
        // доріжки трейлера чи іншого відео не мають потрапити до рядка таблиці
        Lampa.Player.listener.follow('start', function () { if (playing && Date.now() - playing.at > 60000) playing = null; });
        Lampa.Player.listener.follow('destroy', function () { playing = null; });
        ['tracks', 'webos_tracks'].forEach(function (name) { Lampa.PlayerVideo.listener.follow(name, heard); });
        // частина розширень віддає список одразу панелі плеєра
        var panel = Lampa.PlayerPanel, set = panel && panel.setTracks;
        if (typeof set === 'function') try {
            panel.setTracks = function (tracks) { heard({ tracks: tracks }); return set.apply(panel, arguments); };
        } catch (e) {}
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

    /* Однакові рядки: у балансерів — та сама озвучка, мова і якість, у торентів — ще й той самий розмір.
     * «Дубляж X» і «X» не зводимо: це можуть бути різні доріжки */
    function sameKey(row, title, info, codes) {
        var size = info.match(/(\d+(?:[.,]\d+)?)\s?([GMГМ])[BБ]/i);
        var words = title.toLowerCase().replace(/ё/g, 'е').replace(/дубльований|дублированный/g, 'дубляж')
            .replace(/оригінал|original|english|(^|[^a-z])eng(?![a-z])/g, ' оригінал ').replace(/(^|[^a-zа-яіїєґ])(studio|студія|студия|укр|ukr)(?![a-zа-яіїєґ])/g, '$1 ');
        if (!/[a-zа-яіїєґ0-9]/.test(words)) words = title.toLowerCase();
        var parts = (size ? words.split(',') : [words]).map(function (part) {
            return part.replace(/[^a-zа-яіїєґ0-9+]+/g, '').replace(/(оригінал)+/g, 'оригінал');
        }).sort();
        return [row.ot_rank, codes.join(''), size ? parseFloat(size[1].replace(',', '.')) + (/[mм]/i.test(size[2]) ? 'm' : 'g') : 'online', parts.join(',')].join('|');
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
        var quality = textOf(row, '.online-prestige__quality') || row.ot_max || '';
        var time = textOf(row, '.online-prestige__time');
        var episode = textOf(row, '.online-prestige__episode-number');
        var viewed = !!row.querySelector('.online-prestige__viewed');
        var percent = percentOf(row);

        // серії одного сезону мають однакові доріжки, тому номер серії до ключа не входить
        row.ot_track = [context.id, source, episode ? context.voice : rawTitle, (rawInfo.match(/\d+(?:[.,]\d+)?\s?[GMГМ][BБ]/i) || [''])[0]].join('|');
        var learned = folder ? [] : tracksOf(row.ot_track);

        var key = [title, info, quality, time, episode, viewed, percent, source, context.quality, context.voice, row.ot_meta ? 'meta' : '', learned.join()].join('|');
        if (row.ot_key === key && row.querySelector('.ot-cells')) return;
        row.ot_key = key;

        var old = row.querySelector('.ot-cells');
        if (old) row.removeChild(old);

        var meta = !folder && row.ot_meta || { words: '', tags: [], rate: '', langs: [] };
        var all = title + ' ' + info + ' ' + quality + ' ' + meta.words;
        var cells = el('div', 'ot-cells');

        if (episode) cells.appendChild(el('span', 'ot-state' + (viewed ? ' ot-state--viewed' : ''), episode));
        else if (folder) cells.appendChild(icon('ot-state ot-state--folder', ICON.folder));

        var cam = folder ? '' : camOf(rawTitle + ' ● ' + rawInfo + ' ● ' + quality);
        var own = qualityOf(quality) || qualityOf(all);
        // рядок мовчить про якість — беремо справжню з потоку, а доки її немає — заявлену джерелом; для екранки це було б неправдою
        var size = own || cam || qualityOf(meta.quality || '') || context.quality;
        row.ot_rank = cam ? -1 : parseInt(RESOLUTION[size] || size, 10) || 0; // екранка — нижче за нормальні копії
        row.ot_unknown = !folder && !size;
        // торентові джерела пишуть «якість / розмір / … / скільки роздають»
        var seeds = rawInfo.match(/\d\s?[GMГМ][BБ]\b.*\/\s*(\d+)$/i) || rawInfo.match(/\d\s?[GMГМ][BБ]\s.*\/\s*(\d+)$/i);

        var name = el('span', 'ot-name');
        name.appendChild(el('span', 'ot-title', title));
        info = info.replace(new RegExp(RX_CAM_SOUND.source, 'gi'), ''); // є окрема плашка
        if (cam) info = info.split('●').map(function (part) { return part.replace(RX_CAM, '$1'); }).join('●');
        info = info.replace(RX_TECH, ' ')
            .split(/[●,;·]|\s\/|\/\s/).map(function (part) { return part.replace(/\s+/g, ' ').replace(/^[\s\/+-]+|[\s\/+-]+$/g, ''); })
            .filter(function (part, i) { return part && !/^(неизвестно|невідомо|unknown)$/i.test(part) && !(i && seeds && part === seeds[1]); }).join(' · '); // скільки роздають — в «Інформації»
        if (meta.rate) info += (info ? ' · ' : '') + meta.rate;
        if (info) name.appendChild(el('span', 'ot-info', info));

        var tech = el('span', 'ot-extras');
        if (!folder) tech.appendChild(plate(size));
        if (cam && own && own !== cam) tech.appendChild(plate(cam));
        var marks = folder ? [] : techOf(all, meta.tags);
        if (RX_CAM_SOUND.test(rawTitle + ' ' + rawInfo)) marks.unshift({ kind: 'cam', name: UA.sound });
        marks.slice(0, 4).forEach(function (mark) { tech.appendChild(techPlate(mark)); });

        // назву серії чи самого фільму за озвучку не вважаємо
        var voice = episode || !rawTitle || rawTitle.toLowerCase().indexOf(context.film) >= 0 ? '' : rawTitle;
        var codes = voiceLangs(voice);
        if (!codes.length) codes = voiceLangs(rawInfo);
        var maybe = !codes.length && !folder;
        if (maybe) {
            codes = guessLangs(voice, context);
            maybe = codes.length > 0 && !langsOf(context.name).length && !voiceLangs(context.voice).length; // лише за джерелом чи правописом
        }
        row.ot_lang = Math.min.apply(null, codes.map(function (code) { return LANGS.map(function (item) { return item[0]; }).indexOf(code); }).concat(99));
        row.ot_same = episode || folder ? '' : sameKey(row, rawTitle + (RX_CAM_SOUND.test(rawInfo) ? ' ts' : ''), rawInfo, codes);
        row.ot_source = source;
        row.ot_episode = parseInt(episode, 10) || 0;
        var weight = rawInfo.match(/(\d+(?:[.,]\d+)?)\s?([GMГМ])[BБ]/i);
        row.ot_size = weight ? parseFloat(weight[1].replace(',', '.')) * (/[mм]/i.test(weight[2]) ? 1 : 1024) : 0;
        row.ot_seeds = seeds ? +seeds[1] : 0;
        // мови, прямо названі в потоці, точніші за здогад; порядок рядків через них не міняємо, щоб таблиця не стрибала
        if (meta.langs.length) codes = meta.langs;
        if (learned.length) codes = learned; // а те, що сказав плеєр, — найточніше
        if (meta.langs.length || learned.length) maybe = false;
        var langs = voiceCell(codes, voice || (episode ? context.voice : '') || rawInfo, /субтитр|\bsubs?\b|napisy/i.test(rawTitle + ' ' + rawInfo), maybe);
        if (!folder) {
            cells.appendChild(langs);
            cells.appendChild(el('span', 'ot-split'));
        }
        cells.appendChild(name);
        cells.appendChild(tech);

        var total = folder ? 0 : minutesOf(time) || context.runtime;
        var clock = el('span', 'ot-time');
        if (total) {
            // прогрес фільму в Lampa один на всі озвучки, тому «лишилось» — лише там, де рядок справді вмикали
            var seen = percent > 0 && (viewed || context.serial);
            clock.appendChild(el('span', seen ? 'ot-left' : 'ot-total', seen ? leftText(total, percent) : duration(total)));
            clock.appendChild(progressLine(seen ? percent : 0));
        }
        cells.appendChild(clock);
        var torrent = row.ot_size > 0 || /tor$/i.test(source);
        cells.appendChild(sourceCell(source, torrent, /vip/i.test(context.name)));

        row.ot_facts = {
            voice: title,
            tracks: codes.map(function (code) { return FLAG_NAME[code]; }).join(', '),
            quality: [(PLATE[size] || [size])[0]].concat(marks.map(function (mark) { return mark.name; })).filter(Boolean).join(' · '),
            size: weight ? weight[0] : '',
            seeds: seeds ? seeds[1] : '',
            rate: meta.rate,
            from: source + ' · ' + (torrent ? UA.torrent : UA.online)
        };

        row.appendChild(cells);
    }

    /* ---------------- інші балансери Lampac у тій самій таблиці ---------------- */

    /* Lampa повідомляє про кожну відповідь сервера: звідси беремо вже готовий перелік балансерів і параметри запиту */
    var SOURCE_TIMEOUT = 25000; // мс на один запит до джерела
    var FIRST_WAIT = 6000;      // мс: скільки чекаємо на перше джерело, коли інші вже відповіли
    var CACHE_LIFE = 300000;    // мс: повторне відкриття сторінки не навантажує сервер
    var catalog = null;
    var cache = {};
    var extras = [];            // сторінки, що зараз збирають рядки

    function absUrl(url, base) {
        try { return new URL(url, new URL(base || '', location.href).href).href; } catch (e) { return String(url || ''); }
    }

    function originOf(url) {
        var m = absUrl(url).match(/^https?:\/\/[^\/?#]+/i);
        return m ? m[0].toLowerCase() : '';
    }

    function plain(value) {
        // «Pid<s>T</s>or» — одне слово, тому рядкові теги прибираємо без пробілу
        return String(value === null || value === undefined ? '' : value).replace(/<\/?(s|b|i|u|em|strong|span|small|sup|sub)(\s[^>]*)?>/gi, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/^ | $/g, '');
    }

    function escapeHtml(text) {
        return el('div', '', text).innerHTML;
    }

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

    function onResponse(e) {
        var url = e && e.params && typeof e.params.url === 'string' ? e.params.url : '';
        var events = /\/lite\/events\?/i.test(url);
        if (!events && !/\/(lifeevents\?|lite\/)/i.test(url)) return;

        var data = e.data;
        if (events || /\/lifeevents\?/i.test(url)) {
            if (typeof data === 'string') try { data = JSON.parse(data); } catch (error) { return; }
            var query = queryOf(url);
            if (events) catalog = { id: query.id, origin: originOf(url), query: query, headers: e.params.headers || {}, sources: [], current: '' };
            var list = Array.isArray(data) ? data : data && data.online;
            if (!catalog || catalog.id !== query.id || !Array.isArray(list)) return;

            catalog.sources = list.filter(function (item) {
                // параметри користувача йдуть лише на той самий сервер
                return item && typeof item.url === 'string' && balancerOf(item.url) && originOf(item.url) === catalog.origin &&
                    (item.show !== false || query.serial === '0' && RX_RUS_ONLY.test(balancerOf(item.url)));
            }).map(function (item) {
                var name = plain(item.name);
                return { path: balancerOf(item.url), key: String(item.balanser || name.split(' ')[0]).toLowerCase(), name: name, url: item.url, empty: item.show === false };
            });
            extras.forEach(function (extra) { extra.enqueue(); });
        } else if (catalog && typeof data === 'string' && /videos__(item|button)/.test(data) && originOf(url) === catalog.origin) {
            catalog.current = balancerOf(url);
        }
    }

    /* Один запит на всіх: сторінка могла вже запустити його наперед */
    var loads = {};
    var line = [], busy = 0;

    /* Через https усі запити йдуть одним з'єднанням, а на звичайному http браузер дає лише 6: одне лишаємо самому Lampac */
    function launch() {
        while (line.length && (busy < 5 || /^https:/i.test(line[0].url))) {
            busy++;
            line.shift().send(true);
        }
    }

    function load(id, url, headers, call, urgent) {
        var task = loads[id];
        if (!task) {
            task = loads[id] = { url: url, calls: [], xhr: null, retry: 0, send: send };
            line[urgent ? 'unshift' : 'push'](task);
        } else if (urgent && line.indexOf(task) > 0) line.unshift(line.splice(line.indexOf(task), 1)[0]);
        task.calls.push(call);
        launch();
        return { abort: function () {
            var i = task.calls.indexOf(call);
            if (i >= 0) task.calls.splice(i, 1);
            if (task.calls.length || loads[id] !== task) return;
            delete loads[id];
            clearTimeout(task.retry);
            if (!task.xhr) { line.splice(line.indexOf(task), 1); return; }
            task.xhr.abort();
            busy--;
            launch();
        } };

        function send(again) {
            var xhr = task.xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = SOURCE_TIMEOUT;
            for (var name in headers) xhr.setRequestHeader(name, headers[name]);
            xhr.onload = function () {
                // забагато запитів одразу — сервер просить зачекати
                if (xhr.status === 429 && again) { task.retry = setTimeout(function () { send(false); }, 1200); return; }
                finish(xhr.status, xhr.responseText);
            };
            xhr.onerror = xhr.ontimeout = function () { finish(0, ''); };
            xhr.send();
        }

        function finish(status, text) {
            if (loads[id] !== task) return;
            delete loads[id];
            busy--;
            task.calls.splice(0).forEach(function (done) { done(status, text); });
            launch();
        }
    }

    function jsonOf(text) {
        try { return JSON.parse(text); } catch (e) { return null; /* звичайна розмітка */ }
    }

    /* Rutube і VK шукають лише за назвою, і українською фільму там немає. Питаємо їх російською, а показуємо нашу.
     * done(назва) або done(''), якщо російська назва невідома чи така сама */
    var RX_RUS_ONLY = /^(rutubemovie|vkmovie)$/;
    var rusTitles = {};

    function rusTitle(object, done) {
        var movie = object.movie || {};
        if (movie.name || object.clarification || !/^\d+$/.test(movie.id) || !/^(tmdb|cub)?$/.test(movie.source || '') || !Lampa.TMDB || !Lampa.TMDB.key) return done('');
        var saved = rusTitles[movie.id];
        if (typeof saved === 'string') return done(saved);
        if (saved) return saved.push(done);

        var waiting = rusTitles[movie.id] = [done];
        function finish(title, failed) {
            if (failed) delete rusTitles[movie.id]; // наступного разу спробуємо ще
            else rusTitles[movie.id] = title;
            waiting.splice(0).forEach(function (call) { call(title); });
        }
        var network = new Lampa.Reguest();
        network.timeout(8000);
        network.silent(Lampa.TMDB.api('movie/' + movie.id + '?api_key=' + Lampa.TMDB.key() + '&language=ru-RU'), function (json) {
            var title = plain(json && json.title);
            finish(/[а-яё]/i.test(title) && title.toLowerCase() !== plain(movie.title).toLowerCase() ? title : '');
        }, function () { finish('', true); });
    }

    /* «Rutube ~ 2160p» — це найкраще, що там буває, а не якість кожного ролика: справжню беремо з самого ролика */
    function honest(path, quality) {
        return RX_RUS_ONLY.test(path || '') ? '' : quality;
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

    /* Доповнює сторінку Lampac рядками інших балансерів. Відтворення, історію й меню дій виконує сам Lampac */
    function Extra(comp, object, filter) {
        var self = this;
        var movie = object.movie || {};
        var display = comp.display, draw = comp.draw, updateBalanser = comp.updateBalanser, watched = comp.watched;
        var serial = !!movie.name;
        var run = null;     // поточний збір рядків
        var entered = null; // джерело рядка, який увімкнули
        var attempt = null; // рядок, для якого зараз беремо посилання, і його запасні
        var getFileUrl = comp.getFileUrl;
        var warmed = {};    // джерела, запущені наперед
        var shown = false;  // Lampac уже показав сторінку
        var closed = false;
        var slow = 0, firstPath = '', unique = 0;
        extras.push(self);

        var elements = []; // усе, що зараз у таблиці: для уточнення якості
        var videos = [];   // рядки джерела, з якого відкрито сторінку

        // Lampac сам перейшов на інше джерело, бо вибране мовчить
        var changeBalanser = comp.changeBalanser;
        if (changeBalanser) comp.changeBalanser = function (name, auto) {
            if (auto && object.ot_only) object.ot_only = name;
            return changeBalanser.apply(comp, arguments);
        };

        // те саме, коли Rutube чи VK вибрано єдиним джерелом: запит робить сам Lampac
        var request = comp.request, turn = 0;
        if (request) comp.request = function (url) {
            var now = ++turn;
            watchFirst(balancerOf(String(url)));
            if (!RX_RUS_ONLY.test(balancerOf(String(url)))) return joined(String(url), now) || request.apply(comp, arguments);
            rusTitle(object, function (title) {
                if (now === turn) request.call(comp, title ? url.replace(/([?&]title=)[^&]*/, function (all, name) { return name + encodeURIComponent(title); }) : url);
            });
        };

        // «не відповідає»: не чекаємо відліку, якщо інше джерело вже готове
        var doesNotAnswer = comp.doesNotAnswer;
        if (doesNotAnswer) comp.doesNotAnswer = function (error) {
            if (error && error.accsdb || !leaveFirst()) {
                shown = shown || !!(error && error.accsdb);
                doesNotAnswer.apply(comp, arguments);
                clearTimeout(slow);
                if (shown) return;
                slow = setTimeout(function check() { if (!closed && !shown && !leaveFirst()) slow = setTimeout(check, 300); }, 300);
                // людина сама вирішила лишитися чи вибрати інше
                object.activity.render().find('.online-empty .cancel, .online-empty .change').on('hover:enter', function () { clearTimeout(slow); });
            }
        };
        var similars = comp.similars;
        if (similars) comp.similars = function () { shown = true; clearTimeout(slow); return similars.apply(comp, arguments); };

        this.path = '';   // адреса джерела сторінки
        this.source = ''; // справжня назва джерела: на кнопці тепер може стояти «Всі»
        if (filter) sourceMenu();

        /* Кнопка «Джерело»: типово «Всі», а вибране джерело відкривається саме */
        function sourceMenu() {
            var show = filter.show, chosen = filter.chosen;
            filter.chosen = function (type, select) {
                if (type !== 'sort') return chosen.apply(filter, arguments);
                self.source = plain((select || [])[0]);
                return chosen.call(filter, type, object.ot_only || !self.source ? select : [UA.all]);
            };
            filter.show = function (title, type) {
                if (type !== 'sort') return show.apply(filter, arguments);
                var list = filter.get('sort');
                var now = (list.filter(function (item) { return item.selected; })[0] || {}).source;
                Lampa.Select.show({
                    title: UA.from,
                    items: [{ title: UA.all, selected: !object.ot_only, ot_all: true }].concat(list.map(function (item) {
                        return { title: item.title, source: item.source, ghost: item.ghost, selected: !!object.ot_only && item.source === object.ot_only };
                    })),
                    onBack: filter.onBack,
                    onSelect: function (item) {
                        object.ot_only = item.ot_all ? '' : item.source;
                        if (!item.ot_all && item.source !== now) return filter.onSelect('sort', item); // сторінку відкриє Lampac
                        Lampa.Select.close();
                        filter.chosen('sort', [self.source]);
                        // те саме джерело вже завантажене: лише додаємо або прибираємо решту
                        self.stop(true);
                        begin();
                        self.changed();
                        Lampa.Controller.toggle('content');
                    }
                });
            };
        }

        this.rows = [];
        this.status = '';
        this.changed = function () {};

        comp.display = function (list) {
            shown = true;
            clearTimeout(slow);
            self.stop();
            videos = list || [];
            self.path = catalog ? catalog.current : '';
            var rus = RX_RUS_ONLY.test(self.path) && rusTitles[movie.id];
            if (typeof rus === 'string' && rus) videos.forEach(function (row) {
                if (typeof row.text === 'string') row.text = ourTitle(row.text, rus);
            });
            entered = null;
            // сервер знає якість кожного рядка, але Lampac її не показує — тоді вся сторінка мала б якість із назви джерела
            comp.draw = function (items, params) {
                params = params || {};
                var render = params.onRender;
                params.onRender = function (element, html) {
                    element.ot_row = html[0];
                    html[0].ot_max = String(element.maxquality || bestOf(element.qualitys) || bestOf(element.quality) || '');
                    elements.push(element);
                    if (render) render.apply(this, arguments);
                };
                return draw.call(comp, items, params);
            };
            try { display.apply(comp, arguments); } finally { comp.draw = draw; }
            begin();
        };

        // історія «продовжити» і звичний балансер мають пам'ятати справжнє джерело
        if (updateBalanser) comp.updateBalanser = function (name) { return updateBalanser.call(comp, entered ? entered.key : name); };

        this.nativeEnter = function (row) {
            entered = null;
            attempt = { row: row, others: (row.ot_others || []).slice() };
        };

        // джерело не дало посилання — вмикаємо такий самий рядок з іншого
        comp.getFileUrl = function (file, call, waiting) {
            var now = attempt;
            if (!now || file.ot_row !== now.row) return getFileUrl.apply(comp, arguments);
            return getFileUrl.call(comp, file, function (json) {
                var next = attempt === now && !(json && json.url) ? now.others.shift() : null;
                if (!next) {
                    if (attempt === now) attempt = null;
                    return call.apply(this, arguments);
                }
                Lampa.Noty.show(escapeHtml(UA.next.replace('{from}', now.row.ot_source).replace('{to}', next.ot_source)));
                next.ot_play(now.others);
            }, waiting);
        };

        this.stop = function (keep) {
            elements = keep ? elements.filter(function (element) { return !element.ot_row || !element.ot_row.ot_extra; }) : [];
            clearTimeout(wake);
            if (run) {
                run.requests.splice(0).forEach(function (xhr) { xhr.abort(); });
                run.timers.forEach(clearTimeout);
            }
            run = null;
            self.rows.forEach(function (row) { if (row.parentNode) row.parentNode.removeChild(row); });
            self.rows = [];
            self.status = '';
        };

        this.destroy = function () {
            closed = true;
            clearTimeout(slow);
            self.stop();
            turn++;
            var i = extras.indexOf(self);
            if (i >= 0) extras.splice(i, 1);
        };

        function begin() {
            if (!catalog || !videos.length || object.balanser || catalog.id !== encodeURIComponent(movie.id)) return;
            var first = videos[0];
            if (serial && !first.season) return; // без номера сезону не вгадуємо
            run = {
                catalog: catalog, current: catalog.current, season: first.season || 0, voice: key(comp.getChoice ? comp.getChoice().voice_name : ''),
                asked: {}, queue: [], active: 0, total: 0, done: 0, requests: [], timers: [], rch: null,
                only: !!object.ot_only, probing: false, probes: 0
            };
            if (extras.indexOf(self) < 0) extras.push(self);
            self.enqueue();
        }

        this.enqueue = function () {
            if (!run) return warm();
            if (run.catalog !== catalog || run.only) return;
            catalog.sources.forEach(function (source) {
                if (run.asked[source.url] || source.path === run.current) return;
                run.asked[source.url] = true;
                run.queue.push(source);
                run.total++;
            });
            pump(run);
        };

        function pump(own) {
            function next(source) {
                own.active++;
                search(own, source, function (elements) {
                    if (run !== own) return;
                    own.active--;
                    own.done++;
                    try { add(source, elements); } catch (e) { console.log('Онлайн-таблиця', source.name, 'помилка:', e.message); }
                    pump(own);
                });
            }
            while (own.queue.length) next(own.queue.shift());
            if (run !== own) return;
            self.status = own.done < own.total ? UA.search.replace('{done}', own.done).replace('{total}', own.total) : '';
            self.changed();
        }

        function key(text) {
            return plain(text).toLowerCase();
        }

        function requestUrl(own, url) {
            var have = queryOf(url), add = [];
            for (var name in own.catalog.query) {
                if (!(name in have) && !/^(life|memkey|seen|nws_id)$/.test(name)) add.push(name + '=' + (name === 'title' && own.rus && RX_RUS_ONLY.test(balancerOf(url)) ? encodeURIComponent(own.rus) : own.catalog.query[name]));
            }
            var nws = Lampa.Storage.get('lampac_nws_id', '') || '';
            if (nws && !('nws_id' in have)) add.push('nws_id=' + encodeURIComponent(nws));
            return url + (add.length ? (url.indexOf('?') < 0 ? '?' : '&') + add.join('&') : '');
        }

        /* done(розмітка) або done(''); з wanted — done(дані) або done(null) */
        function ask(own, url, done, repeated, wanted) {
            url = absUrl(url, own.catalog.origin + '/');
            if (run !== own || originOf(url) !== own.catalog.origin) return done('');
            var full = requestUrl(own, url);
            var id = full.replace(/[?&]nws_id=[^&]*/, '');
            var saved = !wanted && !repeated && cache[id];
            if (saved && Date.now() - saved.time < CACHE_LIFE) {
                if (!saved.once) return done(saved.html);
                delete cache[id];
                if (Date.now() - saved.time < 30000) return answer(saved.status, saved.html);
            }

            // посилання на відео й повтор після з'єднання ні з ким не ділимо
            var request = load(wanted || repeated ? id + '#' + (++unique) : id, full, own.catalog.headers, function (status, text) { answer(status, text); }, !!wanted);
            own.requests.push(request);
            function release() {
                if (run !== own) return false;
                var i = own.requests.indexOf(request);
                if (i >= 0) own.requests.splice(i, 1);
                return true;
            }
            function finish(html) { if (release()) done(html); }

            function answer(status, text) {
                if (status < 200 || status >= 300) return finish('');
                var json = jsonOf(text);
                // джерело просить з'єднання через пристрій — його встановлює сам Lampac
                if (json && json.rch && !repeated) return connect(own, json, function () { if (release()) ask(own, url, done, true, wanted); }, function () { finish(''); });
                if (wanted) return finish(json && !json.rch && !json.accsdb ? json : null);
                if (json) return finish('');
                cache[id] = { time: Date.now(), html: text };
                finish(text);
            }
        }

        /* Запускаємо всі джерела, щойно сервер їх назвав: не чекаємо, поки відповість перше */
        function warm() {
            if (closed || shown || object.ot_only || object.balanser || !catalog || catalog.id !== encodeURIComponent(movie.id)) return;
            if (Lampa.Activity.active() !== object) return;
            var own = catalog;
            own.sources.forEach(function (source) {
                if (warmed[source.url]) return;
                warmed[source.url] = true;
                if (!RX_RUS_ONLY.test(source.path)) return ahead({ catalog: own }, source);
                rusTitle(object, function (title) { if (!closed && (title || !source.empty)) ahead({ catalog: own, rus: title }, source); });
            });
        }

        function idOf(own, source) {
            return requestUrl(own, absUrl(source.url, own.catalog.origin + '/')).replace(/[?&]nws_id=[^&]*/, '');
        }

        function ahead(own, source) {
            var id = idOf(own, source);
            if (cache[id] && Date.now() - cache[id].time < (cache[id].once ? 30000 : CACHE_LIFE)) return;
            load(id, requestUrl(own, absUrl(source.url, own.catalog.origin + '/')), own.catalog.headers, function (status, text) {
                if (status >= 200 && status < 300 && !jsonOf(text)) cache[id] = { time: Date.now(), html: text };
                else if (!run) cache[id] = { time: Date.now(), html: text, status: status, once: true }; // відмову чи прохання про з'єднання розбере збір рядків
            });
        }

        /* Перше джерело вже запитане разом з усіма — віддаємо Lampac ту саму відповідь, а не питаємо вдруге */
        function joined(url, now) {
            if (object.ot_only || object.balanser || !catalog || typeof comp.parse !== 'function' || typeof comp.doesNotAnswer !== 'function') return false;
            var own = catalog, plainUrl = absUrl(url).split('?')[0], asked = queryOf(url);
            var source = own.sources.filter(function (item) { return absUrl(item.url, own.origin + '/').split('?')[0] === plainUrl; })[0];
            if (!source || !warmed[source.url]) return false;
            for (var name in asked) if (!(name in own.query) && !(name in queryOf(source.url)) && !/^(nws_id|uid|token|account_email|cub_id|rchtype|box_mac)$/.test(name)) return false; // уже не перша сторінка джерела
            var id = idOf({ catalog: own }, source), saved = cache[id];
            if (saved && !saved.once && Date.now() - saved.time < CACHE_LIFE) setTimeout(function () { give(200, saved.html); }, 0);
            else if (loads[id]) load(id, '', null, give, true);
            else return false;
            return true;

            function give(status, text) {
                if (closed || now !== turn) return;
                if (status < 200 || status >= 300) return comp.doesNotAnswer({});
                if (/videos__(item|button)/.test(text)) own.current = source.path;
                comp.parse(text);
            }
        }

        /* Джерело, яке вже відповіло й має що показати */
        function readySource() {
            if (object.ot_only || object.balanser || !catalog || catalog.id !== encodeURIComponent(movie.id)) return null;
            return catalog.sources.filter(function (source) {
                if (source.empty || RX_RUS_ONLY.test(source.path) || (object.ot_dead || []).indexOf(source.path) >= 0) return false;
                var saved = cache[idOf({ catalog: catalog }, source)];
                return saved && !saved.once && Date.now() - saved.time < CACHE_LIFE && parseRows(saved.html, '.videos__item').some(function (row) { return isVideo(row) || serial && !row.similar; });
            })[0] || null;
        }

        /* Перше джерело мовчить — відкриваємо сторінку з того, що вже відповіло; запит до повільного триває далі */
        function leaveFirst() {
            var path = firstPath, next;
            if (closed || shown || !path || Lampa.Activity.active() !== object) return false;
            object.ot_dead = (object.ot_dead || []).concat(path);
            next = readySource();
            if (!next) { object.ot_dead = object.ot_dead.filter(function (item) { return item !== path; }); return false; }
            shown = true;
            clearTimeout(slow);
            comp.changeBalanser(next.key, true);
            return true;
        }

        function watchFirst(path) {
            firstPath = path;
            clearTimeout(slow);
            if (shown || serial || object.ot_only || object.balanser) return; // серіал продовжуємо там, де його дивилися
            slow = setTimeout(function check() {
                if (closed || shown) return;
                if (!/^(content|items_line|full_start)$/.test(Lampa.Controller.enabled().name) || !leaveFirst()) slow = setTimeout(check, 1000);
            }, FIRST_WAIT);
        }

        /* З'єднання спільне: поки воно встановлюється, решта джерел чекає */
        function connect(own, json, done, fail) {
            if (typeof comp.rch !== 'function') return fail();
            if (own.rch === true) return done();
            own.timers.push(setTimeout(fail, SOURCE_TIMEOUT));
            if (own.rch) return own.rch.push(done);
            own.rch = [done];
            try {
                comp.rch(json, function () {
                    var waiting = own.rch;
                    own.rch = true;
                    if (run === own && Array.isArray(waiting)) waiting.forEach(function (call) { call(); });
                });
            } catch (e) { own.rch = null; fail(); }
        }

        function search(own, source, done) {
            if (!RX_RUS_ONLY.test(source.path)) return find(own, source, done);
            rusTitle(object, function (title) {
                if (run !== own) return;
                own.rus = title;
                // сервер уже шукав за нашою назвою й нічого не знайшов — удруге не питаємо
                if (!title && source.empty) return done([]);
                find(own, source, function (list) {
                    if (title) list.forEach(function (row) {
                        ['title', 'voice_name'].forEach(function (name) { row[name] = ourTitle(row[name], title); });
                        row.ot_info = row.ot_info.map(function (text) { return ourTitle(text, title); }).filter(function (text) { return text !== row.title; });
                    });
                    done(list);
                });
            });
        }

        function ourTitle(text, title) {
            var i = text.toLowerCase().replace(/ё/g, 'е').indexOf(title.toLowerCase().replace(/ё/g, 'е'));
            return i < 0 ? text : text.slice(0, i) + movie.title + text.slice(i + title.length);
        }

        function find(own, source, done) {
            ask(own, source.url, function (html) {
                if (!serial) return done(films(html));

                var seasons = parseRows(html, '.videos__item').filter(function (row) { return row.method === 'link' && !row.similar; });
                if (!seasons.length) return episodes(own, html, done);
                var season = seasons.filter(function (row) {
                    return Number(row.id) === own.season || row.season === own.season || Number((row.text.match(/\d+/) || [])[0]) === own.season;
                })[0];
                if (!season) return done([]);
                ask(own, season.url, function (page) { episodes(own, page, done); });
            });
        }

        function films(html) {
            var voice = parseRows(html, '.videos__button').filter(function (row) { return row.active; })[0];
            return parseRows(html, '.videos__item').filter(function (row) { return isVideo(row) && !row.episode; }).map(function (row) {
                var size = /^\d{3,4}p?$/i.test(row.text) || /^(по умолчанию|за замовчуванням)$/i.test(row.text);
                var name = size ? plain(row.translate).replace(/^\d{3,4}p?$/i, '') : row.text;
                row.title = name || (voice ? voice.text : '') || movie.title;
                row.voice_name = plain(row.voice_name) || (voice ? voice.text : '') || row.title;
                row.ot_info = [row.voice_name, plain(row.details)].filter(function (text, i, all) { return text && text !== row.title && all.indexOf(text) === i; });
                if (size && !row.maxquality) row.maxquality = qualityOf(row.text) ? row.text : '';
                return row;
            });
        }

        /* У серіалі беремо ту саму озвучку, що вибрана на сторінці; якщо її немає — типову озвучку джерела */
        function episodes(own, html, done) {
            var buttons = parseRows(html, '.videos__button');
            var same = buttons.filter(function (row) { return own.voice && key(row.text) === own.voice; })[0];
            if (same && !same.active) return ask(own, same.url, function (page) { collect(page, same.text); });
            collect(html, (buttons.filter(function (row) { return row.active; })[0] || {}).text);

            function collect(page, voice) {
                done(parseRows(page, '.videos__item').filter(function (row) { return isVideo(row) && row.season === own.season && row.episode; }).map(function (row) {
                    row.title = row.text;
                    row.voice_name = voice || plain(row.voice_name || row.details) || UA.voice;
                    row.ot_info = [row.voice_name];
                    return row;
                }).sort(function (a, b) { return a.episode - b.episode; }));
            }
        }

        /* ---- якість, про яку джерело мовчить ---- */

        /* Беремо посилання так само, як при запуску, і читаємо список потоків. Відео не завантажуємо */
        var PROBE_LIMIT = 12; // рядків на сторінку; далі — лише той, на якому стоїть фокус
        var wake = 0;

        this.wake = function () {
            clearTimeout(wake);
            wake = setTimeout(probe, 700); // фокус затримався на рядку
        };

        function probe() {
            var own = run;
            if (!own || own.probing || own.done < own.total) return; // спершу знаходимо всі рядки
            var list = elements.filter(function (element) {
                var row = element.ot_row;
                // торент так не перевіряємо: запит посилання вже запускає роздачу
                return row && row.parentNode && !row.ot_size && !element.ot_probed && isVideo(element);
            });
            var element = list.filter(function (item) { return item.ot_row.classList.contains('focus'); })[0];
            if (!element && own.probes < PROBE_LIMIT) {
                element = list.filter(function (item) { return item.ot_row.ot_unknown; })[0] || list[0]; // спершу рядки зовсім без якості
                if (element) own.probes++;
            }
            if (!element) return;

            own.probing = element.ot_probed = true;
            qualityFor(own, element, function (found, meta) {
                if (run !== own) return;
                own.probing = false;
                var row = element.ot_row, fresh = false;
                if (found && row.ot_unknown) { row.ot_max = found; fresh = true; }
                if (meta && (meta.words || meta.tags.length || meta.rate || meta.langs.length)) { row.ot_meta = meta; fresh = true; }
                if (fresh) self.changed();
                probe();
            });
        }

        function qualityFor(own, element, done) {
            if (element.method === 'play') return playlist(own, element.url, done);
            ask(own, element.url, function (json) {
                var found = json ? bestOf(json.quality) || (qualityOf(String(json.maxquality || '')) ? String(json.maxquality) : '') : '';
                if (!json || typeof json.url !== 'string') return done(found);
                playlist(own, json.url, function (size, meta) { done(found || size, meta); });
            }, false, true);
        }

        function playlist(own, url, done) {
            url = absUrl(url.split(' or ')[0], own.catalog.origin + '/');
            if (!/^https?:.*\.m3u8?(?=$|[?#&\/:])/i.test(url)) return done(''); // файл цілком не качаємо
            var network = new Lampa.Reguest();
            var finished = false;
            function finish(text) {
                if (finished) return;
                finished = true;
                var meta = playlistMeta(text);
                done(meta.quality, meta);
            }
            network.timeout(10000);
            network['native'](url, finish, function () { finish(''); }, false, { dataType: 'text' });
        }

        this.probe = probe;

        /* Lampac віддає обробники запуску й меню дій саме для цього набору рядків, нічого не малюючи */
        function handlers(list) {
            var found = {};
            comp.draw = function (items, params) { found = params || {}; };
            try { display.call(comp, list); } finally { comp.draw = draw; }
            return found;
        }

        function add(source, list) {
            if (!list.length) return;
            list.forEach(function (element) { prepare(source, element); });
            var actions = handlers(list);
            if (!actions.onEnter) return;
            list.forEach(function (element) {
                self.rows.push(build(source, element, list, actions));
                elements.push(element);
            });
        }

        /* Ті самі позначки перегляду, що й у Lampac: прогрес спільний для всіх джерел */
        function prepare(source, element) {
            var original = movie.original_title;
            var episode = element.season ? [element.season, element.season > 10 ? ':' : '', element.episode, original].join('') : original;
            var hash = Lampa.Utils.hash(episode);
            var seen = Lampa.Utils.hash(element.season ? episode + element.voice_name : original + (element.translate || element.voice_name));

            element.qualitys = element.quality && typeof element.quality === 'object' ? element.quality : undefined;
            element.quality = String(element.maxquality || bestOf(element.qualitys) || '');
            if (/^\d+$/.test(element.quality)) element.quality += 'p';
            element.info = element.ot_info.join(' ● ');
            element.translate_voice = element.season ? element.voice_name : undefined;
            element.ot_seen = seen;
            element.timeline = Lampa.Timeline.view(hash, Lampa.Timeline.link ? Lampa.Timeline.link(movie, element.season, element.episode) : null);
            element.mark = function () {
                var viewed = Lampa.Storage.cache('online_view', 5000, []);
                if (viewed.indexOf(seen) < 0) {
                    viewed.push(seen);
                    Lampa.Storage.set('online_view', viewed);
                }
                showViewed(element, true);
                if (element.season && comp.getChoice && comp.saveChoice) {
                    var choice = comp.getChoice();
                    choice.episodes_view[element.season] = element.episode;
                    comp.saveChoice(choice);
                }
                // у торентів voice_name — це «якість / розмір / сіди», тож в історію пишемо озвучку з назви
                var heard = /\d\s?[GMГМ][BБ]/i.test(element.voice_name) ? element.title : element.voice_name;
                if (watched) watched.call(comp, {
                    balanser: source.key, balanser_name: splitSource(source.name).title, voice_id: 0,
                    voice_name: heard.length > 30 ? heard.slice(0, 30) + '...' : heard,
                    episode: element.episode || undefined, season: element.season || undefined
                });
            };
            element.unmark = function () {
                var viewed = Lampa.Storage.cache('online_view', 5000, []);
                if (viewed.indexOf(seen) < 0) return;
                Lampa.Arrays.remove(viewed, seen);
                Lampa.Storage.set('online_view', viewed);
                Lampa.Storage.remove('online_view', seen);
                showViewed(element, false);
            };
            element.timeclear = function () {
                element.timeline.percent = element.timeline.time = element.timeline.duration = 0;
                Lampa.Timeline.update(element.timeline);
            };
        }

        function showViewed(element, state) {
            var box = element.ot_row && element.ot_row.querySelector('.online-prestige__img');
            var mark = box && box.querySelector('.online-prestige__viewed');
            if (box && state && !mark) box.appendChild(el('div', 'online-prestige__viewed'));
            if (mark && !state) box.removeChild(mark);
        }

        function build(source, element, group, actions) {
            var html = Lampa.Template.get('lampac_prestige_full', {
                title: escapeHtml(element.title),
                time: element.season ? '' : Lampa.Utils.secondsToTime((movie.runtime || 0) * 60, true),
                info: escapeHtml(element.info),
                quality: escapeHtml(element.quality)
            });
            var row = html[0];
            element.ot_row = row;
            row.ot_extra = { name: source.name, path: source.path, voice: element.voice_name };

            var loader = row.querySelector('.online-prestige__loader');
            if (loader) loader.parentNode.removeChild(loader);
            if (element.episode) row.querySelector('.online-prestige__img').appendChild(el('div', 'online-prestige__episode-number', (element.episode < 10 ? '0' : '') + element.episode));
            html.find('.online-prestige__timeline').append(Lampa.Timeline.render(element.timeline));
            if (Lampa.Storage.cache('online_view', 5000, []).indexOf(element.ot_seen) >= 0) showViewed(element, true);

            row.ot_play = function (others) {
                entered = source;
                playing = { key: row.ot_track, render: self.changed, at: Date.now() };
                attempt = { row: row, others: others };
                if (movie.id) Lampa.Favorite.add('history', movie, 100);
                actions.onEnter(element, html, {});
            };
            html.on('hover:enter', function () { row.ot_play((row.ot_others || []).slice()); }).on('hover:focus', function () { self.focus(row); });

            if (comp.contextMenu) comp.contextMenu({
                html: html,
                element: element,
                onFile: function (call) { if (actions.onContextMenu) actions.onContextMenu(element, html, {}, call); },
                onClearAllMark: function () { group.forEach(function (item) { item.unmark(); }); },
                onClearAllTime: function () { group.forEach(function (item) { item.timeclear(); }); }
            });
            return row;
        }

        /* Прокрутка й пам'ять про останній рядок живуть усередині Lampac: передаємо йому свій рядок через його ж обробник */
        this.focus = function (row) {
            var own = self.anchor && self.anchor();
            if (own) $(own).trigger($.Event('hover:focus', { target: row }));
        };
    }

    /* «Утримуйте OK»: у меню дій Lampac додаємо такі самі рядки з інших джерел */
    /* «Інформація»: усе, що відомо про рядок, зокрема сіди й розмір, яких немає в самій таблиці */
    function showInfo(row) {
        var facts = row.ot_facts, box = el('div', 'ot-facts');
        facts.same = (row.ot_others || []).map(function (other) { return other.ot_source; }).filter(function (name, i, all) { return all.indexOf(name) === i; }).join(', ');
        Object.keys(UA.facts).forEach(function (name) {
            if (!facts[name]) return;
            var line = el('div', 'ot-fact');
            line.appendChild(el('span', '', UA.facts[name]));
            line.appendChild(el('b', '', facts[name]));
            box.appendChild(line);
        });
        Lampa.Modal.open({
            title: UA.info, html: $(box), size: 'medium',
            onBack: function () { Lampa.Modal.close(); Lampa.Controller.toggle('content'); }
        });
    }

    function extendMenu() {
        var before = window.lampac_online_context_menu;
        window.lampac_online_context_menu = {
            push: function (menu, extra, params) {
                if (before && before.push) before.push(menu, extra, params);
                var row = params && params.html && params.html[0];
                if (row && row.ot_facts) menu.push({ title: UA.info, ot_info: row });
                var others = row && row.ot_others || [];
                if (!others.length) return;
                menu.unshift.apply(menu, [{ title: UA.other, separator: true }].concat(others.map(function (other) {
                    return { title: escapeHtml(other.ot_source + (other.ot_seeds ? ' · ' + UA.seeds + other.ot_seeds : '')), ot_other: other };
                })));
            },
            onSelect: function (item, params) {
                if (item.ot_info) setTimeout(function () { showInfo(item.ot_info); }, 0);
                else if (item.ot_other) setTimeout(function () { item.ot_other.ot_play([]); }, 0); // після повернення керування сторінці
                else if (before && before.onSelect) before.onSelect(item, params);
            }
        };
    }

    /* Панель «Джерело / Фільтр» живе всередині Lampac: запам'ятовуємо її в момент створення */
    var panel = null;

    function watchFilter() {
        var Filter = Lampa.Filter;
        if (typeof Filter !== 'function') return;
        function Watched(params) {
            Filter.apply(this, arguments);
            panel = { params: params, filter: this };
        }
        Watched.prototype = Filter.prototype;
        Lampa.Filter = Watched;
    }

    function hook(object, root) {
        var comp = object.activity && object.activity.component;
        if (!comp || root.ot_extra) return;
        var ready = ['display', 'draw', 'filter', 'getFileUrl'].every(function (name) { return typeof comp[name] === 'function'; });
        if (ready) root.ot_extra = new Extra(comp, object, panel && panel.params === object ? panel.filter : null);
        panel = null;
    }

    /* ---------------- сторінка ---------------- */

    /* «★ Aladin ~ 2160p» → назва без позначок і заявлена якість */
    function splitSource(name) {
        // буває і «Aladin - 2160pVIP»; дефіс усередині назви не чіпаємо
        var parts = name.match(/^(.*?)\s*(?:[~≈]|\s[-–—]\s*(?=\d{3,4}(?:p|\b)|[248]k|f?hd))(.*)$/i) || ['', name, ''];
        return {
            title: parts[1].replace(/Ŧ/g, 'T').replace(/^[★☆\s]+/, '').replace(/\s*\((укра[иї]нс[а-яіїєґ]*|рус[а-яіїєґ]*)\)/i, '') || name,
            quality: qualityOf(parts[2])
        };
    }

    function Page(root, object) {
        var movie = object.movie || {};
        var self = this;

        root.classList.add('ot-page');

        var foot = el('div', 'ot-foot');
        [['OK', UA.ok], ['', UA.back], [UA.hold, UA.info]].forEach(function (hint, i) {
            var item = el('span', 'ot-hint' + (i ? '' : ' ot-hint--main'));
            item.appendChild(hint[0] ? el('b', '', hint[0]) : icon('ot-key', ICON.back));
            item.appendChild(el('span', '', hint[1]));
            foot.appendChild(item);
        });
        var count = el('span', 'ot-count');
        foot.appendChild(count);

        function source() {
            return textOf(root, '.filter--sort > div');
        }

        function rows() {
            return Array.prototype.slice.call(root.querySelectorAll('.online-prestige:not(.online-prestige-watched)'));
        }

        var action = foot.querySelector('.ot-hint--main').lastChild;

        this.count = function () {
            var list = rows(), index = -1;
            for (var i = 0; i < list.length; i++) if (list[i].classList.contains('focus')) index = i;
            if (extra && index >= 0 && !list[index].ot_size && !list[index].ot_meta) extra.wake();
            var text = index >= 0 && list[index].classList.contains('online-prestige--folder') ? UA.open : UA.ok;
            if (action.textContent !== text) action.textContent = text;
            count.textContent = list.length ? (index < 0 ? '' : index + 1 + ' / ') + list.length : '';
        };

        var extra = root.ot_extra || null;

        /* Перший варіант — типовий. «За джерелом»: спершу вибране джерело, далі інші блоками */
        var ORDERS = movie.name ? ['source', 'episode'] : ['quality', 'lang', 'source', 'size', 'seeds'];
        var ORDER_KEY = movie.name ? 'online_table_sort_tv' : 'online_table_sort';
        var COMPARE = {
            quality: function (a, b) { return b.ot_rank - a.ot_rank || a.ot_lang - b.ot_lang; },
            lang:    function (a, b) { return cam(a) - cam(b) || a.ot_lang - b.ot_lang || b.ot_rank - a.ot_rank; },
            source:  function () { return 0; },
            size:    function (a, b) { return b.ot_size - a.ot_size || COMPARE.quality(a, b); },
            seeds:   function (a, b) { return b.ot_seeds - a.ot_seeds || COMPARE.quality(a, b); },
            episode: function (a, b) { return (a.ot_episode || 9999) - (b.ot_episode || 9999); }
        };

        function cam(row) { return row.ot_rank < 0 ? 1 : 0; } // екранки — завжди нижче

        function order() {
            var saved = Lampa.Storage.get(ORDER_KEY, '');
            return ORDERS.indexOf(saved) >= 0 ? saved : ORDERS[0];
        }

        function sorted(list) {
            var compare = COMPARE[order()];
            return list.map(function (row, i) { return { row: row, i: i }; }).sort(function (a, b) {
                return compare(a.row, b.row) || a.i - b.i;
            }).map(function (item) { return item.row; });
        }

        var sorter = $('<div class="simple-button simple-button--filter hide ot-sort"><span></span><div></div></div>');
        sorter.find('span').text(UA.sort);
        sorter.on('hover:enter', function () {
            Lampa.Select.show({
                title: UA.sort,
                items: ORDERS.map(function (name) { return { title: UA.orders[name], name: name, selected: name === order() }; }),
                onBack: function () { Lampa.Controller.toggle('content'); },
                onSelect: function (item) {
                    Lampa.Storage.set(ORDER_KEY, item.name);
                    Lampa.Select.close();
                    self.render();
                    var first = rows()[0];
                    if (first && extra) extra.focus(first); // показуємо початок нового порядку
                    Lampa.Controller.toggle('content');
                }
            });
        });

        /* Кнопка стоїть одразу за «Фільтром» і потрібна, лише коли є що впорядковувати */
        function placeSorter(native) {
            var bar = root.querySelector('.filter--filter');
            if (!bar) return;
            if (bar.nextElementSibling !== sorter[0]) bar.parentNode.insertBefore(sorter[0], bar.nextSibling);
            var useful = native.length > 0 && !native[0].classList.contains('online-prestige--folder');
            var before = sorter.hasClass('selector');
            sorter.toggleClass('hide', !useful).toggleClass('selector', useful);
            // пульт бачить лише кнопки зі свого переліку: щойно з'явилася — додаємо
            var active = Lampa.Activity.active();
            if (useful && !before && active && active.activity === object.activity && Lampa.Controller.enabled().name === 'content') Lampa.Controller.collectionAppend([sorter[0]]);
            var label = sorter.find('div'), text = UA.orders[order()];
            if (label.text() !== text) label.text(text);
        }

        /* Однакові рядки зводить в один; решта лишаються запасними. Рядки вибраного джерела не ховаємо */
        function merge(list, body, focused) {
            var groups = {}, order = [];
            list.forEach(function (row) {
                row.ot_others = [];
                var key = movie.name ? '' : row.ot_same;
                if (!key) return order.push(row);
                if (!groups['$' + key]) {
                    groups['$' + key] = [];
                    order.push(groups['$' + key]);
                }
                groups['$' + key].push(row);
            });

            var result = [];
            order.forEach(function (group) {
                if (!Array.isArray(group)) return result.push(group);
                var own = group.filter(function (row) { return !row.ot_extra; });
                // рядок, який уже на екрані, не підміняємо: на ньому може стояти фокус
                var shown = group.filter(function (row) { return row.parentNode === body; });
                var best = group.slice().sort(function (a, b) { return b.ot_seeds - a.ot_seeds || group.indexOf(a) - group.indexOf(b); });
                var main = own[0] || shown[0] || best[0];
                main.ot_others = best.filter(function (row) { return row !== main && row.ot_extra && row !== focused; }); // рядок під фокусом не забираємо
                main.ot_others.forEach(function (row) { if (row.parentNode) row.parentNode.removeChild(row); });
                group.forEach(function (row) { if (main.ot_others.indexOf(row) < 0) result.push(row); });
            });

            result.forEach(function (row) {
                var cell = row.querySelector('.ot-kind');
                var more = cell && cell.querySelector('.ot-more');
                var text = row.ot_others.length ? '+' + row.ot_others.length : '';
                if (!cell || (more ? more.textContent : '') === text) return;
                if (more) cell.removeChild(more);
                if (text) cell.appendChild(el('span', 'ot-more', text));
            });
            return result;
        }

        /* Додає рядки інших джерел і впорядковує таблицю, не збиваючи фокус */
        function arrange(own) {
            if (!own.length || own[0].classList.contains('online-prestige--folder')) return;
            var body = own[0].parentNode;
            var focused = body.querySelector('.online-prestige.focus');
            own.forEach(function (row, i) { if (row.ot_index === undefined) row.ot_index = i; });
            own = own.slice().sort(function (a, b) { return a.ot_index - b.ot_index; });

            var line = merge(sorted(own.concat(extra ? extra.rows : [])), body, focused);
            var added = line.filter(function (row) { return row.parentNode !== body; });
            var moved = false;
            var before = null;
            for (var i = line.length - 1; i >= 0; i--) { // знизу вгору, щоб чіпати лише рядки не на своєму місці
                var next = line[i].nextElementSibling;
                if (line[i].parentNode !== body || next !== before) {
                    body.insertBefore(line[i], before);
                    moved = true;
                }
                before = line[i];
            }
            if (!moved) return;

            var active = Lampa.Activity.active();
            if (!active || active.activity !== object.activity || Lampa.Controller.enabled().name !== 'content') return;
            if (added.length) Lampa.Controller.collectionAppend(added);
            if (focused && extra && !focused.classList.contains('online-prestige-watched')) extra.focus(focused);
        }

        if (extra) {
            extra.changed = function () { self.render(); };
            extra.anchor = function () { return rows().filter(function (row) { return !row.ot_extra; })[0]; };
        }
        root.addEventListener('hover:enter', function (e) {
            var row = e.target.closest && e.target.closest('.online-prestige');
            if (row) playing = row.ot_track ? { key: row.ot_track, render: self.render, at: Date.now() } : null;
            if (extra && row && !row.ot_extra) extra.nativeEnter(row);
        }, true);

        this.render = function () {
            var head = root.querySelector('.explorer__files-head');
            if (head && !head.querySelector('.ot-title-line')) {
                var year = ((movie.release_date || movie.first_air_date || '') + '').slice(0, 4);
                var line = el('div', 'ot-title-line');
                line.appendChild(el('span', 'ot-film', (movie.name || movie.title || object.title || '') + (year ? ' (' + year + ')' : '')));
                line.appendChild(el('span', 'ot-status'));
                head.appendChild(line);
                if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update(root); // шапка стала вищою — перерахувати висоту списку
            }
            if (!foot.parentNode) root.appendChild(foot);

            // «Aladin ~ 2160p»: окремо назва джерела, окремо заявлена ним якість
            var sourceName = extra && extra.source || source();
            var parts = splitSource(sourceName);
            var context = {
                id: (movie.name ? 'tv' : '') + (movie.id || ''),
                name: sourceName,
                source: parts.title,
                quality: honest(extra && extra.path, parts.quality),
                voice: textOf(root, '.filter--filter > div'),
                serial: !!(movie.name || movie.original_name),
                tagline: String(movie.tagline || '').replace(/\s+/g, ' ').replace(/^ | $/g, '').toLowerCase(),
                film: String(movie.title || movie.name || '').toLowerCase() || '\n',
                runtime: movie.name ? 0 : parseInt(movie.runtime, 10) || 0
            };
            var list = rows();
            function decorate(row) {
                if (!row.ot_extra) return decorateRow(row, context);
                var from = splitSource(row.ot_extra.name), own = {};
                for (var name in context) own[name] = context[name];
                own.name = row.ot_extra.name;
                own.source = from.title;
                own.quality = honest(row.ot_extra.path, from.quality);
                own.voice = row.ot_extra.voice;
                decorateRow(row, own);
            }
            var native = list.filter(function (row) { return !row.ot_extra; });
            native.concat(extra ? extra.rows : []).forEach(decorate);
            arrange(native);
            placeSorter(native);
            if (extra) extra.probe();
            var status = root.querySelector('.ot-status');
            if (status && status.textContent !== (extra ? extra.status : '')) status.textContent = extra ? extra.status : '';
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
                } else if (!inside(target, '.ot-cells,.ot-foot,.ot-resume,.ot-title-line,.ot-sort')) changed = true;
            }
            if (changed) self.render();
        });
        observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });

        this.destroy = function () {
            if (extra) extra.destroy();
            observer.disconnect();
        };

        this.render();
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
        if (!/^(init|create|start|destroy)$/.test(e.type)) return;

        var root = rootOf(e.object);
        if (!root) return;

        if (e.type === 'destroy') {
            if (root.ot_view) root.ot_view.destroy();
            root.ot_view = null;
            return;
        }

        try {
            hook(e.object, root); // до першого запиту, щоб не пропустити рядки
            if (e.type !== 'start') return;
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
        '.ot-title-line{display:flex;align-items:baseline;padding:.35em .1em .25em;font-size:1.7em;font-weight:700;line-height:1.2;color:#eef3ff}',
        '.ot-film{flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ot-status{flex-shrink:0;margin-left:1.4em;font-size:.6em;font-weight:500;color:#ffc72c}',

        /* кнопки «Джерело», «Фільтр», «Сортувати» */
        '.ot-page .torrent-filter{margin:0 !important;padding:.2em !important}',
        '.ot-page .torrent-filter .simple-button{height:2.35em;margin-right:.75em;padding:0 1.1em;background:#18243c !important;border:0 !important;border-radius:.65em !important;color:#b4c2da !important;box-shadow:inset 0 0 0 .1em #2a3854 !important}',
        '.ot-page .torrent-filter .simple-button > div{background:none;padding:0 0 0 .5em;font-weight:700;color:#eef3ff}',
        // уточнити назву: Lampa ховає цю кнопку разом із карткою фільму, а картки в таблиці немає
        '.ot-page .torrent-filter .filter--search{display:flex !important;-webkit-order:9;order:9}',
        '.ot-page .torrent-filter .filter--search > div{display:none !important}',
        '.ot-page .torrent-filter .filter--search svg{width:1.2em;height:1.2em}',
        '.ot-page .torrent-filter .filter--search::after{content:"Пошук";margin-left:.55em}',
        '.ot-page .torrent-filter .simple-button.focus{background:#ffc72c !important;color:#05080f !important;box-shadow:none !important}',
        '.ot-page .torrent-filter .simple-button.focus > *{color:#05080f !important}',

        /* картки-рядки */
        '.ot-page .torrent-list{padding:0 2em 4.4em !important}',
        '.ot-page .online-prestige:not(.online-prestige-watched){display:block;min-height:0;margin:0 0 .5em !important;padding:0;border:0;border-radius:.75em;background:#121c30 !important;box-shadow:none !important;-webkit-transform:none !important;transform:none !important}',
        '.ot-page .online-prestige:not(.online-prestige-watched)::after{display:none !important}',
        '.ot-page .online-prestige:not(.online-prestige-watched) > *:not(.ot-cells){display:none !important}',
        '.ot-page .online-prestige.focus:not(.online-prestige-watched){background:#22345a !important;box-shadow:0 0 0 .19em #ffc72c !important}',
        '.ot-cells{display:flex;align-items:center;box-sizing:border-box;height:4.9em;font-size:.9em;padding:0 1.15em;color:#eef3ff}',
        '.ot-cells > *{flex-shrink:0}',
        '.ot-state{display:flex;align-items:center;justify-content:center;width:2em;height:2em;margin-right:.8em;border-radius:.45em;font-weight:700;color:#05080f;background:#ffc72c}',
        '.ot-state svg{width:1.3em;height:1.3em}',
        '.ot-state--viewed{color:#eef3ff;background:#3a4a6b}',

        /* озвучка: великий прапор і назва мови */
        '.ot-langs{display:flex;align-items:center;width:15.8em}',
        '.ot-flag{display:flex;align-items:center;justify-content:center;flex-shrink:0;width:4em;height:2.67em;margin-right:.8em;border-radius:.42em;overflow:hidden}',
        '.ot-flag svg{display:block;width:100%;height:100%}',
        '.ot-flag--none{color:#7f90b3;background:#1f2c47}',
        '.ot-flag--none svg{width:1.7em;height:1.7em}',
        '.ot-voice{display:flex;flex-direction:column;min-width:0}',
        '.ot-voice__name{font-size:1.1em;font-weight:700;line-height:1.2;white-space:nowrap}',
        '.ot-sub{display:flex;align-items:center;height:1.35em;margin-top:.25em;font-size:.95em;line-height:1.35;white-space:nowrap;color:#b4c2da}',
        '.ot-sub__text{margin-right:.45em}',
        '.ot-mini{display:flex;flex-shrink:0;width:1.35em;height:.9em;margin-right:.3em;border-radius:.13em;overflow:hidden}',
        '.ot-mini svg{display:block;width:100%;height:100%}',
        '.ot-mini--more{width:auto;height:auto;font-weight:700}',
        '.ot-sub--ok,.online-prestige.focus .ot-sub{display:none}',
        '.online-prestige.focus .ot-sub--ok{display:flex;color:#eef3ff}',
        '.ot-sub--ok svg{width:.95em;height:.95em;margin-right:.35em}',
        '.ot-split{width:.1em;height:3em;margin:0 1em;background:#2a3854}',
        '.online-prestige.focus .ot-split{background:#4a5f8c}',

        '.ot-cells > .ot-name{display:flex;flex-direction:column;justify-content:center;flex:1 1 0;min-width:0;margin-right:1em}',
        '.ot-title{font-size:1.33em;font-weight:700;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ot-info{margin-top:.25em;line-height:1.25;color:#b4c2da;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',

        /* якість, формат, звук, кодек */
        '.ot-extras{display:flex;align-items:center;width:25.6em;overflow:hidden}',
        '.ot-plate{display:flex;flex-direction:column;flex-shrink:0;box-sizing:border-box;width:5em;margin-right:.55em;border:.1em solid #aab6c9;border-radius:.45em;overflow:hidden;text-align:center;font-weight:800;color:#aab6c9;background:#05080f}',
        '.ot-plate b{font-size:1.24em;font-weight:800;line-height:1.3}',
        '.ot-plate span{font-size:.67em;line-height:1.5;letter-spacing:.02em;text-transform:uppercase;white-space:nowrap;color:#05080f;background:#aab6c9}',
        '.ot-plate--4k{border-color:#ffc72c;color:#ffc72c}.ot-plate--4k span{background:#ffc72c}',
        '.ot-plate--2k{border-color:#c08bff;color:#c08bff}.ot-plate--2k span{background:#c08bff}',
        '.ot-plate--fhd{border-color:#3ddc97;color:#3ddc97}.ot-plate--fhd span{background:#3ddc97}',
        '.ot-plate--hd{border-color:#5ab4ff;color:#5ab4ff}.ot-plate--hd span{background:#5ab4ff}',
        '.ot-plate--cam{border-color:#ff7d5c;color:#ff7d5c}.ot-plate--cam span{background:#ff7d5c}',
        '.ot-plate--tech{width:4.55em;margin-right:.4em}',
        '.ot-plate--tech b{font-size:1.02em;line-height:1.58}',
        '.ot-plate--hdrp b{font-size:.9em;line-height:1.79}',
        '.ot-plate--dv{border-color:#ff6fb5;color:#ff6fb5}.ot-plate--dv span{background:#ff6fb5}',
        '.ot-plate--hdrp{border-color:#ff9f43;color:#ff9f43}.ot-plate--hdrp span{background:#ff9f43}',
        '.ot-plate--hdrx{border-color:#2fd6d6;color:#2fd6d6}.ot-plate--hdrx span{background:#2fd6d6}',
        '.ot-plate--hdr{border-color:#b8f0ff;color:#b8f0ff}.ot-plate--hdr span{background:#b8f0ff}',
        '.ot-plate--hevc{border-color:#a6e34b;color:#a6e34b}.ot-plate--hevc span{background:#a6e34b}',
        '.ot-plate--avc{border-color:#a3adff;color:#a3adff}.ot-plate--avc span{background:#a3adff}',
        '.ot-plate--aac{border-color:#ffb59e;color:#ffb59e}.ot-plate--aac span{background:#ffb59e}',
        '.ot-plate--dd{border-color:#7cc4ff;color:#7cc4ff}.ot-plate--dd span{background:#7cc4ff}',
        '.ot-plate--atmos{border-color:#eef3ff;color:#eef3ff}.ot-plate--atmos span{background:#eef3ff}',
        '.ot-plate--dts{border-color:#ffd9a0;color:#ffd9a0}.ot-plate--dts span{background:#ffd9a0}',
        '.ot-plate--fps{border-color:#d5b8ff;color:#d5b8ff}.ot-plate--fps span{background:#d5b8ff}',

        /* перегляд */
        '.ot-time{display:flex;flex-direction:column;align-items:flex-end;width:9.8em;white-space:nowrap;font-weight:600;line-height:1.2}',
        '.ot-left{font-weight:700;color:#ffc72c}',
        '.ot-line{display:block;width:100%;height:.36em;margin-top:.5em;border-radius:1em;background:#2a3854;overflow:hidden}',
        '.ot-line i{display:block;height:100%;border-radius:1em;background:#ffc72c}',
        '.online-prestige.focus .ot-line{background:#4a5f8c}',

        /* джерело */
        '.ot-source{display:flex;align-items:center;width:9.6em;margin-left:1em}',
        '.ot-mark{display:flex;align-items:center;justify-content:center;flex-shrink:0;width:2em;height:2em;margin-right:.5em;border-radius:50%;color:#fff;background:#2f74c9}',
        '.ot-source--torrent .ot-mark{background:#2f9e5b}',
        '.ot-mark svg{width:1.25em;height:1.25em}',
        '.ot-from{display:flex;flex-direction:column;min-width:0}',
        '.ot-from__name{font-weight:700;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ot-kind{display:flex;align-items:center;margin-top:.1em;font-size:.88em;line-height:1.3;color:#b4c2da}',
        '.ot-crown{display:flex;margin-left:.4em}.ot-crown svg{width:1.1em;height:.88em}',
        '.ot-more{margin-left:.45em;padding:0 .4em;border-radius:.5em;font-size:.95em;font-weight:700;color:#eef3ff;background:#26344f}',

        /* «продовжити перегляд» — тонким рядком */
        '.ot-page .online-prestige-watched{margin:0 0 .5em !important;border-radius:.75em;background:#121c30 !important;-webkit-transform:none !important;transform:none !important}',
        '.ot-page .online-prestige-watched::after{display:none !important}',
        '.ot-page .online-prestige-watched.focus{background:#22345a !important;box-shadow:0 0 0 .19em #ffc72c !important}',
        '.ot-resume{flex-shrink:0;width:15em;margin-left:auto;padding-left:1em;text-align:right;white-space:nowrap;font-weight:600;color:#ffc72c}',

        '.ot-foot{position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;align-items:center;padding:1.2em 2em .9em;color:#eef3ff;background:linear-gradient(to top,rgba(10,18,32,1) 78%,rgba(10,18,32,0))}',
        '.ot-hint{display:flex;align-items:center;height:2.7em;margin-right:.75em;padding:0 1.1em;border-radius:.65em;font-size:1.1em;font-weight:700;background:#18243c}',
        '.ot-hint--main{color:#05080f;background:#ffc72c}',
        '.ot-hint b{margin-right:.6em;padding:.1em .5em;border-radius:.35em;font-weight:700;background:rgba(0,0,0,.25)}',
        '.ot-key{display:flex;margin-right:.45em}',
        '.ot-key svg{width:1.3em;height:1.3em}',
        '.ot-count{margin-left:auto;font-size:1.1em;color:#b4c2da}',

        '.ot-fact{display:flex;padding:.55em 0;font-size:1.2em;line-height:1.35}',
        '.ot-fact span{flex-shrink:0;width:8em;opacity:.7}',
        '.ot-fact b{font-weight:700}',

        '@media screen and (max-width:767px){',
        '.ot-page .explorer__files-head{padding:0 1em .4em !important}',
        '.ot-page .torrent-list{padding:0 .8em 2em !important}',
        '.ot-title-line{flex-wrap:wrap;font-size:1.5em}',
        '.ot-status{width:100%;margin-left:0;font-size:.65em}',
        '.ot-foot{display:none}',
        /* три поверхи: назва і плашка якості; озвучка; джерело і час */
        '.ot-cells{flex-wrap:wrap;height:auto;padding:.9em;font-size:1em}',
        '.ot-split{display:none}',
        '.ot-cells > .ot-name{order:1;flex:1 1 100%;margin:0}',
        '.ot-state + .ot-langs{order:2}.ot-state{order:0}.ot-state ~ .ot-name{flex:1 1 0}',
        '.ot-langs{order:2;width:100%;margin-top:.6em}',
        '.ot-extras{order:3;width:100%;margin-top:.55em}',
        '.ot-source{order:4;flex:1 1 8em;min-width:0;width:auto;margin:.6em 0 0}',
        '.ot-time{order:5;width:9.5em;margin:.6em 0 0 1em}',
        '.online-prestige.focus .ot-sub--ok{display:none}.online-prestige.focus .ot-sub{display:flex}.ot-flag{width:3.3em;height:2.2em}',
        '.online-prestige.focus .ot-sub.ot-sub--ok{display:none}',
        '}'
    ].join('\n');

    function start() {
        var style = document.createElement('style');
        style.id = 'ot-style';
        style.textContent = CSS;
        document.head.appendChild(style);
        extendMenu();
        watchFilter();
        watchTracks();
        Lampa.Listener.follow('request_secuses', onResponse);
        Lampa.Listener.follow('activity', onActivity);
        console.log('Онлайн-таблиця', VERSION, 'завантажено');
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
