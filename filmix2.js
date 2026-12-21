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
        // Samsung (Tizen): постійний номер телевізора
        try { if (window.webapis && webapis.productinfo && webapis.productinfo.getDuid) { var d = webapis.productinfo.getDuid(); if (d) return cb('sm' + hash('samsung:' + d)); } } catch (e) { }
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
        // онлайн-джерела, їх список і пошук торентів — завжди з ID пристрою (і з домашньої адреси, коли сервер інший):
        // за ним сервер вирішує, чи пускати (Доступ: адміни / друзі)
        if (/\/lite\/|\/lifeevents|\/jm\/kgfilmix|\/api\/v2\.0\//.test(url)) return true;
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
    /* ---------- «Filmix 👑» у списку джерел — лише на пристрої з входом (код або логін) ---------- */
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
            var u = typeof input === 'string' ? input : (input && input.url) || '';
            var pr = f0.call(this, input, init);
            if (!/\/(lifeevents|lite\/events)\?/.test(u) || !window.Response) return pr;
            // список джерел через fetch: так само додаємо «Filmix 👑»
            return pr.then(function (res) {
                if (!FX_ON || !res || !res.ok) return res;
                return res.clone().text().then(function (t) {
                    try {
                        var p = patchList(t, u);
                        if (p === null) return res;
                        return new Response(p, { status: res.status, statusText: res.statusText, headers: res.headers });
                    } catch (e) { return res; }
                }, function () { return res; });
            });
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
            '.kg-fx__qr{margin:.8em auto 0;width:15em;height:15em;background:#fff;border-radius:.6em;padding:.6em;box-sizing:border-box}.kg-fx__qr img{width:100%;height:100%;display:block}' +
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
    /* Прив'язка через сайт Filmix: телевізор показує QR, людина відкриває його телефоном,
       входить у СВІЙ акаунт Filmix і підтверджує. Пароль у Каганець не вводиться. */
    function isPhone() {
        try { if (Lampa.Platform.is('webos') || Lampa.Platform.is('tizen')) return false; } catch (e) { }
        return !!(window.KgApp || 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0);
    }
    function qrLogin() {
        var phone = isPhone();
        var body = modal('<div class="kg-fx__wait">Отримую QR-код…</div>');
        fx('qrstart', function (r) {
            if (!r || !r.ok) { body.html('<div class="kg-fx__hint" style="text-align:center">' + esc((r && r.msg) || 'Сервер не відповів') + '</div>'); return; }
            var site = 'kaganets.pp.ua/jm/fx';
            var codeHtml = r.short ? '<div class="kg-fx__code">' + esc(r.short) + '</div>' : '';
            body.html(phone || !r.svg ?
                (phone ? '<div class="kg-fx__hint">Натисніть кнопку — відкриється сайт Filmix. Увійдіть у <b>свій</b> акаунт і підтвердіть, потім знову відкрийте Каганець.</div>' +
                    '<div style="text-align:center"><div class="kg-fx__btn kg-fx__open selector">Відкрити сайт Filmix</div></div>' +
                    (r.short ? '<div class="kg-fx__hint" style="text-align:center;margin-top:1em">З іншого пристрою: <b>' + site + '</b>, код <b style="color:#ffc81e;letter-spacing:.12em">' + esc(r.short) + '</b></div>' : '') :
                '<div class="kg-fx__hint">1. Відкрийте в браузері <b>' + site + '</b><br>2. Введіть код:</div>' + codeHtml +
                '<div class="kg-fx__hint">3. Увійдіть у <b>свій</b> акаунт Filmix і підтвердіть.</div>') :
                '<div class="kg-fx__hint">Наведіть камеру телефона на QR-код, увійдіть у <b>свій</b> акаунт Filmix і підтвердіть</div>' +
                '<div class="kg-fx__qr"><img src="' + r.svg + '"></div>' +
                (r.short ? '<div class="kg-fx__hint" style="text-align:center;margin-top:.7em">або відкрийте <b>' + site + '</b> і введіть код <b style="color:#ffc81e;letter-spacing:.12em">' + esc(r.short) + '</b></div>' : '') +
                '<div class="kg-fx__wait">Чекаю підтвердження на сайті Filmix…</div>' +
                '<div class="kg-fx__btn selector">Скасувати</div>');
            body.find('.kg-fx__btn').not('.kg-fx__open').on('hover:enter click', function () { clearInterval(timer); Lampa.Modal.close(); back(); });
            body.find('.kg-fx__open').on('hover:enter click', function () { try { if (window.KgApp && KgApp.openUrl) return KgApp.openUrl(r.link); } catch (e) { } location.href = r.link; });
            try { Lampa.Controller.collectionSet(body); Lampa.Controller.collectionFocus(body.find('.selector')[0], body); } catch (e) { }
            var t0 = Date.now();
            clearInterval(timer);
            timer = setInterval(function () {
                if (Date.now() - t0 > 900000) {
                    clearInterval(timer);
                    body.find('.kg-fx__wait').text('QR-код застарів. Закрийте вікно і візьміть новий.');
                    return;
                }
                fx('qrcheck', function (d) {
                    if (d && d.ok) { clearInterval(timer); FX_ON = true; done(body, d); }
                    else if (d && d.msg && !d.wait) { clearInterval(timer); body.find('.kg-fx__wait').text(d.msg); }
                });
            }, 3000);
        });
    }


    /* Ввести код (з телевізора чи цього пристрою) прямо в Каганці: далі відкриється сайт Filmix для підтвердження */
    function codeEnter() {
        Lampa.Input.edit({ title: 'Код із 6 цифр', value: '', free: true, nosave: true }, function (v) {
            v = String(v || '').replace(/\D/g, '');
            if (!v) return back();
            if (v.length !== 6) { Lampa.Noty.show('Потрібно 6 цифр'); return back(); }
            var x = new XMLHttpRequest();
            xo.call(x, 'GET', '/jm/fxgo?c=' + v, true);
            x.timeout = 15000;
            x.onload = function () {
                var d = {}; try { d = JSON.parse(x.responseText); } catch (e) { }
                if (!d.ok || !d.url) { Lampa.Noty.show(d.msg || 'Код неправильний'); return back(); }
                openSite(d.url);
            };
            x.onerror = x.ontimeout = function () { Lampa.Noty.show('Сервер не відповів'); back(); };
            x.send();
        });
    }
    function openSite(url) {
        try { if (window.KgApp && KgApp.openUrl) { KgApp.openUrl(url); return; } } catch (e) { }
        Lampa.Select.show({
            title: 'Сайт Filmix',
            items: [{ title: 'Відкрити сайт Filmix', subtitle: 'Увійдіть у свій акаунт і підтвердіть. Потім закрийте й знову відкрийте Каганець' }],
            onSelect: function () { location.href = url; },
            onBack: back
        });
    }

    /* ---------------- Доступ: адміни / друзі / чужі (Налаштування → Доступ) ---------------- */
    function jm(path, cb) {
        var x = new XMLHttpRequest();
        x.open('GET', '/jm/' + path + (path.indexOf('?') < 0 ? '?' : '&') + 'box_mac=' + encodeURIComponent(devKey()) + '&t=' + Date.now(), true);
        x.timeout = 15000;
        x.onload = function () { var d = null; try { d = JSON.parse(x.responseText); } catch (e) { } cb(d, x.status); };
        x.onerror = x.ontimeout = function () { cb(null, 0); };
        x.send();
    }
    var ROLE = { admin: 'Адмін', friend: 'Друг', guest: 'Чужий' };
    function ago(t) {
        if (!t) return '';
        var m = Math.round((Date.now() / 1000 - t) / 60);
        return m < 2 ? 'щойно' : m < 60 ? m + ' хв тому' : m < 1440 ? Math.round(m / 60) + ' год тому' : Math.round(m / 1440) + ' дн тому';
    }
    function who(c) { return (c.name || c.dev || 'Пристрій') + (c.name && c.dev ? ' · ' + c.dev : ''); }
    function back() { try { Lampa.Controller.toggle('settings_component'); } catch (e) { try { Lampa.Controller.toggle('content'); } catch (x) { } } }
    function personMenu(c, kind, done) {
        var items = [];
        if (kind !== 'admin') items.push({ title: 'Зробити адміном', subtitle: 'Керує доступом, як ти', v: 'admin' });
        if (kind !== 'friend') items.push({ title: kind === 'request' ? 'Дозволити (друг)' : 'Зробити другом', subtitle: 'Дивиться все, керувати не може', v: 'friend' });
        if (kind !== 'request') items.push({ title: 'Прибрати (стане чужим)', v: 'guest' });
        else items.push({ title: 'Відхилити запит', v: 'deny' });
        items.push({ title: 'Перейменувати', subtitle: c.name || '', v: 'name' });
        Lampa.Select.show({
            title: who(c), items: items,
            onSelect: function (it) {
                var id = encodeURIComponent(c.id);
                if (it.v === 'name') {
                    return Lampa.Input.edit({ title: 'Ім’я (наприклад: Тато — LG)', value: c.name || '', free: true, nosave: true }, function (v) {
                        jm('users?id=' + id + '&name=' + encodeURIComponent(v || ''), function () { done(); });
                    });
                }
                jm('users?id=' + id + (it.v === 'deny' ? '&deny=1' : '&role=' + it.v), function (d) {
                    if (d && d.msg === 'self') Lampa.Noty.show('Себе з адмінів прибрати не можна');
                    done();
                });
            },
            onBack: done
        });
    }
    function adminMenu() {
        jm('users', function (d, st) {
            if (!d || st === 403) { Lampa.Noty.show('Керувати доступом може лише адмін'); return back(); }
            var list = function (title, arr, kind) {
                if (!arr.length) { Lampa.Noty.show('Порожньо'); return adminMenu(); }
                Lampa.Select.show({
                    title: title,
                    items: arr.map(function (c) { return { title: who(c) + (c.id === d.me ? ' (цей пристрій)' : ''), subtitle: (c.mail ? c.mail + ' · ' : '') + (c.t ? (kind === 'request' ? 'надіслав ' : 'був ') + ago(c.t) + ' · ' : '') + 'ID ' + c.id, c: c }; }),
                    onSelect: function (it) { personMenu(it.c, kind, adminMenu); },
                    onBack: adminMenu
                });
            };
            Lampa.Select.show({
                title: 'Доступ до Каганця',
                items: [
                    { title: (d.locked ? '🔒 Закрито для чужих' : '🔓 Відкрито для всіх'), subtitle: d.locked ? 'Дивляться лише адміни й друзі. Натисніть, щоб відкрити' : 'Дивиться будь-хто. Натисніть, щоб закрити для чужих', v: 'lock' },
                    { title: 'Запити на доступ (' + d.requests.length + ')', subtitle: 'Чужі пристрої, які пробували дивитися', v: 'req' },
                    { title: 'Друзі (' + d.friends.length + ')', v: 'fr' },
                    { title: 'Адміни (' + d.admins.length + ')', v: 'adm' },
                    { title: 'Додати за ID', subtitle: 'ID видно в «Доступ → Цей пристрій» на пристрої друга', v: 'add' }
                ],
                onSelect: function (it) {
                    if (it.v === 'lock') return jm('users?lock=' + (d.locked ? 0 : 1), function (r) { Lampa.Noty.show(r && r.locked ? 'Закрито для чужих' : 'Відкрито для всіх'); adminMenu(); });
                    if (it.v === 'add') return Lampa.Input.edit({ title: 'ID пристрою (наприклад ad1wbx7z91jhogvf)', value: '', free: true, nosave: true }, function (v) {
                        v = String(v || '').trim().toLowerCase().replace(/\s+/g, '');
                        if (!v) return adminMenu();
                        if (!/^[a-z0-9@._+-]{4,80}$/.test(v)) { Lampa.Noty.show('Такого ID не буває — перевірте символи'); return adminMenu(); }
                        Lampa.Select.show({
                            title: 'Ким додати ' + v + '?',
                            items: [{ title: 'Друг', v: 'friend' }, { title: 'Адмін', v: 'admin' }],
                            onSelect: function (x) {
                                jm('users?id=' + encodeURIComponent(v) + '&role=' + x.v, function (r) {
                                    Lampa.Noty.show(r && r.msg === x.v ? 'Додано: ' + v + ' — ' + (x.v === 'admin' ? 'адмін' : 'друг') : 'Не вдалося додати');
                                    adminMenu();
                                });
                            },
                            onBack: adminMenu
                        });
                    });
                    if (it.v === 'req') return list('Запити на доступ', d.requests, 'request');
                    if (it.v === 'fr') return list('Друзі', d.friends, 'friend');
                    list('Адміни', d.admins, 'admin');
                },
                onBack: back
            });
        });
    }
    function claim() {
        Lampa.Input.edit({ title: 'Код адміна (6 цифр з Cloud Shell)', value: '', free: true, nosave: true }, function (v) {
            v = String(v || '').replace(/\D/g, '');
            if (!v) return back();
            jm('claim?code=' + v, function (r) {
                Lampa.Noty.show(r && r.ok ? 'Готово: цей пристрій — адмін' : (r && r.msg) || 'Сервер не відповів');
                back();
            });
        });
    }
    function accessStart() {
        var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
        Lampa.SettingsApi.addComponent({ component: 'kg_access', name: 'Доступ', icon: ICON });
        Lampa.SettingsApi.addParam({
            component: 'kg_access', param: { name: 'kg_access_me', type: 'static' }, field: { name: 'Цей пристрій', description: 'Перевіряю…' },
            onRender: function (item) {
                var el = item.find('.settings-param__descr');
                jm('whoami', function (r) {
                    if (!r) return el.text('Сервер не відповів');
                    el.html((ROLE[r.role] || 'Чужий') + (r.name ? ' · ' + r.name : '') + '<br>ID: ' + r.id + '<br>Сервер: ' + (r.locked ? 'закрито для чужих' : 'відкрито для всіх'));
                });
            }
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_access', param: { name: 'kg_access_admin', type: 'button' },
            field: { name: 'Керувати доступом', description: 'Адміни, друзі, запити чужих, закрити/відкрити сервер' }, onChange: adminMenu
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_access', param: { name: 'kg_access_claim', type: 'button' },
            field: { name: 'Я адмін — ввести код', description: 'Одноразовий код з Cloud Shell (lampac/admin.sh)' }, onChange: claim
        });
        // «Доступ» — найперший розділ у Налаштуваннях
        Lampa.Settings.listener.follow('open', function (e) {
            if (e.name !== 'main') return;
            var b = $(e.body), me = b.find('[data-component="kg_access"]'), first = b.find('.settings-folder').first();
            if (me.length && first.length && me[0] !== first[0]) me.insertBefore(first);
        });
        // чужий на закритому сервері: екран «Немає доступу» на весь Каганець, доки адмін не дозволить
        var gate = null, gateT = null;
        var unblock = function () {
            if (!gate) return;
            clearInterval(gateT); gate.remove(); gate = null;
            try { Lampa.Controller.toggle('content'); } catch (e) { }
            Lampa.Noty.show('Доступ дозволено — приємного перегляду');
        };
        var block = function (r) {
            if (gate) return;
            var form = { name: '', mail: '' }, sent = false;
            var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
            var row = 'display:block;margin:.5em auto;width:70%;padding:.6em 1em;border-radius:.4em;background:rgba(255,255,255,.08);text-align:left';
            gate = $('<div style="position:fixed;inset:0;z-index:99999;background:#0b0f17;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font-size:1.5em;line-height:1.6;padding:1.5em"><div style="width:100%"></div></div>');
            var box = gate.children();
            var paint = function () {
                if (sent) {
                    box.html('<div style="font-size:2.4em">🔒</div><div style="font-size:1.4em;font-weight:700;margin:.3em 0">Запит надіслано</div>' +
                        '<div style="opacity:.85">Дякуємо, ' + esc(form.name) + '!<br>Щойно адмін дозволить — екран зникне сам.</div>' +
                        '<div style="margin-top:1em;opacity:.6">ID пристрою: <b>' + r.id + '</b></div>');
                    return;
                }
                var inp = 'display:block;margin:.5em auto;width:70%;box-sizing:border-box;padding:.6em 1em;border-radius:.4em;border:2px solid transparent;background:#1f2530;color:#fff;font-size:1em;outline:none';
                box.html('<div style="font-size:2.4em">🔒</div><div style="font-size:1.4em;font-weight:700;margin:.2em 0">Немає доступу</div>' +
                    '<div style="opacity:.85;margin-bottom:.6em">Цей Каганець — лише для своїх. Напишіть ім’я і пошту та надішліть запит адміну.</div>' +
                    '<input class="selector kg-g" data-f="name" type="text" autocomplete="name" placeholder="Ваше ім’я" style="' + inp + '">' +
                    '<input class="selector kg-g" data-f="mail" type="email" autocomplete="email" placeholder="Ваша пошта" style="' + inp + '">' +
                    '<div class="selector kg-g" data-f="send" style="' + row + ';text-align:center;background:#2f6fde;font-weight:700">Надіслати адміну</div>' +
                    '<div class="kg-err" style="color:#ff8a8a;min-height:1.6em"></div>' +
                    '<div style="opacity:.5;font-size:.8em">ID пристрою: ' + r.id + '</div>');
                /* звичайні поля введення: на телефоні — дотик, на пульті — OK відкриває клавіатуру пристрою */
                box.find('input').val(function () { return form[$(this).data('f')] || ''; })
                    .on('input change', function () { form[$(this).data('f')] = this.value.trim(); })
                    .on('hover:focus', function () { box.find('.kg-g').css('border-color', 'transparent'); $(this).css('border-color', '#fff'); })
                    .on('hover:enter', function () { try { this.focus(); } catch (e) { } })
                    .on('keydown', function (e) {
                        if (e.keyCode === 13) { this.blur(); step(1); }
                        else if (e.keyCode !== 38 && e.keyCode !== 40) e.stopPropagation();   // букви, «стерти» — полю, не Lampa
                    });
                box.find('[data-f="send"]').on('hover:enter click', function () { box.find('input').each(function () { form[$(this).data('f')] = this.value.trim(); }); act('send'); })
                    .on('hover:focus', function () { box.find('input').css('border-color', 'transparent'); });
                focus();
            };
            var focus = function (f) {
                try {
                    Lampa.Controller.collectionSet(box);
                    var el = f ? box.find('[data-f="' + f + '"]')[0] : box.find('.kg-g')[0];
                    Lampa.Controller.collectionFocus(el, box);
                } catch (e) { }
            };
            var step = function (d) {
                try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { }
                var els = box.find('.kg-g'), cur = els.index(els.filter('.focus'));
                var n = Math.max(0, Math.min(els.length - 1, (cur < 0 ? 0 : cur) + d));
                if (els[n]) focus($(els[n]).data('f'));
            };
            var act = function () {
                var err = box.find('.kg-err');
                if (!form.name) return err.text('Введіть ім’я');
                if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(form.mail || '')) return err.text('Введіть правильну пошту');
                err.text('Надсилаю…');
                jm('askaccess?name=' + encodeURIComponent(form.name) + '&mail=' + encodeURIComponent(form.mail), function (x) {
                    if (x && x.ok) { sent = true; paint(); } else err.text('Не вдалося надіслати — спробуйте ще раз');
                });
            };
            $('body').append(gate);
            try {
                Lampa.Controller.add('kg_gate', {
                    toggle: function () { focus(); },
                    up: function () { step(-1); }, down: function () { step(1); },
                    left: function () { }, right: function () { }, back: function () { }
                });
                Lampa.Controller.toggle('kg_gate');
            } catch (e) { }
            paint();
            gateT = setInterval(function () {
                jm('whoami', function (x) { if (x && x.allowed) unblock(); });
            }, 8000);
        };
        var check = function () { jm('whoami', function (r) { if (r && !r.allowed) block(r); }); };
        setTimeout(check, 1500);
    }
    function start() {
        settle();
        try { accessStart(); } catch (e) { }
        fx('status', function (r) { FX_ON = !!(r && r.on); });
        var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>';
        Lampa.SettingsApi.addComponent({ component: 'kg_filmix', name: 'Filmix', icon: ICON });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_status', type: 'static' }, field: { name: 'Стан', description: 'Перевіряю…' },
            onRender: function (item) { var d = item.find('.settings-param__descr'); fx('status', function (r) { d.html(statusHtml(r)); }); }
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_qr', type: 'button' },
            field: { name: 'Прив\'язати через сайт Filmix', description: 'Покажу QR-код і код із 6 цифр — увійдіть у свій акаунт Filmix і підтвердіть' }, onChange: qrLogin
        });
        Lampa.SettingsApi.addParam({
            component: 'kg_filmix', param: { name: 'kg_filmix_enter', type: 'button' },
            field: { name: 'Ввести код', description: 'Код із 6 цифр з телевізора чи цього пристрою — далі підтвердження на сайті Filmix' }, onChange: codeEnter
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
