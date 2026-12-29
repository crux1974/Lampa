#!/usr/bin/env python3
"""
Польські торренти для Lampa.

Стоїть між Lampa і Lampac на адресі /api/v2.0/indexers/<будь-що>/results:
  1) питає Lampac (його звичний пошук торрентів),
  2) паралельно питає Jackett з польськими трекерами,
  3) зливає обидва списки в одну відповідь.
Якщо Jackett не відповів — Lampa отримує звичайний результат Lampac.
Якщо Lampac не має пошуку торрентів — Lampa отримує польські результати.
"""
import json
import os
import re
import threading
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LAMPAC = os.environ.get("LAMPAC", "http://127.0.0.1:9118").rstrip("/")
JACKETT = os.environ.get("JACKETT", "http://127.0.0.1:9117/jackett").rstrip("/")
CONF = os.environ.get("JACKETT_CONF", "/var/lib/jackett/ServerConfig.json")
PORT = int(os.environ.get("PORT", "9120"))
OWNERS = os.environ.get("OWNERS", "/var/lib/jmerge/owners")
OWNERS_OLD = "/etc/jmerge-owners"
ID_RE = re.compile(r"^[a-z0-9@._+-]{4,80}$")


def owners_list():
    for path in (OWNERS, OWNERS_OLD):
        try:
            with open(path, encoding="utf-8") as f:
                out = []
                for l in f:
                    l = l.strip().lower()
                    if l and not l.startswith("#") and l not in out:
                        out.append(l)
                return out
        except Exception:
            continue
    return []


def owners():
    """Хто бачить польські роздачі (адміни й друзі). Порожній список — бачать усі."""
    o = owners_list()
    return set(o + friends_list()) if o else set()


def save_owners(ids):
    with open(OWNERS, "w", encoding="utf-8") as f:
        f.write("\n".join(ids) + "\n")


FRIENDS = os.environ.get("FRIENDS", "/var/lib/jmerge/friends")
LOCKED = os.environ.get("LOCKED", "/var/lib/jmerge/locked")


def friends_list():
    try:
        with open(FRIENDS, encoding="utf-8") as f:
            out = []
            for l in f:
                l = l.strip().lower()
                if l and not l.startswith("#") and l not in out:
                    out.append(l)
            return out
    except Exception:
        return []


def save_friends(ids):
    with open(FRIENDS, "w", encoding="utf-8") as f:
        f.write("\n".join(ids) + "\n")


NAMES = os.environ.get("NAMES", "/var/lib/jmerge/names.json")
AIKEY = os.environ.get("AIKEY", "/var/lib/jmerge/aikey")
DEFAULTS = os.environ.get("DEFAULTS", "/var/lib/jmerge/defaults.json")


def aikey_get():
    try:
        with open(AIKEY, encoding="utf-8") as f:
            return f.read().strip()
    except Exception:
        return ""


def aikey_set(v):
    v = (v or "").strip()
    if len(v) > 300 or any(c.isspace() for c in v):
        return False
    fd = os.open(AIKEY, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(v + "\n")
    return True
NAME_RE = re.compile(r"[^0-9A-Za-zА-Яа-яІіЇїЄєҐґЁёЫыЭэЪъ .,'’()_+-]")


def names_read():
    try:
        with open(NAMES, encoding="utf-8") as f:
            d = json.load(f)
            return d if isinstance(d, dict) else {}
    except Exception:
        return {}


def names_set(i, name):
    d = names_read()
    name = NAME_RE.sub("", (name or "")).strip()[:40]
    if name:
        d[i] = name
    else:
        d.pop(i, None)
    tmp = NAMES + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False)
    os.replace(tmp, NAMES)


# ---------------- Користувачі: адміни / друзі / гості (запити на доступ) ----------------
SEEN = os.environ.get("SEEN", "/var/lib/jmerge/seen.json")
REQS = os.environ.get("REQS", "/var/lib/jmerge/requests.json")
_seen_lock = threading.Lock()


def _jread(path):
    try:
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
            return d if isinstance(d, dict) else {}
    except Exception:
        return {}


def _jwrite(path, d):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False)
    os.replace(tmp, path)


def device_label(ua):
    """Що це за пристрій — з User-Agent, людською мовою."""
    ua = ua or ""
    if re.search(r"Web0S|webOS", ua):
        return "Телевізор LG"
    if "Tizen" in ua:
        return "Телевізор Samsung"
    m = re.search(r"\((?:Linux|Android)[^;)]*;\s*(?:Android\s*)?[\d.]+;\s*([^;)]+?)(?:\s+Build[^;)]*)?[;)]", ua)
    model = m.group(1).strip() if m else ""
    if model in ("K", "wv"):
        model = ""
    if re.search(r"KaganetsUA|AlcopacUA", ua):
        return ("Застосунок Android" + (" · " + model if model else "")).strip()
    if "Android" in ua:
        return (("Телефон" if "Mobile" in ua else "Android") + (" · " + model if model else "")).strip()
    if "iPhone" in ua or "iPad" in ua:
        return "iPhone/iPad"
    if "Windows" in ua:
        return "Комп'ютер Windows"
    if "Macintosh" in ua:
        return "Mac"
    if "Linux" in ua:
        return "Linux"
    return "Пристрій"


def seen_mark(i, ua, request=False):
    if not i or not ID_RE.match(i):
        return
    with _seen_lock:
        now = int(time.time())
        d = _jread(SEEN)
        d[i] = {"dev": device_label(ua), "t": now}
        if len(d) > 300:
            for k in sorted(d, key=lambda k: d[k].get("t", 0))[:len(d) - 300]:
                d.pop(k, None)
        _jwrite(SEEN, d)
        if request:
            r = _jread(REQS)
            old = r.get(i) or {}
            r[i] = dict(old, dev=device_label(ua), t=now)
            if len(r) > 50:
                for k in sorted(r, key=lambda k: r[k].get("t", 0))[:len(r) - 50]:
                    r.pop(k, None)
            _jwrite(REQS, r)


MAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,120}\.[^@\s]{2,20}$")


def req_ask(i, ua, name, mail):
    """Чужий сам пише ім'я й пошту і надсилає запит адміну."""
    if not i or not ID_RE.match(i):
        return False
    name = NAME_RE.sub("", name or "").strip()[:40]
    mail = (mail or "").strip()[:120]
    if not name or (mail and not MAIL_RE.match(mail)):
        return False
    with _seen_lock:
        r = _jread(REQS)
        r[i] = {"dev": device_label(ua), "t": int(time.time()), "name": name, "mail": mail}
        if len(r) > 50:
            for k in sorted(r, key=lambda k: r[k].get("t", 0))[:len(r) - 50]:
                r.pop(k, None)
        _jwrite(REQS, r)
    notify_admin("Каганець: запит на доступ — " + name,
                 "Новий запит на доступ до Каганця.\n\nІм'я: %s\nПошта: %s\nПристрій: %s\nID: %s\n\n"
                 "Дозволити: Каганець → Налаштування → Доступ → Керувати доступом → Запити на доступ." % (name, mail, device_label(ua), i))
    return True


