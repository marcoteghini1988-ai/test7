set -eu
role="$1"
group="$2"
cd "$(dirname "$0")"
mkdir -p rocket
src=https://raw.githubusercontent.com/marcoteghini1988-ai/test7/main/scripts/staging/r24-native-clerk
for n in 00 01 02; do curl --retry 4 -fsSL "$src/commessa.glb.part$n" -o "/tmp/native.$n"; done
cat /tmp/native.00 /tmp/native.01 /tmp/native.02 >rocket/native.glb
echo 'e11a8aa1b3561da04b9c403c4685ada8dd7f4215fca348b76b1758bb281f2e34  rocket/native.glb' | sha256sum -c
if [ "$role" = mira ];then python fetch-models.py Construction_Female_01 Female_Adult_04;else python fetch-models.py Male_Adult_05;fi
python fetch-fulmine-motion.py "$role"
python - <<'PYUV'
from pathlib import Path
from PIL import Image
for p in Path("rocket").glob("fulmine-*.webp"):
 Image.open(p).convert("RGB").save(p.with_suffix(".png"))
PYUV
if [ "$role" = mira ];then python paint-scifi-uv.py central-fulmine-crediti;else python paint-scifi-uv.py central-fulmine-energia;fi
blender -b -t 4 --python-exit-code 1 --python fulmine-native-reconstructed.py -- "$role" "$group" >render.log 2>&1 || { tail -100 render.log;exit 1; }
tail -10 render.log
python pack-fulmine-reconstructed.py "$role" "$group"
