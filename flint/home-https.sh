#!/bin/sh
# Flint 2 (GL.iNet): вдома https://kaganets.pp.ua відкривається через роутер.
#  - телевізор бачить захищену адресу → браузер дає Lampa мікрофон (голосовий пошук);
#  - TorrServer доступний як https://kaganets.pp.ua:8091 (той самий домашній TorrServer 8090).
# Поза домом kaganets.pp.ua, як і раніше, веде на сервер.
# Запуск: sh home-https.sh <6-значний код з lampac/homecert.sh>
TOKEN="$1"
# коротке значення — це код: лишаємо самі цифри (на випадок зайвих літер чи пробілів після вставки)
[ ${#TOKEN} -lt 20 ] && TOKEN=$(printf '%s' "$TOKEN" | tr -cd '0-9')
SRVIP=92.5.178.165
D=/etc/nginx/kg
CONF=/etc/nginx/conf.d/kaganets-home.conf
TS_HTTPS=8091
echo "home-https $(date)"
mkdir -p $D; chmod 700 $D
# 1) сертифікат з сервера (напряму за IP, через VPN). Перший раз — за 6-значним кодом, далі — за збереженим токеном
case "$TOKEN" in
  [0-9][0-9][0-9][0-9][0-9][0-9])
    J=$(curl -fsS -m 20 --resolve kaganets.pp.ua:443:$SRVIP "https://kaganets.pp.ua/jm/homecert?c=$TOKEN") || { echo "ПОМИЛКА: код неправильний або застарів — запустіть команду на сервері ще раз"; exit 1; }
    TOKEN=$(echo "$J" | jsonfilter -e '@.token') ;;
  *)
    J=$(curl -fsS -m 20 --resolve kaganets.pp.ua:443:$SRVIP "https://kaganets.pp.ua/jm/homecert?k=$TOKEN") || { echo "ПОМИЛКА: сервер не віддав сертифікат"; exit 1; } ;;
esac
[ ${#TOKEN} -ge 32 ] || { echo "ПОМИЛКА: сервер не віддав токен"; exit 1; }
echo "$TOKEN" > $D/token; chmod 600 $D/token
echo "$J" | jsonfilter -e '@.crt' > $D/crt.new
echo "$J" | jsonfilter -e '@.key' > $D/key.new
grep -q "BEGIN CERTIFICATE" $D/crt.new && grep -q "PRIVATE KEY" $D/key.new || { echo "ПОМИЛКА: сертифікат пошкоджений"; rm -f $D/*.new; exit 1; }
mv $D/crt.new $D/crt; mv $D/key.new $D/key; chmod 600 $D/crt $D/key
echo "1) сертифікат: ок"

# якщо вже налаштовано (оновлення з cron) — лише перечитати nginx
if [ "$2" = "renew" ]; then nginx -t >/dev/null 2>&1 && /etc/init.d/nginx reload; exit 0; fi

# 2) nginx: 443 для kaganets.pp.ua (за іменем, вебінтерфейс роутера не чіпаємо) і 8091 для TorrServer
L443=$(for f in $(grep -rlE "listen[[:space:]]+[^;]*443" /etc/nginx 2>/dev/null); do [ "$f" = "$CONF" ] || grep -hoE "listen[[:space:]]+[^;]*443[^;]*" "$f"; done | head -1 | awk '{print $2}')
case "$L443" in *:443) EXTRA="    listen $L443 ssl;" ;; *) EXTRA="" ;; esac
cp -f "$CONF" /tmp/kaganets-home.prev 2>/dev/null
# nginx роутера має замалий server_names_hash_bucket_size — збільшуємо, якщо його ніде не задано
HASH=""
grep -rqs "server_names_hash_bucket_size" /etc/nginx/nginx.conf || HASH="server_names_hash_bucket_size 64;"
cat > "$CONF" <<NGX
$HASH
server {
    listen 443 ssl;
    listen [::]:443 ssl;
$EXTRA
    server_name kaganets.pp.ua www.kaganets.pp.ua;
    ssl_certificate $D/crt;
    ssl_certificate_key $D/key;
    client_max_body_size 50m;
    location / {
        proxy_pass https://$SRVIP;
        proxy_ssl_server_name on;
        proxy_ssl_name kaganets.pp.ua;
        proxy_set_header Host kaganets.pp.ua;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-Proto https;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_buffering off;
        proxy_read_timeout 300s;
    }
}
server {
    listen $TS_HTTPS ssl;
    listen [::]:$TS_HTTPS ssl;
    server_name kaganets.pp.ua;
    ssl_certificate $D/crt;
    ssl_certificate_key $D/key;
    client_max_body_size 0;
    location / {
        proxy_pass http://127.0.0.1:8090;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 3600s;
    }
}
NGX
if nginx -t >/tmp/ngx.err 2>&1; then
  /etc/init.d/nginx reload && echo "2) nginx: ок"
else
  echo "ПОМИЛКА в конфігурації nginx, повертаю як було:"; cat /tmp/ngx.err
  if [ -f /tmp/kaganets-home.prev ]; then cp /tmp/kaganets-home.prev "$CONF"; else rm -f "$CONF"; fi
  exit 1
fi

# 3) домашній DNS: kaganets.pp.ua → роутер (лише в цій мережі)
for n in kaganets.pp.ua www.kaganets.pp.ua; do
  uci -q get dhcp.@dnsmasq[0].address | grep -q "/$n/192.168.8.1" || uci add_list dhcp.@dnsmasq[0].address="/$n/192.168.8.1"
done
uci commit dhcp; /etc/init.d/dnsmasq restart >/dev/null 2>&1
echo "3) DNS: kaganets.pp.ua вдома → 192.168.8.1"

# 4) щотижня оновлювати сертифікат; зберігати при оновленні прошивки
mkdir -p /etc/kg; cp -f "$0" /etc/kg/home-https.sh 2>/dev/null
grep -qs "home-https.sh" /etc/crontabs/root || echo "17 4 * * 1 sh /etc/kg/home-https.sh \$(cat $D/token) renew" >> /etc/crontabs/root
/etc/init.d/cron restart >/dev/null 2>&1
for f in "$CONF" $D /etc/kg; do grep -qs "^$f\$" /etc/sysupgrade.conf || echo "$f" >> /etc/sysupgrade.conf; done

# 5) перевірка
sleep 2
c1=$(curl -s -o /dev/null -m 15 -w '%{http_code}' --resolve kaganets.pp.ua:443:127.0.0.1 https://kaganets.pp.ua/)
c2=$(curl -s -m 10 --resolve kaganets.pp.ua:$TS_HTTPS:127.0.0.1 https://kaganets.pp.ua:$TS_HTTPS/echo)
echo "--- Каганець через роутер (https): $c1 (має бути 200)"
echo "--- TorrServer (https): ${c2:-НЕ відповідає}"
echo "--- DNS: $(nslookup kaganets.pp.ua 127.0.0.1 2>/dev/null | awk '/^Address/ {a=$NF} END {print a}') (має бути 192.168.8.1)"
