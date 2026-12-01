#!/bin/bash
# Свої пристрої, друзі й «закрити сервер для чужих».
# Запуск на сервері:
#   curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/friends.sh | sudo bash -s -- [--own ID] [--friend ID] [--lock|--unlock]
# Без --lock сервер лишається відкритим; закрити/відкрити можна й з Lampa: Налаштування → ID для сервера.
set -e
D=/var/lib/jmerge
RAW=https://raw.githubusercontent.com/crux1974/Lampa/main/lampac

OWN=(); FR=(); LOCK=""
while [ $# -gt 0 ]; do
  case "$1" in
    --own) OWN+=("$2"); shift 2 ;;
    --friend) FR+=("$2"); shift 2 ;;
    --lock) LOCK=1; shift ;;
    --unlock) LOCK=0; shift ;;
    *) echo "Невідомий параметр: $1"; exit 1 ;;
  esac
done

echo "== Оновлюю «ID для сервера» (свої, друзі, закриття)"
curl -fsSL "$RAW/owners-admin.sh?v=$(date +%s)" | bash 2>&1 | sed 's/^/   /' | grep -v "Filmix для своїх\|lite\|filmix" || true

add() { # файл id
  local id; id=$(echo "$2" | tr 'A-Z' 'a-z' | tr -d '[:space:]')
  [[ "$id" =~ ^[a-z0-9@._+-]{4,80}$ ]] || { echo "   неправильний ID: $2"; return; }
  grep -qx "$id" "$1" 2>/dev/null || echo "$id" >> "$1"
}
for i in "${OWN[@]}"; do add $D/owners "$i"; done
for i in "${FR[@]}"; do add $D/friends "$i"; done
chown jackett:jackett $D/owners $D/friends $D/locked 2>/dev/null || true
sleep 3

echo "== Свої:  $(grep . $D/owners | tr '\n' ' ')"
echo "== Друзі: $(grep . $D/friends | tr '\n' ' ')"

Q="id=693134&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en"
check() { curl -s -m 40 "http://127.0.0.1:9118/lite/events?$Q&token=$1&box_mac=$1" | grep -q '"accsdb"' && echo "закрито" || echo "пускає"; }

if [ -n "$LOCK" ]; then
  echo "$LOCK" > $D/locked; chown jackett:jackett $D/locked
  echo "== Чекаю, поки Lampac підхопить (20 с)"; sleep 20
  ME=$(head -1 $D/owners)
  a=$(check "$ME"); b=$(check "nobody$RANDOM")
  echo "   свій пристрій ($ME): $a"
  echo "   чужий пристрій: $b"
  if [ "$LOCK" = 1 ] && [ "$a" != "пускає" ]; then
    echo "   Свій пристрій не пускає — відкриваю сервер назад"; echo 0 > $D/locked; exit 1
  fi
fi
echo "== Сервер зараз: $( [ "$(cat $D/locked)" = 1 ] && echo 'ЗАКРИТИЙ (лише свої й друзі)' || echo 'відкритий для всіх')"
