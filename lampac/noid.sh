#!/bin/bash
# Прибирає систему ID повністю: сервер відкритий для всіх, Filmix PRO (твій вхід) — для всіх, без прив'язок.
set -e
J=/var/lib/jmerge
CONF=""
for u in $(systemctl list-units --type=service --all --no-legend 2>/dev/null | awk '{print $1}' | grep -i lampac); do
  d=$(systemctl show -p WorkingDirectory --value "$u" 2>/dev/null)
  [ -n "$d" ] && [ -f "$d/init.conf" ] && { CONF="$d/init.conf"; LDIR="$d"; break; }
done
[ -z "$CONF" ] && { echo "не знайшов init.conf Lampac"; exit 1; }
B=/root/noid-backup-$(date +%Y%m%d%H%M); mkdir -p $B
cp -a "$CONF" $J $B/ 2>/dev/null || true
cp -a "$LDIR/plugins/override/lampainit-invc.js" $B/ 2>/dev/null || true
echo "1) Копія старого стану: $B"

echo "2) Вимикаю автосинхронізацію ID"
systemctl disable --now owners-sync.path >/dev/null 2>&1 || true

echo "3) Filmix PRO — для всіх, ID і замок — геть"
OWN=$(head -n1 $J/owners 2>/dev/null | tr -d ' \r\n')
CONF="$CONF" OWN="$OWN" J="$J" python3 - <<'PY'
import hashlib, json, os, re, shutil
CONF, OWN, J = os.environ["CONF"], os.environ["OWN"], os.environ["J"]
tok = ""
def kitfile(i):
    m = hashlib.md5(i.encode()).hexdigest(); return os.path.join(J, "kit", m[0], m)
try:
    tok = (json.load(open(kitfile(OWN), encoding="utf-8")).get("Filmix") or {}).get("token", "") if OWN else ""
except Exception:
    tok = ""
if not tok:   # будь-який kit з токеном
    for root, dirs, files in os.walk(J + "/kit"):
        for n in files:
            try:
                t = (json.load(open(os.path.join(root, n), encoding="utf-8")).get("Filmix") or {}).get("token", "")
            except Exception:
                t = ""
            if t and not tok:
                tok = t
raw = open(CONF, encoding="utf-8-sig").read()
try:
    c = json.loads(raw)
except Exception:
    c = json.loads(re.sub(r'(?m)^\s*//.*$', '', raw))
acc = c.setdefault("accsdb", {})
acc["enable"] = False
acc["users"] = [u for u in acc.get("users", []) if (u.get("comment") or "") not in ("свої (Мій ID)", "друзі", "Filmix: свій вхід")]
c.setdefault("kit", {})["enable"] = False
fx = c.setdefault("Filmix", {})
fx["enable"] = True
fx.pop("group", None); fx.pop("group_hide", None)
if tok:
    fx["token"] = tok
shutil.copy(CONF, CONF + ".before-noid")
json.dump(c, open(CONF + ".tmp", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
shutil.move(CONF + ".tmp", CONF)
print("   Filmix-токен: " + ("знайдено і поставлено для всіх" if tok else "НЕ знайдено — Filmix буде без PRO"))
PY
: > $J/owners; : > $J/friends; : > $J/fxdevs; echo 0 > $J/locked
rm -f $J/requests.json $J/seen.json
chown -R jackett:jackett $J

echo "4) Плагін «Мій ID» більше не вантажиться"
F="$LDIR/plugins/override/lampainit-invc.js"
[ -f "$F" ] && sed -i '/moi_id\.js/d' "$F"
systemctl restart lampac; systemctl restart jmerge
sleep 12
Q="id=693134&imdb_id=tt15239678&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en&rjson=true"
r=$(curl -s -m 60 "http://127.0.0.1:9118/lite/filmix?$Q")
echo "5) Перевірка Filmix без жодного ID: якості $(echo "$r" | grep -o '[0-9]\{3,4\}p' | sort -un | tr '\n' ' ')"
echo "Готово. Перезапусти Каганець на всіх пристроях."
