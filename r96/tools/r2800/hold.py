import re,subprocess,os
F='r96/client-source/mob-3d-hf-r1410.js'
g=lambda c,f:subprocess.check_output(['git','show',c+':'+f]).decode()
row=lambda s,k:(re.search(r'^ %s:\{.*$'%k,s,re.M) or [None])[0]
PRE='98bd45fa';W='983fe7b3'
rel='relief156 relief159 relief164 relief150a relief171 relief190 relief231 relief208 relief152 relief200 relief203 relief239 relief252 relief119 relief163 relief205 relief193 relief199 relief165 relief238 relief233 pillarGargoyleBeast fallenSentinel gate28 gate30 gate31 gate29 gate33 gate35'.split()
src={k:PRE for k in rel};src['clockworkScavenger']=W
for k in ('gate07','gate19','gate23','gate43','gate45'):src[k]='99709b52'
for k in ('trialConnector','samSunPatrol','samRopeSparrer'):src[k]=W
s=open(F,encoding='utf8').read();T={}
for k,c in src.items():
    old=row(s,k);new=row(T.setdefault(c,g(c,F)),k);assert old,k
    s=s.replace(old+'\n',new+'\n' if new else '',1);print(k,'→',(new or '(줄 없음: 전부터 쓰던 모델·2D)')[:90])
open(F,'w',encoding='utf8').write(s);open('r96/runtime-text/mob-3d-hf-r1410.js','w',encoding='utf8').write(s)
# 검사: 새 몸 검사에서 되돌린 줄 빼기
for r in (2793,2794,2795,2796,2797):
    p=f'r96/qa/r{r}/r{r}-cpu-check.cjs';t=open(p,encoding='utf8').read()
    t=''.join(l for l in t.splitlines(1) if not any(l.startswith(" {kind:'%s'"%k) for k in src));open(p,'w',encoding='utf8').write(t)
# 부조 검사 되살리기: 지금 부조인 몹 줄만
now=lambda k:'card:true' in (row(s,k) or '')
for r in (1988,2198,2216,2234,1968,2320):
    p=f'r96/qa/r{r}/r{r}-cpu-check.cjs';t=g(PRE,p);out=[]
    for l in t.splitlines(1):
        m=re.match(r" \{kind:'(\w+)'",l)
        if m and not now(m[1]):continue
        out.append(l)
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(''.join(out));print(r,sum(1 for l in out if l.startswith(' {kind')))
