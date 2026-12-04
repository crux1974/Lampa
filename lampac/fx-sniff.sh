#!/bin/bash
# Хвилину слухає запити до Lampac і показує, з яким ID пристрій просить Filmix.
# Запусти й одразу відкрий на телевізорі фільм через Filmix.
command -v tcpdump >/dev/null || apt-get install -y tcpdump >/dev/null 2>&1
echo "Слухаю 60 с — відкрий фільм через Filmix на телевізорі…"
timeout 60 tcpdump -i any -l -A -s 0 'tcp dst port 9118' 2>/dev/null | grep -a -o 'GET /[^ ]*' | grep -a -i 'filmix\|lite/events' | \
  sed -E 's/(token|box_mac|uid|account_email)=([^&]*)/\n   \1=\2/g' | grep -a -v '^$' | head -60
echo "--- готово ---"