NOTIFY = os.environ.get("NOTIFY", "/var/lib/jmerge/notify.json")


def notify_admin(subject, body):
    """Лист адміну (Gmail: пароль застосунку). Налаштування — lampac/notify.sh."""
    def send():
        try:
            import smtplib
            from email.message import EmailMessage
            c = _jread(NOTIFY)
            if not c.get("user") or not c.get("pass"):
                return
            m = EmailMessage()
            m["From"], m["To"], m["Subject"] = c["user"], c.get("to") or c["user"], subject
            m.set_content(body)
            with smtplib.SMTP(c.get("host", "smtp.gmail.com"), int(c.get("port", 587)), timeout=20) as srv:
                srv.starttls()
                srv.login(c["user"], c["pass"])
                srv.send_message(m)
        except Exception:
            pass
    threading.Thread(target=send, daemon=True).start()


def req_drop(i):
    with _seen_lock:
        r = _jread(REQS)
        if r.pop(i, None) is not None:
            _jwrite(REQS, r)


def is_locked():
    try:
        with open(LOCKED, encoding="utf-8") as f:
            return f.read().strip() == "1"
    except Exception:
        return False


import hashlib
import random
import string
import time


def is_owner(params):
    """Польські роздачі (Devil-Torrents та ін.) — ЛИШЕ адмінам: друзі й чужі їх не бачать.
    Перевіряємо тільки ID пристрою: акаунт CUB у друзів може бути спільний з адміном."""
    own = set(owners_list())
    if not own:
        return True
    for k in ("box_mac", "uid", "token"):
        for v in params.get(k, []):
            if v.strip().lower() in own:
                return True
    return False

# польські трекери Jackett — з них беремо все
PL_TRACKERS = {
    "devil-torrents", "best-torrents", "helltorrents", "ex-torrenty", "electro-torrent",
    "polishtorrent", "polishtracker-api", "cinemamovies", "exitorrent-org", "redstartorrent",
}
# із загальних трекерів (The Pirate Bay тощо) — лише роздачі з польською озвучкою
PL_AUDIO = re.compile(r"(?<![a-z])(pl|pldub|polish|polski|lektor|dubbing)(?![a-z])", re.I)
PL_SUBS_ONLY = re.compile(r"napisy|pl[ ._-]?sub|sub[ ._-]?pl", re.I)
YEAR = re.compile(r"(?<!\d)(19[0-9]{2}|20[0-9]{2})(?!\d)")
BTIH = re.compile(r"btih:([a-z0-9]+)", re.I)
QUALITY = re.compile(r"(2160|1080|720|480)p", re.I)


def api_key():
    try:
        with open(CONF, encoding="utf-8-sig") as f:
            return json.load(f).get("APIKey") or ""
    except Exception:
        return ""


def fetch(url, headers, timeout):
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers or {}), e.read() if hasattr(e, "read") else b""
    except Exception:
        return 0, {}, b""


def first(params, *names):
    for n in names:
        for k, v in params.items():
            if k.lower() == n.lower() and v and v[0].strip():
                return v[0].strip()
    return ""


def polish_results(params):
    query = first(params, "title_original") or first(params, "query")
    if not query:
        return []
    key = api_key()
    if not key:
        return []
    # два пошуки паралельно: звичайний і з «PL» (польські роздачі тонуть серед сотень інших)
    got = {}

    def search(name, q):
        url = "%s/api/v2.0/indexers/all/results?apikey=%s&Query=%s" % (
            JACKETT, urllib.parse.quote(key), urllib.parse.quote(q))
        status, _, body = fetch(url, {"Accept-Encoding": "identity"}, 40)
        if status == 200:
            try:
                got[name] = json.loads(body.decode("utf-8", "replace")).get("Results") or []
            except Exception:
                pass

    ts = [threading.Thread(target=search, args=("a", query)), threading.Thread(target=search, args=("b", query + " PL"))]
    for t in ts:
        t.start()
    for t in ts:
        t.join()
    items, seen = [], set()
    for it in (got.get("b") or []) + (got.get("a") or []):
        k = (it.get("MagnetUri") or it.get("Link") or it.get("Title") or "")[:200]
        if k in seen:
            continue
        seen.add(k)
        items.append(it)

    year = first(params, "year")
    serial = first(params, "is_serial") not in ("", "0", "1")
    out = []
    for it in items:
        title = it.get("Title") or ""
        tid = (it.get("TrackerId") or "").lower()
        if tid not in PL_TRACKERS:
            if not PL_AUDIO.search(title) or PL_SUBS_ONLY.search(title):
                continue
        if year and year.isdigit() and not serial:
            ys = [int(y) for y in YEAR.findall(title)]
            if ys and all(abs(y - int(year)) > 1 for y in ys):
                continue
        q = QUALITY.search(title)
        out.append({
            "Tracker": it.get("Tracker") or tid or "Jackett",
            "Details": it.get("Details") or it.get("Guid"),
            "Title": title,
            "Size": it.get("Size") or 0,
            "PublishDate": it.get("PublishDate"),
            "Category": it.get("Category") or [],
            "CategoryDesc": it.get("CategoryDesc"),
            "Seeders": it.get("Seeders") or 0,
            "Peers": it.get("Peers") or 0,
            "MagnetUri": it.get("MagnetUri"),
            "Link": it.get("Link"),
            "Info": {
                "name": title,
                "quality": int(q.group(1)) if q else 0,
                "voices": ["Polski"],
                "types": ["movie"] if not serial else ["serial"],
            },
        })
    return out


# польські роздачі шукаються довго (Jackett опитує всі трекери) — тримаємо їх у кеші,
# а пошук Lampa чекає їх не довше кількох секунд; що не встигло — підхопиться з кешу наступного разу
_pl_cache = {}
_pl_lock = threading.Lock()
_pl_pending = set()
PL_TTL = 6 * 3600
PL_WAIT = 4


def _pl_key(params):
    return "|".join([(first(params, "title_original") or first(params, "query")).lower(), first(params, "year"), first(params, "is_serial")])


def polish_cached(params):
    k = _pl_key(params)
    now = time.time()
    with _pl_lock:
        hit = _pl_cache.get(k)
        if hit and now - hit[0] < PL_TTL:
            return hit[1]
        if k in _pl_pending:      # цей самий пошук уже йде у фоні — не запускаємо вдруге
            return []
        _pl_pending.add(k)
    try:
        res = polish_results(params)
    finally:
        with _pl_lock:
            _pl_pending.discard(k)
    with _pl_lock:
        _pl_cache[k] = (time.time(), res)
        if len(_pl_cache) > 2000:
            for kk in sorted(_pl_cache, key=lambda x: _pl_cache[x][0])[:500]:
                _pl_cache.pop(kk, None)
    return res


