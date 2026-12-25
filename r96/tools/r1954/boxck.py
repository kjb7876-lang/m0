"""그림판 폭 검사: 게임이 재는 폭(두 주먹 끝·사슬 끝 + .34m, tight 이상 full 이하) 안에 보이는 꼭짓점이 모두 드는가. python3 boxck.py 폭 가운데높이 tight"""
import os;os.environ['MOT']='1'
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import root as RT,st_mo as MO,numpy as np
FULL,MID,TI=[float(x) for x in sys.argv[1:4]];K=MO.ST(RT.C);H=MO.HU(K,MO.SAG);R=RT.R;M=RT.C.M;C9,S9=.951,.309
ps=[(P9,M.W[a:b],int(s[0])) for (n,a,b),P9,s in zip(M.tag,M.P,M.slot)];CH=[c for c in RT.C.bones if c[:2] in('pg','er')] if hasattr(RT.C,'bones') else []
pl=lambda p:(p[...,0],(p[...,1]-MID)*C9-p[...,2]*S9)
CHN=[dict(b=RT.C.pc['pg']),dict(b=RT.C.pc['er'])];RS={}
def chain(v,W,P):
    """사슬 뼈(원고지·말린 귀)를 그 보기의 쉬는 모양으로 놓는다"""
    if v not in RS:RS[v]=RT.C.rests(v,CHN)
    for i,q in RS[v].items():
        b=CHN[i]['b'];pa=R.P[b[0]];P[b[0]]=P[pa]+W[pa]@np.array([*q['p'],0.]);W[b[0]]=W[pa]@MO.Rz(np.degrees(q['a'][0]))
        for x,n,a in zip(b,b[1:],q['a'][1:]):P[n]=P[x]+W[x]@(R.J[n]-R.J[x]);W[n]=W[x]@MO.Rz(np.degrees(a))
def need(v,c,vs):
    _,_,W,P=K.solve(v,c);chain(v,W,P);m=0
    for b in ('hnR','hnL'):
        for q in (P[b],P[b]+W[b]@(R.T[b]-R.J[b])):x,y=pl(q);m=max(m,abs(x),abs(y))
    for i in range(2):
        n=CHN[i]['b'][-1];x,y=pl(P[n]+W[n]@(R.T[n]-R.J[n]));m=max(m,abs(x),abs(y))      # 사슬 끝도 게임이 재는 자리
    o=[];lf=[]
    for P9,w9,s in ps:
        if s not in vs:continue
        for p,w in zip(P9,w9):q=sum(k*(P[b]+W[b]@(p-R.J[b])) for b,k in w.items());(lf if s==MO.SLOT['lf'] else o).append(q)
    f=lambda L:max(float(np.abs(pl(np.array(L))[0]).max()),float(np.abs(pl(np.array(L))[1]).max())) if L else 0
    lv=[q for q in lf if q[1]>-5];return m,f(o),f(lv)
bad=0;MX=0
for nm in (sys.argv[4].split(',') if len(sys.argv)>4 else ('idle','walk','atk1','atk2','cast','hit','death')):
    for v in 'SFB':
        if nm in('idle','walk'):T=getattr(MO,'TI' if nm=='idle' else 'TW');g=[(0,v,MO.VIS[v])];f=(MO.idle if nm=='idle' else MO.walk9)(H,v)
        else:T,g,f,_=getattr(MO,nm)(H,v)
        w=0;r=(-9,);bx=TI
        for t in np.arange(0,T+1e-6,1/30 if nm not in('idle',) else .35):
            i=max(k for k,x in enumerate(g) if t>=x[0]-1e-6);m,a,l=need(v,f(t,i),g[i][2]);wt=max(TI,min(FULL,2*(m+.34)));bx=wt if wt>bx else bx+(wt-bx)*.06*2;e=max(a,l)-bx/2;MX=max(MX,a,l)
            if e>r[0]:r=(e,round(float(t),2),round(a,2),round(l,2),round(bx/2,2))
        if r[0]>0:bad+=1
        print(nm+v,'넘침' if r[0]>0 else '들어감','가장 빠듯한 때(넘친 m, 시각, 몸, 책장, 그림판 반폭)',tuple(round(float(x),2) for x in r))
print('넘친 동작',bad,'필요한 가장 큰 반폭',round(MX,2))
