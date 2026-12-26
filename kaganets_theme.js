/* Каганець — тема «Каганець» для Lampa (власний, без чужого коду).
 * Підключається зі «Стильного інтерфейсу» → 3. Стилі → «Тема Каганець».
 * Синьо-жовта гама іконки «КАГАНЕЦЬ UA»: глибокий темно-синій фон, вогняно-жовтий акцент,
 * м'яке жовте сяйво навколо вибраного, кнопки-пігулки, заокруглені постери.
 * Повернутися до звичайної Lampa: 3. Стилі → «Без стилю». */
(function () {
    'use strict';
    if (window.__kg_theme) return;
    window.__kg_theme = true;

    var H = 'html.sui-style-kaganets ';
    var BG = '#0a1220', BG2 = '#101a2e', PANEL = '#070d18';
    var Y = '#ffc72c', YL = '#ffd75e', YG = 'rgba(255,199,44,.55)', YS = 'rgba(255,199,44,.16)';
    var TX = '#eef3ff', TX2 = '#9fb0cc';
    var HEAD = '"Unbounded","Manrope",sans-serif';

    var css = [
        // фон усього застосунку
        H + 'body{background:' + BG + '!important;color:' + TX + '}',
        H + '.background{background:' + BG + '!important}',
        H + '.background::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,rgba(10,18,32,.86),rgba(10,18,32,.96))}',
        'html.sui-style-kaganets body,html.sui-style-kaganets body.ls-on{--ls-accent:' + Y + '!important}',
        H + '.head{background:linear-gradient(180deg,rgba(7,13,24,.95) 0,rgba(7,13,24,.6) 70%,transparent)!important}',
        H + 'body .head .head__time-now,' + H + '.ls-hclock__time{color:' + TX + '!important;font-family:' + HEAD + '!important}',
        H + 'body .head .head__time-date,' + H + 'body .head .head__time-week,' + H + '.ls-hclock__date,' + H + '.ls-hclock__week{color:' + TX2 + '!important}',
        H + '.head__action.focus,' + H + '.head__action.hover{background:' + Y + '!important;color:' + BG + '!important}',

        // ліве меню — темна панель, вибраний пункт з жовтою рискою
        H + '.menu{background:linear-gradient(90deg,' + PANEL + ' 75%,rgba(7,13,24,.9))!important}',
        H + '.menu__item{border-radius:.8em!important;color:' + TX2 + '!important}',
        H + '.menu__item.focus,' + H + '.menu__item.traverse,' + H + '.menu__item.hover{background:' + YS + '!important;color:' + YL + '!important;box-shadow:inset .2em 0 0 ' + Y + '!important}',
        H + '.menu__item.focus .menu__ico,' + H + '.menu__item.traverse .menu__ico{color:' + Y + '!important}',
        H + '.menu__item.active{color:' + TX + '!important}',
        H + 'body.menu--open .wrap__left{border-right:1px solid rgba(255,199,44,.18)}',

        // заголовки рядів
        H + '.items-line__title{font-family:' + HEAD + '!important;font-weight:500!important;color:#fff!important;letter-spacing:.01em}',
        H + '.items-line__more{color:' + TX2 + '!important}',
        H + '.items-line__more.focus{background:' + Y + '!important;color:' + BG + '!important}',

        // постери: заокруглені, жовте сяйво на фокусі
        H + '.card__view{border-radius:1em!important}',
        H + '.card__img{border-radius:1em!important}',
        H + '.card.focus .card__view::after,' + H + '.card.hover .card__view::after{border:.22em solid ' + Y + '!important;border-radius:1.15em!important;box-shadow:0 0 1.4em ' + YG + '!important}',
        H + '.card__title{color:' + TX + '!important}',
        H + '.card.focus .card__title{color:#fff!important}',
        H + '.card__age{color:' + TX2 + '!important}',

        // меню вибору, налаштування, кнопки
        H + '.selectbox__content,' + H + '.settings__content,' + H + '.modal__content{background:' + BG2 + '!important}',
        H + '.selectbox-item.focus,' + H + '.settings-folder.focus,' + H + '.settings-param.focus,' + H + '.simple-button.focus,' + H + '.selector.focus.simple-button{background:' + Y + '!important;color:' + BG + '!important}',
        H + '.selectbox-item.focus *,' + H + '.settings-folder.focus *,' + H + '.settings-param.focus *{color:' + BG + '!important}',
        H + '.simple-button{border-radius:2em!important}',

        // сторінка фільму: кадр із синім затемненням зліва
        H + '.full-start__background{filter:brightness(.7) saturate(.85)}',
        H + '.full-start-new{background:linear-gradient(90deg,rgba(10,18,32,.96) 0,rgba(10,18,32,.8) 35%,rgba(10,18,32,.2) 75%,transparent)!important}',
        H + '.full-start__background{-webkit-mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.35) 25%,#000 60%);mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.35) 25%,#000 60%)}',
        H + '.full-start-new__title{font-family:' + HEAD + '!important;color:#fff!important}',
        H + '.full-start-new__head,' + H + '.full-start-new__tagline{color:' + TX2 + '!important}',
        H + '.full-descr__text{color:#c9d4ea!important}',

        // кнопки «Онлайн / Торренти / …» — пігулки; вибрана — жовта зі сяйвом
        H + '.full-start-new__buttons .full-start__button{border-radius:2em!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.18)!important;color:' + TX + '!important}',
        H + '.full-start-new__buttons .full-start__button.focus,' + H + '.full-start-new__buttons .full-start__button:hover{background:' + Y + '!important;border-color:' + Y + '!important;color:' + BG + '!important;box-shadow:0 0 0 .25em rgba(255,199,44,.25),0 .5em 1.8em ' + YG + '!important}',
        H + '.full-start-new__buttons .full-start__button.focus svg{color:' + BG + '!important}',

        // вкладки й теги під описом
        H + '.full-descr__tag{border-radius:2em!important;background:rgba(255,255,255,.06)!important}',
        H + '.full-descr__tag.focus{background:' + Y + '!important;color:' + BG + '!important}',
        H + '.full-person.focus .full-person__photo{box-shadow:0 0 0 .2em ' + Y + ',0 0 1.2em ' + YG + '!important}',

        // торренти / онлайн-список
        H + '.torrent-item.focus::after,' + H + '.online.focus::after,' + H + '.online-prestige.focus::after{border-color:' + Y + '!important;box-shadow:0 0 1em ' + YG + '!important}',
        H + '.torrent-item,' + H + '.online-prestige{border-radius:1em!important}',

        // клавіатура пошуку
        H + '.simple-keyboard .hg-button.focus{background:' + Y + '!important;color:' + BG + '!important}',
        H + '.search-source.active{background:' + Y + '!important;color:' + BG + '!important}',

        // повзунки прокрутки й дрібниці
        H + '.navigation-tabs__button.focus,' + H + '.tabs__button.focus{background:' + Y + '!important;color:' + BG + '!important}',
        H + '.player-panel .button.focus{background:' + Y + '!important;color:' + BG + '!important}'
    ].join('\n');

    // тонка панель іконок — лише на широкому екрані (телевізор, планшет горизонтально); на телефоні меню як було
    var rail = '@media (min-width: 1000px) and (orientation: landscape){\n' + [
        H + '.wrap__left.wrap__left--hidden{display:block!important;width:5.2em!important;min-width:5.2em!important;max-width:5.2em!important;margin-left:0!important;transform:none!important;opacity:1!important;visibility:visible!important;background:' + PANEL + '!important;border-right:1px solid rgba(255,255,255,.05)}',
        H + 'body:not(.menu--open) .wrap__left .menu__text{display:none!important}',
        H + 'body:not(.menu--open) .wrap__left .menu__item{padding-left:0!important;padding-right:0!important;justify-content:center!important;margin-left:.5em!important;margin-right:.5em!important}',
        H + 'body:not(.menu--open) .wrap__left .menu__ico{margin:0!important}',
        H + 'body:not(.menu--open) .wrap__left .menu__split{opacity:.3}'
    ].join('\n') + '\n}';

    function inject() {
        if (document.getElementById('kg-theme-css')) return;
        var st = document.createElement('style');
        st.id = 'kg-theme-css';
        st.textContent = css + '\n' + rail;
        (document.head || document.documentElement).appendChild(st);
        // шрифт заголовків (кирилиця): Unbounded + Manrope
        try {
            if (!document.getElementById('kg-theme-font')) {
                var l = document.createElement('link');
                l.id = 'kg-theme-font'; l.rel = 'stylesheet';
                l.href = 'https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700&family=Manrope:wght@400;600;700&display=swap';
                document.head.appendChild(l);
            }
        } catch (e) { }
    }
    inject();
})();
