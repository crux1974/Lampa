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


# ---------------- «Мій Filmix»: кожен пристрій входить у свій акаунт ----------------
import hashlib
import random
import string
import time

KIT = os.environ.get("KIT", "/var/lib/jmerge/kit")
FX_HOSTS = ["http://filmixapp.cyou", "http://filmixapp.vip", "http://fxapp.biz"]
FX_DEV_DEFAULT = "user_dev_apk=2.2.13&user_dev_name=Xiaomi&user_dev_os=12&user_dev_vendor=Xiaomi"
FXDEV_FILE = os.environ.get("FXDEV_FILE", "/var/lib/jmerge/fxdev")


def fx_dev():
    """Як Lampac представляється Filmix (пристрій). Вхід робимо від імені ТОГО САМОГО пристрою,
    інакше Filmix бачить ключ на «чужому» пристрої і віддає рекламу замість фільмів."""
    try:
        q = urllib.parse.parse_qs(open(FXDEV_FILE, encoding="utf-8").read().strip())
        parts = ["%s=%s" % (k, urllib.parse.quote(q[k][0])) for k in ("user_dev_apk", "user_dev_name", "user_dev_os", "user_dev_vendor") if q.get(k)]
        if parts:
            return "&".join(parts), (q.get("user_dev_id") or [""])[0]
    except Exception:
        pass
    return FX_DEV_DEFAULT, ""


def fx_newid():
    d = fx_dev()[1]
    return d or "".join(random.choice(string.ascii_lowercase + string.digits) for _ in range(16))
_fx_pending = {}  # пристрій -> {code, user_code, dev_id, t}


def fx_get(path):
    for h in FX_HOSTS:
        st, _, body = fetch(h + path, {"Accept-Encoding": "identity", "User-Agent": "Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36"}, 12)
        if st == 200 and body:
            try:
                return json.loads(body.decode("utf-8", "replace"))
            except Exception:
                continue
    return None


def kit_key(params):
    """Під яким ім'ям Lampac шукає налаштування цього пристрою (kit.uidIdentity).
    Спільний Filmix — лише для пристроїв адміна. Друзі й решта мають СВІЙ Filmix: кожен
    пристрій активує власний акаунт кодом на filmix.my/consoles."""
    dev = ((params.get("token") or params.get("box_mac") or [""])[0]).strip().lower()
    if not dev:
        return "", ""
    own = owners_list()
    return dev, (own[0] if own and dev in own else dev)


def kit_file(key):
    m = hashlib.md5(key.encode("utf-8")).hexdigest()
    return os.path.join(KIT, m[0], m)


