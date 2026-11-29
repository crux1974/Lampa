#!/bin/bash
# «Добірки Num» (num.jac-red.ru) і LampaUA (buttons.js) через свій сервер: /ext/numred/, /ext/ua/
set -e
SNIP=/etc/caddy/polish.caddy
HOST=92-5-178-165.sslip.io
echo "Сервер → num.jac-red.ru: $(curl -s -o /dev/null -m 20 -w '%{http_code}' https://num.jac-red.ru/plugin/nmprs.js) (має бути 200)"
curl -fsSL -H 'Accept: application/vnd.github.raw' https://api.github.com/repos/crux1974/Lampa/contents/lampac/lampainit-invc.js -o /opt/lampac-ng/plugins/override/lampainit-invc.js
if ! grep -q '/ext/ua/' "$SNIP"; then
  cp "$SNIP" "$SNIP.bak0"
  printf 'handle_path /ext/ua/* {\n\treverse_proxy http://lampaua.mooo.com {\n\t\theader_up Host lampaua.mooo.com\n\t}\n}\n' >> "$SNIP"
fi
if ! grep -q '/ext/numred/' "$SNIP"; then
  cp "$SNIP" "$SNIP.bak"
  printf 'handle_path /ext/numred/* {\n\treverse_proxy https://num.jac-red.ru {\n\t\theader_up Host num.jac-red.ru\n\t}\n}\n' >> "$SNIP"
fi
if caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
  systemctl reload caddy
else
  echo "Помилка Caddy — повертаю"; [ -f "$SNIP.bak" ] && cp "$SNIP.bak" "$SNIP"; exit 1
fi
sleep 2
echo "https: $(curl -s -o /dev/null -m 20 -w '%{http_code}' https://$HOST/ext/numred/plugin/nmprs.js) (має бути 200)"
echo "http:  $(curl -s -o /dev/null -m 20 -w '%{http_code}' http://$HOST/ext/numred/plugin/nmprs.js) (має бути 200)"
echo "кнопки: $(curl -s -o /dev/null -m 20 -w '%{http_code}' http://$HOST/ext/ua/buttons.js) (має бути 200)"
echo "дані:  $(curl -s -o /dev/null -m 20 -w '%{http_code}' "https://$HOST/ext/numred/lampac_movies_new?page=1&language=uk") (має бути 200)"
