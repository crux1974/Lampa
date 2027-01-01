/* Каганець — тема «Каганець» для Lampa (власний, без чужого коду).
 * Тема — це новий інтерфейс, а не лише кольори: панель меню з вогником, банер на головній,
 * картка фільму з лого на весь екран. Вмикається: Стильний інтерфейс → «Теми й стилі» → «Тема Каганець».
 * Синьо-жовта гама іконки «КАГАНЕЦЬ UA»: глибокий темно-синій фон, вогняно-жовтий акцент,
 * м'яке жовте сяйво навколо вибраного, кнопки-пігулки, заокруглені постери.
 * Повернутися до звичайної Lampa: «Теми й стилі» → «Стандартна Lampa». */
(function () {
    'use strict';
    if (window.__kg_theme) return;
    window.__kg_theme = true;

    var H = 'html.kg-theme ';
    var HC = 'html.kg-theme:not(.kg-styled) '; // картка фільму: якщо вибрано стиль зі своєю карткою, тема її не чіпає
    var BG = '#0a1220', BG2 = '#101a2e', PANEL = '#070d18';
    var Y = '#ffc72c', YL = '#ffd75e', YG = 'rgba(255,199,44,.55)', YS = 'rgba(255,199,44,.16)';
    var TX = '#eef3ff', TX2 = '#9fb0cc';
    var INK = '#05080f'; // текст на жовтому
    var HEAD = '"Montserrat",sans-serif';
    var ROOT = document.documentElement.className;
    // стиль «Матрікс» перефарбовує й саму тему: зелений замість жовтого
    var MATRIX = /sui-style-matrix/.test(ROOT);
    if (MATRIX) {
        BG = '#020604'; BG2 = '#06120b'; PANEL = '#010302';
        Y = '#00ff66'; YL = '#8dffb0'; YG = 'rgba(0,255,102,.55)'; YS = 'rgba(0,255,102,.16)';
        TX = '#d9ffe6'; TX2 = '#6fbf8a'; INK = '#001a08';
        HEAD = '"DejaVu Sans Mono","Roboto Mono","Courier New",monospace';
    }

    var css = [
        // фон усього застосунку
        H + 'body{background:' + BG + '!important;color:' + TX + '}',
        // шрифт усього Каганця в темі — Montserrat
        H + 'body,' + H + 'body *{font-family:"Montserrat",sans-serif!important}',
        H + '.background{background:' + BG + '!important}',
        H + '.background::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,rgba(10,18,32,.86),rgba(10,18,32,.96))}',
        'html.kg-theme body,html.kg-theme body.ls-on{--ls-accent:' + Y + '!important}',
        H + '.head{background:linear-gradient(180deg,rgba(7,13,24,.85) 0,rgba(7,13,24,.35) 60%,rgba(7,13,24,0) 100%)!important}',
        H + 'body .head .head__time-now,' + H + '.ls-hclock__time{color:' + TX + '!important;font-family:' + HEAD + '!important}',
        H + 'body .head .head__time-date,' + H + 'body .head .head__time-week,' + H + '.ls-hclock__date,' + H + '.ls-hclock__week{color:' + TX2 + '!important}',
        H + '.head__time,' + H + '.ls-hclock{text-shadow:0 .1em .4em rgba(0,0,0,.7)}',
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

        // читабельність: текст меню й налаштувань щільніший, а на жовтому — жирний, майже чорний і без прозорості
        H + '.menu__text,' + H + '.settings-folder__name,' + H + '.settings-param__name,' + H + '.settings-param__value,' + H + '.selectbox-item__title{font-weight:500!important}',
        H + '.settings-param__descr,' + H + '.selectbox-item__subtitle{opacity:.8!important}',
        H + '.menu__item.focus,' + H + '.menu__item.hover{background:' + Y + '!important;color:' + INK + '!important;box-shadow:none!important}',
        H + '.menu__item.focus .menu__ico,' + H + '.menu__item.hover .menu__ico{color:' + INK + '!important}',
        ['.menu__item.focus .menu__text', '.menu__item.hover .menu__text', '.menu__item.traverse .menu__text', '.settings-folder.focus .settings-folder__name', '.settings-param.focus .settings-param__name',
         '.settings-param.focus .settings-param__value', '.selectbox-item.focus .selectbox-item__title', '.simple-button.focus', '.items-line__more.focus', '.navigation-tabs__button.focus',
         '.tabs__button.focus', '.full-descr__tag.focus', '.full-start-new__buttons .full-start__button.focus', '.kg-nav__item.focus', '.kg-tile--small.focus .kg-tile__name'
        ].map(function (x) { return H + x; }).join(',') + '{font-weight:700!important}',
        H + '.selectbox-item.focus *,' + H + '.settings-folder.focus *,' + H + '.settings-param.focus *,' + H + '.kg-nav__item.focus{color:' + INK + '!important}',
        H + '.settings-param.focus .settings-param__descr,' + H + '.selectbox-item.focus .selectbox-item__subtitle{opacity:1!important;font-weight:600!important}',
        // білі іконки, стрілки й галочки на жовтому робимо темними; довгі назви в боковому меню вміщаємо
        H + '.settings-folder.focus .settings-folder__icon,' + H + '.selectbox-item.focus::after,' + H + '.selectbox-item.focus .selectbox-item__checkbox,' + H + '.settings-param.focus::after{filter:brightness(0)!important}',
        H + '.menu__item.focus .menu__text,' + H + '.menu__item.hover .menu__text,' + H + '.menu__item.traverse .menu__text{letter-spacing:-.035em}',

        // сторінка фільму: кадр із синім затемненням зліва
        HC + '.full-start__background{filter:brightness(.7) saturate(.85)}',
        HC + '.full-start-new{background:linear-gradient(90deg,rgba(10,18,32,.96) 0,rgba(10,18,32,.8) 35%,rgba(10,18,32,.2) 75%,transparent)!important}',
        HC + '.full-start__background{-webkit-mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.35) 25%,#000 60%);mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.35) 25%,#000 60%)}',
        HC + '.full-start-new__title{font-family:' + HEAD + '!important;color:#fff!important}',
        HC + '.full-start-new__head,' + HC + '.full-start-new__tagline{color:' + TX2 + '!important}',
        HC + '.full-descr__text{color:#c9d4ea!important}',

        // кнопки «Онлайн / Торренти / …» — пігулки; вибрана — жовта зі сяйвом
        HC + '.full-start-new__buttons .full-start__button{border-radius:2em!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.18)!important;color:' + TX + '!important}',
        HC + '.full-start-new__buttons .full-start__button.focus,' + HC + '.full-start-new__buttons .full-start__button:hover{background:' + Y + '!important;border-color:' + Y + '!important;color:' + BG + '!important;box-shadow:0 0 0 .25em rgba(255,199,44,.25),0 .5em 1.8em ' + YG + '!important}',
        HC + '.full-start-new__buttons .full-start__button.focus svg{color:' + BG + '!important}',

        // вкладки й теги під описом
        HC + '.full-descr__tag{border-radius:2em!important;background:rgba(255,255,255,.06)!important}',
        HC + '.full-descr__tag.focus{background:' + Y + '!important;color:' + BG + '!important}',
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

    var FLAME = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='1' x2='0' y2='0'%3E%3Cstop offset='0' stop-color='%23ff9f1a'/%3E%3Cstop offset='1' stop-color='%23ffd75e'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill='url(%23g)' d='M32 4c3 10 14 16 14 30a14 14 0 0 1-28 0c0-7 4-12 7-15 0 5 2 8 5 9-2-9 0-17 2-24z'/%3E%3Cpath fill='%230a1220' opacity='.55' d='M32 30c2 5 7 7 7 13a7 7 0 0 1-14 0c0-4 3-7 5-8 0 3 1 4 2 5 0-4 0-7 0-10z'/%3E%3Cpath fill='%23ffc72c' d='M14 50h36l-4 8H18z'/%3E%3C/svg%3E";
    // тонка панель іконок — лише на широкому екрані (телевізор, планшет горизонтально); на телефоні меню як було
    // телевізор (Android TV, LG, Samsung…) часто має 960×540 «css-пікселів» — для нього повний вигляд теми з 600px
    var IS_TV = (function () { try { return !!(Lampa.Platform && Lampa.Platform.screen && Lampa.Platform.screen('tv')); } catch (e) { return false; } })();
    var WIDE_MIN = IS_TV ? 600 : 1000;
    var WIDE = '@media (min-width: ' + WIDE_MIN + 'px) and (orientation: landscape)';
    var wideCss = WIDE + '{\n' + [
        // ліве меню Lampa сховане; відкривається лише через «Ще» поверх екрана
        H + '.wrap__left{position:fixed!important;left:0;top:0;bottom:0;z-index:60;background:' + PANEL + '!important;box-shadow:1em 0 3em rgba(0,0,0,.6);margin-left:0!important;width:15em!important;transform:translateX(-105%)!important;transition:transform .2s}',
        H + 'body.menu--open .wrap__left{transform:none!important;visibility:visible!important}',
        H + 'body.menu--open .wrap__content{transform:none!important}',
        // верхня навігація як в онлайн-кінотеатрі
        H + '.head__title,' + H + '.head__menu-icon,' + H + '.head__action.full--screen,' + H + '.ls-hclock__date{display:none!important}',
        H + '.head__actions .head__action{margin-left:.35em!important;margin-right:.35em!important}',
        H + '.kg-nav{display:flex;align-items:center;flex:1 1 auto;min-width:0;margin:0 1em 0 1.2em;overflow:hidden}',
        H + '.kg-nav__logo{display:flex;align-items:center;flex:none;margin-right:.9em;font-family:' + HEAD + ';font-weight:700;font-size:1.05em;letter-spacing:.1em;color:' + Y + '}',
        H + '.kg-nav__logo i{display:block;width:1.7em;height:1.9em;margin-right:.45em;background:url("' + FLAME + '") center/contain no-repeat}',
        H + '.kg-nav__item{flex:none;position:relative;padding:.4em .68em;margin-right:.1em;border-radius:2em;font-size:1em;font-weight:600;color:' + TX2 + ';white-space:nowrap;cursor:pointer}',
        H + '.kg-nav__item.active{color:#fff}',
        H + '.kg-nav__item.active::after{content:"";position:absolute;left:30%;right:30%;bottom:.05em;height:.18em;border-radius:.2em;background:' + Y + '}',
        H + '.kg-nav__item.focus,' + H + '.kg-nav__item:hover{background:' + Y + ';color:' + BG + ';box-shadow:0 0 1.2em ' + YG + '}',
        H + '.kg-nav__item.focus::after{display:none}',
        // меню «Вітрина-мозаїка»: плитка на весь екран
        H + '.kg-mosaic{position:fixed;left:0;top:0;right:0;bottom:0;z-index:300;background:rgba(5,8,15,.94);padding:2.2em 4em 2.6em;box-sizing:border-box;display:flex;flex-direction:column;opacity:0;visibility:hidden;transition:opacity .18s}',
        H + '.kg-mosaic.on{opacity:1;visibility:visible}',
        'html.kg-theme.kg-mosaic-open .wrap__left{visibility:hidden!important}',
        'html.kg-theme.kg-mosaic-open .wrap,html.kg-theme.kg-mosaic-open .head{pointer-events:none!important}',
        H + '.kg-mosaic__head{display:flex;align-items:center;margin-bottom:1.4em;font-family:' + HEAD + ';font-weight:700;font-size:1.3em;letter-spacing:.1em;color:' + Y + '}',
        H + '.kg-mosaic__head i{display:block;width:1.5em;height:1.7em;margin-right:.5em;background:url("' + FLAME + '") center/contain no-repeat}',
        H + '.kg-mosaic__head span{margin-left:auto;font-family:inherit;font-size:.6em;font-weight:400;letter-spacing:0;color:' + TX2 + '}',
        H + '.kg-mosaic__grid{flex:1;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:1fr 1fr .62fr;gap:1em;min-height:0}',
        H + '.kg-tile{position:relative;border-radius:1em;overflow:hidden;background:' + BG2 + ' center/cover no-repeat;color:' + TX + ';display:flex;flex-direction:column;justify-content:flex-end;padding:1em 1.1em;box-sizing:border-box;border:.18em solid transparent;transition:border-color .15s,box-shadow .15s;cursor:pointer}',
        H + '.kg-tile::before{content:"";position:absolute;left:0;right:0;bottom:0;height:75%;background:linear-gradient(180deg,rgba(7,13,24,0),rgba(7,13,24,.92));pointer-events:none}',
        H + '.kg-tile > *{position:relative}',
        H + '.kg-tile--big{grid-row:span 2;grid-column:span 2;padding:1.6em}',
        H + '.kg-tile__ico{position:absolute!important;left:1em;top:1em;width:2.2em;height:2.2em;color:' + Y + '}',
        H + '.kg-tile__ico svg{width:100%;height:100%}',
        H + '.kg-tile__name{font-family:' + HEAD + ';font-weight:700;font-size:1.25em;line-height:1.15}',
        H + '.kg-tile--big .kg-tile__name{font-size:2.1em}',
        H + '.kg-tile__sub{margin-top:.35em;font-size:.9em;color:' + TX2 + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        H + '.kg-tile--big .kg-tile__sub{font-size:1.1em;color:#c9d4ea}',
        H + '.kg-tile--small{flex-direction:row;align-items:center;justify-content:flex-start;padding:.8em 1em}',
        H + '.kg-tile--small::before{display:none}',
        H + '.kg-tile--small[data-act="all"],' + H + '.kg-tile--small[data-act="search"]{grid-column:span 2}',
        H + '.kg-tile--small .kg-tile__ico{position:static!important;width:1.8em;height:1.8em;margin-right:.7em;flex:none}',
        H + '.kg-tile--small .kg-tile__name{font-size:1.05em}',
        H + '.kg-tile.focus{border-color:' + Y + ';box-shadow:0 0 0 .15em ' + Y + ',0 0 2em ' + YG + ';z-index:2}',
        H + '.kg-tile--small.focus{background:' + Y + ';color:' + BG + '}',
        H + '.kg-tile--small.focus .kg-tile__ico{color:' + BG + '}',
        // картка фільму «Афіша з постером»: постер у золотій рамці зліва, розмитий кадр фоном,
        // справа — рядок країн, лого, рейтинг/вік/статус/студії в рядок, тривалість і жанри, 2 рядки опису, кнопки;
        // «Детально» — лише нижче першого екрана
        HC + '.full-start__background{opacity:.55!important;filter:brightness(.5) saturate(1.1)!important;-webkit-mask-image:none!important;mask-image:none!important}',
        HC + '.full-start-new{background:linear-gradient(90deg,rgba(7,13,24,.2),rgba(7,13,24,.75))!important}',
        HC + '.full-start-new__body{align-items:center!important;padding-bottom:1.2em!important}',
        HC + '.full-start-new__left{display:block!important;flex:0 0 22em!important;width:22em!important;margin:0 3em 0 2em!important;perspective:60em}',
        HC + '.full-start-new__left .full-start-new__poster,' + HC + '.full-start-new__left img{border-radius:1em!important;border:.18em solid ' + Y + ';box-shadow:0 0 3em rgba(255,199,44,.35),0 2.5em 4em rgba(0,0,0,.6);transform:rotateY(10deg);transform-origin:left center}',
        HC + '.full-start-new__right{display:flex!important;flex-direction:row;flex-wrap:wrap;align-items:center;align-content:center;column-gap:.7em;row-gap:.6em;padding-left:0!important}',
        HC + '.full-start-new__head,' + HC + '.full-start-new__title,' + HC + '.kg-fdescr,' + HC + '.full-start-new__buttons{flex:0 0 100%;margin:0!important}',
        HC + '.full-start-new__head{order:1;color:' + Y + '!important;letter-spacing:.12em;text-transform:uppercase;font-size:.95em!important;font-family:' + HEAD + '}',
        HC + '.ifx-original-title{display:none!important}',
        HC + '.full-start-new__title{order:2}',
        HC + '.sui-logo-img{width:auto!important;height:auto!important;max-height:13vh!important;max-width:30vw!important}',
        HC + '.sui-rates{order:3;margin:0!important;flex:0 0 auto!important;width:auto!important;display:inline-flex!important;align-items:center}',
        HC + '.full-start-new__rate-line{order:4;margin:0!important;display:flex!important;gap:.5em;flex:0 0 auto!important;width:auto!important}',
        HC + '.full-start__pg,' + HC + '.full-start__status{border-radius:.5em!important}',
        HC + '.sui-studios{order:5;margin:0!important;flex:0 0 auto!important;width:auto!important;opacity:.6;transform:scale(.8);transform-origin:left}',
        HC + '.full-start-new__details{order:6;margin:0!important;padding:0!important;flex:1 1 100%!important}',
        HC + '.full-start-new__details > div{display:flex;flex-direction:row!important;flex-wrap:wrap;align-items:center;gap:.5em}',
        HC + '.full-start-new__details > div > div{display:inline-flex!important;flex-wrap:nowrap;margin:0!important}',
        HC + '.sui-uat{display:none!important}',
        HC + '.kg-fdescr{order:7;max-width:44em;font-size:1.05em;line-height:1.5;color:#d3dcef;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
        HC + '.full-start-new__buttons{order:8;margin-top:.2em!important;flex-wrap:nowrap!important}',
        HC + '.full-start-new__buttons .full-start__button{transform:scale(.86);transform-origin:left center;margin-right:-.9em!important}',
        // жовтою заливкою світиться лише кнопка під фокусом (щоб було видно, де пульт); перша «Онлайн» без фокусу — лише золота рамка
        HC + '.full-start-new__buttons .full-start__button.view--online:not(.focus){border-color:' + Y + '!important;box-shadow:inset 0 0 0 1px ' + Y + '!important}',
        HC + '.full-start-new__reactions{display:none!important}',

        // вогник угорі панелі; у відкритому меню — з написом
        H + 'body.menu--open .wrap__left .menu::before{content:"КАГАНЕЦЬ";display:block;height:3em;margin:.4em .5em 1em;background:url("' + FLAME + '") .9em center/2.6em no-repeat;background-position:.9em center;padding-left:4.1em;line-height:3em;font-family:' + HEAD + ';font-weight:700;font-size:1.05em;letter-spacing:.08em;color:' + Y + '}',

        // банер на головній: великий кадр вибраного фільму, лого, рейтинг, опис
        H + '.activity.kg-hero-on > .activity__body{box-sizing:border-box}',
        // запас під останнім рядом: інакше прокрутка впирається в кінець і нижній ряд обрізаний знизу (особливо на ТВ 1280×720)
        H + '.activity.kg-hero-on > .activity__body > div > .scroll > .scroll__content > .scroll__body{padding-bottom:45vh!important}',
        H + '.activity.kg-hero-on .card__title,' + H + '.activity.kg-hero-on .card__age{display:none!important}',
        H + '.kg-hero{position:absolute;left:0;right:0;height:56vh;z-index:0;pointer-events:none;overflow:hidden}',
        H + '.activity.kg-hero-on > .activity__body{position:relative;z-index:1}',
        H + '.activity:not(.activity--active) .kg-hero{visibility:hidden}',
        H + '.kg-hero__bg{position:absolute;right:0;top:0;width:72%;height:100%;background:center 20%/cover no-repeat;opacity:0;transition:opacity .45s;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 38%),linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(90deg,transparent 0,#000 38%);}',
        H + '.kg-hero__bg.on{opacity:1}',
        H + '.kg-hero__shade{position:absolute;left:0;right:0;bottom:0;height:45%;background:linear-gradient(180deg,rgba(10,18,32,0),' + BG + ')}',
        H + '.kg-hero__info{position:absolute;left:3em;bottom:1.4em;width:44%;color:' + TX + '}',
        H + '.kg-hero__label{display:inline-block;font-family:' + HEAD + ';font-size:.85em;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:' + Y + ';margin-bottom:.45em}',
        H + '.kg-hero__label::before{content:"";display:inline-block;width:1em;height:1em;margin-right:.45em;vertical-align:-.12em;background:url("' + FLAME + '") center/contain no-repeat}',
        H + '.kg-hero__logo{display:block;max-width:70%;max-height:5em;margin-bottom:.5em;filter:drop-shadow(0 .2em .6em rgba(0,0,0,.6))}',
        H + '.kg-hero__title{font-family:' + HEAD + ';font-size:2.4em;font-weight:700;line-height:1.1;margin-bottom:.35em;text-shadow:0 .1em .5em rgba(0,0,0,.6)}',
        H + '.kg-hero__meta{display:flex;flex-wrap:wrap;gap:.5em;align-items:center;margin-bottom:.55em;font-size:1em}',
        H + '.kg-hero__chip{padding:.2em .65em;border-radius:.5em;background:rgba(255,255,255,.1);color:' + TX + '}',
        H + '.kg-hero__chip--r{background:' + Y + ';color:' + BG + ';font-weight:700}',
        H + '.kg-hero__chip--g{background:transparent;border:1px solid rgba(255,199,44,.55);color:' + Y + '}',
        H + '.kg-hero__descr{font-size:1em;line-height:1.45;color:#c9d4ea;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    ].join('\n') + '\n}';

    /* ---------- банер на головній ---------- */
    function wide() { return window.innerWidth >= WIDE_MIN && window.innerWidth > window.innerHeight; }
    function isHome(act) {
        if (!act) return false;
        if (act.classList.contains('kg-svityt')) return true;
        // головна і всі розділи з рядами (Фільми, Серіали, Мультфільми…) — однаковий вигляд з банером
        try { var a = Lampa.Activity.active(); return a && (a.component === 'main' || a.component === 'category') && a.activity && a.activity.render()[0] === act; } catch (e) { return false; }
    }
    function tmdb(path) {
        var key = '';
        try { key = Lampa.Storage.get('interface_mod_new_tmdb_api_key', '') || (Lampa.TMDB && Lampa.TMDB.key ? Lampa.TMDB.key() : ''); } catch (e) { }
        var u = path + (path.indexOf('?') < 0 ? '?' : '&') + 'api_key=' + key;
        try { if (Lampa.TMDB && Lampa.TMDB.api) return Lampa.TMDB.api(u); } catch (e) { }
        return 'https://api.themoviedb.org/3/' + u;
    }
    function img(size, path) {
        var u = 'https://image.tmdb.org/t/p/' + size + path;
        try { if (Lampa.TMDB && Lampa.TMDB.image) u = Lampa.TMDB.image('/t/p/' + size + path); } catch (e) { }
        return u;
    }
    var OWN = 'https://kaganets.pp.ua/tmdb/'; // свій сервер: запасний шлях, коли TMDB недоступний
    var logoCache = {};
    function logo(d, cb) {
        var tv = !!(d.name || d.first_air_date || d.media_type === 'tv'), k = (tv ? 'tv' : 'movie') + d.id;
        if (k in logoCache) return cb(logoCache[k]);
        var q = (tv ? 'tv/' : 'movie/') + d.id + '/images?include_image_language=uk,en,null';
        (function ask(own) {
        var x = new XMLHttpRequest();
        x.open('GET', own ? OWN + 'api/3/' + q + '&api_key=' + Lampa.TMDB.key() : tmdb(q), true);
        x.timeout = 8000;
        x.onload = function () {
            var arr = [], pick = null;
            try { arr = JSON.parse(x.responseText).logos || []; } catch (e) { }
            ['uk', 'en', null].some(function (l) { for (var i = 0; i < arr.length; i++) if (arr[i].iso_639_1 === l) { pick = arr[i]; return true; } return false; });
            if (!arr.length && !own) return ask(true);
            logoCache[k] = pick ? pick.file_path.replace(/\.svg$/, '.png') : '';
            cb(logoCache[k]);
        };
        // збій мережі не запам'ятовуємо: спершу пробуємо свій сервер, а потім — наступного разу
        x.onerror = x.ontimeout = function () { if (own) cb(''); else ask(true); };
        x.send();
        })(false);
    }
    // картинка TMDB: звичайним шляхом, а якщо не вийшло чи мовчить 8 с — через свій сервер
    function loadImg(size, path, done) {
        var pic = new Image(), ways = [img(size, path), OWN + 'img/t/p/' + size + path], wait;
        function next() { clearTimeout(wait); var u = ways.shift(); if (!u) { pic.onerror = pic.onload = null; return; } wait = setTimeout(next, 8000); pic.src = u; }
        pic.onerror = next;
        pic.onload = function () { clearTimeout(wait); pic.onerror = pic.onload = null; done(pic); };
        next();
    }
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function ensureHero(act) {
        var h = act.querySelector(':scope > .kg-hero');
        if (h) return h;
        h = document.createElement('div');
        h.className = 'kg-hero';
        h.innerHTML = '<div class="kg-hero__bg"></div><div class="kg-hero__shade"></div><div class="kg-hero__info"></div>';
        act.insertBefore(h, act.firstChild);
        act.classList.add('kg-hero-on');
        placeHero(act, h);
        // один перерахунок видимості трохи згодом (Layer.update — дорогий на ТВ)
        setTimeout(function () { placeHero(act, h); try { Lampa.Layer.update(); } catch (e) { } }, 300);
        return h;
    }
    // банер займає все, що лишається над першим рядом, щоб ряд з постерами влазив повністю
    function placeHero(act, h) {
        var t = act.getBoundingClientRect().top, ih = window.innerHeight;
        var line = act.querySelector('.items-line'), L = line ? line.offsetHeight : ih * 0.45;
        var pad = Math.max(ih * 0.2, Math.min(ih * 0.44, ih - t - L - ih * 0.015));
        var body = act.querySelector(':scope > .activity__body');
        if (body) body.style.paddingTop = Math.round(pad) + 'px';
        h.style.top = (-t) + 'px';
        h.style.height = Math.round(t + pad) + 'px';
    }
    // жанри TMDB (фільми і серіали)
    var GENRES = { 28: 'Бойовик', 12: 'Пригоди', 16: 'Мультфільм', 35: 'Комедія', 80: 'Кримінал', 99: 'Документальний', 18: 'Драма', 10751: 'Сімейний', 14: 'Фентезі', 36: 'Історичний', 27: 'Жахи', 10402: 'Музика', 9648: 'Детектив', 10749: 'Мелодрама', 878: 'Фантастика', 10770: 'Телефільм', 53: 'Трилер', 10752: 'Військовий', 37: 'Вестерн', 10759: 'Бойовик', 10762: 'Дитячий', 10763: 'Новини', 10764: 'Реаліті', 10765: 'Фантастика', 10766: 'Мильна опера', 10767: 'Ток-шоу', 10768: 'Військовий' };
    var heroTimer = null, heroCur = 0;
    function showHero(act, card) {
        var d = card.card_data;
        if (!d || !d.id || d.gender !== undefined || !(d.backdrop_path || d.poster_path)) return;
        var h = ensureHero(act);
        if (h.__cur === d.id) return;
        h.__cur = heroCur = d.id;
        var line = card.closest('.items-line'), lt = line && line.querySelector('.items-line__title');
        var at = ''; try { at = (Lampa.Activity.active() || {}).title || ''; } catch (e) { }
        var label = (lt ? lt.textContent : at || 'Вогник дня').replace(/^[^A-Za-zА-Яа-яІіЇїЄєҐґ0-9]+/, '').trim() || 'Вогник дня';
        var title = d.title || d.name || d.original_title || d.original_name || '';
        var year = String(d.release_date || d.first_air_date || '').slice(0, 4);
        var tv = !!(d.name || d.first_air_date || d.media_type === 'tv');
        var r = parseFloat(d.vote_average) || 0;
        var info = h.querySelector('.kg-hero__info'), bg = h.querySelector('.kg-hero__bg');
        info.innerHTML = '<div class="kg-hero__label">' + esc(label) + '</div>' +
            '<div class="kg-hero__name"><div class="kg-hero__title">' + esc(title) + '</div></div>' +
            '<div class="kg-hero__meta">' + (r ? '<span class="kg-hero__chip kg-hero__chip--r">★ ' + r.toFixed(1).replace('.', ',') + '</span>' : '') +
            (year ? '<span class="kg-hero__chip">' + year + '</span>' : '') + '<span class="kg-hero__chip">' + (tv ? 'Серіал' : 'Фільм') + '</span>' +
            (d.genre_ids || []).map(function (g) { return GENRES[g]; }).filter(Boolean).slice(0, 2).map(function (g) { return '<span class="kg-hero__chip kg-hero__chip--g">' + g + '</span>'; }).join('') + '</div>' +
            (d.overview && !isRu(d.overview) ? '<div class="kg-hero__descr">' + esc(d.overview) + '</div>' : '');
        bg.classList.remove('on');
        var id = d.id;
        loadImg('w780', d.backdrop_path || d.poster_path, function (pic) { if (heroCur !== id) return; bg.style.backgroundImage = 'url("' + pic.src + '")'; bg.classList.add('on'); });
        logo(d, function (u) {
            if (!u || heroCur !== id) return;
            loadImg('w500', u, function (li) { if (heroCur !== id) return; var n = info.querySelector('.kg-hero__name'); if (n) { n.innerHTML = ''; li.className = 'kg-hero__logo'; li.alt = title; n.appendChild(li); } });
        });
    }
    /* ---------- меню «Вітрина-мозаїка» ---------- */
    var ICO = {
        play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/></svg>',
        movie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
        tv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 3l4 4 4-4"/></svg>',
        kid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 0 5 0"/></svg>',
        heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg>',
        hist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
        torrent: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
        rel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
        search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
        gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
        cat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
        all: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'
    };
    // плитки: [дія, назва, іконка, розмір, запит TMDB для живого кадру]
    var TILES = [
        ['continue', 'Продовжити', 'play', 'big'],
        ['movie', 'Фільми', 'movie', 'mid', 'trending/movie/week'],
        ['tv', 'Серіали', 'tv', 'mid', 'trending/tv/week'],
        ['cartoon', 'Мультфільми', 'kid', 'mid', 'discover/movie?with_genres=16&sort_by=popularity.desc'],
        ['relise', 'Релізи', 'rel', 'mid', 'movie/now_playing'],
        ['catalog', 'Каталог', 'cat', 'mid', 'movie/top_rated'],
        ['history', 'Історія', 'hist', 'mid', 'hist'],
        ['all', 'Усі розділи', 'all', 'small'],
        ['search', 'Пошук', 'search', 'small'],
        ['settings', 'Налаштування', 'gear', 'small']
    ];
    var mosEl = null, mosOpen = false, mosLast = null, allowMenu = false, bgCache = {};
    function lampaList(type) { try { return (Lampa.Favorite.get({ type: type }) || []).filter(function (c) { return c && c.id; }); } catch (e) { return []; } }
    function cardName(c) { return c.title || c.name || c.original_title || c.original_name || ''; }
    function setBg(tile, path) { if (path) tile.style.backgroundImage = 'url("' + img('w780', path) + '")'; }
    // кожна плитка мозаїки — з іншим фільмом (раніше «Фільми» і «Релізи» часто показували одне й те саме)
    var tileUsed = {};
    // опис російською (TMDB підставляє, коли немає українського) — не показуємо
    function isRu(t) { t = String(t || ''); return /[ыэъё]/i.test(t) && !/[іїєґ]/i.test(t); }
    function tmdbFirst(q, cb) {
        var pick = function (list) {
            var c = (list || []).filter(function (x) { return !tileUsed[x.id]; })[0] || (list || [])[0] || null;
            if (c) tileUsed[c.id] = 1;
            cb(c);
        };
        if (bgCache[q] !== undefined) return pick(bgCache[q]);
        var x = new XMLHttpRequest();
        x.open('GET', tmdb(q + (q.indexOf('?') < 0 ? '?' : '&') + 'language=uk'), true);
        x.timeout = 8000;
        x.onload = function () { var r = []; try { r = (JSON.parse(x.responseText).results || []).filter(function (c) { return c.backdrop_path; }); } catch (e) { } bgCache[q] = r; pick(r); };
        x.onerror = x.ontimeout = function () { cb(null); };
        x.send();
    }
    function fillTile(tile, t) {
        var sub = tile.querySelector('.kg-tile__sub');
        if (t[0] === 'continue') {
            var h = lampaList('history')[0];
            if (h) { setBg(tile, h.backdrop_path || h.poster_path); sub.textContent = cardName(h); tile.__card = h; }
            else {
                sub.textContent = 'Популярне сьогодні';
                tmdbFirst('trending/all/day', function (c) { if (!c) return; setBg(tile, c.backdrop_path); sub.textContent = cardName(c); tile.__card = c; });
            }
            return;
        }
        if (t[4] === 'fav' || t[4] === 'hist') {
            var l = lampaList(t[4] === 'fav' ? 'book' : 'history');
            if (t[4] === 'fav' && !l.length) l = lampaList('like');
            if (l.length) { setBg(tile, (l[t[4] === 'hist' ? 1 : 0] || l[0]).backdrop_path); sub.textContent = l.length + ' ' + (t[4] === 'fav' ? 'збережено' : 'переглянуто'); }
            else sub.textContent = t[4] === 'fav' ? 'поки порожньо' : 'ще нічого';
            return;
        }
        if (t[4]) tmdbFirst(t[4], function (c) { if (!c) return; setBg(tile, c.backdrop_path); sub.textContent = cardName(c); });
    }
    function buildMosaic() {
        if (mosEl) return mosEl;
        mosEl = document.createElement('div');
        mosEl.className = 'kg-mosaic';
        mosEl.innerHTML = '<div class="kg-mosaic__head"><i></i>КАГАНЕЦЬ<span>OK — відкрити · ще раз вліво — бокове меню · Назад — закрити</span></div><div class="kg-mosaic__grid"></div>';
        var grid = mosEl.querySelector('.kg-mosaic__grid');
        TILES.forEach(function (t) {
            if (['continue', 'search', 'all'].indexOf(t[0]) < 0 && !menuItem(t[0])) return;
            var d = document.createElement('div');
            d.className = 'kg-tile kg-tile--' + t[3] + ' selector';
            d.setAttribute('data-act', t[0]);
            d.innerHTML = '<div class="kg-tile__ico">' + ICO[t[2]] + '</div><div class="kg-tile__name">' + t[1] + '</div>' + (t[3] !== 'small' ? '<div class="kg-tile__sub"></div>' : '');
            d.__t = t;
            var go = function () { mosAct(d); };
            d.addEventListener('hover:enter', go);
            d.addEventListener('click', go);
            d.addEventListener('hover:focus', function () { mosLast = d; });
            grid.appendChild(d);
        });
        document.body.appendChild(mosEl);
        return mosEl;
    }
    function mosClose(toContent) {
        if (!mosEl) return;
        mosOpen = false;
        mosEl.classList.remove('on');
        document.documentElement.classList.remove('kg-mosaic-open');
        if (toContent !== false) { try { Lampa.Controller.toggle('content'); } catch (e) { } }
    }
    function mosShow() {
        buildMosaic();
        tileUsed = {};
        [].forEach.call(mosEl.querySelectorAll('.kg-tile'), function (d) { if (d.__t[3] !== 'small') fillTile(d, d.__t); });
        document.body.classList.remove('menu--open');
        document.documentElement.classList.add('kg-mosaic-open');
        mosEl.classList.add('on');
        mosOpen = true;
        // поки мозаїка відкрита, решта екрана не реагує на вказівник (Magic Remote) і не бере фокус
        document.documentElement.classList.add('kg-mosaic-open');
        var C = Lampa.Controller;
        C.add('kg_mosaic', {
            toggle: function () {
                var grid = mosEl.querySelector('.kg-mosaic__grid');
                C.collectionSet(grid);
                C.collectionFocus(mosLast && grid.contains(mosLast) ? mosLast : grid.querySelector('.kg-tile'), grid);
            },
            up: function () { if (Navigator.canmove('up')) Navigator.move('up'); },
            down: function () { if (Navigator.canmove('down')) Navigator.move('down'); },
            // з лівої плитки ще раз вліво — звичайне бокове меню Lampa
            left: function () { if (Navigator.canmove('left')) Navigator.move('left'); else openSideMenu(); },
            right: function () { if (Navigator.canmove('right')) Navigator.move('right'); else mosClose(); },
            back: function () { mosClose(); }
        });
        C.toggle('kg_mosaic');
    }
    function openSideMenu() { mosClose(false); allowMenu = true; try { Lampa.Controller.toggle('menu'); } catch (e) { } allowMenu = false; }
    function mosAct(d) {
        var a = d.getAttribute('data-act');
        if (a === 'all') return openSideMenu();
        if (a === 'continue') {
            var c = d.__card;
            mosClose();
            if (c) Lampa.Activity.push({ url: '', component: 'full', id: c.id, method: (c.name || c.first_air_date || c.media_type === 'tv') ? 'tv' : 'movie', card: c, source: c.source || 'tmdb' });
            return;
        }
        if (a === 'search') {
            mosClose();
            var b = document.querySelector('.head .open--search');
            try { if (b) $(b).trigger('hover:enter'); else if (Lampa.Search && Lampa.Search.open) Lampa.Search.open(); } catch (e) { }
            return;
        }
        var mi = menuItem(a);
        mosClose();
        if (!mi) return;
        if (TABS.some(function (t) { return t[0] === a; })) { setActive(a); navPending = a; }
        try { $(mi).trigger('hover:enter'); } catch (e) { }
    }
    function mosaicInit() {
        // стрілка вліво з краю ряду — мозаїка; у мозаїці ще раз вліво з лівої плитки — бокове меню Lampa
        try {
            Lampa.Controller.listener.follow('toggle', function (e) {
                if (!e || e.name !== 'menu' || allowMenu || mosOpen || !wide()) return;
                setTimeout(function () { try { if (Lampa.Controller.enabled().name === 'menu' && !mosOpen) mosShow(); } catch (x) { } }, 30);
            });
        } catch (e) { }
    }
    /* ---------- верхня навігація ---------- */
    var TABS = [['main', 'Головна'], ['movie', 'Фільми'], ['tv', 'Серіали'], ['cartoon', 'Мультфільми'], ['favorite', 'Вибране'], ['more', 'Усе ▦']];
    if (/sui-style-netflix/.test(ROOT)) TABS.splice(3, 1, ['netflix', 'Netflix']); // стиль Netflix — це окрема сторінка; стає на місце «Мультфільмів» (вони є в «Усе»), бо всі вкладки не вміщаються
    var navEl = null, navCur = 'main', navPending = null;
    function menuItem(act) { return document.querySelector('.menu .menu__item[data-action="' + act + '"]'); }
    function setActive(id) {
        navCur = id;
        if (!navEl) return;
        [].forEach.call(navEl.querySelectorAll('.kg-nav__item'), function (e) { e.classList.toggle('active', e.getAttribute('data-id') === id); });
    }
    function openMenu() { try { mosShow(); } catch (e) { } }
    function buildNav() {
        if (navEl && document.body.contains(navEl)) return true;
        var body = document.querySelector('.head__body'), acts = body && body.querySelector('.head__actions');
        if (!acts || !document.querySelector('.menu .menu__item')) return false;
        navEl = document.createElement('div');
        navEl.className = 'kg-nav';
        navEl.innerHTML = '<div class="kg-nav__logo"><i></i>КАГАНЕЦЬ</div>' + TABS.filter(function (t) { return t[0] === 'more' || t[0] === 'netflix' || menuItem(t[0]); }).map(function (t) {
            return '<div class="kg-nav__item selector" data-id="' + t[0] + '">' + t[1] + '</div>';
        }).join('');
        body.insertBefore(navEl, acts);
        [].forEach.call(navEl.querySelectorAll('.kg-nav__item'), function (el) {
            var go = function () {
                var id = el.getAttribute('data-id');
                if (id === 'more') return openMenu();
                var mi = menuItem(id);
                // пункт Netflix плагін додає в меню пізніше за нас — тоді відкриваємо сторінку самі
                if (!mi && id === 'netflix') { try { if (Lampa.Component.get('netflix')) { setActive(id); Lampa.Activity.push({ url: '', title: 'Netflix', component: 'netflix', page: 1 }); } } catch (e) { } return; }
                if (!mi) return;
                setActive(id);
                navPending = id;
                try { $(mi).trigger('hover:enter'); } catch (e) { }
            };
            el.addEventListener('hover:enter', go);
            el.addEventListener('click', go);
        });
        setActive(navCur);
        return true;
    }
    // Вкладки — звичайні елементи шапки (.selector), тому пульт водить по них сама Lampa:
    // вгору з рядів — у шапку, вліво/вправо — по вкладках та іконках, вниз — назад до рядів.
    // Жодних підмін керування Lampa (так безпечніше для пультів і приставок).
    function navInit() {
        // ліва кнопка з шапки: з крайньої лівої іконки — у навігацію
        Lampa.Listener.follow('activity', function (e) {
            if (e.type !== 'start' || !e.object) return;
            var o = e.object, id = '';
            if (navPending) { id = navPending; navPending = null; }
            else if (o.source === 'kgsv' || o.component === 'main') id = 'main';
            else if (o.component === 'category' && (o.url === 'movie' || o.url === 'tv') && !o.genres) id = o.url;
            else if (o.component === 'netflix') id = 'netflix';
            else if (o.component === 'bookmarks' || o.component === 'favorite') id = 'favorite';
            else if (o.component === 'full' || o.component === 'actor' || o.component === 'person') return;   // картка фільму — вкладка лишається
            setActive(id);
        });
        var t = setInterval(function () { if (buildNav()) clearInterval(t); }, 500);
    }

    /* Після перезапуску Lampa відкривається одразу на тій самій картці, і в історії немає головної: «Назад» пропонує вихід.
     * Підкладаємо головну під першу сторінку — тоді «Назад» веде на неї, а вихід пропонується вже звідти */
    function homeUnder() {
        try {
            var list = Lampa.Activity.all(), first = list[0];
            if (!window.appready || !first || !first.activity || first.source === 'kgsv' && first.kg_sv_home || first.component === 'main') return;
            // стартовою сторінкою навмисно вибрано «Вибране», «Історію» чи «Мої торенти»
            if (first.component !== 'full' && /^(favorite|mytorrents)/.test(Lampa.Storage.field('start_page') || '')) return;
            var own = Lampa.Storage.get('suix_svityt_main', true);
            if (own !== false && own !== 'false' && Lampa.Api.sources.kgsv) list.unshift({ url: '', title: '🔥 Каганець світить', component: 'category', source: 'kgsv', page: 1, kg_sv_home: true });
            else list.unshift({ url: '', title: Lampa.Lang.translate('title_main'), component: 'main', source: Lampa.Storage.field('source'), page: 1 });
        } catch (e) { }
    }
    function homeUnderInit() {
        Lampa.Listener.follow('activity', function (e) { if (e.type === 'start') setTimeout(homeUnder, 0); });
        // тема могла завантажитися вже після відкриття картки
        var n = 0, t = setInterval(function () { homeUnder(); if (++n > 40) clearInterval(t); }, 500);
    }

    /* опис фільму на першому екрані картки (2 рядки), бо «Детально» тепер нижче */
    function cardDescrInit() {
        try {
            Lampa.Listener.follow('full', function (e) {
                if (e.type !== 'complite' || !wide() || /kg-styled/.test(ROOT)) return; // картку малює вибраний стиль
                setTimeout(function () {
                    try {
                        var root = e.object && e.object.activity ? e.object.activity.render()[0] : document.querySelector('.activity--active');
                        var r = root && root.querySelector('.full-start-new__right');
                        if (!r || r.querySelector('.kg-fdescr')) return;
                        var m = (e.data && e.data.movie) || {};
                        var txt = m.overview || ((root.querySelector('.full-descr__text') || {}).textContent || '');
                        if (!txt || isRu(txt)) return;
                        var x = document.createElement('div');
                        x.className = 'kg-fdescr';
                        x.textContent = txt;
                        var t = r.querySelector('.full-start-new__title');
                        if (t && t.nextSibling) r.insertBefore(x, t.nextSibling); else r.appendChild(x);
                    } catch (er) { }
                }, 50);
            });
        } catch (e) { }
    }

    function heroInit() {
        document.addEventListener('hover:focus', function (e) {
            var c = e.target;
            if (!c || !c.classList || !c.classList.contains('card') || !wide()) return;
            var act = c.closest('.activity');
            if (!isHome(act)) return;
            clearTimeout(heroTimer);
            heroTimer = setTimeout(function () { showHero(act, c); }, heroCur ? 400 : 0);
        }, true);
        window.addEventListener('resize', function () {
            [].forEach.call(document.querySelectorAll('.kg-hero'), function (h) { if (h.parentNode) placeHero(h.parentNode, h); });
        });
    }

    function inject() {
        if (document.getElementById('kg-theme-css')) return;
        var st = document.createElement('style');
        st.id = 'kg-theme-css';
        st.textContent = css + '\n' + wideCss;
        if (MATRIX) st.textContent = st.textContent.replace(/255,199,44/g, '0,255,102').replace(/rgba\((10,18,32|7,13,24)/g, 'rgba(1,5,3');
        (document.head || document.documentElement).appendChild(st);
        // шрифт теми (кирилиця): Montserrat
        try {
            if (!document.getElementById('kg-theme-font')) {
                var l = document.createElement('link');
                l.id = 'kg-theme-font'; l.rel = 'stylesheet';
                l.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap';
                document.head.appendChild(l);
            }
        } catch (e) { }
    }
    inject();
    heroInit();
    var w = setInterval(function () { if (window.Lampa && Lampa.Listener) { clearInterval(w); try { homeUnderInit(); } catch (e) { } if (wide()) { try { navInit(); } catch (e) { } try { mosaicInit(); } catch (e) { } try { cardDescrInit(); } catch (e) { } } } }, 300);
})();
