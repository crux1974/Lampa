#!/bin/sh
# Каганець: переадресація порту Proton VPN (NAT-PMP) для TorrServer на Flint 2.
# Proton дає випадковий порт і тримає його, поки раз на хвилину його поновлювати.
# Скрипт поновлює порт, відкриває його в брандмауері (зона wgclient)
# і прописує в TorrServer (PeersListenPort). Журнал: logread -e kg-protonpf
GW=10.2.0.1
TS=http://127.0.0.1:8090
# зона WireGuard-клієнта GL.iNet (wgclient1, wgclient…)
ZONE=${KG_ZONE:-$(uci show firewall 2>/dev/null | sed -n "s/.*name='\(wgclient[0-9]*\)'.*/\1/p" | head -n1)}
[ -n "$ZONE" ] || ZONE=wgclient1
CUR=""
log() { logger -t kg-protonpf "$*"; }

fw() {
	uci -q delete firewall.kg_protonpf
	uci set firewall.kg_protonpf=rule
	uci set firewall.kg_protonpf.name='kg-protonpf'
	uci set firewall.kg_protonpf.src="$ZONE"
	uci set firewall.kg_protonpf.proto='tcp udp'
	uci set firewall.kg_protonpf.dest_port="$1"
	uci set firewall.kg_protonpf.target='ACCEPT'
	uci commit firewall
	/etc/init.d/firewall reload >/dev/null 2>&1
}

setport() {
	J=$(curl -s -m 10 -X POST -H 'Content-Type: application/json' -d '{"action":"get"}' "$TS/settings")
	[ -n "$J" ] || return 1
	echo "$J" | grep -q "\"PeersListenPort\":$1[,}]" && return 0
	J2=$(echo "$J" | sed "s/\"PeersListenPort\":[0-9]*/\"PeersListenPort\":$1/")
	curl -s -m 10 -X POST -H 'Content-Type: application/json' -d "{\"action\":\"set\",\"sets\":$J2}" "$TS/settings" >/dev/null && log "TorrServer: порт $1"
}

# власні запити роутера йдуть повз тунель — запит порту до Proton пускаємо в таблицю 77 (тунель TorrServer)
route() { ip rule show | grep -q "to $GW lookup 77" || ip rule add to $GW lookup 77 pref 105; }

# сторож: TorrServer має виходити тільки через тунель або ніяк (prohibit)
guard() {
	R=$(ip route get 1.1.1.1 uid 7777 2>&1 | head -n1)
	case "$R" in *"dev wg"*|*prohibit*|*"not permitted"*|*denied*|*unreachable*) ;; *) logger -p warn -t kg-protonpf "УВАГА: TorrServer не через VPN: $R"; /etc/init.d/kg-killswitch start ;; esac
}

while true; do
	route
	guard
	natpmpc -a 1 0 udp 60 -g $GW >/dev/null 2>&1
	P=$(natpmpc -a 1 0 tcp 60 -g $GW 2>&1 | awk '/Mapped public port/ { print $4; exit }')
	if [ -n "$P" ]; then
		if [ "$P" != "$CUR" ]; then fw "$P"; CUR=$P; log "Proton дав порт $P"; fi
		setport "$P"
	else
		log "помилка NAT-PMP (перевір, що в конфігу Proton увімкнено NAT-PMP)"
	fi
	sleep 45
done
