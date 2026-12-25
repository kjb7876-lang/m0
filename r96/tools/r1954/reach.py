"""때리는 순간의 끝 자리: 두 주먹 끝(기술은 두루마리 끝까지). x 앞(S), z 보는 쪽(F +, B -). 뒤 숫자는 바닥에서 잰 거리"""
import os;os.environ['MOT']='1'
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import root as RT,st_mo as MO,numpy as np
K=MO.ST(RT.C);H=MO.HU(K,MO.SAG)
for nm,t in (('atk1',.86),('atk2',.86),('cast',.98)):
    for v in 'SFB':
        T,segs,f,m=getattr(MO,nm)(H,v);i=max(k for k,g in enumerate(segs) if t>=g[0]-1e-6);_,_,W,P=K.solve(segs[i][1],f(t,i));o=[f"{x}({q[0]:+.2f},{q[1]:.2f},{q[2]:+.2f})|{np.hypot(q[0],q[2]):.2f}" for x,q in K.tip.items()];S={x:np.round(P['a1'+x],2).tolist() for x in 'RL'}
        h=P['head']+W['head']@(K.R.T['head']-K.R.J['head']);print(nm+v,' '.join(o),'어깨',S,'머리',np.round(h,2).tolist())
