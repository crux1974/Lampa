/* Заставка KAGANETS UA (треш-метал, кривавий метал):
 * назва падає згори → три кулі (трасер, спалах, тріщини на склі) → назва розлітається → збирається назад.
 * Ховається, коли Lampa готова і анімація відіграла. Вимкнути: localStorage.kg_splash_off = '1'. */
(function () {
    'use strict';
    if (window.__kg_splash) return; window.__kg_splash = true;
    var BASE = 'https://crux1974.github.io/Lampa/splash/';
    var T0 = Date.now();

    var css = [
        '@font-face{font-family:KgThrash;src:url(' + BASE + 'grenze-gotisch.woff2) format("woff2");font-display:block}',
        '#kg-splash{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;overflow:hidden;background:#111216;background:radial-gradient(ellipse at 50% 42%,#2a2d35,#111216 70%);-webkit-transition:opacity .45s;transition:opacity .45s}',
        '#kg-splash.kg-out{opacity:0}',
        '.kg-logo{position:absolute;left:0;right:0;top:40%;text-align:center;white-space:nowrap;-webkit-perspective:500px;perspective:500px;font-size:19vmin}',
        '.kg-in{display:inline-block;-webkit-transform:rotateX(14deg);transform:rotateX(14deg)}',
        '.kg-k{display:inline-block;vertical-align:bottom;margin:0 -.04em;line-height:1;-webkit-filter:drop-shadow(0 0 .25em rgba(255,0,0,.35)) drop-shadow(0 .15em .15em rgba(0,0,0,.85));filter:drop-shadow(0 0 .25em rgba(255,0,0,.35)) drop-shadow(0 .15em .15em rgba(0,0,0,.85))}',
        '.kg-old{color:#d40000;background:linear-gradient(180deg,#ffd0d0 0%,#ff5a5a 18%,#e00000 38%,#4a0000 50%,#b00000 58%,#ff3030 82%,#ff9090 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-filter:drop-shadow(0 0 1px #000) drop-shadow(0 .025em 0 #4a0000) drop-shadow(0 .025em 0 #3a0000) drop-shadow(0 .025em 0 #300000) drop-shadow(0 .025em 0 #260000) drop-shadow(0 .025em 0 #1c0000) drop-shadow(0 .025em 0 #120000) drop-shadow(0 0 .3em rgba(255,0,0,.5)) drop-shadow(0 .2em .2em rgba(0,0,0,.9));filter:drop-shadow(0 0 1px #000) drop-shadow(0 .025em 0 #4a0000) drop-shadow(0 .025em 0 #3a0000) drop-shadow(0 .025em 0 #300000) drop-shadow(0 .025em 0 #260000) drop-shadow(0 .025em 0 #1c0000) drop-shadow(0 .025em 0 #120000) drop-shadow(0 0 .3em rgba(255,0,0,.5)) drop-shadow(0 .2em .2em rgba(0,0,0,.9))}',
        '.kg-ua{display:inline-block;font-size:.6em;margin-left:.15em;vertical-align:top}.kg-ua .kg-k{display:inline-block}',
        '.kg-k.kg-u,.kg-k.kg-a{-webkit-filter:drop-shadow(0 0 1px #000) drop-shadow(0 .025em 0 #222) drop-shadow(0 .025em 0 #1b1b1b) drop-shadow(0 .025em 0 #141414) drop-shadow(0 .025em 0 #0e0e0e) drop-shadow(0 .2em .2em rgba(0,0,0,.9));filter:drop-shadow(0 0 1px #000) drop-shadow(0 .025em 0 #222) drop-shadow(0 .025em 0 #1b1b1b) drop-shadow(0 .025em 0 #141414) drop-shadow(0 .025em 0 #0e0e0e) drop-shadow(0 .2em .2em rgba(0,0,0,.9))}',
        '.kg-k.kg-u{color:#2f7bff;background:linear-gradient(180deg,#bcd6ff,#2f7bff 45%,#0b2a6e 52%,#2f7bff 70%,#9cc0ff);-webkit-background-clip:text;background-clip:text}',
        '.kg-k.kg-a{color:#ffd400;background:linear-gradient(180deg,#fff6b0,#ffd400 45%,#6e5a00 52%,#ffd400 70%,#fff0a0);-webkit-background-clip:text;background-clip:text}',
        '.kg-st{position:absolute;left:0;right:0;top:calc(40% + 19vmin);text-align:center;color:#fff;font:500 3.2vmin/1.3 Roboto,"Segoe UI",Arial,sans-serif;opacity:0}',
        '.kg-st small{display:block;color:#8b8f99;font-size:.75em;margin-top:.3em}',
        '.kg-bar{position:absolute;left:30%;right:30%;top:calc(40% + 30vmin);height:.5vmin;min-height:3px;border-radius:2px;background:rgba(255,255,255,.12);overflow:hidden;opacity:0}',
        '.kg-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#5a0000,#ff2a2a)}',
        '.kg-trc{position:absolute;width:12vmin;height:2px;-webkit-transform-origin:0 50%;transform-origin:0 50%;background:linear-gradient(90deg,transparent,#ffe9a8 60%,#fff);box-shadow:0 0 6px #ffd36b;z-index:6}',
        '.kg-hfl{position:absolute;width:7vmin;height:7vmin;margin:-3.5vmin 0 0 -3.5vmin;border-radius:50%;background:radial-gradient(circle,#fff 0 18%,#ffd36b 35%,rgba(255,140,0,.5) 55%,transparent 72%);z-index:7}',
        '.kg-spk{position:absolute;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#ffe7a0;box-shadow:0 0 4px #ffb300;z-index:7}',
        '.kg-shard{position:absolute;width:6px;height:4px;background:linear-gradient(135deg,#ff4d4d,#5a0000);z-index:6}',
        '.kg-ball{position:absolute;width:7vmin;height:7vmin;margin:-3.5vmin 0 0 -3.5vmin;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8a8f98,#2a2d33 45%,#050506 75%);box-shadow:0 0 1vmin rgba(0,0,0,.8);z-index:8}',
        '.kg-smk{position:absolute;width:5vmin;height:5vmin;margin:-2.5vmin 0 0 -2.5vmin;border-radius:50%;background:radial-gradient(circle,rgba(200,200,205,.55),rgba(120,120,128,.25) 55%,transparent 72%);z-index:7;pointer-events:none}',
        '.kg-fb{position:absolute;width:30vmin;height:30vmin;margin:-15vmin 0 0 -15vmin;border-radius:50%;background:radial-gradient(circle,#fff 0 10%,#ffe27a 22%,#ff8c00 40%,rgba(200,30,0,.75) 58%,rgba(60,0,0,0) 72%);z-index:9;pointer-events:none}',
        '.kg-sw{position:absolute;width:20vmin;height:20vmin;margin:-10vmin 0 0 -10vmin;border-radius:50%;border:.8vmin solid rgba(255,220,160,.8);box-shadow:0 0 3vmin rgba(255,140,0,.6);z-index:9;pointer-events:none}',
        '.kg-flash{position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;z-index:10;pointer-events:none}',
        '.kg-chunk{position:absolute;width:1.4vmin;height:1vmin;background:linear-gradient(135deg,#ff6a3a,#3a0000);z-index:8}',
        '.kg-crk{position:absolute;width:16vmin;height:16vmin;margin:-8vmin 0 0 -8vmin;z-index:5;pointer-events:none}.kg-crk svg{width:100%;height:100%;overflow:visible}'
    ].join('\n');


    var G = {
        K: 'M0 0H18V36L40 0H62L34 44L64 100H43L22 58L18 64V100H0Z M0 0L-7 -15L12 0Z',
        A: 'M-2 100L24 0H42L68 100H48L43 78H23L18 100Z M27 62H39L33 34Z M29 0L33 -16L37 0Z M-2 100L-10 112L12 100Z',
        G: 'M10 0H62L56 18H22V82H44V64H32V48H64V100H10L0 90V10Z M62 0L72 -12L62 18Z',
        N: 'M0 0H18L44 60V0H62V100H46L18 40V100H0Z M62 0L70 -15L62 14Z M0 100L-8 113L14 100Z',
        E: 'M0 0H64L58 16H18V42H50V58H18V84H64L70 100H0Z M0 0L-8 -14L14 0Z',
        T: 'M0 0H68L62 16H43V100L34 116L25 100V16H6Z',
        S: 'M8 0H64L58 16H20V42H56L66 52V90L56 100H0L6 84H46V58H10L0 48V10Z M64 0L72 -13L60 10Z',
        U: 'M0 0H18V82H44V0H62V92L54 100H8L0 92Z'
    };
    var GW = { K: 64, A: 66, G: 64, N: 62, E: 70, T: 68, S: 66, U: 62 };
    function glyph(ch, top, deep) {
        var w = GW[ch] || 64, p = G[ch], id = 'g' + Math.random().toString(36).slice(2, 7), L = '';
        for (var i = 14; i >= 1; i--) L += '<path d="' + p + '" transform="translate(' + (i * 0.75).toFixed(2) + ' ' + (i * 1.35).toFixed(2) + ')" fill="' + (i > 12 ? '#000' : (i % 3 === 0 ? '#000' : deep)) + '" ' + (i % 3 === 0 ? 'fill-opacity=".35"' : '') + '/>';
        return '<svg viewBox="-12 -20 ' + (w + 28) + ' 148" style="height:1em;width:' + ((w + 28) / 148).toFixed(3) + 'em;overflow:visible;display:block"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + top + '</linearGradient></defs><g transform="skewX(-12)">' + L +
            '<path d="' + p + '" fill="url(#' + id + ')" stroke="#000" stroke-width="2.2" stroke-linejoin="miter"/><path d="' + p + '" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".8" transform="translate(-.6 -.8)"/></g></svg>';
    }
    var RED = '<stop offset="0" stop-color="#ffd0d0"/><stop offset=".18" stop-color="#ff4a4a"/><stop offset=".45" stop-color="#d00000"/><stop offset=".5" stop-color="#3a0000"/><stop offset=".6" stop-color="#a80000"/><stop offset=".85" stop-color="#ff2a2a"/><stop offset="1" stop-color="#ff8a8a"/>';
    var BLUE = '<stop offset="0" stop-color="#cfe0ff"/><stop offset=".45" stop-color="#2f7bff"/><stop offset=".5" stop-color="#0b2a6e"/><stop offset=".75" stop-color="#2f7bff"/><stop offset="1" stop-color="#9cc0ff"/>';
    var YEL = '<stop offset="0" stop-color="#fff6b0"/><stop offset=".45" stop-color="#ffd400"/><stop offset=".5" stop-color="#6e5a00"/><stop offset=".75" stop-color="#ffd400"/><stop offset="1" stop-color="#fff0a0"/>';

    function R(a, b) { return a + Math.random() * (b - a); }
    function A(n, f, o) { try { return n.animate(f, o); } catch (e) { return null; } }
    function rm(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
    function done(a, n) { if (a) a.onfinish = function () { rm(n); }; else rm(n); }

    var root, ks, ready = false, seqEnd = 0, closed = false;

    function mount() {
        if (root || !document.body) return !!root;
        var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
        root = document.createElement('div'); root.id = 'kg-splash';
        root.innerHTML = '<div class="kg-logo"><span class="kg-in"></span></div><div class="kg-st">Підготовка<small>Prepare ready</small></div><div class="kg-bar"><i></i></div>';
        document.body.appendChild(root);
        var inn = root.querySelector('.kg-in');
        'KAGANETS'.split('').forEach(function (c) { var k = document.createElement('span'); k.className = 'kg-k'; k.innerHTML = glyph(c, RED, '#3a0000'); inn.appendChild(k); });
        var ua = document.createElement('span'); ua.className = 'kg-ua';
        ua.innerHTML = '<span class="kg-k kg-u">' + glyph('U', BLUE, '#0b1f50') + '</span><span class="kg-k kg-a">' + glyph('A', YEL, '#4a3c00') + '</span>'; inn.appendChild(ua);
        ks = [].slice.call(inn.querySelectorAll('.kg-k'));
        ks.forEach(function (k) { k.style.opacity = '0'; });
        var go = function () { play(); };
        if (document.fonts && document.fonts.load) {
            var t = setTimeout(go, 900);
            document.fonts.load('40px KgThrash').then(function () { clearTimeout(t); go(); }, function () { clearTimeout(t); go(); });
        } else setTimeout(go, 300);
        return true;
    }

    function crack(x, y) {
        var p = '';
        for (var i = 0; i < 8; i++) {
            var a = i / 8 * 6.283 + R(-0.3, 0.3), L = R(22, 40), seg = 'M75 75', cx, cy;
            for (var j = 1; j <= 4; j++) {
                var l = L * j / 4, ja = a + R(-0.25, 0.25); cx = 75 + Math.cos(ja) * l; cy = 75 + Math.sin(ja) * l;
                seg += ' L' + cx.toFixed(1) + ' ' + cy.toFixed(1);
                if (j === 2 && Math.random() < 0.6) { var ba = ja + R(-0.9, 0.9), bl = R(6, 12); p += '<path d="M' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L' + (cx + Math.cos(ba) * bl).toFixed(1) + ' ' + (cy + Math.sin(ba) * bl).toFixed(1) + '"/>'; }
            }
            p += '<path d="' + seg + '"/>';
        }
        var rr = R(17, 21), d = '';
        for (var k = 0; k <= 12; k++) { var aa = k / 12 * 6.283, q = rr + R(-3, 3); d += (k ? ' L' : 'M') + (75 + Math.cos(aa) * q).toFixed(1) + ' ' + (75 + Math.sin(aa) * q).toFixed(1); }
        var c = document.createElement('i'); c.className = 'kg-crk'; c.style.left = x + 'px'; c.style.top = y + 'px';
        c.innerHTML = '<svg viewBox="0 0 150 150" fill="none" stroke="rgba(235,240,255,.7)" stroke-width=".9" stroke-linecap="round">' + p + '<path d="' + d + '" opacity=".55"/><circle cx="75" cy="75" r="15" fill="rgba(0,0,0,.35)"/><circle cx="75" cy="75" r="12.5" fill="#1a1a1a" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/><circle cx="75" cy="75" r="9" fill="#020202"/><path d="M68 70 A9 9 0 0 1 80 68" stroke="rgba(255,255,255,.35)" stroke-width="1.4"/></svg>';
        root.appendChild(c);
        done(A(c, [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1)', offset: 0.04 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 3200, easing: 'ease-out', fill: 'both' }), c);
    }
    function impact(x, y) {
        crack(x, y);
        var f = document.createElement('i'); f.className = 'kg-hfl'; f.style.left = x + 'px'; f.style.top = y + 'px'; root.appendChild(f);
        done(A(f, [{ opacity: 1, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(1.8)' }], { duration: 260, fill: 'both' }), f);
        for (var n = 0; n < 14; n++) (function () {
            var p = document.createElement('i'); p.className = Math.random() < 0.5 ? 'kg-spk' : 'kg-shard'; p.style.left = x + 'px'; p.style.top = y + 'px'; root.appendChild(p);
            var a = R(0, 6.28), d = R(20, 90);
            done(A(p, [{ opacity: 1, transform: 'translate(0,0) rotate(0)' }, { opacity: 0, transform: 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d + R(10, 50)).toFixed(0) + 'px) rotate(' + R(0, 720).toFixed(0) + 'deg)' }], { duration: R(500, 900), easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }), p);
        })();
        A(root, [{ transform: 'none' }, { transform: 'translate(3px,-2px)' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(1px,1px)' }, { transform: 'none' }], { duration: 200 });
    }
    function shoot(x, y, cb) {
        var W = root.clientWidth, H = root.clientHeight, sx = Math.random() < 0.5 ? -60 : W + 60, sy = R(-60, H * 0.3);
        var dx = x - sx, dy = y - sy, len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx);
        var t = document.createElement('i'); t.className = 'kg-trc'; t.style.left = sx + 'px'; t.style.top = sy + 'px'; root.appendChild(t);
        var tw = t.offsetWidth || 80;
        var a = A(t, [{ transform: 'rotate(' + ang + 'rad) translateX(0)' }, { transform: 'rotate(' + ang + 'rad) translateX(' + (len - tw) + 'px)' }], { duration: 120, fill: 'both' });
        var fin = function () { rm(t); impact(x, y); if (cb) cb(ang); };
        if (a) a.onfinish = fin; else fin();
    }
    function center(n) { var r = n.getBoundingClientRect(), sr = root.getBoundingClientRect(); return [r.left - sr.left + r.width / 2, r.top - sr.top + r.height / 2]; }

    function play() {
        // 1. падіння: KAGANETS по одній з поворотом, удар об «підлогу», два відскоки; «UA» — останнім, після паузи
        var S = 'none';
        var landAt = 0;
        // хаотичне падіння: випадкові затримки, висоти, нахили; удар і пружина (загасаючі коливання)
        var order = ks.slice(0, ks.length - 2).map(function (k, j) { return j; }).sort(function () { return Math.random() - 0.5; });
        var delays = [];
        order.forEach(function (j, n) { delays[j] = 60 + n * R(60, 140) + R(0, 120); });
        var maxD = Math.max.apply(null, delays.filter(function (x) { return x != null; }));
        delays[ks.length - 2] = maxD + 520; delays[ks.length - 1] = maxD + 640;
        ks.forEach(function (k, j) {
            var delay = delays[j], h = R(55, 85), rot = R(-260, 260), dx = R(-25, 25), fallT = R(380, 520), springT = 900;
            var fr = [{ opacity: 0, transform: 'translate(' + dx.toFixed(0) + 'vw,-' + h.toFixed(0) + 'vh) rotate(' + rot.toFixed(0) + 'deg)', offset: 0, easing: 'cubic-bezier(.55,0,1,.45)' }];
            var total = fallT + springT, o0 = fallT / total;
            fr.push({ opacity: 1, transform: 'translate(0,0) rotate(0) scale(1.25,.7)', offset: o0 });
            var amp = R(.35, .55), wob = R(-12, 12);
            for (var n = 1; n <= 10; n++) {
                var tt = n / 10, e = Math.exp(-4.2 * tt), c = Math.cos(tt * Math.PI * 4.5);
                var y = -amp * e * Math.abs(Math.sin(tt * Math.PI * 4.5)), sq = 1 + 0.28 * e * c;
                fr.push({ opacity: 1, transform: 'translateY(' + y.toFixed(3) + 'em) rotate(' + (wob * e * c).toFixed(1) + 'deg) scale(' + (2 - sq).toFixed(3) + ',' + sq.toFixed(3) + ')', offset: +(o0 + (1 - o0) * tt).toFixed(4) });
            }
            k.style.opacity = '';
            A(k, fr, { duration: total, delay: delay, fill: 'both' });
            setTimeout(function () { if (!closed) A(root, [{ transform: 'none' }, { transform: 'translate(' + R(-3, 3).toFixed(0) + 'px,4px)' }, { transform: 'none' }], { duration: 120 }); }, delay + fallT);
            landAt = Math.max(landAt, delay + total);
        });
        var t1 = landAt + 250;
        // 2. три постріли — літери відкидає
        [1, 4, 7].forEach(function (h, i) {
            setTimeout(function () {
                if (closed) return;
                var c = center(ks[h]);
                shoot(c[0], c[1], function (ang) {
                    ks.forEach(function (o, j) {
                        var d = Math.abs(j - h); if (d > 2) return; var p = 1 - d / 3;
                        A(o, [{ transform: 'none' }, { transform: 'translate(' + ((j - h) * R(18, 34) * p + Math.cos(ang) * 14 * p).toFixed(0) + 'px,' + (R(-40, 40) * p).toFixed(0) + 'px) rotate(' + (R(-70, 70) * p).toFixed(0) + 'deg) scale(' + (1 - 0.2 * p).toFixed(2) + ')' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'both' });
                    });
                });
            }, t1 + i * 340);
        });
        var t2 = t1 + 3 * 340 + 300;
        // 3. постріл з гармати: ядро з димним слідом → вогняна куля, ударна хвиля, спалах, дим, уламки; літери розлітаються в 3D
        setTimeout(function () {
            if (closed) return;
            var c = center(root.querySelector('.kg-in')), W = root.clientWidth, H = root.clientHeight;
            var sx = Math.random() < 0.5 ? -100 : W + 100, sy = H * R(0.05, 0.25);
            var ball = document.createElement('i'); ball.className = 'kg-ball'; ball.style.left = sx + 'px'; ball.style.top = sy + 'px'; root.appendChild(ball);
            var trail = setInterval(function () {
                var r = ball.getBoundingClientRect(), sr = root.getBoundingClientRect();
                var s = document.createElement('i'); s.className = 'kg-smk'; s.style.left = (r.left - sr.left + r.width / 2) + 'px'; s.style.top = (r.top - sr.top + r.height / 2) + 'px'; root.appendChild(s);
                done(A(s, [{ opacity: 0.9, transform: 'scale(.5)' }, { opacity: 0, transform: 'scale(2.6) translateY(-1vmin)' }], { duration: 900, fill: 'both' }), s);
            }, 30);
            var ba = A(ball, [{ transform: 'translate(0,0) scale(.6) rotate(0)' }, { transform: 'translate(' + (c[0] - sx) + 'px,' + (c[1] - sy) + 'px) scale(1.15) rotate(540deg)' }], { duration: 420, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'both' });
            var boom = function () {
                clearInterval(trail); rm(ball);
                var fl = document.createElement('i'); fl.className = 'kg-flash'; root.appendChild(fl);
                done(A(fl, [{ opacity: 0.85 }, { opacity: 0 }], { duration: 260, fill: 'both' }), fl);
                var fb = document.createElement('i'); fb.className = 'kg-fb'; fb.style.left = c[0] + 'px'; fb.style.top = c[1] + 'px'; root.appendChild(fb);
                done(A(fb, [{ opacity: 1, transform: 'scale(.15)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: 750, easing: 'ease-out', fill: 'both' }), fb);
                var sw = document.createElement('i'); sw.className = 'kg-sw'; sw.style.left = c[0] + 'px'; sw.style.top = c[1] + 'px'; root.appendChild(sw);
                done(A(sw, [{ opacity: 1, transform: 'scale(.2)' }, { opacity: 0, transform: 'scale(5)' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }), sw);
                for (var n = 0; n < 12; n++) (function () {
                    var s = document.createElement('i'); s.className = 'kg-smk'; s.style.left = c[0] + 'px'; s.style.top = c[1] + 'px'; root.appendChild(s);
                    var a2 = R(0, 6.28), d = R(40, 160);
                    done(A(s, [{ opacity: 0.9, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: 'translate(' + (Math.cos(a2) * d).toFixed(0) + 'px,' + (Math.sin(a2) * d - 30).toFixed(0) + 'px) scale(' + R(3, 5).toFixed(1) + ')' }], { duration: R(1000, 1600), easing: 'ease-out', fill: 'both' }), s);
                })();
                for (var m = 0; m < 30; m++) (function () {
                    var p = document.createElement('i'); p.className = Math.random() < 0.4 ? 'kg-spk' : 'kg-chunk'; p.style.left = c[0] + 'px'; p.style.top = c[1] + 'px'; root.appendChild(p);
                    var a3 = R(0, 6.28), d3 = R(80, 380);
                    done(A(p, [{ opacity: 1, transform: 'translate(0,0) rotate(0)' }, { opacity: 0, transform: 'translate(' + (Math.cos(a3) * d3).toFixed(0) + 'px,' + (Math.sin(a3) * d3 + R(40, 160)).toFixed(0) + 'px) rotate(' + R(-900, 900).toFixed(0) + 'deg)' }], { duration: R(700, 1300), easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'both' }), p);
                })();
                crack(c[0], c[1]);
                A(root, [{ transform: 'none' }, { transform: 'translate(10px,-8px)' }, { transform: 'translate(-12px,8px)' }, { transform: 'translate(8px,6px)' }, { transform: 'translate(-6px,-4px)' }, { transform: 'translate(3px,2px)' }, { transform: 'none' }], { duration: 480 });
                ks.forEach(function (o) {
                    var a4 = Math.atan2(o.getBoundingClientRect().top - c[1], (o.getBoundingClientRect().left - root.getBoundingClientRect().left) - c[0]) + R(-0.5, 0.5), d4 = R(220, 480);
                    A(o, [{ opacity: 1, transform: 'perspective(600px) translateZ(0)' }, { opacity: 1, transform: 'perspective(600px) translate3d(' + (Math.cos(a4) * d4 * 0.6).toFixed(0) + 'px,' + (Math.sin(a4) * d4 * 0.6 - 80).toFixed(0) + 'px,300px) rotateX(' + R(-360, 360).toFixed(0) + 'deg) rotateY(' + R(-540, 540).toFixed(0) + 'deg)', offset: 0.5 }, { opacity: 0, transform: 'perspective(600px) translate3d(' + (Math.cos(a4) * d4).toFixed(0) + 'px,' + (Math.sin(a4) * d4 + 200).toFixed(0) + 'px,100px) rotateX(' + R(-720, 720).toFixed(0) + 'deg) rotateY(' + R(-900, 900).toFixed(0) + 'deg)' }], { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
                });
            };
            if (ba) ba.onfinish = boom; else boom();
        }, t2);
        // 4. збирання назад + статус
        var t3 = t2 + 420 + 1150;
        setTimeout(function () {
            if (closed) return;
            ks.forEach(function (o, j) {
                if (o.getAnimations) o.getAnimations().forEach(function (a) { a.cancel(); });
                var a = R(0, 6.28), d = R(160, 300);
                A(o, [{ opacity: 0, transform: 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d).toFixed(0) + 'px) rotate(' + R(-360, 360).toFixed(0) + 'deg) scale(.4)' }, { opacity: 1, transform: 'scale(1.12)', offset: 0.8 }, { opacity: 1, transform: 'none' }], { duration: 650, delay: j * 40, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
            });
            var st = root.querySelector('.kg-st'), bar = root.querySelector('.kg-bar');
            A(st, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 500, fill: 'both' });
            A(bar, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 500, fill: 'both' });
            A(bar.firstChild, [{ width: '0' }, { width: '100%' }], { duration: 1800, delay: 500, fill: 'both', easing: 'ease-in-out' });
        }, t3);
        seqEnd = Date.now() + t3 + 1300;
    }

    function close() {
        if (closed || !root) return; closed = true;
        root.className = 'kg-out';
        setTimeout(function () { rm(root); rm(document.getElementById('kg-prehide')); }, 500);
    }
    function tick() {
        if (!root) { if (!mount()) return setTimeout(tick, 30); }
        if (window.appready) ready = true;
        var now = Date.now();
        if ((ready && seqEnd && now >= seqEnd) || now - T0 > 20000) return close();
        setTimeout(tick, 150);
    }
    tick();
})();
