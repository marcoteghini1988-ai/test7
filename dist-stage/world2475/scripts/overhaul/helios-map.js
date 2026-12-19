import {paintScroll} from './helios-scroll.js';
const open = document.querySelector('#mapOpen');
const dialog = document.querySelector('#mapDialog');
const close = document.querySelector('#mapClose');
const sheet = document.querySelector('#sheet');
const art = document.querySelector('#mapArt');
const roller = document.querySelector('#roller');
let position = 0, target = 0, frame = 0, last = 0;

function animate(time) {
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 2250;
  const delta = Math.min(64, time - last) / duration;
  last = time;
  position += Math.sign(target - position) * Math.min(delta, Math.abs(target - position));
  const eased = position * position * (3 - 2 * position);
  paintScroll(roller, art, eased);
  roller.hidden = position === 1;
  art.style.visibility = position === 1 ? 'visible' : 'hidden';
  if (position !== target) frame = requestAnimationFrame(animate);
  else {
    frame = 0;
    if (!position) { dialog.close(); open.focus(); }
  }
}

function move(next) {
  target = next;
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(animate); }
}

open.addEventListener('click', async () => {
  if (dialog.open || open.disabled) return;
  open.disabled = true;
  try {
    if (!art.hasAttribute('src')) art.src = './helios-map-original.png';
    await art.decode();
    sheet.style.setProperty('--ratio', art.naturalWidth / art.naturalHeight);
    dialog.showModal();
    art.style.visibility = 'hidden';
    roller.hidden = false;
    paintScroll(roller, art, 0);
    close.focus();
    move(1);
  } catch {
    open.title = 'Caricamento della mappa interrotto. Riprova.';
    art.removeAttribute('src');
  } finally { open.disabled = false; }
});
close.addEventListener('click', () => move(0));
dialog.addEventListener('cancel', event => { event.preventDefault(); move(0); });
