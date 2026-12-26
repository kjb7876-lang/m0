"""다시 지은 몹을 게임 표와 검사에 넣는다. 쓰기: python adopt.py <R번호> <이름=종류[:값;…]> …  (이름 = 모델 이름, 종류 = 표의 줄 이름)
검사만 먼저 쓰려면 앞에 check, 표를 바꾸려면 앞에 table 을 붙인다."""
import re,subprocess,sys,os
os.chdir('/tmp/w/wts');mode,R=sys.argv[1:3];OLD='51f9cdae1';F='r96/client-source/mob-3d-hf-r1410.js'
g=lambda f:subprocess.check_output(['git','show',OLD+':'+f]).decode()
row=lambda s,k:(re.search(r'^ %s:\{.*$'%k,s,re.M) or [None])[0]
spec={}
for r in (2793,2794,2795,2796,2797,2798):
    q=f'r96/qa/r{r}/r{r}-cpu-check.cjs';t=open(q,encoding='utf8').read()+(g(q) if r<2798 else '')
    for l in t.splitlines():
        m=re.match(r" \{kind:'(\w+)'",l)
        if m:spec.setdefault(m[1],(r,l))
spec.setdefault('clockworkScavenger',(0," {kind:'clockworkScavenger',name:'태엽 수집자',zone:'ep1b09',glb:'assets/mob3d/r2791-ep1b09-clockwork-scavenger.glb',art:'assets/r1452/08-clockwork-scavenger/',sit:true},"))
spec.setdefault('trialConnector',(0," {kind:'trialConnector',name:'기계재판 연결자',zone:'cult06',glb:'assets/mob3d/r2791-cult06-machine-trial-connector.glb',art:'assets/r1392/20-machine-trial-connector/',others:['죄책감 압축결정','EGO 구속 연결자','기계화 기억이주 연결자']},"))
spec.setdefault('samRopeSparrer',(0," {kind:'samRopeSparrer',name:'검은 고리의 대련생',zone:'ep1a09',samong:'sz115-S03-3',glb:'assets/mob3d/r2790-samong-black-loop-sparrer.glb',art:'assets/r1394/19-black-loop-sparrer/',sit:true,others:['흑백 잔상의 투사']},"))
A=[a.split('=',1) for a in sys.argv[3:]];K={}
for n,v in A:
    k,_,x=v.partition(':');K[k]=(n,dict(q.split('=') for q in x.split(';') if q))
new=lambda k:re.sub(r'r27\d\d-',f'r{R}-',re.search(r"glb:'([^']+)'",spec[k][1])[1])
if mode=='check':
    L=[re.sub(r"glb:'[^']+'","glb:'%s'"%new(k),spec[k][1]) for k in K];L=[re.sub(r"\},?$",",turn:%s},"%K[k][1]['turn'],l) if 'turn' in K[k][1] else l for k,l in zip(K,L)];p=f'r96/qa/r{R}';os.makedirs(p,exist_ok=True)
    open('/tmp/h/spec.txt','w',encoding='utf8').write('\n'.join(L))
if mode=='table':
    s=open(F,encoding='utf8').read();gs=g(F);E='r96/client-source/mob3d-master-r1396.js';e=open(E,encoding='utf8').read()
    for k,(n,x) in K.items():
        cur=row(s,k);l=row(gs,k) or cur;b=re.sub(r"glb:'[^']+'","glb:'%s'"%new(k),l,1);b=re.sub(r',card:true','',b);b=re.sub(r'//.*$',f'// R{R}(다시 지음)',b)
        for q,v in x.items():b=re.sub(r',%s:[\d.]+'%q,'',b);b=b.replace(',eye:12',',eye:12,%s:%s'%(q,v),1)
        if cur:s=s.replace(cur,b,1)
        else:
            a=[m for m in re.finditer(r'^ gate\d+:\{.*$',s,re.M)][-1];s=s[:a.end()]+'\n'+b+s[a.end():]
        if "'r1410:%s'"%k not in e:
            nm=re.search(r"name:'([^']+)'",b)[1];i=[m for m in re.finditer(r"^EXTRA\['r1410:.*$",e,re.M)][-1].end();e=e[:i]+f"\nEXTRA['r1410:{k}']='3d';// R{R} {nm} 새 3D(12-26 사용자 모든몹 3d화)"+e[i:]
        print(b[:150])
    for f,t in ((F,s),(E,e)):
        for q in (f,f.replace('client-source','runtime-text')):open(q,'w',encoding='utf8').write(t)
    for r in (1968,1988,2029,2198,2216,2234,2320,2793,2794,2795,2796,2797,2798):   # 부조·앞 판 검사에서 이 몹 줄을 뺀다
        p=f'r96/qa/r{r}/r{r}-cpu-check.cjs'
        if not os.path.exists(p):continue
        t=open(p,encoding='utf8').read();u=''.join(l for l in t.splitlines(1) if not any(l.startswith(" {kind:'%s'"%k) for k in K))
        if u!=t:open(p,'w',encoding='utf8').write(u);print(r,'줄',t.count('\n')-u.count('\n'),'남음',u.count(" {kind:"))
