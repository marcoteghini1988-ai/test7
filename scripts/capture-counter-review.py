"""Real official battle preview, verifying authoritative event nodes before capture.
Run from repo root with vite.counter-review.config.mjs dev server on port 5173.
Uses system chromium and Python playwright; no synthetic visual fixture.
"""
import argparse
import os
import time
import subprocess
import json
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

cases = [
 ("counter-d06-c","burn"),("counter-d06-r","burn"),("counter-d06-e","burn"),("counter-d06-l","burn"),
 ("counter-d07-l","freeze"),("counter-d08-e","restore"),("counter-d09-l","shock"),
 ("counter-d10-l","wall-damage"),("counter-d11-l","deflect"),("counter-d12-e","reveal"),
 ("counter-d13-l","seal"),("counter-d14-c","armor"),("counter-d15-l","illusion-hit"),
 ("counter-d03-e","cross-guard"),("counter-d18-l","replicate"),("counter-d19-e","terrain-interdict"),("counter-d21-l","steal-fusion"),
 ("counter-d04-e","adapt"),("counter-d05-e","decay"),("counter-d05-l","decay"),
 ("counter-d17-c","progressive-deflect"),("counter-d17-r","progressive-deflect"),("counter-d17-e","progressive-deflect"),("counter-d17-l","progressive-deflect"),
 ("counter-d22-e","restrict"),("counter-d23-c","regenerate"),("counter-d23-r","regenerate"),("counter-d23-e","regenerate"),("counter-d23-l","regenerate"),
]
def shown_card(event, expected):
 face=event.locator('[data-counter-source-card="'+expected+'"]')
 face.wait_for(state="visible",timeout=3000)
 return face.evaluate("""async e=>{const imgs=[...e.querySelectorAll('img')];for(let i=0;i<8&&!imgs.every(im=>im.complete&&im.naturalWidth>0);i++)await new Promise(r=>setTimeout(r,75));return {source:e.dataset.counterSourceCard,trigger:e.querySelector('[data-trigger-card]')?.dataset.triggerCard||null,loaded:imgs.every(im=>im.complete&&im.naturalWidth>0)};}""")
