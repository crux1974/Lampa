/*!
 * Джерела трансляції для Lampa / Lampac
 * Одна кнопка у плеєрі відкриває спільне меню вузлів (CDN), згрупованих за провайдером
 * і відсортованих за якістю та мовою аудіодоріжки.
 *
 * Встановлення: Налаштування → Розширення → Додати плагін → URL до цього файлу.
 *
 * Звідки беруться вузли:
 *   1. Lampa.Player.play({ url: ..., quality: {...} })      — наявні якості, автоматично;
 *      якості всередині HLS або DASH потоку теж потрапляють у меню самі;
 *   2. Lampa.Player.play({ url: ..., stream_nodes: [...] }) — готовий список StreamNode;
 *   3. StreamNodes.register(джерело)                        — будь-яка реалізація MediaSourceInterface:
 *        StreamNodes.register(new StreamNodes.JsonMediaSource({ name: 'Мій каталог', url: '/nodes.json' }));
 *        StreamNodes.register(new StreamNodes.M3u8MediaSource({ name: 'Мій CDN', url: '/master.m3u8' }));
 *        StreamNodes.register(new StreamNodes.XmlMediaSource({ name: 'Мій сервер', url: '/nodes.xml' }));
 *      url може бути функцією: function (playData) { return '/nodes.json?id=' + playData.card.id; }
 */
