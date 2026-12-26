#!/bin/sh
# Вписати ключ Anthropic (Claude) на сервер Каганця. Ключ вводиться прихованим, у чат його не писати.
# Запуск з Cloud Shell:  ssh -t -i ~/.ssh/alcopac ubuntu@92.5.178.165 'curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/claude-key.sh | sudo sh'
set -e
F=/var/lib/jmerge/anthropic.key
U=$(systemctl show -p User --value jmerge); U=${U:-root}
printf 'Встав ключ Anthropic (sk-ant-…) і натисни Enter: ' > /dev/tty
stty -echo < /dev/tty; read K < /dev/tty; stty echo < /dev/tty; echo > /dev/tty
case "$K" in sk-ant-*) ;; *) echo "Це не схоже на ключ Anthropic (має починатися з sk-ant-)"; exit 1;; esac
mkdir -p /var/lib/jmerge
printf '%s\n' "$K" > "$F"; chown "$U" "$F"; chmod 600 "$F"
echo "Ключ збережено (…${K#${K%????}}). Перевірка:"
curl -s -m 60 "http://127.0.0.1:9120/jm/claude?box_mac=$(grep -v '^#' /var/lib/jmerge/owners | head -1)&q=$(python3 -c 'import urllib.parse;print(urllib.parse.quote("щось як Інтерстеллар"))')" | head -c 300; echo