def kit_read(key):
    try:
        with open(kit_file(key), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def kit_write(key, data):
    f = kit_file(key)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    with open(f, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False)


FXDEVS = os.environ.get("FXDEVS", "/var/lib/jmerge/fxdevs")


def fxdevs_set(key, on):
    try:
        with open(FXDEVS, encoding="utf-8") as f:
            ids = [l.strip() for l in f if l.strip()]
    except Exception:
        ids = []
    if on and key not in ids:
        ids.append(key)
    elif not on and key in ids:
        ids.remove(key)
    else:
        return
    with open(FXDEVS, "w", encoding="utf-8") as f:
        f.write("\n".join(ids) + "\n")


def fx_date(v):
    """Дата з профілю Filmix у вигляді ДД.ММ.РРРР (рядок, дата з часом або unix-час)."""
    if v is None or v is False:
        return ""
    sv = str(v).strip()
    if re.fullmatch(r"\d{9,11}", sv):
        try:
            return time.strftime("%d.%m.%Y", time.gmtime(int(sv)))
        except Exception:
            return ""
    m = re.search(r"(\d{4})-(\d{2})-(\d{2})", sv)
    if m:
        return "%s.%s.%s" % (m.group(3), m.group(2), m.group(1))
    m = re.search(r"\d{2}\.\d{2}\.\d{4}", sv)
    return m.group(0) if m else ""


def fx_info(u):
    """Підписка з профілю Filmix: PRO / PRO+ і до якого числа."""
    plus = any(v for k, v in u.items() if "plus" in k.lower() and isinstance(v, (bool, int)) and not isinstance(v, str) and v)
    pro = bool(u.get("is_pro")) or plus
    plan = "PRO+" if plus else "PRO" if pro else ""
    until, best = "", -1
    for k, v in u.items():
        kl = k.lower()
        if not any(w in kl for w in ("pro", "expire", "until", "end", "paid")):
            continue
        d = fx_date(v)
        if not d:
            continue
        score = (2 if "plus" in kl else 1) if plus else (2 if "plus" not in kl else 1)
        if score > best:
            until, best = d, score
    return {"pro": pro, "plan": plan, "until": until, "login": u.get("login") or "", "checked": int(time.time())}


FXTV = "https://api.filmix.tv"
FXTV_UA = "Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) 76.0.3809.146/6.0 TV Safari/537.36"


def fxtv_check(user, pw):
    """Перевіряє логін і пароль у новому Filmix (той самий вхід, що робить Lampac для FilmixTV)."""
    try:
        rq = urllib.request.Request(FXTV + "/api-fx/request-token", headers={"User-Agent": FXTV_UA})
        h = json.loads(urllib.request.urlopen(rq, timeout=20).read().decode("utf-8")).get("token")
        if not h:
            return False, "Filmix не відповів, спробуйте пізніше"
        body = json.dumps({"user_name": user, "user_passw": pw, "session": True}).encode("utf-8")
        rq = urllib.request.Request(FXTV + "/api-fx/auth", data=body, method="POST",
                                    headers={"User-Agent": FXTV_UA, "hash": h, "Content-Type": "application/json"})
        try:
            r = json.loads(urllib.request.urlopen(rq, timeout=20).read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            try:
                r = json.loads(e.read().decode("utf-8"))
            except Exception:
                r = {}
        if r.get("accessToken"):
            return True, ""
        return False, str(r.get("msg") or "Неправильний логін або пароль")
    except Exception:
        return False, "Filmix не відповів, спробуйте пізніше"


def fxtv_login(data):
    dev, key = kit_key({"token": [str(data.get("token") or "")]})
    if not dev or not ID_RE.match(dev):
        return 400, {"ok": False, "msg": "Немає ключа пристрою — перезапустіть Каганець"}
    user, pw = str(data.get("user") or "").strip(), str(data.get("pass") or "")
    if not user or not pw:
        return 200, {"ok": False, "msg": "Потрібні логін і пароль"}
    if not fxtv_session(user, pw, force=True):
        msg = _fxtv_err.get(user) or "Не вдалося увійти"
        if "5" in msg and ("устройств" in msg or "пристро" in msg):
            msg = "У вашому акаунті Filmix уже 5 пристроїв. Видаліть зайві на сайті Filmix (Профіль → Пристрої) і спробуйте ще раз"
        return 200, {"ok": False, "msg": msg}
    kit = kit_read(key)
    kit.pop("Filmix", None)
    kit["FilmixTV"] = {"enable": True, "user_apitv": user, "passwd_apitv": pw}
    kit_write(key, kit)
    return 200, {"ok": True, "on": True, "login": user}


def fx_api(path, params):
    dev, key = kit_key(params)
    if not dev or not ID_RE.match(dev):
        return 400, {"ok": False, "msg": "Немає ключа пристрою — онови плагін «Filmix»"}
    if path.endswith("/adopt"):
        # пристрій отримав постійний ключ (номер телевізора/Android) — переносимо активацію зі старого ключа
        old = (params.get("from") or [""])[0].strip().lower()
        # ключ, скопійований з пристрою адміна (синхронізація налаштувань), — не переносимо: інакше друг отримав би Filmix адміна
        if old in owners_list() and dev not in owners_list():
            return 200, {"ok": True, "moved": False}
        if old and ID_RE.match(old) and old != key and not (kit_read(key).get("Filmix") or {}).get("token"):
            ok = kit_read(old)
            if (ok.get("Filmix") or {}).get("token"):
                kit_write(key, ok)
                fxdevs_set(key, True)
                return 200, {"ok": True, "moved": True}
        return 200, {"ok": True, "moved": False}
    kit = kit_read(key)
    fx = kit.get("Filmix") or {}

    tv = kit.get("FilmixTV") or {}
    if path.endswith("/status") and tv.get("user_apitv"):
        return 200, fxtv_status(tv.get("user_apitv"), tv.get("passwd_apitv"))
    if path.endswith("/status"):
        if fx.get("token"):
            fxdevs_set(key, True)
        # раз на 6 годин оновлюємо дані підписки з Filmix
        if fx.get("token") and time.time() - int(fx.get("checked") or 0) > 6 * 3600:
            r = fx_get("/api/v2/user_profile?%s&user_dev_id=%s&user_dev_token=%s" % (fx_dev()[0], fx.get("dev_id") or "lampa" + dev[:10], fx["token"]))
            u = (r or {}).get("user_data") or {}
            if u.get("login"):
                fx.update(fx_info(u))
                kit["Filmix"] = fx
                kit_write(key, kit)
        return 200, {"ok": True, "login": fx.get("login") or "", "pro": bool(fx.get("pro")), "plan": fx.get("plan") or "",
                     "until": fx.get("until") or "", "on": bool(fx.get("token")), "server": False}

    if path.endswith("/token"):
        tok = ((params.get("value") or [""])[0]).strip()
        if not re.match(r"^[A-Za-z0-9]{16,64}$", tok):
            return 200, {"ok": False, "msg": "Неправильний токен (лише латинські літери й цифри, 16–64 символи)"}
        dev_id = fx_newid()
        r = fx_get("/api/v2/user_profile?%s&user_dev_id=%s&user_dev_token=%s" % (fx_dev()[0], dev_id, tok))
        u = (r or {}).get("user_data") or {}
        if r is not None and not u.get("login"):
            return 200, {"ok": False, "msg": "Filmix не прийняв цей токен"}
        info = fx_info(u)
        if not info["login"]:
            info["login"] = "токен"
            info["checked"] = 0
        kit["Filmix"] = dict({"enable": True, "token": tok, "dev_id": dev_id}, **info)
        kit_write(key, kit)
        fxdevs_set(key, True)
        return 200, dict({"ok": True}, **info)

    if path.endswith("/qrstart"):
        return fxqr_start(key)

    if path.endswith("/qrcheck"):
        return fxqr_check(key)

    if path.endswith("/start"):
        dev_id = fx_newid()
        r = fx_get("/api/v2/token_request?%s&user_dev_id=%s&user_dev_token=" % (fx_dev()[0], dev_id))
        if not r or not r.get("code") or not r.get("user_code"):
            return 502, {"ok": False, "msg": "Filmix не відповів, спробуй пізніше"}
        _fx_pending[dev] = {"code": r["code"], "user_code": r["user_code"], "dev_id": dev_id, "t": time.time()}
        return 200, {"ok": True, "user_code": r["user_code"], "url": "filmix.my/consoles"}

    if path.endswith("/check"):
        p = _fx_pending.get(dev)
        if not p or time.time() - p["t"] > 900:
            return 200, {"ok": False, "msg": "Код застарів — натисни «Увійти» ще раз"}
        r = fx_get("/api/v2/user_profile?%s&user_dev_id=%s&user_dev_token=%s" % (fx_dev()[0], p["dev_id"], p["code"]))
        u = (r or {}).get("user_data") or {}
        if not u.get("login"):
            return 200, {"ok": False, "wait": True, "msg": "Ще не підтверджено на сайті Filmix"}
        info = fx_info(u)
        kit["Filmix"] = dict({"enable": True, "token": p["code"], "dev_id": p["dev_id"]}, **info)
        kit_write(key, kit)
        fxdevs_set(key, True)
        _fx_pending.pop(dev, None)
        return 200, dict({"ok": True}, **info)

    if path.endswith("/logout"):
        kit.pop("Filmix", None)
        kit.pop("FilmixTV", None)
        kit_write(key, kit)
        fxdevs_set(key, False)
        return 200, {"ok": True}

    return 404, {"ok": False}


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
        status, _, body = fetch(url, {"Accept-Encoding": "identity"}, 15)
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


# ---------- Розумний пошук через Claude (ключ Anthropic лише на сервері) ----------
CLAUDE_KEY_FILE = os.environ.get("CLAUDE_KEY_FILE", "/var/lib/jmerge/anthropic.key")
CLAUDE_MODEL = os.environ.get("CLAUDE_MODEL", "claude-haiku-5-5")
_claude_cache = {}


def claude_key():
    try:
        with open(CLAUDE_KEY_FILE, encoding="utf-8") as f:
            return f.read().strip()
    except Exception:
        return ""


def claude_ask(q):
    key = claude_key()
    if not key:
        return 503, {"ok": False, "msg": "На сервері немає ключа Claude"}
    q = re.sub(r"\s+", " ", q).strip()[:300]
    if len(q) < 2:
        return 200, {"ok": False, "msg": "Порожній запит"}
    hit = _claude_cache.get(q.lower())
    if hit and time.time() - hit[0] < 3600:
        return 200, {"ok": True, "items": hit[1], "cached": True}
    prompt = ("You are a film and TV recommendation engine for a home media player. "
              "The user writes in Ukrainian, Russian, Polish or English. Request: «" + q + "».\n"
              'Return ONLY JSON of the form {"items":[{"title":"original title","year":2014,"type":"movie"}]} — '
              "ALWAYS return 15 to 18 REAL, existing films or series, best match first — never fewer than 12. "
              'type is "movie" or "tv". If the user describes or names one specific film, put that film first and fill the rest with the most similar films. '
              'If the user asks for series, return only "tv". No comments, no markdown.')
    body = json.dumps({"model": CLAUDE_MODEL, "max_tokens": 1500, "temperature": 0.6,
                       "messages": [{"role": "user", "content": prompt}]}).encode("utf-8")
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", data=body, method="POST", headers={
        "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=40) as r:
            d = json.loads(r.read().decode("utf-8", "replace"))
    except urllib.error.HTTPError as e:
        msg = ""
        try:
            msg = json.loads(e.read().decode("utf-8", "replace")).get("error", {}).get("message", "")
        except Exception:
            pass
        return 200, {"ok": False, "code": e.code, "msg": "Claude: помилка %s %s" % (e.code, msg[:120])}
    except Exception as e:
        return 200, {"ok": False, "msg": "Claude не відповів: %s" % str(e)[:80]}
    txt = "".join(c.get("text", "") for c in (d.get("content") or []) if c.get("type") == "text")
    items = []
    try:
        m = re.search(r"\{[\s\S]*\}|\[[\s\S]*\]", txt)
        o = json.loads(m.group(0) if m else txt)
        items = o if isinstance(o, list) else (o.get("items") or [])
    except Exception:
        pass
    items = [i for i in items if isinstance(i, dict) and i.get("title")][:24]
    if not items:
        return 200, {"ok": False, "msg": "Claude не дав списку — сформулюйте інакше"}
    _claude_cache[q.lower()] = (time.time(), items)
    return 200, {"ok": True, "items": items}


def btih(item):
    m = BTIH.search(item.get("MagnetUri") or "")
    return m.group(1).lower() if m else None


# ===================== Власний Filmix (новий API) — кожен пристрій зі своїм акаунтом =====================
FXTV_DIR = os.environ.get("FXTV_DIR", "/var/lib/jmerge/fxtv")
_fxtv_sess = {}
_fxtv_lock = threading.Lock()


def _fxtv_req(path, sess=None, data=None, method=None, auth=True):
    h = {"User-Agent": FXTV_UA, "Accept": "application/json"}
    if sess:
        h["hash"] = sess.get("hash", "")
        if auth and sess.get("access"):
            h["Authorization"] = "Bearer " + sess["access"]
    if data is not None:
        h["Content-Type"] = "application/json"
        data = json.dumps(data).encode("utf-8")
    rq = urllib.request.Request(FXTV + "/api-fx/" + path, data=data, method=method, headers=h)
    try:
        r = urllib.request.urlopen(rq, timeout=25)
        return r.status, json.loads(r.read().decode("utf-8") or "null")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read().decode("utf-8") or "null")
        except Exception:
            return e.code, None
    except Exception:
        return 0, None


def _fxtv_file(user):
    return os.path.join(FXTV_DIR, hashlib.md5(user.encode("utf-8")).hexdigest() + ".json")


def _fxtv_save(user, s):
    try:
        os.makedirs(FXTV_DIR, exist_ok=True)
        tmp = _fxtv_file(user) + ".tmp"
        with open(tmp, "w") as f:
            json.dump(s, f)
        os.chmod(tmp, 0o600)
        os.replace(tmp, _fxtv_file(user))
    except Exception:
        pass


LAMPAC_CACHE = os.environ.get("LAMPAC_CACHE", "/opt/lampac-ng/cache")
_fxtv_err = {}


def _fxtv_from_lampac(user):
    """Сесія, яку вже створив Lampac для цього акаунта: той самий «пристрій» у Filmix, нового не додаємо."""
    try:
        h = open(os.path.join(LAMPAC_CACHE, "filmixtv-%s.hash" % hashlib.md5(user.encode("utf-8")).hexdigest())).read().strip()
        if not h:
            return {}
        s = {"hash": h}
        try:
            a = open(os.path.join(LAMPAC_CACHE, "filmixtv-%s.auth" % hashlib.md5(h.encode("utf-8")).hexdigest())).read()
            m = re.search(r'"refreshToken": ?"([^"]+)"', a)
            if m:
                s["refresh"] = m.group(1)
        except Exception:
            pass
        return s
    except Exception:
        return {}


def fxtv_session(user, pw, force=False):
    """Сесія {hash, access, refresh, t} для акаунта. Один «пристрій» на акаунт: hash не міняємо, лише поновлюємо токен."""
    with _fxtv_lock:
        s = _fxtv_sess.get(user)
        if s is None:
            try:
                s = json.load(open(_fxtv_file(user)))
            except Exception:
                s = {}
        if not s.get("hash"):
            s = _fxtv_from_lampac(user) or {}
        if not force and s.get("access") and time.time() - s.get("t", 0) < 3000:
            return s
        new_dev = False
        if not s.get("hash"):
            code, r = _fxtv_req("request-token")
            if not isinstance(r, dict) or not r.get("token"):
                _fxtv_err[user] = "Filmix не відповів, спробуйте пізніше"
                return None
            s = {"hash": r["token"]}
            new_dev = True
        r = None
        if s.get("refresh") and not force:   # при вході (force) пароль перевіряємо завжди, а не лише поновлюємо токен
            code, r = _fxtv_req("refresh?refreshToken=" + urllib.parse.quote(s["refresh"]), s, auth=False)
        if (not isinstance(r, dict) or not r.get("accessToken")) and not pw and s.get("refresh"):
            code, r = _fxtv_req("refresh?refreshToken=" + urllib.parse.quote(s["refresh"]), s, auth=False)
        if (not isinstance(r, dict) or not r.get("accessToken")) and pw:
            code, r = _fxtv_req("auth", s, {"user_name": user, "user_passw": pw, "session": True}, "POST", auth=False)
        if not isinstance(r, dict) or not r.get("accessToken"):
            msg = (r or {}).get("message") or (r or {}).get("msg") if isinstance(r, dict) else None
            msg = str(msg or "Неправильний логін або пароль")
            if "логин или пароль" in msg:
                msg = "Неправильний логін або пароль"
            _fxtv_err[user] = msg
            if not new_dev:   # старий hash лишаємо — це вже зареєстрований пристрій
                _fxtv_sess[user] = s
                _fxtv_save(user, s)
            return None
        s.update({"access": r["accessToken"], "refresh": r.get("refreshToken") or s.get("refresh"), "t": time.time()})
        _fxtv_sess[user] = s
        _fxtv_save(user, s)
        _fxtv_err.pop(user, None)
        return s


_fxtv_me = {}


def fxtv_status(user, pw):
    """Стан акаунта для Налаштування → Filmix: ім'я, PRO / PRO+, до якої дати."""
    res = {"ok": True, "on": True, "tv": True, "login": user, "pro": False, "plan": "", "until": "", "server": False}
    c = _fxtv_me.get(user)
    if not c or time.time() - c[0] > 600:
        code, me = fxtv_get("me", user, pw)
        c = (time.time(), me if isinstance(me, dict) else {})
        if c[1]:
            _fxtv_me[user] = c
    me = c[1]
    if not me:
        return res
    dn = (me.get("display_name") or "").strip()
    res["login"] = (dn if dn and dn != "-" else "") or me.get("login") or me.get("user_name") or user
    plus = me.get("is_pro_plus") or me.get("pro_plus")
    pro = plus or me.get("is_pro") or me.get("pro") or (me.get("pro_days_left") or 0) > 0
    res["pro"] = bool(pro)
    res["plan"] = "PRO+" if plus else ("PRO" if pro else "")
    d = str(me.get("pro_date") or "")
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", d)
    if pro and m:
        res["until"] = "%s.%s.%s" % (m.group(3), m.group(2), m.group(1))
        if me.get("pro_days_left") is not None:
            res["until"] += " (залишилось %s дн.)" % me.get("pro_days_left")
    return res


# ===================== Filmix: вхід через QR (як на filmix.tv/login) =====================
# Телевізор показує QR; людина відкриває його на телефоні, входить у СВІЙ акаунт на сайті Filmix
# і підтверджує. Сайт надсилає токени через WebSocket (wss://filmix.tv/ws) — пароль ми не бачимо.
import base64 as _b64, socket as _socket, ssl as _ssl, struct
import http.cookiejar as _cj

def _ws_open(host="filmix.tv", path="/ws", timeout=20):
    raw = _socket.create_connection((host, 443), timeout=timeout)
    s = _ssl.create_default_context().wrap_socket(raw, server_hostname=host)
    key = _b64.b64encode(os.urandom(16)).decode()
    req = ("GET %s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
           "Sec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\nOrigin: https://%s\r\n"
           "User-Agent: Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) TV Safari/537.36\r\n\r\n") % (path, host, key, host)
    s.sendall(req.encode())
    buf = b""
    while b"\r\n\r\n" not in buf:
        c = s.recv(4096)
        if not c:
            raise IOError("ws: closed during handshake")
        buf += c
    head, rest = buf.split(b"\r\n\r\n", 1)
    if b" 101 " not in head.split(b"\r\n")[0]:
        raise IOError("ws: " + head.split(b"\r\n")[0].decode("latin1"))
    return [s, rest]

def _ws_send(w, text):
    data = text.encode("utf-8"); mask = os.urandom(4); n = len(data)
    hdr = bytes([0x81]) + (bytes([0x80 | n]) if n < 126 else bytes([0x80 | 126]) + struct.pack(">H", n) if n < 65536 else bytes([0x80 | 127]) + struct.pack(">Q", n))
    w[0].sendall(hdr + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(data)))

