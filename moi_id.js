/*!
 * «Мій ID» для Lampa — показує, за чим сервер упізнає цей пристрій,
 * і передає цей ID у пошук торрентів, щоб сервер міг дати «своїм» більше
 * (польські роздачі тощо).
 * Налаштування → «ID для сервера».
 * Встановлення: Налаштування → Розширення → Додати плагін → https://crux1974.github.io/Lampa/moi_id.js
 */
(function () {
    'use strict';

    if (window.moi_id_plugin) return;
    window.moi_id_plugin = true;

    var COMPONENT = 'moi_id';
    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="12" r="2.5"/><path d="M14 10h4M14 14h4"/></svg>';

    function email() { return (Lampa.Storage.get('account_email', '') || '') + ''; }

    /* Власний ID пристрою: лежить прямо в localStorage, повз Lampa.Storage,
       тому CUB його не синхронізує — на кожному пристрої свій. */
    var KEY = 'srv_device_id';
    function uid() {
        var u = '';
        try { u = localStorage.getItem(KEY) || ''; } catch (e) {}
        if (!u) {
            var a = 'abcdefghijkmnpqrstuvwxyz23456789';
            for (var i = 0; i < 10; i++) u += a.charAt(Math.floor(Math.random() * a.length));
            try { localStorage.setItem(KEY, u); } catch (e) {}
        }
        return u;
    }

    /* ---------- ID у запити пошуку торрентів ---------- */
    /* box_mac=ID у запити до свого сервера: Lampac шукає «своїх» і за ним */
    function ours(url) {
        if (url.indexOf('/fxproxy/') >= 0) return false;
        if (url.indexOf('/api/v2.0/indexers/') >= 0 || url.indexOf('/lite/') >= 0) return true;
        if (url.indexOf('92-5-178-165.sslip.io') >= 0 || url.indexOf('92.5.178.165') >= 0) return true;
        if (/^\//.test(url) && !/^\/\//.test(url)) return true;
        try { return url.indexOf(location.origin + '/') === 0; } catch (e) { return false; }
    }

    function addIds(url) {
        try {
            if (typeof url !== 'string' || !ours(url)) return url;
            if (/\.(js|css|png|jpe?g|svg|webp|gif|woff2?|ico|json)(\?|$)/i.test(url) && url.indexOf('/api/') < 0 && url.indexOf('/lite/') < 0) return url;
            if (url.indexOf('box_mac=') < 0) url += (url.indexOf('?') < 0 ? '?' : '&') + 'box_mac=' + encodeURIComponent(uid());
            // token — за ним Lampac бере налаштування саме цього пристрою (свій Filmix)
            if (!/[?&]token=/.test(url)) url += '&token=' + encodeURIComponent(uid());
        } catch (x) {}
        return url;
    }

    var open = XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open = function (m, url) {
        var a = Array.prototype.slice.call(arguments);
        a[1] = addIds(url);
        return open.apply(this, a);
    };
    if (window.fetch) {
        var f = window.fetch;
        window.fetch = function (input, init) {
            if (typeof input === 'string') input = addIds(input);
            return f.call(this, input, init);
        };
    }

    /* ---------- розділ у налаштуваннях ---------- */
    function copy(text) {
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
            else {
                var t = document.createElement('textarea');
                t.value = text; document.body.appendChild(t); t.select();
                document.execCommand('copy'); document.body.removeChild(t);
            }
            Lampa.Noty.show('Скопійовано');
        } catch (e) { Lampa.Noty.show(text); }
    }


    /* ---------- Користувачі: адмін керує, друзі дивляться, гості — лише з дозволу адміна ---------- */
    var ROLE = 'guest', MYNAME = '';
    var ROLE_UA = { admin: 'Адмін', friend: 'Друг', guest: 'Гість' };
    function esc(t) { return (t + '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function askName(title, val, done) {
        Lampa.Input.edit({ title: title, value: val || '', free: true, nosave: true }, function (n) { done((n || '').trim()); });
    }
    function ago(t) {
        if (!t) return '';
        var s = Math.max(0, Date.now() / 1000 - t);
        if (s < 120) return 'щойно';
        if (s < 3600) return Math.round(s / 60) + ' хв тому';
        if (s < 86400) return Math.round(s / 3600) + ' год тому';
        return Math.round(s / 86400) + ' дн тому';
    }
    function usersApi(q, ok) {
        var x = new XMLHttpRequest();
        x.open('GET', '/jm/users?box_mac=' + encodeURIComponent(uid()) + (q ? '&' + q : ''), true);
        x.timeout = 10000;
        x.onload = function () {
            if (x.status === 403) return Lampa.Noty.show('Керувати користувачами може лише адмін');
            if (x.status !== 200) return Lampa.Noty.show('Сервер не відповів (' + x.status + ')');
            try { ok(JSON.parse(x.responseText)); } catch (e) { Lampa.Noty.show('Помилка відповіді сервера'); }
        };
        x.onerror = x.ontimeout = function () { Lampa.Noty.show('Сервер не відповів'); };
        x.send();
    }
    var UMSG = { admin: 'Тепер адмін. Діє за хвилину', friend: 'Тепер друг. Діє за хвилину', guest: 'Видалено', denied: 'Запит відхилено', named: 'Ім\'я збережено', self: 'Себе змінити не можна', 'bad id': 'Неправильний ID' };
    var KIND = { requests: 'Запити на доступ', admins: 'Адміни', friends: 'Друзі' };
    function usersList(kind) {
        usersApi('', function (d) { showUsers(kind, d); });
    }
    function showUsers(kind, d) {
        if (d.msg && UMSG[d.msg]) Lampa.Noty.show(UMSG[d.msg]);
        var list = d[kind] || [];
        var items = list.map(function (u) {
            return {
                title: esc(u.name || u.dev || u.id) + (u.id === d.me ? ' (цей пристрій)' : ''),
                subtitle: [u.name && u.dev ? u.dev : '', u.id, ago(u.t)].filter(Boolean).join(' · '),
                u: u
            };
        });
        if (kind !== 'requests') items.unshift({ title: '+ Додати за ID', add: true });
        if (!list.length && kind === 'requests') items.push({ title: 'Запитів немає', subtitle: 'Новий пристрій з\'явиться тут, коли спробує зайти', none: true });
        Lampa.Select.show({
            title: KIND[kind] + ': ' + list.length,
            items: items,
            onSelect: function (a) {
                if (a.none) return goBack();
                if (a.add) {
                    return Lampa.Input.edit({ title: 'ID пристрою (Налаштування → Користувачі на ньому)', value: '', free: true, nosave: true }, function (v) {
                        v = (v || '').replace(/\s+/g, '').toLowerCase();
                        if (!v) return usersList(kind);
                        askName('Чий це пристрій? (можна пропустити)', '', function (n) {
                            usersApi('id=' + encodeURIComponent(v) + '&role=' + (kind === 'admins' ? 'admin' : 'friend') + '&name=' + encodeURIComponent(n), function (r) { showUsers(kind, r); });
                        });
                    });
                }
                var u = a.u, me = u.id === d.me, acts = [];
                if (kind === 'requests') {
                    acts.push({ title: 'Дозволити як друга', role: 'friend', ask: true });
                    acts.push({ title: 'Дозволити як адміна', role: 'admin', ask: true });
                    acts.push({ title: 'Відхилити', deny: true });
                } else {
                    acts.push({ title: u.name ? 'Змінити ім\'я' : 'Дати ім\'я', ren: true });
                    if (!me) {
                        acts.push(kind === 'admins' ? { title: 'Зробити другом', role: 'friend' } : { title: 'Зробити адміном', role: 'admin' });
                        acts.push({ title: 'Видалити (стане гостем)', role: 'guest', confirm: true });
                    }
                }
                acts.push({ title: 'Скасувати' });
                var run = function (q) { usersApi(q, function (r) { showUsers(kind, r); }); };
                Lampa.Select.show({
                    title: esc(u.name || u.dev || u.id) + ' · ' + u.id,
                    items: acts,
                    onSelect: function (b) {
                        var id = 'id=' + encodeURIComponent(u.id);
                        if (b.ren) return askName('Ім\'я для ' + (u.dev || u.id), u.name, function (n) { run(id + '&name=' + encodeURIComponent(n)); });
                        if (b.deny) return run(id + '&deny=1');
                        if (b.ask) return askName('Чий це пристрій? (' + (u.dev || u.id) + ')', u.name || '', function (n) { run(id + '&role=' + b.role + '&name=' + encodeURIComponent(n)); });
                        if (b.confirm) return Lampa.Select.show({
                            title: 'Видалити ' + esc(u.name || u.dev || u.id) + '?',
                            items: [{ title: 'Так, видалити', yes: true }, { title: 'Скасувати' }],
                            onSelect: function (c) { if (c.yes) run(id + '&role=guest'); else usersList(kind); },
                            onBack: function () { usersList(kind); }
                        });
                        if (b.role) return run(id + '&role=' + b.role);
                        usersList(kind);
                    },
                    onBack: function () { usersList(kind); }
                });
            },
            onBack: function () { goBack(); }
        });
    }
    function guestsMenu() {
        usersApi('', function (d) {
            Lampa.Select.show({
                title: d.locked ? 'Гості: не пускати без дозволу' : 'Гості: зараз пускає всіх',
                items: d.locked
                    ? [{ title: 'Пускати всіх (відкрити)', set: '0' }, { title: 'Залишити закритим' }]
                    : [{ title: 'Не пускати без дозволу (закрити)', set: '1', subtitle: 'Нові пристрої з\'являться в «Запити на доступ»' }, { title: 'Залишити відкритим' }],
                onSelect: function (a) {
                    if (!a.set) return goBack();
                    usersApi('lock=' + a.set, function (r) { Lampa.Noty.show(r.locked ? 'Закрито. Діє за хвилину' : 'Відкрито. Діє за хвилину'); goBack(); });
                },
                onBack: function () { goBack(); }
            });
        });
    }

    /* чужий пристрій на закритому сервері — показуємо його ID, щоб надіслати власнику */
    function checkAccess() {
        var x = new XMLHttpRequest();
        x.open('GET', '/jm/whoami?box_mac=' + encodeURIComponent(uid()), true);
        x.timeout = 10000;
        x.onload = function () {
            var d = {};
            try { d = JSON.parse(x.responseText); } catch (e) { return; }
            ROLE = d.role || (d.owner ? 'admin' : d.allowed ? 'friend' : 'guest'); MYNAME = d.name || '';
            if (!d.locked || d.allowed) return;
            var text = 'Доступ закритий. Запит надіслано адміну. Ваш ID: ' + uid();
            Lampa.Select.show({
                title: 'Потрібен дозвіл адміна',
                items: [{ title: 'Запит на доступ надіслано адміну', subtitle: 'Коли адмін дозволить — перезапустіть Каганець. Ваш ID: ' + uid(), cp: true },
                        { title: 'Перевірити ще раз', again: true }, { title: 'Закрити' }],
                onSelect: function (a) {
                    if (a.cp) copy(uid());
                    if (a.again) return setTimeout(checkAccess, 300);
                    try { Lampa.Controller.toggle('content'); } catch (e) {}
                },
                onBack: function () { try { Lampa.Controller.toggle('content'); } catch (e) {} }
            });
            try { console.log(text); } catch (e) {}
        };
        x.send();
    }

    /* ---------- «Мій Filmix»: вхід у свій акаунт Filmix на цьому пристрої ---------- */
    function fx(path, ok) {
        var x = new XMLHttpRequest();
        var extra = ''; var amp = path.indexOf('&'); if (amp >= 0) { extra = path.slice(amp); path = path.slice(0, amp); }
        x.open('GET', '/jm/filmix/' + path + '?token=' + encodeURIComponent(uid()) + '&box_mac=' + encodeURIComponent(uid()) + extra, true);
        x.timeout = 20000;
        x.onload = function () {
            var d = {};
            try { d = JSON.parse(x.responseText); } catch (e) {}
            ok(d, x.status);
        };
        x.onerror = x.ontimeout = function () { ok({ ok: false, msg: 'Сервер не відповів' }, 0); };
        x.send();
    }

    var fxTimer = null;
    var backTo = 'settings_component';

    function goBack() {
        try { Lampa.Controller.toggle(backTo); } catch (e) {}
    }

    var CROWN = '<svg viewBox="0 0 24 24" style="width:1em !important;height:1em !important;display:inline-block;vertical-align:-0.12em;margin-right:.3em"><path fill="#ffc81e" d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 11H5z"/><rect x="5" y="19" width="14" height="2" rx="1" fill="#ffc81e"/></svg>';
    function fxPlanText(d) {
        if (!d || !d.on) return 'Не виконано вхід';
        var t = (d.login || '?');
        var plan = d.plan || (d.pro ? 'PRO' : '');
        t += plan ? ' · ' + plan : ' · без підписки';
        if (d.until) t += ' · діє до ' + d.until;
        return t;
    }
    function fxStatusText(d) { return fxPlanText(d); }
    function fxStatusHtml(d) {
        if (!d || !d.on) return 'Не виконано вхід';
        return (d.pro ? CROWN : '') + esc(fxPlanText(d));
    }

    /* Вікно входу: код великими літерами вгорі, нижче — інструкція */
    function fxCss() {
        if (document.getElementById('moi-fx-css')) return;
        var st = document.createElement('style'); st.id = 'moi-fx-css';
        st.textContent = '.moi-fx{padding:1em 1.2em;text-align:center}' +
            '.moi-fx__code{font-size:4.2em;font-weight:900;letter-spacing:.18em;line-height:1.1;color:#ffc81e;margin:.1em 0 .35em;font-family:monospace}' +
            '.moi-fx__hint{font-size:1.05em;opacity:.85;text-align:left;line-height:1.6;max-width:34em;margin:0 auto}' +
            '.moi-fx__hint b{color:#fff}' +
            '.moi-fx__wait{margin-top:1em;font-size:.95em;opacity:.6}' +
            '.moi-fx__ok{font-size:1.6em;font-weight:700;margin:.3em 0}' +
            '.moi-fx__btn{display:inline-block;margin-top:1.1em;padding:.6em 1.4em;border-radius:.6em;background:rgba(255,255,255,.12)}' +
            '.moi-fx__btn.focus{background:#fff;color:#000}';
        document.head.appendChild(st);
    }
    function fxModal(html, onBack) {
        fxCss();
        var body = $('<div class="moi-fx">' + html + '</div>');
        Lampa.Modal.open({ title: 'Мій Filmix', html: body, size: 'medium', onBack: function () { clearInterval(fxTimer); Lampa.Modal.close(); (onBack || goBack)(); } });
        return body;
    }
    function fxLogin() {
        fx('start', function (d) {
            if (!d.ok) return Lampa.Noty.show(d.msg || 'Помилка');
            var body = fxModal(
                '<div class="moi-fx__code">' + esc(d.user_code) + '</div>' +
                '<div class="moi-fx__hint">' +
                '1. На телефоні або комп\'ютері відкрийте <b>filmix.my/consoles</b><br>' +
                '2. Увійдіть у свій акаунт Filmix<br>' +
                '3. Введіть цей код і підтвердіть<br>' +
                '4. Після підтвердження <b>перезапустіть Lampa</b> — Filmix з\'явиться серед джерел' +
                '</div>' +
                '<div class="moi-fx__wait">Чекаю підтвердження…</div>' +
                '<div class="moi-fx__btn selector">Скасувати</div>');
            body.find('.moi-fx__btn').on('hover:enter click', function () { clearInterval(fxTimer); Lampa.Modal.close(); goBack(); });
            var tries = 0;
            clearInterval(fxTimer);
            fxTimer = setInterval(function () {
                if (++tries > 180) { clearInterval(fxTimer); body.find('.moi-fx__wait').text('Код застарів — відкрийте вхід ще раз'); return; }
                fx('check', function (r) {
                    if (r.ok) { clearInterval(fxTimer); fxDone(body, r); }
                    else if (!r.wait) { clearInterval(fxTimer); body.find('.moi-fx__wait').text(r.msg || 'Помилка'); }
                });
            }, 5000);
        });
    }
    function fxDone(body, r) {
        r.on = true;
        body.html(
            '<div class="moi-fx__ok">' + (r.pro ? CROWN : '') + esc(r.login || '') + '</div>' +
            '<div class="moi-fx__hint" style="text-align:center">' +
            (r.plan ? 'Підписка <b>' + esc(r.plan) + '</b>' + (r.until ? ', діє до <b>' + esc(r.until) + '</b>' : '') : 'Без підписки PRO') +
            '<br>Перезапустіть Lampa, щоб Filmix з\'явився серед джерел</div>' +
            '<div class="moi-fx__btn selector">Перезапустити Lampa</div>');
        body.find('.moi-fx__btn').on('hover:enter click', function () { location.reload(); });
        try { Lampa.Controller.collectionSet(body); Lampa.Controller.collectionFocus(body.find('.selector')[0], body); } catch (e) { }
    }
    function fxCheck(loud) { /* залишено для сумісності */ }

    function fxToken() {
        Lampa.Input.edit({ title: 'Токен Filmix', value: '', free: true, nosave: true }, function (v) {
            v = (v || '').replace(/\s+/g, '');
            if (!v) return goBack();
            fx('token&value=' + encodeURIComponent(v), function (d) {
                if (!d.ok) { Lampa.Noty.show(d.msg || 'Помилка'); return goBack(); }
                fxDone(fxModal(''), d);
            });
        });
    }

    function fxMenu() {
        fx('status', function (d) {
            Lampa.Select.show({
                title: 'Мій Filmix — ' + fxStatusText(d),
                items: d.on
                    ? [{ title: 'Увійти в інший акаунт', login: true }, { title: 'Ввести інший токен', tok: true }, { title: 'Вийти з Filmix на цьому пристрої', logout: true }]
                    : [{ title: 'Увійти у свій акаунт Filmix (код)', login: true }, { title: 'Ввести свій токен Filmix', tok: true }],
                onSelect: function (a) {
                    if (a.login) fxLogin();
                    if (a.tok) fxToken();
                    if (a.logout) fx('logout', function () { Lampa.Noty.show('Вийшов з Filmix'); goBack(); });
                },
                onBack: function () { goBack(); }
            });
        });
    }

    /* ---------- пункт «Мій Filmix» у лівому меню ---------- */
    var FX_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>';

    function addMenu() {
        try {
            if (document.querySelector('.menu__item[data-action="moi_fx"]')) return;
            var list = document.querySelector('.menu .menu__list') || document.querySelector('.menu__list');
            if (!list) return;
            var li = document.createElement('li');
            li.className = 'menu__item selector';
            li.setAttribute('data-action', 'moi_fx');
            li.innerHTML = '<div class="menu__ico">' + FX_ICON + '</div><div class="menu__text">Мій Filmix</div>';
            var open = function () { backTo = 'menu'; fxMenu(); };
            if (window.$) $(li).on('hover:enter', open); else li.addEventListener('click', open);
            list.appendChild(li);
        } catch (e) {}
    }

    function start() {
        Lampa.SettingsApi.addComponent({ component: COMPONENT, name: 'Користувачі', icon: ICON });
        var adminOnly = function (item) { if (ROLE !== 'admin' && item && item.hide) item.hide(); };
        Lampa.SettingsApi.addParam({
            component: COMPONENT,
            param: { name: COMPONENT + '_uid', type: 'button' },
            field: { name: 'Цей пристрій', description: uid() },
            onRender: function (item) {
                var d = item.find ? item.find('.settings-param__descr') : null;
                if (d && d.length) d.text((MYNAME ? MYNAME + ' · ' : '') + uid() + ' · ' + ROLE_UA[ROLE] + ' (натисни — скопіювати ID)');
            },
            onChange: function () { copy(uid()); }
        });
        Lampa.SettingsApi.addParam({
            component: COMPONENT,
            param: { name: COMPONENT + '_req', type: 'button' },
            field: { name: 'Запити на доступ', description: 'Нові пристрої, що просять дозволу' },
            onRender: function (item) {
                adminOnly(item);
                if (ROLE === 'admin') usersApi('', function (d) { var n = (d.requests || []).length; item.find('.settings-param__descr').text(n ? 'Чекають дозволу: ' + n : 'Запитів немає'); });
            },
            onChange: function () { backTo = 'settings_component'; usersList('requests'); }
        });
        Lampa.SettingsApi.addParam({
            component: COMPONENT,
            param: { name: COMPONENT + '_admins', type: 'button' },
            field: { name: 'Адміни', description: 'Можуть усе: додавати, змінювати й видаляти користувачів' },
            onRender: adminOnly,
            onChange: function () { backTo = 'settings_component'; usersList('admins'); }
        });
        Lampa.SettingsApi.addParam({
            component: COMPONENT,
            param: { name: COMPONENT + '_friends', type: 'button' },
            field: { name: 'Друзі', description: 'Бачать те саме, що адмін, але нічого не змінюють' },
            onRender: adminOnly,
            onChange: function () { backTo = 'settings_component'; usersList('friends'); }
        });
        Lampa.SettingsApi.addParam({
            component: COMPONENT,
            param: { name: COMPONENT + '_lock', type: 'button' },
            field: { name: 'Гості', description: 'Пускати без дозволу чи ні' },
            onRender: function (item) {
                adminOnly(item);
                if (ROLE === 'admin') usersApi('', function (d) { item.find('.settings-param__descr').text(d.locked ? 'Не пускає без дозволу адміна' : 'Зараз пускає всіх — натисни, щоб закрити'); });
            },
            onChange: function () { backTo = 'settings_component'; guestsMenu(); }
        });

        /* окремий розділ «Мій Filmix» */
        Lampa.SettingsApi.addComponent({ component: 'moi_filmix', name: 'Мій Filmix', icon: FX_ICON });

        Lampa.SettingsApi.addParam({
            component: 'moi_filmix',
            param: { name: 'moi_filmix_status', type: 'button' },
            field: { name: 'Стан', description: 'Перевіряю…' },
            onRender: function (item) {
                var d = item.find ? item.find('.settings-param__descr') : null;
                if (d && d.length) fx('status', function (r) { d.html(fxStatusHtml(r)); });
            },
            onChange: function () { backTo = 'settings_component'; fxMenu(); }
        });

        Lampa.SettingsApi.addParam({
            component: 'moi_filmix',
            param: { name: 'moi_filmix_login', type: 'button' },
            field: { name: 'Увійти у свій акаунт Filmix', description: 'Покажу код — введіть його на filmix.my/consoles' },
            onChange: function () { backTo = 'settings_component'; fxLogin(); }
        });

        Lampa.SettingsApi.addParam({
            component: 'moi_filmix',
            param: { name: 'moi_filmix_token', type: 'button' },
            field: { name: 'Ввести свій токен Filmix', description: 'Якщо маєте токен від Filmix' },
            onChange: function () { backTo = 'settings_component'; fxToken(); }
        });

        Lampa.SettingsApi.addParam({
            component: 'moi_filmix',
            param: { name: 'moi_filmix_logout', type: 'button' },
            field: { name: 'Вийти з Filmix на цьому пристрої' },
            onChange: function () {
                fx('logout', function () { Lampa.Noty.show('Вийшов з Filmix'); });
            }
        });

        // пункт у лівому меню: Стильний інтерфейс може перемальовувати меню — повертаємо пункт, якщо зник
        // «Мій ID» — першим у налаштуваннях
        function toTop(body) {
            try {
                var el = (body && body.find) ? body.find('[data-component="' + COMPONENT + '"]') : $('.settings-folder[data-component="' + COMPONENT + '"]');
                if (el && el.length) el.parent().prepend(el);
            } catch (e) {}
        }
        try {
            Lampa.Settings.listener.follow('open', function (e) {
                if (e.name === 'main') {
                    toTop(e.body); setTimeout(function () { toTop(); }, 50);
                    if (ROLE !== 'admin') try { $(e.body).find('[data-component="moi_filmix"]').remove(); } catch (x) {}
                }
            });
        } catch (e) {}
        setTimeout(checkAccess, 1500);
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
