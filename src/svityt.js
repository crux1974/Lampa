/* ==========================================================================
 * Стильний інтерфейс 3.0 — «🔥 Каганець світить»: своя головна сторінка
 *   • плашки: рулетка «Що подивитися?», Популярне зараз, Найбільше оцінок,
 *     Набирає оберти, Класична головна
 *   • ряди: 🕯 Вогник дня (хто з кіно народився сьогодні), Топ тижня Каганця, Українська полиця, Марафон на вихідні (нова серія
 *     щотижня), настрої: думати / родина / нерви / тихий вечір
 *   • дані — TMDB (як і решта Каганця)
 * ========================================================================== */
(function () {
    'use strict';

    if (window.__sui_svityt) return;
    window.__sui_svityt = true;

    var P = 'suix_';
    function S(k, d) { var v = Lampa.Storage.get(P + k, d); return v === undefined || v === null || v === '' ? d : v; }
    function on(k, d) { var v = S(k, d); return !(v === false || v === 'false'); }

    var SRC = 'kgsv';

    /* ---------------- TMDB ---------------- */
    function lang() { return Lampa.Storage.field ? (Lampa.Storage.field('tmdb_lang') || 'uk') : 'uk'; }
    function tUrl(path, extra) {
        var u = path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + Lampa.TMDB.key() + '&language=' + lang() + (extra || '');
        return Lampa.TMDB.api(u);
    }
    function tGet(path, extra, ok) {
        var net = new Lampa.Reguest();
        net.timeout(15000);
        net.silent(tUrl(path, extra), function (j) { ok(j || {}); }, function () { ok({}); });
    }
    function clean(list) {
        return (list || []).filter(function (m) { return m && m.poster_path && !m.adult; }).map(function (m) {
            if (!m.media_type) m.media_type = m.first_air_date && !m.release_date ? 'tv' : 'movie';
            m.source = 'tmdb';   // теми (Obsidian…) оформлюють лише картки tmdb/cub
            return m;
        });
    }

    /* настрої: жанри TMDB (| — будь-який із), рейтинг, мінімум голосів */
    var MOODS = [
        { id: 'think',  title: '🧠 Коли хочеться думати', q: '&with_genres=9648|878|18&without_genres=28,12,16,10751&vote_average.gte=7.6&vote_count.gte=3000' },
        { id: 'family', title: '👨‍👩‍👧 Вечір з родиною',  q: '&with_genres=10751|16&vote_average.gte=7&vote_count.gte=1000&without_genres=27,53' },
        { id: 'nerves', title: '⚡ Нерви на межі',        q: '&with_genres=53|27&vote_average.gte=7&vote_count.gte=1500' },
        { id: 'calm',   title: '☕ Тихий вечір',          q: '&with_genres=10749|35&vote_average.gte=7&vote_count.gte=1000&without_genres=27,53,10752,28,878,80' }
    ];
    function mood(id) { for (var i = 0; i < MOODS.length; i++) if (MOODS[i].id === id) return MOODS[i]; return MOODS[0]; }

    /* марафони: колекції TMDB, щотижня наступна */
    var COLS = [264, 119, 230, 10194, 1241, 84, 2344, 263, 10, 528, 295, 304, 328, 2150, 8945, 87359, 404609, 31562, 121938, 8091];
    function weekCol() {
        var wk = Math.floor((Date.now() / 864e5 + 3) / 7);   // тиждень з понеділка
        return COLS[wk % COLS.length];
    }

    /* шляхи для рядів і «Ще» */
    function feed(url) {
        if (url === 'top') return ['discover/movie', '&sort_by=vote_average.desc&vote_count.gte=5000'];
        if (url === 'pop') return ['movie/popular', ''];
        if (url === 'votes') return ['discover/movie', '&sort_by=vote_count.desc'];
        if (url === 'week') return ['trending/movie/week', ''];
        if (url === 'day') return ['trending/movie/day', ''];
        if (url === 'ua') return ['discover/movie', '&with_original_language=uk&sort_by=popularity.desc&vote_count.gte=3'];
        if (/^mood\//.test(url)) return ['discover/movie', '&sort_by=popularity.desc' + mood(url.split('/')[1]).q];
        return null;
    }

    /* ---------------- плашки зверху ---------------- */
    function chip(txt, act, hot) {
        var fg = hot ? '#16181d' : '#fff', bg = hot ? '#ffc81e' : '#2f3542';
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 80"><rect width="300" height="80" rx="40" fill="' + bg + '"/>' +
            '<text x="150" y="51" text-anchor="middle" font-size="28" font-family="Arial,sans-serif" font-weight="bold" fill="' + fg + '">' + txt + '</text></svg>';
        return { id: -1, title: '', kg_sv: act, img: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) };
    }
    function chips() {
        var l = [chip('🎲 Що подивитися?', 'roulette', true), chip('🔥 Популярне зараз', 'pop'), chip('★ За рейтингом', 'top'), chip('👥 Найбільше оцінок', 'votes'),
            chip('📅 Топ дня', 'day'), chip('📺 Класична головна', 'classic')];
        l.forEach(function (c, i) { c.id = -100 - i; });
        return l;
    }
    function markChips(root) {
        var mark = function () {
            root.find('.card').each(function () { if (this.card_data && this.card_data.kg_sv && !$(this).hasClass('kg-chip')) $(this).addClass('kg-chip'); });
            evCaptions(root);
        };
        mark();
        try { var mo = new MutationObserver(mark); mo.observe(root[0], { childList: true, subtree: true }); setTimeout(function () { mo.disconnect(); }, 60000); } catch (e) { }
    }


    /* ---------------- 🕯 Вогник дня: хто з кіно народився сьогодні (Вікіпедія «Цього дня» + TMDB) ---------------- */
    var UA_MON = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
    function xget(url, ok, ms) {
        var x = new XMLHttpRequest(), fin = false;
        var end = function (v) { if (!fin) { fin = true; ok(v); } };
        try {
            x.open('GET', url, true);
            x.timeout = ms || 10000;
            x.onload = function () { var j = null; try { j = JSON.parse(x.responseText); } catch (e) { } end(x.status === 200 ? j : null); };
            x.onerror = x.ontimeout = function () { end(null); };
            x.send();
        } catch (e) { end(null); }
    }
    function plural(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
    // цікавий факт: друге речення статті (перше — зазвичай визначення), коротко
    function factOf(t) {
        t = (t || '').replace(/\s*\([^()]*\)/g, '').replace(/\s+/g, ' ').trim();
        var ss = t.match(/[^.!?]+[.!?]+/g) || (t ? [t] : []);
        var f = (ss[1] && ss[1].length > 25 ? ss[1] : ss[0]) || '';
        f = f.trim();
        if (f.length > 150) f = f.slice(0, 147).replace(/\s+\S*$/, '') + '…';
        return f;
    }
    function fireToday(cb) {
        var d = new Date(), mm = d.getMonth() + 1, dd = d.getDate(), key = d.getFullYear() + '-' + mm + '-' + dd;
        try { var c = JSON.parse(localStorage.getItem('kg_sv_fire') || 'null'); if (c && c.d === key && c.r) return cb(c.r, mm, dd); } catch (e) { }
        var pad = function (n) { return (n < 10 ? '0' : '') + n; };
        var feeds = [['uk', /актор|акторк|режисер|кінорежисер|сценарист|кінематограф/i], ['en', /\b(actor|actress|film director|filmmaker|director|screenwriter)\b/i]];
        var tryFeed = function (i) {
            if (i >= feeds.length) return cb([], mm, dd);
            xget('https://' + feeds[i][0] + '.wikipedia.org/api/rest_v1/feed/onthisday/births/' + pad(mm) + '/' + pad(dd), function (j) {
                var list = [];
                ((j && j.births) || []).forEach(function (b) {
                    var p = b.pages && b.pages[0];
                    if (p && p.wikibase_item && feeds[i][1].test(p.description || '')) list.push({ y: b.year, q: p.wikibase_item, ex: feeds[i][0] === 'uk' ? (p.extract || '') : '', t: feeds[i][0] === 'uk' ? (p.normalizedtitle || '') : '' });
                });
                if (!list.length) return tryFeed(i + 1);
                // рівномірно по роках (і нові зірки, і класики), не більше 40 людей (раз на добу, далі з кешу)
                var pick = list.length <= 40 ? list : list.filter(function (x, k) { return k % Math.ceil(list.length / 40) === 0; });
                build(pick);
            }, 12000);
        };
        var build = function (pick) {
            var got = [], left = pick.length;
            var fin = function () {
                if (--left > 0) return;
                got.sort(function (a, b) { return b.pop - a.pop; });
                // 2 класики (народжені до 1960) + сучасні; щонайменше один режисер, якщо є
                var old = got.filter(function (g) { return g.by < 1960; }).slice(0, 2);
                var out = old.concat(got.filter(function (g) { return old.indexOf(g) < 0; })).slice(0, 5);
                if (!out.some(function (g) { return g.dep === 'Directing'; })) { var dir = got.filter(function (g) { return g.dep === 'Directing'; })[0]; if (dir) out[out.length - 1] = dir; }
                var left2 = out.length;
                var save = function () {
                    if (--left2 > 0) return;
                    var r = out.map(function (g) { return g.card; });
                    if (r.length) try { localStorage.setItem('kg_sv_fire', JSON.stringify({ d: key, r: r })); } catch (e) { }
                    cb(r, mm, dd);
                };
                if (!out.length) { left2 = 1; return save(); }
                // українське ім'я і факт — зі статті української Вікіпедії
                out.forEach(function (g) {
                    var apply = function (title, ex) {
                        if (title) g.card.kg_ev.w = title.replace(/\s*\([^)]*\)\s*$/, '') + ' · ' + g.when;
                        if (!g.card.kg_ev.f && ex) g.card.kg_ev.f = factOf(ex);
                        save();
                    };
                    if (g.t && g.card.kg_ev.f) return apply(g.t, '');
                    xget('https://www.wikidata.org/w/api.php?action=wbgetentities&ids=' + g.q + '&props=sitelinks&sitefilter=ukwiki&format=json&origin=*', function (w) {
                        var sl = w && w.entities && w.entities[g.q] && w.entities[g.q].sitelinks && w.entities[g.q].sitelinks.ukwiki;
                        if (!sl || !sl.title) return apply(g.t, '');
                        xget('https://uk.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(sl.title.replace(/ /g, '_')), function (sm) {
                            apply(sl.title, sm && sm.extract);
                        }, 8000);
                    }, 8000);
                });
            };
            pick.forEach(function (c) {
                tGet('find/' + c.q, '&external_source=wikidata_id', function (j) {
                    var pr = (j.person_results || [])[0];
                    if (!pr) return fin();
                    tGet('person/' + pr.id, '&append_to_response=combined_credits', function (pp) {
                        var dep = pp.known_for_department || pr.known_for_department || 'Acting';
                        var cr = ((pp.combined_credits || {})[dep === 'Acting' ? 'cast' : 'crew'] || []).filter(function (m) {
                            return m.poster_path && !m.adult && (dep === 'Acting' ? (m.order === undefined || m.order <= 2) : m.department === dep) && (m.media_type === 'movie' || (m.media_type === 'tv' && (m.episode_count || 0) > 5));
                        });
                        cr.sort(function (a, b) { return (b.vote_count || 0) - (a.vote_count || 0); });
                        var m = cr.filter(function (x) { return x.media_type === 'movie'; })[0] || cr[0];   // фільм, а серіал — лише якщо фільмів немає
                        if (!m) return fin();
                        var by = parseInt((pp.birthday || '').slice(0, 4), 10) || c.y, age = new Date().getFullYear() - by;
                        var fem = pp.gender === 1;
                        var kind = dep === 'Directing' ? '🎬 ' + (fem ? 'Режисерка' : 'Режисер') : dep === 'Writing' ? '✍️ ' + (fem ? 'Сценаристка' : 'Сценарист') : '⭐ ' + (fem ? 'Акторка' : 'Актор');
                        var when = pp.deathday ? age + ' ' + plural(age, 'рік', 'роки', 'років') + ' від народження' : age + ' ' + plural(age, 'рік', 'роки', 'років');
                        var fact = factOf(c.ex) || factOf(pp.biography);
                        var card = clean([m])[0];
                        card.kg_ev = { k: kind, w: (pp.name || pr.name) + ' · ' + when, f: fact };
                        got.push({ pop: (m.vote_count || 0) + (pp.popularity || 0) * 50, dep: dep, card: card, q: c.q, t: c.t, nm: pp.name || pr.name, when: when, by: by });
                        fin();
                    });
                });
            });
        };
        tryFeed(0);
    }
    function evCaptions(root) {
        root.find('.card').each(function () {
            var d = this.card_data;
            if (!d || !d.kg_ev || this.__kgEv) return;
            this.__kgEv = true;
            var el = document.createElement('div');
            el.className = 'kg-ev';
            el.innerHTML = '<b>' + d.kg_ev.k + '</b><span>' + d.kg_ev.w + '</span>' + (d.kg_ev.f ? '<i>💡 ' + d.kg_ev.f + '</i>' : '');
            this.appendChild(el);
        });
    }

    /* ---------------- джерело для екрана ---------------- */
    var KGSV = {
        category: function (params, oncomplete) {
            var plan = [
                { fire: true },
                { title: '🏆 Топ тижня Каганця', url: 'week' },
                { title: '🇺🇦 Українська полиця', url: 'ua' },
                { title: '🍿 Марафон на вихідні', col: weekCol() }
            ].concat(MOODS.map(function (m) { return { title: m.title, url: 'mood/' + m.id }; }));
            var rows = new Array(plan.length), left = plan.length;
            var done = function () {
                if (--left > 0) return;
                var out = [{ title: '', results: chips() }];
                rows.forEach(function (r) { if (r && r.results && r.results.length) out.push(r); });
                oncomplete(out);
            };
            plan.forEach(function (p, i) {
                if (p.fire) {
                    var once = false, give = function (r, mm, dd) { if (once) return; once = true; rows[i] = { title: '🕯 Вогник дня · ' + dd + ' ' + UA_MON[mm - 1], results: r || [] }; done(); };
                    setTimeout(function () { give([], new Date().getMonth() + 1, new Date().getDate()); }, 15000);   // не тримаємо головну довше 15 с
                    return fireToday(give);
                }
                if (p.col) return tGet('collection/' + p.col, '', function (j) {
                    var parts = clean(j.parts).sort(function (a, b) { return (a.release_date || '9').localeCompare(b.release_date || '9'); });
                    parts = parts.filter(function (m) { return m.release_date && m.release_date <= new Date().toISOString().slice(0, 10); });
                    rows[i] = { title: p.title + (j.name ? ' · ' + j.name.replace(/\s*\|.*$/, '').replace(/\s*[-—]?\s*(Колекція|Collection)\s*$/i, '') : ''), results: parts };
                    done();
                });
                var f = feed(p.url);
                tGet(f[0], f[1] + '&page=1', function (j) {
                    rows[i] = { title: p.title, results: clean(j.results), total_pages: Math.min(50, j.total_pages || 1), url: p.url, source: SRC };
                    done();
                });
            });
            return function (resolve, reject) { reject(); };
        },
        list: function (params, oncomplete) {
            var page = params.page || 1, f = feed(params.url || 'top') || feed('top');
            tGet(f[0], f[1] + '&page=' + page, function (j) {
                oncomplete({ results: clean(j.results), page: page, total_pages: Math.min(50, j.total_pages || 1), total_results: j.total_results || 0 });
            });
        },
        full: function (p, a, b) { Lampa.Api.sources.tmdb.full(p, a, b); },
        person: function (p, a, b) { Lampa.Api.sources.tmdb.person(p, a, b); }
    };

    var TITLES = { top: '★ За рейтингом', pop: '🔥 Популярне зараз', votes: '👥 Найбільше оцінок', day: '📅 Топ дня Каганця', week: '🏆 Топ тижня Каганця' };

    function homeObj() { return { url: '', title: '🔥 Каганець світить', component: 'category', source: SRC, page: 1, kg_sv_home: true }; }

    /* ---------------- рулетка ---------------- */
    function roulette() {
        var back = function () { try { Lampa.Controller.toggle('content'); } catch (e) { } };
        Lampa.Select.show({
            title: '🎲 Який настрій?',
            items: MOODS.map(function (m) { return { title: m.title, m: m }; }).concat([{ title: '🎯 Будь-що гарне', m: { q: '&vote_average.gte=7.2&vote_count.gte=1500' } }]),
            onBack: back,
            onSelect: function (a) {
                Lampa.Select.show({
                    title: '⏱ Скільки маєте часу?',
                    items: [{ title: 'До півтори години', q: '&with_runtime.lte=95' }, { title: 'До двох годин', q: '&with_runtime.lte=125' }, { title: 'Скільки завгодно', q: '' }],
                    onBack: back,
                    onSelect: function (t) {
                        Lampa.Noty.show('🎲 Шукаю…');
                        var pg = 1 + Math.floor(Math.random() * 5);
                        tGet('discover/movie', '&sort_by=popularity.desc' + a.m.q + t.q + '&page=' + pg, function (j) {
                            var r = clean(j.results);
                            if (!r.length && pg > 1) return tGet('discover/movie', '&sort_by=popularity.desc' + a.m.q + t.q + '&page=1', function (k) { pick(clean(k.results)); });
                            pick(r);
                        });
                        function pick(r) {
                            if (!r.length) { Lampa.Noty.show('Нічого не знайшов — спробуйте інший настрій'); return back(); }
                            var c = r[Math.floor(Math.random() * r.length)];
                            Lampa.Activity.push({ url: '', component: 'full', id: c.id, method: 'movie', card: c, source: 'tmdb' });
                        }
                    }
                });
            }
        });
    }

    /* після підміни класична головна ще дозавантажується й забирає пульт — повертаємо фокус на нашу сторінку */
    function refocus() {
        var t0 = Date.now(), okCount = 0;
        var tick = function () {
            if (Date.now() - t0 > 25000) return;
            try {
                var cur = Lampa.Activity.active();
                if (!cur || cur.source !== SRC) return;
                var en = Lampa.Controller.enabled().name;
                if (en !== 'items_line' && en !== 'content') return setTimeout(tick, 600);   // меню, налаштування — чекаємо
                var r = cur.activity.render();
                if (!r.find('.items-line').length) return setTimeout(tick, 400);          // наша сторінка ще будується
                if (r.find('.focus').length) { if (++okCount >= 3) return; }              // фокус є — ще трохи стежимо
                else { okCount = 0; try { cur.activity.toggle(); } catch (er) { Lampa.Controller.toggle('content'); } }
            } catch (e) { }
            setTimeout(tick, 500);
        };
        setTimeout(tick, 300);
    }

    /* ---------------- старт ---------------- */
    function start() {
        try { Lampa.Api.sources[SRC] = KGSV; } catch (e) { }
        var A = Lampa.Activity;
        if (!A.__kgSv) {
            A.__kgSv = true;
            var push = A.__kgSvPush = A.push;
            A.push = function (o) {
                var c = o && o.card;
                if (c && c.kg_sv) {
                    var act = c.kg_sv;
                    if (act === 'roulette') return roulette();
                    if (act === 'classic') return push.call(A, { url: '', title: Lampa.Lang.translate('title_main'), component: 'main', source: Lampa.Storage.get('source', 'cub'), kg_classic: true });
                    return push.call(A, { url: act, title: TITLES[act] || '', component: 'category_full', source: SRC, page: 1 });
                }
                if (o && o.component === 'main' && !o.kg_classic && on('svityt_main', true)) return push.call(A, homeObj());
                return push.apply(A, arguments);
            };
        }
        // «Головна» в меню завжди веде на «Каганець світить», навіть після класичної
        Lampa.Listener.follow('menu', function (e) {
            if (e.type === 'action' && e.action === 'main' && on('svityt_main', true)) { try { e.abort(); } catch (er) { } (A.__kgSvPush || A.push).call(A, homeObj()); }
        });
        Lampa.Listener.follow('activity', function (e) {
            if (e.type === 'start' && e.object && e.object.source === SRC) { try { var r = e.object.activity.render(); r.addClass('kg-svityt'); markChips(r); } catch (er) { } }
            // класична головна відкрилась в обхід push (старт застосунку, «Головна» в меню) — підміняємо
            if (e.type === 'start' && e.object && e.object.component === 'main' && !e.object.kg_classic && on('svityt_main', true)) {
                document.documentElement.classList.add('kg-sv-wait');   // класичну не показуємо, поки не підмінимо
                setTimeout(function () { try { var cur = Lampa.Activity.active(); if (cur && cur.component === 'main' && !cur.kg_classic) { Lampa.Activity.replace(homeObj()); refocus(); } } catch (er) { } document.documentElement.classList.remove('kg-sv-wait'); }, 1500);
            }
        });
        try {
            var st = document.createElement('style');
            st.textContent = 'html.kg-sv-wait .activity--active .scroll{opacity:0 !important}.kg-svityt .card.kg-chip{width:15em !important}.kg-svityt .card.kg-chip .card__view{padding-bottom:26.6% !important;border-radius:3em}' +
                '.kg-svityt .card .kg-ev{font-size:.82em;line-height:1.28;margin-top:.35em;white-space:normal}.kg-svityt .kg-ev b{display:block;color:#ffc81e}.kg-svityt .kg-ev span{display:block;font-weight:600}.kg-svityt .kg-ev i{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;font-style:normal;opacity:.75;margin-top:.2em}' +
                '.kg-svityt .card.kg-chip .card__title,.kg-svityt .card.kg-chip .card__age,.kg-svityt .card.kg-chip .card__vote,.kg-svityt .card.kg-chip .card__quality{display:none !important}';
            document.head.appendChild(st);
        } catch (e) { }
        try {
            Lampa.SettingsApi.addParam({ component: 'interface', param: { name: P + 'svityt_main', type: 'trigger', default: true },
                field: { name: '🔥 Головна — «Каганець світить»', description: 'Своя підбірка замість звичайної головної. Вимкніть, щоб повернути класичну' } });
        } catch (e) { }
        // якщо класична головна вже відкрилась до нашого старту — підміняємо
        setTimeout(function () {
            try {
                var cur = Lampa.Activity.active();
                if (on('svityt_main', true) && cur && cur.component === 'main' && !cur.kg_classic) { Lampa.Activity.replace(homeObj()); refocus(); }
            } catch (e) { }
        }, 300);
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
