#!/bin/bash
# Доступ до Каганця: адміни / друзі / чужі. Керування — у Каганці: Налаштування → Доступ.
#  - оновлює сервіс входу (jmerge);
#  - Caddy перед онлайн-джерелами й пошуком торентів питає jmerge, чи пускати пристрій
#    (поки в меню не ввімкнено «Закрито для чужих» — пускає всіх, тобто нічого не змінюється);
#  - друкує одноразовий КОД АДМІНА: ввести в Каганці → Налаштування → Доступ → «Я адмін».
# Запуск: curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/admin.sh | sudo bash
set -e
J=/var/lib/jmerge; CF=/etc/caddy/Caddyfile; RAW=https://raw.githubusercontent.com/crux1974/Lampa/main
B=/root/admin-backup-$(date +%Y%m%d%H%M); mkdir -p $B; cp -a /opt/jmerge.py "$CF" $B/

echo "1) Сервіс входу (jmerge)"
curl -fsSL "$RAW/lampac/jmerge.py?v=$(date +%s)" -o /opt/jmerge.py.new
python3 -c "import ast;ast.parse(open('/opt/jmerge.py.new').read())" && mv /opt/jmerge.py.new /opt/jmerge.py
mkdir -p $J; touch $J/owners $J/friends; [ -s $J/locked ] || echo 0 > $J/locked
chown -R jackett:jackett $J
systemctl restart jmerge; sleep 2
echo "   ок"

echo "2) Caddy: перевірка доступу перед онлайн-джерелами й пошуком торентів"
NEWPATHS="/lite/* /lifeevents* /jm/kgfilmix* /api/v2.0/* /ts /ts/* /sisi /sisi/*"
if grep -q "kg-gate" "$CF"; then
  sed -i "s#^\(\s*@kg_gated path\).*#\1 $NEWPATHS#" "$CF"
  echo "   уже є — шляхи оновлено: $NEWPATHS"
else
  python3 - "$CF" <<'PY'
import re, sys
p = sys.argv[1]; lines = open(p, encoding="utf-8").read().split("\n"); out = []; n = 0
snip = ["\t# kg-gate: чужим (коли «Закрито для чужих») — без онлайн-джерел і пошуку торентів",
        "\t@kg_gated path /lite/* /lifeevents* /jm/kgfilmix* /api/v2.0/* /ts /ts/* /sisi /sisi/*",
        "\tforward_auth @kg_gated 127.0.0.1:9120 {",
        "\t\turi /jm/gate",
        "\t}"]
for l in lines:
    out.append(l)
    if re.search(r"(sslip\.io|kaganets\.pp\.ua|92\.5\.178\.165)", l) and l.rstrip().endswith("{") and not l.startswith((" ", "\t")):
        out.extend(snip); n += 1
open(p, "w", encoding="utf-8").write("\n".join(out))
print("   додано в блоків: %d" % n)
if not n: sys.exit(3)
PY
fi
if caddy validate --config "$CF" --adapter caddyfile >/dev/null 2>&1; then
  systemctl reload caddy && echo "   ок, Caddy перезавантажено"
else
  echo "   ПОМИЛКА в конфігурації Caddy — повертаю як було:"
  caddy validate --config "$CF" --adapter caddyfile 2>&1 | tail -4
  cp "$B/Caddyfile" "$CF"; systemctl reload caddy; exit 1
fi
sleep 2
c=$(curl -s -o /dev/null -m 20 -w '%{http_code}' "https://kaganets.pp.ua/lite/events?box_mac=test")
t=$(curl -s -o /dev/null -m 20 -w '%{http_code}' "https://kaganets.pp.ua/ts/echo")
echo "3) Перевірка (чужий пристрій): онлайн-джерела $c, TorrServer $t (коли закрито — 403, коли відкрито — 200)"

echo "4) Зараз: адмінів $(grep -c . $J/owners || true), друзів $(grep -c . $J/friends || true), закрито для чужих: $( [ "$(cat $J/locked)" = 1 ] && echo так || echo ні)"
CODE=$(python3 -c "import secrets;print('%06d'%secrets.randbelow(10**6))")
echo "$CODE $(( $(date +%s) + 1800 ))" > $J/claim; chown jackett:jackett $J/claim; chmod 600 $J/claim
echo
echo "=========================================="
echo "   КОД АДМІНА:  $CODE   (діє 30 хвилин, один раз)"
echo "   Каганець → Налаштування → Доступ → «Я адмін — ввести код»"
echo "=========================================="
