#!/bin/sh
# Видалення: sh -c "$(wget -qO- https://raw.githubusercontent.com/crux1974/Lampa/main/router/uninstall-protonpf.sh)"
/etc/init.d/kg-protonpf stop 2>/dev/null
/etc/init.d/kg-protonpf disable 2>/dev/null
rm -f /etc/init.d/kg-protonpf /usr/bin/kg-protonpf.sh
uci -q delete firewall.kg_protonpf && uci commit firewall && /etc/init.d/firewall reload
ip rule del to 10.2.0.1 lookup 77 pref 105 2>/dev/null
[ -f /etc/torrserver/torrserver.init.bak ] && cp /etc/torrserver/torrserver.init.bak /etc/init.d/torrserver
/etc/init.d/kg-killswitch disable 2>/dev/null; rm -f /etc/init.d/kg-killswitch
echo "Видалено (правила vpnroute.sh лишаються)"
