#!/usr/bin/env python3
"""R1620 자산표·출처표 만들기: python3 r96/tools/r1620/assets.py
게임에 실은 그림(assets/r1620)마다 크기·해시·쓰는 구역을 적고(ASSETS.md), 쓴 CC0 재질을 CREDITS.md 의 R1620 절에 적는다."""
import hashlib,json,re,subprocess
from pathlib import Path
from PIL import Image
ROOT=Path('/home/user/m0') if Path('/home/user/m0').exists() else Path(__file__).resolve().parents[3];RT=ROOT/'r96/runtime-text';TOOLS=ROOT/'r96/tools/r1620';TEX=Path('/tmp/w/tex')
JS="""global.window={};const fs=require('fs'),d='%s/r96/client-source/';require(d+'samong-set-r1620-data.js');for(const f of fs.readdirSync(d).sort())if(/^samong-set-r16\\d\\d-/.test(f)&&f!=='samong-set-r1620-data.js')require(d+f);
const D=window.__STORYWORLD_SAMONG_SET_DATA_R1620__;for(const P of window.__STORYWORLD_SET_PACKS_R1620__||[])for(const k of ['atlas','art','look','zone','clue'])D[k]={...D[k],...P[k]};console.log(JSON.stringify(D))"""%ROOT
D=json.loads(subprocess.run(['node','-e',JS],capture_output=True,text=True).stdout)
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
use={}
for z,q in D['zone'].items():
    for p in q.get('props',[]): use.setdefault(D['atlas'][D['art'][p[0]][0]][0],set()).add(z.split('-',1)[1])
    for p in q.get('decal',[]): use.setdefault(p[0],set()).add(z.split('-',1)[1])
    l=D['look'].get(q.get('look'))
    if l: use.setdefault(l['dir']+l['file']+'.webp',set()).add(z.split('-',1)[1])
for p in (D.get('chest') or {}).values(): use.setdefault(p[0],set()).add('사몽 모든 구역(모서리 상자·성장 상자)')
for k,p in (D.get('clue') or {}).items(): use.setdefault(p[0],set()).add('R-07 단서 받침·길 표식('+k+')')
rows=[]
for p in sorted((RT/'assets/r1620').rglob('*.webp')):
    r=p.relative_to(RT).as_posix();im=Image.open(p);kind={'atlas':'조형물 묶음','decal':'바닥 깔개','tiles':'바닥·벽','prop':'상자·단서 받침 낱장'}[p.parent.name];n=sum(1 for a in D['art'].values() if D['atlas'][a[0]][0]==r)
    rows.append(f"| {r} | {kind}{f' {n}점' if n else ''} | {im.width}×{im.height}, {p.stat().st_size:,} B | {sha(p)[:16]} | {', '.join(sorted(use.get(r,[]))) or '-'} |")
code='\n'.join(f.read_text(encoding='utf8') for f in sorted(TOOLS.rglob('*.py')) if f.name!='texsheet.py');mats=[]
for j in sorted(TEX.glob('*/*.json')):
    m=json.loads(j.read_text())
    if not re.search(r"""['"]%s['"]"""%re.escape(m['id']),code):continue
    f=m['files'];mats.append((m['id'],m['url'],', '.join(f"{k} {v['sha256'][:16]}, {v['bytes']:,}" for k,v in f.items() if k in('diff','nor'))))
(TOOLS/'ASSETS.md').write_text('# R1620 자산 적용표\n\n모두 이 저장소의 도구로 직접 만든 그림입니다. 모양은 블렌더로 모델링해 게임 각도(2:1)로 뽑고 붓결·먹선 마감을 했으며, 바닥·벽은 2D 높이그림으로 칠했습니다. 재질 사진은 아래 CC0 재질만 썼습니다. 미카엘라 모형은 게임의 자체 3D 영웅 모델(r1305)입니다.\n\n| 그림 | 종류 | 크기 | sha256 앞 16자 | 쓰는 구역 |\n|---|---|---|---|---|\n'+'\n'.join(rows)+'\n\n## 쓴 CC0 재질\n\n| 재질 | 출처 | 내려받은 파일(sha256 앞 16자, 바이트) |\n|---|---|---|\n'+'\n'.join(f'| {a} | {u} | {s} |' for a,u,s in mats)+'\n',encoding='utf8')
C=ROOT/'CREDITS.md';t=C.read_text(encoding='utf8');head='## R1620 사몽·사몽역행 방 꾸밈 (Poly Haven CC0 재질)'
sec=head+'\n\n- 확인: 2026-12-23, Poly Haven 의 모든 자산은 CC0-1.0 입니다(https://polyhaven.com/license). 재질마다 아래 주소에서 1K 파일을 직접 받았습니다. AI 생성 아님.\n- 게임에는 재질 파일을 싣지 않습니다. 직접 만든 모델에 입혀 렌더하고 붓결·먹선으로 마감한 투명 webp 만 `r96/runtime-text/assets/r1620/` 에 둡니다(그림별 해시·쓰는 구역은 `r96/tools/r1620/ASSETS.md`).\n\n| 재질 | 만든 곳 | 라이선스 | 원본(sha256 앞 16자, 바이트) |\n|---|---|---|---|\n'+'\n'.join(f'| {a} | Poly Haven ({u}) | CC0-1.0 | {s} |' for a,u,s in mats)+'\n'
if head in t:
    a=t.index(head);b=t.find('\n## ',a+5);t=t[:a]+sec+('' if b<0 else t[b:])
else: t=t.rstrip('\n')+'\n\n'+sec
C.write_text(t,encoding='utf8');print(len(rows),'그림',len(mats),'재질')
