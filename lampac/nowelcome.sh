#!/bin/bash
# Прибирає стандартну заставку Lampa (.welcome — білі кола): одразу видно нічний фон «Каганець UA», потім нашу заставку.
# Правка вставляється в <head> сторінки Lampa. Оновлення Lampa перезаписують файл, тому кожні 5 хвилин перевіряємо,
# що саме віддає сервер, і повертаємо правку. Повторний запуск безпечний.
# Запуск: curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/nowelcome.sh | sudo bash
set -e
cat > /usr/local/bin/kg-nowelcome <<'FIX'
#!/bin/bash
exec 9>/var/lock/kg-nowelcome.lock 2>/dev/null && { flock -n 9 || exit 0; }   # не двічі одночасно
# $1 = now — перезапустити Lampac одразу, якщо він тримає стару сторінку в пам'яті
MARK='kg-nowelcome4'
URL=${KG_URL:-http://127.0.0.1:9118/}
STAMP=${KG_STAMP:-/var/tmp/kg-nowelcome.restart}
served() { curl -s -m 15 -H 'Accept: text/html' "$URL" 2>/dev/null; }
P=$(served)
case "$P" in *"$MARK"*) echo "   сторінка вже з правкою ✓"; exit 0 ;; esac
case "$P" in *'class="welcome"'*) ;; *) echo "   сервер зараз не віддає сторінку Lampa — нічого не чіпаю"; exit 0 ;; esac

SVC=""; ROOTS="${KG_ROOT:-/opt/lampac-ng}"
if [ -z "$KG_ROOT" ]; then
  for u in $(systemctl list-units --type=service --state=running --no-legend 2>/dev/null | awk '{print $1}' | grep -i lampac); do
    d=$(systemctl show -p WorkingDirectory --value "$u" 2>/dev/null)
    [ -n "$d" ] && [ "$d" != "/" ] && [ -d "$d" ] && { SVC=$u; ROOTS="$ROOTS $d"; break; }
  done