# ---------------- Звукові доріжки для бейджів на постерах ----------------
# Раніше кожен постер тягнув на ТВ повну видачу торрентів (сотні роздач, мегабайти JSON) — повільно на LG/Samsung.
# Тепер сервер сам шукає, визначає UA/EN/PL і якість та віддає кілька байтів; результат спільний для всіх пристроїв.
AUDIO_DB = os.environ.get("AUDIO_DB", "/var/lib/jmerge/audio.json")
AU_TTL = 3 * 86400        # повний результат
AU_PART_TTL = 3600        # польські ще шукаються у фоні — перепитаємо за годину
_au = {"d": None, "dirty": 0, "saved": 0}
_au_lock = threading.Lock()
_au_wait = {}
_pl_bg = {"n": 0}
_pl_bg_sem = threading.Semaphore(1)
RX_UA = re.compile(r"(\bukr\b|\bukrainian\b|\bua\b|укр|україн|украин|toloka|uaflix)", re.I)
RX_PL = re.compile(r"(\bpol\b|\bpolish\b|\bpolsk|\blektor\b|dubbing[\s._-]*pl\b|\bpl[\s._-]*dub|\bpldub|\bdubpl|\bpl\b|польськ|польск)", re.I)
RX_EN = re.compile(r"\beng\b|\benglish\b|англ", re.I)
RX_SUBS = re.compile(r"(sub(?:s|titles?)?\s*[\(\[:]?\s*(?:[a-z]{3}\s*,\s*)*pol[^)\]]*[\)\]]?|\bplsub\b|\bpl[\s._-]*sub|napisy[\s._-]*pl|\bnapisy\b|субтитр[^|,;\]]*)", re.I)
RX_CAM = re.compile(r"\b(camrip|cam|ts|telesync|tc|telecine|hdts|hdtc|tsrip)\b|экранк|екранк", re.I)


def _au_db():
    if _au["d"] is None:
        _au["d"] = _jread(AUDIO_DB) or {}
    return _au["d"]


def _au_save(force=False):
    now = time.time()
    if not _au["dirty"] or (not force and now - _au["saved"] < 60):
        return
    d = _au_db()
    if len(d) > 20000:
        for k in sorted(d, key=lambda x: d[x].get("t", 0))[:5000]:
            d.pop(k, None)
    try:
        _jwrite(AUDIO_DB, d)
        _au["dirty"], _au["saved"] = 0, now
    except Exception:
        pass


def audio_detect(results, year="", serial=False):
    langs, best, cam = [], 0, False

    def add(l):
        if l not in langs:
            langs.append(l)
    for r in results[:300]:
        if not isinstance(r, dict):
            continue
        title = str(r.get("Title") or r.get("title") or "")
        if year and year.isdigit() and not serial:
            ys = [int(y) for y in YEAR.findall(title)]
            if ys and all(abs(y - int(year)) > 1 for y in ys):
                continue      # роздача іншого фільму з такою ж назвою
        info = r.get("info") or r.get("Info") or {}
        codes = list(r.get("languages") or r.get("Languages") or [])
        for f in r.get("ffprobe") or []:
            if isinstance(f, dict) and f.get("codec_type") == "audio" and (f.get("tags") or {}).get("language"):
                codes.append(f["tags"]["language"])
        for c in codes:
            c = str(c).lower()
            if c in ("ukr", "uk", "ua"):
                add("UA")
            elif c in ("pol", "pl"):
                add("PL")
            elif c and c != "und":
                add("EN")
        voices = list(r.get("voices") or r.get("Voices") or []) + list(info.get("voices") or [])
        t2 = title + " " + " ".join(str(v) for v in voices)
        clean = RX_SUBS.sub(" ", t2)
        if RX_UA.search(t2):
            add("UA")
        if RX_EN.search(clean):
            add("EN")
        if RX_PL.search(clean):
            add("PL")
        q = 0
        try:
            q = int(info.get("quality") or r.get("quality") or 0)
        except Exception:
            q = 0
        if not q:
            m = re.search(r"2160p|\b4k\b|\buhd\b", title, re.I) and 2160 or re.search(r"1080[pi]", title, re.I) and 1080 \
                or re.search(r"720p", title, re.I) and 720 or re.search(r"480p|dvdrip|\bsd\b", title, re.I) and 480
            q = m or 0
        for f in r.get("ffprobe") or []:
            if isinstance(f, dict) and f.get("codec_type") == "video" and f.get("width"):
                w = f["width"]
                q = max(q, 2160 if w >= 3200 else 1080 if w >= 1800 else 720 if w >= 1200 else 480)
        if not q:
            continue
        if RX_CAM.search(title):
            cam = True
            continue
        best = max(best, q)
    ql = "4K" if best >= 2160 else "1080P" if best >= 1080 else "720P" if best >= 720 else "SD" if best else ("CAM" if cam else "")
    return langs, ql


def _pl_background(pp):
    if _pl_bg["n"] >= 30:      # черга польських пошуків переповнена — цей пропускаємо, підхопиться пізніше
        return

    def run():
        with _pl_bg_sem:       # по одному: щоб бейджі не завантажували Jackett і не гальмували звичайний пошук
            try:
                polish_cached(pp)
            finally:
                _pl_bg["n"] -= 1
    _pl_bg["n"] += 1
    threading.Thread(target=run, daemon=True).start()


# ---------------- Рейтинги IMDb / Кінопошук для карток TMDB ----------------
RATINGS_DB = os.environ.get("RATINGS_DB", "/var/lib/jmerge/ratings.json")
_rt = {"d": None, "dirty": 0, "saved": 0}
_rt_lock = threading.Lock()


