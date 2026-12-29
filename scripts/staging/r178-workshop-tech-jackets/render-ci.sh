set -eu
role="$1";cd "$(dirname "$0")";mkdir -p rocket
src=https://raw.githubusercontent.com/marcoteghini1988-ai/test7/main/scripts/staging/r24-native-clerk
for n in 00 01 02; do curl --retry 4 -fsSL "$src/commessa.glb.part$n" -o "/tmp/native.$n"; done
cat /tmp/native.00 /tmp/native.01 /tmp/native.02 >rocket/native.glb
echo 'e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34  rocket/native.glb' | sha256sum -c
python fetch-models.py $(python -c 'import json,sys;p=json.load(open("profiles.json"))[sys.argv[1]];print(p["model"],p.get("headModel",""))' "$role")
script=render-workshop.py
case "$role" in
 workshop-luce-*) python paint-role-uv.py "$role"; script=render-luce.py;;
 workshop-acqua-*) if [ "$role" = workshop-acqua-support ]; then python paint-marine-uv.py; fi; python paint-acqua-detail.py; script=render-acqua.py;;
 workshop-ombra-*) python paint-ombra-uv.py;;
 *) python paint-role-uv.py "$role";;
esac
python paint-tech-jacket.py "$role"
blender -b -t 4 --python "$script" -- "$role" all >render.log 2>&1 || { tail -100 render.log;exit 1; }
blender -b -t 4 --python "$script" -- "$role" portrait >>render.log 2>&1 || { tail -100 render.log;exit 1; }
python pack-refine.py "$role"