fi
n=0
# -L: заходимо й у теки-посилання
while IFS= read -r f; do
  case "$f" in */sisi/*|*/widgets/*) continue ;; esac       # лише сама Lampa
  grep -q 'class="welcome"' "$f" 2>/dev/null || continue
  if grep -q "$MARK" "$f"; then echo "   файл уже з правкою: $f"; continue; fi
  python3 - "$f" <<'PY' && { n=$((n+1)); echo "   виправлено: $f"; }
import base64, os, re, sys, urllib.request
f = sys.argv[1]
B = "https://crux1974.github.io/Lampa/splash/"
# нічний кадр і дощ вшиваємо просто в сторінку: перший кадр з'являється одразу, без очікування ще двох файлів
def emb(n):
    try: return "data:image/webp;base64," + base64.b64encode(urllib.request.urlopen(B + n, timeout=20).read()).decode()
    except Exception: return B + n
INS = ('<style id="kg-nowelcome4">.welcome{display:none!important}body{background:#07090c!important}'
       'html.kg-pre body:before,html.kg-pre body:after,html.kg-pre:before,html.kg-pre:after{content:"";position:fixed;left:0;top:0;right:0;bottom:0;pointer-events:none}'
       'html.kg-pre body:before{z-index:2147482996;background:#000 url(' + emb('start.webp') + ') 50% 11vh/auto 72vh no-repeat}'
       'html.kg-pre:before,html.kg-pre:after{z-index:2147482997;opacity:0;background:url(' + B + 'flash2.webp) 50% 50%/auto 100% no-repeat;animation:kgpf 3s linear .3s infinite}'
       'html.kg-pre:after{background-image:url(' + B + 'flash1.webp);animation-delay:1.7s}'
       'html.kg-pre body:after{z-index:2147482998;top:-50%;bottom:-50%;opacity:.8;background:url(' + emb('rain.webp') + ') 0 0/auto 50% repeat;animation:kgpr .55s linear infinite}'
       '@keyframes kgpf{0%,3%{opacity:1}6%{opacity:.45}20%,100%{opacity:0}}@keyframes kgpr{to{transform:translate3d(0,25%,0)}}'
       '@media(orientation:portrait){html.kg-pre body:before{background-position:50% 50%;background-size:86vw auto}html.kg-pre:before,html.kg-pre:after{display:none}}</style>'
       '<script>(function(){try{if(localStorage.getItem("kg_splash_off")==="1")return}catch(e){}'
       'var h=document.documentElement;h.className+=" kg-pre";'
       'setTimeout(function(){h.className=h.className.replace(/\\bkg-pre\\b/,"")},7000);'
       'var s=document.createElement("script");s.src="' + B + 'splash.js?v="+Math.floor(Date.now()/36e5);'
       'document.head.appendChild(s)})()</script>')
s = open(f, encoding="utf-8", newline="").read()
s = re.sub(r'<style id="kg-nowelcome\d*">.*?</style><script>.*?</script>\n?', '', s, flags=re.S)
if "</head>" not in s: sys.exit(1)
# стилі Lampa тримали екран завмерлим, доки не завантажаться: переносимо їх у початок <body> — вони вантажаться вже під заставкою
h, b = s.split("</head>", 1)
css = re.findall(r'<link\b[^>]*rel="stylesheet"[^>]*>', h)
m = re.search(r'<body[^>]*>', b)
if css and m:
    for c in css: h = h.replace(c, "", 1)
    b = b[:m.end()] + '<i hidden></i>' + "".join(css) + b[m.end():]
s = h + INS + "\n</head>" + b
st = os.stat(f); t = f + ".kgtmp"
open(t, "w", encoding="utf-8", newline="").write(s)
os.chmod(t, st.st_mode & 0o777)
try: os.chown(t, st.st_uid, st.st_gid)
except PermissionError: pass
os.replace(t, f)
PY
done < <(for r in $ROOTS; do find -L "$r" -maxdepth 8 -name index.html -type f 2>/dev/null; done | sort -u)
echo "   файлів виправлено: $n"
# Lampac до 5 хвилин віддає сторінку зі свого кешу — спокійно чекаємо, перезапуск не потрібен
echo "   чекаю, поки Lampac оновить свій кеш (до 6 хвилин)…"
for i in $(seq 1 ${KG_WAIT:-37}); do sleep ${KG_STEP:-10}; case "$(served)" in *"$MARK"*) echo "   сервер віддає виправлену сторінку ✓"; exit 0 ;; esac; done
# Lampac тримає стару копію в пам'яті: перезапуск, автоматично не частіше ніж раз на 6 годин
[ -n "$SVC" ] || { echo "   УВАГА: служби Lampac не знайдено"; exit 1; }
if [ "$1" != "now" ] && [ -n "$(find "$STAMP" -mmin -360 2>/dev/null)" ]; then echo "   перезапуск уже був недавно — чекаю"; exit 1; fi
touch "$STAMP"; echo "   Lampac тримає стару копію — перезапускаю $SVC"; systemctl restart "$SVC"
for i in $(seq 1 20); do sleep 3; case "$(served)" in *"$MARK"*) echo "   після перезапуску ✓"; exit 0 ;; esac; done
echo "   УВАГА: сторінка досі без правки. Файли index.html, які я бачу:"
for r in $ROOTS; do find -L "$r" -maxdepth 8 -name index.html -type f 2>/dev/null; done | sort -u | head -8 | sed 's/^/     /'
exit 1
FIX
chmod +x /usr/local/bin/kg-nowelcome
echo "== Прибираю стандартний логотип Lampa"
/usr/local/bin/kg-nowelcome now && R=0 || R=1
rm -f /etc/cron.hourly/kg-nowelcome
printf 'PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin\n*/5 * * * * root /usr/local/bin/kg-nowelcome >/var/log/kg-nowelcome.log 2>&1\n' > /etc/cron.d/kg-nowelcome
chmod 644 /etc/cron.d/kg-nowelcome
systemctl is-active -q cron 2>/dev/null || systemctl is-active -q crond 2>/dev/null || echo "   УВАГА: cron не працює — автоматичної перевірки не буде"
[ $R = 0 ] && echo "ГОТОВО ✓" || echo "НЕ ВИЙШЛО — надішліть фото цього тексту"
