#!/bin/sh
# Встановлення: sh -c "$(wget -qO- https://raw.githubusercontent.com/crux1974/Lampa/main/router/install-protonpf.sh)"
set -e
B=https://raw.githubusercontent.com/crux1974/Lampa/main/router
command -v natpmpc >/dev/null || { opkg update && opkg install natpmpc; }
ip rule show | grep -q "to 10.2.0.1 lookup 77" || ip rule add to 10.2.0.1 lookup 77 pref 105
echo "== Перевірка Proton NAT-PMP (має бути Mapped public port) =="
natpmpc -a 1 0 tcp 60 -g 10.2.0.1 | tail -n 3 || true
wget -qO /usr/bin/kg-protonpf.sh $B/kg-protonpf.sh
wget -qO /etc/init.d/kg-protonpf $B/kg-protonpf.init
chmod +x /usr/bin/kg-protonpf.sh /etc/init.d/kg-protonpf
/etc/init.d/kg-protonpf enable
/etc/init.d/kg-protonpf restart
sleep 5
echo "== Зона VPN у брандмауері =="
uci show firewall | grep -o "name='wg[^']*'" || true
echo "== Журнал =="
logread -e kg-protonpf | tail -n 5