def _ws_read(w, n):
    while len(w[1]) < n:
        c = w[0].recv(65536)
        if not c:
            raise IOError("ws: closed")
        w[1] += c
    out, w[1] = w[1][:n], w[1][n:]
    return out

def _ws_recv(w):
    """Повертає текст наступного повідомлення (ping відповідаємо самі)."""
    while True:
        b1, b2 = _ws_read(w, 2)
        op, n = b1 & 0x0F, b2 & 0x7F
        if n == 126: n = struct.unpack(">H", _ws_read(w, 2))[0]
        elif n == 127: n = struct.unpack(">Q", _ws_read(w, 8))[0]
        mask = _ws_read(w, 4) if b2 & 0x80 else None
        data = _ws_read(w, n)
        if mask: data = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
        if op == 0x9:   # ping → pong
            m = os.urandom(4); w[0].sendall(bytes([0x8A, 0x80 | len(data)]) + m + bytes(b ^ m[i % 4] for i, b in enumerate(data)))
            continue
        if op == 0x8:
            raise IOError("ws: closed by server")
        if op in (0x1, 0x0):
            return data.decode("utf-8", "replace")


_fxqr = {}   # ключ kit -> {state, link, svg, t, msg}
FXQR_TTL = 15 * 60


def fxqr_page():
    jar = _cj.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    h = op.open(urllib.request.Request("https://filmix.tv/login", headers={"User-Agent": FXTV_UA}), timeout=20).read().decode("utf-8", "replace")
    code = re.search(r'id="qr-code"[^>]*>\s*([A-Za-z0-9]+)\s*<', h)
    link = re.search(r'href="([^"]*tv\.php\?[^"]+)"', h)
    svg = re.search(r'src="(data:image/svg\+xml;base64,[A-Za-z0-9+/=]+)"', h)
    if not code:
        return None
    link = link.group(1).replace("&amp;", "&") if link else ""
    hm = re.search(r"[?&]hash=([0-9a-f]+)", link)
    hsh = hm.group(1) if hm else next((c.value for c in jar if c.name == "hash1"), "")
    if not hsh:
        return None
    if not link.startswith("http"):   # посилання на сторінці буває не завжди — будуємо як на filmix.tv
        link = "https://filmix.lat/tv.php?code=%s&hash=%s" % (code.group(1), hsh)
    return {"code": code.group(1), "link": link, "hash": hsh, "svg": svg.group(1) if svg else ""}


