#!/bin/bash
# Плагін «ID для сервера» — для всіх пристроїв (через lampainit-invc.js) + оновлений jmerge.
set -e
API='https://api.github.com/repos/crux1974/Lampa/contents/lampac'
curl -fsSL -H 'Accept: application/vnd.github.raw' "$API/lampainit-invc.js" -o /opt/lampac-ng/plugins/override/lampainit-invc.js
curl -fsSL -H 'Accept: application/vnd.github.raw' "$API/jmerge.py" -o /opt/jmerge.py
systemctl restart jmerge
sleep 3
echo "Плагіни для всіх: $(grep -c "buttons.js" /opt/lampac-ng/plugins/override/lampainit-invc.js) (має бути 1)"
echo "jmerge: $(systemctl is-active jmerge)"
