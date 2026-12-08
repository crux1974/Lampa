/* Заставка «Каганець UA» (стиль іконки, «Пушка» без рамки):
 * сталеві 3D-літери КАГАНЕЦЬ з розжареними краями → три постріли (трасер, дірка, дим): влучені літери відлітають,
 * потім розлітається решта і всі збираються → загоряється вогняна «U» і електрична «A», іскри, «Підготовка…».
 * Ховається, коли Lampa готова і анімація відіграла (не довше 20 с). Вимкнути: localStorage.kg_splash_off = '1'. */
(function () {
    'use strict';
    if (window.__kg_splash) return; window.__kg_splash = true;
    try { if (localStorage.getItem('kg_splash_off') === '1') return; } catch (e) { }
    var T0 = Date.now(), closed = false, seqEnd = 0, ready = false;
    window.KG3_NOFRAME = window.KG3_NOFRAME !== false;
    // Полегшена версія для телевізорів і приставок: той самий вигляд, без важких тіней/3D, менше іскор — щоб ішло плавно
    var UA = navigator.userAgent || '', LITE = /Web0S|webOS|Tizen|SMART-TV|SmartTV|NetCast|BRAVIA|AFT|Android TV/i.test(UA) || (/Android/i.test(UA) && !/Mobile/i.test(UA));
    try { if (localStorage.getItem('kg_splash_auto_lite') === '1') LITE = true; } catch (e) { }
    try { var lo = localStorage.getItem('kg_splash_lite'); if (lo === '1') LITE = true; if (lo === '0') LITE = false; } catch (e) { }

    // Кутасті «металеві» гліфи (висота 100), з шипами вгорі/внизу
    var G = {
        'К': 'M0 0H18V38L40 0H62L36 44L64 100H43L23 60L18 66V100H0Z M0 0L-7 -16L13 0Z M64 100L72 114L48 100Z',
        'А': 'M-2 100L24 0H42L68 100H48L43 78H23L18 100Z M27 62H39L33 34Z M29 0L33 -17L37 0Z M-2 100L-10 113L13 100Z',
        'Г': 'M0 0H62L56 18H18V100L9 115L0 100Z M62 0L72 -13L60 16Z M0 0L-7 -15L13 0Z',
        'Н': 'M0 0H18V40H44V0H62V100H44V58H18V100H0Z M0 0L-7 -16L13 0Z M62 0L69 -16L49 0Z M0 100L-8 113L14 100Z',
        'Е': 'M0 0H64L58 16H18V42H50V58H18V84H64L70 100H0Z M0 0L-8 -15L14 0Z M70 100L78 112L56 100Z',
        'Ц': 'M0 0H18V82H42V0H60V82H70L74 118L62 100H0Z M0 0L-7 -16L13 0Z M42 0L49 -16L60 0Z',
        'Ь': 'M0 0H18V40H48L62 52V88L50 100H0Z M18 56V84H44V56Z M0 0L-7 -16L13 0Z',
        'U': 'M0 0H20V80H44V0H64V90L54 100H10L0 90Z',
        'A': 'M-2 100L25 0H43L70 100H49L44 79H24L19 100Z M28 63H40L34 36Z'
    };
    var GW = { 'К': 64, 'А': 66, 'Г': 64, 'Н': 62, 'Е': 70, 'Ц': 72, 'Ь': 62, 'U': 64, 'A': 68 };
    var uid = 0;
    function steel(ch) {
        var w = GW[ch], p = G[ch], id = 'kgs' + (++uid), L = '';
        for (var i = 10; i >= 1; i--) L += '<path d="' + p + '" fill-rule="evenodd" transform="translate(' + (i * 0.55).toFixed(2) + ' ' + (i * 1.05).toFixed(2) + ')" fill="' + (i > 8 ? '#050506' : '#1c1f24') + '"/>';
        return '<svg viewBox="-12 -22 ' + (w + 28) + ' 150" style="height:1em;width:' + ((w + 28) / 150).toFixed(3) + 'em;overflow:visible;display:block">' +
            '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0.25" y2="1">' +
            '<stop offset="0" stop-color="#f4f6fa"/><stop offset=".22" stop-color="#a9b0ba"/><stop offset=".48" stop-color="#4a5058"/><stop offset=".52" stop-color="#2b2f35"/><stop offset=".7" stop-color="#8e959f"/><stop offset="1" stop-color="#d9dde3"/>' +
            '</linearGradient></defs>' + L +
            '<path class="kg3-glow" d="' + p + '" fill-rule="evenodd" fill="none" stroke="#ff7a1a" stroke-width="7" stroke-linejoin="miter" opacity="0" style="filter:blur(1.5px)"/>' +
            '<path d="' + p + '" fill-rule="evenodd" fill="url(#' + id + ')" stroke="#0a0b0d" stroke-width="2"/>' +
            '<path class="kg3-edge" d="' + p + '" fill-rule="evenodd" fill="none" stroke="#ffb15a" stroke-width="1.1" transform="translate(-.5 -.6)" opacity=".25"/></svg>';
    }
    function hot(ch, kind) {
        var w = GW[ch], p = G[ch], id = 'kgh' + (++uid), L = '';
        var stops = kind === 'u'
            ? '<stop offset="0" stop-color="#fff7c2"/><stop offset=".35" stop-color="#ffd23a"/><stop offset=".7" stop-color="#ff8a00"/><stop offset="1" stop-color="#e04a00"/>'
            : '<stop offset="0" stop-color="#e8f6ff"/><stop offset=".35" stop-color="#6cc8ff"/><stop offset=".7" stop-color="#1f7bff"/><stop offset="1" stop-color="#0b3fb0"/>';
        var deep = kind === 'u' ? '#5a2300' : '#06205a';
        for (var i = 8; i >= 1; i--) L += '<path d="' + p + '" fill-rule="evenodd" transform="translate(' + (i * 0.55).toFixed(2) + ' ' + (i * 1.05).toFixed(2) + ')" fill="' + (i > 6 ? '#050506' : deep) + '"/>';
        return '<svg viewBox="-12 -22 ' + (w + 28) + ' 150" style="height:1em;width:' + ((w + 28) / 150).toFixed(3) + 'em;overflow:visible;display:block">' +
            '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' + stops + '</linearGradient></defs>' + L +
            '<path d="' + p + '" fill-rule="evenodd" fill="url(#' + id + ')" stroke="' + (kind === 'u' ? '#fff1a0' : '#c8ecff') + '" stroke-width="2.4"/></svg>';
    }

    var css = [
        '#kg-splash{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;overflow:hidden;background:#07090c;background:radial-gradient(ellipse at 50% 45%,#1b222b,#07090c 72%);-webkit-transition:opacity .45s;transition:opacity .45s}',
        '#kg-splash.kg-out{opacity:0}',
        '.kg3-stage{position:absolute;left:50%;top:44%;width:100vmin;height:64vmin;margin:-32vmin 0 0 -50vmin;-webkit-perspective:900px;perspective:900px}',
        '.kg3-tilt{position:absolute;left:0;top:0;right:0;bottom:0;-webkit-transform-style:preserve-3d;transform-style:preserve-3d}',
        '.kg3-plate{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}',
        '.kg3-title{position:absolute;left:0;right:0;top:13%;overflow:visible;text-align:center;white-space:nowrap;font-size:18vmin;line-height:1}',
        '.kg3-l{display:inline-block;vertical-align:bottom;margin:0 -.045em;-webkit-filter:drop-shadow(0 .06em .06em rgba(0,0,0,.9));filter:drop-shadow(0 .06em .06em rgba(0,0,0,.9))}',
        '.kg3-l.lit .kg3-glow{opacity:1}.kg3-l.lit .kg3-edge{opacity:.95}',
        '.kg3-l.lit{-webkit-filter:drop-shadow(0 0 .1em rgba(255,110,20,.9)) drop-shadow(0 .06em .06em rgba(0,0,0,.9));filter:drop-shadow(0 0 .1em rgba(255,110,20,.9)) drop-shadow(0 .06em .06em rgba(0,0,0,.9))}',
        '.kg3-ua{position:absolute;left:0;right:0;top:50%;text-align:center;white-space:nowrap;font-size:23vmin;line-height:1}',
        '.kg3-h{display:inline-block;vertical-align:bottom;margin:0 .01em;position:relative;opacity:0}',
        '.kg3-h.on.u{-webkit-filter:drop-shadow(0 0 .05em #ffd23a) drop-shadow(0 0 .16em rgba(255,120,0,.9));filter:drop-shadow(0 0 .05em #ffd23a) drop-shadow(0 0 .16em rgba(255,120,0,.9))}',
        '.kg3-h.on.a{-webkit-filter:drop-shadow(0 0 .05em #9be0ff) drop-shadow(0 0 .16em rgba(40,140,255,.95));filter:drop-shadow(0 0 .05em #9be0ff) drop-shadow(0 0 .16em rgba(40,140,255,.95))}',
        '.kg3-fl{position:absolute;width:2.2vmin;height:3.4vmin;margin:-1.7vmin 0 0 -1.1vmin;border-radius:50% 50% 45% 45%;background:radial-gradient(ellipse at 50% 70%,#fff3b0 0,#ffb300 35%,rgba(255,70,0,.6) 60%,transparent 72%);pointer-events:none}',
        '.kg3-zap{position:absolute;pointer-events:none;overflow:visible}',
        '.kg3-sp{position:absolute;width:.5vmin;height:.5vmin;min-width:2px;min-height:2px;margin:-.25vmin;border-radius:50%;background:#fff2c0;box-shadow:0 0 .6vmin #ffae00,0 0 1.2vmin rgba(255,120,0,.7);pointer-events:none}',
        '.kg3-st{position:absolute;left:0;right:0;top:calc(44% + 35vmin);text-align:center;color:#e9ecf1;font:500 3vmin/1.3 Roboto,"Segoe UI",Arial,sans-serif;opacity:0}',
        '.kg3-bar{position:absolute;left:32%;right:32%;top:calc(44% + 41vmin);height:.5vmin;min-height:3px;border-radius:2px;background:rgba(255,255,255,.1);overflow:hidden;opacity:0}',
        '.kg3-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff7a1a,#ffd23a 60%,#3aa0ff)}',
        '.kg3-hole{position:absolute;width:18vmin;height:18vmin;margin:-9vmin 0 0 -9vmin;pointer-events:none}',
        '.kg3-ball{position:absolute;width:7vmin;height:7vmin;margin:-3.5vmin 0 0 -3.5vmin;border-radius:50%;background:radial-gradient(circle at 35% 30%,#9aa1aa,#2a2d33 45%,#050506 75%)}',
        '.kg3-fb{position:absolute;width:34vmin;height:34vmin;margin:-17vmin 0 0 -17vmin;border-radius:50%;background:radial-gradient(circle,#fff 0 10%,#ffe27a 22%,#ff8c00 40%,rgba(200,40,0,.7) 58%,transparent 72%);pointer-events:none}',
        '.kg3-l,.kg3-h,.kg3-sp,.kg3-smk,.kg3-wave,.kg3-tr,.kg3-mz{will-change:transform,opacity;-webkit-backface-visibility:hidden;backface-visibility:hidden}',
        '#kg-splash.kg-lite .kg3-smk{display:none}',
        '.kg3-tr{position:absolute;height:.45vmin;min-height:2px;transform-origin:0 50%;border-radius:2px;background:linear-gradient(90deg,rgba(255,200,120,0),#fff3c8 70%,#ffd27a);box-shadow:0 0 1vmin #ffb040;pointer-events:none}',
        '.kg3-mz{position:absolute;width:16vmin;height:10vmin;margin:-5vmin 0 0 -8vmin;border-radius:50%;background:radial-gradient(ellipse,#fff 0 12%,#ffe27a 25%,#ff8c00 45%,rgba(255,60,0,.4) 60%,transparent 72%);pointer-events:none}',
        '.kg3-smk{position:absolute;width:9vmin;height:9vmin;margin:-4.5vmin 0 0 -4.5vmin;border-radius:50%;background:radial-gradient(circle,rgba(150,150,160,.45),rgba(90,90,100,.2) 45%,transparent 70%);pointer-events:none}',
        '.kg3-wave{position:absolute;width:20vmin;height:20vmin;margin:-10vmin 0 0 -10vmin;border-radius:50%;border:.8vmin solid rgba(255,190,90,.9);box-shadow:0 0 3vmin rgba(255,120,20,.8),inset 0 0 2vmin rgba(255,160,60,.6);pointer-events:none}',
        '.kg3-glint{position:absolute;top:0;bottom:0;width:18%;background:linear-gradient(100deg,transparent,rgba(255,220,160,.55),transparent);mix-blend-mode:screen;pointer-events:none}',
        '#kg-splash.kg-lite .kg3-tr,#kg-splash.kg-lite .kg3-wave{box-shadow:none}',
        '.kg3-flash{position:absolute;left:0;top:0;right:0;bottom:0;background:#fff;pointer-events:none}',
        '#kg-splash.kg-lite .kg3-l,#kg-splash.kg-lite .kg3-l.lit,#kg-splash.kg-lite .kg3-h.on.u,#kg-splash.kg-lite .kg3-h.on.a,#kg-splash.kg-lite .kg3-glow,#kg-splash.kg-lite .kg3-hole circle,#kg-splash.kg-lite .kg3-zap path{-webkit-filter:none!important;filter:none!important}',
        '#kg-splash.kg-lite .kg3-sp{box-shadow:none;background:#ffcf6a}',
        '#kg-splash.kg-lite .kg3-stage{-webkit-perspective:none;perspective:none}#kg-splash.kg-lite .kg3-tilt{-webkit-transform-style:flat;transform-style:flat}'
    ].join('\n');

    // Плита: скошені кути, рамка, «друковані» розжарені лінії
    var PL = 'M40 0H960L1000 40V560L960 600H40L0 560V40Z';
    var IN = 'M58 26H942L974 58V542L942 574H58L26 542V58Z';
    var CIRC = [
        'M120 26H330L350 46H650L670 26H880', 'M120 574H330L350 554H650L670 574H880',
        'M26 160V240L46 260V340L26 360V440', 'M974 160V240L954 260V340L974 360V440',
        'M58 26L26 58', 'M942 26L974 58', 'M58 574L26 542', 'M942 574L974 542',
        'M380 46H620', 'M380 554H620'
    ];
    function plateSVG() {
        var c = CIRC.map(function (d, i) { return '<path class="kg3-c" d="' + d + '" fill="none" stroke="#ff8a1e" stroke-width="5" stroke-linecap="round" stroke-dasharray="1400" stroke-dashoffset="1400"/>'; }).join('');
        return '<svg class="kg3-plate" viewBox="-20 -20 1040 640" preserveAspectRatio="none">' +
            '<defs><linearGradient id="kg3m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4048"/><stop offset=".45" stop-color="#1d2127"/><stop offset=".55" stop-color="#262b32"/><stop offset="1" stop-color="#111317"/></linearGradient>' +
            '<linearGradient id="kg3r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ced6"/><stop offset=".5" stop-color="#4b5159"/><stop offset="1" stop-color="#a9afb8"/></linearGradient>' +
            '<filter id="kg3g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
            '<pattern id="kg3b" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1H6" stroke="rgba(255,255,255,.035)" stroke-width="1"/></pattern></defs>' +
            '<path d="' + PL + '" transform="translate(8 14)" fill="#000" opacity=".6"/>' +
            '<path d="' + PL + '" fill="url(#kg3r)"/><path d="' + IN + '" fill="url(#kg3m)" stroke="#0b0c0f" stroke-width="3"/><path d="' + IN + '" fill="url(#kg3b)"/>' +
            '<path class="kg3-ring" d="' + IN + '" fill="none" stroke="#ff7a1a" stroke-width="2.5" opacity="0" filter="url(#kg3g)"/>' +
            '<g filter="url(#kg3g)">' + c + '</g></svg>';
    }

    function R(a, b) { return a + Math.random() * (b - a); }
    function A(n, f, o) { try { return n.animate(f, o); } catch (e) { return null; } }
    function rm(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
    function done(a, n) { if (a) a.onfinish = function () { rm(n); }; else rm(n); }

    var root, stage, tilt, letters, U, Aa;
    function mount() {
        var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
        root = document.createElement('div'); root.id = 'kg-splash'; if (LITE) root.className = 'kg-lite';
        root.innerHTML = '<div class="kg3-stage"><div class="kg3-tilt">' + (window.KG3_NOFRAME ? '' : plateSVG()) + '<div class="kg3-title"></div><div class="kg3-ua"></div></div></div>' +
            '<div class="kg3-st">Підготовка…</div><div class="kg3-bar"><i></i></div>';
        document.body.appendChild(root);
        stage = root.querySelector('.kg3-stage'); tilt = root.querySelector('.kg3-tilt');
        var t = root.querySelector('.kg3-title');
        'КАГАНЕЦЬ'.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'kg3-l'; s.innerHTML = steel(c); t.appendChild(s); });
        letters = [].slice.call(t.children);
        var ua = root.querySelector('.kg3-ua');
        U = document.createElement('span'); U.className = 'kg3-h u'; U.innerHTML = hot('U', 'u'); ua.appendChild(U);
        Aa = document.createElement('span'); Aa.className = 'kg3-h a'; Aa.innerHTML = hot('A', 'a'); ua.appendChild(Aa);
    }
    function pos(n) { var r = n.getBoundingClientRect(), s = root.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, r.width, r.height]; }

    var SPN = 0;
    function sparks(x, y, n, spread, up) {
        if (!root) return;
        if (LITE) n = Math.ceil(n / 3);
        n = Math.min(n, (LITE ? 40 : 140) - SPN);
        for (var i = 0; i < n; i++) (function () {
            SPN++;
            var p = document.createElement('i'); p.className = 'kg3-sp'; p.style.left = x + 'px'; p.style.top = y + 'px'; root.appendChild(p);
            var a = R(0, 6.283), v = R(.3, 1) * spread, dx = Math.cos(a) * v, dy = Math.sin(a) * v - (up || 0), g = R(60, 160), T = R(500, 1100);
            done(A(p, [{ opacity: 1, transform: 'translate(0,0) scale(1)' },
                { opacity: 1, transform: 'translate(' + (dx * .6).toFixed(0) + 'px,' + (dy * .6 + g * .3).toFixed(0) + 'px) scale(.9)', offset: .5 },
                { opacity: 0, transform: 'translate(' + dx.toFixed(0) + 'px,' + (dy + g).toFixed(0) + 'px) scale(.4)' }], { duration: T, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }), p);
            setTimeout(function () { SPN--; }, T + 50);
        })();
    }
    function cornerSparks() {
        var s = stage.getBoundingClientRect(), r = root.getBoundingClientRect();
        [[0.03, 0.05], [0.97, 0.05], [0.03, 0.95], [0.97, 0.95]].forEach(function (c, i) {
            setTimeout(function () { sparks(s.left - r.left + s.width * c[0], s.top - r.top + s.height * c[1], 26, 110, 30); }, i * 90);
        });
    }
    function circuits(delay) {
        [].slice.call(root.querySelectorAll('.kg3-c')).forEach(function (c, i) {
            A(c, [{ strokeDashoffset: 1400 }, { strokeDashoffset: 0 }], { duration: 900, delay: delay + i * 60, easing: 'ease-out', fill: 'both' });
        });
        A(root.querySelector('.kg3-ring'), [{ opacity: 0 }, { opacity: .9, offset: .5 }, { opacity: .55 }], { duration: 1200, delay: delay + 500, fill: 'both' });
    }
    function flames() {
        var b = pos(U), stop = Date.now() + (LITE ? 3000 : 60000);
        (function tick() {
            if (!root || closed || Date.now() > stop) return;
            for (var i = 0; i < (LITE ? 1 : 2); i++) {
                var f = document.createElement('i'); f.className = 'kg3-fl';
                var x = b[0] + R(-.42, .42) * b[2], y = b[1] + R(-.45, .35) * b[3];
                f.style.left = x + 'px'; f.style.top = y + 'px'; root.appendChild(f);
                done(A(f, [{ opacity: .9, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: 'translate(' + R(-8, 8).toFixed(0) + 'px,-' + R(25, 55).toFixed(0) + 'px) scale(.3)' }], { duration: R(450, 800), easing: 'ease-out', fill: 'both' }), f);
            }
            setTimeout(tick, LITE ? 180 : 70);
        })();
    }
    function zap() {
        var b = pos(Aa), z = document.createElement('div'); z.className = 'kg3-zap';
        var w = b[2] * 1.5, h = b[3] * 1.3; z.style.left = (b[0] - w / 2) + 'px'; z.style.top = (b[1] - h / 2) + 'px'; z.style.width = w + 'px'; z.style.height = h + 'px';
        var d = '';
        for (var k = 0; k < 3; k++) {
            var x = R(10, 90), y = R(0, 10); d += 'M' + x.toFixed(0) + ' ' + y.toFixed(0);
            for (var j = 0; j < 6; j++) { x += R(-14, 14); y += R(12, 18); d += ' L' + x.toFixed(0) + ' ' + y.toFixed(0); }
        }
        z.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible"><path d="' + d + '" fill="none" stroke="#bfeaff" stroke-width="1.6" style="filter:drop-shadow(0 0 3px #3aa0ff)"/></svg>';
        root.appendChild(z);
        done(A(z, [{ opacity: 1 }, { opacity: .2, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: 260, fill: 'both' }), z);
    }
    function ignite(at) {
        setTimeout(function () {
            U.classList.add('on'); A(U, [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(.95)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 450, easing: 'ease-out', fill: 'both' });
            var b = pos(U); sparks(b[0], b[1], 30, 140, 40); flames();
        }, at);
        setTimeout(function () {
            Aa.classList.add('on'); A(Aa, [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(.95)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], { duration: 450, easing: 'ease-out', fill: 'both' });
            zap(); setTimeout(zap, 260); setTimeout(zap, 700);
            if (!LITE) var zi = setInterval(function () { if (!root || closed) return clearInterval(zi); zap(); }, 1300);
        }, at + 380);
    }
    function shake(n) { A(tilt, [{ transform: 'none' }, { transform: 'translate(' + n + 'px,-' + n + 'px)' }, { transform: 'translate(-' + n + 'px,' + n + 'px)' }, { transform: 'none' }], { duration: 180 }); }
    function finale(at) {
        setTimeout(function () {
            cornerSparks();
            A(root.querySelector('.kg3-st'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'both' });
            A(root.querySelector('.kg3-bar'), [{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'both' });
            A(root.querySelector('.kg3-bar i'), [{ width: '0%' }, { width: '100%' }], { duration: 2400, easing: 'ease-in-out', fill: 'both' });
        }, at);
        // легке «дихання» плити в 3D (не на ТВ)
        if (!LITE) A(tilt, [{ transform: 'rotateX(6deg) rotateY(-4deg)' }, { transform: 'rotateX(3deg) rotateY(4deg)' }], { duration: 6000, easing: 'ease-in-out', fill: 'both' });
    }

    /* 1. «Розжарення»: плита з'являється, лінії біжать по рамці, літери розпікаються зліва направо, загоряється UA */
    function v1() {
        A(stage, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 700, easing: 'ease-out', fill: 'both' });
        circuits(300);
        letters.forEach(function (l, i) {
            l.style.opacity = '0';
            setTimeout(function () { l.style.opacity = '1'; l.style.filter = 'brightness(.3)'; A(l, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); }, 200);
            setTimeout(function () {
                l.classList.add('lit'); l.style.filter = '';
                A(l, [{ filter: 'brightness(2.4) drop-shadow(0 0 .2em #ff7a1a)' }, { filter: 'brightness(1) drop-shadow(0 0 .1em rgba(255,110,20,.9))' }], { duration: 600, easing: 'ease-out' });
                var b = pos(l); sparks(b[0], b[1] + b[3] * .45, 6, 60, 20);
            }, 1100 + i * 140);
        });
        ignite(2500); finale(3400);
    }
    /* 2. «Кування»: літери важко падають на плиту, удар — іскри й розпечений спалах, що холоне до сталі */
    function v2() {
        A(stage, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'both' });
        circuits(200);
        var order = letters.map(function (l, i) { return i; }).sort(function () { return Math.random() - .5; });
        order.forEach(function (i, n) {
            var l = letters[i], d = 500 + n * 210;
            A(l, [{ opacity: 0, transform: 'translateY(-70vh) rotate(' + R(-30, 30).toFixed(0) + 'deg)', easing: 'cubic-bezier(.6,0,1,.6)' },
                { opacity: 1, transform: 'translateY(0) rotate(0)', offset: .55, easing: 'ease-out' },
                { transform: 'translateY(-4vmin) scaleY(1.04)', offset: .72, easing: 'ease-in' },
                { opacity: 1, transform: 'translateY(0) scaleY(.94)', offset: .86 },
                { opacity: 1, transform: 'none' }], { duration: 700, delay: d, fill: 'both' });
            setTimeout(function () {
                l.classList.add('lit');
                A(l, [{ filter: 'brightness(3) sepia(1) saturate(4) hue-rotate(-20deg)' }, { filter: 'brightness(1)' }], { duration: 900, easing: 'ease-out' });
                var b = pos(l); sparks(b[0], b[1] + b[3] * .5, 16, 90, 50); shake(4);
            }, d + 385);
        });
        var end = 500 + letters.length * 210 + 600;
        ignite(end); finale(end + 900);
    }
    /* 3. «Пушка»: плита з назвою, три влучання з розпеченими дірками, ядро — назва розлітається в 3D і збирається */
    function hole(x, y) {
        var h = document.createElement('i'); h.className = 'kg3-hole'; h.style.left = x + 'px'; h.style.top = y + 'px';
        h.innerHTML = '<svg viewBox="0 0 100 100" style="width:100%;height:100%;overflow:visible"><circle cx="50" cy="50" r="22" fill="#ff7a1a" opacity=".55" style="filter:blur(4px)"/><circle cx="50" cy="50" r="15" fill="#050506" stroke="#ffb15a" stroke-width="3"/>' +
            '<g stroke="#ffb15a" stroke-width="1.3" opacity=".75">' + [0, 1, 2, 3, 4, 5].map(function (k) { var a = k / 6 * 6.283 + R(-.3, .3), l = R(24, 38); return '<path d="M' + (50 + Math.cos(a) * 15).toFixed(0) + ' ' + (50 + Math.sin(a) * 15).toFixed(0) + ' L' + (50 + Math.cos(a) * l).toFixed(0) + ' ' + (50 + Math.sin(a) * l).toFixed(0) + '"/>'; }).join('') + '</g></svg>';
        root.appendChild(h);
        A(h, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)', offset: .1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 2600, fill: 'both' });
        setTimeout(function () { rm(h); }, 2700);
        sparks(x, y, 18, 100, 30); shake(5);
    }
    // постріл: спалах дула за правим краєм, трасер до цілі, дірка, дим, віддача літери
    function shot(x, y, letter) {
        var r = root.getBoundingClientRect(), mx = r.width + 10, my = y + R(-r.height * .25, r.height * .1);
        var mz = document.createElement('i'); mz.className = 'kg3-mz'; mz.style.left = (mx - 20) + 'px'; mz.style.top = my + 'px'; root.appendChild(mz);
        done(A(mz, [{ opacity: 1, transform: 'scale(.6)' }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 140, fill: 'both' }), mz);
        var dx = x - mx, dy = y - my, len = Math.sqrt(dx * dx + dy * dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
        var tr = document.createElement('i'); tr.className = 'kg3-tr'; tr.style.left = mx + 'px'; tr.style.top = my + 'px'; tr.style.width = len + 'px';
        tr.style.transform = 'rotate(' + ang.toFixed(1) + 'deg) scaleX(0)'; root.appendChild(tr);
        done(A(tr, [{ transform: 'rotate(' + ang.toFixed(1) + 'deg) scaleX(0)', opacity: 1 }, { transform: 'rotate(' + ang.toFixed(1) + 'deg) scaleX(1)', opacity: 1, offset: .55 }, { transform: 'rotate(' + ang.toFixed(1) + 'deg) scaleX(1)', opacity: 0 }], { duration: 160, fill: 'both' }), tr);
        setTimeout(function () {
            if (!root) return;
            hole(x, y);
            var sm = document.createElement('i'); sm.className = 'kg3-smk'; sm.style.left = x + 'px'; sm.style.top = y + 'px'; root.appendChild(sm);
            done(A(sm, [{ opacity: 0, transform: 'translate(0,0) scale(.4)' }, { opacity: 1, transform: 'translate(0,-2vmin) scale(1)', offset: .25 }, { opacity: 0, transform: 'translate(' + R(-3, 3).toFixed(1) + 'vmin,-12vmin) scale(2.2)' }], { duration: 1600, easing: 'ease-out', fill: 'both' }), sm);
            if (letter) fly(letter, 1.4);
        }, 90);
    }
    // літера відлітає від удару: обертання, віддалення; лишається там до повернення
    function fly(l, k) {
        if (l.__out) return; l.__out = true;
        var dx = R(-1, 1) * 38 * k - 18, dy = R(-1, .6) * 30 * k, rz = R(-1, 1) * 420, tz = R(150, 450);
        l.__to = LITE ? 'translate(' + dx.toFixed(0) + 'vw,' + dy.toFixed(0) + 'vh) rotate(' + rz.toFixed(0) + 'deg) scale(' + (1 + tz / 600).toFixed(2) + ')'
            : 'translate3d(' + dx.toFixed(0) + 'vw,' + dy.toFixed(0) + 'vh,' + tz.toFixed(0) + 'px) rotateZ(' + rz.toFixed(0) + 'deg) rotateX(' + R(-160, 160).toFixed(0) + 'deg)';
        l.__a = A(l, LITE ? [{ transform: 'none' }, { transform: l.__to }] : [{ transform: 'none', filter: 'brightness(2.4)' }, { transform: l.__to, filter: 'brightness(1)' }], { duration: 900, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'forwards' });
        var b = pos(l); sparks(b[0], b[1], 14, 140, 30);
    }
    function back(l, d) {
        if (!l.__out) return; l.__out = false;
        setTimeout(function () {
            if (!root) return;
            if (l.__a) try { l.__a.cancel(); } catch (e) { }
            A(l, [{ transform: l.__to }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' });
            setTimeout(function () { if (!root) return; var b = pos(l); sparks(b[0], b[1] + b[3] * .4, 8, 70, 20); }, 640);
        }, d);
    }
    // стежимо за плавністю весь час заставки: якщо пристрій не встигає (кадри довші за ~25 мс), вмикаємо полегшений режим
    function probe() {
        if (LITE || !window.requestAnimationFrame) return;
        var last = 0, slow = 0, win = [];
        requestAnimationFrame(function f(t) {
            if (!root || LITE) return;
            if (last) { var d = t - last; win.push(d); if (win.length > 20) win.shift();
                var avg = win.reduce(function (a, b) { return a + b; }, 0) / win.length;
                if (d > 45) slow++;
                if ((win.length >= 12 && avg > 24) || slow >= 3) { LITE = true; root.className += ' kg-lite'; try { localStorage.setItem('kg_splash_auto_lite', '1'); } catch (e) { } return; } }
            last = t; requestAnimationFrame(f);
        });
    }
    function v3() {
        probe();
        A(stage, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 600, fill: 'both' });
        circuits(200);
        letters.forEach(function (l, i) { setTimeout(function () { l.classList.add('lit'); }, 700 + i * 60); A(l, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 500 + i * 60, fill: 'both' }); });
        var s = stage.getBoundingClientRect(), r = root.getBoundingClientRect();
        // черга з п'яти пострілів по літерах: два, пауза, три
        var hits = [1, 6, 3], when = [1400, 1800, 2200];
        hits.forEach(function (li, i) {
            setTimeout(function () {
                if (!root) return;
                var b = pos(letters[li]); shot(b[0] + R(-b[2] * .2, b[2] * .2), b[1] + R(-b[3] * .15, b[3] * .15), letters[li]);
            }, when[i]);
        });
        // після третього пострілу решта літер розлітається, потім усі збираються назад
        setTimeout(function () {
            if (!root) return;
            shake(10);
            letters.forEach(function (l, i) { setTimeout(function () { fly(l, 1); }, R(0, 140)); });
            [].slice.call(root.querySelectorAll('.kg3-hole')).forEach(function (h) { A(h, [{ opacity: 1 }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 350, fill: 'both' }); });
        }, 2700);
        setTimeout(function () {
            letters.forEach(function (l, i) { back(l, i * 70); });
        }, 3500);
        setTimeout(function () {
            if (!root) return;
            var tt = root.querySelector('.kg3-title'), b = pos(tt), cx = b[0], cy = b[1];
            letters.forEach(function (l) { l.classList.add('lit'); if (!LITE) A(l, [{ filter: 'brightness(2.6) sepia(1) saturate(4) hue-rotate(-25deg)' }, { filter: 'brightness(1)' }], { duration: 900, easing: 'ease-out' }); });
            var f = document.createElement('div'); f.className = 'kg3-flash'; root.appendChild(f); f.style.background = '#ffd9a0'; done(A(f, [{ opacity: .35 }, { opacity: 0 }], { duration: 350, fill: 'both' }), f);
            var wv = document.createElement('i'); wv.className = 'kg3-wave'; wv.style.left = cx + 'px'; wv.style.top = cy + 'px'; root.appendChild(wv);
            done(A(wv, [{ opacity: 1, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(7)' }], { duration: 800, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' }), wv);
            sparks(cx, cy, 50, 300, 40); shake(8);

            setTimeout(function () {
                if (!root) return;
                if (!LITE) letters.forEach(function (l, i) { A(l, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 300, delay: i * 70, easing: 'ease-in-out' }); });
            }, 650);
        }, 4700);
        ignite(5400); finale(6100);
    }

    function close() {
        if (closed || !root) return; closed = true;
        root.className = 'kg-out';
        setTimeout(function () { rm(root); root = null; rm(document.getElementById('kg-prehide')); }, 500);
    }
    function tick() {
        if (!root) {
            if (!document.body) return setTimeout(tick, 30);
            mount();
            if (!document.body.animate) { LITE = true; root.className += ' kg-lite'; }
            v3(); seqEnd = Date.now() + 8600;
        }
        if (window.appready) ready = true;
        var now = Date.now();
        if ((ready && now >= seqEnd) || now - T0 > 20000) return close();
        setTimeout(tick, 150);
    }
    tick();
})();
