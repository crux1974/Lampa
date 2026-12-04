/*!
 * «Filmix» для Каганця: Filmix бачить лише пристрій, де активовано свій акаунт (код або ключ).
 * Активація прив'язана до самого пристрою (номер телевізора LG / номер Android),
 * тому лишається після оновлення й перевстановлення застосунку.
 * Налаштування → Filmix.
 */
(function () {
    'use strict';
    if (window.kg_filmix_plugin) return;
    window.kg_filmix_plugin = true;

    /* ---------- ключ пристрою (користувач його не бачить) ---------- */
    var KEY = 'kg_fx_dev';
    function hash(s) {   // FNV-1a 64 → 16 знаків
        var h1 = 0x811c9dc5, h2 = 0x01000193;
        for (var i = 0; i < s.length; i++) {
            var c = s.charCodeAt(i);
            h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
            h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
        }
        return ('0000000' + h1.toString(36)).slice(-7) + ('0000000' + h2.toString(36)).slice(-7);
    }
    function stored() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
    function save(k) { try { localStorage.setItem(KEY, k); } catch (e) { } }
    function devKey() {
        var k = stored();
        if (!k) {
            var a = 'abcdefghijkmnpqrstuvwxyz23456789';
            k = 'r';
            for (var i = 0; i < 13; i++) k += a.charAt(Math.floor(Math.random() * a.length));
            save(k);
        }
        return k;
    }
    // постійний номер пристрою: Android-застосунок або телевізор LG
    function hardwareId(cb) {
        try { if (window.KgApp && KgApp.deviceId) { var a = KgApp.deviceId(); if (a) return cb('ad' + hash('android:' + a)); } } catch (e) { }
        try {
            if (window.webOS && webOS.service && webOS.service.request) {
                var done = false;
                setTimeout(function () { if (!done) { done = true; cb(''); } }, 4000);
                return webOS.service.request('luna://com.webos.service.sm', {
                    method: 'deviceid/getIDs', parameters: { idType: ['LGUDID'] },
                    onSuccess: function (r) {
                        if (done) return; done = true;
                        var v = r && r.idList && r.idList[0] && r.idList[0].idValue;
                        cb(v ? 'lg' + hash('lg:' + v) : '');
                    },
                    onFailure: function () { if (!done) { done = true; cb(''); } }
                });
            }
        } catch (e) { }
        cb('');
    }
    function settle() {
        hardwareId(function (hw) {
            var cur = devKey(), olds = [];
            try { var legacy = localStorage.getItem('srv_device_id'); if (legacy) olds.push(legacy); } catch (e) { }
            if (hw && hw !== cur) { olds.unshift(cur); save(hw); }
            var me = devKey(), doneKey = 'kg_fx_adopted_' + me;
            // старий вхід переносимо лише один раз (щоб після «Вийти» він не повертався сам)
            try { if (localStorage.getItem(doneKey)) return; localStorage.setItem(doneKey, '1'); } catch (e) { }
            olds.forEach(function (o) { if (o && o !== me) fx('adopt&from=' + encodeURIComponent(o), function () { }); });
        });
    }

    /* ---------- ключ — у запити до свого сервера (за ним Lampac бере Filmix саме цього пристрою) ---------- */
    function ours(url) {
        if (url.indexOf('/fxproxy/') >= 0) return false;
        if (url.indexOf('/lite/') >= 0) return true;
        if (/^\//.test(url) && !/^\/\//.test(url)) return true;
        try { return url.indexOf(location.origin + '/') === 0; } catch (e) { return false; }
    }
    function addKey(url) {
        try {
            if (typeof url !== 'string' || !ours(url)) return url;
            if (/\.(js|css|png|jpe?g|svg|webp|gif|woff2?|ico|json)(\?|$)/i.test(url) && url.indexOf('/lite/') < 0) return url;
            // ключ цього пристрою — завжди наш: навіть якщо в запиті вже є порожній чи чужий token
            var k = encodeURIComponent(devKey());
            ['token', 'box_mac'].forEach(function (p) {   // Lampac упізнає пристрій за box_mac, потім за token
                var re = new RegExp('([?&]' + p + '=)[^&#]*', 'g');
                if (re.test(url)) url = url.replace(re, '$1' + k);
                else url += (url.indexOf('?') < 0 ? '?' : '&') + p + '=' + k;
            });
        } catch (x) { }
        return url;
    }
    /* Озвучки, які Filmix заблокував у країні сервера (файл …/abuse_*.mp4 = реклама замість фільму) — ховаємо */
    function cleanJson(o) {
        if (!o || typeof o !== 'object') return o;
        var q = o.quality, bad = 0, good = 0;
        if (q && typeof q === 'object') {
            Object.keys(q).forEach(function (k) {
                var u = q[k] && typeof q[k] === 'object' ? q[k].url : q[k];
                if (isAbuse(u)) { delete q[k]; bad++; } else good++;
            });
        }
        if (isAbuse(o.url)) {
            if (!good) return null;
            var best = Object.keys(q).sort(function (a, b) { return (parseInt(b, 10) || 0) - (parseInt(a, 10) || 0); })[0];
            o.url = q[best] && typeof q[best] === 'object' ? q[best].url : q[best];
        }
        return o;
    }
    function filterFilmix(text) {
        try {
            if (!text || text.indexOf('abuse') < 0) return text;
            var t = text.trim();
            if (t.charAt(0) === '{' || t.charAt(0) === '[') {
                var j = JSON.parse(t);
                if (j && j.data && j.data.length) j.data = j.data.map(cleanJson).filter(Boolean);
                return JSON.stringify(j);
            }
            var doc = new DOMParser().parseFromString('<div id="kgfx">' + text + '</div>', 'text/html'), root = doc.getElementById('kgfx');
            Array.prototype.slice.call(root.querySelectorAll('[data-json]')).forEach(function (el) {
                var j = null;
                try { j = JSON.parse(el.getAttribute('data-json')); } catch (e) { return; }
                if (!j || !(j.url || j.quality)) return;
                var c = cleanJson(j);
                if (!c) el.parentNode.removeChild(el); else el.setAttribute('data-json', JSON.stringify(c));
            });
            return root.innerHTML;
        } catch (e) { return text; }
    }
    function isAbuse(u) { return typeof u === 'string' && /\/abuse[_.-]/i.test(u); }
    var RT = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseText');
    var xo = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, url) {
        var a = Array.prototype.slice.call(arguments);
        a[1] = addKey(url);
        if (RT && RT.get && typeof url === 'string' && url.indexOf('/lite/filmix') >= 0) {
            var xhr = this, cache = null;
            try {
                Object.defineProperty(xhr, 'responseText', { configurable: true, get: function () {
                    var raw = RT.get.call(xhr);
                    if (xhr.readyState !== 4) return raw;
                    if (cache === null) cache = filterFilmix(raw);
                    return cache;
                } });
                Object.defineProperty(xhr, 'response', { configurable: true, get: function () { return xhr.responseText; } });
            } catch (e) { }
        }
        return xo.apply(this, a);
    };
    if (window.fetch) {
        var f0 = window.fetch;
        window.fetch = function (input, init) {
            if (typeof input === 'string') input = addKey(input);
            return f0.call(this, input, init);
        };
    }

    /* ---------- запити до сервера ---------- */
    function fx(path, ok) {
        var x = new XMLHttpRequest(), extra = '', amp = path.indexOf('&');
        if (amp >= 0) { extra = path.slice(amp); path = path.slice(0, amp); }
        xo.call(x, 'GET', '/jm/filmix/' + path + '?token=' + encodeURIComponent(devKey()) + '&box_mac=' + encodeURIComponent(devKey()) + extra, true);
        x.timeout = 20000;
        x.onload = function () { var d = {}; try { d = JSON.parse(x.responseText); } catch (e) { } ok(d, x.status); };
        x.onerror = x.ontimeout = function () { ok({ ok: false, msg: 'Сервер не відповів' }, 0); };
        x.send();
    }

    /* ---------- інтерфейс ---------- */
    function esc(t) { return (t + '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    var timer = null;
    function back() { try { Lampa.Controller.toggle('settings_component'); } catch (e) { } }
    var CROWN = '<svg viewBox="0 0 24 24" style="width:1em !important;height:1em !important;display:inline-block;vertical-align:-0.12em;margin-right:.3em"><path fill="#ffc81e" d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z"/><rect x="5" y="19" width="14" height="2" rx="1" fill="#ffc81e"/></svg>';
    function planText(d) {
        if (!d || !d.on) return 'Не активовано — Filmix на цьому пристрої не показується';
        var t = (d.login || '?'), plan = d.plan || (d.pro ? 'PRO' : '');
        t += plan ? ' · ' + plan : ' · без підписки';
        if (d.until) t += ' · діє до ' + d.until;
        return t;
    }
    function statusHtml(d) { return (d && d.on && d.pro ? CROWN : '') + esc(planText(d)); }
    function css() {
        if (document.getElementById('kg-fx-css')) return;
        var st = document.createElement('style'); st.id = 'kg-fx-css';
        st.textContent = '.kg-fx{padding:1em 1.2em;text-align:center}' +
            '.kg-fx__code{font-size:4.2em;font-weight:900;letter-spacing:.18em;line-height:1.1;color:#ffc81e;margin:.1em 0 .35em;font-family:monospace}' +
            '.kg-fx__hint{font-size:1.05em;opacity:.85;text-align:left;line-height:1.6;max-width:34em;margin:0 auto}.kg-fx__hint b{color:#fff}' +
            '.kg-fx__wait{margin-top:1em;font-size:.95em;opacity:.6}.kg-fx__ok{font-size:1.6em;font-weight:700;margin:.3em 0}' +
            '.kg-fx__btn{display:inline-block;margin-top:1.1em;padding:.6em 1.4em;border-radius:.6em;background:rgba(255,255,255,.12)}.kg-fx__btn.focus{background:#fff;color:#000}';
        document.head.appendChild(st);
    }
    function modal(html) {
        css();
        var body = $('<div class="kg-fx">' + html + '</div>');
        Lampa.Modal.open({ title: 'Filmix', html: body, size: 'medium', onBack: function () { clearInterval(timer); Lampa.Modal.close(); back(); } });
        return body;
    }
    function done(body, r) {
        r.on = true;
        body.html('<div class="kg-fx__ok">' + (r.pro ? CROWN : '') + esc(r.login || '') + '</div>' +
            '<div class="kg-fx__hint" style="text-align:center">' +
            (r.plan ? 'Підписка <b>' + esc(r.plan) + '</b>' + (r.until ? ', діє до <b>' + esc(r.until) + '</b>' : '') : 'Без підписки PRO') +
            '<br>Перезапустіть Каганець — Filmix з\'явиться серед балансерів</div>' +
            '<div class="kg-fx__btn selector">Перезапустити</div>');
        body.find('.kg-fx__btn').on('hover:enter click', function () { location.reload(); });
        try { Lampa.Controller.collectionSet(body); Lampa.Controller.collectionFocus(body.find('.selector')[0], body); } catch (e) { }
    }
    function activate() {
        fx('start', function (d) {
            if (!d.ok) return Lampa.Noty.show(d.msg || 'Помилка');
            var body = modal('<div class="kg-fx__code">' + esc(d.user_code) + '</div>' +
                '<div class="kg-fx__hint">1. На телефоні відкрийте <b>filmix.my/consoles</b><br>2. Увійдіть у свій акаунт Filmix<br>' +
                '3. Введіть цей код і підтвердіть<br>4. Після підтвердження <b>перезапустіть Каганець</b></div>' +
                '<div class="kg-fx__wait">Чекаю підтвердження…</div><div class="kg-fx__btn selector">Скасувати</div>');
            body.find('.kg-fx__btn').on('hover:enter click', function () { clearInterval(timer); Lampa.Modal.close(); back(); });
            var n = 0;
            clearInterval(timer);
            timer = setInterval(function () {
                if (++n > 180) { clearInterval(timer); body.find('.kg-fx__wait').text('Код застарів — відкрийте активацію ще раз'); return; }
                fx('check', function (r) {
                    if (r.ok) { clearInterval(timer); done(body, r); }
                    else if (!r.wait) { clearInterval(timer); body.find('.kg-fx__wait').text(r.msg || 'Помилка'); }
                });
            }, 5000);
        });
    }
    function enterKey() {
        Lampa.Input.edit({ title: 'Ключ (токен) Filmix', value: '', free: true, nosave: true }, function (v) {
            v = (v || '').replace(/\s+/g, '');
            if (!v) return back();
            fx('token&value=' + encodeURIComponent(v), function (d) {
                if (!d.ok) { Lampa.Noty.show(d.msg || 'Помилка'); return back(); }
                done(modal(''), d);
            });
        });
    }

    /* і на всяк випадок — у самому плеєрі */
    function cleanItem(d) {
        if (!d || typeof d !== 'object') return;
        var q = d.quality;
        if (q && typeof q === 'object') {
            Object.keys(q).forEach(function (k) {
                var u = q[k] && typeof q[k] === 'object' ? q[k].url : q[k];
                if (isAbuse(u)) delete q[k];
            });
        }
        if (isAbuse(d.url) && q) {
            var best = Object.keys(q).map(function (k) { return { k: k, n: parseInt(k, 10) || 0 }; }).sort(function (a, b) { return b.n - a.n; })[0];
            if (best) d.url = q[best.k] && typeof q[best.k] === 'object' ? q[best.k].url : q[best.k];
        }
    }
    function abuseHook() {
        var PL = Lampa.Player;
        if (!PL || PL.__kgAbuse) return;
        PL.__kgAbuse = true;
        var op = PL.play, ol = PL.playlist;
        PL.play = function (d) { try { cleanItem(d); (d && d.playlist || []).forEach(cleanItem); } catch (e) { } return op.apply(this, arguments); };
        if (ol) PL.playlist = function (l) { try { (l || []).forEach(cleanItem); } catch (e) { } return ol.apply(this, arguments); };
    }

    function start() {
        settle();
        try { abuseHook(); } catch (e) { }
        var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>';
        Lampa.SettingsApi.addComponent({ component: 'kg_filmix', name: 'Filmix', icon: ICON });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_status', type: 'static' }, field: { name: 'Стан', description: 'Перевіряю…' },
            onRender: function (item) { var d = item.find('.settings-param__descr'); fx('status', function (r) { d.html(statusHtml(r)); }); }
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_code', type: 'button' },
            field: { name: 'Активувати акаунт кодом', description: 'Покажу код — введіть його на filmix.my/consoles' }, onChange: activate
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_key', type: 'button' },
            field: { name: 'Ввести ключ (токен)', description: 'Якщо маєте токен Filmix' }, onChange: enterKey
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_out', type: 'button' },
            field: { name: 'Вийти з Filmix на цьому пристрої' },
            onChange: function () { fx('logout', function () { Lampa.Noty.show('Filmix на цьому пристрої вимкнено. Перезапустіть Каганець'); }); }
        });
    }
    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
