"""질투(레비아탄)의 동작: 사람 움직임 기록을 게임의 박자(당겨서 버팀 → 0.1초 안에 침 → 멈춤)에 맞춰 늘이고 줄인다"""
from body3 import *
_ID=Mix(Loop('113_21',136,134,12,face=0,walk=False),Loop('140_06',166,66,8,face=0,walk=False),.42)
IDLE=Stand(_ID,keep=.25,up=.022,feet=(.12,.06),amp=1.15,add=dict(che=(0,-2,0),hea=(0,2,2)),d=dict(armR=(-.42,-.90,.05),foreR=(-.22,-.90,.38),handR=(-.25,-.8,.55),armL=(.42,-.90,.10),foreL=(.20,-.86,.46),handL=(.25,-.75,.6)),dk=.8)
P0=IDLE.at(0)
def brace(p,k,hy=-.13,w=.30,z=.12):
    """앞뒤에서 볼 때 치는 자세: 두 발을 넓게 벌려 낮게 버틴다"""
    if k<=0:return p
    o=dict(p);h=p['hip'].copy();h=h*(1-k)+np.array([h[0]*.4,hy,.10])*k;o['hip']=h
    for x,g in(('R',-1),('L',1)):o['an'+x]=p['an'+x]*(1-k)+np.array([g*w,0,g*z])*k;o['kn'+x]=nz(p['kn'+x]*(1-k)+nz(np.array([g*.62,-.75,.35]))*k);o['sk'+x]=nz(p['sk'+x]*(1-k)+nz(np.array([-g*.05,-1,-.15]))*k);o['pi'+x]=p['pi'+x]*(1-k)
    return o
def step(a,b,t,t0,t1,lift=.10,first='R'):
    """자세 a 에서 b 로: 몸은 고르게, 두 발은 하나씩 들어 옮긴다(미끄러지지 않게)"""
    if t<=t0:return a
    if t>=t1:return b
    k=ease(t,t0,t1);o=dict(mixp(a,b,k));m=(t0+t1)/2
    for x in 'RL':
        q=(t-t0)/(m-t0+.0) if x==first else (t-m)/(t1-m);q=min(1.,max(0.,q));e=q*q*(3-2*q);d=float(np.linalg.norm((b['an'+x]-a['an'+x])[[0,2]]));o['an'+x]=a['an'+x]*(1-e)+b['an'+x]*e+np.array([0,min(lift,.35*d)*math.sin(math.pi*q),0.])
    return o
def slow(p,k,ax=2):   # 앞으로 나간 거리를 줄인다
    d=np.zeros(3);d[ax]=-p['hip'][ax]*(1-k);return shift(p,d)
_A=Take('113_13',100,172,[(0,118),(.30,130),(.58,137),(.74,141),(.80,151),(.86,161),(.93,163),(1.16,164.5),(1.40,166)],face=0,root=134)
import body3
body3.KEEP.update(snake=.35,snk2=.35,snk3=.35)
body3.FOL[:]=[('snake',7,.05,2.2,1,0.),('snk2',9,.11,4.,1,-1.1),('snk3',-9,.17,5.,1,-2.4)]
def sn(K,t):return [pchip([(a,b[i]) for a,b in K],t) for i in range(3)]
def coil(p,t,back=.2,lean=12.,go=.12,drop=.05,bow=16.,end=1.3):
    """당김을 깊게(몸을 뒤로 젖혀 뒷발에 싣고) 침을 멀리(앞으로 쏟아 실으며)"""
    w=ease(t,.08,.52)*(1-ease(t,.73,.84));k=ease(t,.74,.86)*(1-ease(t,end-.25,end+.15));return edit(p,hip=(0,-.05*w-drop*k,-back*w+go*k),che=(0,-lean*w+bow*k,0),hea=(0,.5*lean*w-.5*bow*k,0))
def raise2(p,k):
    """두 손을 머리 뒤로 높이 치켜든다"""
    q=dict(armR=(-.45,.86,-.25),foreR=(.10,.90,-.42),handR=(.05,.9,-.4),armL=(.45,.86,-.10),foreL=(-.10,.92,-.36),handL=(-.05,.9,-.4))
    return {**p,'d':{n:nz(p['d'][n]*(1-k)+np.array(q[n])*k) for n in p['d']}} if k>0 else p
