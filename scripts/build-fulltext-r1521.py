#!/usr/bin/env python3
"""R1521: 프롤로그부터 최종 엔딩까지 이어 읽는 서사 전체 텍스트(문단 ID 없음)를 만든다.
앞부분(제1부~사몽 S-07)은 사용자 편집본 v4, 사몽역행~엔딩은 12-21 편집본이 기준이다.
사용: python3 scripts/build-fulltext-r1521.py [출력.txt]"""
import re,sys
OUT=sys.argv[1] if len(sys.argv)>1 else 'full-story-prologue-to-ending.txt'
V4=open('story-source/hapil-user-edit-20261210-v4.txt',encoding='utf-8-sig').read().replace('\r\n','\n').split('\n')
NEW=open('story-source/hapil-user-edit-20261221-samong-reverse-ending.txt',encoding='utf-8-sig').read().replace('\r\n','\n').split('\n')
a=next(i for i,l in enumerate(V4) if l.startswith('제1부') and i>25)-1   # '====' 줄
sam=next(i for i,l in enumerate(V4) if l.startswith('사몽 — 서문과 에피소드') and i>25)
rew=next(i for i,l in enumerate(V4) if i>sam and l.strip()=='사몽역행')-1
story=V4[a:rew]
DROP=re.compile(r'^(전투 전|전투 후|기억 본문)$|표시됩니다\.$|^교주의 사몽 \[cult04\] 최종 전투 직후에 이어지는')
ID=re.compile(r'^\[[A-Za-z0-9\-\.]+\]$')
out=['스토리월드 · 합일몽세','서사 전체 텍스트 — 프롤로그부터 최종 엔딩까지 (최종 편집본 기준)','',
 '구성: 제1부~최종장·사몽 서문~S-07 = 사용자 편집본 v4(2026-12-10), 사몽역행~미카엘라 엔딩~진료기록 = 사용자 편집본(2026-12-21).','문단 ID·전투 전/후 표시 등 편집용 표기는 뺐다.','']
def convert(lines,skip_first_heading=False):
    res=[];blank=True
    for l in lines:
        s=l.rstrip()
        if re.fullmatch(r'=+',s.strip()): continue
        if ID.match(s.strip()): continue
        if DROP.search(s.strip()): continue
        m=re.match(r'^── (.+?)(?: \[[^\]]+\])? ──$',s.strip())
        if m: res+=['','◆ '+m.group(1),''];continue
        m=re.match(r'^\s*(\S.*?) \[(?:R-\d\d|S-\d\d|DYS-\d\d|prelude|threshold)\]$',s)
        if m and True: res+=['','◇ '+m.group(1),''];continue
        if re.match(r'^(제\d부|최종장|사몽 — |사몽역행|미카엘라 엔딩)',s.strip()) and len(s.strip())<40: res+=['','','■ '+s.strip(),''];continue
        res.append(s.strip() if s.strip() else '')
    # 빈 줄 정리
    txt='\n'.join(res);txt=re.sub(r'\n{3,}','\n\n',txt).strip('\n')
    return txt
parts=[convert(story),convert(NEW)]
open(OUT,'w',encoding='utf-8').write('\n'.join(out)+'\n\n'+parts[0]+'\n\n\n'+parts[1]+'\n')
print(OUT)
