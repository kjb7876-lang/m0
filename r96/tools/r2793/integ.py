"""묶음 표(이름 종류 새모델)를 게임 표와 검사에 넣는다. python integ.py check|table <R> <표> '<검사 머리말>'  (check 를 먼저 돌려 실패를 본 뒤 table)"""
import re,sys,os,glob
mode,R,T=sys.argv[1:4];os.chdir('/tmp/w/wts');Q=[l.split() for l in open(T) if l.strip()];TURN=dict(x.split(':') for x in os.environ.get('TURN','').split() if x)
if mode=='check':
    rows=[]
    for n,k,g in Q:
        for p in glob.glob('r96/qa/r*/r*-cpu-check.cjs'):
            t=open(p,encoding='utf8').read();m=re.search(r"^ \{kind:'%s',.*\n"%k,t,re.M)
            if m and f'/r{R}/' not in p:
                l=re.sub(r"glb:'[^']+'",f"glb:'assets/mob3d/{g}.glb'",m[0]).rstrip().rstrip(',')
                if k in TURN:l=re.sub(r',turn:\d+','',l)[:-1]+f",turn:{TURN[k]}}}"
                if n in os.environ.get('SIT','').split() and 'sit:' not in l:l=l[:-1]+',sit:true}'
                rows.append(l+',');t=t.replace(m[0],'');left=t.count("\n {kind:'");print(p,'남은 줄',left)
                if left:open(p,'w',encoding='utf8').write(t)
                else:
                    os.remove(p);y='.github/workflows/pages.yml';w=open(y,encoding='utf8').read();w=re.sub(r'^.*node %s.*\n'%re.escape(p),'',w,flags=re.M);open(y,'w',encoding='utf8').write(w);print('빈 검사 뺌',p)
                break
        else:print('줄 없음',k)
    os.makedirs(f'r96/qa/r{R}',exist_ok=True);open(f'r96/qa/r{R}/r{R}-cpu-check.cjs','w',encoding='utf8').write(sys.argv[4]+'\nconst L=[\n'+'\n'.join(rows)+f"\n];\nrequire('../mob3d/hull.cjs')('R{R}',__filename,L);\n"+(f"if(!process.argv[2])require('../r2805/reach.cjs')({[f'assets/mob3d/{g}.glb' for n,k,g in Q if n in os.environ.get('REACH','').split()]}).then(b=>{{if(b)process.exitCode=1;console.log(b?'뻗기 FAIL '+b:'뻗기 PASS')}});\n" if os.environ.get('REACH') else ''))
else:
    F='r96/client-source/mob-3d-hf-r1410.js';s=open(F,encoding='utf8').read();drop=[]
    for n,k,g in Q:
        m=re.search(r"^ %s:\{.*$"%k,s,re.M);b=m[0];drop.append(re.search(r"glb:'assets/mob3d/([^']+)'",b)[1]);c=re.sub(r"glb:'[^']+'",f"glb:'assets/mob3d/{g}.glb'",b,1);c=re.sub(r'//.*$',f'// R{R}(다시 지음)',c)
        if k in TURN:c=re.sub(r',turn:\d+','',c).replace(',eye:12',f',eye:12,turn:{TURN[k]}',1)
        s=s.replace(b,c,1)
    drop=[d for d in drop if d not in s]
    for q in (F,F.replace('client-source','runtime-text')):open(q,'w',encoding='utf8').write(s)
    open(f'/tmp/h/drop{R}.txt','w').write('\n'.join(drop)+'\n');print(len(drop),'옛 모델 뺌')