def reach2(p,k,v):
    """내려친 두 팔을 앞으로 길게 뻗는다(앞뒤에서 볼 때는 바깥 아래로 할퀴어 벌린다)"""
    if k<=0:return p
    q=dict(armR=(-.10,-.72,.70),foreR=(.05,-.66,.75),handR=(.05,-.6,.8),armL=(.10,-.85,.52),foreL=(-.05,-.80,.60),handL=(-.05,-.7,.7)) if v=='S' else dict(armR=(-.80,-.52,.30),foreR=(-.72,-.55,.42),handR=(-.7,-.6,.4),armL=(.80,-.52,.30),foreL=(.72,-.55,.42),handL=(.7,-.6,.4))
    return {**p,'d':{n:nz(p['d'][n]*(1-k)+np.array(q[n])*k) for n in p['d']}}
def gather(p,k,hy=-.14,hz=-.10):
    """당길 때 다리: 두 발을 제자리에 모으고 뒷다리에 앉는다(앞발을 미리 내밀지 않는다)"""
    if k<=0:return p
    q=edit(P0,hip=(0,hy,hz));o=dict(p)
    for n in p:
        if n=='hip' or n[:2] in('an','pi'):o[n]=p[n]*(1-k)+q[n]*k
        elif n[:2] in('kn','sk','to'):o[n]=nz(p[n]*(1-k)+q[n]*k)
    return o
def atk1(t,v):
    p=chain(lambda t:gather(coil(slow(_A.at(t),.5),t,.20,14,.0,.0,4),ease(t,.02,.25)*(1-ease(t,.62,.80))),t,**(dict(hip=.115,pel=.115) if v!='S' else {}));k=ease(t,.77,.87)
    if v!='S':p=brace(wide(twist(p,.55,.85*k,_SP),.13,ease(t,.05,.3)),ease(t,.58,.80))
    p=step(P0,p,t,0.,.34,first='R') if t<.34 else p;p=step(p,P0,t,1.26,1.80,first='R') if t>1.26 else p
    z=sn([(0,(0,0,0)),(.30,(22,14,-16)),(.58,(34,22,-26)),(.74,(36,24,-28)),(.785,(0,0,0)),(1.38,(0,0,0)),(1.6,(12,8,-8)),(1.88,(0,0,0))],t);e=dict(snake=z[0],snk2=z[1],snk3=z[2])
    if v!='S':   # 앞뒤에서 볼 때 뱀은 보는 사람(등 뒤에서는 저쪽)으로 내리꽂힌다
        g=1 if v=='F' else -1;a=pchip([(0,0.),(.745,0.),(.785,-8.),(.86,-74.),(.93,-82.),(1.16,-78.),(1.38,-20.),(1.5,0.),(1.88,0.)],t)*(1. if v=='F' else .8);on=.785<=t<1.38;e=dict(e,snake=(e['snake']*g+a*g,-.05 if on else 0.,0.),snk2=e['snk2']*g,snk3=e['snk3']*g)
        if on:e['=snake']=.25
    return p,e
_B=Take('79_01',40,110,[(0,60),(.30,76),(.58,83),(.74,84),(.80,86),(.86,88),(.93,89.5),(1.20,91),(1.4,93)],face=0,root=70)
_SP=dict(P0,d={n:nz(np.array([(1 if n[-1]=='L' else -1)*.75,-.55 if n[:3]=='arm' else -.1,.25])) for n in P0['d']})   # 두 팔을 벌려 버틴 팔
def atk2(t,v):
    p=chain(lambda t:coil(lunge(_B.at(t),ease(t,.70,.86)*(1+.12*ease(t,.86,.95)),fz=.46,hz=.26,hy=-.10),t,.26,18,.20,.08,22),t);p=brace(p,ease(t,.58,.80),hy=-.17) if v!='S' else p;p=raise2(p,ease(t,.24,.58)*(1-ease(t,.72,.82)));p=reach2(p,ease(t,.77,.88)*(1-ease(t,1.25,1.7)),v);p=step(P0,p,t,0.,.34,first='L') if t<.34 else p
    z=sn([(0,(0,0,0)),(.30,(10,8,-6)),(.58,(26,20,-20)),(.74,(28,22,-22)),(.86,(-14,-12,16)),(1.0,(-8,-6,8)),(1.4,(-8,-6,8)),(2.1,(0,0,0))],t);g=-1 if v=='B' else 1;return (step(p,P0,t,1.36,2.0,first='L') if t>1.36 else p),dict(snake=z[0]*g,snk2=z[1]*g,snk3=z[2]*g)
