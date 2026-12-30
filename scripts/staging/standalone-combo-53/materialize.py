#!/usr/bin/env python3
import argparse,hashlib,os,pathlib,subprocess,zipfile,base64,json
p=argparse.ArgumentParser();p.add_argument('dest');p.add_argument('chunks');p.add_argument('--expected-commit');a=p.parse_args();d=pathlib.Path(a.dest).resolve();c=pathlib.Path(a.chunks);m=json.loads((c/'manifest.json').read_text());raw=b''
for row in m['chunks']:
 b=base64.b64decode((c/row['file']).read_bytes(),validate=True);assert hashlib.sha256(b).hexdigest()==row['sha256'];raw+=b
assert hashlib.sha256(raw).hexdigest()==m['archive_sha256'];assert len(raw)==m['archive_bytes']
import io
with zipfile.ZipFile(io.BytesIO(raw)) as z:
 for f in z.infolist():
  path=pathlib.PurePosixPath(f.filename);assert path.parts[0]=='robot-standalone-combo' and not path.is_absolute() and '..' not in path.parts
  assert not f.is_dir();out=d/path;out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(z.read(f))
assert sum(f.stat().st_size for f in (d/'robot-standalone-combo').rglob('*') if f.is_file())==m['asset_bytes']
env=os.environ.copy();env.update(GIT_AUTHOR_NAME='Helios Asset Registry',GIT_AUTHOR_EMAIL='assets@helios.invalid',GIT_COMMITTER_NAME='Helios Asset Registry',GIT_COMMITTER_EMAIL='assets@helios.invalid',GIT_AUTHOR_DATE='2026-12-30T00:00:00Z',GIT_COMMITTER_DATE='2026-12-30T00:00:00Z')
def git(*args):return subprocess.check_output(['git','-C',str(d),*args],env=env,stderr=subprocess.DEVNULL).decode().strip()
git('init','--object-format=sha1','-b','main');git('add','robot-standalone-combo');git('-c','commit.gpgsign=false','commit','-m','53 approved standalone Robot Attack Combo assets');sha=git('rev-parse','HEAD');assert not a.expected_commit or sha==a.expected_commit;print(sha)
