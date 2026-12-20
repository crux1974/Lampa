# Збирає Kaganets_UA_<версія>.wgt (без підпису — Apps2Samsung/Tizen Studio підписують під час встановлення)
import zipfile, re, os
ver = re.search(r'version="([^"]+)"', open('app/config.xml', encoding='utf8').read().split('<widget', 1)[1]).group(1)
out = f'Kaganets_UA_{ver}.wgt'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(os.listdir('app')):
        z.write(os.path.join('app', f), f)
print(out)