(function () {
    'use strict';

    if (window.lampa_stream_nodes_plugin) return;
    window.lampa_stream_nodes_plugin = true;

    var VERSION = '1.1.0';
    var CONTROLLER = 'stream_nodes';
    var LOAD_TIMEOUT = 10000; // мс на відповідь одного джерела

    /* ------------------------------------------------------------------ */
    /*  Тексти                                                             */
    /* ------------------------------------------------------------------ */

    var UA = {
        button:       'Джерела',
        title:        'Джерела трансляції',
        current:      'Поточний потік',
        no_provider:  'Без назви',
        auto:         'Авто',
        playing:      'Відтворюється',
        failed:       'Не відповідає',
        mbps:         '{n} Мбіт/с',
        hint_ok:      'Увімкнути',
        hint_back:    'Закрити',
        close:        'Закрити меню',
        switched:     'Увімкнено: {name}',
        node_failed:  'Вузол «{name}» не відповідає. Виберіть інше джерело'
    };

    function t(key, vars) {
        var text = UA[key] || key;
        for (var name in vars || {}) text = text.replace('{' + name + '}', function () { return vars[name]; });
        return text;
    }

    /* ------------------------------------------------------------------ */
    /*  Допоміжні функції                                                  */
    /* ------------------------------------------------------------------ */

    function str(value) {
        return value === null || value === undefined ? '' : String(value).replace(/^\s+|\s+$/g, '');
    }

    function plain(value) {
        return str(str(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' '));
    }

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text; // лише текст: дані джерел не можуть вставити HTML
        return node;
    }

    function icon(cls, markup) {
        var node = el('span', cls);
        node.innerHTML = markup; // тільки вбудовані в плагін іконки
        return node;
    }

    function absUrl(url, base) {
        url = str(url);
        if (!url) return '';
        try { return new URL(url, new URL(base || '', location.href).href).href; } catch (e) { return url; }
    }

    /* Дозволяємо тільки медіапосилання, а не javascript: чи data: */
    function isPlayable(url) {
        return /^(https?|file|blob):/i.test(url);
    }

    function hostOf(url) {
        var m = absUrl(url).match(/^[a-z]+:\/\/([^\/?#]+)/i);
        return m ? m[1].replace(/^[^@]*@/, '').replace(/^www\./i, '') : '';
    }

    function formatOf(url) {
        var m = str(url).split(/[?#]/)[0].match(/\.(m3u8|mpd|mp4|mkv|webm|ts|avi|mov)$/i);
        if (!m) return '';
        var ext = m[1].toLowerCase();
        return ext === 'm3u8' ? 'HLS' : ext === 'mpd' ? 'DASH' : ext.toUpperCase();
    }

    function sameUrl(a, b) {
        function norm(url) { return absUrl(url).replace('&preload', '&play'); }
        return !!a && !!b && norm(a) === norm(b);
    }

    /* ------------------------------------------------------------------ */
    /*  Модель даних                                                       */
    /* ------------------------------------------------------------------ */

    /**
     * Вузол трансляції
     * @param {string} id           унікальний ідентифікатор
     * @param {string} providerName назва провайдера, за нею групується меню
     * @param {string} label        назва вузла для користувача
     * @param {string} streamUrl    посилання на потік
     * @param {string} resolution   якість: «2160p», «4K», «1920x1080»
     * @param {string} audioTrack   мова доріжки: «UA» або кілька через кому «UA, EN»
     */
    function StreamNode(id, providerName, label, streamUrl, resolution, audioTrack) {
        this.id = str(id);
        this.providerName = plain(providerName) || t('no_provider');
        this.label = plain(label);
        this.streamUrl = str(streamUrl);
        this.resolution = str(resolution);
        this.audioTrack = plain(audioTrack);
        if (Object.freeze) Object.freeze(this);
    }

    /* Створює вузол зі звичайного об'єкта; null — якщо посилання непридатне */
    function toNode(raw, defaults) {
        if (!raw || typeof raw !== 'object') return null;
        defaults = defaults || {};

        var url = absUrl(raw.streamUrl, defaults.base);
        if (!isPlayable(url)) return null;

        var provider = raw.providerName || defaults.providerName || hostOf(url);
        var audio = Array.isArray(raw.audioTrack) ? raw.audioTrack.join(', ') : raw.audioTrack;

        return new StreamNode(raw.id || provider + '|' + url, provider, raw.label || formatOf(url), url, raw.resolution, audio);
    }

    function toNodes(list, defaults) {
        var out = [];
        for (var i = 0; i < (list || []).length; i++) {
            var node = toNode(list[i], defaults);
            if (node) out.push(node);
        }
        return out;
    }

    /* ------------------------------------------------------------------ */
    /*  Якість і мова                                                      */
    /* ------------------------------------------------------------------ */

    /* Числова якість для сортування: «4K» → 2160, «1920x800» → 1080 */
    function resolutionRank(value) {
        var s = str(value).toLowerCase();
        var size = s.match(/(\d{3,5})\s*[x×х]\s*(\d{3,5})/);

        if (size) {
            // широкоекранне відео має меншу висоту, тому клас визначає ширина
            var w = +size[1], h = +size[2];
            var byWidth = w >= 3200 ? 2160 : w >= 2300 ? 1440 : w >= 1800 ? 1080 : w >= 1200 ? 720 : 0;
            return Math.max(byWidth, h);
        }

        if (/8k/.test(s)) return 4320;
        if (/4k|uhd/.test(s)) return 2160;
        if (/2k|qhd/.test(s)) return 1440;

        var num = s.match(/\d{3,4}/);
        if (num) return +num[0];

        if (/fhd|full/.test(s)) return 1080;
        if (/hd/.test(s)) return 720;
        if (/sd/.test(s)) return 480;
        return 0;
    }

    function resolutionText(value) {
        var rank = resolutionRank(value);
        if (rank >= 4320) return '8K';
        if (rank >= 2160) return '4K';
        if (rank >= 1440) return '2K';
        if (rank >= 1080) return 'FHD';
        if (rank >= 720) return 'HD';
        return rank ? rank + 'p' : t('auto');
    }

    var AUDIO_ORDER = ['UA', 'EN', 'PL']; // той самий порядок, що й на постерах

    var AUDIO_ALIAS = {
        uk: 'UA', ua: 'UA', ukr: 'UA', ukrainian: 'UA', 'українська': 'UA', 'укр': 'UA',
        en: 'EN', eng: 'EN', english: 'EN', 'англійська': 'EN', 'англ': 'EN',
        pl: 'PL', pol: 'PL', polish: 'PL', polski: 'PL', 'польська': 'PL'
    };

    function audioList(value) {
        var out = [];
        str(value).split(/[,;|\/+]/).forEach(function (part) {
            part = str(part);
            if (!part) return;
            // «uk-UA» і «en_US» — це мова з регіоном
            var key = part.toLowerCase().replace(/^([a-z]{2,3})[-_][a-z0-9]{2,4}$/, '$1');
            var name = AUDIO_ALIAS[key] || (part.length <= 3 ? part.toUpperCase() : part);
            if (out.indexOf(name) < 0) out.push(name);
        });
        return out.sort(function (a, b) { return audioRank(a) - audioRank(b); });
    }

    function audioRank(name) {
        var i = AUDIO_ORDER.indexOf(name);
        return i < 0 ? AUDIO_ORDER.length : i;
    }

    function compareText(a, b) {
        try { return a.localeCompare(b, 'uk', { numeric: true, sensitivity: 'base' }); }
        catch (e) { return a < b ? -1 : a > b ? 1 : 0; }
    }

    /* Спершу краща якість, потім мова (UA, EN, PL, інші, без мови), потім назва */
    function compareNodes(a, b) {
        var res = resolutionRank(b.resolution) - resolutionRank(a.resolution);
        if (res) return res;

        var la = audioList(a.audioTrack), lb = audioList(b.audioTrack);
        if (!la.length || !lb.length) {
            if (la.length !== lb.length) return la.length ? -1 : 1;
        } else {
            var lang = audioRank(la[0]) - audioRank(lb[0]) || compareText(la[0], lb[0]) || lb.length - la.length;
            if (lang) return lang;
        }
        return compareText(a.label, b.label);
    }

    /**
     * Групування за providerName і сортування всередині груп
     * @param {StreamNode[]} nodes
     * @returns {{name: string, nodes: StreamNode[]}[]}
     */
    function groupNodes(nodes) {
        var index = {}, groups = [];

        nodes.forEach(function (node) {
            var key = '$' + node.providerName.toLowerCase();
            if (!index[key]) {
                index[key] = { name: node.providerName, nodes: [] };
                groups.push(index[key]);
            }
            index[key].nodes.push(node);
        });

        groups.sort(function (a, b) { return compareText(a.name, b.name); });
        groups.forEach(function (group) { group.nodes.sort(compareNodes); });
        return groups;
    }

    /* ------------------------------------------------------------------ */
    /*  Розбір форматів JSON, M3U8, XML                                    */
    /* ------------------------------------------------------------------ */

    /* [ {...}, {...} ] або { "providerName": "...", "nodes": [ {...} ] } */
    function parseJson(text, defaults) {
        var json = typeof text === 'string' ? JSON.parse(text) : text;
        if (Array.isArray(json)) return toNodes(json, defaults);
        if (!json || !Array.isArray(json.nodes)) throw new Error('JSON: немає масиву nodes');
        return toNodes(json.nodes, { base: defaults.base, providerName: json.providerName || defaults.providerName });
    }

    /* Атрибути рядка M3U8: KEY=value, KEY="value" */
    function m3uAttrs(line) {
        var out = {}, rx = /([A-Za-z0-9-]+)=("([^"]*)"|[^",\s]+)/g, m;
        while ((m = rx.exec(line))) out[m[1].toLowerCase()] = m[3] !== undefined ? m[3] : m[2];
        return out;
    }

    /* Майстер-плейлист HLS або звичайний список #EXTINF */
    function parseM3u8(text, defaults) {
        text = str(text).replace(/^\uFEFF/, '');
        if (text.indexOf('#EXTM3U') !== 0) throw new Error('M3U8: немає заголовка #EXTM3U');

        // медіаплейлист одного потоку: це сегменти, а не перелік вузлів
        if (/#EXT-X-TARGETDURATION/i.test(text)) return toNodes([{ streamUrl: defaults.base }], defaults);

        var raw = [], audio = {}, pending = null, split = null;

        text.split(/\r?\n/).forEach(function (line) {
            line = str(line);
            if (!line) return;
            var a;

            if (/^#EXT-X-MEDIA:/i.test(line)) {
                a = m3uAttrs(line);
                if (a.type !== 'AUDIO') return;
                var group = audio[a['group-id']] || (audio[a['group-id']] = { langs: [], external: false });
                if (a.language || a.name) group.langs.push(a.language || a.name);
                if (a.uri) group.external = true;
            } else if (/^#EXT-X-STREAM-INF:/i.test(line)) {
                a = m3uAttrs(line);
                pending = { resolution: a.resolution, label: a.name, group: a.audio };
            } else if (/^#EXTINF:/i.test(line)) {
                a = m3uAttrs(line);
                pending = {
                    id: a['tvg-id'],
                    providerName: a['group-title'],
                    resolution: a.resolution,
                    audioTrack: a['audio-track'] || a['tvg-language'],
                    label: line.replace(/^.*",/, '').replace(/^#EXTINF:[^,]*,/i, '')
                };
            } else if (line.charAt(0) !== '#') {
                pending = pending || {};
                pending.streamUrl = line;
                raw.push(pending);
                pending = null;
            }
        });

        var nodes = [];
        raw.forEach(function (item) {
            var group = item.group && audio[item.group];
            if (group) item.audioTrack = group.langs.join(', ');

            // звук лежить окремо від відео: варіант сам по собі був би німим, тому беремо майстер цілком
            if (group && group.external) {
                if (!split) split = { streamUrl: defaults.base, label: 'HLS', resolution: item.resolution, audioTrack: item.audioTrack };
                else if (resolutionRank(item.resolution) > resolutionRank(split.resolution)) split.resolution = item.resolution;
                return;
            }
            nodes.push(item);
        });
        if (split) nodes.push(split);

        return toNodes(nodes, defaults);
    }

    /* <nodes providerName="..."><node id="" resolution="" audioTrack=""><label/><streamUrl/></node></nodes> */
    function parseXml(text, defaults) {
        var doc = typeof text === 'string' ? new DOMParser().parseFromString(text, 'application/xml') : text;
        if (!doc || !doc.documentElement || doc.getElementsByTagName('parsererror').length) throw new Error('XML: документ пошкоджено');

        function field(node, name) {
            if (node.hasAttribute(name)) return node.getAttribute(name);
            var child = node.getElementsByTagName(name)[0];
            return child ? child.textContent : '';
        }

        var raw = [], list = doc.getElementsByTagName('node');
        for (var i = 0; i < list.length; i++) {
            var item = {};
            ['id', 'providerName', 'label', 'streamUrl', 'resolution', 'audioTrack'].forEach(function (name) {
                item[name] = field(list[i], name);
            });
            raw.push(item);
        }

        return toNodes(raw, {
            base: defaults.base,
            providerName: doc.documentElement.getAttribute('providerName') || defaults.providerName
        });
    }

    /* ------------------------------------------------------------------ */
    /*  Джерела: MediaSourceInterface та реалізації                         */
    /* ------------------------------------------------------------------ */

    /**
     * Абстрактний інтерфейс джерела медіа.
     * Реалізація повинна мати метод load(playData, done, fail):
     *   playData — об'єкт, переданий у Lampa.Player.play;
     *   done(StreamNode[]) — успіх, fail(Error) — помилка.
     */
    function MediaSourceInterface(name) {
        this.name = str(name);
    }

    MediaSourceInterface.prototype.load = function () {
        throw new Error('MediaSourceInterface: метод load() не реалізовано');
    };

    function extend(Child) {
        Child.prototype = Object.create(MediaSourceInterface.prototype);
        Child.prototype.constructor = Child;
        return Child;
    }

    /* Спільна логіка джерел, що читають файл за адресою */
    function remoteSource(parser) {
        var Source = extend(function (options) {
            options = options || {};
            MediaSourceInterface.call(this, options.name);
            this.url = options.url;
        });

        Source.prototype.load = function (playData, done, fail) {
            var url = absUrl(typeof this.url === 'function' ? this.url(playData) : this.url);
            if (!url) return done([]);

            var defaults = { base: url, providerName: this.name };
            var xhr = new XMLHttpRequest();
            xhr.open('GET', url, true);
            xhr.timeout = LOAD_TIMEOUT;
            xhr.onload = function () {
                if (xhr.status && (xhr.status < 200 || xhr.status >= 300)) return fail(new Error('HTTP ' + xhr.status));
                var nodes;
                try { nodes = parser(xhr.responseText, defaults); } catch (e) { return fail(e); }
                done(nodes);
            };
            xhr.onerror = function () { fail(new Error('немає з\'єднання')); };
            xhr.ontimeout = function () { fail(new Error('час очікування вичерпано')); };
            xhr.send();
        };

        return Source;
    }

    var JsonMediaSource = remoteSource(parseJson);
    var M3u8MediaSource = remoteSource(parseM3u8);
    var XmlMediaSource = remoteSource(parseXml);

    /* Назва групи для потоку, який уже грає: балансер із даних картки або адреса сервера */
    function currentProvider(playData) {
        if (playData.providerName) return playData.providerName;

        var activity = Lampa.Activity && Lampa.Activity.active ? Lampa.Activity.active() : null;
        var card = playData.card || (activity && activity.movie);
        var title = plain(playData.title);

        // у фільмів онлайн-джерела пишуть у title свою назву («Uaflix»), у серіалів там номер серії
        if (card && card.title && !card.name && title && title !== plain(card.title)) return title;
        return hostOf(playData.url);
    }

    /* Вузли, які вже є в даних відтворення: stream_nodes і quality */
    var PlayDataMediaSource = extend(function () {
        MediaSourceInterface.call(this, 'Дані плеєра');
    });

    PlayDataMediaSource.prototype.load = function (playData, done) {
        var nodes = toNodes(playData.stream_nodes);
        var quality = playData.quality;

        if (quality && typeof quality === 'object') {
            for (var name in quality) {
                var item = quality[name];
                var url = item && typeof item === 'object' ? item.url : item;
                if (typeof url !== 'string') continue; // посилання видається лише за запитом — лишаємо рідній кнопці

                var node = toNode({
                    streamUrl: url,
                    label: item && typeof item === 'object' ? item.label : '',
                    resolution: name,
                    audioTrack: playData.audioTrack
                }, { providerName: currentProvider(playData) });
                if (node) nodes.push(node);
            }
        }
        done(nodes);
    };

    /* Чи всі якості з рідної кнопки Lampa потрапили в меню */
    function qualityCovered(playData) {
        var quality = playData && playData.quality;
        if (!quality || typeof quality !== 'object') return false;
        var names = Object.keys(quality);
        return names.length > 0 && names.every(function (name) {
            var item = quality[name];
            var url = item && typeof item === 'object' ? item.url : item;
            return typeof url === 'string' && isPlayable(absUrl(url));
        });
    }

    var sources = [new PlayDataMediaSource()];

    function register(source) {
        if (!source || typeof source.load !== 'function') throw new Error('StreamNodes: джерело має реалізувати MediaSourceInterface');
        if (sources.indexOf(source) < 0) sources.push(source);
        if (session) loadSource(session, source);
        return source;
    }

    function unregister(source) {
        var i = sources.indexOf(source);
        if (i > 0) sources.splice(i, 1);
    }

    /* ------------------------------------------------------------------ */
    /*  Сеанс відтворення                                                  */
    /* ------------------------------------------------------------------ */

    var session = null;

    function startSession(data) {
        endSession();
        if (!data || data.iptv || !data.url) return;

        session = { data: data, nodes: [], activeId: '', failed: {}, resume: 0, levels: {}, parent: null };
        var own = session;
        sources.slice().forEach(function (source) {
            if (session === own) loadSource(own, source);
        });
    }

    function endSession() {
        session = null;
        menu.destroy();
        renderButton();
    }

    function loadSource(own, source) {
        var finished = false;

        function finish(nodes) {
            if (finished) return;
            finished = true;
            if (session === own) addNodes(own, nodes || []);
        }

        function fail(error) {
            if (!finished) console.log('StreamNodes', source.name, 'помилка:', error && error.message || error);
            finish([]);
        }

        try { source.load(own.data, finish, fail); } catch (e) { fail(e); }
    }

    function addNodes(own, nodes) {
        var added = false;

        nodes.forEach(function (node) {
            // той самий потік того самого провайдера не показуємо двічі
            for (var i = 0; i < own.nodes.length; i++) {
                if (own.nodes[i].id === node.id) return;
                if (own.nodes[i].providerName === node.providerName && sameUrl(own.nodes[i].streamUrl, node.streamUrl)) return;
            }
            own.nodes.push(node);
            added = true;
        });
        if (!added) return;

        ensureCurrent(own);
        renderButton();
        menu.refresh();
    }

    /* Якості всередині HLS або DASH потоку Lampa повідомляє окремою подією вже після старту */
    function onLevels(e) {
        var own = session;
        if (!own || !e) return;

        var levels = Array.prototype.slice.call(e.levels || []);
        var quality = own.data.quality;
        if (quality && Object.keys(quality).length > 1) return; // тоді й сама Lampa показує передані якості

        clearLevels(own);
        if (levels.length > 1) {
            var parent = findNode(own, own.activeId) || currentNode(own);
            var provider = parent.id === '@current' ? currentProvider(own.data) : parent.providerName;
            var selected = '';
            own.parent = parent;
            own.nodes = own.nodes.filter(function (node) { return node.id !== parent.id; });

            levels.forEach(function (level, i) {
                var url = Array.isArray(level.url) ? level.url[0] : level.url;
                var speed = level.bitrate > 0 ? t('mbps', { n: (level.bitrate / 1000000).toFixed(1) }) : '';
                var name = resolutionRank(level.title) ? level.title : '';
                var node = new StreamNode('@level' + i + '|' + parent.id, provider, speed || formatOf(parent.streamUrl), absUrl(url || parent.streamUrl), name, parent.audioTrack);
                own.levels[node.id] = level;
                own.nodes.push(node);
                if (level.selected || (!selected && level.title === e.current)) selected = node.id;
            });
            own.activeId = selected || '@level0|' + parent.id;
        }
        renderButton();
        menu.refresh();
    }

    /* Прибирає якості попереднього потоку й повертає на їхнє місце сам потік */
    function clearLevels(own) {
        if (!own.parent) return;
        var parent = own.parent;
        own.nodes = own.nodes.filter(function (node) { return !own.levels[node.id]; });
        if (own.levels[own.activeId]) own.activeId = parent.id;
        own.nodes.push(parent);
        own.levels = {};
        own.parent = null;
    }

    function hasOwnUrls(levels) {
        return Object.keys(levels).every(function (id) { return !!levels[id].change_quality; });
    }

    function currentNode(own) {
        var url = absUrl(own.data.url);
        return new StreamNode('@current', t('current'), own.data.title || formatOf(url), url, '', own.data.audioTrack);
    }

    /* Потік, з якого почалося відтворення, завжди є в меню, щоб до нього можна було повернутися */
    function ensureCurrent(own) {
        var active = findNode(own, own.activeId);
        if (active && active.id !== '@current') return;

        for (var i = 0; i < own.nodes.length; i++) {
            if (own.nodes[i].id !== '@current' && sameUrl(own.nodes[i].streamUrl, own.data.url)) {
                own.activeId = own.nodes[i].id;
                own.nodes = own.nodes.filter(function (node) { return node.id !== '@current'; });
                return;
            }
        }

        if (!active) {
            var current = currentNode(own);
            own.nodes.push(current);
            own.activeId = current.id;
        }
    }

    function findNode(own, id) {
        for (var i = 0; own && i < own.nodes.length; i++) if (own.nodes[i].id === id) return own.nodes[i];
        return null;
    }

    function nodeTitle(node) {
        return node.providerName + ' · ' + resolutionText(node.resolution);
    }

    /* Передає streamUrl у плеєр. Позиція, субтитри й дані картки зберігаються */
    function selectNode(node) {
        var own = session;
        if (!own || !node) return;
        if (node.id === own.activeId && !own.failed[node.id]) return;

        var level = own.levels[node.id];
        if (level && !level.change_quality) {
            // програмний HLS/DASH перемикає якість на льоту, не перезапускаючи потік
            level.enabled = true;
            own.activeId = node.id;
            renderButton();
            Lampa.Noty.show(escapeHtml(t('switched', { name: nodeTitle(node) })));
            return;
        }
        // ідемо на інший вузол: якості без власних посилань живуть лише в старому потоці, тож прибираємо їх
        if (!level && !hasOwnUrls(own.levels)) clearLevels(own);

        // якщо попередній вузол не встиг завантажитися, тримаємо позицію, збережену раніше
        var video = Lampa.PlayerVideo.video();
        if (video && isFinite(video.duration) && video.currentTime > 0) own.resume = video.currentTime;

        delete own.data.url_reserve; // резервне посилання належало попередньому вузлу
        delete own.failed[node.id];
        own.activeId = node.id;
        renderButton();

        // штатна подія Lampa: плеєр сам закриває старий потік і відкриває новий
        Lampa.PlayerPanel.listener.send('quality', { name: node.resolution || node.label, url: node.streamUrl });
        Lampa.Noty.show(escapeHtml(t('switched', { name: nodeTitle(node) })));
    }

    /* Якість змінили рідним меню Lampa (на телефоні: «Ще» → «Якість») — оновлюємо кнопку */
    function onNativeSwitch(e) {
        var own = session;
        if (!own || !e || !e.url) return;

        var active = findNode(own, own.activeId);
        if (active && sameUrl(active.streamUrl, e.url)) return;

        for (var i = 0; i < own.nodes.length; i++) {
            if (!sameUrl(own.nodes[i].streamUrl, e.url)) continue;
            own.activeId = own.nodes[i].id;
            own.resume = 0;
            renderButton();
            return;
        }
    }

    function escapeHtml(text) {
        return el('div', '', text).innerHTML;
    }

    function onVideoLoaded() {
        var own = session, video = Lampa.PlayerVideo.video();
        if (!own || !video) return;

        var active = findNode(own, own.activeId);
        if (active && own.failed[active.id]) {
            delete own.failed[active.id];
            renderButton();
            menu.refresh();
        }

        var position = own.resume;
        own.resume = 0;
        if (position > 1 && isFinite(video.duration) && position < video.duration && Math.abs(video.currentTime - position) > 2) {
            Lampa.PlayerVideo.to(position);
        }
    }

    function onVideoError(e) {
        var own = session;
        if (!own || !e || !e.fatal || own.nodes.length < 2) return;

        var node = findNode(own, own.activeId);
        if (!node || own.failed[node.id]) return;

        own.failed[node.id] = true;
        renderButton();
        menu.refresh();
        Lampa.Noty.show(escapeHtml(t('node_failed', { name: nodeTitle(node) })));
    }

    /* ------------------------------------------------------------------ */
    /*  Іконки                                                             */
    /* ------------------------------------------------------------------ */

    var ICON = {
        nodes: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="18" height="6.5" rx="2" stroke="currentColor" stroke-width="2"/><rect x="3" y="13.5" width="18" height="6.5" rx="2" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="7.25" r="1.2" fill="currentColor"/><circle cx="7" cy="16.75" r="1.2" fill="currentColor"/><path d="M11 7.25h6M11 16.75h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
        bolt:  '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M13.4 3.5L6 13.4h4.8l-1 7.1L17.4 10h-5z" fill="currentColor"/></svg>',
        play:  '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M8.5 5.8v12.4L18.6 12z" fill="currentColor"/></svg>',
        fail:  '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 7.5l9 9M16.5 7.5l-9 9" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
    };

    var FLAG = {
        UA: '<svg viewBox="0 0 3 2" preserveAspectRatio="none"><rect width="3" height="1" fill="#0057B7"/><rect y="1" width="3" height="1" fill="#FFD700"/></svg>',
        PL: '<svg viewBox="0 0 8 5" preserveAspectRatio="none"><rect width="8" height="5" fill="#DC143C"/><rect width="8" height="2.5" fill="#FFFFFF"/></svg>',
        EN: '<svg viewBox="0 0 60 30" preserveAspectRatio="none"><rect width="60" height="30" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#FFF" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" stroke="#C8102E" stroke-width="2"/><path d="M30,0V30M0,15H60" stroke="#FFF" stroke-width="10"/><path d="M30,0V30M0,15H60" stroke="#C8102E" stroke-width="6"/></svg>'
    };

    /* ------------------------------------------------------------------ */
    /*  Єдина кнопка у плеєрі                                              */
    /* ------------------------------------------------------------------ */

    var button = null, buttonText = null;

    function createButton() {
        if (button) return;
        var panel = Lampa.PlayerPanel.render()[0];

        button = el('div', 'player-panel__stream-nodes button selector hide');
        button.appendChild(icon('sn-button__icon', ICON.nodes));
        buttonText = el('span', 'sn-button__text');
        button.appendChild(buttonText);
        button.appendChild(el('div', 'tooltip', t('button')));
        $(button).on('hover:enter', function () { menu.open(); });

        var native = panel.querySelector('.player-panel__quality');
        if (native) native.parentNode.insertBefore(button, native);
        else (panel.querySelector('.player-panel__right') || panel).appendChild(button);
    }

    function renderButton() {
        if (!button) return;
        var visible = !!session && session.nodes.length > 1;
        var panel = Lampa.PlayerPanel.render()[0];

        button.classList.toggle('hide', !visible);
        // рідна кнопка якості лишається, тільки якщо частину її пунктів неможливо показати в нашому меню
        panel.classList.toggle('sn-replace-quality', visible && (!session.data.quality || qualityCovered(session.data)));
        if (!visible) return;

        var node = findNode(session, session.activeId);
        var parts = [];
        if (node) {
            if (resolutionRank(node.resolution)) parts.push(resolutionText(node.resolution));
            parts = parts.concat(audioList(node.audioTrack).slice(0, 1));
        }
        buttonText.textContent = parts.join(' · ') || t('button');
        button.classList.toggle('sn-button--failed', !!node && !!session.failed[node.id]);
    }

    /* ------------------------------------------------------------------ */
    /*  Меню вузлів                                                        */
    /* ------------------------------------------------------------------ */

    var menu = {
        root: null,
        scroll: null,
        rows: [],
        index: 0,
        opener: '',
        entry: null,

        open: function () {
            if (menu.root || !session || !session.nodes.length) return;

            menu.opener = Lampa.Controller.enabled().name;
            menu.build();
            menu.fill(session.activeId);
            document.body.appendChild(menu.root);
            Lampa.Player.render().addClass('sn-player-dim'); // щоб панель плеєра не просвічувала

            Lampa.Controller.add(CONTROLLER, {
                toggle: function () {
                    Lampa.Controller.collectionSet(menu.root);
                    menu.focus(menu.index);
                },
                up: function () { menu.focus(menu.index - 1); },
                down: function () { menu.focus(menu.index + 1); },
                left: function () {},
                right: function () {},
                playpause: function () { Lampa.PlayerVideo.playpause(); },
                back: menu.close
            });

            // реєструємо вікно, щоб потрійне «Назад» у Lampa теж його закривало
            if (Lampa.Controller.windowOpen) {
                menu.entry = Lampa.Controller.windowOpen(CONTROLLER, function () { return !!menu.root; });
            }
            Lampa.Controller.toggle(CONTROLLER);
        },

        build: function () {
            var root = el('div', 'sn-menu');
            var head = el('div', 'sn-menu__head');
            var titles = el('div', 'sn-menu__titles');
            titles.appendChild(el('div', 'sn-menu__title', t('title')));
            var film = plain(session.data.title);
            if (film) titles.appendChild(el('div', 'sn-menu__film', film));
            head.appendChild(titles);

            var close = icon('sn-menu__close', ICON.close);
            close.setAttribute('aria-label', t('close'));
            close.addEventListener('click', function () { menu.close(); });
            head.appendChild(close);

            menu.scroll = new Lampa.Scroll({ over: true, nopadding: true });
            menu.scroll.render(true).classList.add('sn-menu__list');

            var foot = el('div', 'sn-menu__foot');
            [['OK', 'hint_ok'], ['↩', 'hint_back']].forEach(function (hint) {
                var item = el('span', 'sn-menu__hint');
                item.appendChild(el('b', '', hint[0]));
                item.appendChild(el('span', '', t(hint[1])));
                foot.appendChild(item);
            });
            foot.appendChild(el('span', 'sn-menu__count'));

            root.appendChild(head);
            root.appendChild(menu.scroll.render(true));
            root.appendChild(foot);
            menu.root = root;
        },

        fill: function (focusId) {
            menu.scroll.clear();
            menu.rows = [];
            menu.index = 0;

            groupNodes(session.nodes).forEach(function (group) {
                var box = el('div', 'sn-group');
                var name = el('div', 'sn-group__name', group.name);
                name.appendChild(el('span', 'sn-group__count', String(group.nodes.length)));
                box.appendChild(name);

                group.nodes.forEach(function (node) {
                    var row = menu.row(node, menu.rows.length);
                    if (node.id === focusId) menu.index = menu.rows.length;
                    menu.rows.push({ id: node.id, el: row });
                    box.appendChild(row);
                });
                menu.scroll.append(box);
            });
        },

        row: function (node, index) {
            var active = node.id === session.activeId;
            var failed = !!session.failed[node.id];
            var row = el('div', 'sn-row selector' + (active ? ' sn-row--active' : '') + (failed ? ' sn-row--failed' : ''));

            row.appendChild(icon('sn-row__state', failed ? ICON.fail : active ? ICON.play : ICON.bolt));
            row.appendChild(el('span', 'sn-row__res', resolutionText(node.resolution)));
            row.appendChild(el('span', 'sn-row__label', node.label || node.providerName));

            var audio = el('span', 'sn-row__audio');
            audioList(node.audioTrack).forEach(function (name) {
                var flag = FLAG[name] ? icon('sn-row__flag', FLAG[name]) : el('span', 'sn-row__lang', name);
                flag.setAttribute('title', name);
                audio.appendChild(flag);
            });
            row.appendChild(audio);
            row.appendChild(el('span', 'sn-row__note', failed ? t('failed') : active ? t('playing') : ''));

            $(row).on('hover:focus hover:hover hover:touch', function (e) {
                menu.index = index;
                menu.count();
                if (e.type === 'hover:focus' || e.namespace === 'focus') menu.scroll.update(row, true);
            }).on('hover:enter', function () {
                menu.close();
                selectNode(node);
            });
            return row;
        },

        focus: function (index) {
            if (!menu.root || !menu.rows.length) return;
            index = Math.max(0, Math.min(menu.rows.length - 1, index));
            menu.index = index;
            Lampa.Controller.collectionFocus(menu.rows[index].el, menu.root);
            menu.count();
        },

        count: function () {
            if (menu.root) menu.root.querySelector('.sn-menu__count').textContent = (menu.index + 1) + ' / ' + menu.rows.length;
        },

        /* Нові вузли надійшли, поки меню відкрите: перемальовуємо, фокус лишається на місці */
        refresh: function () {
            if (!menu.root || !session) return;
            var current = menu.rows[menu.index];
            menu.fill(current ? current.id : session.activeId);
            if (Lampa.Controller.enabled().name === CONTROLLER) {
                Lampa.Controller.collectionSet(menu.root);
                menu.focus(menu.index);
            }
        },

        /* Прибирає меню з екрана, не чіпаючи керування */
        destroy: function () {
            if (!menu.root) return;
            var root = menu.root, entry = menu.entry;
            menu.root = menu.entry = null;
            menu.rows = [];
            menu.scroll.destroy();
            menu.scroll = null;
            if (root.parentNode) root.parentNode.removeChild(root);
            Lampa.Player.render().removeClass('sn-player-dim');
            if (entry && Lampa.Controller.windowClose) Lampa.Controller.windowClose(entry, true);
        },

        /* Закриває меню й повертає керування туди, звідки його відкрили */
        close: function () {
            if (!menu.root) return;
            var opener = menu.opener;
            menu.destroy();

            if (opener === 'player_panel') {
                Lampa.PlayerPanel.toggle(); // панель могла сховатися, поки меню було відкрите
                Lampa.Controller.collectionFocus(button, Lampa.PlayerPanel.render());
            } else Lampa.Controller.toggle(opener || 'player');
        }
    };

    /* ------------------------------------------------------------------ */
    /*  Стилі                                                              */
    /* ------------------------------------------------------------------ */

    var CSS = [
        '.player-panel .player-panel__stream-nodes{width:auto;padding:0 1.1em;border-radius:5em;white-space:nowrap}',
        '.sn-button__icon{display:flex;flex-shrink:0}',
        '.sn-button__text{margin-left:.55em;font-weight:600}',
        '.sn-button--failed .sn-button__icon{color:#ff5a5f}',
        '.sn-replace-quality .player-panel__quality{display:none !important}',

        '.sn-menu{position:fixed;top:0;left:0;right:0;bottom:0;z-index:54;display:flex;flex-direction:column;box-sizing:border-box;padding:2.2em 3em 1.6em;color:#fff;background:rgba(14,14,16,.86)}',
        '.sn-menu__head{display:flex;align-items:flex-start;flex-shrink:0;padding-bottom:1em}',
        '.sn-menu__titles{flex:1 1 auto;min-width:0}',
        '.sn-menu__title{font-size:2em;font-weight:600;line-height:1.2}',
        '.sn-menu__film{margin-top:.25em;font-size:1.2em;line-height:1.5;color:rgba(255,255,255,.65);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.sn-menu__close{display:none;flex-shrink:0;padding:.6em;margin:-.3em -.6em 0 .6em;cursor:pointer}',
        '.sn-menu__close svg{width:1.8em;height:1.8em}',
        'body.true--mobile .sn-menu__close{display:block}',
        '.sn-menu__list{flex:1 1 auto;min-height:0;height:auto !important}',
        '.sn-player-dim .player-panel,.sn-player-dim .player-info{visibility:hidden}',

        '.sn-group{padding-bottom:1em}',
        '.sn-group__name{padding:.5em .7em;font-size:1.25em;font-weight:600;color:#fff}',
        '.sn-group__count{margin-left:.6em;font-weight:400;color:rgba(255,255,255,.5)}',

        '.sn-row{display:flex;align-items:center;box-sizing:border-box;min-height:3.4em;padding:.4em 1em;border-radius:.4em;cursor:pointer}',
        '.sn-row > *{flex-shrink:0}',
        '.sn-row__state{display:flex;align-items:center;justify-content:center;width:1.9em;height:1.9em;border-radius:50%;color:#fff;background:#2fb457}',
        '.sn-row__state svg{width:1.3em;height:1.3em}',
        '.sn-row--active .sn-row__state{color:#10131a;background:#fff}',
        '.sn-row--failed .sn-row__state{color:#fff;background:#d23b40}',
        '.sn-row__res{box-sizing:border-box;min-width:3.6em;margin-left:.9em;padding:.3em .5em;border-radius:.3em;text-align:center;font-size:1.15em;font-weight:700;background:rgba(0,0,0,.45)}',
        '.sn-row > .sn-row__label{flex:1 1 0;min-width:0;margin:0 1em;font-size:1.25em;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.sn-row__audio{display:flex;align-items:center;min-width:7em}',
        '.sn-row__flag{display:flex;margin-right:.45em;overflow:hidden;border-radius:.15em}',
        '.sn-row__flag svg{display:block;width:2em;height:1.35em}',
        '.sn-row__lang{margin-right:.5em;font-size:1.05em;font-weight:600}',
        '.sn-row__note{min-width:9em;text-align:right;font-size:1.05em;color:rgba(255,255,255,.7)}',
        '.sn-row.focus{background:#2c4fc0}',
        '.sn-row.focus .sn-row__note{color:#fff}',

        '.sn-menu__foot{display:flex;align-items:center;flex-shrink:0;padding-top:1em;font-size:1.1em;color:rgba(255,255,255,.7)}',
        '.sn-menu__hint{display:flex;align-items:center;margin-right:2em}',
        '.sn-menu__hint b{margin-right:.6em;padding:.15em .5em;border-radius:.25em;font-weight:600;color:#fff;background:rgba(255,255,255,.2)}',
        '.sn-menu__count{margin-left:auto}',
        'body.true--mobile .sn-menu__hint{display:none}',

        '@media screen and (max-width:580px){',
        '.sn-menu{padding:1.4em 1em 1em}',
        '.sn-menu__title{font-size:1.6em}',
        '.sn-row{padding:.4em .6em}',
        '.sn-row > .sn-row__label{margin:0 .7em}',
        '.sn-row__audio{min-width:0}',
        '.sn-row__note{display:none}',
        '}'
    ].join('\n');

    function injectCss() {
        if (document.getElementById('sn-style')) return;
        var style = document.createElement('style');
        style.id = 'sn-style';
        style.textContent = CSS;
        document.head.appendChild(style);
    }

    /* ------------------------------------------------------------------ */
    /*  Старт                                                              */
    /* ------------------------------------------------------------------ */

    window.StreamNodes = {
        version: VERSION,
        StreamNode: StreamNode,
        MediaSourceInterface: MediaSourceInterface,
        JsonMediaSource: JsonMediaSource,
        M3u8MediaSource: M3u8MediaSource,
        XmlMediaSource: XmlMediaSource,
        register: register,
        unregister: unregister,
        group: groupNodes
    };

    function start() {
        injectCss();
        createButton();

        Lampa.Player.listener.follow('start', startSession);
        // якщо інший плагін зламав обробку «start», сеанс почнеться на «ready»
        Lampa.Player.listener.follow('ready', function (data) {
            if (!session || session.data !== data) startSession(data);
        });
        Lampa.Player.listener.follow('destroy', endSession);
        Lampa.PlayerPanel.listener.follow('quality', onNativeSwitch);
        Lampa.PlayerVideo.listener.follow('levels', onLevels);
        Lampa.PlayerVideo.listener.follow('loadeddata', onVideoLoaded);
        Lampa.PlayerVideo.listener.follow('error', onVideoError);

        console.log('Джерела трансляції', VERSION, 'завантажено');
    }

    if (window.appready) start();
    else Lampa.Listener.follow('app', function (e) { if (e.type === 'ready') start(); });
})();
