#!/bin/bash
# Збирає версії Каганця для друзів: одразу http://kaganets.pp.ua, без пошуку домашнього роутера.
# Android: потрібні ті самі BT/AJ/R8/KS і пароль ключа, що й для звичайної збірки (KSPASS).
set -e
cd "$(dirname "$0")"
T=$(mktemp -d)
# --- Android ---
cp -r android "$T/android"
sed -i 's#static final boolean FRIENDS = false;#static final boolean FRIENDS = true;#; s#static final String DEFAULT_URL = "http://92-5-178-165.sslip.io";#static final String DEFAULT_URL = "http://kaganets.pp.ua";#' "$T/android/src/com/crux1974/lampa/MainActivity.java"
sed -i 's#static final String\[\] PRESETS = { DEFAULT_URL, HOME_URL, "https://92-5-178-165.sslip.io", "http://lampa.mx" };#static final String[] PRESETS = { DEFAULT_URL, "https://kaganets.pp.ua", "http://lampa.mx" };#; s#static final String\[\] PRESET_NAMES = {[^}]*};#static final String[] PRESET_NAMES = { "Каганець (kaganets.pp.ua)", "Каганець https", "lampa.mx" };#' "$T/android/src/com/crux1974/lampa/MainActivity.java"
grep -q 'FRIENDS = true' "$T/android/src/com/crux1974/lampa/MainActivity.java"
(cd "$T/android" && sed "s#--ks \$KS --out#--ks \$KS --ks-pass env:KSPASS --out#" build.sh > b.sh && sh b.sh >/dev/null)
VER=$(grep -o 'versionName="[^"]*"' android/AndroidManifest.xml | cut -d'"' -f2)
mv "$T/android/Kaganets_UA.apk" "android/Kaganets_UA_${VER}_all.apk"
# --- LG ---
mkdir -p "$T/webos"; cp -r webos/app webos/build.py "$T/webos/"
sed -i "s#window.ALCO_DEFAULT_URL = 'https://kaganets.pp.ua';   // https: браузер дає мікрофон; вдома домен веде на роутер (TorrServer поруч)#window.ALCO_DEFAULT_URL = 'http://kaganets.pp.ua';#; s#window.KG_FRIENDS = false;#window.KG_FRIENDS = true;#" "$T/webos/app/index.html"
grep -q "KG_FRIENDS = true" "$T/webos/app/index.html"
(cd "$T/webos" && python3 build.py >/dev/null)
LV=$(python3 -c "import json;print(json.load(open('webos/app/appinfo.json'))['version'])")
mv "$T"/webos/*.ipk "webos/Kaganets_UA_${LV}_all.ipk"
rm -rf "$T"
ls -la android/*_all.apk webos/*_all.ipk
