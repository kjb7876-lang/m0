#!/usr/bin/env python3
"""R4700 측정 읽기: python3 read.py <기록 폴더> — 기록(.log)에서 R4700DATA 를 모아 영웅과 적의 때 차이를 표로 낸다.
차이 = 소리가 가장 센 때 - 몸이 그 일을 하는 때(ms). 음수는 소리가 먼저."""
import sys,re,json,zlib,base64,glob,statistics as st
def load(path):
    parts={}
    for l in open(path,errors='replace'):
        m=re.search(r'R4700DATA (\d+) (\S+)',l)
        if m:parts.setdefault(int(m[1]),[]).append(m[2])
    return [json.loads(zlib.decompress(base64.b64decode(''.join(p)),31)) for p in parts.values()]
ms=lambda v:'-' if v is None else f'{round(v*1000):+d}'
med=lambda a:st.median(a) if a else None
ATK=re.compile(r'^(attack$|r546Atk_|r787Atk_|r542Bow$|rc141Tree|r4700Heavy$)')
HIT=re.compile(r'^(enemyHit$|r785Hit)')
def hero(d):
    out={}
    for r in d['runs']:
        log,fr=r['log'],r['frames'];plays=[(t,x) for t,k,x in log if k=='play']
        shots=[t for t,k,x in log if k=='shot' and x['f']];hits=[t for t,k,x in log if k=='hit' and x['e']]
        press=[t for t,k,x in log if k=='press'];direct=[t for t,k,x in log if k=='direct'];calls=[t for t,k,x in log if k=='call' and x=='attack'];rel=[x for t,k,x in log if k=='rel']
        press=[p for p in press if p not in direct] or press  # 확률 기술 따위로 바로 친 것은 따로 센다
        atk=[(t+x['d']+x['peak'],t,x) for t,x in plays if ATK.match(x['k'])];imp=[(t+x['d']+x['peak'],t,x) for t,x in plays if HIT.match(x['k'])]
        rows=[]
        for i,p in enumerate(press):
            e=press[i+1] if i+1<len(press) else p+.6
            # 닿는(떠나는) 때 = 엔진이 공격 소리를 부른 마지막 때(맞춤이 피해와 함께 부른다). 헌터는 화살이 놓이는 때
            go=[t for t in rel if p-1e-6<=t<e] or [t for t in calls if p-1e-6<=t<e-1e-6][-1:] or [p];v=[(f[1],f[0]) for f in fr if p<=f[0]<min(e,p+.5)]
            a=[q for q in atk if p-1e-6<=q[1]<e+.02];h=[q for q in imp if p<=q[1]<e+.3];hh=[t for t in hits if p<=t<e+.5]
            top=max(v) if v else (0,None)
            rows.append(dict(p=p,go=go[0]-p if go else None,v=top[1]-p if top[1] and top[0]>0 else None,a=a[0][0]-p if a else None,n=len(a),a0=a[0][1]-p if a else None,hit=hh[0] if hh else None,imp=(h[0][0]-hh[0]) if h and hh else None,k=a[0][2]['k'] if a else '-'))
        out[r['tag']]=(rows,r)
    return out
def heroes(ds,tag):
    print(f'\n== 영웅({tag}) == 동작 꼭대기·피해(또는 떠남)·공격 소리 꼭대기: 누른 뒤 ms')
    for d in ds:
        if 'hero' not in d:continue
        if 'runs' not in d:print(d['hero'],'실패',d.get('fail'));continue
        o=hero(d)
        if d.get('level'):print(d['hero'],'섞인 소리 꼭대기',d['level']['peak'],'깨진 표본',d['level']['over'],'크기',d['level']['rms'],'dB')
        for t in ('chain','miss','fast'):
            if t not in o:continue
            R=o[t][0]
            g=lambda k:med([r[k] for r in R if r[k] is not None])
            df=med([r['a']-r['go'] for r in R if r['a'] is not None and r['go'] is not None]);dv=med([r['a']-r['v'] for r in R if r['a'] is not None and r['v'] is not None])
            print(f"{d['hero']:9s}{t:6s} 번 {len(R):2d} 소리 {sum(r['n'] for r in R):2d} | 빠름 {ms(g('v'))} 닿음 {ms(g('go'))} 소리 {ms(g('a'))} | 소리-닿음 {ms(df)} 소리-빠름 {ms(dv)} 적중음-맞음 {ms(g('imp'))} | {R[0]['k'] if R else ''}")
        for t in ('skill-q','skill-w','skill-e','skill-r'):
            if t not in o:continue
            r=o[t][1];c=[q[0] for q in r['log'] if q[1]=='cast'];c=c[0] if c else None
            if c is None:continue
            pl=[(round((a-c)*1000),x['k'],round((a-c+x['peak'])*1000)) for a,k,x in r['log'] if k=='play'][:5];h=[round((a-c)*1000) for a,k,x in r['log'] if k in('hit',)][:6];s=[round((a-c)*1000) for a,k,x in r['log'] if k=='shot'][:4]
            v=max([(f[1],f[0]) for f in r['frames'] if c<=f[0]<c+1.2] or [(0,c)]);print('   ',d['hero'],t,'빠름',round((v[1]-c)*1000),'적중',h,'탄',s,'소리',pl)
def mobs(ds,tag):
    print(f'\n== 적({tag}) == 닿는 때(준비 끝) 기준 소리 꼭대기 ms')
    for d in ds:
        if 'hero' in d or 'frames' not in d:
            if 'fail' in d:print('실패',d)
            continue
        fr=d['frames'];log=d['log'];A=[]
        prev=None
        for f in fr:
            t,v,w,el,W=f[0],f[1],f[2],f[3],f[4]
            if el>=0 and W>0 and (prev is None or el<prev-1e-3 or prev<0):A.append(dict(t=t-el,W=W))
            prev=el if el>=0 else None
        dodges=[t for t,k,x in log if k=='dodge'];plays=[(t,x) for t,k,x in log if k=='play']
        res=[]
        for a in A:
            c=a['t']+a['W'];near=[(x['k'],round((t+x['d']+x['peak']-c)*1000)) for t,x in plays if abs(t-c)<.32 and not x['k'].startswith(('r4127','r955','r4123','r1049'))]
            hurt=[x['r'] for t,k,x in log if k=='hurt' and abs(t-c)<.1];v=max([(f[1],f[0]) for f in fr if c-.5<=f[0]<=c+.3] or [(0,c)])
            res.append((round(a['W'],2),'피함' if any(abs(t-c)<.2 for t in dodges) else '',hurt[:1],round((v[1]-c)*1000) if v[0]>0 else None,near))
        ev=[k for t,k,x in log if k=='call' and False]
        print(f"-- {d['zone']} {d['name']} {'보스' if d['boss'] else '중간' if d['mid'] else ''} {d['model'][:28]} 공격 {len(A)}")
        for r in res[:6]:print('    준비',r[0],r[1],'맞음' if r[2] else '헛침',r[2],'빠름',r[3],r[4])
if __name__=='__main__':
    for p in sorted(glob.glob(sys.argv[1]+'/*.log')):
        ds=load(p);tag=p.split('/')[-1][:-4]
        if any('hero' in d for d in ds):heroes(ds,tag)
        else:mobs(ds,tag)