def ratings_info(params):
    tid = re.sub(r"\D", "", first(params, "id"))
    serial = first(params, "tv") == "1"
    if not tid:
        return {}
    key = ("tv" if serial else "mv") + tid
    now = time.time()
    with _rt_lock:
        if _rt["d"] is None:
            _rt["d"] = _jread(RATINGS_DB) or {}
        hit = _rt["d"].get(key)
        if hit and now - hit.get("t", 0) < (7 * 86400 if hit.get("kp") or hit.get("imdb") else 86400):
            return {"imdb": hit.get("imdb"), "kp": hit.get("kp")}
    rec = {"imdb": None, "kp": None, "t": now}
    try:
        st, _, b = fetch("%s/externalids?id=%s&serial=%s" % (LAMPAC, tid, "1" if serial else "0"), {"Accept-Encoding": "identity"}, 15)
        ids = json.loads(b.decode("utf-8", "replace")) if st == 200 else {}
        kp = re.sub(r"\D", "", str(ids.get("kinopoisk_id") or ""))
        if kp:
            st2, _, x = fetch("https://rating.kinopoisk.ru/%s.xml" % kp, {"Accept-Encoding": "identity", "User-Agent": "Mozilla/5.0"}, 12)
            if st2 == 200:
                t = x.decode("cp1251", "replace")
                m1 = re.search(r"<kp_rating[^>]*>([\d.]+)<", t)
                m2 = re.search(r"<imdb_rating[^>]*>([\d.]+)<", t)
                rec["kp"] = round(float(m1.group(1)), 1) if m1 and float(m1.group(1)) > 0 else None
                rec["imdb"] = round(float(m2.group(1)), 1) if m2 and float(m2.group(1)) > 0 else None
        elif st != 200:
            return {}            # Lampac не відповів — не кешуємо
    except Exception:
        return {}
    with _rt_lock:
        d = _rt["d"]
        d[key] = rec
        if len(d) > 30000:
            for k in sorted(d, key=lambda k: d[k].get("t", 0))[:8000]:
                d.pop(k, None)
        _rt["dirty"] += 1
        if now - _rt["saved"] > 60:
            try:
                _jwrite(RATINGS_DB, d)
                _rt["dirty"], _rt["saved"] = 0, now
            except Exception:
                pass
    return {"imdb": rec["imdb"], "kp": rec["kp"]}


def audio_info(params):
    tid = re.sub(r"\D", "", first(params, "id"))
    serial = first(params, "tv") == "1"
    orig = first(params, "orig") or first(params, "title")
    title = first(params, "title") or orig
    year = re.sub(r"\D", "", first(params, "year"))[:4]
    if not tid or not orig:
        return {"a": [], "q": "", "p": 0}
    key = ("tv" if serial else "mv") + tid
    now = time.time()
    with _au_lock:
        hit = _au_db().get(key)
        if hit and now - hit.get("t", 0) < (AU_PART_TTL if hit.get("p") else AU_TTL):
            return {"a": hit["a"], "q": hit["q"], "p": hit.get("p", 0)}
        ev = _au_wait.get(key)
        if ev is None:
            _au_wait[key] = threading.Event()
    if ev is not None:         # цей самий фільм уже шукає інший пристрій — чекаємо його результат
        ev.wait(30)
        with _au_lock:
            hit = _au_db().get(key)
        return {"a": hit["a"], "q": hit["q"], "p": hit.get("p", 0)} if hit else {"a": [], "q": "", "p": 1}
    try:
        url = "%s/api/v2.0/indexers/all/results?apikey=1&Query=%s&title=%s&title_original=%s%s&is_serial=%s&Category[]=%s" % (
            LAMPAC, urllib.parse.quote(orig), urllib.parse.quote(title), urllib.parse.quote(orig),
            "&year=" + year if year else "", "2" if serial else "1", "5000" if serial else "2000")
        status, _, body = fetch(url, {"Accept-Encoding": "identity", "Host": "kaganets.pp.ua"}, 25)
        results = []
        if status == 200:
            try:
                results = json.loads(body.decode("utf-8", "replace")).get("Results") or []
            except Exception:
                results = []
        langs, ql = audio_detect(results, year, serial)
        pp = {"title_original": [orig], "query": [orig], "year": [year], "is_serial": ["2" if serial else "1"]}
        pending = 0
        with _pl_lock:
            pl = _pl_cache.get(_pl_key(pp))
        if pl and now - pl[0] < PL_TTL:
            if pl[1] and "PL" not in langs:
                langs.append("PL")
        else:
            pending = 1
            _pl_background(pp)
        if not langs and status != 200:
            return {"a": [], "q": "", "p": 1}     # сервер торрентів не відповів — не кешуємо
        rec = {"a": [l for l in ("UA", "EN", "PL") if l in langs], "q": ql, "p": pending, "t": now}
        with _au_lock:
            _au_db()[key] = rec
            _au["dirty"] += 1
            _au_save()
        return {"a": rec["a"], "q": ql, "p": pending}
    finally:
        with _au_lock:
            e = _au_wait.pop(key, None)
        if e:
            e.set()


_health = {"t": 0, "v": None}


def tracker_health():
    """Стан польських трекерів у Jackett (без логінів і ключів) — для щомісячної перевірки. Кеш 1 год."""
    import time as _t
    if _health["v"] and _t.time() - _health["t"] < 3600:
        return _health["v"]
    out = {"jackett": "down", "trackers": {}}
    key = api_key()
    if key:
        url = "%s/api/v2.0/indexers/all/results?apikey=%s&Query=%s" % (
            JACKETT, urllib.parse.quote(key), urllib.parse.quote("Gladiator %d" % int(_t.time())))
        status, _, body = fetch(url, {"Accept-Encoding": "identity"}, 60)
        if status == 200:
            try:
                d = json.loads(body.decode("utf-8", "replace"))
                out["jackett"] = "ok"
                for i in d.get("Indexers") or []:
                    tid = (i.get("ID") or "").lower()
                    if tid in PL_TRACKERS:
                        err = i.get("Error") or ""
                        out["trackers"][tid] = "ok" if not err else ("login" if re.search(r"login", err, re.I) else "error")
            except Exception:
                pass
    _health.update(t=_t.time(), v=out)
    return out


def btih(item):
    m = BTIH.search(item.get("MagnetUri") or "")
    return m.group(1).lower() if m else None


import base64 as _b64, socket as _socket, ssl as _ssl, struct
import http.cookiejar as _cj


# ===================== Коди сполучення (голос / ШІ) =====================
_pair = {}      # код -> (пристрій, до коли дійсний)
_pair_fail = {} # ip -> [час невдалих спроб]
_pair_lock = threading.Lock()


def ai_pair_new():
    now = time.time()
    with _pair_lock:
        for c in [c for c, v in _pair.items() if v[1] < now]:
            _pair.pop(c, None)
        while True:
            code = "%06d" % random.SystemRandom().randrange(1000000)
            if code not in _pair:
                break
        _pair[code] = ("ai:", now + 600)
    return 200, {"ok": True, "code": code, "ttl": 600}


