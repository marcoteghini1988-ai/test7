#!/bin/bash
set -e
cd "$(dirname "$0")"
# Wait for the first serial workshop batch; never overload the 8-thread render limit.
until python - <<'PY'
from pathlib import Path
import sys
roles=['workshop-metallo-support','workshop-metallo-mother','workshop-ombra-support','workshop-ombra-mother','workshop-ghiaccio-support','workshop-ghiaccio-mother']
sys.exit(0 if all(len(list(Path('frames-'+r).glob('[0-9][0-9][0-9][0-9].png')))==245 for r in roles) else 1)
PY
do sleep 20; done
python run-queue.py all workshop-vento-support workshop-vento-mother workshop-fuoco-support workshop-fuoco-mother workshop-terra-support workshop-terra-mother workshop-gravita-support workshop-gravita-mother --workers 1
