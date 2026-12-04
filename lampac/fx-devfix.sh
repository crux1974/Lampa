#!/bin/bash
# Вхід у Filmix — від імені того самого пристрою, що й Lampac (інакше Filmix дає рекламу замість фільмів).
set -e
echo "1) Дивлюся, як Lampac представляється Filmix…"
K=$(head -n1 /var/lib/jmerge/fxdevs 2>/dev/null | tr -d ' \r\n')
[ -z "$K" ] && K=lg1w97wrn0zf9481
L=""
for F in "872585&title=Oppenheimer&original_title=Oppenheimer&year=2023" "157336&title=Interstellar&original_title=Interstellar&year=2014" "27205&title=Inception&original_title=Inception&year=2010" "155&title=The%20Dark%20Knight&original_title=The%20Dark%20Knight&year=2008"; do
  timeout 25 tcpdump -i any -l -A -s 0 "tcp dst port 80" 2>/dev/null | grep -a -o "GET /api/v2/[^ ]*user_dev_id=[^ ]*" > /tmp/fxcap.txt &
  sleep 2
  curl -s -m 20 "http://127.0.0.1:9118/lite/filmix?id=$F&source=tmdb&serial=0&original_language=en&token=$K&box_mac=$K" >/dev/null || true
  wait || true
  L=$(head -n1 /tmp/fxcap.txt); rm -f /tmp/fxcap.txt
  [ -n "$L" ] && break
done
Q=$(echo "$L" | sed 's/^[^?]*?//' | tr '&' '\n' | grep -E '^user_dev_(apk|id|name|os|vendor)=' | tr '\n' '&' | sed 's/&$//')
if ! echo "$Q" | grep -q user_dev_id=; then echo "   не вдалося побачити — нічого не змінено"; exit 1; fi
echo "$Q" > /var/lib/jmerge/fxdev; chown jackett:jackett /var/lib/jmerge/fxdev
echo "   $(echo "$Q" | sed -E 's/(user_dev_id=.{4})[^&]*/\1…/')"
echo "2) Оновлюю сервіс активації"
curl -fsSL -H 'Accept: application/vnd.github.raw' https://api.github.com/repos/crux1974/Lampa/contents/lampac/jmerge.py -o /opt/jmerge.py
systemctl restart jmerge
echo "3) Оновлюю плагін Filmix і перезапускаю Lampac"
LDIR=/opt/lampac-ng
cp -a $LDIR/plugins/override/lampainit-invc.js /root/lampainit-invc.js.before-devfix 2>/dev/null || true
curl -fsSL "https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/lampainit-invc.js?v=$(date +%s)" -o $LDIR/plugins/override/lampainit-invc.js
systemctl restart lampac
echo "Готово. На телевізорі: перезапусти Каганець → Налаштування → Filmix → «Вийти», потім «Активувати акаунт кодом» → ще раз перезапусти Каганець."
