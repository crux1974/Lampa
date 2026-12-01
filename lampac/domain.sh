#!/bin/bash
# Додає домен kaganets.pp.ua (і www) до Caddy поруч зі старою адресою sslip.
# Запуск на сервері: curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/domain.sh | sudo bash
set -e
CF=/etc/caddy/Caddyfile
OLD=92-5-178-165.sslip.io
NEW=kaganets.pp.ua

echo "1) Caddyfile"
if grep -q "$NEW" "$CF"; then
  echo "   домен уже є"
else
  cp "$CF" "$CF.before-domain"
  awk -v o="$OLD" -v n="$NEW" '
    # https-блок: рядок з адресою, що закінчується «{», не http://
    !hs && index($0,o) && $0 ~ /\{[[:space:]]*$/ && $0 !~ /^[[:space:]]*http:\/\// {
      i=index($0,o); $0=substr($0,1,i-1) o ", " n ", www." n substr($0,i+length(o)); hs=1
    }
    # http-блок з явними адресами — додаємо й http:// для нового домену
    !hp && $0 ~ /^[[:space:]]*http:\/\// && $0 ~ /\{[[:space:]]*$/ && (index($0,o) || index($0,"92.5.178.165")) {
      sub(/[[:space:]]*\{[[:space:]]*$/, ", http://" n ", http://www." n " {"); hp=1
    }
    { print }
    END { if (!hs) exit 3 }
  ' "$CF.before-domain" > "$CF" || { echo "   не знайшов https-блок $OLD — нічого не міняю"; cp "$CF.before-domain" "$CF"; exit 1; }
fi
grep -n "$NEW" "$CF" | sed 's/^/   /'

if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then
  systemctl reload caddy && echo "   ок, Caddy перезавантажено"
else
  echo "   ПОМИЛКА в конфігурації — повертаю попередній Caddyfile"
  [ -f "$CF.before-domain" ] && cp "$CF.before-domain" "$CF"
  caddy validate --config "$CF" --adapter caddyfile 2>&1 | tail -5
  exit 1
fi

echo "2) Чекаю сертифікат (до 60 с)"
for i in $(seq 1 12); do
  c=$(curl -s -o /dev/null -m 10 -w '%{http_code}' "https://$NEW/" || true)
  [ "$c" != "000" ] && break; sleep 5
done
echo "   https://$NEW → $c (має бути 200)"
echo "   https://www.$NEW → $(curl -s -o /dev/null -m 10 -w '%{http_code}' "https://www.$NEW/" || true)"
echo "   https://$OLD → $(curl -s -o /dev/null -m 10 -w '%{http_code}' "https://$OLD/" || true) (стара адреса)"
