#!/bin/bash
# Вхід у Filmix — від імені того самого пристрою, що й Lampac (інакше Filmix дає рекламу замість фільмів).
set -e
echo "1) Дивлюся, як Lampac представляється Filmix…"
L=$( (timeout 25 tcpdump -i any -l -A -s 0 "tcp dst port 80" 2>/dev/null | grep -a -o -m1 "GET /api/v2/[^ ]*user_dev_id=[^ ]*") & sleep 2
  curl -s -m 20 "http://127.0.0.1:9118/lite/filmix?id=693134&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en&rnd=$RANDOM" >/dev/null; wait) || true
Q=$(echo "$L" | sed 's/^[^?]*?//' | tr '&' '\n' | grep -E '^user_dev_(apk|id|name|os|vendor)=' | tr '\n' '&' | sed 's/&$//')
if ! echo "$Q" | grep -q user_dev_id=; then echo "   не вдалося побачити — нічого не змінено"; exit 1; fi
echo "$Q" > /var/lib/jmerge/fxdev; chown jackett:jackett /var/lib/jmerge/fxdev
echo "   $(echo "$Q" | sed -E 's/(user_dev_id=.{4})[^&]*/\1…/')"
echo "2) Оновлюю сервіс активації"
curl -fsSL -H 'Accept: application/vnd.github.raw' https://api.github.com/repos/crux1974/Lampa/contents/lampac/jmerge.py -o /opt/jmerge.py
systemctl restart jmerge
echo "Готово. На телевізорі: Налаштування → Filmix → «Вийти», потім «Активувати акаунт кодом»."
