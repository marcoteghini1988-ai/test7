#!/usr/bin/env python3
"""R154: apply exact approved Home-format raster to the unique Acqua reward."""
from pathlib import Path
import hashlib, os, sys
assert os.environ.get('ECLISSI_STAGE_ONLY') == '1', 'staging only'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging')
assert root.name in ('dist-stage','dist-staging','candidate')
src=Path(__file__).with_name('pacchetto.webp')
dst=root/'campagna/conchiglia/arte/pacchetto.webp'
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
original='f300fe1bc47a26b92889cb2d749996a414f7e78f31d5b0d034d2f8b392e62c50'
expected='fe252726e5c787f292858e2fce69c7a5d3e6e3dc515d250b1b9ad313d9078e59'
assert sha(src)==expected, 'wrong R154 art'
assert dst.is_file() and sha(dst) in (original,expected), 'R154 baseline art drift'
dst.write_bytes(src.read_bytes())
assert sha(dst)==expected
print('R154 Acqua approved rigid 480x720 special sleeve:',sha(dst))
