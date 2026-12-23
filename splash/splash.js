/* Заставка «Каганець UA» — «Гроза»: ніч, дощ, далекі блискавки на мить показують назву;
 * остання б'є просто в каганець — займається вогник, розжарюються літери, загоряються «A» та «U».
 * Усі шари намальовані наперед (groza4.webp), а рухає їх CSS лише через opacity/transform — це робить відеочип,
 * тож заставка йде плавно, навіть коли процесор зайнятий завантаженням Lampa. На екрані 1920×1080 малюнок іде точка в точку.
 * Ховається, коли Lampa готова й анімація відіграла (не довше 20 с). Вимкнути: localStorage.kg_splash_off = '1'. */
(function () {
    'use strict';
    if (window.__kg_splash) return; window.__kg_splash = true;
    try { if (localStorage.getItem('kg_splash_off') === '1') return; } catch (e) { }
    var LEN = 4700, MAX = 20000, WAIT = 6000;           // тривалість, межа показу, скільки чекати малюнок (мс)
    var ME = document.currentScript && document.currentScript.src || '';
    var BASE = /\/splash\.js/.test(ME) ? ME.replace(/splash\.js.*$/, '') : 'https://crux1974.github.io/Lampa/splash/';
    var SRC = BASE + 'groza4.webp?v=1', AW = 1640, AH = 1769;
    // шар: [x, y, w, h у файлі, x, y у кадрі 778×778, збільшення]
    var M = {"blueSm": [0, 0, 440, 463, 321, 312, 1.0000000000000002], "sil": [444, 0, 463, 463, 2, 2, 1.666666666666667], "let_": [0, 467, 766, 433, 6, 95, 1.0000000000000002], "redSm": [770, 467, 418, 413, 25, 362, 1.0000000000000002], "A": [1192, 467, 334, 360, 345, 405, 1.0000000000000002], "U": [0, 904, 285, 357, 128, 405, 1.0000000000000002], "mid": [289, 904, 610, 338, 84, 98, 1.0000000000000002], "f0": [0, 1265, 773, 250, 5, 3, 1.0000000000000002], "f1": [777, 1265, 773, 250, 5, 3, 1.0000000000000002], "f2": [0, 1519, 772, 250, 0, 3, 1.0000000000000002]};
    var T0 = Date.now(), t0 = 0, rdy = 0, root, fill, im = new Image(), ok = false, bad = false, closed = false;
    im.onload = function () { if (im.decode) im.decode().then(function () { ok = true; }, function () { ok = true; }); else ok = true; };
    im.onerror = function () { bad = true; }; im.src = SRC;

    // T(с) → відсоток у ключових кадрах спільної шкали 5 с
    function kf(name, prop, pts) { return '@keyframes ' + name + '{' + pts.map(function (p) { return (p[0] / 5 * 100).toFixed(2) + '%{' + prop + ':' + p[1] + '}'; }).join('') + '}'; }
    function fl(at, peak, base, end) { return [[at - .02, base], [at, peak], [at + .1, peak], [at + .22, base + (peak - base) * .45], [at + end, base]]; }
    var css = [
        '#kg-splash{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;overflow:hidden;background:#000 url("' + BASE + 'start.webp") 50% 11vh/auto 72vh no-repeat;opacity:1;transition:opacity .4s}',
        '@media(orientation:portrait){#kg-splash{background-position:50% 50%;background-size:86vw auto}}#kg-splash.go{background-image:none}',
        '#kg-splash div,#kg-splash canvas{position:absolute;pointer-events:none}',
        '#kg-splash .a{opacity:0;will-change:opacity,transform}',
        '#kg-splash.go .t{animation-duration:5s;animation-timing-function:linear;animation-fill-mode:both}',
        kf('kgsil', 'opacity', [[0, .28]].concat(fl(.45, .62, .28, .5), fl(1.15, .85, .28, .5), [[1.88, .28], [1.9, 1], [2.05, 1], [2.6, 0], [5, 0]])),
        kf('kgsky', 'opacity', [[0, 0]].concat(fl(.45, .5, 0, .5), fl(1.15, .6, 0, .5), fl(1.9, .9, 0, .6), [[5, 0]])),
        kf('kgb0', 'opacity', [[0, 0]].concat(fl(.45, 1, 0, .4), [[5, 0]])),
        kf('kgb1', 'opacity', [[0, 0]].concat(fl(1.15, 1, 0, .4), [[5, 0]])),
        kf('kgb2', 'opacity', [[0, 0]].concat(fl(1.9, 1, 0, .5), [[5, 0]])),
        '@keyframes kgfire{0%,38.8%{opacity:0;transform:scale(.55)}41%{opacity:1}47%{opacity:1;transform:scale(1.06)}52%,100%{opacity:1;transform:scale(1)}}',
        kf('kgmid', 'opacity', [[0, 0], [2.05, 0], [2.5, 1], [3.1, 1], [3.3, 0], [5, 0]]),
        kf('kglet', 'opacity', [[0, 0], [2.4, 0], [3.05, 1], [5, 1]]),
        kf('kgA', 'opacity', [[0, 0], [2.54, 0], [2.56, 1], [2.63, 1], [2.66, .25], [2.72, .25], [2.75, 1], [2.83, 1], [2.86, .35], [2.93, .35], [2.97, 1], [5, 1]]),
        kf('kgU', 'opacity', [[0, 0], [3.05, 0], [3.3, 1], [5, 1]]),
        kf('kgbs', 'opacity', [[0, 0], [2.7, 0], [3.5, 1], [5, 1]]),
        kf('kgrs', 'opacity', [[0, 0], [3.15, 0], [3.9, 1], [5, 1]]),
        kf('kgfl', 'opacity', [[0, 0], [1.88, 0], [1.9, 1], [2.02, 1], [2.6, 0], [5, 0]]),
        kf('kgga', 'opacity', [[0, 0], [2.54, 0], [2.6, .7], [3.1, 0], [5, 0]]),
        kf('kggu', 'opacity', [[0, 0], [3.1, 0], [3.28, .7], [3.8, 0], [5, 0]]),
        kf('kgrain', 'opacity', [[0, 0], [.35, .55], [2.3, .55], [3.6, .14], [5, .14]]),
        kf('kgemb', 'opacity', [[0, 0], [2.2, 0], [3.3, 1], [5, 1]]),
        kf('kgarc', 'opacity', [[0, 0], [2.55, 0], [2.56, 1], [2.68, 1], [2.69, 0], [5, 0]]),
        kf('kgarc2', 'opacity', [[0, 0], [2.7, 0], [2.71, 1], [2.86, 1], [2.87, 0], [5, 0]]),
        '@keyframes kgfa{0%,100%{opacity:0}50%{opacity:.85}}',
        '@keyframes kgsp{0%,94%{opacity:0}94.5%{opacity:.8}97%{opacity:.8}97.5%,100%{opacity:0}}',
        '@keyframes kgfall{from{transform:translate3d(0,-50%,0)}to{transform:translate3d(0,0,0)}}',
        '@keyframes kgrise{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-50%,0)}}',
        '@keyframes kgbar{from{transform:translate3d(-100%,0,0)}to{transform:translate3d(-10%,0,0)}}'
    ].join('\n');

    var seed = 91; function r() { seed = (seed * 16807) % 2147483647; return (seed & 0xfffffff) / 0x10000000; }
    function box(cls, x, y, w, h, extra) { var d = document.createElement('div'); d.className = cls; d.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;' + (extra || ''); return d; }
    function anim(n, name) { n.className = 'a t'; n.style.animationName = name; return n; }
    function mount() {
        var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
        root = document.createElement('div'); root.id = 'kg-splash'; document.body.appendChild(root);
        var W = root.clientWidth || window.innerWidth, H = root.clientHeight || window.innerHeight, land = W > H, dpr = Math.min(2, window.devicePixelRatio || 1);
        // малюнок: 72% висоти екрана (на телефоні стоячи — 86% ширини); f — масштаб шарів файлу, q — координат 1000×1000
        var S = Math.round(land ? Math.min(W * .86, H * .72) : W * .86), q = S / 1000, f = S / 778, ox = Math.round((W - S) / 2), oy = land ? Math.round(H * .11) : Math.round((H - S) / 2);
        function add(n) { root.appendChild(n); return n; }
        function layer(n, name, extra) {   // шар малюнка
            var m = M[n], z = f * m[6];
            return add(anim(box('', ox + m[4] * f, oy + m[5] * f, m[2] * z, m[3] * z, 'background:url("' + SRC + '") ' + (-m[0] * z) + 'px ' + (-m[1] * z) + 'px/' + (AW * z) + 'px ' + (AH * z) + 'px no-repeat;' + (extra || '')), name));
        }
        function glow(name, c, x, y, rx, ry) { return add(anim(box('', ox + (x - rx) * q, oy + (y - ry) * q, rx * 2 * q, ry * 2 * q, 'background:radial-gradient(closest-side,rgba(' + c + ',.95),rgba(' + c + ',.4) 30%,rgba(' + c + ',.1) 65%,rgba(' + c + ',0))'), name)); }
        function canvas(x, y, w, h, k, draw) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; var g = c.getContext('2d'); g.scale(k, k); draw(g); return c; }
        // небо від блискавок
        add(anim(box('', 0, 0, W, H, 'background:radial-gradient(ellipse 80% 100% at 50% 0,rgba(38,104,255,.75),rgba(20,60,190,.28) 45%,rgba(10,30,110,0))'), 'kgsky'));
        // дощ і жаринки: один раз намальовані безшовні полотна, що їдуть
        function sheet(name, dir, sec, n, draw) {
            var w = add(anim(box('', 0, 0, W, H, 'overflow:hidden'), name));
            var c = canvas(0, 0, W, H * 2, Math.min(1, 960 / Math.max(W, H)) , function (g) { for (var i = 0; i < n; i++) { var X = r() * W, Y = r() * H, a = r(), b = r(); [-H, 0, H, 2 * H].forEach(function (d) { draw(g, X, Y + d, a, b); }); } });
            c.style.willChange = 'transform'; c.style.animation = (dir ? 'kgfall ' : 'kgrise ') + sec + 's linear infinite'; w.appendChild(c);
        }
        function drop(g, X, Y, a) { var l = H * (.03 + .035 * a); g.strokeStyle = 'rgba(176,206,255,' + (.45 + .5 * a) + ')'; g.lineWidth = Math.max(1, H / 560); g.beginPath(); g.moveTo(X, Y); g.lineTo(X - l * .12, Y + l); g.stroke(); }
        sheet('kgrain', 1, .62, 60, drop); sheet('kgrain', 1, .95, 50, drop);
        function ember(g, X, Y, a, b) { var s = Math.min(W, H) * (.004 + .008 * a), c = b > .74 && X > W * .55 ? '70,150,255' : '255,140,40', f = g.createRadialGradient(X, Y, 0, X, Y, s); f.addColorStop(0, 'rgba(255,245,215,1)'); f.addColorStop(.22, 'rgba(' + c + ',.95)'); f.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = f; g.fillRect(X - s, Y - s, s * 2, s * 2); }
        sheet('kgemb', 0, 11, 26, ember); sheet('kgemb', 0, 18, 26, ember);

        layer('sil', 'kgsil');
        var org = 'transform-origin:50% 62%;';
        layer('f0', 'kgfire', org);
        ['f1', 'f2'].forEach(function (n, i) { var d = layer(n, 'kgfa'); d.className = 'a'; d.style.animation = 'kgfa ' + (i ? 1.45 : 1.05) + 's ease-in-out ' + (i ? 3 : 2.6) + 's infinite'; });
        layer('mid', 'kgmid'); layer('let_', 'kglet');
        layer('redSm', 'kgrs'); layer('U', 'kgU'); layer('blueSm', 'kgbs'); layer('A', 'kgA');
        glow('kggu', '255,150,40', 350, 740, 330, 330); glow('kgga', '60,140,255', 660, 740, 330, 330);
        glow('kgfl', '235,242,255', 500, 195, 420, 420);

        // блискавки — теж готові картинки
        function path(g, p, sets) { sets.forEach(function (s) { g.strokeStyle = s[2]; g.globalAlpha = s[1]; g.lineWidth = s[0]; g.lineJoin = 'round'; g.beginPath(); p.forEach(function (v, j) { g[j ? 'lineTo' : 'moveTo'](v[0], v[1]); }); g.stroke(); }); }
        function bolt(sx, sy, ex, ey, n, jx, jy) { var p = [[sx, sy]]; for (var k = 1; k < n; k++) p.push([sx + (ex - sx) * k / n + (r() - .5) * jx, sy + (ey - sy) * k / n + (r() - .5) * jy]); p.push([ex, ey]); return p; }
        function sky(name, sx, ex, ey, w) {
            var L = Math.max(0, Math.min(sx, ex) - 330 * q), R = Math.min(W, Math.max(sx, ex) + 330 * q);
            add(anim(canvas(L, 0, R - L, ey + 60 * q, dpr, function (g) {
                g.translate(-L, 0); var p = bolt(sx, -10, ex, ey, 13, 90 * q, 0), B = [p];
                [3, 6, 8].forEach(function (k) { var b = [p[k]], X = p[k][0], Y = p[k][1], s = r() < .5 ? -1 : 1; for (var m = 0; m < 5; m++) { X += s * (25 + r() * 45) * q; Y += (14 + r() * 36) * q; b.push([X, Y]); } B.push(b); });
                B.forEach(function (b, i) { var z = (i ? .45 : 1) * w * q; path(g, b, [[30 * z, .14, '#2a6dff'], [13 * z, .4, '#4b95ff'], [4.5 * z, 1, '#f4faff']]); });
            }), name));
        }
        sky('kgb0', W * .14, W * .07, oy + 520 * q, .8); sky('kgb1', W * .84, W * .92, oy + 570 * q, .9); sky('kgb2', ox + 640 * q, ox + 500 * q, oy + 190 * q, 1.5);
        // розряди на «A»: при вмиканні й зрідка потім
        [0, 1].forEach(function (i) {
            function arcs() { return canvas(ox + 420 * q, oy + 380 * q, 580 * q, 600 * q, dpr, function (g) { g.scale(q, q); [bolt(520 - r() * 60, 30 + r() * 40, 240, 190, 9, 50, 30), bolt(150 + r() * 80, 180, 100 + r() * 300, 565, 9, 55, 30), bolt(310, 185, 420 - r() * 50, 555, 9, 55, 30)].slice(i).forEach(function (p) { path(g, p, [[14, .28, '#2a7dff'], [3, 1, '#e2f3ff']]); }); }); }
            add(anim(arcs(), i ? 'kgarc2' : 'kgarc'));
            var s = add(arcs()); s.className = 'a'; s.style.animation = 'kgsp ' + (i ? 5.3 : 3.7) + 's linear 3.4s infinite';
        });
        // смужка завантаження
        var bw = Math.round(land ? W * .26 : W * .5), bh = Math.max(3, Math.round(Math.min(W, H) * .0055)), by = land ? Math.round(H * .895) : Math.round(oy + S * 1.07);
        var tr = add(box('', Math.round((W - bw) / 2), by, bw, bh, 'overflow:hidden;border-radius:' + bh + 'px;background:rgba(150,175,215,.2)'));
        fill = box('', 0, 0, bw, bh, 'will-change:transform;transform:translate3d(-100%,0,0);border-radius:' + bh + 'px;background:linear-gradient(90deg,#ff5a10,#ffc93a 55%,#2f8dff 96%,#e8f4ff)'); tr.appendChild(fill);
    }
    function start() { t0 = Date.now(); root.className = 'go'; unpre(); fill.style.animation = 'kgbar 9s cubic-bezier(.12,.6,.35,1) both'; }
    function unpre() { var h = document.documentElement; h.className = h.className.replace(/\bkg-pre\b/, ''); }   // нічний фон зі сторінки сервера більше не потрібен
    // Lampa запустилась і вже намалювала картки (або минуло 4 с) — тоді після заставки не видно порожнього екрана
    var ar = 0;
    function ready() {
        if (!window.appready) return false;
        if (!ar) ar = Date.now();
        return !!document.querySelector('.card,.full-start,.full-start-new,.empty,.lang') || Date.now() - ar > 4000;
    }
    function finishBar(ms) {
        var m = window.getComputedStyle(fill).transform; fill.style.animation = 'none'; fill.style.transform = m; void fill.offsetWidth;
        fill.style.transition = 'transform ' + ms + 'ms ease-in-out'; fill.style.transform = 'translate3d(0,0,0)';
    }
    function close() {
        if (closed) return; closed = true; unpre(); root.style.opacity = '0';
        setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); var p = document.getElementById('kg-prehide'); if (p && p.parentNode) p.parentNode.removeChild(p); }, 450);
    }
    (function tick() {
        if (!root) { if (!document.body) return setTimeout(tick, 30); try { mount(); } catch (e) { bad = true; } }
        var now = Date.now(), dead = bad || (!t0 && now - T0 > WAIT);
        if (ok && !t0 && !dead) start();
        if (t0 && !rdy && ready()) { rdy = now; var ms = Math.max(500, t0 + LEN - 250 - now); finishBar(ms); rdy = now + ms + 150; }
        if ((window.appready && dead) || (rdy && now - t0 >= LEN && now >= rdy) || now - T0 > MAX) return close();
        setTimeout(tick, 60);
    })();
})();
