#!/bin/sh
# Каганець: надійність TorrServer на Flint 2
#  1) ранній kill switch — правила «TorrServer тільки через VPN» ставляться ще до старту TorrServer
#  2) GOMEMLIMIT — TorrServer сам звільняє пам'ять, щоб система його не вбивала (OOM)
# Встановлення: sh -c "$(wget -qO- https://raw.githubusercontent.com/crux1974/Lampa/main/router/install-hardening.sh)"
B=https://raw.githubusercontent.com/crux1974/Lampa/main/router
INIT=/etc/init.d/torrserver
[ -f $INIT ] || { echo "Не знайдено $INIT"; exit 1; }

wget -qO /etc/init.d/kg-killswitch $B/kg-killswitch.init && chmod +x /etc/init.d/kg-killswitch
/etc/init.d/kg-killswitch enable
/etc/init.d/kg-killswitch start

[ -f /etc/torrserver/torrserver.init.bak ] || cp $INIT /etc/torrserver/torrserver.init.bak
if ! grep -q GOMEMLIMIT $INIT; then
	sed -i 's#procd_set_param env HOME=/etc/torrserver$#procd_set_param env HOME=/etc/torrserver GOMEMLIMIT=320MiB#' $INIT
fi
grep -q GOMEMLIMIT $INIT || echo "!! не вдалося додати GOMEMLIMIT — рядок env інший"

# оновлена служба порту (з перевіркою захисту)
wget -qO /usr/bin/kg-protonpf.sh $B/kg-protonpf.sh && chmod +x /usr/bin/kg-protonpf.sh
/etc/init.d/kg-protonpf restart 2>/dev/null

$INIT restart
sleep 8
echo "== Захист TorrServer (має бути 4 правила, з них prohibit для IPv4 та IPv6) =="
ip rule | grep 7777; ip -6 rule | grep 7777
echo "== Маршрут TorrServer (має бути dev wgclient) =="
ip route get 1.1.1.1 uid 7777 | head -1
echo "== Обмеження пам'яті =="
P=$(pidof TorrServer); [ -n "$P" ] && tr '\0' '\n' < /proc/$P/environ | grep GOMEMLIMIT
echo "== TorrServer =="
netstat -lnp 2>/dev/null | grep -m2 TorrServer
