"""R1792 재 나방 동작. 앞 +Z, 오른쪽 -X. 떠 있는 몸이라 발이 없고, 몸 조종값 → 날개·배·더듬이가 늦게 따라온다.
공격은 1.0초, 부리가 닿는 순간은 정확히 0.50초(게임이 때리는 시각에 맞춘다)."""
import os,sys,math
sys.path.insert(0,os.environ.get('M0','/home/user/m0')+'/r96/tools/r1590')
import numpy as np
from scipy.interpolate import PchipInterpolator
from mo import Rx,Ry,Rz,m2q
FPS=30;TAU=2*math.pi
# z 앞으로, y 위로, pit 앞으로 숙임, fold 날개를 뒤로 접기, up 날개 들기, ab 배 끝을 뒤로, hd 고개, an 더듬이 잎, rol 옆으로 기울기, tw 날개 비틀기
K=('z','y','pit','fold','up','ab','hd','an','rol','tw')
def keys(rows,ab=None):
    t=[r[0] for r in rows];f={k:PchipInterpolator(t,[r[1].get(k,0.) for r in rows]) for k in K};T=t[-1];return (lambda k,x:float(f[k](min(max(x,0),T)))),T
def idle(k,x):
    a=TAU*x/3.
    return {'y':.030*math.sin(a),'z':.012*math.sin(a+.8),'pit':2.2*math.sin(a+.5),'fold':4+11*math.sin(2*a),'up':2+4.5*math.sin(2*a+.9),'ab':4.*math.sin(a-.9),'hd':2.*math.sin(a+1.6),'an':3.5*math.sin(2*a-.7),'rol':1.6*math.sin(a+2.),'tw':3*math.sin(2*a+1.4)}[k]
def walk(k,x):
    a=TAU*x/1.2
    return {'y':.02+.042*math.sin(2*a-1.2),'z':.02*math.sin(2*a+.4),'pit':15+3.*math.sin(2*a-.4),'fold':1+20*math.sin(2*a),'up':4+9*math.sin(2*a+1.0),'ab':9+6*math.sin(2*a-1.9),'hd':-7-2*math.sin(2*a-.4),'an':6+5*math.sin(2*a-1.),'rol':3*math.sin(a),'tw':7*math.sin(2*a+1.5)}[k]
ATK,_=keys([(0,{}),(.16,dict(z=-.07,y=.05,pit=-9,fold=24,up=6,ab=-7,hd=-6,an=-6)),(.35,dict(z=-.16,y=.11,pit=-19,fold=35,up=12,ab=-13,hd=-10,an=-12,tw=10)),(.40,dict(z=-.13,y=.11,pit=-15,fold=35,up=11,ab=-12,hd=-8,an=-12,tw=8)),
 (.50,dict(z=.36,y=-.10,pit=44,fold=-17,up=4,ab=17,hd=-6,an=14,tw=-27)),(.57,dict(z=.41,y=-.13,pit=47,fold=-21,up=0,ab=21,hd=-4,an=18,tw=-30)),(.70,dict(z=.27,y=-.05,pit=25,fold=12,up=6,ab=12,hd=2,an=5,tw=-12)),(.85,dict(z=.07,y=.02,pit=4,fold=-6,up=3,ab=0,hd=2,an=-3)),(1.0,{})])