def _fxqr_wait(key, p):
    st = _fxqr[key]
    end = time.time() + FXQR_TTL
    delay = 1
    while time.time() < end and st.get("state") == "wait":
        w = None
        try:
            w = _ws_open()
            _ws_send(w, json.dumps({"action": "qr-auth", "message": p["code"]}))
            delay = 1
            while time.time() < end and st.get("state") == "wait":
                w[0].settimeout(min(60, max(1, end - time.time())))
                try:
                    msg = _ws_recv(w)
                except _socket.timeout:
                    continue
                try:
                    res = json.loads(msg)
                except Exception:
                    continue
                if not isinstance(res, dict):
                    continue
                if res.get("error"):
                    e = str(res["error"])
                    st.update(state="err", msg="Досягнуто ліміту пристроїв Filmix — видаліть старий на filmix.gg/consoles і спробуйте знову"
                              if "больше" in e else ("Filmix: " + e))
                    return
                acc = res.get("access-token") or res.get("accessToken")
                ref = res.get("refresh-token") or res.get("refreshToken")
                if acc and ref:
                    user = "qr:" + key
                    sess = {"hash": p["hash"], "access": acc, "refresh": ref, "t": time.time()}
                    with _fxtv_lock:
                        _fxtv_sess[user] = sess
                        _fxtv_save(user, sess)
                    _fxtv_me.pop(user, None)
                    kit = kit_read(key)
                    kit.pop("Filmix", None)
                    kit["FilmixTV"] = {"enable": True, "user_apitv": user, "passwd_apitv": ""}
                    kit_write(key, kit)
                    fxdevs_set(key, True)
                    st.update(state="ok")
                    return
        except Exception as e:
            print("fxqr: %r" % (e,), flush=True)   # видно в journalctl -u jmerge
            time.sleep(min(delay, 30))
            delay *= 2
        finally:
            try:
                w and w[0].close()
            except Exception:
                pass
    if st.get("state") == "wait":
        st.update(state="err", msg="QR-код застарів — візьміть новий")


