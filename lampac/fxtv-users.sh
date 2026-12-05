#!/bin/bash
# Filmix (новий, FilmixTV) — кожен пристрій входить у свій акаунт: Налаштування → Filmix → Увійти.
set -e
LDIR=/opt/lampac-ng; CONF=$LDIR/init.conf; INIT=$LDIR/plugins/override/lampainit-invc.js; J=/var/lib/jmerge
RAW=https://raw.githubusercontent.com/crux1974/Lampa/main
B=/root/fxtv-users-backup-$(date +%Y%m%d%H%M); mkdir -p $B; cp -a "$CONF" "$INIT" /opt/jmerge.py $B/
echo "1) Копія: $B"
curl -fsSL "$RAW/lampac/jmerge.py?v=$(date +%s)" -o /opt/jmerge.py.new
python3 -c "import ast;ast.parse(open('/opt/jmerge.py.new').read())" && mv /opt/jmerge.py.new /opt/jmerge.py
mkdir -p $J/kit; chown -R jackett:jackett $J 2>/dev/null || true
systemctl restart jmerge
echo "2) Сервіс входу оновлено"
python3 - "$CONF" "$INIT" <<'PY'
import json, re, sys, shutil
conf, init = sys.argv[1], sys.argv[2]
raw = open(conf, encoding="utf-8-sig").read()
try: c = json.loads(raw)
except Exception: c = json.loads(re.sub(r'(?m)^\s*//.*$', '', raw))
tv = c.setdefault("FilmixTV", {})
tv["enable"] = False                      # без входу на пристрої — не показується
tv.pop("user_apitv", None); tv.pop("passwd_apitv", None)
tv.setdefault("displayname", "Filmix 👑")
c.setdefault("kit", {}).update({"enable": True, "uidIdentity": True, "path": "/var/lib/jmerge/kit", "configCheckIntervalSeconds": 10, "cacheToSeconds": 10})
json.dump(c, open(conf + ".tmp", "w", encoding="utf-8"), ensure_ascii=False, indent=2); shutil.move(conf + ".tmp", conf)
s = open(init, encoding="utf-8").read()
if "filmix2.js" not in s:
    line = "  add('https://crux1974.github.io/Lampa/filmix2.js');\n"
    for mark in ("  // редактор кнопок", "  setTimeout(function () { add('http://lampaua", "};\nlampainit_invc.appready"):
        if mark in s:
            s = s.replace(mark, line + mark, 1); break
    open(init, "w", encoding="utf-8").write(s)
print("3) Налаштування записано")
PY
grep -q "filmix2.js" "$INIT" && echo "   плагін Filmix у Каганці: є" || echo "   плагін Filmix у Каганці: НЕ ДОДАНО"
systemctl restart lampac; echo "4) Lampac перезапущено, чекаю 25 с…"; sleep 25
curl -s -m 20 "http://127.0.0.1:9120/jm/filmix/status?token=test0000000000" | grep -q '"ok": true' && echo "5) Сервіс входу: ПРАЦЮЄ ✅" || echo "5) Сервіс входу: не відповідає ❌"
