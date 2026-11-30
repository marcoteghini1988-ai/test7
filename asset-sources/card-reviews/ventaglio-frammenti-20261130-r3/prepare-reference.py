from pathlib import Path
import hashlib, json, shutil
root = Path(__file__).resolve().parent
repo = root.parents[2]
for item in json.loads((root / 'reference-map.json').read_text()):
    source = repo / item['repositoryPath']
    data = source.read_bytes()
    actual = hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()
    if actual != item['gitBlobSha']:
        raise RuntimeError('Official source changed: ' + item['repositoryPath'])
    target = root / 'reference' / item['name']
    target.parent.mkdir(parents=True, exist_ok=True)
    if source.resolve() != target.resolve():
        shutil.copyfile(source, target)
print('Verified and prepared', 12, 'official reference files')
