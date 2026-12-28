#!/usr/bin/env python3
"""Збирає stylish.js = Стильний інтерфейс 3.0:
   [прелюдія: свій стиль на пристрої] + основа + src/posters.js + src/sui3.js + src/extras.js + src/svityt.js"""
import re
MARK = '\n/* ===== SUI3 MODULES (зібрано tools_build_stylish.py) ===== */\n'
PRE_A = '/* ===== SUI3 PRELUDE ===== */\n'
PRE_B = '/* ===== /SUI3 PRELUDE ===== */\n'
s = open('stylish.js', encoding='utf-8').read()
if MARK in s:
    s = s[:s.index(MARK)]
if s.startswith(PRE_A):
    s = s[s.index(PRE_B) + len(PRE_B):]
import datetime
ver = '3.0.' + datetime.datetime.now(datetime.timezone.utc).strftime('%m%d%H%M')
s = re.sub(r"var SUI_VERSION = '[^']*';", "var SUI_VERSION = '" + ver + "';", s, count=1)
prelude = PRE_A + """/* Стильний інтерфейс 3.0 — «Свій стиль на цьому пристрої»: до старту, щоб тема з CUB не перебила */
(function () { try { if (localStorage.getItem('sui_dev_on') === '1') { var d = localStorage.getItem('sui_dev_style'); if (d !== null) localStorage.setItem('sui_style_active', d); } } catch (e) {} })();
""" + PRE_B
out = prelude + s.rstrip() + '\n' + MARK + open('src/posters.js', encoding='utf-8').read().rstrip() + '\n\n' + open('src/sui3.js', encoding='utf-8').read().rstrip() + '\n\n' + open('src/extras.js', encoding='utf-8').read().rstrip() + '\n\n' + open('src/svityt.js', encoding='utf-8').read()
open('stylish.js', 'w', encoding='utf-8').write(out)
print('stylish.js:', len(out), 'байт')

# окремий плагін «Підбірка Каганець» (своя головна) — для тих, хто ставить без Стильного інтерфейсу
pod = '''/* Підбірка Каганець — окремий плагін для Lampa: своя головна «Каганець світить».
   Адреса: https://crux1974.github.io/Lampa/kaganets_podbirka.js
   Якщо вже стоїть Стильний інтерфейс 3.0 — він містить те саме, другий раз не запуститься. */
''' + open('src/svityt.js', encoding='utf-8').read()
open('kaganets_podbirka.js', 'w', encoding='utf-8').write(pod)
print('kaganets_podbirka.js:', len(pod), 'байт')