def main():
 p=argparse.ArgumentParser()
 p.add_argument("--url",default="http://127.0.0.1:5173")
 p.add_argument("--out",default="artifacts/counter-review")
 p.add_argument("--case")
 p.add_argument("--opponent",action="store_true")
 p.add_argument("--no-video",action="store_true")
 p.add_argument("--hq",action="store_true",help="Record high resolution and full VFX timing")
 args=p.parse_args()
 out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
 manifest=[]
 with sync_playwright() as w:
  browser=w.chromium.launch(executable_path=os.environ.get("CHROME_BIN","/usr/bin/chromium"),headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
  for card,action in cases:
   if args.case and args.case!=card:continue
   caseout=out/card;caseout.mkdir(exist_ok=True)
   context=browser.new_context(viewport={"width":720 if args.hq else 450,"height":1352 if args.hq else 845},device_scale_factor=2,locale="en-US",reduced_motion="no-preference",**({} if args.no_video else {"record_video_dir":str(caseout),"record_video_size":{"width":720 if args.hq else 450,"height":1352 if args.hq else 845}}))
   errors=[];missing=[]
   page=context.new_page()
   started=time.monotonic()
   page.on("pageerror",lambda e: errors.append(str(e)))
   page.on("response",lambda r:missing.append(r.url) if r.status>=400 and "/assets/" in r.url else None)
   row={"id":card,"reaction":action,"observed":False}
   extra_capture=[]
   try:
    page.goto(args.url+"/counter-review.html?case="+card+"&capture=1"+("&view=opponent" if args.opponent else ""),wait_until="domcontentloaded",timeout=30000)
    hand=page.locator("[data-fleet-hand-index=\"0\"]")
    hand.wait_for(timeout=30000)
    if args.hq:page.locator('[data-counter-vfx-ready="true"]').wait_for(state="attached",timeout=30000)
    if not args.opponent:
     assert hand.is_enabled(), "Counter disabled"
     hand.click()
     if card=="counter-d13-l":page.locator("[data-fleet-hand-index=\"1\"]").click()
     page.get_by_role("button",name="ESEGUI",exact=True).click()
    family=card.split("-")[1].upper()
    active=page.locator('[data-counter-effect="'+family+'"][data-counter-action="activate"][data-counter-stage="card"]')
    active.wait_for(state="visible",timeout=30000)
    assert active.get_attribute("data-counter-owner")==("B" if args.opponent else "A")
    activate_at=time.monotonic()-started
    page.wait_for_timeout(150)
    row["activationCardShown"]=shown_card(active,card)
    extra_capture.append(("activation",activate_at))
    if not args.hq:page.screenshot(path=str(caseout/"activate.png"))
    if card=="counter-d21-l":
     lock=page.locator('[data-counter-effect="D21"][data-counter-action="fusion-lock"][data-counter-stage="card"]')
     lock.wait_for(state="visible",timeout=20000);extra_capture.append(("fusionLock",time.monotonic()-started))
    if card=="counter-d08-e":
     hide=page.locator('[data-counter-effect="D08"][data-counter-action="hide"][data-counter-stage="card"]')
     hide.wait_for(state="visible",timeout=20000);extra_capture.append(("hide",time.monotonic()-started))
    phase={"burn":"apply","freeze":"apply","restore":"release","shock":"apply","wall-damage":"prevent","deflect":"prevent","reveal":"reveal","seal":"apply","armor":"prevent","illusion-hit":"prevent","adapt":"prevent","decay":"prevent","progressive-deflect":"prevent","restrict":"apply","regenerate":"apply","cross-guard":"apply","replicate":"apply","terrain-interdict":"apply","steal-fusion":"apply"}[action]
    reaction=page.locator('[data-counter-effect="'+family+'"][data-counter-action="'+action+'"][data-counter-phase="'+phase+'"]')
    card_stage=page.locator('[data-counter-effect="'+family+'"][data-counter-action="'+action+'"][data-counter-phase="'+phase+'"][data-counter-stage="card"]')
    card_stage.wait_for(state="visible",timeout=50000)
    assert card_stage.get_attribute("data-counter-owner")==("B" if args.opponent else "A")
    reaction_at=time.monotonic()-started
    page.wait_for_timeout(150)
    row["reactionCardShown"]=shown_card(card_stage,card)
    if not row["reactionCardShown"]["loaded"] or not row["activationCardShown"]["loaded"]:raise Exception("Actual Counter card image not loaded")
    effect_stage=page.locator('[data-counter-effect="'+family+'"][data-counter-action="'+action+'"][data-counter-phase="'+phase+'"][data-counter-stage="effect"]')
    effect_stage.wait_for(state="visible",timeout=5000)
    actual_canvas=effect_stage.locator("canvas.counter-real-canvas").element_handle(timeout=1800) if args.hq else None
    page.wait_for_timeout(250 if args.hq else 100)
    if args.hq:
     # Do this before a high-DPI screenshot (encoding that can take longer than a reaction).
     row["canvasPainted"]=actual_canvas.evaluate("""async cv=>{const x=cv.getContext("2d");let n=0;for(let frame=0;frame<9;frame++){const d=x.getImageData(0,0,cv.width,cv.height).data;n=0;for(let i=3;i<d.length;i+=64)if(d[i]>12)n++;if(n>=12)return n;await new Promise(r=>setTimeout(r,80));}return n;}""")
     if row["canvasPainted"]<12:raise Exception("Counter canvas did not paint a visible effect")
    page.screenshot(path=str(caseout/"reaction.png"))
    row["observed"]=True
    row["unloadedImages"]=page.locator(".f3d-original-arena img").evaluate_all("(imgs)=>imgs.filter(im=>!im.complete||im.naturalWidth===0).map(im=>im.src)")
    if errors:raise Exception("Page errors: "+"; ".join(errors))
    if missing or row["unloadedImages"]:raise Exception("Official assets missing: "+str(list(set(missing+row["unloadedImages"]))[:12]))
    row["verified"]=True
    page.wait_for_timeout(2000 if args.hq else 1100)
    if family=="D18":
     try:
      page.locator('[data-counter-clone="true"]').wait_for(state="visible",timeout=10000)
      row["physicalCloneVisible"]=True
      page.wait_for_timeout(800)
     except Exception as e:row["cloneError"]=str(e);row["verified"]=False
    if family=="D22" and args.opponent:
     try:
      first=page.locator('[data-fleet-hand-index="0"]');second=page.locator('[data-fleet-hand-index="1"]')
      first.wait_for(state="visible",timeout=10000);first.click(timeout=10000)
      page.wait_for_timeout(300)
      assert second.is_disabled(), "Second card in same category should be disabled"
      row["sameCategoryBlocked"]=True
      extra_capture.append(("restriction",time.monotonic()-started));page.wait_for_timeout(2000)
     except Exception as e:row["restrictionError"]=str(e);row["verified"]=False
    if family=="D06":
     # After the real reaction has resolved, pass the player's next turn;
     # the burn tick is emitted by the engine at the enemy turn start.
     try:
      page.locator(".f3d-original-arena").wait_for(state="visible",timeout=5000)
      if not args.opponent:page.get_by_role("button",name=re.compile("^(ESEGUI|PASSA)$")).click(timeout=9000)
      tick=page.locator('[data-counter-effect="D06"][data-counter-action="burn"][data-counter-phase="tick"][data-counter-stage="card"]')
      tick.wait_for(state="visible",timeout=20000);extra_capture.append(("tick",time.monotonic()-started))
      page.wait_for_timeout(3500)
     except Exception as e:row["tickCaptureError"]=str(e)

   except Exception as e:
    row["error"]=str(e);row["verified"]=False
    page.screenshot(path=str(caseout/"error.png"))
   finally:
    row["pageErrors"]=errors;row["missingAssets"]=list(set(missing))
    video=page.video
    context.close()
    if video and row.get("verified"):
     source=video.path()
     clip=caseout/"reaction.mp4"
     begin=max(0,reaction_at-.25)
     try:
      subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(begin),"-i",source,"-t",("5.2" if family=="D18" else "4.4" if args.hq else "4.0"),"-an","-c:v","libx264","-preset","veryfast","-crf",("20" if args.hq else "23"),"-pix_fmt","yuv420p",str(clip)],check=True)
      row["clip"]=str(clip)
      # The video frame is captured while the actual effect is visible.
      subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",("2.2" if args.hq else "2.1"),"-i",str(clip),"-frames:v","1",str(caseout/"reaction-frame.png")],check=True)
      for label,at in extra_capture:
       target=caseout/(label+".mp4")
       subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(max(0,at-.25)),"-i",source,"-t",("3.9" if args.hq else "3.5"),"-an","-c:v","libx264","-preset","veryfast","-crf",("20" if args.hq else "23"),"-pix_fmt","yuv420p",str(target)],check=True)
       row[label+"Clip"]=str(target)
     except Exception as e:row["videoError"]=str(e)
    manifest.append(row)
    (out/"results.json").write_text(json.dumps(manifest,indent=2))
    print(card,row.get("verified"),row.get("error",""),flush=True)
  browser.close()
 if not manifest or not all(r["verified"] for r in manifest):raise SystemExit(1)
if __name__=="__main__":main()
