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
        '.kg-logo{position:absolute;left:0;right:0;top:40%;text-align:center;white-space:nowrap;-webkit-perspective:500px;perspective:500px;font-size:11vmin}',
        '.kg-in{display:inline-block;-webkit-transform:rotateX(14deg);transform:rotateX(14deg)}',
        '.kg-k{display:inline-block;font-family:KgThrash,serif;line-height:1;-webkit-transform:skewX(-14deg) scaleY(1.45);transform:skewX(-14deg) scaleY(1.45);color:#d40000;background:linear-gradient(180deg,#ffd0d0 0%,#ff5a5a 18%,#e00000 38%,#4a0000 50%,#b00000 58%,#ff3030 82%,#ff9090 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-filter:drop-shadow(0 0 1px #000) drop-shadow(0 .025em 0 #4a0000) drop-shadow(0 .025em 0 #3a0000) drop-shadow(0 .025em 0 #300000) drop-shadow(0 .025em 0 #260000) drop-shadow(0 .025em 0 #1c0000) drop-shadow(0 .025em 0 #120000) drop-shadow(0 0 .3em rgba(255,0,0,.5)) drop-shadow(0 .2em .2em rgba(0,0,0,.9));filter:drop-shadow(0 0 1px #000) drop-shadow(0 .025em 0 #4a0000) drop-shadow(0 .025em 0 #3a0000) drop-shadow(0 .025em 0 #300000) drop-shadow(0 .025em 0 #260000) drop-shadow(0 .025em 0 #1c0000) drop-shadow(0 .025em 0 #120000) drop-shadow(0 0 .3em rgba(255,0,0,.5)) drop-shadow(0 .2em .2em rgba(0,0,0,.9))}',
        '.kg-ua{display:inline-block;font-size:.62em;margin-left:.12em;vertical-align:.4em}',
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
        '.kg-crk{position:absolute;width:16vmin;height:16vmin;margin:-8vmin 0 0 -8vmin;z-index:5;pointer-events:none}.kg-crk svg{width:100%;height:100%;overflow:visible}'
    ].join('\n');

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
        'KAGANETS'.split('').forEach(function (c) { var k = document.createElement('span'); k.className = 'kg-k'; k.textContent = c; inn.appendChild(k); });
        var ua = document.createElement('span'); ua.className = 'kg-ua';
        ua.innerHTML = '<span class="kg-k kg-u">U</span><span class="kg-k kg-a">A</span>'; inn.appendChild(ua);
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
        var S = 'skewX(-14deg) scaleY(1.45)';
        var landAt = 0;
        ks.forEach(function (k, j) {
            var ua = j >= ks.length - 2;
            var delay = ua ? 80 + (ks.length - 2) * 90 + 380 + (j - (ks.length - 2)) * 120 : 80 + j * 90;
            k.style.opacity = '';
            A(k, [
                { opacity: 0, transform: 'translateY(-70vh) rotate(' + R(-200, 200).toFixed(0) + 'deg) ' + S, offset: 0 },
                { opacity: 1, transform: 'translateY(0) rotate(0) skewX(-14deg) scaleY(1.05) scaleX(1.12)', offset: 0.5 },
                { transform: 'translateY(-.55em) rotate(' + R(-8, 8).toFixed(0) + 'deg) ' + S, offset: 0.66 },
                { transform: 'translateY(0) skewX(-14deg) scaleY(1.25) scaleX(1.05)', offset: 0.8 },
                { transform: 'translateY(-.15em) ' + S, offset: 0.9 },
                { opacity: 1, transform: S }
            ], { duration: 950, delay: delay, easing: 'linear', fill: 'both' });
            setTimeout(function () { if (!closed) A(root, [{ transform: 'none' }, { transform: 'translateY(' + (ua ? 4 : 2) + 'px)' }, { transform: 'none' }], { duration: 120 }); }, delay + 475);
            landAt = Math.max(landAt, delay + 950);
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
                        A(o, [{ transform: 'skewX(-14deg) scaleY(1.45)' }, { transform: 'translate(' + ((j - h) * R(18, 34) * p + Math.cos(ang) * 14 * p).toFixed(0) + 'px,' + (R(-40, 40) * p).toFixed(0) + 'px) rotate(' + (R(-70, 70) * p).toFixed(0) + 'deg) skewX(-14deg) scaleY(' + (1.45 - 0.25 * p).toFixed(2) + ')' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'both' });
                    });
                });
            }, t1 + i * 340);
        });
        var t2 = t1 + 3 * 340 + 300;
        // 3. вибух
        setTimeout(function () {
            if (closed) return;
            var c = center(root.querySelector('.kg-in'));
            shoot(c[0], c[1], function () {
                ks.forEach(function (o) {
                    var a = R(0, 6.28), d = R(140, 320);
                    A(o, [{ opacity: 1 }, { transform: 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d).toFixed(0) + 'px) rotate(' + R(-540, 540).toFixed(0) + 'deg) scale(.6)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'both' });
                });
            });
        }, t2);
        // 4. збирання назад + статус
        var t3 = t2 + 950;
        setTimeout(function () {
            if (closed) return;
            ks.forEach(function (o, j) {
                if (o.getAnimations) o.getAnimations().forEach(function (a) { a.cancel(); });
                var a = R(0, 6.28), d = R(160, 300);
                A(o, [{ opacity: 0, transform: 'translate(' + (Math.cos(a) * d).toFixed(0) + 'px,' + (Math.sin(a) * d).toFixed(0) + 'px) rotate(' + R(-360, 360).toFixed(0) + 'deg) scale(.4)' }, { opacity: 1, transform: 'skewX(-14deg) scaleY(1.6) scale(1.12)', offset: 0.8 }, { opacity: 1, transform: 'skewX(-14deg) scaleY(1.45)' }], { duration: 650, delay: j * 40, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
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
