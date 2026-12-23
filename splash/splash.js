/* Заставка «Каганець UA» — «Гроза 3D»: наперед прорахований ролик (kaganets3d.mp4), який телевізор показує своїм відеодекодером,
 * тож заставка йде плавно, навіть коли процесор зайнятий завантаженням Lampa.
 * Поки ролик вантажиться — нічний кадр start.webp (він же перший кадр ролика). Перші 5 с ролика — гроза й проліт камери, далі
 * до 16-ї секунди живий вогонь: ролик іде, доки Lampa не буде готова. Якщо вона вантажиться довше або ролик не грає — живий кадр (f3d-0..2.webp, жаринки).
 * Вимкнути заставку: localStorage.kg_splash_off = '1'; без ролика: localStorage.kg_splash_novideo = '1'. */
(function () {
    'use strict';
    if (window.__kg_splash) return; window.__kg_splash = true;
    function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    if (ls('kg_splash_off') === '1') return;
    var VLEN = 16000, MIN = 5000, MAX = 22000, WAIT = 4500, V = '?v=3';   // довжина ролика, скільки показати щонайменше, межа показу, скільки чекати ролик (мс)
    var ME = document.currentScript && document.currentScript.src || '';
    var BASE = /\/splash\.js/.test(ME) ? ME.replace(/splash\.js.*$/, '') : 'https://crux1974.github.io/Lampa/splash/';
    var T0 = Date.now(), root, vid, fill, st = 'wait', tSt = 0, imgs = 0, imgBad = false, night = false, REV = .5, closed = false, rdy = 0, ar = 0;
    var css = [
        '#kg-splash{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;overflow:hidden;opacity:1;transition:opacity .4s}',
        // поки наш нічний кадр не готовий, видно той самий кадр зі сторінки сервера — без чорного провалу
        '#kg-splash.n{background:#000}#kg-splash .st,#kg-splash .rn{visibility:hidden}#kg-splash.n .st,#kg-splash.n .rn{visibility:visible}',
        '#kg-splash *{pointer-events:none}',
        '#kg-splash .st{position:absolute;overflow:hidden}',
        '#kg-splash .st>*{position:absolute;left:0;top:0;width:100%;height:100%}',
        '#kg-splash .f{opacity:0;background-size:100% 100%;will-change:opacity}',
        '#kg-splash video{background:#000}',
        // нічний кадр лежить НАД роликом і зникає у спалаху першої блискавки: телевізор відкриває відео із запізненням, цього не видно
        '#kg-splash .p{opacity:1}#kg-splash.play .p,#kg-splash.idle .p{opacity:0;transition:opacity .12s}',
        '#kg-splash .rn{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;opacity:.8}#kg-splash.play .rn,#kg-splash.idle .rn{opacity:0;transition:opacity .25s}',
        '#kg-splash .rn div{position:absolute;left:0;top:-50%;width:100%;height:200%;background:url("' + BASE + 'rain.webp") 0 0/auto 50% repeat;will-change:transform}',
        '#kg-splash .fl{opacity:0;background-size:100% 100%;will-change:opacity;animation:kgf 3s linear infinite}#kg-splash.play .fl,#kg-splash.idle .fl{visibility:hidden!important}',
        '@keyframes kgf{0%,3%{opacity:1}6%{opacity:.45}20%,100%{opacity:0}}',
        '@keyframes kgfall{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,25%,0)}}',
        '#kg-splash.idle .f0{animation:kgin .45s linear both}',
        '#kg-splash.idle .f1{animation:kgfl 1.1s ease-in-out .5s infinite}',
        '#kg-splash.idle .f2{animation:kgfl 1.7s ease-in-out .9s infinite}',
        '#kg-splash .em{opacity:0}#kg-splash.fire .em{opacity:1;transition:opacity 1.2s}',   // іскри живого кадру (у самому ролику вони вже намальовані)
        '#kg-splash .em canvas{position:absolute;left:0;top:0;will-change:transform}',
        '@keyframes kgin{from{opacity:0}to{opacity:1}}',
        '@keyframes kgfl{0%,100%{opacity:0}50%{opacity:.9}}',
        '@keyframes kgrise{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,-50%,0)}}',
        '@keyframes kgbar{from{transform:translate3d(-100%,0,0)}to{transform:translate3d(-10%,0,0)}}'
    ].join('\n');
    function el(tag, cls, css, p) { var n = document.createElement(tag); if (cls) n.className = cls; if (css) n.style.cssText = css; if (p) p.appendChild(n); return n; }
    function unpre() { var h = document.documentElement; h.className = h.className.replace(/\bkg-pre\b/, ''); }
    var seed = 91; function r() { seed = (seed * 16807) % 2147483647; return (seed & 0xfffffff) / 0x10000000; }
    function mount() {
        var s = document.createElement('style'); s.textContent = css; (document.head || document.documentElement).appendChild(s);
        root = el('div'); root.id = 'kg-splash'; document.body.appendChild(root);
        var W = root.clientWidth || window.innerWidth, H = root.clientHeight || window.innerHeight, land = W > H;
        // кадр 16:9: на телевізорі — на весь екран; на телефоні стоячи — ширший за екран, бо по боках порожньо
        var h = land ? Math.min(H, Math.round(W * 9 / 16)) : Math.round(W * 1.35), w = Math.round(h * 16 / 9), x = Math.round((W - w) / 2), y = Math.round((H - h) / 2);
        var stage = el('div', 'st', 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px', root);
        if (ls('kg_splash_novideo') !== '1') {
            vid = document.createElement('video');
            vid.muted = true; vid.defaultMuted = true; vid.playsInline = true; vid.preload = 'auto'; vid.controls = false; vid.disableRemotePlayback = true;
            ['muted', 'playsinline', 'webkit-playsinline'].forEach(function (a) { vid.setAttribute(a, ''); });
            vid.addEventListener('error', function () { if (st !== 'idle') idle(); });
            vid.addEventListener('ended', idle);
            vid.src = BASE + 'kaganets3d.mp4' + V; stage.appendChild(vid);
        }
        [0, 1, 2].forEach(function (i) {
            var u = BASE + 'f3d-' + i + '.webp' + V, im = new Image(); im.onload = function () { imgs++; }; im.onerror = function () { imgBad = true; }; im.src = u;
            el('div', 'f f' + i, 'background-image:url("' + u + '")', stage);
        });
        if (!land) el('div', '', 'z-index:1;background:linear-gradient(#000,rgba(0,0,0,0) 7%,rgba(0,0,0,0) 84%,#000)', stage);
        el('div', 'p', 'background:#000 url("' + BASE + 'start.webp") 0 ' + Math.round(h * .11) + 'px/100% ' + Math.round(h * .72) + 'px no-repeat', stage);
        var ni = new Image(); ni.onload = ni.onerror = function () { night = true; if (!closed) { root.className += ' n'; setTimeout(unpre, 60); } }; ni.src = BASE + 'start.webp';
        // дощ і блискавки одразу, поки вантажиться ролик (той самий кадр, освітлений спалахом)
        [['flash1', .4], ['flash2', 1.8]].forEach(function (f) { el('div', 'fl', 'background-image:url("' + BASE + f[0] + '.webp");animation-delay:' + f[1] + 's', stage); });
        var rn = el('div', 'rn', '', root);
        [.55, .8].forEach(function (sec, i) { el('div', '', 'animation:kgfall ' + sec + 's linear infinite' + (i ? ';background-position:37% 0;opacity:.75' : ''), rn); });
        // жаринки: один раз намальоване полотно, що повільно їде вгору
        var e = el('div', 'em', 'position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden', root);
        [13, 21].forEach(function (sec) {
            var c = el('canvas', '', 'width:' + W + 'px;height:' + H * 2 + 'px;animation:kgrise ' + sec + 's linear infinite', e), k = Math.min(1, 960 / Math.max(W, H)); c.width = W * k; c.height = H * 2 * k;
            var g = c.getContext('2d'); g.scale(k, k);
            for (var i = 0; i < 28; i++) { var X = r() * W, Y = r() * H, a = r(), blue = r() > .76 && X > W * .55; [0, H, -H, 2 * H].forEach(function (d) { var q = Math.min(W, H) * (.004 + .006 * a), f = g.createRadialGradient(X, Y + d, 0, X, Y + d, q), cl = blue ? '70,150,255' : '255,140,40'; f.addColorStop(0, 'rgba(255,245,215,1)'); f.addColorStop(.25, 'rgba(' + cl + ',.9)'); f.addColorStop(1, 'rgba(' + cl + ',0)'); g.fillStyle = f; g.fillRect(X - q, Y + d - q, q * 2, q * 2); }); }
        });
        var bw = Math.round(land ? W * .2 : W * .42), bh = Math.max(3, Math.round(Math.min(W, H) * .0055)), by = land ? Math.round(H * .945) : Math.round(y + h * .97);
        var tr = el('div', '', 'position:absolute;left:' + Math.round((W - bw) / 2) + 'px;top:' + by + 'px;width:' + bw + 'px;height:' + bh + 'px;z-index:2;overflow:hidden;border-radius:' + bh + 'px;background:rgba(150,175,215,.22)', root);
        fill = el('div', '', 'position:absolute;left:0;top:0;width:100%;height:100%;border-radius:' + bh + 'px;background:linear-gradient(90deg,#ff5a10,#ffc93a 55%,#2f8dff 96%,#e8f4ff);will-change:transform;animation:kgbar 10s cubic-bezier(.12,.6,.35,1) both', tr);
    }
    function tryPlay() {
        st = 'try'; tSt = Date.now();
        try { var p = vid.play(); if (p && p['catch']) p['catch'](function () { if (st === 'try') idle(); }); } catch (e) { idle(); }
    }
    function idle() {
        if (st === 'idle' || closed) return; st = 'idle'; tSt = Date.now(); root.className += ' idle'; fire();
        setTimeout(dropVideo, 900);
    }
    function fire() { if (root.className.indexOf('fire') < 0) root.className += ' fire'; }
    // звільнити відеодекодер телевізора: він потрібен плеєру
    function dropVideo() { if (!vid) return; var v = vid; vid = null; try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { } if (v.parentNode) v.parentNode.removeChild(v); }
    function ready() {
        if (!window.appready) return false; if (!ar) ar = Date.now();
        return !!document.querySelector('.card,.full-start,.full-start-new,.empty,.lang') || Date.now() - ar > 4000;
    }
    function finishBar(ms) { var m = window.getComputedStyle(fill).transform; fill.style.animation = 'none'; fill.style.transform = m; void fill.offsetWidth; fill.style.transition = 'transform ' + ms + 'ms ease-in-out'; fill.style.transform = 'translate3d(0,0,0)'; }
    function close() {
        if (closed) return; closed = true; unpre(); root.style.opacity = '0';
        setTimeout(function () { dropVideo(); if (root.parentNode) root.parentNode.removeChild(root); var p = document.getElementById('kg-prehide'); if (p && p.parentNode) p.parentNode.removeChild(p); }, 450);
    }
    (function tick() {
        if (!root) { if (!document.body) return setTimeout(tick, 30); try { mount(); } catch (e) { imgBad = true; vid = null; } }
        var now = Date.now(), el0 = now - T0;
        if (!night && el0 > 2500) { night = true; root.className += ' n'; unpre(); }
        if (st === 'wait') {
            if (night && vid && vid.readyState >= 3) tryPlay();
            else if ((!vid && imgs >= 1) || el0 > WAIT) { if (vid && vid.readyState >= 3) tryPlay(); else if (imgs >= 1) idle(); else if (imgBad || el0 > WAIT + 2500) st = 'dead'; }
        } else if (st === 'try') {
            if (vid && vid.currentTime >= REV) { st = 'play'; tSt = now - vid.currentTime * 1000; root.className += ' play'; }
            else if (now - tSt > 3000) idle();
        }
        else if (st === 'play') {
            // не чекаємо події «ended»: на телевізорі вона запізнюється, і вогонь завмирав
            if ((vid && vid.currentTime >= VLEN / 1000 - .25) || now - tSt > VLEN) idle();
        }
        if (!rdy && (st === 'play' || st === 'idle') && ready()) {
            var left = st === 'play' ? Math.max(500, MIN - (now - tSt)) : Math.max(500, 1200 - (now - tSt)); finishBar(left); rdy = now + left + 100;
        }
        if ((st === 'dead' && window.appready) || (rdy && now >= rdy) || el0 > MAX) return close();
        setTimeout(tick, st === 'try' ? 20 : 60);
    })();
})();
