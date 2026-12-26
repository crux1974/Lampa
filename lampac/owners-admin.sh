#!/bin/bash
# Керування «своїми» пристроями прямо з Lampa (розділ «ID для сервера»).
# Lampa → jmerge пише список у /var/lib/jmerge/owners,
# systemd помічає зміну і переносить список в init.conf Lampac (той підхоплює сам, без перезапуску).
set -e
SNIP=/etc/caddy/polish.caddy

echo "1) Список своїх"
mkdir -p /var/lib/jmerge/kit
if [ ! -s /var/lib/jmerge/owners ] && [ -s /etc/jmerge-owners ]; then cp /etc/jmerge-owners /var/lib/jmerge/owners; fi
touch /var/lib/jmerge/owners /var/lib/jmerge/friends
rm -f /var/lib/jmerge/fxdevs /var/lib/jmerge/fxdev
[ -f /var/lib/jmerge/locked ] || echo 0 > /var/lib/jmerge/locked
chown -R jackett:jackett /var/lib/jmerge
echo "   у списку: $(grep -c . /var/lib/jmerge/owners || true)"

echo "2) Синхронізація з Lampac"
CONF=""
for u in $(systemctl list-units --type=service --all --no-legend 2>/dev/null | awk '{print $1}' | grep -i lampac); do
  d=$(systemctl show -p WorkingDirectory --value "$u" 2>/dev/null)
  [ -n "$d" ] && [ -f "$d/init.conf" ] && { CONF="$d/init.conf"; break; }
done
[ -z "$CONF" ] && { echo "   не знайшов init.conf Lampac"; exit 1; }
cat > /usr/local/bin/owners-sync <<SYNC
#!/usr/bin/python3
import hashlib, json, os, pwd, re, shutil
CONF = "$CONF"
KIT = "/var/lib/jmerge/kit"
ids = [l.strip().lower() for l in open("/var/lib/jmerge/owners", encoding="utf-8") if l.strip()]
if not ids:
    raise SystemExit(0)
# друзі бачать те саме, що адмін (лише без права щось змінювати) — у Lampac вони разом з адмінами
try:
    ids += [l.strip().lower() for l in open("/var/lib/jmerge/friends", encoding="utf-8") if l.strip() and l.strip().lower() not in ids]
except Exception:
    pass
raw = open(CONF, encoding="utf-8-sig").read()
try:
    c = json.loads(raw)
except Exception:
    c = json.loads(re.sub(r'(?m)^\s*//.*$', '', raw))
before = json.dumps(c, sort_keys=True)

# свої пристрої (для польських роздач і впізнавання)
users = c.setdefault("accsdb", {}).setdefault("users", [])
me = next((u for u in users if (u.get("comment") or "") == "свої (Мій ID)"), None)
if me is None:
    me = {"group": 1, "expires": "2100-01-01T00:00:00", "comment": "свої (Мій ID)"}
    users.append(me)
me["id"], me["ids"], me["group"] = ids[0], ids[1:], 1

# друзі: доступ до сервера без польських роздач (група 0)
try:
    fr = [l.strip().lower() for l in open("/var/lib/jmerge/friends", encoding="utf-8") if l.strip() and l.strip().lower() not in ids]
except Exception:
    fr = []
fu = next((u for u in users if (u.get("comment") or "") == "друзі"), None)
if fr:
    if fu is None:
        fu = {"expires": "2100-01-01T00:00:00", "comment": "друзі"}
        users.append(fu)
    fu["id"], fu["ids"], fu["group"] = fr[0], fr[1:], 0
elif fu is not None:
    users.remove(fu)

# «Закрити сервер для чужих»: пускає лише своїх і друзів
try:
    locked = open("/var/lib/jmerge/locked").read().strip() == "1"
except Exception:
    locked = False
# Lampac лишається відкритим: чужих відсікає наш захист (Caddy + jmerge), бо Lampac упізнає пристрої інакше
c["accsdb"]["enable"] = False

# Filmix прибрано: старий запис «Filmix: свій вхід» — геть, модулі Filmix у Lampac вимкнені, токени стерті
xu = next((u for u in users if (u.get("comment") or "") == "Filmix: свій вхід"), None)
if xu is not None:
    users.remove(xu)

# кожен пристрій — свої налаштування (kit)
kit = c.setdefault("kit", {})
kit.update({"enable": True, "uidIdentity": True, "path": KIT, "configCheckIntervalSeconds": 10, "cacheToSeconds": 10})
for k in ("Filmix", "FilmixTV", "FilmixPartner"):
    sec = c.get(k)
    if isinstance(sec, dict):
        for f in ("token", "user_apitv", "passwd_apitv", "pro", "group", "group_hide"):
            sec.pop(f, None)
        sec["enable"] = False