def bite(F,v,u,t,o):
    if v!='S':return o
    if u=='SA':
        Q=lambda t:ease(t,.785,.86)+.35*ease(t,.86,.93)-.30*ease(t,.95,1.15);q=Q(t);h=Q(t+.05);c=Q(t+.025);w=math.sin(t*52)*.6*ease(t,.95,1.0)*(1-ease(t,1.1,1.3));b=ease(t,1.28,1.40)
        return art_pose(F,'SA',x=-.10+.24*h-.05*b,y=.02-.12*h,hips=4-12*h,chest=4-22*c+w,head=-2+14*q,armL=-10-10*q,foreL=-8+2*q,armR=8-10*q,foreR=6-8*q,snake=14-32*q+w,snk2=12-26*q-w,snk3=-16+26*q)
    if t>.64 and t<.80:return chainwp(F,o,as_art(F,'S','SA',dx=-.06),lambda d:ease(t,.70-d,.785-d*.6))
    if t>=1.38:return chainwp(F,o,as_art(F,'S','SA'),lambda d:1-ease(t,1.34,1.60))
    return o
def L(g,p,k):return mixp(p,g,k)
# 시전: 두 손을 머리 뒤로 끌어 올렸다가 앞으로 쏟아 낸다
_C=Take('120_03',40,140,[(0,58),(.36,79),(.60,83),(.84,85.5),(.90,89),(.98,98),(1.08,103),(1.36,110),(1.6,113)],face=0,root=76)
def cast(t,v):
    p=chain(lambda t:slow(_C.at(t),.45),t);q=twist(p,.8);q['che']=slerp(q['che'],P0['che'],.38*ease(t,.86,.98));q['pel']=slerp(q['pel'],P0['pel'],.45*ease(t,.86,.98));q['hea']=slerp(q['hea'],P0['hea'],.6);p=q
    p=step(P0,p,t,0.,.40,first='L') if t<.40 else p;p=step(p,P0,t,1.46,2.12,first='L') if t>1.46 else p
    z=sn([(0,(0,0,0)),(.36,(20,14,-14)),(.84,(34,24,-26)),(.98,(-12,-16,22)),(1.36,(-6,-10,14)),(2.25,(0,0,0))],t);g=-1 if v=='B' else 1;return p,dict(snake=z[0]*g,snk2=z[1]*g,snk3=z[2]*g)
_DN={'armR':(-.45,-.7,-.35),'armL':(.45,-.7,-.35)}
_H1=edit(P0,hip=(-.02,-.05,-.12),pel=(-14,-7,3),che=(-20,-17,5),hea=(8,-14,0),d=dict(armR=(-.75,-.55,.10),foreR=(-.45,-.25,.85),handR=(-.3,.2,.9),armL=(.75,-.5,.15),foreL=(.5,.1,.85),handL=(.4,.5,.7)))
_KH=Keys([(0,P0),(.075,_H1),(.17,edit(_H1,hip=(0,-.02,-.03),che=(-3,-3,0),hea=(0,10,0))),(.36,L(P0,_H1,.72)),(.62,P0)])
def hit(t,v):z=sn([(0,(0,0,0)),(.10,(-22,-18,20)),(.26,(12,14,-16)),(.62,(0,0,0))],t);g=-1 if v=='B' else 1;return _KH.at(t),dict(snake=z[0]*g,snk2=z[1]*g,snk3=z[2]*g)
# 쓰러짐: 크게 휘청이고 뒤로 물러나다 다리가 풀려 등으로 넘어진다
_D=Take('90_18',5,95,[(0,15),(.30,18),(.62,22),(.92,30),(1.10,35),(1.30,39),(1.56,47),(1.9,58),(3.0,62)],face=0,root=15)
_D0=[(0,P0),(.10,_H1),(.26,edit(_H1,hip=(.03,-.03,-.06),che=(8,-4,-6),hea=(-6,-6,0),anR=(0,0,-.22))),(.46,edit(_H1,hip=(-.05,-.10,-.02),che=(26,30,6),hea=(0,14,0),anR=(0,0,-.22),d=dict(armR=(-.5,-.8,.3),foreR=(-.1,-.7,.7),armL=(.4,-.8,.4),foreL=(-.2,-.4,.9)))),(.74,edit(_H1,hip=(0,-.03,-.10),che=(4,2,0),hea=(0,-6,0),anR=(0,0,-.22),anL=(0,0,-.10)))]
_KD=Keys(_D0)
def death(t,v):
    a=feet_step(_D0,_KD.at(t),t) if t<.80 else _KD.at(.74);k=ease(t,.62,.95);p=mixp(a,shift(_D.at(max(0.,t-.62)*1.0+.30),(0,0,-.05)),k) if k>0 else a
    z=sn([(0,(0,0,0)),(.12,(-24,-18,20)),(.5,(16,14,-10)),(1.2,(40,20,-30)),(1.45,(-8,-14,10)),(1.8,(2,-6,4)),(3,(0,-8,6))],t);g=-1 if v=='B' else 1;return p,dict(snake=z[0]*g,snk2=z[1]*g,snk3=z[2]*g)
