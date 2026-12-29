set -eu
role="$1"
cd "$(dirname "$0")"
mkdir -p rocket
src=https://raw.githubusercontent.com/marcoteghini1988-ai/test7/main/scripts/staging/r24-native-clerk
for n in 00 01 02; do curl --retry 5 --retry-all-errors -fsSL "$src/commessa.glb.part$n" -o "/tmp/native.$n"; done
cat /tmp/native.00 /tmp/native.01 /tmp/native.02 >rocket/native.glb
echo 'e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34  rocket/native.glb' | sha256sum -c
python fetch-models.py $(python -c 'import json,sys;p=json.load(open("profiles.json"))[sys.argv[1]];print(p["model"],p.get("headModel",""))' "$role")
python paint-role-uv.py "$role"
if [ -f rocket/f004_opacity_color.tga ];then python repair-f004-uv.py;fi
python repair-hair-r172.py
python paint-scifi-uv.py "$role"
blender -b -t 4 --python-exit-code 1 --python render-central.py -- "$role" portrait >render.log 2>&1 || { tail -100 render.log;exit 1; }
blender -b -t 4 --python-exit-code 1 --python render-central.py -- "$role" all >>render.log 2>&1 || { tail -100 render.log;exit 1; }
python pack-central.py "$role"
if [ "$role" = central-ghiaccio-crediti ]; then
 blender -b -t 4 --python-exit-code 1 --python render-ghiaccio-stairs.py -- "$role" all >>render.log 2>&1 || { tail -100 render.log;exit 1; }
 python pack-ghiaccio-stairs.py
fi
tail -10 render.log
