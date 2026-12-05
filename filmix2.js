/*!
 * «Filmix» для Каганця: Filmix бачить лише пристрій, де увійшли у свій акаунт (новий Filmix, логін і пароль).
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
        if (url.indexOf('/lite/') >= 0 || url.indexOf('/jm/kgfilmix') >= 0) return true;   // і з домашньої адреси, коли сервер інший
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
    /* ---------- «Filmix 👑» у списку джерел — лише на пристрої, де виконано вхід ---------- */
    var FX_ON = false;
    var rtGet = (Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseText') || {}).get;
    function fxItem(url) {
        var origin = location.origin;
        try { var m = /^(https?:\/\/[^\/]+)/.exec(url); if (m) origin = m[1]; } catch (e) { }
        return { name: 'Filmix \ud83d\udc51', url: origin + '/jm/kgfilmix', index: 0, show: true, balanser: 'kgfilmix', rch: false };
    }
    function patchList(text, url) {
        var d = JSON.parse(text), it = fxItem(url);
        var has = function (arr) { return arr.some(function (x) { return x && x.balanser === 'kgfilmix'; }); };
        if (Array.isArray(d)) { if (!has(d)) d.unshift(it); return JSON.stringify(d); }
        if (d && Array.isArray(d.online)) { if (!has(d.online)) d.online.unshift(it); return JSON.stringify(d); }
        return null;
    }
    function hookList(x, url) {
        x.addEventListener('readystatechange', function () {
            if (x.readyState !== 4 || !FX_ON || !rtGet) return;
            try {
                var t = patchList(rtGet.call(x), url);
                if (t === null) return;
                Object.defineProperty(x, 'responseText', { configurable: true, value: t });
                if (!x.responseType || x.responseType === 'text') Object.defineProperty(x, 'response', { configurable: true, value: t });
            } catch (e) { }
        });
    }
    var xo = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, url) {
        var a = Array.prototype.slice.call(arguments);
        a[1] = addKey(url);
        try { if (typeof url === 'string' && /\/(lifeevents|lite\/events)\?/.test(url)) hookList(this, url); } catch (e) { }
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
        if (!d || !d.on) return 'Не виконано вхід — Filmix на цьому пристрої не показується';
        var t = (d.login || '?'), plan = d.plan || (d.pro ? 'PRO' : '');
        if (plan) t += ' · ' + plan;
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
            'Вхід виконано' +
            '<br>Перезапустіть Каганець — «Filmix 👑» з\'явиться серед джерел</div>' +
            '<div class="kg-fx__btn selector">Перезапустити</div>');
        body.find('.kg-fx__btn').on('hover:enter click', function () { location.reload(); });
        try { Lampa.Controller.collectionSet(body); Lampa.Controller.collectionFocus(body.find('.selector')[0], body); } catch (e) { }
    }
    function ask(title, cb) {
        Lampa.Input.edit({ title: title, value: '', free: true, nosave: true }, function (v) { v = (v || '').trim(); if (!v) return back(); cb(v); });
    }
    function login() {
        ask('Filmix: логін або email', function (user) {
            ask('Filmix: пароль', function (pass) {
                Lampa.Noty.show('Перевіряю вхід у Filmix…');
                var x = new XMLHttpRequest();
                xo.call(x, 'POST', '/jm/filmix/login', true);
                x.setRequestHeader('Content-Type', 'application/json');
                x.timeout = 45000;
                x.onload = function () {
                    var d = {}; try { d = JSON.parse(x.responseText); } catch (e) { }
                    if (!d.ok) { Lampa.Noty.show(d.msg || 'Не вдалося увійти'); return back(); }
                    done(modal(''), d);
                };
                x.onerror = x.ontimeout = function () { Lampa.Noty.show('Сервер не відповів'); back(); };
                x.send(JSON.stringify({ token: devKey(), user: user, pass: pass }));
            });
        });
    }

    /* Вхід з телефона: телевізор показує код, людина вводить його на kaganets.pp.ua/jm/fx разом з логіном і паролем */
    function phoneLogin() {
        var body = modal('<div class="kg-fx__wait">Отримую код…</div>');
        fx('pair', function (r) {
            if (!r || !r.code) { body.html('<div class="kg-fx__hint" style="text-align:center">' + esc((r && r.msg) || 'Сервер не відповів') + '</div>'); return; }
            var site = 'kaganets.pp.ua/jm/fx';
            body.html('<div class="kg-fx__hint">1. На телефоні відкрийте <b>' + site + '</b><br>2. Введіть код:</div>' +
                '<div class="kg-fx__code">' + esc(r.code) + '</div>' +
                '<div class="kg-fx__hint">3. Введіть свій логін і пароль від Filmix і натисніть «Увійти».</div>' +
                '<div class="kg-fx__wait">Чекаю на вхід з телефона… Код дійсний 10 хвилин</div>' +
                '<div class="kg-fx__btn selector">Скасувати</div>');
            body.find('.kg-fx__btn').on('hover:enter click', function () { clearInterval(timer); Lampa.Modal.close(); back(); });
            try { Lampa.Controller.collectionSet(body); Lampa.Controller.collectionFocus(body.find('.selector')[0], body); } catch (e) { }
            var t0 = Date.now();
            clearInterval(timer);
            timer = setInterval(function () {
                if (Date.now() - t0 > 600000) {
                    clearInterval(timer);
                    body.find('.kg-fx__wait').text('Код застарів. Закрийте вікно і візьміть новий код.');
                    return;
                }
                fx('status', function (d) {
                    if (d && d.on) { clearInterval(timer); FX_ON = true; done(body, d); }
                });
            }, 3000);
        });
    }

    function start() {
        settle();
        fx('status', function (r) { FX_ON = !!(r && r.on); });
        var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>';
        Lampa.SettingsApi.addComponent({ component: 'kg_filmix', name: 'Filmix', icon: ICON });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_status', type: 'static' }, field: { name: 'Стан', description: 'Перевіряю…' },
            onRender: function (item) { var d = item.find('.settings-param__descr'); fx('status', function (r) { d.html(statusHtml(r)); }); }
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_phone', type: 'button' },
            field: { name: 'Увійти з телефона', description: 'Телевізор покаже код — логін і пароль вводите на телефоні' }, onChange: phoneLogin
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_login', type: 'button' },
            field: { name: 'Увійти пультом', description: 'Логін і пароль вводяться на телевізорі' }, onChange: login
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
