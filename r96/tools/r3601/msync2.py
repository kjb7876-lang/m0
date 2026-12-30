"""msync2.py 작업칸 파일… : msync 와 같되 새 파일도 목록에 넣는다"""
import sys,json,hashlib,shutil
from pathlib import Path
R=Path(sys.argv[1])/'r96';sha=lambda b:hashlib.sha256(b).hexdigest()
spec=json.loads((R/'runtime-inputs.json').read_text());m=json.loads((R/'runtime-manifest.json').read_text());rows={r['path']:r for r in m['files']};T=set(spec['textPaths']);new=0
for n in sys.argv[2:]:
    if n.endswith('.js') and (R/'client-source'/n).exists():shutil.copyfile(R/'client-source'/n,R/'runtime-text'/n)
    b=(R/'runtime-text'/n).read_bytes()
    if n not in T:assert n not in spec['basePaths'] and n not in spec['mediaPaths'];spec['textPaths'].append(n);T.add(n);new+=1
    r=rows.get(n)
    if r is None:r=rows[n]={'path':n};m['files'].append(r)
    r['bytes']=len(b);r['sha256']=sha(b)
m['files'].sort(key=lambda r:r['path']);m['fileCount']=len(m['files']);m['totalBytes']=sum(r['bytes'] for r in m['files']);mb=(json.dumps(m,ensure_ascii=False,indent=2)+'\n').encode();(R/'runtime-manifest.json').write_bytes(mb);spec['runtimeManifestSHA256']=sha(mb);(R/'runtime-inputs.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2)+'\n');print('새 파일',new,'모두',len(m['files']))
