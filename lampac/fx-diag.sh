#!/bin/bash
# Діагностика: чому Filmix не видно серед балансерів
C=/opt/lampac-ng/init.conf
python3 - "$C" <<'PY'
import json, sys, hashlib, os
c = json.load(open(sys.argv[1], encoding='utf-8-sig'))
k = c.get('kit', {}); a = c.get('accsdb', {}); f = c.get('Filmix', {})
print('kit:', {x: k.get(x) for x in ('enable', 'uidIdentity', 'path', 'aes', 'absolute')})
print('accsdb.enable:', a.get('enable'))
for u in a.get('users', []):
    if u.get('comment') == 'свої (Мій ID)':
        ids = [u.get('id')] + (u.get('ids') or [])
        print('свої:', ids, 'group', u.get('group'))
print('Filmix: enable', f.get('enable'), '| pro', f.get('pro'), '| token є' if f.get('token') else '| token НЕМАЄ', '| group', f.get('group'), f.get('group_hide'))
path = k.get('path') or ''
for root, d, files in os.walk(path):
    for n in files:
        p = os.path.join(root, n)
        try: j = json.load(open(p))
        except Exception as e: j = str(e)
        if isinstance(j, dict) and 'Filmix' in j and j['Filmix'].get('token'): j['Filmix']['token'] = '***'
        print('kit файл', p.replace(path, ''), '→', j, '| власник', os.stat(p).st_uid)
for u in a.get('users', []):
    if u.get('comment') == 'свої (Мій ID)':
        m = hashlib.md5(u['id'].encode()).hexdigest()
        print('очікуваний файл для', u['id'], '→', '/%s/%s' % (m[0], m), 'існує' if os.path.exists(os.path.join(path, m[0], m)) else 'НЕМАЄ')
PY
if [ "$1" = "restart" ]; then
  echo "--- перезапуск Lampac ---"; systemctl restart lampac
  for i in $(seq 1 60); do curl -s -o /dev/null -m 3 http://127.0.0.1:9118/ && break; sleep 2; done; sleep 5
fi
echo "--- чи може Lampac прочитати файл ---"
for f in $(find /var/lib/jmerge/kit -type f); do sudo -u lampac test -r "$f" && echo "читає: ${f#/var/lib/jmerge/kit}" || echo "НЕ читає: ${f#/var/lib/jmerge/kit}"; done
OWN=$(head -1 /var/lib/jmerge/owners)
Q="id=693134&title=Dune&original_title=Dune%3A%20Part%20Two&year=2024&source=tmdb&serial=0&original_language=en"
for who in "token=$OWN&box_mac=$OWN" "token=nobody123"; do
  r=$(curl -s -m 40 "http://127.0.0.1:9118/lite/events?$Q&$who")
  echo "lite/events [${who%%&*}] → filmix: $(echo "$r" | grep -o -i 'filmix[a-z]*' | sort -u | tr '\n' ' ') (усього байт ${#r})"
  echo "   балансери: $(echo "$r" | grep -o '"name":"[^"]*"' | cut -d'"' -f4 | head -40 | tr '\n' ',')"
done
echo "--- який процес Lampac і від кого ---"; ps -o user,cmd -C dotnet 2>/dev/null | head -3