if json.dumps(c, sort_keys=True) != before:
    shutil.copy(CONF, CONF + ".before-sync")
    tmp = CONF + ".tmp"
    json.dump(c, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    shutil.move(tmp, CONF)
    print("owners-sync: init.conf оновлено")

# прибираємо Filmix з налаштувань кожного пристрою (kit)
for root, dirs, files in os.walk(KIT):
    for n in files:
        f = os.path.join(root, n)
        if os.path.islink(f):
            continue
        try:
            data = json.load(open(f, encoding="utf-8"))
        except Exception:
            continue
        if isinstance(data, dict) and any(k in data for k in ("Filmix", "FilmixTV", "FilmixPartner")):
            for k in ("Filmix", "FilmixTV", "FilmixPartner"):
                data.pop(k, None)
            json.dump(data, open(f, "w", encoding="utf-8"), ensure_ascii=False)
# інші «свої» пристрої беруть той самий kit (спільні налаштування), навіть коли сервер відкритий
def _kf(i):
    m = hashlib.md5(i.encode("utf-8")).hexdigest()
    return os.path.join(KIT, m[0], m)
main = _kf(ids[0])
if os.path.exists(main) and not os.path.islink(main):
    for i in ids[1:]:
        f = _kf(i)
        os.makedirs(os.path.dirname(f), exist_ok=True)
        if os.path.islink(f) and os.readlink(f) == main:
            continue
        if os.path.lexists(f):
            os.remove(f)
        os.symlink(main, f)
jk = pwd.getpwnam("jackett")
for root, dirs, files in os.walk(KIT):
    for n in dirs + files:
        os.chown(os.path.join(root, n), jk.pw_uid, jk.pw_gid)
os.chown(KIT, jk.pw_uid, jk.pw_gid)
shutil.copy("/var/lib/jmerge/owners", "/etc/jmerge-owners")
print("owners-sync: свої %d" % len(ids))
SYNC
chmod 755 /usr/local/bin/owners-sync
cat > /etc/systemd/system/owners-sync.service <<'UNIT'
[Unit]
Description=Lampa: свої пристрої → Lampac
[Service]
Type=oneshot
ExecStart=/usr/local/bin/owners-sync
UNIT
cat > /etc/systemd/system/owners-sync.path <<'UNIT'
[Unit]
Description=Стежити за списком своїх пристроїв
[Path]
PathChanged=/var/lib/jmerge/owners
PathChanged=/var/lib/jmerge/friends
PathChanged=/var/lib/jmerge/locked
[Install]
WantedBy=multi-user.target
UNIT
sed -i 's#^Environment=OWNERS=.*##' /etc/systemd/system/jmerge.service
sed -i 's#^\[Service\]#[Service]\nEnvironment=OWNERS=/var/lib/jmerge/owners#' /etc/systemd/system/jmerge.service
systemctl daemon-reload
systemctl enable --now owners-sync.path >/dev/null 2>&1
/usr/local/bin/owners-sync || true
echo "   ок ($CONF)"

echo "3) jmerge"
curl -fsSL -H 'Accept: application/vnd.github.raw' https://api.github.com/repos/crux1974/Lampa/contents/lampac/jmerge.py -o /opt/jmerge.py
systemctl restart jmerge
echo "   $(systemctl is-active jmerge)"

echo "4) Caddy"
if ! grep -q '/jm/\*' "$SNIP"; then
  cp "$SNIP" "$SNIP.bak"
  printf 'handle /jm/* {\n\treverse_proxy 127.0.0.1:9120\n}\n' >> "$SNIP"
fi
if caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
  systemctl reload caddy && echo "   ок"
else
  echo "   помилка — повертаю"; [ -f "$SNIP.bak" ] && cp "$SNIP.bak" "$SNIP"; exit 1
fi
sleep 2
echo "5) Перевірка: чужий пристрій → $(curl -s -o /dev/null -w '%{http_code}' 'https://92-5-178-165.sslip.io/jm/owners?box_mac=nobody') (має бути 403)"
echo "6) Filmix у Lampac: $(python3 -c "import json,re;c=json.loads(re.sub(r'(?m)^\\s*//.*$','',open('$CONF',encoding='utf-8-sig').read()));print('вимкнено' if not any((c.get(k) or {}).get('enable') for k in ('Filmix','FilmixTV','FilmixPartner')) else 'ще увімкнено')")"
echo "Готово. У Lampa на своєму пристрої: Налаштування → ID для сервера → «Свої пристрої»."
