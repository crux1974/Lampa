#!/bin/bash
# Керування «своїми» пристроями прямо з Lampa (розділ «ID для сервера»).
# Lampa → jmerge пише список у /var/lib/jmerge/owners,
# systemd помічає зміну і переносить список в init.conf Lampac (той підхоплює сам, без перезапуску).
set -e
SNIP=/etc/caddy/polish.caddy

echo "1) Список своїх"
mkdir -p /var/lib/jmerge/kit
if [ ! -s /var/lib/jmerge/owners ] && [ -s /etc/jmerge-owners ]; then cp /etc/jmerge-owners /var/lib/jmerge/owners; fi
touch /var/lib/jmerge/owners /var/lib/jmerge/friends /var/lib/jmerge/fxdevs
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
# пристрої зі своїм входом у Filmix (пише jmerge); для своїх — ключ owners[0], він спільний
try:
    fxd = [l.strip().lower() for l in open("/var/lib/jmerge/fxdevs", encoding="utf-8") if l.strip()]
except Exception:
    fxd = []
# старі входи (до появи списку): шукаємо токен у файлах kit своїх і друзів
def _has_fx(i):
    m = hashlib.md5(i.encode("utf-8")).hexdigest()
    try:
        return bool((json.load(open(os.path.join(KIT, m[0], m), encoding="utf-8")).get("Filmix") or {}).get("token"))
    except Exception:
        return False
try:
    _fr_all = [l.strip().lower() for l in open("/var/lib/jmerge/friends", encoding="utf-8") if l.strip()]
except Exception:
    _fr_all = []
for i in [ids[0]] + _fr_all:
    if i not in fxd and _has_fx(i):
        fxd.append(i)
me["id"], me["ids"], me["group"] = ids[0], ids[1:], (2 if ids[0] in fxd else 1)

# друзі: доступ до сервера без Filmix і польських роздач (група 0)
try:
    fr = [l.strip().lower() for l in open("/var/lib/jmerge/friends", encoding="utf-8") if l.strip() and l.strip().lower() not in ids]
except Exception:
    fr = []
fu = next((u for u in users if (u.get("comment") or "") == "друзі"), None)
fr_fx = [i for i in fr if i in fxd]
fr = [i for i in fr if i not in fxd]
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
c["accsdb"]["enable"] = locked

# Filmix зі своїм входом: друзі з входом і (поки сервер відкритий) інші пристрої з входом — група 2
others = [] if locked else [i for i in fxd if i not in ids and i not in fr and i not in fr_fx]
gx = fr_fx + others
xu = next((u for u in users if (u.get("comment") or "") == "Filmix: свій вхід"), None)
if gx:
    if xu is None:
        xu = {"expires": "2100-01-01T00:00:00", "comment": "Filmix: свій вхід"}
        users.append(xu)
    xu["id"], xu["ids"], xu["group"] = gx[0], gx[1:], 2
elif xu is not None:
    users.remove(xu)

# кожен пристрій — свої налаштування (kit): Filmix вмикається лише там, де є свій вхід
kit = c.setdefault("kit", {})
kit.update({"enable": True, "uidIdentity": True, "path": KIT, "configCheckIntervalSeconds": 10, "cacheToSeconds": 10})
fx = c.setdefault("Filmix", {})
# Filmix — лише пристроям зі своїм входом (група 2); токен кожного — у його файлі kit
fx["enable"] = True
fx["group"] = 2
fx["group_hide"] = True
for k in ("FilmixTV", "FilmixPartner"):
    sec = c.get(k)
    if isinstance(sec, dict):
        sec.pop("group", None); sec.pop("group_hide", None)
        if not sec:
            c.pop(k)

if json.dumps(c, sort_keys=True) != before:
    shutil.copy(CONF, CONF + ".before-sync")
    tmp = CONF + ".tmp"
    json.dump(c, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    shutil.move(tmp, CONF)
    print("owners-sync: init.conf оновлено")

# прибираємо старий «серверний Filmix» без власного входу
for root, dirs, files in os.walk(KIT):
    for n in files:
        f = os.path.join(root, n)
        try:
            data = json.load(open(f, encoding="utf-8"))
        except Exception:
            continue
        if isinstance(data, dict) and "Filmix" in data and not (data.get("Filmix") or {}).get("token"):
            data.pop("Filmix", None)
            json.dump(data, open(f, "w", encoding="utf-8"), ensure_ascii=False)
# інші «свої» пристрої беруть той самий kit (твій Filmix), навіть коли сервер відкритий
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
PathChanged=/var/lib/jmerge/fxdevs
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
echo "5) Перевірка: Filmix-вхід → $(curl -s -o /dev/null -w '%{http_code}' 'https://92-5-178-165.sslip.io/jm/filmix/status?token=testdevice1') (має бути 200)"
echo "   чужий пристрій → $(curl -s -o /dev/null -w '%{http_code}' 'https://92-5-178-165.sslip.io/jm/owners?box_mac=nobody') (має бути 403)"
echo "6) Filmix для своїх і чужих:"
OWN=$(head -1 /var/lib/jmerge/owners)
Q="id=693134&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en"
for who in $(cat /var/lib/jmerge/owners /var/lib/jmerge/friends 2>/dev/null | sed 's/^/token=/') "token=nobody123"; do
  r=$(curl -s -m 40 "http://127.0.0.1:9118/lite/events?$Q&$who")
  echo "   ${who%%=*} ${who#*=}: filmix $(echo "$r" | grep -o -i 'lite/filmix' | head -1 | grep -q . && echo ТАК || echo ні)"
done
echo "Готово. У Lampa на своєму пристрої: Налаштування → ID для сервера → «Свої пристрої»."
