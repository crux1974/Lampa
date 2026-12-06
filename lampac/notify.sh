#!/bin/bash
# Листи адміну про нові запити на доступ (через Gmail).
# Потрібен «пароль застосунку» Gmail: myaccount.google.com/apppasswords (16 літер).
# Запуск із Cloud Shell (з -t, бо скрипт питає дані):
#   ssh -t -i ~/.ssh/alcopac ubuntu@92.5.178.165 "curl -fsSL https://raw.githubusercontent.com/crux1974/Lampa/main/lampac/notify.sh -o /tmp/n.sh && sudo bash /tmp/n.sh"
set -e
J=/var/lib/jmerge; F=$J/notify.json; RAW=https://raw.githubusercontent.com/crux1974/Lampa/main

echo "1) Сервіс входу (jmerge) — нова версія"
cp -a /opt/jmerge.py /root/jmerge.py.before-notify
curl -fsSL "$RAW/lampac/jmerge.py?v=$(date +%s)" -o /opt/jmerge.py.new
python3 -c "import ast;ast.parse(open('/opt/jmerge.py.new').read())" && mv /opt/jmerge.py.new /opt/jmerge.py

echo "2) Пошта для листів"
read -r -p "   Ваша адреса Gmail (з неї й на неї приходитимуть листи): " U
read -r -s -p "   Пароль застосунку Gmail (16 літер, не видно під час введення): " P; echo
P=$(echo "$P" | tr -d ' ')
[ -n "$U" ] && [ ${#P} -ge 16 ] || { echo "   ПОМИЛКА: потрібні адреса і пароль застосунку з 16 літер"; exit 1; }
U="$U" P="$P" F="$F" python3 - <<'PY'
import json, os
fd = os.open(os.environ["F"], os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    json.dump({"host": "smtp.gmail.com", "port": 587, "user": os.environ["U"], "pass": os.environ["P"], "to": os.environ["U"]}, f)
PY
chown -R jackett:jackett $J

echo "3) Пробний лист"
F="$F" python3 - <<'PY'
import json, os, smtplib
from email.message import EmailMessage
c = json.load(open(os.environ["F"]))
m = EmailMessage(); m["From"] = m["To"] = c["user"]; m["Subject"] = "Каганець: листи про запити працюють"
m.set_content("Сюди приходитимуть запити на доступ до Каганця.")
try:
    with smtplib.SMTP(c["host"], c["port"], timeout=20) as s:
        s.starttls(); s.login(c["user"], c["pass"]); s.send_message(m)
    print("   надіслано — перевірте пошту")
except Exception as e:
    print("   НЕ вдалося:", type(e).__name__, str(e)[:120])
PY
systemctl restart jmerge; echo "4) Готово"
