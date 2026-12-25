#!/usr/bin/env python3
"""Stage-only. Remove Android/Chromium's rectangular tap paint from city buildings,
without replacing the existing authored lift/shadow or changing hit zones.
Keyboard navigation keeps a visible outline; interior/UI controls stay unchanged.
"""
from pathlib import Path
import sys, os

assert os.getenv('ECLISSI_STAGE_ONLY') == '1', 'stage-only installer'
root = Path(sys.argv[1])
STYLE_ID = 'eclissi-r48-rilievo-touch'
styles = {
    'world2475/scripts/overhaul/helios-home.html': (
        '<main><canvas id="view"',
        '''/* Plot buttons are transparent hit masks, not conventional rectangular buttons. */
main:not(.interior) :is(canvas#view,button[data-edificio-home]) {
  -webkit-tap-highlight-color:transparent;
}
main:not(.interior) button[data-edificio-home]:is(:active,:focus):not(:focus-visible) {
  background:transparent!important; border:0!important; box-shadow:none!important; outline:none!important;
}
main:not(.interior) button[data-edificio-home]:focus-visible {
  outline:2px solid #fff0c1!important; outline-offset:3px;
}
'''),
    'fulmine/index.html': (
        '</head>',
        '''/* Voltèra selects the image volume by map-coordinate hit testing. The entire
   stage must suppress the native tap fill, rather than flashing the hit rectangle. */
#app[data-scena="citta"],
#app[data-scena="citta"] #stage,
#app[data-scena="citta"] #strutture :is(.edificio-unita,.edificio,.impianto),
#app[data-scena="citta"] #scelte-accessibili .accesso {
  -webkit-tap-highlight-color:transparent;
}
#app[data-scena="citta"] #scelte-accessibili .accesso:focus:not(:focus-visible) {
  outline:none!important;
}
#app[data-scena="citta"] #scelte-accessibili .accesso:focus-visible {
  outline:2px solid #fff4ad!important; outline-offset:3px;
}
'''),
    'campagna/territorio.html': (
        '</head>',
        '''/* All nine remaining cities share this native scene. Keep the existing
   aria-pressed architecture/roof/facade movement; suppress only the tap mask. */
#app[data-scena="citta"] #stage,
#app[data-scena="citta"] #strutture :is(button.edificio,.edificio-foto,.volume,.volume-corpo) {
  -webkit-tap-highlight-color:transparent;
}
#app[data-scena="citta"] #strutture button.edificio:is(:active,:focus):not(:focus-visible) {
  background:transparent!important; border:0!important; box-shadow:none!important; outline:none!important;
}
#app[data-scena="citta"] #strutture button.edificio:focus-visible {
  outline:2px solid #fff0c1!important; outline-offset:3px;
}
'''),
}
for name, (anchor, css) in styles.items():
    file = root/name
    html = file.read_text()
    if f'id="{STYLE_ID}"' in html:
        continue
    assert html.count(anchor) == 1, (name,anchor,html.count(anchor))
    marker = f'<style id="{STYLE_ID}">\n{css}</style>\n'
    file.write_text(html.replace(anchor, marker + anchor,1))
print('R48: city-only tap-mask suppression on Home, Voltèra and all nine generic territories; authored relief + keyboard focus retained.')