_GW=Gait(Loop('104_44',100,40));_GW.v*=.88
def stride(p,u):   # 엉덩이를 세우고 보폭을 조금 줄여, 내디딘 다리가 뻗어 뒤꿈치부터 닿는다
    p=dict(p);p['hip']=p['hip']+np.array([0,.035,0]);p['anR']=p['anR']*[1,1,.88];p['anL']=p['anL']*[1,1,.88];return p
FN3=dict(idle=looped(IDLE,4.4),walk=looped(_GW,1.12,mod=stride),atk1=clip(1.88,atk1,lambda v:[(0,v),(.785,v+'A'),(1.38,v)],dict(snap=.72,hit=.86),wp=bite),atk2=clip(2.10,atk2,None,dict(snap=.72,hit=.86)),
 cast=clip(2.25,cast,None,dict(snap=.90,hit=.98)),hit=clip(.62,hit),death=clip(3.0,death,lambda v:[(0,v)]+([(.62,'S')] if v!='S' else [])))

# ---- 제 큰 동작 넷(옆 그림으로만)
import importlib.util as _iu,numpy as np
_FOLD=dict(armL=(.30,-.93,.22),foreL=(-.62,-.45,.65),handL=(-.75,-.45,.5),armR=(-.30,-.93,.22),foreR=(.62,-.45,.65),handR=(.75,-.45,.5))   # 배 앞에 모은 두 손
def rmp(K,t):return pchip(K,t)
def snake(K,t):z=sn(K,t);return dict(snake=z[0],snk2=z[1],snk3=z[2])
_G0=edit(P0,hip=(0,.05,-.02),che=(4,-6,0),hea=(0,-4,0),d=_FOLD)
_BW=lambda q=1.,h=0.:edit(_G0,hip=(0,-.03*q,-.16*q),pel=(-2*q,30*q,0),che=(-4*q,34*q,0),hea=(0,4*q+h,0),d={**_FOLD,'armL':(.30,-.80,.52),'armR':(-.30,-.80,.52)})
_GK=[(0,P0),(.34,_G0),(.52,edit(_G0,che=(0,-3,0))),(.90,_BW(1.04)),(1.04,_BW(.97)),(1.40,_BW(1.)),(1.76,_BW(1.01,2)),(2.06,_BW(.97,-34)),(2.42,_BW(.95,-38)),(2.60,_BW(.6,-26))]
_GQ=Keys(_GK)
_GW=[(2.42,.34),(2.72,.58),(2.98,.74),(3.025,.785),(3.10,.86),(3.19,.93),(3.46,1.12),(3.80,1.24),(4.06,1.38),(4.48,1.78),(5.0,1.88)]
def greet(t,v):
    if t<2.40:p=_GQ.at(t);e=snake([(0,(0,0,0)),(.52,(-6,-4,4)),(.90,(30,-6,-20)),(1.2,(62,20,-52)),(1.8,(72,26,-66)),(2.4,(70,30,-70)),(3,(70,30,-70))],t);return p,e
    u=pchip(_GW,t);q,e=atk1(u,'S');k=ease(t,2.40,2.80);z=dict(snake=70,snk2=30,snk3=-70);return mixp(_GQ.at(t),q,k),{n:np.array([z[n]*(1-k)+np.ravel(e[n])[0]*k]) for n in z}
def bite_at(W):
    """공격 하나의 물기(원화 바꿔 끼우기)를 다른 시각표 W=[(이 동작의 초, 공격의 초)] 로"""
    return lambda F,v,u,t,o:bite(F,v,u,pchip(W,t),o)
