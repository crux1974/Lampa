/* Заставка «Каганець UA» — «Гроза»: ніч, дощ, далекі блискавки на мить показують назву;
 * остання б'є просто в каганець — займається вогник, жар розходиться по літерах, загоряються «A» та «U».
 * Малюнок — groza-hd.jpg (шари, вирізані з малюнка іконки, збільшеного до 1080). Все малюється на одному canvas, розмір сам підлаштовується під пристрій.
 * Ховається, коли Lampa готова й анімація відіграла (не довше 20 с). Вимкнути: localStorage.kg_splash_off = '1'. */
(function () {
    'use strict';
    if (window.__kg_splash) return; window.__kg_splash = true;
    try { if (localStorage.getItem('kg_splash_off') === '1') return; } catch (e) { }
    var LEN = 5200, MAX = 20000, WAIT = 5000;           // тривалість, межа показу, скільки чекати малюнок (мс)
    var ME = document.currentScript && document.currentScript.src || '';
    var BASE = /\/splash\.js/.test(ME) ? ME.replace(/splash\.js.*$/, '') : 'https://crux1974.github.io/Lampa/splash/';
    var T0 = Date.now(), t0 = 0, root, cv, x, im = new Image(), ok = false, bad = false, closed = false;
    // шар: [x, y, w, h у groza-hd.jpg, x, y, w, h у кадрі 1080×1080]
    var M = {"blueSm": [0, 0, 608, 648, 448, 432, 608, 648], "sil": [616, 0, 643, 643, 8, 8, 1072, 1072], "let_": [0, 656, 1064, 600, 8, 136, 1064, 600], "redSm": [1072, 656, 584, 584, 32, 496, 584, 584], "A": [1664, 656, 464, 504, 480, 560, 464, 504], "U": [0, 1264, 400, 496, 176, 560, 400, 496], "top": [408, 1264, 1080, 352, 0, 0, 1080, 352]};
    im.onload = function () { ok = true; }; im.onerror = function () { bad = true; }; im.src = BASE + 'groza-hd.jpg?v=1';

    function ss(a, b, v) { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }
    function bump(t, c, w) { return Math.exp(-Math.pow((t - c) / w, 2)); }
    function flash(t, c) { var u = t - c; return u < 0 ? 0 : u < .09 ? 1 : Math.exp(-(u - .09) * 6); }
    var seed = 44; function r() { seed = (seed * 16807) % 2147483647; return (seed & 0xfffffff) / 0x10000000; }
    function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function glow(c) { var g = mk(256, 256), h = g.getContext('2d'), q = h.createRadialGradient(128, 128, 0, 128, 128, 128); [[0, .9], [.25, .42], [.6, .1], [1, 0]].forEach(function (s) { q.addColorStop(s[0], 'rgba(' + c + ',' + s[1] + ')'); }); h.fillStyle = q; h.fillRect(0, 0, 256, 256); return g; }

    var gO, gB, gW, tmp, tg, rain = [], emb = [], arcs = [], sky, i;
    function bolt(sx, sy, ex, ey, n, jx, jy) { var p = [[sx, sy]]; for (var k = 1; k < n; k++) p.push([sx + (ex - sx) * k / n + (r() - .5) * jx, sy + (ey - sy) * k / n + (r() - .5) * jy]); p.push([ex, ey]); return p; }
    function big(sx, sy, ex, ey) {
        var p = bolt(sx, sy, ex, ey, 13, 95, 0), B = [p];
        [3, 6, 8].forEach(function (k) { var q = [p[k]], X = p[k][0], Y = p[k][1], s = r() < .5 ? -1 : 1; for (var m = 0; m < 6; m++) { X += s * (30 + r() * 55); Y += 14 + r() * 40; q.push([X, Y]); } B.push(q); });
        return B;
    }
    var W, H, S, k, ox, oy, lims = [1920, 1600, 1280], bar = 0, barT = 0;
    function size(lim) {
        var w = root.clientWidth || window.innerWidth || 1280, h = root.clientHeight || window.innerHeight || 720, f = Math.min(window.devicePixelRatio || 1, lim / Math.max(w, h));
        cv.width = W = Math.max(2, Math.round(w * f)); cv.height = H = Math.max(2, Math.round(h * f));
        S = Math.min(W, H * .9); k = S / 1080; ox = (W - S) / 2; oy = W > H ? H * .005 : (H - S) / 2;   // знизу лишається місце для смужки
        var Y0 = -oy / k - 60, L = (W * .07 - ox) / k, R = (W * .93 - ox) / k; seed = 91;
        sky = [big(L + 160, Y0, L, 560), big(R - 140, Y0, R, 620), big(700, Y0, 540, 205)];
    }
    function mount() {
        root = document.createElement('div'); root.id = 'kg-splash';
        root.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;overflow:hidden;background:#020203;-webkit-transition:opacity .45s;transition:opacity .45s';
        cv = mk(2, 2); cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block'; root.appendChild(cv);
        document.body.appendChild(root); x = cv.getContext('2d');
        gO = glow('255,120,25'); gB = glow('30,110,255'); gW = glow('255,225,160');
        tmp = mk(M.let_[2], M.let_[3]); tg = tmp.getContext('2d');
        for (i = 0; i < 130; i++) rain.push([r(), r(), .5 + r() * .5]);
        for (i = 0; i < 80; i++) emb.push({ x: r(), y: r(), s: .4 + r() * 1.3, v: .05 + r() * .11, p: r() * 6.28, b: r() });
        for (i = 0; i < 14; i++) arcs.push([bolt(1010 - r() * 60, 440 + r() * 60, 700 + r() * 60, 620, 9, 60, 34), bolt(620 + r() * 80, 600, 560 + r() * 300, 1020, 9, 60, 34), bolt(790, 610, 900 - r() * 50, 1010, 9, 60, 34)]);
        size(lims[0]);
    }
    function art() { x.setTransform(k, 0, 0, k, ox, oy); }
    function full() { x.setTransform(1, 0, 0, 1, 0, 0); }
    function put(n, a) { if (a <= .004) return; var m = M[n]; x.globalAlpha = Math.min(1, a); x.drawImage(im, m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7]); }
    function gl(g, a, X, Y, w, h) { if (a <= .004) return; x.globalAlpha = Math.min(1, a); x.drawImage(g, X, Y, w, h); }
    function path(p) { x.beginPath(); p.forEach(function (v, j) { x[j ? 'lineTo' : 'moveTo'](v[0], v[1]); }); }
    function strike(B, a, w) {
        if (a <= .02) return;
        B.forEach(function (p, n) { var q = n ? .45 : 1; path(p); [[34, .12, '#2a6dff'], [14, .35, '#4b95ff'], [4.5, 1, '#eef7ff']].forEach(function (s) { x.globalAlpha = a * s[1]; x.lineWidth = s[0] * q * w; x.strokeStyle = s[2]; x.stroke(); }); });
    }
    function draw(t) {
        var f1 = flash(t, .45), f2 = flash(t, 1.15), f3 = flash(t, 1.9), a = t - 2.55;
        var F = ss(1.95, 2.5, t), rv = ss(2, 3.1, t), u = ss(3.1, 3.4, t), A = a < 0 ? 0 : a < .6 ? ((a * 13 | 0) % 2 ? .25 : 1) : 1;
        var fl = 1 + .05 * Math.sin(t * 9.1) + .035 * Math.sin(t * 13.7 + 1) + .02 * Math.sin(t * 23), y;
        full(); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#020203'; x.fillRect(0, 0, W, H);
        x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round';
        // світло на весь екран: небо від блискавок, тепле від вогню, холодне від «A»
        gl(gB, .75 * Math.max(f1 * .6, f2 * .75, f3), -W * .3, -H * 1.1, W * 1.6, H * 2);
        gl(gO, .26 * F * fl, W * -.25, oy + S * .22 - H * .9, W * 1.5, H * 1.8);
        gl(gO, .20 * u * fl, W * -.12, oy + S * .75 - S * .55, W * .8, S * 1.1);
        gl(gB, .24 * A, W * .35, oy + S * .75 - S * .55, W * .8, S * 1.1);
        art();
        put('sil', Math.max(.28, f1 * .6, f2 * .8, f3 * .9) * (1 - ss(2.1, 2.7, t)));
        // жар розходиться по літерах від вогника
        if (rv >= 1) put('let_', 1);
        else if (rv > 0) {
            var m = M.let_, q = m[2] / m[6], R = (80 + rv * 900) * q, cx = (540 - m[4]) * q, cy = (250 - m[5]) * q, g = tg.createRadialGradient(cx, cy, Math.max(0, R - 260 * q), cx, cy, R);
            g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)');
            tg.globalCompositeOperation = 'copy'; tg.fillStyle = g; tg.fillRect(0, 0, m[2], m[3]);
            tg.globalCompositeOperation = 'source-in'; tg.drawImage(im, m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]);
            x.globalAlpha = 1; x.drawImage(tmp, m[4], m[5], m[6], m[7]); x.globalAlpha = .8 * Math.sin(rv * 3.14); x.drawImage(tmp, m[4], m[5], m[6], m[7]);
        }
        // вогник: смужки, що гойдаються — чим вище, тим дужче
        if (F > 0) {
            m = M.top;
            for (y = 0; y < m[7]; y += 8) {
                var d = Math.max(0, (330 - y) / 330), dx = (Math.sin(t * 3.1 + y * .021) * 9 + Math.sin(t * 5.3 + y * .043) * 4) * d * d, up = F < 1 ? ss(330 * (1 - F) - 60, 330 * (1 - F) + 60, y) : 1;
                x.globalAlpha = Math.min(1, up * F * (.92 + .08 * fl)); x.drawImage(im, m[0], m[1] + y * m[3] / m[7], m[2], 8 * m[3] / m[7], m[4] + dx, y, m[6], 8);
            }
            gl(gW, .55 * F * fl, 540 - 170 * fl, 160 - 190 * fl, 340 * fl, 380 * fl); gl(gO, .35 * F * fl, 20, -220, 1040, 840);
        }
        if (u > 0) { put('U', u); put('redSm', u * ss(3.2, 4.1, t)); gl(gO, u * (.22 + .1 * Math.sin(t * 7.3) + .8 * bump(t, 3.35, .16)), 60, 520, 640, 620); }
        if (A > 0) { put('A', A); put('blueSm', A * ss(2.7, 3.6, t)); gl(gB, A * (.24 + .06 * Math.sin(t * 5.1) + .8 * bump(t, 2.6, .14)), 420, 520, 620, 620); }
        // розряди на «A»: при вмиканні й зрідка потім
        var z = a > 0 && a < .65 ? 1 : t > 4 && (t % 2.3) < .22 ? .6 : 0;
        if (z) arcs[(t * 16 | 0) % arcs.length].forEach(function (p, n) { if (!n && a > .5) return; path(p); x.globalAlpha = .28 * z; x.strokeStyle = '#2a7dff'; x.lineWidth = 16; x.stroke(); x.globalAlpha = z; x.strokeStyle = '#d8efff'; x.lineWidth = 3; x.stroke(); });
        strike(sky[0], f1, .8); strike(sky[1], f2, .9); strike(sky[2], f3, 1.5);
        gl(gW, f3, 120, -215, 840, 840);
        full();
        if (f3 > .02) { x.globalAlpha = f3 * .16; x.fillStyle = '#cfe2ff'; x.fillRect(0, 0, W, H); }
        x.globalAlpha = ss(0, .4, t) * (1 - .72 * ss(2.4, 3.8, t)) * (.13 + .5 * Math.max(f1, f2, f3)); x.strokeStyle = '#a9c8ff'; x.lineWidth = Math.max(1, S / 640); x.beginPath();
        rain.forEach(function (d) { var y = ((d[1] + t * 1.9 * d[2]) % 1.15 - .1) * H, X = ((d[0] - y / H * .1 + 1) % 1) * W, l = H * .055 * d[2]; x.moveTo(X, y); x.lineTo(X - l * .14, y + l); }); x.stroke();
        var on = ss(2.2, 3.4, t);
        if (on) emb.forEach(function (e) { var yy = 1 - (e.y + t * e.v) % 1, xx = e.x + Math.sin(t * .9 + e.p) * .018, s = e.s * S * .011, al = on * Math.min(1, yy * 2.2) * Math.min(1, (1 - yy) * 6) * (.55 + .45 * Math.sin(t * 6 + e.p)); gl(e.b > .72 && xx > .55 && A ? gB : gO, al, xx * W - s, yy * H - s, s * 2, s * 2); gl(gW, al, xx * W - s * .3, yy * H - s * .3, s * .6, s * .6); });
    }

    // смужка завантаження: повільно йде, поки Lampa вантажиться, і добігає до кінця, коли вона готова
    function loader(t) {
        var goal = window.appready ? (t > 3.6 ? 1 : .9 * ss(0, 4, t) + .06) : .9 * (1 - Math.exp(-t / 3)), dt = Math.min(.1, Math.max(0, t - barT)); barT = t;
        bar = Math.max(bar, Math.min(1, bar + (goal - bar) * Math.min(1, dt * (goal === 1 ? 6 : 3)))); if (goal === 1 && bar > .985) bar = 1;
        var w = Math.min(W * .72, H * .9), h = Math.max(4, Math.round(Math.min(W, H) * .008)), X = (W - w) / 2, Y = W > H ? H * .952 : oy + S * 1.09, a = ss(.1, .7, t), g;
        full(); x.globalCompositeOperation = 'source-over'; x.lineCap = 'round'; x.lineWidth = h;
        function ln(b) { x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.max(.5, w * b), Y); x.stroke(); }
        x.globalAlpha = a * .22; x.strokeStyle = '#9fb4d8'; ln(1);
        g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#ff5a10'); g.addColorStop(.5, '#ffc93a'); g.addColorStop(1, '#2f8dff');
        x.globalAlpha = a; x.strokeStyle = g; ln(bar);
        x.globalCompositeOperation = 'lighter'; var s = h * 5; gl(bar > .8 ? gB : gO, a, X + w * bar - s, Y - s, s * 2, s * 2); gl(gW, a, X + w * bar - s * .4, Y - s * .4, s * .8, s * .8);
    }

    // якщо пристрій стабільно не встигає малювати — трохи зменшуємо розмір кадру, але не нижче 1280, щоб не було розмито.
    // Рахуємо частку довгих кадрів: поодинокі затримки від завантаження Lampa якість не знижують.
    var lv = 0, last = 0, slow = 0, cnt = 0;
    function frame(now) {
        if (!root || closed) return;
        if (t0) {
            if (last) { if (now - last > 38) slow++; if (++cnt >= 24) { if (slow > 17 && lv < 2) size(lims[++lv]); slow = cnt = 0; } }
            last = now; try { var t = (Date.now() - t0) / 1000; draw(t); loader(t); } catch (e) { bad = true; return; }
        }
        requestAnimationFrame(frame);
    }
    function unhide() { var p = document.getElementById('kg-prehide'); if (p && p.parentNode) p.parentNode.removeChild(p); }
    function close() {
        if (closed) return; closed = true; root.style.opacity = '0';
        setTimeout(function () { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; unhide(); }, 500);
    }
    (function tick() {
        if (!root) { if (!document.body) return setTimeout(tick, 30); mount(); requestAnimationFrame(frame); }
        var now = Date.now(), dead = bad || (!t0 && now - T0 > WAIT);
        if (ok && !t0 && !dead) t0 = now;
        if ((window.appready && (dead || (t0 && now - t0 >= LEN && (bar >= 1 || now - t0 > LEN + 1500 && last && performance.now() - last > 1000)))) || now - T0 > MAX) return close();
        setTimeout(tick, 60);
    })();
})();
