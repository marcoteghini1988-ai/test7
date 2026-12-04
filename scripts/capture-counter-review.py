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
]
def main():
 p=argparse.ArgumentParser()
 p.add_argument("--url",default="http://127.0.0.1:5173")
 p.add_argument("--out",default="artifacts/counter-review")
 p.add_argument("--case")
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
    page.goto(args.url+"/counter-review.html?case="+card+"&capture=1",wait_until="domcontentloaded",timeout=30000)
    hand=page.locator("[data-fleet-hand-index=\"0\"]")
    hand.wait_for(timeout=30000)
    if args.hq:page.locator('[data-counter-vfx-ready="true"]').wait_for(state="attached",timeout=30000)
    assert hand.is_enabled(), "Counter disabled"
    hand.click()
    if card=="counter-d13-l":page.locator("[data-fleet-hand-index=\"1\"]").click()
    page.get_by_role("button",name="ESEGUI",exact=True).click()
    family=card.split("-")[1].upper()
    active=page.locator('[data-counter-effect="'+family+'"][data-counter-action="activate"]')
    active.wait_for(state="visible",timeout=30000)
    page.wait_for_timeout(100)
    if not args.hq:page.screenshot(path=str(caseout/"activate.png"))
    if card=="counter-d08-e":
     hide=page.locator('[data-counter-effect="D08"][data-counter-action="hide"]')
     hide.wait_for(state="visible",timeout=20000);extra_capture.append(("hide",time.monotonic()-started))
    phase={"burn":"apply","freeze":"apply","restore":"release","shock":"apply","wall-damage":"prevent","deflect":"prevent","reveal":"reveal","seal":"apply","armor":"prevent","illusion-hit":"prevent"}[action]
    reaction=page.locator('[data-counter-effect="'+family+'"][data-counter-action="'+action+'"][data-counter-phase="'+phase+'"]')
    reaction.wait_for(state="visible",timeout=50000)
    reaction_at=time.monotonic()-started
    actual_canvas=reaction.locator("canvas.counter-real-canvas").element_handle(timeout=1800) if args.hq else None
    page.wait_for_timeout(250 if args.hq else 100)
    if args.hq:
     # Do this before a high-DPI screenshot (encoding that can take longer than a reaction).
     row["canvasPainted"]=actual_canvas.evaluate("""cv=>{const x=cv.getContext("2d"),d=x.getImageData(0,0,cv.width,cv.height).data; let n=0;for(let i=3;i<d.length;i+=64)if(d[i]>12)n++;return n;}""")
     if row["canvasPainted"]<12:raise Exception("Counter canvas did not paint a visible effect")
    page.screenshot(path=str(caseout/"reaction.png"))
    row["observed"]=True
    row["unloadedImages"]=page.locator(".f3d-original-arena img").evaluate_all("(imgs)=>imgs.filter(im=>!im.complete||im.naturalWidth===0).map(im=>im.src)")
    if errors:raise Exception("Page errors: "+"; ".join(errors))
    if missing or row["unloadedImages"]:raise Exception("Official assets missing: "+str(list(set(missing+row["unloadedImages"]))[:12]))
    row["verified"]=True
    page.wait_for_timeout(2000 if args.hq else 1100)
    if family=="D06":
     # After the real reaction has resolved, pass the player's next turn;
     # the burn tick is emitted by the engine at the enemy turn start.
     try:
      page.locator(".f3d-original-arena").wait_for(state="visible",timeout=5000)
      page.get_by_role("button",name=re.compile("^(ESEGUI|PASSA)$")).click(timeout=9000)
      tick=page.locator('[data-counter-effect="D06"][data-counter-action="burn"][data-counter-phase="tick"]')
      tick.wait_for(state="visible",timeout=20000);extra_capture.append(("tick",time.monotonic()-started))
      page.wait_for_timeout(1000)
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
     begin=max(0,reaction_at-(.65 if args.hq else 1.1))
     try:
      subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(begin),"-i",source,"-t",("3.0" if args.hq else "2.5"),"-an","-c:v","libx264","-preset","veryfast","-crf",("20" if args.hq else "23"),"-pix_fmt","yuv420p",str(clip)],check=True)
      row["clip"]=str(clip)
      # The video frame is captured while the actual effect is visible.
      subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",("1.25" if args.hq else "1.45"),"-i",str(clip),"-frames:v","1",str(caseout/"reaction-frame.png")],check=True)
      for label,at in extra_capture:
       target=caseout/(label+".mp4")
       subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(max(0,at-.45)),"-i",source,"-t",("2.5" if args.hq else "1.65"),"-an","-c:v","libx264","-preset","veryfast","-crf",("20" if args.hq else "23"),"-pix_fmt","yuv420p",str(target)],check=True)
       row[label+"Clip"]=str(target)
     except Exception as e:row["videoError"]=str(e)
    manifest.append(row)
    (out/"results.json").write_text(json.dumps(manifest,indent=2))
    print(card,row.get("verified"),row.get("error",""),flush=True)
  browser.close()
 if not manifest or not all(r["verified"] for r in manifest):raise SystemExit(1)
if __name__=="__main__":main()
