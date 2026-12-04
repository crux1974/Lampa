import json, re, os, glob, shutil, subprocess, time, urllib.request, urllib.parse
LDIR = "/opt/lampac-ng"; ROOT = "/root"
CONF = LDIR + "/init.conf"; INIT = LDIR + "/plugins/override/lampainit-invc.js"
def load(f):
    raw = open(f, encoding="utf-8-sig").read()
    try: return json.loads(raw)
    except Exception: return json.loads(re.sub(r'(?m)^\s*//.*$', '', raw))
if not u or not p: raise SystemExit("Логін або пароль порожні — нічого не змінено")
B = ROOT + "/fxtv-backup-" + time.strftime("%Y%m%d%H%M"); os.makedirs(B, exist_ok=True)
shutil.copy2(CONF, B); shutil.copy2(INIT, B)
subprocess.run("systemctl disable --now fx-sync.path fx-sync.service", shell=True, capture_output=True)
c = load(CONF)
acc = c.get("accsdb", {})
if "users" in acc: acc["users"] = [x for x in acc["users"] if (x.get("comment") or "") != "Filmix: свій вхід"]
fx = c.setdefault("Filmix", {}); fx["enable"] = True; fx.pop("group", None); fx.pop("group_hide", None)
if not fx.get("token"):
    for f in [CONF + ".before-fxsync"] + sorted(glob.glob(ROOT + "/fxdev-backup-*/init.conf"), reverse=True) + sorted(glob.glob(ROOT + "/noid-backup-*/init.conf"), reverse=True) + glob.glob(ROOT + "/init.conf.before-*"):
        try:
            t = (load(f).get("Filmix") or {}).get("token")
            if t: fx["token"] = t; break
        except Exception: pass
tv = c.setdefault("FilmixTV", {}); tv.update({"enable": True, "user_apitv": u, "passwd_apitv": p})
json.dump(c, open(CONF + ".tmp", "w", encoding="utf-8"), ensure_ascii=False, indent=2); shutil.move(CONF + ".tmp", CONF)
s = open(INIT, encoding="utf-8").read(); open(INIT, "w", encoding="utf-8").write("\n".join(l for l in s.split("\n") if "filmix2.js" not in l))
print("1) Налаштування записано. Копія:", B)
subprocess.run("systemctl restart lampac", shell=True); print("2) Lampac перезапущено, чекаю 25 с…"); time.sleep(25)
q = urllib.parse.urlencode({"title": "Дюна: Частина друга", "original_title": "Dune: Part Two", "year": 2024, "serial": 0})
try: r = urllib.request.urlopen("http://127.0.0.1:9118/lite/filmixtv?" + q, timeout=60).read().decode("utf-8", "ignore")
except Exception as e: r = "ПОМИЛКА " + str(e)
ok = ("videos__item" in r) or ("\"method\"" in r) or ("data-json" in r)
print("3) Перевірка FilmixTV (Дюна 2):", "ПРАЦЮЄ ✅" if ok else "не працює ❌")
if not ok: print(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", r))[:300])
