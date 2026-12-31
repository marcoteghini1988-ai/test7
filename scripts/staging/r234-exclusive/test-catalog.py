#!/usr/bin/env python3
from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
required=[ 'R234CARD=Object.freeze({id:R234ID,name:"Last Ember",nome:"Ultima Brace"', 'category:"Robot Attack"', 'maxCopiesPerDeck:1', 'elementId:"plasma"', 'baseDamage:90,durationTurns:1', '[R234ID]:R234CARD', 'if(e===R234ID)return R234_ART()', 'if(e===R234ID)return R234_FACE()', 'e===R234ID?R234FIELDS(_a(t??bi()),VE("plasma"))', 'e===R234ID?R234CARD:null', 'function fp(e){return e===R234ID?{kind:"dischi-rame-pack",available:false}', 'const cv=e=>e.id===R234ID||e.id===R230ID?1', 'O9=e=>e!==R234ID&&', 'T.id!==R234ID&&', 'u.id===R234ID||', 'e.id===R234ID||e.id===R230ID||', '...FTe,...py,Dk,TV,IV,R171CARD,R172CARD,R230CARD,R234CARD].map', 'R234EmberPackValid(e.fuocoEmberPackCards,ec)', 'M=y.sourceCardId===R234ID?R234EmberPower(n,x)', 'R234EmberClaim(scope,o,s)', 'last-ember-face.webp', 'R234ID="weapon-dischi-last-ember-l"' ]
for phrase in required: assert phrase in s,phrase
assert s.count('R234ID="weapon-dischi-last-ember-l"')==1
assert '145 HP if your Mother has 50%' in s and 'max HP or less (one hit).' in s
print('PASS: standalone canonical card identity / real lookup / IT+EN face / one-copy cap / dedicated exclusive acquisition / excluded from ordinary Shop, generic/starter and opponents / persistence.')
