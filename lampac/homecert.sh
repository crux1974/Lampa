#!/bin/bash
# Домашній https для Каганця: віддає роутеру Flint копію сертифіката kaganets.pp.ua.
# Вдома телевізор відкриває https://kaganets.pp.ua через роутер (мікрофон працює, TorrServer поруч).
# Запуск на сервері: curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/homecert.sh | sudo bash
set -e
J=/var/lib/jmerge; H=$J/homecert; RAW=https://raw.githubusercontent.com/crux1974/Lampa/main
B=/root/homecert-backup-$(date +%Y%m%d%H%M); mkdir -p $B; cp -a /opt/jmerge.py $B/

echo "1) Сервіс входу (jmerge) — нова версія"
curl -fsSL "$RAW/lampac/jmerge.py?v=$(date +%s)" -o /opt/jmerge.py.new
python3 -c "import ast;ast.parse(open('/opt/jmerge.py.new').read())" && mv /opt/jmerge.py.new /opt/jmerge.py

echo "2) Копія сертифіката для роутера"
mkdir -p $H; chmod 700 $H
# новий токен при кожному запуску (старий перестає діяти)
head -c 96 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 48 > $H/token
cat > /etc/cron.daily/kg-homecert <<'CRON'
#!/bin/sh
H=/var/lib/jmerge/homecert
C=$(find / -xdev -type f -name 'kaganets.pp.ua.crt' -path '*certificates*' 2>/dev/null | head -1)
[ -n "$C" ] || exit 0
cp "$C" $H/crt.new && cp "${C%.crt}.key" $H/key.new && mv $H/crt.new $H/crt && mv $H/key.new $H/key
chown -R jackett:jackett $H; chmod 600 $H/crt $H/key $H/token
CRON
chmod +x /etc/cron.daily/kg-homecert
/etc/cron.daily/kg-homecert
if [ -s $H/crt ] && [ -s $H/key ]; then
  echo "   сертифікат: $(openssl x509 -in $H/crt -noout -enddate 2>/dev/null)"
else
  echo "   ПОМИЛКА: не знайшов сертифікат kaganets.pp.ua у сховищі Caddy"; exit 1
fi
chown -R jackett:jackett $J

systemctl restart jmerge; sleep 2
c=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:9120/jm/homecert?k=$(cat $H/token)")
echo "3) Перевірка: $c (має бути 200)"

CODE=$(python3 -c "import secrets;print('%06d'%secrets.randbelow(10**6))")
echo "$CODE $(( $(date +%s) + 1800 ))" > $H/code; chown jackett:jackett $H/code; chmod 600 $H/code
echo
echo "=========================================="
echo "   КОД ДЛЯ РОУТЕРА:  $CODE"
echo "   (одноразовий, діє 30 хвилин)"
echo "=========================================="
