#!/bin/bash
# Прибирає стандартну заставку Lampa (.welcome), щоб одразу показувалась лише «Каганець UA».
# Вставляє в <head> сторінки Lampa на сервері стиль, що ховає .welcome, і ранній запуск нашої заставки.
# Повторний запуск безпечний; щогодинна перевірка повертає зміну, якщо оновлення Lampac перезапише файл.
# Запуск: curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/nowelcome.sh | sudo bash
set -e
ROOT=/opt/lampac-ng
MARK='kg-nowelcome'

cat > /usr/local/bin/kg-nowelcome <<'FIX'
#!/bin/bash
ROOT=/opt/lampac-ng
MARK='kg-nowelcome'
INS='<style id="kg-nowelcome">.welcome{display:none!important}body{background:#07090c!important}</style><script>(function(){try{if(localStorage.getItem("kg_splash_off")==="1")return}catch(e){}var s=document.createElement("script");s.src="https://crux1974.github.io/Lampa/splash/splash.js?v="+Math.floor(Date.now()/36e5);document.head.appendChild(s)})()</script>'
n=0
for f in $(grep -rl --include=index.html 'class="welcome"' "$ROOT" 2>/dev/null); do
  grep -q "$MARK" "$f" && continue
  cp "$f" "$f.before-nowelcome" 2>/dev/null || true
  python3 - "$f" "$INS" <<'PY'
import sys
f, ins = sys.argv[1], sys.argv[2]
s = open(f, encoding="utf-8").read()
s = s.replace("</head>", ins + "\n</head>", 1)
open(f, "w", encoding="utf-8").write(s)
PY
  n=$((n+1)); echo "   змінено: $f"
done
echo "   файлів змінено: $n"
FIX
chmod +x /usr/local/bin/kg-nowelcome

echo "== Ховаю стандартну заставку Lampa"
/usr/local/bin/kg-nowelcome
ln -sf /usr/local/bin/kg-nowelcome /etc/cron.hourly/kg-nowelcome

echo "== Перевірка"
if curl -s -m 15 -H "Accept: text/html" http://127.0.0.1:9118/ | grep -q "$MARK"; then
  echo "   сторінка Lampa: стандартна заставка вимкнена ✓"
else
  echo "   сервер ще віддає стару сторінку — перезапускаю Lampac"
  systemctl restart lampac; sleep 8
  curl -s -m 15 -H "Accept: text/html" http://127.0.0.1:9118/ | grep -q "$MARK" && echo "   тепер ✓" || echo "   УВАГА: зміну не видно — надішліть фото"
fi
