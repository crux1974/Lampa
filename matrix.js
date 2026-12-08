/* Каганець — стиль «Матрікс» для Lampa (власний, без чужого коду).
 * Підключається зі «Стильного інтерфейсу» → 3. Стилі → «Стиль Матрікс».
 * Сторінка фільму: лого й дані зеленим «терміналом», кадр фільму справа,
 * поверх кадру — легкий анімований дощ символів (лише поки видно верх сторінки). */
(function () {
    'use strict';
    if (window.__kg_matrix) return;
    window.__kg_matrix = true;

    var H = 'html.sui-style-matrix ';
    var G = '#00ff66', GD = '#00c853', GM = '#8dffb0', GS = '#2e7d46';
    var MONO = '"DejaVu Sans Mono","Roboto Mono","Courier New",monospace';
    var css = [
        // загальне: зелений фокус
        H + '.menu__item.focus,' + H + '.menu__item.traverse,' + H + '.menu__item.hover,' + H + '.settings-folder.focus,' + H + '.settings-param.focus,' + H + '.selectbox-item.focus,' + H + '.simple-button.focus{background:' + G + '!important;color:#001a08!important}',
        H + '.card.focus .card__view::after,' + H + '.card.hover .card__view::after{border-color:' + G + '!important;box-shadow:0 0 .8em ' + G + '}',
        H + 'body .head .head__time-now,' + H + 'body .head .head__time-now *,' + H + '.ls-hclock__time,' + H + '.ls-hclock__time *{color:' + G + '!important;font-family:' + MONO + '!important;text-shadow:0 0 .4em rgba(0,255,102,.6)}',
        H + 'body .head .head__time-date,' + H + 'body .head .head__time-week,' + H + '.ls-hclock__date,' + H + '.ls-hclock__week{color:' + GD + '!important;font-family:' + MONO + '!important}',
        H + '.head{background:linear-gradient(180deg,rgba(0,0,0,.92) 0,rgba(0,0,0,.6) 70%,transparent)!important}',

        // сторінка фільму
        H + '.full-start-new__left{display:none!important}',
        H + '.full-start-new__right{padding-left:0!important;font-family:' + MONO + ';color:' + GM + '}',
        H + '.full-start__background{-webkit-mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.25) 22%,#000 55%),linear-gradient(180deg,rgba(0,0,0,.3) 0,#000 30%)!important;-webkit-mask-composite:source-in!important;mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.25) 22%,#000 55%),linear-gradient(180deg,rgba(0,0,0,.3) 0,#000 30%)!important;mask-composite:intersect!important}',
        H + '.full-start__background{filter:brightness(.6) saturate(.75)}',
        H + '.kg-mx-shade{position:absolute;top:-12em;left:0;width:100%;height:calc(100vh + 12em);z-index:-1;pointer-events:none;background:linear-gradient(90deg,#000 0,rgba(0,0,0,.9) 28%,rgba(0,0,0,.45) 55%,rgba(0,0,0,.1) 80%),linear-gradient(0deg,rgba(0,0,0,.7),transparent 35%)}',
        H + '.kg-mx-rain{position:absolute;top:0;right:0;width:62%;height:100vh;z-index:-1;pointer-events:none;opacity:.9}',
        H + '.kg-mx-scan{position:absolute;top:-12em;left:0;width:100%;height:calc(100vh + 12em);z-index:-1;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 2px,transparent 2px 5px)}',
        H + '.kg-mx-sys{font:.95em/1.4 ' + MONO + ';color:' + GD + ';margin-bottom:.8em}',
        H + '.kg-mx-sys b{color:' + G + ';font-weight:400}',
        H + '.kg-mx-cur{animation:kgmxbl 1s steps(1) infinite}@keyframes kgmxbl{50%{opacity:0}}',
        // назва / лого
        H + '.full-start-new__title{font-family:' + MONO + '!important;color:' + G + '!important;text-shadow:0 0 .3em rgba(0,255,102,.7),0 0 .8em rgba(0,255,102,.35)!important;text-transform:uppercase}',
        H + '.full-start-new__title img,' + H + '.sui-logo-img{filter:grayscale(1) brightness(1.4) sepia(1) hue-rotate(75deg) saturate(6) drop-shadow(0 0 .35em rgba(0,255,102,.8))!important}',
        H + '.full-start-new__tagline,' + H + '.full--tagline{font-family:' + MONO + '!important;color:' + GD + '!important;font-style:normal!important}',
        H + '.full-start-new__head{font-family:' + MONO + ';color:' + GS + '!important}',
        // рейтинги — рядок терміналу
        H + '.full-start-new__rate-line .full-start__rate{background:none!important;border:1px solid ' + GS + '!important;border-radius:0!important;color:' + GM + '!important;font-family:' + MONO + '}',
        H + '.full-start-new__rate-line .full-start__rate > div:last-child{color:' + GS + '!important;background:none!important}',
        H + '.full-start__pg,' + H + '.full-start__status{border-radius:0!important;border-color:' + GD + '!important;color:' + G + '!important;background:none!important;font-family:' + MONO + '}',
        H + '.full-start-new__details,' + H + '.full-start-new__details *{font-family:' + MONO + '!important;color:' + GM + '!important}',
        H + '.full-start-new__details span{background:rgba(0,30,10,.55)!important;border:1px solid ' + GS + '!important;border-radius:0!important}',
        H + '.sui-studio{background:rgba(0,30,10,.55)!important;border:1px solid ' + GS + ';border-radius:0!important}',
        H + '.sui-studio__t{font-family:' + MONO + ';color:' + GM + '}',
        H + '.reaction{background:rgba(0,30,10,.55)!important;border:1px solid ' + GS + ';border-radius:0!important}',
        H + '.reaction__count{color:' + GM + '!important;font-family:' + MONO + '}',
        // кнопки
        H + '.full-start-new__buttons .full-start__button{background:rgba(0,30,10,.6)!important;border:2px solid ' + GD + '!important;border-radius:0!important;color:' + G + '!important;font-family:' + MONO + ';font-weight:700;text-transform:uppercase}',
        H + '.full-start-new__buttons .full-start__button svg{color:' + G + '!important}',
        H + '.full-start-new__buttons .full-start__button.focus,' + H + '.full-start-new__buttons .full-start__button:hover{background:' + G + '!important;color:#001a08!important;border-color:' + G + '!important;box-shadow:0 0 1em ' + G + ',0 0 0 .2em rgba(0,255,102,.3)!important}',
        H + '.full-start-new__buttons .full-start__button.focus svg{color:#001a08!important}',
        // опис і нижні блоки
        H + '.full-descr__text{font-family:' + MONO + ';color:#79c991!important;border-left:3px solid ' + G + ';padding-left:1em}',
        H + '.full-descr__tag{border-radius:0!important;font-family:' + MONO + '}',
        H + '.full-descr__tag.focus{background:' + G + '!important;color:#001a08!important}',
        H + '.sui-dt{font-family:' + MONO + '!important;color:' + GM + '!important;border-left:3px solid ' + G + ';border-radius:0!important;background:rgba(0,15,5,.65)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
        H + '.sui-dt__h{color:' + G + ';text-shadow:0 0 .4em rgba(0,255,102,.6)}',
        H + '.sui-dt__n{color:' + GS + ';opacity:1!important}',
        H + '.sui-dt.sui-dt-meta{border-left:0!important;background:none!important}',
        H + '.items-line__title{font-family:' + MONO + ';color:' + G + '!important}'
    ].join('\n');

    function addCss() {
        if (document.getElementById('kg-matrix-css')) return;
        var st = document.createElement('style');
        st.id = 'kg-matrix-css';
        st.textContent = css;
        (document.head || document.documentElement).appendChild(st);
    }
    addCss();
    if (document.documentElement.className.indexOf('sui-style-matrix') < 0) document.documentElement.className += ' sui-style-matrix';

    /* ---------- дощ ---------- */
    var CH = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ0123456789ЖЯЇЄҐ';
    var isTV = /web0s|webos|tizen|smart-tv|smarttv/i.test(navigator.userAgent);
    var rain = null; // {cv, ctx, drops, F, timer, bg}
    var playing = false;

    function stopRain() {
        if (rain && rain.timer) clearInterval(rain.timer);
        rain = null;
    }
    function visible() {
        if (!rain || playing || document.hidden) return false;
        if (!document.body.contains(rain.cv)) { stopRain(); return false; }
        if (rain.bg && /\bdim\b/.test(rain.bg.className)) return false; // сторінку прогорнули вниз
        var act = rain.cv.closest ? rain.cv.closest('.activity') : null;
        if (act && act.className.indexOf('activity--active') < 0) return false;
        return true;
    }
    function startRain(root) {
        stopRain();
        var host = root.querySelector('.full-start__background');
        var parent = host ? host.parentNode : root;
        if (!parent) return;
        ['kg-mx-shade', 'kg-mx-rain', 'kg-mx-scan'].forEach(function (c) { var o = parent.querySelector('.' + c); if (o) o.parentNode.removeChild(o); });
        var shade = document.createElement('div');
        shade.className = 'kg-mx-shade';
        var scan = document.createElement('div');
        scan.className = 'kg-mx-scan';
        var cv = document.createElement('canvas');
        cv.className = 'kg-mx-rain';
        // порядок шарів: кадр → затемнення → дощ → рядки «монітора»; усе під вмістом сторінки
        var after = host;
        [shade, cv, scan].forEach(function (el) {
            if (after && after.parentNode === parent) parent.insertBefore(el, after.nextSibling); else parent.insertBefore(el, parent.firstChild);
            after = el;
        });
        // невелика роздільна здатність полотна = менше навантаження на ТВ
        var scale = isTV ? 0.5 : 0.75;
        var w = Math.round(window.innerWidth * 0.62 * scale), h = Math.round(window.innerHeight * scale);
        cv.width = w; cv.height = h;
        var F = Math.max(10, Math.round(window.innerHeight * scale / 40));
        var cols = Math.floor(w / F), drops = [];
        for (var i = 0; i < cols; i++) drops.push(Math.random() * -40);
        var ctx = cv.getContext('2d');
        ctx.font = F + 'px monospace';
        rain = { cv: cv, ctx: ctx, drops: drops, F: F, bg: host, w: w, h: h };
        rain.timer = setInterval(tick, isTV ? 70 : 50);
    }
    function tick() {
        if (!visible()) return;
        var r = rain, ctx = r.ctx, F = r.F;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(0, 0, r.w, r.h);
        ctx.globalCompositeOperation = 'source-over';
        for (var i = 0; i < r.drops.length; i++) {
            var px = i * F;
            var dens = Math.min(1, Math.max(0, (px - r.w * 0.15) / (r.w * 0.55))); // рідше ближче до тексту
            if (Math.random() > dens + 0.05) continue;
            var y = r.drops[i] * F;
            ctx.fillStyle = 'rgba(0,255,102,' + (0.25 + 0.55 * dens) + ')';
            ctx.fillText(CH[Math.random() * CH.length | 0], px, y - F);
            ctx.fillStyle = '#d8ffe4';
            ctx.fillText(CH[Math.random() * CH.length | 0], px, y);
            if (y > r.h && Math.random() > 0.975) r.drops[i] = 0;
            r.drops[i] += 1;
        }
    }

    /* ---------- рядок «терміналу» над назвою ---------- */
    function slug(m) {
        var s = String(m.original_title || m.original_name || m.title || m.name || 'movie').toLowerCase();
        s = s.replace(/[^a-z0-9а-яіїєґ]+/gi, '_').replace(/^_+|_+$/g, '');
        return s.slice(0, 40) || 'movie';
    }
    function addSys(root, m) {
        var right = root.querySelector('.full-start-new__right');
        if (!right || right.querySelector('.kg-mx-sys')) return;
        var d = document.createElement('div');
        d.className = 'kg-mx-sys';
        d.innerHTML = '&gt; kaganets://' + (m.name && !m.title ? 'tv' : 'movie') + '/<b></b> — з\'єднання встановлено<span class="kg-mx-cur">_</span>';
        d.querySelector('b').textContent = slug(m);
        right.insertBefore(d, right.firstChild);
    }

    function onFull(e) {
        if (!e || e.type !== 'complite') return;
        try {
            var root = e.object && e.object.activity ? e.object.activity.render() : document.querySelector('.activity--active');
            if (root && root.jquery) root = root[0];
            if (!root) return;
            // рядок «> kaganets://… з'єднання встановлено» прибрано на прохання власника
            startRain(root);
        } catch (err) { console.log('kg-matrix', err); }
    }

    function init() {
        if (!window.Lampa || !Lampa.Listener) return setTimeout(init, 300);
        Lampa.Listener.follow('full', onFull);
        try {
            Lampa.Player.listener.follow('start', function () { playing = true; });
            Lampa.Player.listener.follow('destroy', function () { playing = false; });
        } catch (e) { }
    }
    init();
})();