# 65%: 두 손으로 번갈아 할퀴고, 두 팔로 몸을 감싸 웅크렸다가 뱀을 길게 내쏜다
_F1=Take('02_05',14,60,[(0,22),(.30,28),(.60,31),(.68,33),(.74,41),(.82,43),(1.0,46)],face=0,root=28)
_F2=Take('02_05',14,60,[(.80,24),(1.0,29),(1.16,31),(1.20,33),(1.26,41),(1.34,43),(1.6,45)],face=0,root=28,mir=True)
_HG=edit(P0,hip=(.02,-.30,-.10),pel=(8,16,0),che=(10,28,0),hea=(-6,-6,0),d=dict(armR=(.05,-.75,.65),foreR=(.80,.10,.35),handR=(.75,.45,.1),armL=(-.05,-.75,.65),foreL=(-.80,.15,.35),handL=(-.75,.5,.1)))
_FW=[(1.80,.36),(2.40,.60),(2.50,.74),(2.545,.785),(2.62,.86),(2.71,.93),(3.0,1.12),(3.55,1.24),(3.90,1.38),(4.35,1.78),(5.0,1.88)]
def _claw(p,x):return edit(lunge(p,1.,fz=.0,hz=.05,hy=-.06),d={})
def form1(t,v):
    S=[(0,(0,0,0)),(.5,(24,14,-14)),(.74,(-10,-10,12)),(1.1,(22,14,-14)),(1.26,(-10,-10,12)),(1.9,(48,34,-60)),(2.4,(54,38,-66)),(2.62,(0,0,0)),(3.9,(0,0,0)),(5,(0,0,0))]
    a=step(P0,_F1.at(t),t,0.,.30,first='R');b=_F2.at(t);p=mixp(a,b,ease(t,.86,1.06));p=mixp(p,edit(_HG,hip=(0,.012*math.sin(t*3.2),0),che=(0,1.6*math.sin(t*3.2-.6),0)),ease(t,1.50,1.88))
    e=snake(S,t)
    if t>2.40:
        q,e2=atk1(pchip(_FW,t),'S');k=ease(t,2.40,2.54);p=mixp(p,q,k)
        if t>2.62:e=e2
    return p,e
# 30%: 뛰어올라 두 손으로 바닥을 짚고, 일어서며 뱀이 두 번 문다
_JP=edit(P0,hip=(0,-.30,-.06),pel=(0,18,0),che=(6,20,0),hea=(0,-22,0),d=dict(armR=(-.3,-.55,-.75),foreR=(-.2,-.75,-.6),handR=(-.1,-.7,-.7),armL=(.3,-.55,-.75),foreL=(.2,-.75,-.6),handL=(.1,-.7,-.7)))
_UP=lambda y,q=0.:edit(P0,hip=(0,y+.10,.02),pel=(0,-6,0),che=(0,-16-q,0),hea=(0,8,0),anR=(.03,y+.02,-.14),anL=(-.03,y+.10,.10),d=dict(armR=(-.35,.90,-.10),foreR=(.05,.95,-.45),handR=(.05,.8,-.6),armL=(.35,.90,-.05),foreL=(-.05,.95,-.40),handL=(-.05,.8,-.6)),piR=-38,piL=-26)
_PT=lambda y=0.,c=0.,h=0.:edit(P0,hip=(0,-.46+y,.06),pel=(0,34,0),che=(0,40+c,0),hea=(0,-34+h,0),anR=(-.05,.05,-.30),anL=(.05,0,.10),d=dict(armR=(-.22,-.96,.18),foreR=(-.02,-.99,.14),handR=(0,-.5,.86),armL=(.22,-.96,.22),foreL=(.02,-.99,.16),handL=(0,-.5,.86)),piR=-44,piL=0)
_XK=[(0,P0),(.34,_JP),(.62,edit(_JP,hip=(0,-.05,0),che=(0,4,0))),(.86,_UP(.12)),(1.06,_UP(.36)),(1.26,_UP(.44,3)),(1.46,_UP(.40,6)),(1.66,_PT(-.03,5)),(1.76,_PT(-.06,8,4)),(1.96,_PT(.0,0,0)),(2.20,_PT(.03,-8,-6)),(2.40,_PT(.05,-14,-8))]
_XQ=Keys(_XK)
_XW=[(2.20,.50),(2.40,.72),(2.445,.785),(2.52,.86),(2.60,.93),(2.72,1.02)]
def _xu(t):   # 두 번째 물기: 뒤로 뺐다가 다시
    return pchip([(2.72,1.02),(2.95,.80),(3.10,.79),(3.20,.86),(3.30,.93),(3.70,1.12),(4.0,1.24),(4.22,1.38),(4.66,1.78),(5.3,1.88)],t) if t>2.72 else pchip(_XW,t)
