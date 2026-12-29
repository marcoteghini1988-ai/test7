#!/usr/bin/env python3
"""Recreate exactly the 554 signed-off WebPs from the immutable test packs."""
import argparse, concurrent.futures, hashlib, json, os, re, subprocess, urllib.request
from pathlib import Path
parser=argparse.ArgumentParser();parser.add_argument('destination',type=Path);parser.add_argument('--local-packs',type=Path);parser.add_argument('--expected-commit');args=parser.parse_args()
PIN='89ee5fd23225e57dc13299d364709a28ef19213c';ROOT=f'https://raw.githubusercontent.com/marcoteghini1988-ai/test7/{PIN}/dist-stage/robot-attack-554/'
INDEX_SHA='e3aa550ea485b5434679aeab7d396938dc9e1024d194967cb7e34b885146cc77'
expected=Path(__file__).resolve().parents[0]
index=(args.local_packs/'artwork-index.json').read_bytes() if args.local_packs else urllib.request.urlopen(ROOT+'artwork-index.json',timeout=90).read()
assert hashlib.sha256(index).hexdigest()==INDEX_SHA,'unexpected artwork index'
rows=json.loads(index)['artwork'];assert len(rows)==554
packs={v['pack'] for v in rows.values()};assert len(packs)==48
assert all(re.fullmatch(r'artwork-packs/[a-z]+-[0-9]+\.bin',x) for x in packs)
base=args.destination.resolve();base.mkdir(parents=True,exist_ok=True);target=base/'artwork-554';target.mkdir(exist_ok=True)
def unpack(pack):
 data=(args.local_packs/pack).read_bytes() if args.local_packs else urllib.request.urlopen(ROOT+pack,timeout=120).read()
 assert len(data)<7_000_000
 n=0
 for id,row in rows.items():
  if row['pack']!=pack:continue
  assert re.fullmatch(r'draft-[a-z0-9-]+',id)
  offset,length=row['offset'],row['length'];assert 0<=offset<offset+length<=len(data)
  art=data[offset:offset+length];assert hashlib.sha256(art).hexdigest()==row['sha256'];assert art[:4]==b'RIFF' and art[8:12]==b'WEBP'
  (target/(id+'.webp')).write_bytes(art);n+=1
 return n
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: assert sum(pool.map(unpack,packs))==554
assert len(list(target.glob('*.webp')))==554
# An independent immutable art-only commit, not part of Pages or the main tree.
def git(*a,env=None):return subprocess.check_output(['git',*a],cwd=base,env=env,text=True).strip()
git('init','-q','--object-format=sha1');git('config','core.autocrlf','false');git('config','core.filemode','false');git('add','-f','artwork-554');tree=git('write-tree');
env=os.environ.copy();env.update(GIT_AUTHOR_NAME='Eclissi Stellare',GIT_AUTHOR_EMAIL='41898282+github-actions[bot]@users.noreply.github.com',GIT_COMMITTER_NAME='Eclissi Stellare',GIT_COMMITTER_EMAIL='41898282+github-actions[bot]@users.noreply.github.com',GIT_AUTHOR_DATE='2026-12-29T00:00:00+00:00',GIT_COMMITTER_DATE='2026-12-29T00:00:00+00:00')
sha=git('commit-tree',tree,'-m','Robot Attack: 554 illustrazioni V2 approvate',env=env)
if args.expected_commit:assert sha==args.expected_commit,(sha,args.expected_commit)
print(sha)