def fxqr_start(key):
    old = _fxqr.get(key)
    if old and old.get("state") == "wait" and time.time() - old["t"] < FXQR_TTL - 60:
        return 200, {"ok": True, "link": old["link"], "svg": old["svg"], "short": old.get("short", "")}
    try:
        p = fxqr_page()
    except Exception:
        p = None
    if not p:
        return 502, {"ok": False, "msg": "Filmix не відповів, спробуйте пізніше"}
    _fxqr[key] = {"state": "wait", "link": p["link"], "svg": p["svg"], "t": time.time(), "short": fxshort_new(p["link"])}
    threading.Thread(target=_fxqr_wait, args=(key, p), daemon=True).start()
    return 200, {"ok": True, "link": p["link"], "svg": p["svg"], "short": _fxqr[key]["short"]}


# короткий код для телефона: kaganets.pp.ua/jm/fx → 6 цифр → сторінка підтвердження Filmix
_fxshort = {}        # код -> (посилання Filmix, до коли)
_fxshort_fail = {}   # ip -> [час невдалих спроб]


def fxshort_new(link):
    now = time.time()
    for c in [c for c, v in _fxshort.items() if v[1] < now]:
        _fxshort.pop(c, None)
    while True:
        c = "%06d" % random.SystemRandom().randrange(1000000)
        if c not in _fxshort:
            break
    _fxshort[c] = (link, now + FXQR_TTL)
    return c


def fxshort_go(code, ip):
    now = time.time()
    fails = [t for t in _fxshort_fail.get(ip, []) if now - t < 600]
    if len(fails) >= 10:
        return 429, {"ok": False, "msg": "Забагато спроб — зачекайте 10 хвилин"}
    code = re.sub(r"\D", "", code or "")
    v = _fxshort.get(code)
    if not v or v[1] < now:
        fails.append(now)
        _fxshort_fail[ip] = fails
        return 200, {"ok": False, "msg": "Код неправильний або застарів — візьміть новий у Каганці"}
    return 200, {"ok": True, "url": v[0]}


def fxqr_check(key):
    st = _fxqr.get(key)
    if not st:
        return 200, {"ok": False, "msg": "Візьміть новий QR-код"}
    if st["state"] == "ok":
        _fxqr.pop(key, None)
        return 200, dict({"ok": True}, **fxtv_status("qr:" + key, ""))
    if st["state"] == "err":
        _fxqr.pop(key, None)
        return 200, {"ok": False, "msg": st.get("msg") or "Не вдалося"}
    return 200, {"ok": False, "wait": True}


def fxtv_get(path, user, pw):
    s = fxtv_session(user, pw)
    if not s:
        return 0, None
    code, r = _fxtv_req(path, s)
    if code == 401:
        s = fxtv_session(user, pw, force=True)
        if s:
            code, r = _fxtv_req(path, s)
    return code, r


def _norm(t):
    return re.sub(r"[^0-9a-zа-яёіїєґ]", "", (t or "").lower().replace("ё", "е"))


def _dj(obj):
    t = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    return t.replace("&", "\\u0026").replace("'", "\\u0027").replace("<", "\\u003c").replace(">", "\\u003e")


