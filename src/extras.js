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

    function badgeRow(title, list) {
        var max = parseInt(S('bdg_max', '8'), 10) || 8, seen = {}, out = [];
        for (var i = 0; i < list.length && out.length < max; i++) {
            var r = list[i];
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
            var row = badgeRow(title, list);
            if (row) t.parentNode.insertBefore(row, t.nextSibling);
        });
    }
    function scan(root) {
        if (!root || !root.querySelectorAll) return;
        if (root.classList && root.classList.contains('torrent-item')) markTorrent(root);
        var l = root.querySelectorAll('.torrent-item');
        for (var i = 0; i < l.length; i++) markTorrent(l[i]);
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
        '.kg-actors .card__type{display:none!important}',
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
        'Название источника': 'Назва джерела', 'Порог просмотра': 'Поріг перегляду', 'Скрыть просмотренные': 'Приховати переглянуте'
    };
    function ukLines() {
        var els = document.querySelectorAll('.items-line__title, .head__title, .settings-param__name, .settings-folder__name, .menu__text, .selectbox-item__title');
        for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el.children.length) continue;
            var t = el.textContent.trim(), n = UK_LINES[t];
            if (!n && /^Фильмы \d/.test(t)) n = t.replace('Фильмы', 'Фільми');
            if (n) el.textContent = n;
        }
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
                if (d.source && !/^(tmdb|cub|l?num|numparser)/i.test(d.source) && (d.source + '').toLowerCase() !== ns && !tm) return;
                id = d.id; shown = d.title || d.name;
                type = d.media_type === 'tv' || d.media_type === 'movie' ? d.media_type
                    : (+d.number_of_seasons > 0 || d.first_air_date || d.original_name || (d.name && !d.title && !d.original_title && !d.release_date)) ? 'tv' : 'movie';
            }
            var el = card.querySelector('.card__title') || leaf(card, shown);
            if (!el || !isRu(el.textContent)) return;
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

    /* ---------------- Меню «Актори» + пошук актора ---------------- */
    var ACT_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7" r="4"/><path d="M2 21v-1a7 7 0 0 1 11.5-5.4"/><circle cx="17.5" cy="17.5" r="3"/><path d="M20 20l2 2"/></svg>';
    function actorsOpen(q) {
        var o = { url: 'person/popular', title: 'Актори', component: 'category_full', source: 'tmdb', page: 1, kg_actors: true };
        if (q) { o.url = 'search/person'; o.query = encodeURIComponent(q); o.title = 'Актори: ' + q; }
        Lampa.Activity.push(o);
    }
    function actorsSearch() {
        Lampa.Input.edit({ title: 'Пошук актора', value: '', free: true, nosave: true }, function (v) {
            v = (v || '').trim();
            if (v) actorsOpen(v); else Lampa.Controller.toggle('content');
        });
    }
    function actorsStart() {
        if (!on('actors_menu', true)) return;
        // пункт меню одразу після «Особи»
        if (!$('.menu .menu__item[data-action="kg_actors"]').length) {
            var item = Lampa.Menu.addButton(ACT_ICO, 'Актори', function () { actorsOpen(); }).attr('data-action', 'kg_actors');
            var after = $('.menu .menu__item[data-action="myperson"]');
            if (after.length) after.after(item);
        }
        // кнопка пошуку в шапці — лише на екрані «Актори»
        var btn = $('<div class="head__action selector kg-actor-search hide">' + ACT_ICO + '</div>');
        Lampa.Head.addElement ? Lampa.Head.addElement(btn, actorsSearch) : ($('.head__actions').prepend(btn), btn.on('hover:enter', actorsSearch));
        Lampa.Listener.follow('activity', function (e) {
            if (e.type !== 'start') return;
            var a = !!(e.object && e.object.kg_actors);
            btn.toggleClass('hide', !a);
            if (a) { try { e.object.activity.render().addClass('kg-actors'); } catch (er) { } }
        });
        // картка особи в категорії → сторінка актора (а не «фільм»)
        var A = Lampa.Activity;
        if (!A.__kgActors) {
            A.__kgActors = true;
            var push = A.push;
            A.push = function (o) {
                var c = o && o.component === 'full' && o.card;
                if (c && !c.poster_path && !c.media_type && (c.known_for_department || c.known_for || c.profile_path !== undefined)) {
                    return push.call(A, { url: '', title: Lampa.Lang.translate('title_person'), component: 'actor', id: c.id, source: 'tmdb', job: (c.known_for_department || 'acting').toLowerCase() });
                }
                return push.apply(A, arguments);
            };
        }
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
        add({ component: SX, param: { name: P + 'actors_menu', type: 'trigger', 'default': true }, field: { name: 'Пункт «Актори» в меню', description: 'Усі популярні актори з TMDB (до 10 000, гортаються сторінками) + кнопка пошуку актора вгорі. Діє після перезапуску' } });
        add({ component: SX, param: { name: P + 'h2', type: 'title' }, field: { name: 'Бейджі в торентах' } });
        add({ component: SX, param: { name: P + 'bdg_on', type: 'trigger', 'default': true }, field: { name: 'Показувати бейджі', description: 'Значки 4K, HDR, Dolby Vision, Atmos, кодек, джерело — під назвою роздачі' }, onChange: rescan });
        var sv = {};
        SETS.forEach(function (s) { sv[s[0]] = s[1]; });
        add({ component: SX, param: { name: P + 'bdg_set', type: 'select', values: sv, 'default': 'min_mixed' }, field: { name: 'Набір бейджів', description: 'Відкрий список торентів, щоб побачити вигляд' }, onChange: rescan });
        add({ component: SX, param: { name: P + 'bdg_size', type: 'select', values: { s: 'Малі', m: 'Середні', l: 'Великі' }, 'default': 'm' }, field: { name: 'Розмір бейджів' }, onChange: rescan });
        add({ component: SX, param: { name: P + 'bdg_max', type: 'select', values: { '4': '4', '6': '6', '8': '8', '12': '12', '20': '20' }, 'default': '8' }, field: { name: 'Найбільше бейджів на роздачу' }, onChange: rescan });
        add({ component: SX, param: { name: P + 'bdg_url', type: 'input', values: '', 'default': '', placeholder: 'https://…/badges.json' }, field: { name: 'Свій набір (URL)', description: 'Одна адреса JSON у форматі Nuvio. Якщо заповнено — замість вибраного вище. Pastebin не працює (крім уже доданих)' }, onChange: rescan });
    }

    function start() {
        injectCss();
        settings();
        try { if (window.__suiMemClear) window.__suiMemClear(); } catch (e) { }
        watchTorrents();
        ukStart();
        try { actorsStart(); } catch (e) { }
        setTimeout(holRender, 1500);
        setInterval(holRender, 30 * 60 * 1000);
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
