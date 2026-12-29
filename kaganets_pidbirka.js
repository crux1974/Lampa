/* Підбірка Каганець — окремий плагін для Lampa: своя головна «Каганець світить».
   Адреса: https://crux1974.github.io/Lampa/kaganets_pidbirka.js
   Якщо вже стоїть Стильний інтерфейс 3.0 — він містить те саме, другий раз не запуститься. */
/* ==========================================================================
 * Стильний інтерфейс 3.0 — «🔥 Каганець світить»: своя головна сторінка
 *   • ряди: Гаряче в Каганці, Хіти тижня, Сьогодні на вустах, Золотий фонд,
 *     Випадкові фільми, Тихий вечір, Марафон на вихідні (щотижня нова серія),
 *     Серіальний марафон, Каганець для малечі, Українська полиця, Польський кінозал,
 *     Коли хочеться думати, Ігри розуму, Вечір з родиною, Нерви на межі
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
    /* TMDB: спершу як налаштовано в Lampa; якщо не відповів (VPN, проксі Lampa лежить) —
       через свій сервер Каганця, а потім напряму. Інакше головна лишалась порожньою. */
    function tGet(path, extra, ok) {
        var q = path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + Lampa.TMDB.key() + '&language=' + lang() + (extra || '');
        var urls = [tUrl(path, extra), 'https://kaganets.pp.ua/tmdb/api/3/' + q, 'https://api.themoviedb.org/3/' + q];
        var good = function (j) { return j && (j.results || j.parts || j.id); };
        (function next(i) {
            if (i >= urls.length) return ok({});
            var net = new Lampa.Reguest();
            net.timeout(i ? 10000 : 12000);
            net.silent(urls[i], function (j) { if (good(j)) ok(j); else next(i + 1); }, function () { next(i + 1); });
        })(0);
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
        { id: 'calm',   title: '☕ Тихий вечір',            q: '&with_genres=10749|18&without_genres=16,27,53,28,878,80,10752&vote_average.gte=7&vote_count.gte=1000' },
        { id: 'think',  title: '🧠 Коли хочеться думати',  q: '&with_genres=9648|878|18&without_genres=28,12,16,10751&vote_average.gte=7.6&vote_count.gte=3000' },
        { id: 'family', title: '👨‍👩‍👧 Вечір з родиною',   q: '&with_genres=10751|35|12&without_genres=16,27,53,80,10752,18&vote_average.gte=6.8&vote_count.gte=1500' },
        { id: 'nerves', title: '⚡ Нерви на межі',         q: '&with_genres=53|80|9648&without_genres=16,10751&vote_average.gte=7&vote_count.gte=1500' }
    ];
    function mood(id) { for (var i = 0; i < MOODS.length; i++) if (MOODS[i].id === id) return MOODS[i]; return MOODS[0]; }

    /* марафони: колекції TMDB, щодня наступна (раніше — раз на тиждень, і одна серія висіла довго) */
    var COLS = [264, 119, 230, 10194, 1241, 84, 2344, 263, 10, 528, 295, 304, 328, 2150, 8945, 87359, 404609, 31562, 121938, 8091,
        9485, 748, 86311, 1575, 556, 87096, 131635, 645, 9743, 1570, 131296, 89137, 14740, 77816, 8354, 86066];
    /* «Марафон на вихідні»: у ряду — по одному постеру на серію, всередині — усі частини по порядку */
    function colName(n) { return String(n || '').replace(/\s*\|.*$/, '').replace(/\s*[-—:]?\s*(Колекція|Collection)\s*$/i, '').replace(/^(Колекція|Collection)\s*/i, ''); }
    function colParts(j) {
        var today = new Date().toISOString().slice(0, 10);
        return clean(j.parts).filter(function (m) { return m.release_date && m.release_date <= today; })
            .sort(function (a, b) { return a.release_date.localeCompare(b.release_date); });
    }
    function colCard(j) {
        var parts = colParts(j);
        if (parts.length < 2 || !(j.poster_path || parts[0].poster_path)) return null;
        var votes = parts.filter(function (m) { return m.vote_average; }), avg = 0;
        votes.forEach(function (m) { avg += m.vote_average; });
        var y1 = parts[0].release_date.slice(0, 4), y2 = parts[parts.length - 1].release_date.slice(0, 4);
        return {
            id: j.id, kg_col: j.id, source: 'tmdb', media_type: 'movie',
            title: colName(j.name) + ' · ' + parts.length + ' ' + (parts.length < 5 ? 'фільми' : 'фільмів'),
            original_title: colName(j.name),
            poster_path: j.poster_path || parts[0].poster_path,
            backdrop_path: j.backdrop_path || parts[0].backdrop_path,
            overview: (j.overview ? j.overview + ' ' : '') + 'Усі частини по порядку: ' + y1 + (y2 !== y1 ? '–' + y2 : '') + '.',
            vote_average: votes.length ? Math.round(avg / votes.length * 10) / 10 : 0,
            release_date: parts[0].release_date
        };
    }
    // серії на сьогодні: щодня інша перша, далі по колу
    function colsToday(n) {
        var start = COLS.indexOf(weekCol()), out = [];
        for (var i = 0; i < (n || COLS.length); i++) out.push(COLS[(start + i * 5) % COLS.length]);
        return out.filter(function (v, i, a) { return a.indexOf(v) === i; });
    }
    function colCards(ids, ok) {
        var res = new Array(ids.length), left = ids.length;
        if (!left) return ok([]);
        ids.forEach(function (id, i) {
            tGet('collection/' + id, '', function (j) {
                res[i] = j && j.id ? colCard(j) : null;
                if (--left === 0) ok(res.filter(Boolean));
            });
        });
    }
    function weekCol() {
        var day = Math.floor(Date.now() / 864e5);   // новий марафон щодня
        return COLS[(day * 7) % COLS.length];       // крок 7 — сусідні дні не дають схожих серій
    }

    /* «Випадкові фільми»: пам'ять показаного, щоб ті самі фільми не крутились по колу */
    var SEEN_KEY = 'kg_rand_seen';
    function seenGet() { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || '[]'); } catch (e) { return []; } }
    function seenAdd(ids) { try { localStorage.setItem(SEEN_KEY, JSON.stringify(ids.concat(seenGet()).slice(0, 240))); } catch (e) { } }
    function freshOnly(list) {
        var seen = {}; seenGet().forEach(function (id) { seen[id] = 1; });
        var fresh = list.filter(function (m) { return !seen[m.id]; });
        var out = fresh.length >= 8 ? fresh : list;
        seenAdd(out.map(function (m) { return m.id; }));
        return out;
    }

    /* шляхи для рядів і «Ще» */
    function rnd(n) { return 1 + Math.floor(Math.random() * n); }
    function shuffle(l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
    function feed(url) {
        // «Гаряче» — свіжі прем'єри останніх ~2 місяців (а не загальна популярність, що дублює «Хіти тижня»)
        if (url === 'pop') { var d = new Date(), t = d.toISOString().slice(0, 10); d.setDate(d.getDate() - 60); return ['discover/movie', '&sort_by=popularity.desc&primary_release_date.gte=' + d.toISOString().slice(0, 10) + '&primary_release_date.lte=' + t + '&vote_count.gte=10']; }
        if (url === 'week') return ['trending/movie/week', ''];
        if (url === 'day') return ['trending/tv/day', '']; // серіали дня — не повторюють фільмові ряди вище
        // Золотий фонд — щоразу інша сторінка з перших 10 і перемішаний порядок
        if (url === 'top') return ['discover/movie', '&sort_by=vote_average.desc&vote_count.gte=5000', 10];
        // Випадкові — випадковий проміжок у 3 роки (1985 — минулий рік) і випадкове сортування, без вічних хітів
        if (url === 'rand') {
            var y1 = 1985 + Math.floor(Math.random() * (new Date().getFullYear() - 1987)), sorts = ['popularity.desc', 'vote_average.desc', 'revenue.desc', 'vote_count.desc'];
            return ['discover/movie', '&sort_by=' + sorts[Math.floor(Math.random() * sorts.length)] + '&primary_release_date.gte=' + y1 + '-01-01&primary_release_date.lte=' + (y1 + 2) + '-12-31&vote_average.gte=6.5&vote_count.gte=300&vote_count.lte=6000', 3];
        }
        if (url === 'kids') return ['discover/movie', '&sort_by=popularity.desc&with_genres=16|10751&without_genres=27,53,80&vote_average.gte=6.5&vote_count.gte=300', 15];
        if (url === 'series') return ['discover/tv', '&sort_by=popularity.desc&vote_average.gte=8&vote_count.gte=1500&without_genres=16,10762,10764,10767&with_status=3|4'];
        // Українська полиця — лише відомі українські фільми (мінімум 25 оцінок), щоразу інша сторінка
        if (url === 'ua') return ['discover/movie', '&with_origin_country=UA&sort_by=popularity.desc&vote_count.gte=25', 3];
        // Польський кінозал — польські фільми з рейтингом від 6,2
        if (url === 'pl') return ['discover/movie', '&with_original_language=pl&sort_by=popularity.desc&vote_count.gte=80&vote_average.gte=6.2', 5];
        // Ігри розуму — психологічні трилери й драми, фільми про психологію
        if (url === 'psy') return ['discover/movie', '&with_keywords=12565|309029&sort_by=popularity.desc&vote_count.gte=300&vote_average.gte=6.5', 5];
        if (/^mood\//.test(url)) return ['discover/movie', '&sort_by=popularity.desc' + mood(url.split('/')[1]).q];
        return null;
    }
    // випадкові ряди: кожного разу інша сторінка і перемішаний порядок
    function page(f, p) { return f[2] ? rnd(f[2]) : p; }

    /* ---------------- джерело для екрана ---------------- */
    var homeCache = null;
    var KGSV = {
        category: function (params, oncomplete) {
            // повернення на головну — з пам'яті (10 хв), без повторних 15 запитів до TMDB
            // спершу малюємо 5 рядів (на ТВ це в рази швидше), решту — порціями, коли пульт доходить донизу
            var rest = [], FIRST = 5;
            var give = function (out) { rest = out.slice(FIRST); oncomplete(out.slice(0, FIRST)); };
            var next = function (resolve, reject) { if (rest.length) resolve(rest.splice(0, 4)); else reject(); };
            if (homeCache && Date.now() - homeCache.t < 600000) {
                setTimeout(function () { give(JSON.parse(homeCache.d)); }, 0);
                return next;
            }
            var plan = [
                { title: '🔥 Гаряче в Каганці', url: 'pop' },
                { title: '🏆 Хіти тижня', url: 'week' },
                { title: '💬 Серіали на вустах', url: 'day' },
                { title: '⭐ Золотий фонд Каганця', url: 'top' },
                { title: '🎲 Випадкові фільми', url: 'rand' },
                { title: MOODS[0].title, url: 'mood/calm' },
                { title: '🍿 Марафон на вихідні', col: 1 },
                { title: '📺 Серіальний марафон', url: 'series' },
                { title: '🧸 Каганець для малечі', url: 'kids' },
                { title: '🇺🇦 Українська полиця', url: 'ua' },
                { title: '🇵🇱 Польський кінозал', url: 'pl' },
                { title: MOODS[1].title, url: 'mood/think' },
                { title: '🧩 Ігри розуму', url: 'psy' },
                { title: MOODS[2].title, url: 'mood/family' },
                { title: MOODS[3].title, url: 'mood/nerves' }
            ];
            var rows = new Array(plan.length), left = plan.length;
            var done = function () {
                if (--left > 0) return;
                var out = [], seen = {};
                // без повторів: фільм, уже показаний у ряду вище, у нижчих рядах не повторюємо
                rows.forEach(function (r) {
                    if (!r || !r.results || !r.results.length) return;
                    var uniq = r.results.filter(function (m) { return !seen[(m.media_type || 'movie') + m.id]; });
                    if (uniq.length >= 4) r.results = uniq;
                    r.results.forEach(function (m) { seen[(m.media_type || 'movie') + m.id] = 1; });
                    out.push(r);
                });
                // порожню чи неповну головну (мережа підвела) не запам'ятовуємо — наступного разу спробуємо знову
                if (out.length >= 5) try { homeCache = { t: Date.now(), d: JSON.stringify(out) }; } catch (e) { }
                give(out);
            };
            plan.forEach(function (p, i) {
                if (p.col) return colCards(colsToday(12), function (cards) {
                    rows[i] = { title: p.title, results: cards, total_pages: 1, url: 'cols', source: SRC };
                    done();
                });
                var f = feed(p.url);
                tGet(f[0], f[1] + '&page=' + page(f, 1), function (j) {
                    var r = clean(j.results);
                    if (f[2]) shuffle(r);
                    if (p.url === 'rand') r = freshOnly(r);
                    rows[i] = { title: p.title, results: r, total_pages: Math.min(f[2] || 50, j.total_pages || 1), url: p.url, source: SRC };
                    done();
                });
            });
            return next;
        },
        list: function (params, oncomplete) {
            var u = params.url || '';
            // усі серії марафонів
            if (u === 'cols') return colCards(colsToday(), function (cards) { oncomplete({ results: cards, page: 1, total_pages: 1, total_results: cards.length }); });
            // одна серія — усі частини по порядку виходу
            if (/^col\//.test(u)) return tGet('collection/' + u.split('/')[1], '', function (j) {
                var parts = colParts(j);
                oncomplete({ results: parts, page: 1, total_pages: 1, total_results: parts.length });
            });
            var pg = params.page || 1, f = feed(params.url || 'top') || feed('top');
            tGet(f[0], f[1] + '&page=' + page(f, pg), function (j) {
                var r = clean(j.results);
                if (f[2]) shuffle(r);
                oncomplete({ results: r, page: pg, total_pages: Math.min(f[2] || 50, j.total_pages || 1), total_results: j.total_results || 0 });
            });
        },
        full: function (p, a, b) { Lampa.Api.sources.tmdb.full(p, a, b); },
        person: function (p, a, b) { Lampa.Api.sources.tmdb.person(p, a, b); }
    };

    // підміняємо лише звичайну головну (CUB/TMDB); чужі головні (SURS та ін.) не чіпаємо
    function isPlainMain(o) { return !!o && o.component === 'main' && !o.kg_classic && (!o.source || o.source === 'cub' || o.source === 'tmdb'); }

    function homeObj() { return { url: '', title: '🔥 Каганець світить', component: 'category', source: SRC, page: 1, kg_sv_home: true }; }

    /* фокус стоїть поза нашою сторінкою — у пошуку чи іншому вікні поверх головної; тоді пульт не чіпаємо */
    function focusElsewhere(r) {
        var root = r && r[0], f = document.querySelectorAll('.focus');
        for (var i = 0; i < f.length; i++) {
            if (root && root.contains(f[i])) continue;
            if (f[i].closest && f[i].closest('.head, .menu, .wrap__left')) continue;
            if (f[i].offsetWidth || f[i].offsetHeight) return true;
        }
        return false;
    }

    /* після підміни класична головна ще дозавантажується й забирає пульт — повертаємо фокус на нашу сторінку */
    function refocus() {
        var t0 = Date.now(), okCount = 0;
        var tick = function () {
            if (Date.now() - t0 > 40000) return;
            try {
                var cur = Lampa.Activity.active();
                if (!cur || cur.source !== SRC) return;
                var en = Lampa.Controller.enabled().name;
                if (en !== 'items_line' && en !== 'content') return setTimeout(tick, 600);   // меню, налаштування — чекаємо
                var r = cur.activity.render();
                if (!r.find('.items-line').length) return setTimeout(tick, 400);          // наша сторінка ще будується
                if (r.find('.focus').length || focusElsewhere(r)) { okCount++; }   // фокус на сторінці або в пошуку / іншому вікні поверх                               // фокус є — стежимо далі (повільна класична може вкрасти)
                else { okCount = 0; try { cur.activity.toggle(); } catch (er) { Lampa.Controller.toggle('content'); } }
            } catch (e) { }
            setTimeout(tick, 500);
        };
        setTimeout(tick, 300);
    }

    /* Теми карток (Obsidian тощо) оформлюють лише картки з джерелом tmdb/cub. Картки сторонніх
       підбірок (SURS, NUM…) — ті самі фільми з TMDB, тож для оформлення позначаємо їх як tmdb
       (оригінальне джерело зберігаємо в kg_src). Обгортку ставимо поверх теми — вона виконується першою. */
    function themeForeign() {
        try {
            var mp = Lampa.Maker && Lampa.Maker.map && Lampa.Maker.map('Card');
            if (!mp || !mp.Card || !mp.Card.onCreate || mp.Card.onCreate.__kgTh) return;
            var orig = mp.Card.onCreate;
            var wrap = function () {
                try {
                    var d = this.data;
                    if (d && d.source && !/^(tmdb|cub)$/.test(d.source) && typeof d.id === 'number' && d.id > 0 && (d.poster_path || d.backdrop_path) && !d.kg_sv) {
                        d.kg_src = d.source;
                        d.source = 'tmdb';
                    }
                } catch (e) { }
                return orig.apply(this, arguments);
            };
            wrap.__kgTh = true;
            mp.Card.onCreate = wrap;
        } catch (e) { }
    }

    /* запобіжник: якщо стрілка натиснута, а на нашій сторінці фокусу немає — повертаємо пульт сторінці */
    function navGuard() {
        if (window.__kgSvGuard) return;
        window.__kgSvGuard = true;
        var keys = { 37: 1, 38: 1, 39: 1, 40: 1, 13: 1 };
        window.addEventListener('keydown', function (e) {
            if (!keys[e.keyCode]) return;
            try {
                var cur = Lampa.Activity.active();
                if (!cur || cur.source !== SRC) return;
                var en = Lampa.Controller.enabled().name;
                if (en !== 'items_line' && en !== 'content') return;
                var r = cur.activity.render();
                if (!r.find('.items-line').length || r.find('.focus').length || focusElsewhere(r)) return;
                e.stopImmediatePropagation(); e.preventDefault();
                cur.activity.toggle();
            } catch (er) { }
        }, true);
    }

    /* ---------------- старт ---------------- */
    function start() {
        try { Lampa.Api.sources[SRC] = KGSV; } catch (e) { }
        // постер серії марафону відкриває не картку фільму, а всі частини серії по порядку
        if (!Lampa.Activity.__kgCol) try {
            Lampa.Activity.__kgCol = true;
            var push0 = Lampa.Activity.push;
            Lampa.Activity.push = function (o) {
                var c = o && o.card;
                if (o && o.component === 'full' && c && c.kg_col) {
                    return push0.call(this, { url: 'col/' + c.kg_col, title: '🍿 ' + (c.original_title || c.title), component: 'category_full', source: SRC, page: 1 });
                }
                return push0.apply(this, arguments);
            };
        } catch (e) { }
        navGuard();
        // тема може завантажитись пізніше — переставляємо обгортку поверх неї
        [0, 2000, 6000, 15000].forEach(function (ms) { setTimeout(themeForeign, ms); });
        var A = Lampa.Activity;
        if (!A.__kgSv) {
            A.__kgSv = true;
            var push = A.__kgSvPush = A.push;
            A.push = function (o) {
                if (isPlainMain(o) && on('svityt_main', true)) return push.call(A, homeObj());
                return push.apply(A, arguments);
            };
        }
        // «Головна» в меню завжди веде на «Каганець світить», навіть після класичної
        Lampa.Listener.follow('menu', function (e) {
            if (e.type === 'action' && e.action === 'main' && on('svityt_main', true) && /^(cub|tmdb|)$/.test(Lampa.Storage.field('source') || '')) { try { e.abort(); } catch (er) { } (A.__kgSvPush || A.push).call(A, homeObj()); }
        });
        Lampa.Listener.follow('activity', function (e) {
            if (e.type === 'start' && e.object && e.object.source === SRC) { try { var r = e.object.activity.render(); r.addClass('kg-svityt'); } catch (er) { } }
            // класична головна відкрилась в обхід push (старт застосунку, «Головна» в меню) — підміняємо
            if (e.type === 'start' && isPlainMain(e.object) && on('svityt_main', true)) {
                document.documentElement.classList.add('kg-sv-wait');   // класичну не показуємо, поки не підмінимо
                setTimeout(function () { try { var cur = Lampa.Activity.active(); if (isPlainMain(cur)) { Lampa.Activity.replace(homeObj()); refocus(); } } catch (er) { } document.documentElement.classList.remove('kg-sv-wait'); }, 1500);
            }
        });
        try {
            var st = document.createElement('style');
            st.textContent = 'html.kg-sv-wait .activity--active .scroll{opacity:0 !important}';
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
                if (on('svityt_main', true) && isPlainMain(cur)) { Lampa.Activity.replace(homeObj()); refocus(); }
            } catch (e) { }
        }, 300);
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
