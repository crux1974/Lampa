#!/bin/bash
# Діагностика: чи бере Lampac PRO-вхід Filmix для кожного «свого» пристрою (якість посилань), токени не показує
K=/var/lib/jmerge/kit
echo "--- файли kit (посилання → основний) ---"
find $K -mindepth 2 \( -type f -o -type l \) -printf '%P %y %u %l\n'
echo "--- чи читає Lampac кожен ---"
for t in $(cat /var/lib/jmerge/owners); do
  m=$(printf %s "$t" | md5sum | cut -c1-32); f=$K/${m:0:1}/$m
  if sudo -u lampac test -r "$f"; then r="читає"; else r="НЕ читає/нема"; fi
  echo "$t → ${m:0:1}/$m: $r; filmix-токен у файлі: $(sudo -u lampac cat "$f" 2>/dev/null | grep -q '"token"' && echo так || echo ні)"
done
Q="id=693134&imdb_id=tt15239678&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en&rjson=true"
echo "--- що віддає Filmix кожному (якості) ---"
for t in $(cat /var/lib/jmerge/owners) nobody123; do
  r=$(curl -s -m 60 "http://127.0.0.1:9118/lite/filmix?$Q&token=$t&box_mac=$t")
  q=$(echo "$r" | grep -o '[0-9]\{3,4\}p' | sort -un | tr '\n' ' ')
  echo "$t: байт ${#r}; якості: ${q:-немає}; $(echo "$r" | grep -qi 'pro\|premium\|подписк' && echo 'є згадка PRO/підписки' || echo '')"
done
echo "--- останні записи Lampac про filmix ---"
journalctl -u lampac --since "-30 min" --no-pager 2>/dev/null | grep -i filmix | tail -8 | cut -c1-200
