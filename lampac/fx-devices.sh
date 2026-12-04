#!/bin/bash
# Filmix — лише на пристроях, де активовано свій акаунт (код або ключ). Без ID, без списків, без замка.
set -e
J=/var/lib/jmerge
RAW=https://raw.githubusercontent.com/crux1974/Lampa/main
CONF=""
for u in $(systemctl list-units --type=service --all --no-legend 2>/dev/null | awk '{print $1}' | grep -i lampac); do
  d=$(systemctl show -p WorkingDirectory --value "$u" 2>/dev/null)
  [ -n "$d" ] && [ -f "$d/init.conf" ] && { CONF="$d/init.conf"; LDIR="$d"; break; }
done
[ -z "$CONF" ] && { echo "не знайшов init.conf Lampac"; exit 1; }
B=/root/fxdev-backup-$(date +%Y%m%d%H%M); mkdir -p $B; cp -a "$CONF" $B/; cp -a "$LDIR/plugins/override/lampainit-invc.js" $B/ 2>/dev/null || true
echo "1) Копія: $B"

echo "2) Сервіс активації Filmix"
curl -fsSL -H 'Accept: application/vnd.github.raw' https://api.github.com/repos/crux1974/Lampa/contents/lampac/jmerge.py -o /opt/jmerge.py
systemctl restart jmerge
systemctl disable --now owners-sync.path >/dev/null 2>&1 || true
mkdir -p $J/kit; touch $J/fxdevs; chown -R jackett:jackett $J

cat > /usr/local/bin/fx-sync <<SYNC
#!/usr/bin/python3
import json, re, shutil
CONF = "$CONF"
ids = [l.strip().lower() for l in open("$J/fxdevs", encoding="utf-8") if l.strip()]
raw = open(CONF, encoding="utf-8-sig").read()
try:
    c = json.loads(raw)
except Exception:
    c = json.loads(re.sub(r'(?m)^\s*//.*$', '', raw))
before = json.dumps(c, sort_keys=True)
acc = c.setdefault("accsdb", {})
acc["enable"] = False
users = [u for u in acc.get("users", []) if (u.get("comment") or "") not in ("свої (Мій ID)", "друзі", "Filmix: свій вхід")]
if ids:
    users.append({"id": ids[0], "ids": ids[1:], "group": 2, "expires": "2100-01-01T00:00:00", "comment": "Filmix: свій вхід"})
acc["users"] = users
c.setdefault("kit", {}).update({"enable": True, "uidIdentity": True, "path": "$J/kit", "configCheckIntervalSeconds": 10, "cacheToSeconds": 10})
fx = c.setdefault("Filmix", {})
fx["enable"] = True
fx["group"] = 2
fx["group_hide"] = True
fx.pop("token", None)
if json.dumps(c, sort_keys=True) != before:
    shutil.copy(CONF, CONF + ".before-fxsync")
    json.dump(c, open(CONF + ".tmp", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    shutil.move(CONF + ".tmp", CONF)
    print("fx-sync: оновлено")
SYNC
chmod +x /usr/local/bin/fx-sync
cat > /etc/systemd/system/fx-sync.service <<UNIT
[Unit]
Description=Filmix: пристрої з активованим акаунтом
[Service]
Type=oneshot
ExecStart=/usr/local/bin/fx-sync
UNIT
cat > /etc/systemd/system/fx-sync.path <<UNIT
[Path]
PathChanged=$J/fxdevs
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable --now fx-sync.path >/dev/null
/usr/local/bin/fx-sync
echo "   ок"

echo "3) Плагін «Filmix» для всіх пристроїв"
curl -fsSL "$RAW/lampac/lampainit-invc.js?v=$(date +%s)" -o "$LDIR/plugins/override/lampainit-invc.js"
systemctl restart lampac
sleep 15
Q="id=693134&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en"
has() { curl -s -m 40 "http://127.0.0.1:9118/lite/events?$Q&token=$1" | grep -qi 'lite/filmix' && echo "є" || echo "немає"; }
echo "4) Перевірка: пристрій без активації — Filmix $(has nobody$RANDOM) (має бути «немає»)"
echo "Готово. На кожному пристрої: Налаштування → Filmix. Телевізор і телефон, де вже був вхід, підхоплять його самі після перезапуску Каганця."