def form2(t,v):
    if t<2.24:return _XQ.at(t),snake([(0,(0,0,0)),(.6,(26,16,-16)),(1.0,(-14,-14,10)),(1.46,(30,24,-10)),(1.66,(-18,-22,18)),(1.95,(40,22,-50)),(2.24,(60,30,-66)),(3,(60,30,-66))],t)
    q,e=atk1(_xu(t),'S');k=ease(t,2.24,2.44);z=dict(snake=60,snk2=30,snk3=-66);return mixp(_XQ.at(t),q,k),{n:np.array([z[n]*(1-k)+np.ravel(e[n])[0]*k]) for n in z}
# 기믹이 풀림: 휘청이다 한 무릎을 꿇고 숨을 몰아쉰다
_KN=lambda y=0.,c=0.,h=0.:edit(P0,hip=(-.02,-.50+y,-.02),pel=(8,8,0),che=(6,26+c,0),hea=(0,14+h,0),anR=(.03,.10,-.42),anL=(0,0,.20),d=dict(armR=(-.34,-.90,.25),foreR=(-.10,-.95,.28),handR=(0,-.9,.4),armL=(.34,-.66,.66),foreL=(-.42,-.50,.72),handL=(-.5,-.75,.4)),piR=-62,piL=0,knR=(-.1,-.93,.35),skR=(0,-.10,-1))
_NK=[(0,P0),(.10,_H1),(.28,edit(_H1,hip=(.03,-.02,-.05),che=(8,-5,-6),anR=(0,0,-.20))),(.56,edit(_KN(.24,-14,-8),hip=(0,0,0))),(.84,_KN(-.05,7,8)),(.98,_KN(.015,-2,-3)),(1.18,_KN(-.008,1,2)),(1.55,_KN()),(2.05,_KN(.022,-5,-7)),(2.55,_KN(-.006,1,2)),(3.05,_KN(.022,-5,-6)),(3.55,_KN()),(3.75,_KN(-.03,6,5)),(4.06,edit(P0,hip=(0,-.22,.02),pel=(0,10,0),che=(0,16,0),hea=(0,6,0),anR=(0,0,-.20),anL=(0,0,.14))),(4.44,edit(P0,hip=(0,-.03,0),che=(0,4,0),hea=(0,-3,0))),(4.75,P0),(5.15,P0)]
_NQ=Keys(_NK)
def kneel(t,v):return feet_step([k for k in _NK if not .5<k[0]<4.],_NQ.at(t),t) if not .5<t<4. else _NQ.at(t),snake([(0,(0,0,0)),(.12,(-20,-16,18)),(.5,(20,10,-10)),(.9,(-52,-20,24)),(1.1,(-44,-14,14)),(1.55,(-48,-17,18)),(2.55,(-46,-14,12)),(3.55,(-48,-17,18)),(4.3,(-10,0,0)),(4.8,(4,3,-3)),(5.15,(0,0,0))],t)
_sg=lambda *T:(lambda v:[(0,'S'),(T[0],'SA'),(T[1],'S')])
SOLO3=dict(greet=clip(5.0,greet,_sg(3.025,4.06),dict(snap=3.0,marks=dict(bow=.86,rise=1.4,look=2.0,bite=3.10),quake=[[3.10,.012]]),wp=bite_at(_GW)),
 form1=clip(5.0,form1,_sg(2.545,3.90),dict(hit=2.62,snap=2.5,marks=dict(claw=.74,claw2=1.26,coil=1.9,bite=2.62),quake=[[.74,.007],[1.26,.009],[2.62,.032]],heat=[[0,0],[1.5,.2],[2.4,.9],[2.62,1],[3.5,.4],[4.0,0],[5.0,0]]),wp=bite_at([(0,0),(1.79,.36),*_FW[1:]])),
 form2=clip(5.3,form2,_sg(2.445,4.22),dict(hit=1.66,snap=1.54,marks=dict(rise=.8,plant=1.66,bite=2.52,bite2=3.20),quake=[[1.66,.034],[2.52,.010],[3.20,.022]],heat=[[0,0],[.7,.4],[1.5,1],[1.66,1],[3.20,1],[3.9,.4],[4.5,0],[5.3,0]]),wp=lambda F,v,u,t,o:bite(F,v,u,_xu(t) if t>2.2 else 0.,o)),
 kneel=clip(5.15,kneel,None,dict(loopAt=[1.55,3.55],marks=dict(stagger=.28,drop=.84),quake=[[.84,.012]])))
