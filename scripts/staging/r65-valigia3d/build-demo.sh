#!/usr/bin/env bash
set -euo pipefail
out="$1"
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$out/models" "$out/three/build" "$out/three/examples/jsm/loaders" "$out/three/examples/jsm/environments" "$out/three/examples/jsm/utils"
cp "$here/index.html" "$here/valigia.js" "$out/"
cp public/world2475/assets/mother-art-compact/C01-Comune.glb "$out/models/mother.glb"
cp public/assets/support-machines/risanestro/common-front.webp "$out/models/support.webp"
cp node_modules/three/build/three.module.js node_modules/three/build/three.core.js "$out/three/build/"
cp node_modules/three/examples/jsm/loaders/GLTFLoader.js "$out/three/examples/jsm/loaders/"
cp node_modules/three/examples/jsm/environments/RoomEnvironment.js "$out/three/examples/jsm/environments/"
cp node_modules/three/examples/jsm/utils/BufferGeometryUtils.js node_modules/three/examples/jsm/utils/SkeletonUtils.js "$out/three/examples/jsm/utils/"
cp node_modules/three/LICENSE "$out/three/LICENSE.txt"
echo "Isolated prototype with official C01 Comune GLB and N00 Comune 2.5D sprite"
