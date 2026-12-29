from pathlib import Path
import sys,shutil,json
downloads=Path(sys.argv[1]);output=Path(sys.argv[2]);output.mkdir(exist_ok=True,parents=True)
for path in downloads.rglob('candidate'):
 if path.is_dir() and (path/'campagna/centrali/r158-native').exists():
  for f in path.rglob('*'):
   if f.is_file():
    dst=output/f.relative_to(path);dst.parent.mkdir(parents=True,exist_ok=True)
    if dst.exists():assert dst.read_bytes()==f.read_bytes(),('clash',dst)
    else:shutil.copy2(f,dst)
print('artifacts collected',len(list(output.rglob('*.webp'))))