def ai_pair_use(data, ip):
    now = time.time()
    with _pair_lock:
        fails = [t for t in _pair_fail.get(ip, []) if now - t < 600]
        _pair_fail[ip] = fails
        if len(fails) >= 10:
            return 429, {"ok": False, "msg": "Забагато спроб. Зачекайте 10 хвилин"}
        code = re.sub(r"\D", "", str(data.get("code") or ""))
        v = _pair.get(code)
        if not v or v[1] < now or v[0] != "ai:":
            fails.append(now)
            return 200, {"ok": False, "msg": "Код неправильний або застарів — подивіться новий код на телевізорі"}
        key = str(data.get("key") or "").strip()
        if not re.match(r"^[A-Za-z0-9_.\-]{20,300}$", key):   # новий формат ключів Google теж має крапку (AQ.…)
            return 200, {"ok": False, "msg": "Це не схоже на ключ Gemini — скопіюйте його повністю з aistudio.google.com"}
        if not aikey_set(key):
            return 200, {"ok": False, "msg": "Не вдалося зберегти ключ"}
        _pair.pop(code, None)
    return 200, {"ok": True}


# ---------- пошук голосом/текстом з телефона: фраза з телефона → рядок пошуку на телевізорі ----------
_say_q = {}   # код -> [фрази]


# Домашній https: роутер Flint забирає сертифікат kaganets.pp.ua (копію робить cron root у /var/lib/jmerge/homecert).
# Доступ лише з довгим токеном; невдалі спроби обмежено.
HOMECERT = os.environ.get("HOMECERT", "/var/lib/jmerge/homecert")
_hc_fail = {}


def homecert_get(params, ip):
    import hmac
    now = time.time()
    fails = [t for t in _hc_fail.get(ip, []) if now - t < 3600]
    _hc_fail[ip] = fails
    if len(fails) >= 5:
        return 429, {"ok": False}
    try:
        tok = open(os.path.join(HOMECERT, "token")).read().strip()
        crt = open(os.path.join(HOMECERT, "crt")).read()
        key = open(os.path.join(HOMECERT, "key")).read()
    except Exception:
        return 503, {"ok": False}
    got = (params.get("k") or [""])[0]
    code = re.sub(r"\D", "", (params.get("c") or [""])[0])
    if code:
        # одноразовий 6-значний код (вводиться вручну на роутері) → роутер отримує токен
        cf = os.path.join(HOMECERT, "code")
        try:
            c, exp = open(cf).read().split()
        except Exception:
            c, exp = "", "0"
        if len(code) == 6 and float(exp) > now and hmac.compare_digest(c.encode(), code.encode()):
            try:
                os.remove(cf)
            except Exception:
                pass
            return 200, {"ok": True, "token": tok, "crt": crt, "key": key}
        fails.append(now)
        return 403, {"ok": False}
    if len(tok) < 32 or not hmac.compare_digest(tok.encode(), got.encode("utf-8", "replace")):
        fails.append(now)
        return 403, {"ok": False}
    return 200, {"ok": True, "crt": crt, "key": key}

def say_pair_new():
    now = time.time()
    with _pair_lock:
        for c in [c for c, v in _pair.items() if v[1] < now]:
            _pair.pop(c, None)
            _say_q.pop(c, None)
        while True:
            code = "%06d" % random.SystemRandom().randrange(1000000)
            if code not in _pair:
                break
        _pair[code] = ("say:", now + 30 * 86400)
        _say_q[code] = []
    return 200, {"ok": True, "code": code, "ttl": 30 * 86400}


def say_put(data, ip):
    now = time.time()
    with _pair_lock:
        fails = [t for t in _pair_fail.get(ip, []) if now - t < 600]
        _pair_fail[ip] = fails
        if len(fails) >= 20:
            return 429, {"ok": False, "msg": "Забагато спроб. Зачекайте 10 хвилин"}
        code = re.sub(r"\D", "", str(data.get("code") or ""))
        v = _pair.get(code)
        if not v or v[1] < now or v[0] != "say:":
            fails.append(now)
            return 200, {"ok": False, "msg": "Код неправильний або застарів — подивіться код на телевізорі"}
        text = re.sub(r"\s+", " ", str(data.get("text") or "")).strip()[:300]
        if not text:
            return 200, {"ok": False, "msg": "Порожньо — скажіть або напишіть, що шукати"}
        _say_q.setdefault(code, []).append(text)
        _pair[code] = ("say:", now + 30 * 86400)   # поки користуються — код живе
    return 200, {"ok": True}


def say_get(params):
    code = re.sub(r"\D", "", (params.get("code") or [""])[0])
    with _pair_lock:
        v = _pair.get(code)
        if not v or v[0] != "say:" or v[1] < time.time():
            return 200, {"ok": False, "gone": True}
        q = _say_q.get(code) or []
        _say_q[code] = []
    return 200, {"ok": True, "items": q}


SAY_PAGE = """<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Пошук для Каганця</title><style>
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#14161c;color:#eee;display:flex;justify-content:center}
.b{width:100%;max-width:420px;padding:28px 20px}h1{font-size:22px;margin:0 0 6px}p{opacity:.75;margin:0 0 18px;line-height:1.45}
label{display:block;font-size:14px;opacity:.8;margin:14px 0 6px}input,textarea{width:100%;box-sizing:border-box;font-size:18px;padding:13px 14px;border-radius:10px;border:1px solid #3a3f4b;background:#1d2029;color:#fff;font-family:inherit}
#code{font-size:28px;letter-spacing:.3em;text-align:center;font-family:monospace}textarea{min-height:80px;resize:vertical}
.mic{display:flex;align-items:center;justify-content:center;width:110px;height:110px;margin:20px auto 6px;border-radius:50%;border:0;background:#ffc81e;color:#111;font-size:46px}
.mic.on{background:#e5484d;color:#fff;animation:p 1s infinite}@keyframes p{50%{transform:scale(1.07)}}
.hint{text-align:center;opacity:.6;font-size:14px}button.go{width:100%;margin-top:16px;font-size:18px;font-weight:700;padding:14px;border:0;border-radius:10px;background:#8ab4ff;color:#111}
.m{margin-top:16px;padding:12px 14px;border-radius:10px;display:none;line-height:1.4}.ok{background:#1f4d2e}.er{background:#5a2323}</style></head>
<body><div class="b"><h1>&#127908; Пошук для Каганця</h1><p>Введіть код з телевізора. Потім скажіть або напишіть, що шукати — і це з’явиться на телевізорі.</p>
<label>Код з телевізора</label><input id="code" inputmode="numeric" maxlength="6">
<button class="mic" id="mic" type="button">&#127908;</button><div class="hint" id="hint">Натисніть і скажіть, наприклад: «комедія про собаку»</div>
<label>Або напишіть</label><textarea id="t" placeholder="Що шукати…"></textarea>
<button class="go" id="go" type="button">Надіслати на телевізор</button><div id="m" class="m"></div></div>
<script>
var $=function(i){return document.getElementById(i)},m=$('m');
try{var c=localStorage.getItem('kg_say_code');if(c)$('code').value=c}catch(e){}
var q=new URLSearchParams(location.search);if(q.get('c'))$('code').value=q.get('c');
function msg(ok,t){m.className='m '+(ok?'ok':'er');m.style.display='block';m.textContent=t}
function send(){var text=$('t').value.trim(),code=$('code').value.trim();if(!code)return msg(false,'Введіть код з телевізора');if(!text)return msg(false,'Скажіть або напишіть, що шукати');
try{localStorage.setItem('kg_say_code',code)}catch(e){}
fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:code,text:text})}).then(function(r){return r.json()})
.then(function(d){if(d.ok){msg(true,'Надіслано: «'+text+'»');$('t').value=''}else msg(false,d.msg||'Не вдалося')}).catch(function(){msg(false,'Сервер не відповів')})}
$('go').onclick=send;
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(!SR){$('mic').style.display='none';$('hint').textContent='Голос у цьому браузері недоступний — скористайтесь мікрофоном на клавіатурі телефона'}
else $('mic').onclick=function(){var r=new SR();r.lang='uk-UA';r.interimResults=true;r.maxAlternatives=1;var fin='';
$('mic').classList.add('on');$('hint').textContent='Слухаю…';
r.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;$('t').value=t;fin=t};
r.onerror=function(e){$('hint').textContent=e.error==='not-allowed'?'Дозвольте браузеру мікрофон':'Не почув — спробуйте ще'};
r.onend=function(){$('mic').classList.remove('on');if(fin.trim()){$('hint').textContent='Натисніть і скажіть ще';send()}};
try{r.start()}catch(e){$('mic').classList.remove('on')}};
</script></body></html>"""


