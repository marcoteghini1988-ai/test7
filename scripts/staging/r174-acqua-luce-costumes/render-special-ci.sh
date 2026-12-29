set -eu
city="$1"; role="$2"
cd "$(dirname "$0")"
cp special-profiles.json profiles.json
mkdir -p rocket
src=https://raw.githubusercontent.com/marcoteghini1988-ai/test7/main/scripts/staging/r24-native-clerk
for n in 00 01 02; do curl --retry 4 -fsSL "$src/commessa.glb.part$n" -o "/tmp/native.$n"; done
cat /tmp/native.00 /tmp/native.01 /tmp/native.02 >rocket/native.glb
echo 'e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34  rocket/native.glb' | sha256sum -c
side=crediti; if [ "$city" = acqua ]; then [ "$role" = mira ] || side=energia; else [ "$role" = ennio ] || side=energia; fi
fullrole=central-$city-$side
python fetch-models.py $(python -c 'import json,sys;p=json.load(open("profiles.json"))[sys.argv[1]];print(p["model"])' "$fullrole")
python paint-role-uv.py "$fullrole"
[ ! -f rocket/f004_opacity_color.tga ] || python repair-f004-uv.py
python repair-hair-r172.py
python paint-scifi-uv.py "$fullrole"
cd special/$city/$role
ln -s ../../../rocket rocket
if [ "$city" = acqua ]; then
 blender -b -t 4 --python-exit-code 1 --python render.py -- "$role" portrait >../../../render.log 2>&1 || { tail -100 ../../../render.log;exit 1; }
 blender -b -t 4 --python-exit-code 1 --python render.py -- "$role" full >>../../../render.log 2>&1 || { tail -100 ../../../render.log;exit 1; }
 python pack.py "$role"; mv "motion-$role.json" motion.json
else
 blender -b -t 4 --python-exit-code 1 --python render.py -- portrait >../../../render.log 2>&1 || { tail -100 ../../../render.log;exit 1; }
 blender -b -t 4 --python-exit-code 1 --python render.py -- full >>../../../render.log 2>&1 || { tail -100 ../../../render.log;exit 1; }
 python pack.py
fi
cd ../../..
dest="candidate/campagna/centrali/r161-central-special16/$city"
mkdir -p "$dest/art"
cp "special/$city/$role/motion.json" "$dest/motion-$role.json"
cp "special/$city/$role/art/"*.webp "$dest/art/"
