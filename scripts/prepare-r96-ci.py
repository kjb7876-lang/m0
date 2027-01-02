"""Restore exact QA inputs; deduplicate preserved source pixels against the built site."""
from pathlib import Path, PurePosixPath
import hashlib,json,zipfile,tempfile,shutil
root=Path(__file__).resolve().parents[1];target=root/'r96';site=target/'hospital-three-pc/site'
sha=lambda b:hashlib.sha256(b).hexdigest()
spec=json.loads((target/'ci-inputs.json').read_text())
with tempfile.TemporaryDirectory() as td:
 archive=Path(td)/'inputs.zip'
 with archive.open('wb') as f:
  for r in spec['parts']:
   b=(root/r['path']).read_bytes();assert len(b)==r['bytes'] and sha(b)==r['sha256'];f.write(b)
 assert sha(archive.read_bytes())==spec['archiveSHA256']
 with zipfile.ZipFile(archive) as z:
  expected={r['path'] for r in spec['files'] if 'runtimePath' not in r}
  assert len(z.namelist())==len(expected) and set(z.namelist())==expected and z.testzip() is None
  for name in z.namelist():assert not PurePosixPath(name).is_absolute() and '..' not in PurePosixPath(name).parts
  # tracked: 묶음에 든 옛 판 대신 저장소의 판을 쓴다(사용자가 고치라고 한 검사, R4117). 묶음 속 바이트는 그대로 확인하고 풀지만 않는다
  tracked={r['path']:r for r in spec['files'] if r.get('tracked')}
  for name,r in tracked.items():
   b=z.read(name);assert len(b)==r['bytes'] and sha(b)==r['sha256'],name;assert (target/name).is_file(),name
  z.extractall(target,[n for n in z.namelist() if n not in tracked])
 for r in spec['files']:
  if r.get('tracked'):continue
  p=target/r['path']
  if 'runtimePath' in r:
   p.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(site/r['runtimePath'],p)
  b=p.read_bytes();assert len(b)==r['bytes'] and sha(b)==r['sha256'],r['path']
print('Exact CI fixture files verified:',len(spec['files']))