AI_PAGE = """<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Ключ AI-пошуку для Каганця</title><style>
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#14161c;color:#eee;display:flex;justify-content:center}
.b{width:100%;max-width:420px;padding:28px 20px}h1{font-size:22px;margin:0 0 6px}p{opacity:.75;margin:0 0 22px;line-height:1.45}a{color:#8ab4ff}
label{display:block;font-size:14px;opacity:.8;margin:14px 0 6px}input{width:100%;box-sizing:border-box;font-size:18px;padding:13px 14px;border-radius:10px;border:1px solid #3a3f4b;background:#1d2029;color:#fff}
#code{font-size:28px;letter-spacing:.3em;text-align:center;font-family:monospace}button{width:100%;margin-top:22px;font-size:18px;font-weight:700;padding:14px;border:0;border-radius:10px;background:#8ab4ff;color:#111}
button:disabled{opacity:.5}.m{margin-top:18px;padding:12px 14px;border-radius:10px;display:none;line-height:1.4}.ok{background:#1f4d2e}.er{background:#5a2323}</style></head>
<body><div class="b"><h1>&#10024; Ключ AI-пошуку для Каганця</h1><p>Введіть код з телевізора і вставте свій ключ Gemini. Безкоштовний ключ: <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> &rarr; Create API key.</p>
<form id="f"><label>Код з телевізора</label><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required>
<label>Ключ Gemini API</label><input id="key" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="AIza…" required>
<button id="go">Зберегти</button></form><div id="m" class="m"></div></div>
<script>
var f=document.getElementById('f'),m=document.getElementById('m'),go=document.getElementById('go');
var q=new URLSearchParams(location.search);if(q.get('c'))document.getElementById('code').value=q.get('c');
f.onsubmit=function(e){e.preventDefault();go.disabled=true;m.style.display='none';
fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:document.getElementById('code').value,key:document.getElementById('key').value.trim()})})
.then(function(r){return r.json()}).then(function(d){m.className='m '+(d.ok?'ok':'er');m.style.display='block';
m.textContent=d.ok?'Готово! Ключ збережено. Телевізор підхопить його сам за кілька секунд.':(d.msg||'Не вдалося зберегти');if(!d.ok)go.disabled=false;})
.catch(function(){m.className='m er';m.style.display='block';m.textContent='Сервер не відповів, спробуйте ще раз';go.disabled=false;});};
</script></body></html>"""


# ---------------- Доступ: сервер «закритий для чужих» ----------------
# Caddy перед онлайн-джерелами й пошуком торентів питає /jm/gate (forward_auth).
# Пропускаємо: коли не закрито, коли ще немає жодного адміна (щоб не замкнутися), адмінів і друзів.
CLAIM = os.environ.get("CLAIM", "/var/lib/jmerge/claim")
_claim_fail = {}


_trusted_ip = {}


def gate_ok(uri, ua, ip=""):
    if not is_locked():
        return True
    own = owners_list()
    if not own:
        return True
    q = urllib.parse.parse_qs(uri.split("?", 1)[1] if "?" in uri else "", keep_blank_values=True)
    me = ((q.get("box_mac") or q.get("token") or [""])[0]).strip().lower()
    now = time.time()
    if me and (me in own or me in friends_list()):
        # відео (TorrServer, /sisi) іде без ID — пускаємо його з тієї ж адреси, звідки щойно заходив свій пристрій
        if ip:
            _trusted_ip[ip] = now + 12 * 3600
            if len(_trusted_ip) > 500:
                for k in [k for k, v in _trusted_ip.items() if v < now]:
                    _trusted_ip.pop(k, None)
        return True
    if ip and _trusted_ip.get(ip, 0) > now:
        return True
    try:
        seen_mark(me, ua)
    except Exception:
        pass
    return False


