#!/bin/bash
# Filmix — лише на пристроях, де ввійшли у свій акаунт (код) або ввели свій токен.
# Запуск: curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/fx-only.sh | sudo bash
set -e
RAW=https://raw.githubusercontent.com/crux1974/Lampa/main/lampac
echo "== Оновлюю налаштування сервера"
curl -fsSL "$RAW/owners-admin.sh?v=$(date +%s)" | bash 2>&1 | grep -E "^\s*[0-9]\)|ок|active|ПОМИЛКА|помилка" | sed 's/^/   /' || true
sleep 15

KIT=/var/lib/jmerge/kit
Q="id=693134&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en"
has() { curl -s -m 40 "http://127.0.0.1:9118/lite/events?$Q&token=$1&box_mac=$1" | grep -qi 'lite/filmix' && echo "є" || echo "немає"; }

echo "== Перевірка"
echo "   пристрій без входу: Filmix $(has nobody$RANDOM) (має бути «немає»)"
T=kgtest$RANDOM; M=$(echo -n "$T" | md5sum | cut -c1-32); F="$KIT/${M:0:1}/$M"
mkdir -p "$(dirname "$F")"; echo '{"Filmix":{"enable":true,"token":"test","login":"test"}}' > "$F"; chown -R jackett:jackett "$KIT"
echo "$T" >> /var/lib/jmerge/fxdevs
sleep 15
echo "   пристрій зі своїм входом: Filmix $(has $T) (має бути «є»)"
rm -f "$F"; sed -i "/^$T\$/d" /var/lib/jmerge/fxdevs
echo "   свої пристрої: група $(python3 -c "import json;c=json.load(open('/opt/lampac-ng/init.conf',encoding='utf-8-sig'));print([u.get('group') for u in c['accsdb']['users'] if u.get('comment')=='свої (Мій ID)'])" 2>/dev/null) (2 — є свій вхід у Filmix)"
echo "== Готово. На кожному пристрої: Налаштування → Мій Filmix → увійти кодом або ввести свій токен."
