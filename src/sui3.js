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
        try { if (window.__suiMemClear) window.__suiMemClear(); } catch (e) { }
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