def claim_admin(params, ip):
    """Перший (чи ще один) адмін: одноразовий 6-значний код з Cloud Shell (lampac/admin.sh)."""
    import hmac
    now = time.time()
    fails = [t for t in _claim_fail.get(ip, []) if now - t < 3600]
    _claim_fail[ip] = fails
    if len(fails) >= 5:
        return 429, {"ok": False, "msg": "Забагато спроб — зачекайте годину"}
    me = (params.get("box_mac") or [""])[0].strip().lower()
    code = re.sub(r"\D", "", (params.get("code") or [""])[0])
    try:
        c, exp = open(CLAIM).read().split()
    except Exception:
        c, exp = "", "0"
    if not ID_RE.match(me or "") or len(code) != 6 or float(exp) < now or not hmac.compare_digest(c.encode(), code.encode()):
        fails.append(now)
        return 200, {"ok": False, "msg": "Код неправильний або застарів"}
    try:
        os.remove(CLAIM)
    except Exception:
        pass
    own = owners_list()
    if me not in own:
        own.append(me)
        save_owners(own)
    fr = [i for i in friends_list() if i != me]
    save_friends(fr)
    req_drop(me)
    return 200, {"ok": True}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, *a):
        pass

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Content-Length", "0")
        self.end_headers()

    def owners_api(self, params, kind="owners"):
        """Керування списками «свої» / «друзі» прямо з Lampa. Доступ — лише зі «своїх» пристроїв."""
        me = (params.get("box_mac") or [""])[0].strip().lower()
        own = owners_list()
        if not me or me not in own:
            return self.reply(403, b'{"error":"not admin"}', "application/json; charset=utf-8")
        if kind == "friends":
            ids, save_owners = friends_list(), save_friends
        else:
            ids, save_owners = own, globals()["save_owners"]
        add = (params.get("add") or [""])[0].strip().lower()
        rem = (params.get("del") or [""])[0].strip().lower()
        nm = (params.get("name") or [None])[0]
        nfor = (params.get("for") or [""])[0].strip().lower()
        msg = ""
        if nfor and nm is not None and (nfor in owners_list() or nfor in friends_list()):
            names_set(nfor, nm)
            msg = "named"
        if add and nm is not None and ID_RE.match(add):
            names_set(add, nm)
        if add:
            if not ID_RE.match(add):
                msg = "bad id"
            elif add not in ids:
                ids.append(add)
                save_owners(ids)
                msg = "added"
        if rem:
            if rem == me:
                msg = "cannot remove yourself"
            elif rem in ids:
                ids.remove(rem)
                save_owners(ids)
                names_set(rem, "")
                msg = "removed"
        nms = names_read()
        out = json.dumps({"me": me, "ids": ids, "msg": msg, "locked": is_locked(), "names": {i: nms[i] for i in ids if i in nms}}, ensure_ascii=False).encode("utf-8")
        self.reply(200, out, "application/json; charset=utf-8")

    def users_api(self, params):
        """Адмін: бачить усіх (адміни, друзі, запити), змінює роль, ім'я, видаляє; відкриває/закриває для гостей."""
        me = (params.get("box_mac") or [""])[0].strip().lower()
        own = owners_list()
        if not me or me not in own:
            return self.reply(403, b'{"error":"not admin"}', "application/json; charset=utf-8")
        g = lambda k: (params.get(k) or [""])[0].strip()
        who, to, nm, msg = g("id").lower(), g("role"), params.get("name"), ""
        fr = friends_list()
        if who and not ID_RE.match(who):
            msg = "bad id"
        elif who and to in ("admin", "friend", "guest"):
            if who == me and to != "admin":
                msg = "self"
            else:
                own = [i for i in own if i != who]
                fr = [i for i in fr if i != who]
                if to == "admin":
                    own.append(who)
                elif to == "friend":
                    fr.append(who)
                save_owners(own)
                save_friends(fr)
                rq = _jread(REQS).get(who) or {}
                if to != "guest" and rq.get("name") and not names_read().get(who):
                    names_set(who, rq["name"])
                req_drop(who)
                if to == "guest":
                    names_set(who, "")
                msg = to
        elif who and g("deny") == "1":
            req_drop(who)
            msg = "denied"
        if who and nm is not None and ID_RE.match(who):
            names_set(who, nm[0])
            msg = msg or "named"
        if g("lock") in ("0", "1"):
            with open(LOCKED, "w", encoding="utf-8") as f:
                f.write(g("lock") + "\n")
            msg = "lock"
        nms, seen, reqs = names_read(), _jread(SEEN), _jread(REQS)
        def card(i, extra=None):
            c = {"id": i, "name": nms.get(i, ""), "dev": (seen.get(i) or {}).get("dev", ""), "t": (seen.get(i) or {}).get("t", 0)}
            if extra:
                c.update(extra)
            return c
        own, fr = owners_list(), friends_list()
        out = {"me": me, "msg": msg, "locked": is_locked(),
               "admins": [card(i) for i in own], "friends": [card(i) for i in fr if i not in own],
               "requests": [card(i, reqs[i]) for i in sorted(reqs, key=lambda k: -reqs[k].get("t", 0)) if i not in own and i not in fr]}
        self.reply(200, json.dumps(out, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

    def lock_api(self, params):
        """Увімкнути/вимкнути «лише свої й друзі». Лише зі «своїх» пристроїв."""
        me = (params.get("box_mac") or [""])[0].strip().lower()
        if not me or me not in owners_list():
            return self.reply(403, b'{"error":"not admin"}', "application/json; charset=utf-8")
        v = (params.get("set") or [""])[0]
        if v in ("0", "1"):
            with open(LOCKED, "w", encoding="utf-8") as f:
                f.write(v + "\n")
        self.reply(200, json.dumps({"locked": is_locked()}).encode("utf-8"), "application/json; charset=utf-8")

    def whoami(self, params):
        me = (params.get("box_mac") or [""])[0].strip().lower()
        own = owners_list()
        known = bool(me) and (me in own or me in friends_list())
        locked = is_locked()
        try:
            seen_mark(me, self.headers.get("User-Agent"))   # запит адміну — лише коли людина сама надішле ім'я й пошту
        except Exception:
            pass
        role = "admin" if me in own else "friend" if known else "guest"
        out = {"id": me, "locked": locked, "allowed": known or not locked or not own, "owner": me in own, "role": role, "admins": len(own),
               "name": names_read().get(me, "")}
        self.reply(200, json.dumps(out).encode("utf-8"), "application/json; charset=utf-8")

    def aikey_api(self, params):
        # ключ Gemini зберігається на сервері: читати можуть свої й друзі, змінювати — лише свої
        me = (params.get("box_mac") or [""])[0].strip().lower()
        own = owners_list()
        if not me or not (me in own or me in friends_list() or not own):
            return self.reply(403, b'{"ok":false}', "application/json")
        self.reply(200, json.dumps({"ok": True, "key": aikey_get()}).encode("utf-8"), "application/json; charset=utf-8")

    def do_POST(self):
        if self.path.split("?", 1)[0] in ("/jm/say", "/jm/say/"):
            try:
                n = int(self.headers.get("Content-Length") or 0)
                data = json.loads(self.rfile.read(min(n, 4096)).decode("utf-8") or "{}")
            except Exception:
                return self.reply(400, b'{"ok":false}', "application/json")
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or self.client_address[0]).split(",")[0].strip()
            code, res = say_put(data, ip)
            return self.reply(code, json.dumps(res, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.split("?", 1)[0] in ("/jm/ai", "/jm/ai/"):
            try:
                n = int(self.headers.get("Content-Length") or 0)
                data = json.loads(self.rfile.read(min(n, 4096)).decode("utf-8") or "{}")
            except Exception:
                return self.reply(400, b'{"ok":false}', "application/json")
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or self.client_address[0]).split(",")[0].strip()
            code, res = ai_pair_use(data, ip)
            return self.reply(code, json.dumps(res, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.split("?", 1)[0] in ("/jm/defaults", "/jm/defaults/"):
            # стартові налаштування Каганця: зберігати може лише адмін
            try:
                n = int(self.headers.get("Content-Length") or 0)
                if n > 200000:
                    return self.reply(413, b'{"ok":false}', "application/json")
                data = json.loads(self.rfile.read(n).decode("utf-8") or "{}")
            except Exception:
                return self.reply(400, b'{"ok":false}', "application/json")
            me = str(data.get("box_mac") or "").strip().lower()
            own = owners_list()
            if not me or (own and me not in own):
                return self.reply(403, b'{"ok":false}', "application/json")
            vals = data.get("data")
            if not isinstance(vals, dict):
                return self.reply(400, b'{"ok":false}', "application/json")
            clean = {str(k)[:80]: str(v)[:4000] for k, v in list(vals.items())[:600]}
            ver = str(int(time.time()))
            _jwrite(DEFAULTS, {"ver": ver, "data": clean})
            return self.reply(200, json.dumps({"ok": True, "ver": ver, "count": len(clean)}).encode("utf-8"), "application/json; charset=utf-8")
        if not self.path.startswith("/jm/aikey"):
            return self.reply(404, b"not found", "text/plain")
        try:
            n = int(self.headers.get("Content-Length") or 0)
            data = json.loads(self.rfile.read(min(n, 4096)).decode("utf-8") or "{}")
        except Exception:
            return self.reply(400, b'{"ok":false}', "application/json")
        me = str(data.get("box_mac") or "").strip().lower()
        own = owners_list()
        if not me or (own and me not in own):
            return self.reply(403, b'{"ok":false}', "application/json")
        ok = aikey_set(str(data.get("key") or ""))
        self.reply(200 if ok else 400, json.dumps({"ok": ok}).encode("utf-8"), "application/json; charset=utf-8")

    def do_GET(self):
        qs = self.path.split("?", 1)[1] if "?" in self.path else ""
        params = urllib.parse.parse_qs(qs, keep_blank_values=True)
        if self.path.startswith("/jm/health"):
            return self.reply(200, json.dumps(tracker_health()).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/ratings"):
            return self.reply(200, json.dumps(ratings_info(params)).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/audio"):
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or "").split(",")[0].strip()
            if not gate_ok(self.path, self.headers.get("User-Agent"), ip):
                return self.reply(403, b'{"a":[],"q":"","p":0}', "application/json")
            return self.reply(200, json.dumps(audio_info(params)).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/owners"):
            return self.owners_api(params)
        if self.path.startswith("/jm/friends"):
            return self.owners_api(params, "friends")
        if self.path.startswith("/jm/lock"):
            return self.lock_api(params)
        if self.path.startswith("/jm/gate"):
            uri = self.headers.get("X-Forwarded-Uri") or ""
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or "").split(",")[0].strip()
            ok = gate_ok(uri, self.headers.get("User-Agent"), ip)
            return self.reply(200 if ok else 403, b"ok" if ok else "Немає доступу: попросіть адміна Каганця додати цей пристрій".encode("utf-8"), "text/plain; charset=utf-8")
        if self.path.startswith("/jm/askaccess"):
            me = (params.get("box_mac") or [""])[0].strip().lower()
            ok = req_ask(me, self.headers.get("User-Agent"), (params.get("name") or [""])[0], (params.get("mail") or [""])[0])
            return self.reply(200, json.dumps({"ok": ok}).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/claim"):
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or self.client_address[0]).split(",")[0].strip()
            code, data = claim_admin(params, ip)
            return self.reply(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/whoami"):
            return self.whoami(params)
        if self.path.startswith("/jm/users"):
            return self.users_api(params)
        if self.path.startswith("/jm/aikey"):
            return self.aikey_api(params)
        if self.path.startswith("/jm/defaults"):
            d = _jread(DEFAULTS)
            return self.reply(200, json.dumps({"ok": True, "ver": d.get("ver", ""), "data": d.get("data", {})}, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.split("?", 1)[0] in ("/jm/say", "/jm/say/"):
            return self.reply(200, SAY_PAGE.encode("utf-8"), "text/html; charset=utf-8")
        if self.path.startswith("/jm/homecert"):
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or self.client_address[0]).split(",")[0].strip()
            code, data = homecert_get(params, ip)
            return self.reply(code, json.dumps(data).encode("utf-8"), "application/json")
        if self.path.startswith("/jm/saypair"):
            code, data = say_pair_new()
            return self.reply(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/sayget"):
            code, data = say_get(params)
            return self.reply(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.split("?", 1)[0] in ("/jm/ai", "/jm/ai/"):
            return self.reply(200, AI_PAGE.encode("utf-8"), "text/html; charset=utf-8")
        if self.path.startswith("/jm/aipair"):
            code, data = ai_pair_new()
            return self.reply(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        is_all = "/indexers/all/results" in self.path.lower() and is_owner(params)

        fwd = {"Accept-Encoding": "identity"}
        for h in ("Host", "User-Agent", "Cookie", "Authorization", "X-Forwarded-For", "X-Forwarded-Proto", "X-Real-IP"):
            if self.headers.get(h):
                fwd[h] = self.headers.get(h)

        res = {}
        tl = threading.Thread(target=lambda: res.__setitem__("l", fetch(LAMPAC + urllib.parse.quote(self.path, safe="/?&=%:+,;@[]!$'()*~"), fwd, 25)))
        tp = threading.Thread(target=lambda: res.__setitem__("p", polish_cached(params)), daemon=True) if is_all else None
        tl.start()
        if tp:
            tp.start()
        tl.join()
        if tp:
            tp.join(PL_WAIT)   # польські — лише якщо встигли (або є в кеші); інакше без них, вони докешуються у фоні

        status, headers, body = res.get("l", (0, {}, b""))
        data = None
        if status == 200:
            try:
                data = json.loads(body.decode("utf-8", "replace"))
            except Exception:
                data = None
            if not isinstance(data, dict):
                # Lampac відповів чимось не-JSON — віддаємо як є
                return self.reply(200, body, headers.get("Content-Type", "application/json"))
        if data is None:
            data = {"Results": []}

        polish = res.get("p") or []
        if polish:
            have = {btih(i) for i in data.get("Results") or [] if btih(i)}
            add = [p for p in polish if not btih(p) or btih(p) not in have]
            data["Results"] = (data.get("Results") or []) + add

        out = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.reply(200, out, "application/json; charset=utf-8")



    def reply(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    class QuietServer(ThreadingHTTPServer):
        # Lampa часто кидає запит, не дочекавшись (постери, вихід з екрана) — це не помилка, не засмічуємо журнал
        daemon_threads = True

        def handle_error(self, request, client_address):
            import sys
            e = sys.exc_info()[1]
            if isinstance(e, (ConnectionResetError, BrokenPipeError, ConnectionAbortedError, TimeoutError)):
                return
            ThreadingHTTPServer.handle_error(self, request, client_address)

    QuietServer(("127.0.0.1", PORT), Handler).serve_forever()
