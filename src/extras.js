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