HIT,_=keys([(0,{}),(.07,dict(z=-.13,y=.02,pit=-20,fold=-14,up=10,ab=16,hd=-14,an=-14,rol=5)),(.17,dict(z=-.15,y=-.03,pit=-12,fold=30,up=-8,ab=6,hd=-4,an=6,rol=3)),(.30,dict(z=-.05,y=0,pit=3,fold=6,up=2,ab=-4,hd=2,an=2)),(.45,{})])
DTH,_=keys([(0,{}),(.10,dict(z=-.10,y=.05,pit=-18,fold=-14,up=14,ab=14,hd=-14,an=-14,rol=6)),(.28,dict(z=-.14,y=.08,pit=-24,fold=38,up=18,ab=-8,hd=6,an=8,rol=-9)),(.46,dict(z=-.16,y=-.08,pit=-34,fold=-8,up=2,ab=-12,hd=8,an=6,rol=8)),
 (.74,dict(z=-.20,y=-.71,pit=-74,fold=-34,up=10,ab=-10,hd=14,an=8,rol=3)),(.86,dict(z=-.21,y=-.66,pit=-80,fold=-22,up=6,ab=-16,hd=8,an=2,rol=2)),(1.0,dict(z=-.21,y=-.71,pit=-82,fold=-38,up=-3,ab=-19,hd=12,an=10,rol=2)),(1.4,dict(z=-.21,y=-.715,pit=-82,fold=-41,up=-6,ab=-26,hd=16,an=17,rol=2))])
CLIP=[('Idle',idle,3.0,True),('Walk',walk,1.2,True),('Attack',ATK,1.0,False),('Hit',HIT,.45,False),('Death',DTH,1.4,False)]
LOG={}
def author(R):
    J=R.J;out={}
    for n,f,T,loop in CLIP:
        N=int(round(T*FPS))+1;ts=np.linspace(0,T,N)
        def g(k,t,d=0.):
            t=t-d
            return f(k,t%T) if loop else f(k,max(0,t))
        W={b:[] for b in R.order};P=[]
        for t in ts:
            L={'root':np.eye(3)};pit=g('pit',t);L['body']=Ry(0)@Rx(pit)@Rz(g('rol',t));P.append(np.array([0,g('y',t),g('z',t)]))
            L['head']=Rx(g('hd',t,.03))
            # 배: 마디마다 조금씩 늦게. 몸이 숙여질 때 뒤에 끌린다
            for i,d in enumerate((.03,.07,.12)):lag=(g('pit',t,d)-pit)*(.10+.06*i);L[f'ab{i}']=Rx((g('ab',t,d)*(.8,1.,1.1)[i]+lag))
            for s,k in (('R',-1),('L',1)):
                L['an'+s+'0']=Rx(-g('an',t,.04)*.8)@Rz(-k*g('fold',t,.05)*.06);L['an'+s+'1']=Rx(-g('an',t,.10)*1.3)@Rz(-k*g('fold',t,.12)*.08)
                L['wu'+s+'0']=Ry(k*g('fold',t))@Rz(k*g('up',t))@Rx(g('tw',t));L['wl'+s+'0']=Ry(k*g('fold',t,.035)*.88)@Rz(k*(g('up',t,.035)*.7))@Rx(g('tw',t,.03))
                for w,d,m in (('wu',.075,.55),('wl',.10,.50)):L[w+s+'1']=Ry(k*np.clip((g('fold',t,d)-g('fold',t))*m+g('fold',t,d)*.10,-26,26))@Rz(k*np.clip((g('up',t,d)-g('up',t))*m,-12,12))
            for b in R.order:W[b].append(L.get(b,np.eye(3)))
        P=np.array(P);tr={}
        for b in R.order:
            q=np.array([m2q(x) for x in W[b]])
            for i in range(1,N):
                if q[i]@q[i-1]<0:q[i]=-q[i]
            tr[b]=((P+(J['body']-J['root'])) if b=='body' else None,q)
        # 세계 자세(검사용)
        Ps=[];Ws=[]
        for i in range(N):
            pw={'root':J['root'].copy()};ww={'root':np.eye(3)}
            for b in R.order[1:]:
                pa=R.P[b];pw[b]=pw[pa]+ww[pa]@(J[b]-J[pa]+(P[i] if b=='body' else 0));ww[b]=ww[pa]@W[b][i]
            Ps.append(pw);Ws.append(ww)
        LOG[n]=(Ps,Ws);qv=max((np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1))).max(),b) for b,(_,q) in tr.items());print(n,'한 칸 최대',round(qv[0]),qv[1],'이음',round(max(float(np.abs(q[0]-q[-1]).max()) for _,q in tr.values()),4) if loop else '')
        out[n]=(ts,tr)
    return out
