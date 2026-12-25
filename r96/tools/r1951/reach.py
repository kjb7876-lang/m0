"""때리는 순간의 끝 자리: 손톱(handL·handR)과 부채 끝(g0~4). x 앞(S), z 보는 쪽(F +, B -)"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import root as RT,king_mo as MO,numpy as np
K=MO.PK(RT.C,[]);H=MO.Hum(K,dict(F=1,FR=1,FG=1,B=-1,BR=-1));R=RT.R
for nm,fn,t,B in (('atk1',MO.atk1,.86,('handL','handR')),('atk2',MO.atk2,.86,[f'g{k}' for k in range(5)]),('cast',MO.cast,.98,('handL','handR'))):
    for v in 'SFB':
        T,segs,f,m=fn(H,v);i=max(k for k,g in enumerate(segs) if t>=g[0]-1e-6);_,_,W,P=K.solve(segs[i][1],f(t,i));o=[]
        for b in B:q=P[b]+W[b]@(R.T[b]-R.J[b]);o.append(f"{b}({q[0]:+.2f},{q[1]:.2f},{q[2]:+.2f})|{np.hypot(q[0],q[2]):.2f}")
        h=P['head']+W['head']@(R.T['head']-R.J['head']);print(nm+v,' '.join(o),'머리',np.round(h,2))