def _he(t):
    return (str(t) if t is not None else "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def _quality(files):
    out = {}
    for f in sorted([x for x in (files or []) if x and x.get("url")], key=lambda x: -int(x.get("quality") or 0)):
        out.setdefault("%sp" % f.get("quality"), f["url"])
    return out


def kgfilmix_html(params, base):
    g = lambda k, d="": (params.get(k) or [d])[0]
    dev, key = kit_key(params)
    kd = kit_read(key) if dev else {}
    tv = kd.get("FilmixTV") or {}
    user, pw = tv.get("user_apitv"), tv.get("passwd_apitv") or ""
    if not user or (not pw and not user.startswith("qr:")):
        fx = kd.get("Filmix") or {}
        if fx.get("token"):
            return kgfilmix_old_html(params, base, fx)
        return ""
    title, otitle = g("title"), g("original_title")
    try:
        year = int(g("year", "0") or 0)
    except ValueError:
        year = 0
    postid = g("postid")
    q = lambda **kw: base + "/jm/kgfilmix?" + urllib.parse.urlencode(dict({"title": title, "original_title": otitle, "postid": postid}, **kw))

    if not postid:
        items = []
        for story in [otitle or title, title]:
            if not story:
                continue
            code, r = fxtv_get("list?search=" + urllib.parse.quote(story) + "&limit=48", user, pw)
            items = (r or {}).get("items") or [] if isinstance(r, dict) else []
            if items:
                break
        if not items:
            return ""
        nt, no = _norm(title), _norm(otitle)
        hits = [i for i in items if i and (_norm(i.get("title")) == nt or _norm(i.get("original_name") or i.get("original_title")) == no)
                and (not year or abs(int(i.get("year") or 0) - year) <= 1)]
        if len(hits) == 1:
            postid = str(hits[0]["id"])
        else:
            html = ['<div class="videos__line">']
            for n, i in enumerate(items[:48]):
                name = " / ".join([x for x in [i.get("title"), i.get("original_name")] if x])
                d = {"method": "link", "url": base + "/jm/kgfilmix?" + urllib.parse.urlencode({"title": title, "original_title": otitle, "postid": i.get("id")}),
                     "similar": True, "year": int(i.get("year") or 0), "details": "", "title": name, "img": i.get("poster") or ""}
                html.append('<div class="videos__item videos__season selector %s" data-json=\'%s\'><div class="videos__season-layers"></div>'
                            '<div class="videos__item-imgbox videos__season-imgbox"><div class="videos__item-title videos__season-title">%s</div></div></div>'
                            % ("focused" if n == 0 else "", _dj(d), _he(name)))
            html.append("</div>")
            return "".join(html)

    code, root = fxtv_get("post/%s/video-links" % urllib.parse.quote(str(postid)), user, pw)
    if not root:
        return ""
    if isinstance(root, list):   # фільм
        html = ['<div class="videos__line">']
        n = 0
        for m in root:
            ql = _quality((m or {}).get("files"))
            if not ql:
                continue
            first = next(iter(ql.values()))
            voice = m.get("voiceover") or "Оригінал"
            d = {"method": "play", "url": first, "quality": ql, "translate": voice, "maxquality": next(iter(ql)),
                 "title": "%s (%s)" % (title or otitle, voice), "hls_manifest_timeout": 30000}
            html.append('<div class="videos__item videos__movie selector %s" media="" data-json=\'%s\'><div class="videos__item-imgbox videos__movie-imgbox"></div>'
                        '<div class="videos__item-title">%s</div></div><!--%s-->' % ("focused" if n == 0 else "", _dj(d), _he(voice), next(iter(ql))))
            n += 1
        html.append("</div>")
        return "".join(html) if n else ""

    if not isinstance(root, dict):
        return ""
    voices = list(root.items())   # серіал: озвучка → сезони
    s = g("s")
    if not s:
        seen, seasons, maxq = set(), [], 0
        for vname, ss in voices:
            for sk, sv in (ss or {}).items():
                num = (sv or {}).get("season")
                for ep in ((sv or {}).get("episodes") or {}).values():
                    for f in (ep or {}).get("files") or []:
                        maxq = max(maxq, int(f.get("quality") or 0))
                if num is not None and num not in seen:
                    seen.add(num)
                    seasons.append(num)
        html = ['<div class="videos__line">', "<!--q:%sp-->" % maxq]
        for n, num in enumerate(sorted(seasons)):
            d = {"method": "link", "id": num, "url": q(s=num), "name": "%s сезон" % num}
            html.append('<div class="videos__item videos__season selector %s" data-json=\'%s\'><div class="videos__season-layers"></div>'
                        '<div class="videos__item-imgbox videos__season-imgbox"><div class="videos__item-title videos__season-title">%s сезон</div></div></div>'
                        % ("focused" if n == 0 else "", _dj(d), num))
        html.append("</div>")
        return "".join(html)
    try:
        t = int(g("t", "-1"))
    except ValueError:
        t = -1
    vb, avail = ['<div class="videos__line">'], []
    for idx, (vname, ss) in enumerate(voices):
        if any(str((sv or {}).get("season")) == s for sv in (ss or {}).values()):
            avail.append(idx)
    if t not in avail and avail:
        t = avail[0]
    for idx in avail:
        d = {"method": "link", "url": q(s=s, t=idx), "active": idx == t, "name": voices[idx][0]}
        vb.append('<div class="videos__button selector %s" data-json=\'%s\'>%s</div>' % ("active" if idx == t else "", _dj(d), _he(voices[idx][0])))
    vb.append("</div>")
    if t < 0:
        return ""
    season = next((sv for sv in (voices[t][1] or {}).values() if str((sv or {}).get("season")) == s), None)
    eps = (season or {}).get("episodes") or {}
    html = vb + ['<div class="videos__line">']
    def epnum(k, v):
        try:
            return int((v or {}).get("episode") or str(k).lstrip("e"))
        except ValueError:
            return 0
    n = 0
    for k, v in sorted(eps.items(), key=lambda kv: epnum(*kv)):
        ql = _quality((v or {}).get("files"))
        if not ql:
            continue
        e = epnum(k, v)
        d = {"method": "play", "url": next(iter(ql.values())), "quality": ql, "s": int(s), "e": e,
             "name": "%s серія" % e, "title": "%s (%s серія)" % (title or otitle, e), "hls_manifest_timeout": 30000}
        html.append('<div class="videos__item videos__movie selector %s" media="" s="%s" e="%s" data-json=\'%s\'><div class="videos__item-imgbox videos__movie-imgbox"></div>'
                    '<div class="videos__item-title">%s серія</div></div>' % ("focused" if n == 0 else "", s, e, _dj(d), e))
        n += 1
    html.append("</div>")
    return "".join(html) if n else ""


def _fxo_q(link, qs):
    """Старий Filmix: посилання з [480,720,1080,] або _%s.mp4 → {якість: url} від найкращої."""
    out = {}
    for q in sorted(set(int(x) for x in qs if str(x).isdigit()), reverse=True):
        if "_%s.mp4" in link:
            u = link.replace("_%s.mp4", "_%d.mp4" % q)
        else:
            u = re.sub(r"_\[[0-9,]+\]\.mp4", "_%d.mp4" % q, link)
        out["%dp" % q] = u
    return out


def kgfilmix_old_html(params, base, fx):
    """Filmix через прив'язку кодом (старий API): той самий вигляд, що й «Filmix 👑»."""
    g = lambda k, d="": (params.get(k) or [d])[0]
    args = "%s&user_dev_id=%s&user_dev_token=%s" % (fx_dev()[0], urllib.parse.quote(fx.get("dev_id") or ""), urllib.parse.quote(fx["token"]))
    pro = bool(fx.get("pro"))
    title, otitle = g("title"), g("original_title")
    try:
        year = int(g("year", "0") or 0)
    except ValueError:
        year = 0
    postid = g("postid")
    q = lambda **kw: base + "/jm/kgfilmix?" + urllib.parse.urlencode(dict({"title": title, "original_title": otitle, "postid": postid}, **kw))
    allow = lambda qq: pro or int(qq) <= 720

    if not postid:
        items = []
        for story in [otitle or title, title]:
            if not story:
                continue
            r = fx_get("/api/v2/search?story=%s&%s" % (urllib.parse.quote(story), args))
            items = [i for i in (r if isinstance(r, list) else []) if isinstance(i, dict) and i.get("id")]
            if items:
                break
        if not items:
            return ""
        nt, no = _norm(title), _norm(otitle)
        hits = [i for i in items if (_norm(i.get("title")) == nt or _norm(i.get("original_title")) == no)
                and (not year or abs(int(i.get("year") or 0) - year) <= 1)]
        if len(hits) == 1:
            postid = str(hits[0]["id"])
        else:
            html = ['<div class="videos__line">']
            for n, i in enumerate(items[:48]):
                name = " / ".join([x for x in [i.get("title"), i.get("original_title")] if x])
                d = {"method": "link", "url": base + "/jm/kgfilmix?" + urllib.parse.urlencode({"title": title, "original_title": otitle, "postid": i.get("id")}),
                     "similar": True, "year": int(i.get("year") or 0), "details": "", "title": name, "img": i.get("poster") or ""}
                html.append('<div class="videos__item videos__season selector %s" data-json=\'%s\'><div class="videos__season-layers"></div>'
                            '<div class="videos__item-imgbox videos__season-imgbox"><div class="videos__item-title videos__season-title">%s</div></div></div>'
                            % ("focused" if n == 0 else "", _dj(d), _he(name)))
            html.append("</div>")
            return "".join(html)

    root = fx_get("/api/v2/post/%s?%s" % (urllib.parse.quote(str(postid)), args))
    pl = (root or {}).get("player_links") if isinstance(root, dict) else None
    if not isinstance(pl, dict):
        return ""
    movies = pl.get("movie") or []
    if movies:
        html, n = ['<div class="videos__line">'], 0
        for m in movies:
            link, voice = (m or {}).get("link") or "", (m or {}).get("translation") or "Оригінал"
            if voice.lower().startswith("заблокировано"):
                continue
            qs = re.findall(r"(\d{3,4}),", (re.search(r"\[([0-9,]+)\]", link) or [None, ""])[1] + ",") or m.get("qualities") or []
            ql = _fxo_q(link, [x for x in qs if allow(x)])
            if not ql:
                continue
            d = {"method": "play", "url": next(iter(ql.values())), "quality": ql, "translate": voice, "maxquality": next(iter(ql)),
                 "title": "%s (%s)" % (title or otitle, voice)}
            html.append('<div class="videos__item videos__movie selector %s" media="" data-json=\'%s\'><div class="videos__item-imgbox videos__movie-imgbox"></div>'
                        '<div class="videos__item-title">%s</div></div><!--%s-->' % ("focused" if n == 0 else "", _dj(d), _he(voice), next(iter(ql))))
            n += 1
        html.append("</div>")
        return "".join(html) if n else ""

    playlist = pl.get("playlist")
    if not isinstance(playlist, dict) or not playlist:
        return ""
    def snum(k):
        return "1" if str(k) == "-1" else str(k)
    s = g("s")
    if not s:
        html = ['<div class="videos__line">']
        for n, sk in enumerate(sorted(playlist.keys(), key=lambda x: int(snum(x)) if snum(x).isdigit() else 0)):
            d = {"method": "link", "id": snum(sk), "url": q(s=sk), "name": "%s сезон" % snum(sk)}
            html.append('<div class="videos__item videos__season selector %s" data-json=\'%s\'><div class="videos__season-layers"></div>'
                        '<div class="videos__item-imgbox videos__season-imgbox"><div class="videos__item-title videos__season-title">%s сезон</div></div></div>'
                        % ("focused" if n == 0 else "", _dj(d), snum(sk)))
        html.append("</div>")
        return "".join(html)
    voices = list((playlist.get(s) or {}).items())
    if not voices:
        return ""
    try:
        t = int(g("t", "0"))
    except ValueError:
        t = 0
    if t < 0 or t >= len(voices):
        t = 0
    vb = ['<div class="videos__line">']
    for idx, (vname, _) in enumerate(voices):
        d = {"method": "link", "url": q(s=s, t=idx), "active": idx == t, "name": vname}
        vb.append('<div class="videos__button selector %s" data-json=\'%s\'>%s</div>' % ("active" if idx == t else "", _dj(d), _he(vname)))
    vb.append("</div>")
    eps = voices[t][1]
    if isinstance(eps, list):
        eps = {str(i + 1): v for i, v in enumerate(eps)}
    if not isinstance(eps, dict):
        return ""
    def enum_(k):
        try:
            return int(str(k).lstrip("e"))
        except ValueError:
            return 0
    html, n = vb + ['<div class="videos__line">'], 0
    for k, v in sorted(eps.items(), key=lambda kv: enum_(kv[0])):
        ql = _fxo_q((v or {}).get("link") or "", [x for x in ((v or {}).get("qualities") or []) if allow(x)])
        if not ql:
            continue
        e = enum_(k)
        d = {"method": "play", "url": next(iter(ql.values())), "quality": ql, "s": int(snum(s)), "e": e,
             "name": "%s серія" % e, "title": "%s (%s серія)" % (title or otitle, e)}
        html.append('<div class="videos__item videos__movie selector %s" media="" s="%s" e="%s" data-json=\'%s\'><div class="videos__item-imgbox videos__movie-imgbox"></div>'
                    '<div class="videos__item-title">%s серія</div></div>' % ("focused" if n == 0 else "", snum(s), e, _dj(d), e))
        n += 1
    html.append("</div>")
    return "".join(html) if n else ""


# ===================== Вхід у Filmix з телефона за кодом =====================
_pair = {}      # код -> (пристрій, до коли дійсний)
_pair_fail = {} # ip -> [час невдалих спроб]
_pair_lock = threading.Lock()


def pair_new(params):
    dev, key = kit_key(params)
    if not dev or not ID_RE.match(dev):
        return 400, {"ok": False, "msg": "Немає ключа пристрою — перезапустіть Каганець"}
    now = time.time()
    with _pair_lock:
        for c in [c for c, v in _pair.items() if v[1] < now or v[0] == dev]:
            _pair.pop(c, None)
        while True:
            code = "%06d" % random.SystemRandom().randrange(1000000)
            if code not in _pair:
                break
        _pair[code] = (dev, now + 600)
    return 200, {"ok": True, "code": code, "ttl": 600}


def pair_use(data, ip):
    now = time.time()
    with _pair_lock:
        fails = [t for t in _pair_fail.get(ip, []) if now - t < 600]
        _pair_fail[ip] = fails
        if len(fails) >= 10:
            return 429, {"ok": False, "msg": "Забагато спроб. Зачекайте 10 хвилин"}
        code = re.sub(r"\D", "", str(data.get("code") or ""))
        v = _pair.get(code)
        if not v or v[1] < now or v[0] in ("ai:", "say:"):
            fails.append(now)
            return 200, {"ok": False, "msg": "Код неправильний або застарів — подивіться новий код на телевізорі"}
    code_http, res = fxtv_login({"token": v[0], "user": data.get("user"), "pass": data.get("pass")})
    if res.get("ok"):
        with _pair_lock:
            _pair.pop(code, None)
    return code_http, res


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


FX_PAGE = """<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Filmix — прив'язка Каганця</title><style>
body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#14161c;color:#eee;display:flex;justify-content:center}
.b{width:100%;max-width:420px;padding:28px 20px}h1{font-size:22px;margin:0 0 6px}p{opacity:.75;margin:0 0 22px;line-height:1.45}
input{width:100%;box-sizing:border-box;font-size:32px;letter-spacing:.3em;text-align:center;font-family:monospace;padding:13px 14px;border-radius:10px;border:1px solid #3a3f4b;background:#1d2029;color:#fff}
button{width:100%;margin-top:22px;font-size:18px;font-weight:700;padding:14px;border:0;border-radius:10px;background:#ffc81e;color:#000}
#m{margin-top:16px;min-height:1.4em;color:#ff8a80;text-align:center}</style></head><body><div class="b">
<h1>Filmix для Каганця</h1><p>Введіть 6 цифр, які показує Каганець. Далі відкриється сайт Filmix — увійдіть у <b>свій</b> акаунт і підтвердіть.</p>
<input id="c" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="000000"><button id="g">Далі</button><div id="m"></div></div>
<script>
var c=document.getElementById('c'),m=document.getElementById('m');
var q=/[?&]c=(\\d{6})/.exec(location.search);if(q)c.value=q[1];
function go(){var v=c.value.replace(/\\D/g,'');if(v.length!==6){m.textContent='Потрібно 6 цифр';return}
m.style.color='#aaa';m.textContent='Перевіряю…';
var x=new XMLHttpRequest();x.open('GET','/jm/fxgo?c='+v,true);
x.onload=function(){var d={};try{d=JSON.parse(x.responseText)}catch(e){}
if(d.ok&&d.url){location.href=d.url}else{m.style.color='#ff8a80';m.textContent=d.msg||'Помилка'}};
x.onerror=function(){m.style.color='#ff8a80';m.textContent='Немає зв\\'язку'};x.send()}
document.getElementById('g').onclick=go;c.onkeyup=function(e){if(e.keyCode===13)go()};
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
        if self.path.split("?", 1)[0] in ("/jm/fx", "/jm/fx/"):
            try:
                n = int(self.headers.get("Content-Length") or 0)
                data = json.loads(self.rfile.read(min(n, 4096)).decode("utf-8") or "{}")
            except Exception:
                return self.reply(400, b'{"ok":false}', "application/json")
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or self.client_address[0]).split(",")[0].strip()
            code, res = pair_use(data, ip)
            return self.reply(code, json.dumps(res, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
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
        if self.path.startswith("/jm/filmix/login"):
            try:
                n = int(self.headers.get("Content-Length") or 0)
                data = json.loads(self.rfile.read(min(n, 4096)).decode("utf-8") or "{}")
            except Exception:
                return self.reply(400, b'{"ok":false}', "application/json")
            code, res = fxtv_login(data)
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
        if self.path.startswith("/jm/mic"):
            # тестова сторінка мікрофона з GitHub Pages, але на адресі kaganets.pp.ua (перевірка, чи LG дає мікрофон цьому сайту)
            st, _, body = fetch("https://crux1974.github.io/Lampa/tv/mic.html?t=%d" % int(__import__("time").time()), {"Accept-Encoding": "identity"}, 15)
            return self.reply(200 if st == 200 else 502, body or b"no page", "text/html; charset=utf-8")
        if self.path.startswith("/jm/claude"):
            # лише адміни (ключ платний); ping — чи доступний Claude цьому пристрою
            me = (params.get("box_mac") or [""])[0].strip().lower()
            if not me or me not in owners_list():
                return self.reply(403, b'{"ok":false,"ready":false}', "application/json")
            if (params.get("ping") or [""])[0]:
                return self.reply(200, json.dumps({"ok": True, "ready": bool(claude_key())}).encode("utf-8"), "application/json")
            code, res = claude_ask((params.get("q") or [""])[0])
            return self.reply(code, json.dumps(res, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/health"):
            return self.reply(200, json.dumps(tracker_health()).encode("utf-8"), "application/json; charset=utf-8")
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
        if self.path.startswith("/fxproxy/"):
            return self.fxproxy()
        if self.path.startswith("/jm/kgfilmix"):
            proto = self.headers.get("X-Forwarded-Proto") or "https"
            base = proto + "://" + (self.headers.get("Host") or "kaganets.pp.ua")
            try:
                body = kgfilmix_html(params, base)
            except Exception:
                body = ""
            return self.reply(200, body.encode("utf-8"), "text/html; charset=utf-8")
        if self.path.split("?", 1)[0] in ("/jm/fx", "/jm/fx/"):
            return self.reply(200, FX_PAGE.encode("utf-8"), "text/html; charset=utf-8")
        if self.path.startswith("/jm/fxgo"):
            ip = (self.headers.get("X-Forwarded-For") or self.headers.get("X-Real-IP") or self.client_address[0]).split(",")[0].strip()
            code, data = fxshort_go((params.get("c") or [""])[0], ip)
            return self.reply(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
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
        if self.path.startswith("/jm/filmix/pair"):
            code, data = pair_new(params)
            return self.reply(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        if self.path.startswith("/jm/filmix/"):
            code, data = fx_api(self.path.split("?", 1)[0], params)
            return self.reply(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")
        is_all = "/indexers/all/results" in self.path.lower() and is_owner(params)

        fwd = {"Accept-Encoding": "identity"}
        for h in ("Host", "User-Agent", "Cookie", "Authorization", "X-Forwarded-For", "X-Forwarded-Proto", "X-Real-IP"):
            if self.headers.get(h):
                fwd[h] = self.headers.get(h)

        res = {}
        threads = [threading.Thread(target=lambda: res.__setitem__("l", fetch(LAMPAC + urllib.parse.quote(self.path, safe="/?&=%:+,;@[]!$'()*~"), fwd, 25)))]
        if is_all:
            threads.append(threading.Thread(target=lambda: res.__setitem__("p", polish_results(params))))
        for t in threads:
            t.start()
        for t in threads:
            t.join()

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

    FXP_OK = re.compile(r"^https?://([a-z0-9-]+\.)*(filmix[a-z0-9-]*|fxapp[a-z0-9-]*)\.[a-z]{2,10}(:\d+)?(/|$)", re.I)

    def fxproxy(self):
        """CORS-проксі лише для Filmix (для плагіна fx.js)."""
        target = self.path[len("/fxproxy/"):]
        target = re.sub(r"^(https?):/+", r"\1://", target)
        if not self.FXP_OK.match(target):
            return self.reply(403, b"forbidden", "text/plain")
        # якщо дзеркало Filmix недоступне з сервера — пробуємо інші
        tries = [target]
        m = re.match(r"^(https?://)(filmixapp\.[a-z]+|fxapp\.[a-z]+)(/.*)?$", target, re.I)
        if m:
            for h in ("filmixapp.cyou", "filmixapp.vip", "fxapp.biz"):
                u = m.group(1) + h + (m.group(3) or "")
                if u not in tries:
                    tries.append(u)
        for t in tries:
            req = urllib.request.Request(t, headers={"User-Agent": "Mozilla/5.0 (Linux; Android 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36", "Accept-Encoding": "identity"})
            try:
                with urllib.request.urlopen(req, timeout=12) as r:
                    return self.reply(r.status, r.read(), r.headers.get("Content-Type", "application/octet-stream"))
            except urllib.error.HTTPError as e:
                return self.reply(e.code, e.read(), e.headers.get("Content-Type", "text/plain"))
            except Exception:
                continue
        self.reply(502, b"filmix unreachable", "text/plain")

    def reply(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
