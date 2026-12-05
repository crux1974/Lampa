#!/bin/bash
# Власний Filmix (новий API): кожен пристрій дивиться через свій акаунт (Налаштування → Filmix → Увійти).
# Lampac не змінюється. Оновлюється лише сервіс входу (jmerge) і плагін у Каганці.
set -e
INIT=/opt/lampac-ng/plugins/override/lampainit-invc.js; J=/var/lib/jmerge
RAW=https://raw.githubusercontent.com/crux1974/Lampa/main
B=/root/kgfilmix-backup-$(date +%Y%m%d%H%M); mkdir -p $B; cp -a /opt/jmerge.py "$INIT" $B/
echo "1) Копія: $B"
curl -fsSL "$RAW/lampac/jmerge.py?v=$(date +%s)" -o /opt/jmerge.py.new
python3 -c "import ast;ast.parse(open('/opt/jmerge.py.new').read())" && mv /opt/jmerge.py.new /opt/jmerge.py
mkdir -p $J/fxtv $J/kit; chown -R jackett:jackett $J; chmod 700 $J/fxtv
if ! grep -q "filmix2.js" "$INIT"; then
  python3 - "$INIT" <<'PY'
import sys
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
line = "  add('https://crux1974.github.io/Lampa/filmix2.js');\n"
for mark in ("  // редактор кнопок", "};\nlampainit_invc.appready"):
    if mark in s:
        s = s.replace(mark, line + mark, 1); break
open(p, "w", encoding="utf-8").write(s)
PY
fi
grep -q "filmix2.js" "$INIT" && echo "2) Плагін Filmix у Каганці: є"
python3 - <<'PY'
# сесію, яку Lampac уже має для акаунта, передаємо сервісу входу — щоб Filmix не рахував новий пристрій
import json, glob, hashlib, os, re
md = lambda t: hashlib.md5(t.encode()).hexdigest()
for f in glob.glob("/var/lib/jmerge/kit/*/*"):
    try: u = (json.load(open(f)).get("FilmixTV") or {}).get("user_apitv")
    except Exception: u = None
    if not u: continue
    out = "/var/lib/jmerge/fxtv/%s.json" % md(u)
    hf = "/opt/lampac-ng/cache/filmixtv-%s.hash" % md(u)
    if os.path.exists(out) or not os.path.exists(hf): continue
    h = open(hf).read().strip(); s = {"hash": h}
    af = "/opt/lampac-ng/cache/filmixtv-%s.auth" % md(h)
    if os.path.exists(af):
        m = re.search(r'"refreshToken": ?"([^"]+)"', open(af).read())
        if m: s["refresh"] = m.group(1)
    json.dump(s, open(out, "w")); print("   сесію Lampac перенесено")
PY
chown -R jackett:jackett $J; chmod 600 $J/fxtv/* 2>/dev/null || true
systemctl restart jmerge; sleep 2; echo "3) Сервіс входу перезапущено"
python3 - <<'PY'
import json, glob, hashlib, os, urllib.request, urllib.parse, re
fs = [f for f in glob.glob("/var/lib/jmerge/kit/*/*") if '"FilmixTV"' in open(f).read()]
print("4) Пристроїв з входом у Filmix:", len(fs))
if not fs: raise SystemExit("   Увійдіть у Filmix у Каганці (Налаштування → Filmix), тоді перевірка запрацює")
d = json.load(open(fs[0]))["FilmixTV"]
k = "kgtest" + hashlib.md5(os.urandom(8)).hexdigest()[:10]; m = hashlib.md5(k.encode()).hexdigest()
p = "/var/lib/jmerge/kit/%s/%s" % (m[0], m)   # папку створює сам сервіс входу (від свого користувача)
try:
    rq = urllib.request.Request("http://127.0.0.1:9120/jm/filmix/login", method="POST", headers={"Content-Type": "application/json"},
                                data=json.dumps({"token": k, "user": d["user_apitv"], "pass": d["passwd_apitv"]}).encode())
    lr = json.loads(urllib.request.urlopen(rq, timeout=90).read().decode())
    print("5) Вхід у Filmix:", "ПРАЦЮЄ ✅" if lr.get("ok") else "❌ " + str(lr.get("msg")))
    if not lr.get("ok"): raise SystemExit
    q = urllib.parse.urlencode({"token": k, "title": "Дюна: Частина друга", "original_title": "Dune: Part Two", "year": 2024})
    h = urllib.request.urlopen("http://127.0.0.1:9120/jm/kgfilmix?" + q, timeout=90).read().decode()
    js = [json.loads(x) for x in re.findall(r"data-json='([^']*)'", h)]
    play = [j for j in js if j.get("method") == "play"]
    if play:
        best = max((int(x[:-1]) for j in play for x in (j.get("quality") or {}) if x[:-1].isdigit()), default=0)
        print("6) Перевірка (Дюна 2): ПРАЦЮЄ ✅  озвучок: %d, найкраща якість: %dp" % (len(play), best))
    elif js:
        print("6) Перевірка (Дюна 2): знайдено кілька схожих фільмів (%d) — пошук працює ✅" % len(js))
    else:
        print("6) Перевірка (Дюна 2): не працює ❌")
finally:
    if os.path.exists(p): os.remove(p)
PY
