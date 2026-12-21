#!/usr/bin/env python3
"""R1521: 사용자 편집본(사몽역행~엔딩)의 문단을 samong-text-r103.js 에 문단 ID 1:1 로 넣는다.
사용법: python3 scripts/apply-samong-edit-r1521.py [편집본.txt]
문단 수가 다르면 멈춘다(문단 위치 그대로 규칙)."""
import sys,re,json
from collections import OrderedDict
ED=sys.argv[1] if len(sys.argv)>1 else 'story-source/hapil-user-edit-20261221-samong-reverse-ending.txt'
JS='r96/client-source/samong-text-r103.js'
src=open(JS,encoding='utf-8').read()
i=src.index('Object.freeze(')+len('Object.freeze(')
pre,body=src[:i],src[i:src.rindex(');')]
D=json.loads(body,object_pairs_hook=OrderedDict)
assert pre+json.dumps(D,ensure_ascii=False,separators=(',',':'))+');\n'==src,'round-trip differs'
ed={};cur=None
for l in open(ED,encoding='utf-8-sig').read().replace('\r\n','\n').split('\n'):
    m=re.match(r'^\[([A-Za-z0-9\-]+)\.(\d{3})\]$',l.strip())
    if m: cur=[];ed.setdefault(m.group(1),{})[int(m.group(2))]=cur;continue
    if cur is None: continue
    if not l.strip() or l.startswith('── ') or l.startswith('===='):
        if cur: cur=None
        continue
    cur.append(l.strip())
chg=0
for k,v in ed.items():
    assert sorted(v)==list(range(1,len(v)+1)),k
    new=['\n'.join(v[j]) for j in sorted(v)]
    S=D['sections'][k];flat=[p for b in S['blocks'] for p in b['paras']]
    assert len(flat)==len(new),(k,len(flat),len(new))
    i=0
    for b in S['blocks']:
        b['paras']=[new[i+j] for j in range(len(b['paras']))];i+=len(b['paras'])
    chg+=sum(a!=b for a,b in zip(flat,new))
src=src.replace('R1467(2026-12-10)','R1467(2026-12-10)',1)
hdr_old=' * 문단은 원문 그대로이며'
hdr_new=' * R1521(2026-12-21): 사몽역행(R-00~R-17)·미카엘라 엔딩(M1~M3)·종장·윤서하의 진료기록 문단은 사용자 편집본(story-source/hapil-user-edit-20261221-samong-reverse-ending.txt)으로 바꿨다(텍스트만, 녹음은 다시 만들 예정).\n * 문단은 원문 그대로이며'
assert hdr_old in pre
pre=pre.replace(hdr_old,hdr_new,1)
open(JS,'w',encoding='utf-8').write(pre+json.dumps(D,ensure_ascii=False,separators=(',',':'))+');\n')
print('changed paragraphs',chg)
