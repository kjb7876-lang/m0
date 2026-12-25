"""백색 사수 동작. 감정을 지운 저격수: 몸은 곧고 총은 흔들리지 않는다. 움직이는 것은 외투 자락과 붉은 실뿐이다가, 쏘는 순간에만 온몸이 밀린다.
총 길: gx, gy = 총 관절을 가슴에 붙은 제자리에서 옮긴 거리(m), gA 총열이 가리키는 각도(도), gY 보는 쪽(-)·먼 쪽(+)으로 돌린 각도. 두 손은 늘 총을 따라간다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
from hum import *
from paths953 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
HIT=.86;REL=.98
VIS=dict(S=[1,8],A=[2],F=[3],B=[4],FA=[10],BA=[11]);FL=dict(A=[2,5],FA=[10,6],BA=[11,7])      # FA·BA: 앞·뒤로 겨눈 총(줄여 그린 총)
Z0={k:0 for k in ['x','y','zz','hips','spine','chest','neck','head','paR','paL','sk','skd','gx','gy','gY','flipR']}
F0=dict(footR=(0,0,0,0),footL=(0,0,0,0))
class GK(Kin):
    """총은 온 세상 기준의 자리와 각도로 놓고, zz 는 엉덩이를 보는 쪽으로 옮긴 거리. comp: 겹마다 깊이가 달라 위로 올려 둔 만큼이 뼈와 함께 돌아 관절에서 벌어지는 것을 바로잡는다(구울 때만)"""
    comp=False;b9=None
    def solve(s,v,c):
        z=float(np.ravel(c.get('zz',0.))[0]);Lq,Lp,W,P=super().solve(v,c)
        if z:
            Lp['hips']=Lp['hips']+W['root'].T@np.array([0,0,z])
            for n in s.bn:
                if n!='root':P[n]=P[n]+np.array([0,0,z])
        g=c.get('gun')
        if g is not None:
            G=Ry(g[3])@Rz(g[2]-s.g0);W['wpn']=G;P['wpn']=np.array([g[0],g[1],g[4]]);Lq['wpn']=W['handR'].T@G;Lp['wpn']=W['handR'].T@(P['wpn']-P['handR'])
            if 'muz' in Lp:W['muz']=G@Lq['muz'];P['muz']=P['wpn']+G@Lp['muz']
        if s.comp:
            s.b9=s.b9 or {};z9=s.C.zl.get(v,{})
            if v not in s.b9:s.b9[v]={n:zang(x) for n,x in Kin.solve(s,v,{})[2].items()}
            P2=dict(P)
            for n,z in z9.items():
                if n in P:th=zang(W[n])-s.b9[v][n];l=z*math.tan(math.radians(18));P2[n]=P[n]+np.array([l*S_(th),l*(1-C_(th)),0.])
            for n in s.bn:
                q=s.R.P[n]
                if q is not None:Lp[n]=W[q].T@(P2[n]-P2[q])
            P=P2
        return Lq,Lp,W,P
class GH(Hum):
    def __init__(s,K,sag):
        super().__init__(K,sag);J,T=K.R.J['wpn'],K.R.T['wpn'];s.g0=math.atan2(T[1]-J[1],T[0]-J[0]);K.g0=deg(s.g0);s.gap=[0,0]
    def chain(s,v,c,k,tgt,rot=0.,w=1.,W=None,P=None):
        super().chain(v,c,k,tgt,rot,w,W,P)
        if k[0]=='a' and float(np.ravel(c.get('f'+k[1],0.))[0])>.5:      # 팔꿈치를 반대쪽으로: 머리 위로 치켜들 때 두 팔이 얼굴을 가로지르지 않고 머리를 감싼다
            a,b,e,l1,f1,l2,f2=s.b[v][k];B=s.K.base[v];pa=s.K.R.P[a];W0,P0=s.base(v);D=P0[e][:2]+np.asarray(tgt,float)[:2]-P[a][:2];q=math.atan2(D[1],D[0]);tp=zang(W[pa]);d1=rad(float(c[a][0]))+tp+B[a][0]+f1;d2=d1-f1+rad(float(c[b][0]))+B[b][0]+f2;te=d2-f2+rad(float(c[e][0]))+B[e][0];d1,d2=2*q-d1,2*q-d2;t1=d1-f1;t2=d2-f2
            for n,x in ((a,t1-tp-B[a][0]),(b,t2-t1-B[b][0]),(e,te-t2-B[e][0])):c[n]=np.r_[deg(wrap(x)),c[n][1:]]
    def b0(s,v):W0,P0=s.base(v);return deg(zang(W0['wpn'])+s.g0)
    def legs(s,v,c):
        k9=s.K.comp;s.K.comp=False;o=s.legs_(v,c);s.K.comp=k9;return o
    def legs_(s,v,c):
        z=float(np.ravel(c.get('zz',0.))[0])
        if z and v in s.sag:
            for n in('footR','footL'):f=np.r_[c.get(n,np.zeros(4)),np.zeros(4)][:4];f[3]-=s.sag[v]*z;c[n]=f
        c=dict(c);e=np.r_[np.ravel(c.pop('skd',0.)),np.zeros(3)][:3];c['skf']=np.r_[np.ravel(c.get('sk',0.)),np.zeros(3)][:3]*np.array([1 if v in 'SA' else -1,1,1])+e      # 왼 자락은 앞·뒤에서 거울로 벌어진다
        c=super().legs(v,c)
        if v in s.sag:      # 앞·뒤 모습에서 가슴이 숙거나 젖혀져도 팔과 어깨 덮개는 화면에 나란히: 깊이가 다른 겹이 관절에서 벌어지지 않는다
            W9=s.K.solve(v,c)[2]['chest'];r9=-deg(math.atan2(W9[2,1],W9[2,2]))
            for n,w9 in (('armR',1.),('armL',1.),('paR',.85),('paL',.85),*((('neck',.9),) if v[0]=='F' else ())):q9=np.r_[np.ravel(c.get(n,0.)),np.zeros(3)][:3];q9[2]+=r9*w9;c[n]=q9
        g=float(np.ravel(c.pop('gA',[s.b0(v)]))[0]);dx,dy,gy,gz=(float(np.ravel(c.pop(n,0.))[0]) for n in('gx','gy','gY','gz'));W0,P0=s.base(v);b0=s.b0(v);r=g-b0
        _,_,W,P=s.K.solve(v,c);L=W0['chest'].T@(P0['wpn']-P0['chest'])+W0['chest'].T@np.array([dx,dy,0.]);h=P['chest']+W['chest']@L;h[2]+=gz      # 총의 제자리는 가슴에 붙어 있다
        G=Ry(gy)@Rz(r);c['gun']=np.array([h[0],h[1],g,gy,h[2]]);q=G@np.r_[(P0['handR']-P0['wpn'])[:2],0];tR=(h+q)[:2]-P0['handR'][:2];s.chain(v,c,'aR',tR,r,1.,W,P)
        _,_,W1,P1=s.K.solve(v,c);d=P1['handR'][:2]-P0['handR'][:2]-tR;h[:2]+=d;c['gun'][:2]=h[:2];s.slip=float(np.hypot(*d))      # 팔이 못 닿는 자리면 총이 손을 따라온다
        q0=np.r_[(P0['handL']-P0['wpn'])[:2],0];a,b_,e=s.b[v]['aL'][:3];ln=(s.b[v]['aL'][3]+s.b[v]['aL'][5])*.995;S9=P['armL'][:2]
        for k in np.arange(1.,.30,-.02):      # 왼손이 못 닿으면 총열을 따라 몸 쪽으로 미끄러져 쥔다
            tL=(h+G@(q0*k))[:2]
            if np.hypot(*(tL-S9))<=ln:break
        tL=tL-P0['handL'][:2];wl=float(np.ravel(c.pop('gL',1.))[0]);s.chain(v,c,'aL',tL,r,wl,W,P)
        _,_,W,P=s.K.solve(v,c);s.gap=[float(np.hypot(*(P['handR'][:2]-(h+q)[:2]))),float(np.hypot(*(P['handL'][:2]-P0['handL'][:2]-tL)))*wl];return c
    def gun(s,v,d):return s.legs(v,add(d,WB.get(v,{})))['gun']
    def match(s,v,d,g):
        """몸 열쇠 d 에서 총이 온 세상 자리 g 에 오게 하는 총 열쇠"""
        d={k:x for k,x in d.items() if k not in('gx','gy','gA','gY')};c=Hum.legs(s,v,add(d,WB.get(v,{})));_,_,W,P=s.K.solve(v,c);W0,P0=s.base(v);L=W['chest'].T@(np.array([g[0],g[1],g[4]])-P['chest']);q=W0['chest']@L-(P0['wpn']-P0['chest']);return dict(gx=float(q[0]),gy=float(q[1]),gA=float(g[2]),gY=float(g[3]))
# 원화의 넓은 디딤을 서 있을 때는 어깨너비로 모은다
WS=(.04,-.02)      # 서 있을 때의 발 벌림을 원화에 가깝게: 공격 열쇠는 (.19, -.09) 에서 잡았으므로 그 차이를 play 가 공격 동안만 되돌린다
WB=dict(S=dict(footR=(WS[0],0,0,0),footL=(WS[1],0,0,0)),A=dict(footR=(.09,0,0,0),footL=(-.02,0,0,0)))
def even(K):
    """한 묶음의 열쇠마다 이름과 값의 개수를 맞춘다"""
    if not K:return K
    n={}
    for _,d in K:
        for k,x in d.items():n[k]=max(n.get(k,1),np.size(x))
    return [(t,{k:tuple(np.r_[np.ravel(d[k]),np.zeros(n[k]-np.size(d[k]))]) if k in d else (0.,)*n[k] for k in n}) for t,d in K]
def lay(t0,t1,t2,t3,a,b):
    """무릎 꿇은 동안(t1~t2) 두 자락 사슬의 마디를 더 굽힌다: 끝이 바닥 밑으로 내려가지 않고 바닥에 눕는다"""
    return {k:[[t0,0,0,0],[t1,*q],[t2,*q],[t3,0,0,0]] for k,q in ((0,a),(1,b))}
def play(H,segs,parts,extra=None):
    T=parts[-1][-1][0]
    def ex(t,i):
        o=dict(extra(t,i)) if extra else {}
        if segs[i][1]=='S' and T>1.:u=smooth((t-.03)/.2)*(1-(smooth((t-T+.36)/.34) if T<2.9 else 0.));o['footR']=np.array([(.19-WS[0])*u,.16*float(np.ravel(u)[0])*(1-float(np.ravel(u)[0])),0,0]);o['footL']=np.array([(-.09-WS[1])*u,0,0,0])
        return o
    return clip(H,segs,None,[even(p) for p in parts],WB,ex)
GA=dict(S=-43.7,A=.8,F=-43.7,B=-43.7,FA=-75,BA=40);R0={v:{**Z0,**F0,'gA':a,**({'gY':-22} if v=='F' else {'gY':16} if v=='B' else {})} for v,a in GA.items()}
def ks(v,t,**d):return (t,{**R0[v],**d})
# ================= 서 있기: 6초 고리. 숨은 얕고, 고개만 표적을 찾아 느리게 돈다 =================
TI=6.
def idle(H,v):
    s=1. if v=='S' else .6
    def f(t,i):
        a=PI2*t/TI;b=2*a
        c=dict(y=-.012+.006*S_(b-1.2),x=.006*S_(a),hips=.3*S_(a-.2)*s,spine=.5*S_(b-1.5)*s,chest=.9*S_(b-1.9)*s,neck=-.4*S_(b-2.1),head=1.8*S_(a-1.3)-.5*S_(b-2.3),paR=1.3*S_(b-2.2),paL=1.2*S_(b-2.2),gx=.004*S_(a-1.),gy=.006*S_(b-2.),gA=R0[v]['gA']+1.4*S_(b-2.4)+1.0*S_(a-1.8),gY=R0[v]['gY'],sk=.7*S_(a-1.))
        return H.legs(v,add(c,WB.get(v,{})))
    return f
# ================= 걷기: 군인의 곧은 걸음. 상체와 총은 흔들리지 않고 자락만 끌린다 =================
TW,VW=1.02,1.24
def walk9(H,v):
    side=v=='S';A=VW*.86*TW*.6/2 if side else VW*TW*.6/2*.86;up=dict(cR=.36,cL=-.27,yR=0.,yL=0.) if side else {};w=walk(H,v,TW,A,side,.13 if side else .25,.022 if side else .040,.8 if side else 1.4,up)
    def f(t,i):
        a=PI2*t/TW;b=2*a;c=w(t,i)
        q=dict(hips=(-2+1.*S_(b-.9)) if side else 3.2*S_(a-.3),spine=-1 if side else -2.*S_(a-.3),chest=(-2.5-1.2*S_(b-1.5)) if side else -4.4*S_(a-.6),neck=1 if side else 0,head=(3+1.*S_(b-1.9)) if side else 2.8*S_(a-1.),paR=2.4*S_(b-1.8),paL=2.2*S_(b-1.8),
            gx=.012*S_(a-.4) if side else .02*S_(a-.5),gy=.010*S_(b-1.6),gA=R0[v]['gA']+(2+2.2*S_(b-1.7)) if side else R0[v]['gA']+3.*S_(a-.8)+2.*S_(b-1.6),gY=R0[v]['gY'],sk=(-4+2.6*S_(b-1.2)) if side else 2.2*S_(a-.8))
        return H.legs(v,add(c,q))
    return f
def ab(H,v,t,px,py,g,gY=None,**d):
    """총 관절을 온 세상 자리 (x, y) 에 두는 열쇠"""
    d={**R0[v],**d};gY=R0[v]['gY'] if gY is None else gY;d.update(H.match(v,d,(px,py,g,gY,0.)));return (t,d)
def to(H,v,t,g,**d):
    """앞(뒤) 원화가 남긴 총 자리 g 에서 이어받는 열쇠"""
    d={**R0[v],**d};d.update(H.match(v,d,g));return (t,d)
def fire(v,t,T1,out,w=.07):
    """겨눈 원화의 구간: 쏘는 순간만 총구 불빛 묶음을 함께 켠다"""
    return [(T1,v,VIS[v]),(t-.005,v,FL[v]),(t+w,v,VIS[v])]
def bk(d,b):
    """영웅은 코앞의 허리 높이에 있다: 몸과 두 발을 b 만큼 물려 무릎이 영웅을 가리지 않고 총 끝이 영웅에게 닿게 한다"""
    f=lambda q:(q[0]-b,*q[1:]);return {**d,'x':d.get('x',0.)-b,'footL':f(d.get('footL',(0,0,0,0))),'footR':f(d.get('footR',(0,0,0,0)))}
def stay(r,t0,dt=.035):
    """쏘는 순간의 겨눔을 dt 초 더 붙들고 그다음에 밀린다: 총구 불빛이 영웅에게 닿은 채로 한두 칸 보인다"""
    o=[]
    for t,d in r:
        o.append((t+dt*max(0.,1-(t-t0-.04)/.25) if t>t0 else t,d))
        if t==t0:o.append((t+dt,d))
    return o
# ================= ① 조준 사격: 총을 어깨에 붙이고 숨을 멈춘다. 쏘는 순간 어깨가 뒤로 밀린다 =================
def atk1(H,v):
    if v=='S':
        # 영웅은 코앞의 허리 높이에 있다: 한 발 물러서며 총구를 내려 영웅 머리에 겨눈다(물러선 거리 BK)
        T=1.74;t1=.25;out=1.34;BK=.54;A=lambda t,**d:ks('A',t,**bk(d,BK))
        r=[A(t1,x=-.02,y=-.03,hips=0,chest=0,head=-6,gx=-.09,gy=-.13,gA=-38,sk=2,footL=(-.10,.05,5,0),footR=(.126,0,0,0)),
           A(.35,x=.02,y=-.02,hips=-1,spine=-1,chest=-3,head=-8,gx=.0,gy=.02,gA=-31,sk=3,footL=(.02,.01,1,0),footR=(.05,.03,0,0)),A(.45,x=.05,y=-.055,hips=-3,spine=-3,chest=-7,head=-7,gA=-41,sk=1,footL=(.04,0,0,0)),A(.60,x=.065,y=-.06,hips=-3.5,spine=-3,chest=-8,head=-8,gA=-40,footL=(.04,0,0,0)),
           A(.80,x=.08,y=-.065,hips=-4,spine=-3,chest=-8.5,head=-8.5,gA=-40.4,footL=(.04,0,0,0)),A(HIT,x=.15,y=-.09,hips=-6,spine=-5,chest=-10,head=-5,gx=.01,gA=-41.5,sk=-2,footL=(.04,0,0,0)),
           A(.90,x=.06,y=-.03,hips=3,spine=1,chest=1,neck=2,head=2,gx=-.07,gy=.015,gA=-28,paR=9,paL=5,sk=6,footL=(.04,0,0,0)),A(.965,x=.01,y=-.03,hips=5,spine=2,chest=4,neck=1,head=0,gx=-.06,gy=.02,gA=-23,paR=11,paL=6,sk=7,footL=(.04,.0,4,0)),
           A(1.09,x=.04,y=-.045,hips=0,spine=-1,chest=-3,head=-6,gx=-.02,gA=-36,paR=2,sk=2,footL=(.04,0,0,0)),A(1.19,x=.05,y=-.055,hips=-3,spine=-2,chest=-7,head=-7,gA=-42,sk=0,footL=(.04,0,0,0)),
           A(out,x=.02,y=-.03,hips=-1,chest=0,head=-5,gx=-.09,gy=-.13,gA=-40,sk=1,footL=(-.02,.03,3,0))]
        a=[ks('S',0),ks('S',.10,x=-.09,y=-.055,hips=-1,chest=-2,head=1,gA=-49,gx=-.01,sk=-1,footL=(-.06,.04,4,0)),to(H,'S',t1,H.gun('A',r[0][1]),x=.046-BK,y=-.03,hips=0,chest=0,head=-6,sk=2,footL=(.098-BK,.05,5,0),footR=(-.05-BK,0,0,0))]
        c=[to(H,'S',out,H.gun('A',r[-1][1]),x=.086-BK,y=-.03,hips=-1,chest=0,head=-5,sk=1,footL=(.178-BK,.03,3,0),footR=(-.176-BK,0,0,0)),ks('S',out+.20,x=.01-BK*.4,y=-.035,hips=-1,chest=-2,head=0,gA=-48,gy=-.01,sk=-1,footL=(.05-BK*.3,.04,3,0),footR=(-.12-BK*.35,.03,3,0)),ks('S',T)]
        r=stay(r,HIT);segs=[(0,'S',VIS['S']),*fire('A',HIT,t1,out),(out,'S',VIS['S'])];return T,segs,play(H,segs,[a,r,r,r,c]),dict(snap=.80,hit=HIT)
    T=1.74;F=v=='F';w='FA' if F else 'BA';t1=.25;out=1.38;K=lambda t,px,py,g,gY=None,**d:ab(H,v,t,px,py,g,gY,**d);G=lambda t,px,py,g,**d:ab(H,w,t,px,py,g,0,**d)
    L=lambda a,y=0:(0,y,0,a)
    if F:
        b1=dict(y=-.02,zz=.02,chest=(2,0,0),head=(2,0,0),paR=5,paL=2,footL=L(.10,.05));bo=dict(y=-.035,zz=.03,chest=(1,0,0),head=(1,0,-1),paR=1,footL=L(.10,.04))
        a=[ks(v,0),K(.10,.05,1.11,-51,-20,y=-.055,chest=-1,head=2),K(t1,-.03,1.30,-42,-54,**b1)]
        r=[G(t1,-.03,1.30,-56,**b1),G(.36,-.085,1.385,-66,y=-.02,zz=.05,chest=(3,0,0),head=(7,0,2),paR=7,paL=3,footL=L(.18)),G(.46,-.08,1.33,-76,y=-.055,zz=.10,spine=(0,0,3),chest=(1,0,5),head=(7,0,5),paR=4,footL=L(.20)),G(.60,-.08,1.34,-74.4,y=-.05,zz=.10,spine=(0,0,3),chest=(1,0,5),head=(7,0,5),paR=4,footL=L(.20)),
           G(.80,-.08,1.335,-74.8,y=-.055,zz=.12,spine=(0,0,3),chest=(1,0,5),head=(7,0,5),paR=4,footL=L(.20)),G(HIT,-.06,1.27,-75.5,y=-.09,zz=.40,spine=(0,0,6),chest=(-1,0,10),head=(6,0,4),paR=2,sk=-1,footL=L(.24)),G(.90,-.11,1.45,-62,y=-.02,zz=.06,spine=(1,0,-3),chest=(5,0,-7),neck=(1,0,2),head=(9,0,3),paR=12,paL=9,sk=(3,0,-5),footL=L(.24)),
           G(.965,-.12,1.47,-57,y=-.02,zz=.02,spine=(1,0,-4),chest=(6,0,-9),neck=(1,0,2),head=(8,0,3),paR=13,paL=10,sk=(3,0,-6),footL=L(.24)),G(1.09,-.09,1.37,-71,y=-.045,zz=.08,chest=(1,0,1),head=(6,0,2),paR=4,paL=3,footL=L(.22)),G(1.20,-.08,1.33,-76.5,y=-.055,zz=.10,spine=(0,0,3),chest=(1,0,5),head=(6,0,4),paR=3,footL=L(.20)),G(out,-.03,1.27,-58,**bo)]
        c=[K(out,-.03,1.27,-46,-52,**bo),K(1.56,.06,1.14,-47,-22,y=-.035,chest=-1,head=-1,footL=L(0,.02)),ks(v,T)]
    else:
        b1=dict(y=-.02,zz=-.02,chest=(-2,0,0),head=(-2,0,0),paR=-5,paL=2,footL=L(.08,.05));bo=dict(y=-.035,zz=-.03,chest=(-1,0,0),head=(-1,0,1),paR=-1,footL=L(.08,.04))
        a=[ks(v,0),K(.10,.06,1.11,-51,14,y=-.055,chest=1,head=-1),K(t1,.12,1.33,18,36,**b1)]
        r=[G(t1,.12,1.33,24,**b1),G(.36,.16,1.485,49,y=-.02,zz=-.04,chest=(-3,0,0),head=(-8,0,-2),paR=-9,paL=3,footL=L(.14)),G(.46,.155,1.44,38,y=-.055,zz=-.07,spine=(0,0,-3),chest=(-1,0,-5),head=(-8,0,-4),paR=-5,footL=L(.14)),G(.60,.155,1.45,40,y=-.05,zz=-.07,spine=(0,0,-3),chest=(-1,0,-5),head=(-8,0,-4),paR=-5,footL=L(.14)),
           G(.80,.155,1.445,39.5,y=-.055,zz=-.08,spine=(0,0,-3),chest=(-1,0,-5),head=(-8,0,-4),paR=-5,footL=L(.14)),G(HIT,.17,1.45,40,y=-.075,zz=-.30,spine=(0,0,-6),chest=(-2,0,-10),head=(-7,0,-4),paR=-3,sk=1,footL=L(.18)),G(.90,.12,1.51,52,y=-.02,zz=-.05,spine=(1,0,2),chest=(3,0,5),neck=(0,0,1),head=(-3,0,4),paR=-14,paL=9,sk=(-3,0,5),footL=L(.18)),
           G(.965,.11,1.52,56,y=-.02,zz=-.02,spine=(1,0,2),chest=(4,0,7),neck=(0,0,1),head=(-2,0,4),paR=-15,paL=10,sk=(-3,0,6),footL=L(.18)),G(1.09,.145,1.46,43,y=-.045,zz=-.05,chest=(0,0,1),head=(-6,0,0),paR=-6,paL=3,footL=L(.16)),G(1.20,.155,1.44,38,y=-.055,zz=-.06,spine=(0,0,-3),chest=(-1,0,-5),head=(-7,0,-4),paR=-4,footL=L(.14)),G(out,.12,1.27,14,**bo)]
        c=[K(out,.12,1.27,8,34,**bo),K(1.56,.07,1.14,-47,16,y=-.035,chest=1,head=1,footL=L(0,.02)),ks(v,T)]
    r=stay(r,HIT);segs=[(0,v,VIS[v]),*fire(w,HIT,t1,out),(out,v,VIS[v])];return T,segs,play(H,segs,[a,r,r,r,c]),dict(snap=.80,hit=HIT)
# ================= ② 총열 내려치기: 총을 두 손으로 치켜들고 크게 내디디며 총열로 내려친다 =================
def atk2(H,v):
    T=1.86;K=lambda t,px,py,g,gY=None,**d:ab(H,v,t,px,py,g,gY,**d)
    if v=='S':
        B2=.42;K=lambda t,px,py,g,b=1.,**d:ab(H,v,t,px-B2*b,py,g,None,**bk(d,B2*b))      # b: 물러선 정도
        a=[ks(v,0),K(.10,.07,1.10,-54,.15,x=.02,y=-.055,hips=-2,chest=-4,head=2,sk=-1),K(.23,.13,1.36,14,.55,x=-.01,y=-.03,hips=2,spine=1,chest=3,head=-2,paR=5,sk=1,footL=(0,.05,4,0)),K(.37,.03,1.62,90,.95,x=-.06,y=-.01,hips=4,spine=3,chest=6,head=-4,paR=12,paL=8,sk=3,footL=(-.02,.05,6,0)),
           K(.54,-.05,1.70,119,x=-.095,y=-.02,hips=6,spine=4,chest=8,neck=-1,head=-7,paR=16,paL=10,sk=4,footL=(.02,.11,10,0)),K(.70,-.06,1.71,123,x=-.10,y=-.02,hips=6,spine=4,chest=9,neck=-1,head=-8,paR=17,paL=10,sk=4,footL=(.04,.12,10,0)),
           K(.77,.07,1.73,104,x=.03,y=.0,hips=0,spine=0,chest=0,head=-1,paR=14,paL=8,sk=2,footL=(.20,.09,6,0)),K(.815,.28,1.58,48,x=.17,y=-.04,hips=-4,spine=-2,chest=-5,head=1,paR=8,paL=5,sk=2,footL=(.36,.0,0,0)),
           K(HIT,.47,1.15,-26,x=.29,y=-.13,hips=-9,spine=-5,chest=-11,neck=2,head=6,paR=-6,paL=-4,sk=0,footL=(.38,0,0,0),footR=(.02,.01,-14,0)),K(.93,.49,1.02,-39,x=.32,y=-.17,hips=-11,spine=-6,chest=-14,neck=2,head=10,paR=-9,paL=-6,sk=-4,footL=(.38,0,0,0),footR=(.03,.015,-18,0)),
           K(1.12,.48,1.04,-37,x=.30,y=-.155,hips=-10,spine=-5,chest=-12,neck=2,head=8,paR=-5,paL=-3,sk=-2,footL=(.38,0,0,0),footR=(.03,.01,-16,0)),K(1.36,.26,1.17,-42,.75,x=.13,y=-.06,hips=-3,spine=-1,chest=-4,head=1,sk=0,footL=(.22,.05,5,0)),K(1.60,.07,1.145,-48,.2,x=.01,y=-.035,hips=1,chest=1,head=-1,sk=1,footL=(.02,.03,3,0),footR=(0,.03,3,0)),ks(v,T)]
    else:
        w='FA' if v=='F' else 'BA';cs=.80;out=1.34;G=lambda t,px,py,g,**d:ab(H,w,t,px,py,g,0,**d);L=lambda a,y=0:(0,y,0,a)
    if v=='F':
        b1=dict(y=.0,zz=.18,hips=.5,spine=(0,0,2),chest=(1,0,3),head=(0,0,-2),paR=11,paL=7,footL=L(.30,.05));bo=dict(y=-.08,zz=.16,spine=(0,0,4),chest=(-1,0,5),head=(1,0,-2),footL=L(.22,.04))
        a=[ks(v,0),K(.10,.06,1.10,-54,-18,y=-.055,chest=-1,head=2),K(.23,.06,1.36,8,-10,y=-.03,hips=1,chest=2,head=-1,paR=5),K(.37,-.10,1.74,80,0,fR=1,fL=1,y=-.0,hips=2,spine=2,chest=(4,0,-2),head=(-3,0,-2),paR=12,paL=8,sk=1,footL=L(.04,.05)),K(.54,-.16,1.88,108,0,fR=1,fL=1,y=.0,hips=3,spine=(2,0,-2),chest=(5,0,-5),head=(-4,0,-4),paR=16,paL=12,sk=2,footL=L(.10,.12)),
           K(.70,-.17,1.90,113,0,fR=1,fL=1,y=.0,hips=3,spine=(2,0,-2),chest=(5,0,-6),head=(-4,0,-5),paR=17,paL=12,sk=2,footL=L(.12,.13)),K(.77,-.13,1.90,98,0,fR=1,fL=1,y=.01,zz=.08,hips=1,spine=(1,0,0),chest=(2,0,0),head=(-1,0,-2),paR=14,paL=9,footL=L(.24,.08)),K(cs,-.08,1.78,72,0,fR=1,fL=1,**b1)]
        r=[G(cs,-.06,1.74,58,**b1),G(HIT,.01,1.13,-64,y=-.14,zz=.50,spine=(-1,0,10),chest=(-3,0,16),head=(3,0,-6),paR=-6,paL=-4,sk=(-1,0,4),footL=L(.52)),G(.93,.0,.99,-79,y=-.18,zz=.52,spine=(-2,0,12),chest=(-4,0,19),head=(4,0,-8),paR=-9,paL=-6,sk=(-2,0,7),footL=L(.52)),G(1.12,.0,1.02,-76,y=-.16,zz=.50,spine=(-1,0,11),chest=(-3,0,17),head=(3,0,-7),paR=-5,paL=-4,sk=(-1,0,5),footL=L(.52)),G(out,.03,1.14,-56,**bo)]
        c=[K(out,.03,1.14,-46,-46,**bo),K(1.60,.06,1.14,-48,-22,y=-.035,chest=1,head=-1,footL=L(.02,.02)),ks(v,T)]
    elif v=='B':
        b1=dict(y=.0,zz=-.12,hips=-.5,spine=(0,0,-3),chest=(-1,0,-4),head=(0,0,2),paR=-12,paL=7,footL=L(.28,.05));bo=dict(y=-.08,zz=-.16,spine=(0,0,-4),chest=(-1,0,-6),head=(-1,0,2),footL=L(.22,.04))
        a=[ks(v,0),K(.10,.06,1.10,-54,14,y=-.055,chest=1,head=-2),K(.23,.12,1.38,2,10,y=-.03,hips=-1,chest=-2,head=1,paR=-6),K(.37,.12,1.60,58,0,y=-.0,hips=-2,spine=-1,chest=(-3,0,2),head=(3,0,2),paR=-14,paL=8,sk=-1,footL=L(.04,.05)),K(.54,.10,1.68,88,0,y=.0,hips=-2,spine=(-1,0,2),chest=(-4,0,5),head=(4,0,5),paR=-19,paL=12,sk=-2,footL=L(.10,.12)),
           K(.70,.09,1.69,93,0,y=.0,hips=-2,spine=(-1,0,2),chest=(-4,0,6),head=(4,0,6),paR=-20,paL=12,sk=-2,footL=L(.12,.13)),K(.77,.11,1.71,84,0,y=.01,zz=-.06,hips=-1,spine=(0,0,0),chest=(-2,0,0),head=(1,0,2),paR=-16,paL=9,footL=L(.24,.08)),K(cs,.14,1.66,74,0,**b1)]
        r=[G(cs,.14,1.66,70,**b1),G(HIT,.20,1.24,47,y=-.14,zz=-.40,spine=(-1,0,-13),chest=(-3,0,-21),head=(-3,0,5),paR=5,paL=-4,sk=(1,0,-4),footL=L(.38)),G(.93,.21,1.12,38,y=-.18,zz=-.42,spine=(-2,0,-15),chest=(-4,0,-25),head=(-4,0,7),paR=8,paL=-6,sk=(2,0,-7),footL=L(.38)),G(1.12,.205,1.14,40,y=-.16,zz=-.40,spine=(-1,0,-14),chest=(-3,0,-23),head=(-3,0,6),paR=5,paL=-4,sk=(1,0,-5),footL=L(.38)),G(out,.15,1.17,12,**bo)]
        c=[K(out,.15,1.17,-4,34,**bo),K(1.60,.07,1.14,-48,17,y=-.035,chest=-1,head=1,footL=L(.02,.02)),ks(v,T)]
    if v=='S':segs=[(0,v,VIS[v]),(.33,v,[1,9]),(.815,v,VIS[v])];return T,segs,play(H,segs,[a]*3),dict(snap=.72,hit=HIT)      # 치켜든 총은 머리 뒤로 지나가 얼굴을 가리지 않는다
    segs=[(0,v,VIS[v]),(cs,w,VIS[w]),(out,v,VIS[v])];return T,segs,play(H,segs,[a,r,c]),dict(snap=.72,hit=HIT)      # 치켜들 때는 온 총, 내려칠 때는 보는 쪽(먼 쪽)으로 줄어든 총
# ================= ③ 철갑 저격탄: 한쪽 무릎을 꿇고 오래 겨눈다. 총구가 멈춘 뒤 크게 쏘고, 크게 밀린다 =================
def cast(H,v):
    T=2.40;K=lambda t,px,py,g,gY=None,**d:ab(H,v,t,px,py,g,gY,**d)
    if v=='S':
        t1=.27;out=1.74;B3=.52;A=lambda t,**d:ks('A',t,**bk(d,B3));kn=dict(footL=(.24,0,0,0),footR=(-.10,.035,-46,0))
        r=[A(t1,x=-.04,y=-.17,hips=-1,chest=2,head=-3,gx=-.09,gy=-.15,gA=-24,sk=-4,skd=-4,footL=(.02,.05,4,0),footR=(.05,.0,-6,0)),A(.40,x=.06,y=-.44,hips=-2,chest=0,head=-4,gx=.0,gy=.0,gA=-6,sk=-20,skd=-22,**kn),A(.48,x=.08,y=-.515,hips=-3,chest=-5,head=-3,gx=.0,gy=-.01,gA=-17,sk=-38,skd=-40,**kn),A(.58,x=.085,y=-.495,hips=-2,chest=-5,head=-4,gA=-14.5,sk=-36,skd=-38,**kn),
           A(.74,x=.095,y=-.50,hips=-2.5,chest=-5.5,head=-4.5,gA=-14.6,sk=-36,skd=-38,**kn),A(.93,x=.105,y=-.505,hips=-3,chest=-6,head=-5,gA=-14.8,sk=-36,skd=-38,**kn),A(REL,x=.17,y=-.51,hips=-5,spine=-3,chest=-7,head=-3,gx=.01,gA=-15.5,sk=-38,skd=-40,**kn),
           A(1.02,x=.02,y=-.46,hips=6,spine=3,chest=9,neck=3,head=9,gx=-.09,gy=.03,gA=4,paR=14,paL=8,sk=-14,skd=-15,footL=(.24,0,5,0),footR=(-.10,.035,-46,0)),A(1.10,x=-.05,y=-.455,hips=9,spine=5,chest=13,neck=2,head=6,gx=-.08,gy=.045,gA=11,paR=18,paL=10,sk=-8,skd=-9,footL=(.24,.01,9,0),footR=(-.11,.035,-44,0)),
           A(1.28,x=.02,y=-.48,hips=4,spine=2,chest=2,head=-2,gx=-.03,gy=.01,gA=-4,paR=5,paL=3,sk=-20,skd=-22,**kn),A(1.42,x=.06,y=-.505,hips=-1,chest=-5,head=-3,gA=-14,sk=-36,skd=-38,**kn),A(1.54,x=.06,y=-.50,hips=-1,chest=-4,head=-3,gA=-12,sk=-35,skd=-37,**kn),A(out,x=.02,y=-.32,hips=0,chest=2,head=-2,gx=-.09,gy=-.15,gA=-24,sk=-14,skd=-15,footL=(.24,0,0,0),footR=(-.04,.02,-26,0))]
        f=lambda L,R:dict(footL=(L[0]+.198-B3,*L[1:]),footR=(R[0]-.176-B3,*R[1:]))
        a=[ks('S',0),ks('S',.11,**bk(dict(x=.01,y=-.07,hips=-2,chest=-3,head=2,gA=-51,sk=-1,footL=(0,.04,3,0)),B3*.25)),to(H,'S',t1,H.gun('A',r[0][1]),x=.026-B3,y=-.17,hips=-1,chest=2,head=-3,sk=-4,skd=-4,**f((.02,.05,4,0),(.05,.0,-6,0)))]
        c=[to(H,'S',out,H.gun('A',r[-1][1]),x=.086-B3,y=-.32,hips=0,chest=2,head=-2,sk=-14,skd=-15,**f((.24,0,0,0),(-.04,.02,-26,0))),ks('S',1.96,**bk(dict(x=.05,y=-.08,hips=-1,chest=-2,head=1,gA=-50,gy=-.01,sk=-2,footL=(.28,.02,2,0),footR=(-.10,.02,-8,0)),B3*.62)),ks('S',2.16,**bk(dict(x=.0,y=-.03,hips=.5,chest=.5,head=-1,gA=-43,sk=1,footL=(.08,.04,4,0),footR=(0,.03,2,0)),B3*.18)),ks('S',T)]
        r=stay(r,REL,.05);segs=[(0,'S',VIS['S']),*fire('A',REL,t1,out,.075),(out,'S',VIS['S'])];P=[a,r,r,r,c]
        ex=lambda t,i:dict(gA=np.array([.35*S_(t*23)*smooth((t-1.03)/.03)*(1-smooth((t-1.3)/.2))*6])) if 0<i<4 else {}
        return T,segs,play(H,segs,P,ex),dict(snap=.90,hit=REL,bend=lay(.27,.50,1.50,1.92,(0,-9,-24),(0,-9,-24)))
    F=v=='F';w='FA' if F else 'BA';t1=.27;out=1.78;kn=dict(footL=(-.1,0,0,.30),footR=(.3,.03,-30,-.34));Q=lambda t,px,py,g,**d:ab(H,w,t,px,py,g,0,**{**kn,**d});dn=dict(y=-.20,footL=(0,.05,0,.18),footR=(0,.02,-10,-.16));up=dict(y=-.22,footL=(-.02,.02,0,.22),footR=(.06,.03,-13,-.18))
    if F:
        S0=lambda r:-.97*r;b1=dict(zz=.04,chest=2,head=(1,0,-2),paR=4,sk=S0(18),**dn);bo=dict(zz=.03,chest=(1,0,1),head=(2,0,0),paR=1,sk=S0(22),**up)
        a=[ks(v,0),K(.11,.05,1.09,-51,-20,y=-.07,chest=-1,head=2),K(t1,-.05,1.17,-42,-50,**b1)]
        r=[Q(t1,-.05,1.17,-52,**b1),Q(.42,-.085,.94,-54,y=-.46,zz=.02,chest=(2,0,1),head=(6,0,2),paR=5,sk=S0(48)),Q(.52,-.08,.835,-67,y=-.51,zz=.04,spine=(0,0,3),chest=(1,0,5),head=(7,0,5),paR=4,sk=S0(54)),Q(.74,-.08,.847,-64.6,y=-.50,zz=.05,spine=(0,0,3),chest=(1,0,5),head=(7,0,5),paR=4,sk=S0(52)),
           Q(.93,-.08,.84,-65,y=-.505,zz=.06,spine=(0,0,3),chest=(1,0,5),head=(7,0,5),paR=4,sk=S0(52)),Q(REL,-.07,.92,-67,y=-.53,zz=.46,spine=(0,0,8),chest=(-1,0,13),head=(5,0,3),paR=2,sk=S0(54)),Q(1.02,-.13,1.02,-45,y=-.45,zz=-.02,spine=(2,0,-5),chest=(6,0,-11),neck=(1,0,3),head=(10,0,4),paR=15,paL=12,sk=-38),Q(1.10,-.14,1.06,-37,y=-.44,zz=-.06,spine=(2,0,-7),chest=(8,0,-14),neck=(1,0,3),head=(9,0,4),paR=18,paL=14,sk=-35),
           Q(1.28,-.10,.90,-58,y=-.48,zz=.02,chest=(2,0,-1),head=(7,0,1),paR=6,paL=5,sk=S0(48)),Q(1.42,-.08,.83,-67,y=-.51,zz=.05,spine=(0,0,3),chest=(1,0,5),head=(6,0,4),paR=3,sk=S0(53)),Q(1.54,-.08,.843,-65,y=-.50,zz=.05,spine=(0,0,3),chest=(1,0,4),head=(6,0,4),paR=3,sk=S0(52)),Q(out,-.03,1.05,-52,**bo)]
        c=[K(out,-.03,1.05,-43,-50,**bo),K(2.08,.06,1.14,-47,-21,y=-.035,chest=-1,head=-1,footL=(0,.03,0,.04)),ks(v,T)]
    else:
        b1=dict(sk=4,zz=-.04,chest=-2,head=(-2,0,0),paR=-4,**dn);bo=dict(sk=4,zz=-.03,chest=(-1,0,-1),head=(-2,0,0),paR=-1,**up)
        a=[ks(v,0),K(.11,.06,1.09,-51,14,y=-.07,chest=1,head=-1),K(t1,.12,1.18,8,36,**b1)]
        r=[Q(t1,.12,1.18,16,**b1),Q(.42,.16,1.05,50,sk=11,y=-.46,zz=-.02,chest=(-2,0,-1),head=(-8,0,-2),paR=-7),Q(.52,.155,.98,37,sk=12,y=-.51,zz=-.04,spine=(0,0,-3),chest=(-1,0,-5),head=(-8,0,-4),paR=-5),Q(.74,.155,.99,39.5,sk=12,y=-.50,zz=-.05,spine=(0,0,-3),chest=(-1,0,-5),head=(-8,0,-4),paR=-5),
           Q(.93,.155,.985,39,sk=12,y=-.505,zz=-.06,spine=(0,0,-3),chest=(-1,0,-5),head=(-8,0,-4),paR=-5),Q(REL,.17,.99,40,sk=12,y=-.515,zz=-.30,spine=(0,0,-7),chest=(-2,0,-11),head=(-7,0,-3),paR=-3),Q(1.02,.10,1.10,58,y=-.45,zz=.02,spine=(1,0,3),chest=(4,0,7),neck=(0,0,1),head=(-2,0,5),paR=-17,paL=12,sk=10),Q(1.10,.08,1.13,65,y=-.44,zz=.06,spine=(1,0,4),chest=(5,0,9),neck=(0,0,1),head=(-1,0,5),paR=-20,paL=14,sk=9),
           Q(1.28,.13,1.03,47,sk=11,y=-.48,zz=-.02,chest=(0,0,1),head=(-6,0,0),paR=-8,paL=5),Q(1.42,.155,.975,37,sk=12,y=-.51,zz=-.05,spine=(0,0,-3),chest=(-1,0,-5),head=(-7,0,-3),paR=-4),Q(1.54,.155,.985,39,sk=12,y=-.50,zz=-.05,spine=(0,0,-3),chest=(-1,0,-4),head=(-7,0,-3),paR=-4),Q(out,.12,1.07,14,**bo)]
        c=[K(out,.12,1.07,6,34,**bo),K(2.08,.07,1.14,-47,16,y=-.035,chest=1,head=1,footL=(0,.03,0,.04)),ks(v,T)]
    r=stay(r,REL,.05);segs=[(0,v,VIS[v]),*fire(w,REL,t1,out,.075),(out,v,VIS[v])];return T,segs,play(H,segs,[a,r,r,r,c]),dict(snap=.90,hit=REL,bend=lay(.24,.48,1.56,2.0,*(((0,-7,-20),(0,7,20)) if F else ((13,8,16),(-13,-8,-16)))))
# ================= 맞음: 어깨가 꺾이고 총구가 처진다 =================
def hit(H,v):
    T=.62
    if v=='S':a=[ks(v,0),ks(v,.05,x=-.06,y=-.02,hips=4,spine=3,chest=9,neck=2,head=12,gA=-33,gx=-.03,gy=.02,paR=10,paL=8,sk=-3),ks(v,.16,x=-.085,y=-.075,hips=3,spine=1,chest=-3,neck=0,head=-7,gA=-68,gx=-.02,gy=-.05,paR=-6,paL=-5,sk=4),ks(v,.36,x=-.03,y=-.045,hips=-1,spine=-1,chest=-3,head=-2,gA=-46,gy=-.01,paR=2,sk=1),ks(v,T)]
    else:
        q=1 if v=='F' else -1;Y=R0[v]['gY'];a=[ks(v,0),ks(v,.05,x=.05*q,y=-.03,hips=4*q,spine=(3*q,0,-4*q),chest=(9*q,0,-8*q),neck=2*q,head=(11*q,0,4 if q>0 else 7),gA=-32,gY=Y,gy=.02,paR=13*q,paL=12,sk=-4*q),ks(v,.16,x=.07*q,y=-.10,hips=3*q,spine=(0,0,3*q),chest=(-4*q,0,7*q),head=(-7*q,0,4*q),gA=-68,gY=Y,gy=-.05,paR=-8*q,paL=-8,sk=4*q),ks(v,.36,x=.012*q,y=-.045,hips=-q,chest=-1.5*q,head=-2*q,gA=-46,gY=Y,gy=-.01,paR=2*q,paL=2),ks(v,T)]
    segs=[(0,v,VIS[v])];return T,segs,play(H,segs,[a]),{}
# ================= 쓰러짐: 총을 지팡이처럼 짚고 버티다 무릎이 꺾이고, 앞으로 끝까지 쓰러진다. 외투 자락이 바닥에 퍼진다 =================
DB={k:[[.56,0,0,0],[.80,0,-5,-18],[1.50,0,-5,-18],[1.95,0,-6,-24],[3.0,0,-6,-24]] for k in (0,1)}      # 누운 뒤에도 자락 끝을 조금 들어 붉은 실이 바닥 위에 놓이게
def death(H,v):
    T=3.0;SW=.52;K=lambda t,px,py,g,**d:ab(H,"S",t,px,py,g,0,**d)
    b=[K(SW,.45,.965,-77,x=.0,y=-.14,hips=-3,spine=-2,chest=-7,neck=-1,head=-9,paR=3,sk=-1,footL=(.06,0,0,0),footR=(-.04,0,0,0)),K(.72,.51,.90,-71,x=.05,y=-.36,hips=-6,spine=-3,chest=-9,neck=-1,head=-10,paR=6,sk=-14,skd=-12,footL=(.10,0,0,0),footR=(-.16,.02,-28,0)),K(.90,.54,.845,-65,x=.08,y=-.545,hips=-5,spine=-4,chest=-13,neck=-2,head=-20,paR=10,paL=6,sk=-36,skd=-36,footL=(.12,0,0,0),footR=(-.27,.03,-44,0)),
       K(1.04,.54,.855,-65.5,x=.075,y=-.515,hips=-4,spine=-3,chest=-10,neck=-1,head=-13,paR=6,paL=4,sk=-35,skd=-36,footL=(.12,0,0,0),footR=(-.27,.03,-44,0)),K(1.36,.55,.84,-64.5,x=.085,y=-.53,hips=-5,spine=-5,chest=-14,neck=-3,head=-24,paR=9,paL=5,sk=-36,skd=-36,footL=(.12,0,0,0),footR=(-.27,.03,-44,0)),
       K(1.56,.64,.74,-52,x=.15,y=-.57,hips=-18,spine=-8,chest=-16,neck=-3,head=-22,paR=10,paL=6,sk=-37,skd=-30,footL=(.08,.0,-6,0),footR=(-.27,.03,-44,0)),K(1.80,.86,.40,-24,x=.27,y=-.74,hips=-50,spine=-10,chest=-14,neck=0,head=-8,paR=12,paL=8,sk=-44,skd=-14,footL=(-.16,.02,-40,0),footR=(-.30,.02,-52,0)),
       K(1.96,1.0,.115,-2.5,x=.32,y=-.875,hips=-74,spine=-7,chest=-7,neck=2,head=2,paR=-6,paL=-4,sk=-58,skd=-8,footL=(-.42,.0,-66,0),footR=(-.32,.0,-62,0)),K(2.08,1.0,.14,-3.5,x=.32,y=-.855,hips=-72,spine=-6,chest=-5,neck=3,head=7,paR=4,paL=3,sk=-60,skd=-8,footL=(-.42,.0,-66,0),footR=(-.32,.0,-62,0)),K(2.24,1.0,.115,-2.5,x=.32,y=-.875,hips=-74,spine=-7,chest=-7,neck=1,head=0,paR=0,paL=0,sk=-58,skd=-8,footL=(-.42,.0,-66,0),footR=(-.32,.0,-62,0)),
       K(T,1.0,.115,-2.5,x=.32,y=-.88,hips=-74.5,spine=-7,chest=-7,neck=1,head=-1,sk=-58,skd=-8,footL=(-.42,.0,-66,0),footR=(-.32,.0,-62,0))]
    if v=='S':a=[ks(v,0),ks(v,.08,x=-.08,y=-.01,hips=5,spine=4,chest=11,neck=3,head=15,gA=-30,gx=-.03,gy=.03,paR=12,paL=9,sk=-3),K(.30,.16,1.10,-66,x=-.10,y=-.09,hips=4,spine=2,chest=2,head=-3,paR=2,sk=4,footR=(-.08,0,0,0)),b[0]];segs=[(0,'S',VIS['S']),(.30,'S',[1,9])];return T,segs,play(H,segs,[a+b[1:]]*2),dict(bend=DB)      # 짚은 총은 숙인 얼굴 뒤로
    q=1 if v=='F' else -1;Y=R0[v]['gY'];g=H.gun('S',b[0][1]);a=[ks(v,0),ks(v,.08,x=.03*q,y=-.02,hips=3*q,spine=(2*q,0,-5*q),chest=(6*q,0,-9*q),neck=q,head=(9*q,0,4 if q>0 else 8),gA=-31,gY=Y,gy=.03,paR=11*q,paL=10,sk=-2*q),ks(v,.30,x=.03*q,y=-.10,hips=2*q,spine=(0,0,3*q),chest=(-2*q,0,7*q),head=(-4*q,0,5*q),gA=-64,gY=Y*.5,gy=-.03,sk=2*q),to(H,v,SW,g,x=.02,y=-.15,hips=-2,spine=-2,chest=-5,head=-7,sk=0)]
    segs=[(0,v,VIS[v]),(SW,'S',[1,9])];return T,segs,play(H,segs,[a,b]),dict(bend=DB)
bake_=bake
def rep(H,K,n,v,dur,segs,fn):
    """때리는 순간 총구 자리(앞으로 나간 거리), 손과 총 사이가 가장 벌어진 값"""
    g=[0,0];o={};sl=0.
    for k in range(int(round(dur*30))+1):
        t=k/30;i=max(i for i,q in enumerate(segs) if t>=q[0]-1e-6);c=fn(t,i);g=[max(a,b) for a,b in zip(g,H.gap)];sl=max(sl,H.slip)
        if k in(26,29,30):
            _,_,W,P=K.solve(segs[i][1],c);m=P['muz']+W['muz']@(K.R.T['muz']-K.R.J['muz'])*.6;o[k]=tuple(round(float(x),2) for x in (*m,math.hypot(m[0],m[2])))
    print(n,'총구 x y z 거리',o.get(29 if n[:4]=='cast' else 26),'손 벌어짐',[round(x,3) for x in g],'총이 끌려온 거리',round(sl,3))
def all_clips(C):
    def bake(K,*a,**k):
        K.comp=True;o=bake_(K,*a,**k);K.comp=False;return o
    K=GK(C,[]);H=GH(K,dict(F=1,B=-1,FA=1,BA=-1));out={};meta={}
    for v in 'SFB':
        for n,(dur,fn,m) in dict(idle=(TI,idle(H,v),{}),walk=(TW,walk9(H,v),dict(speed=VW))).items():
            c,x=bake(K,dur,[(0,v,VIS[v])],fn,loop=True,fps=15 if n=='idle' else 30,lag=False);out[n+v]=c;meta[n+v]=dict(loop=True,vis=x['vis'],**m)
        for n in ('atk1','atk2','cast','hit','death'):
            if n not in globals():continue
            dur,segs,fn,m=globals()[n](H,v);rep(H,K,n+v,v,dur,segs,fn);c,x=bake(K,dur,segs,fn);out[n+v]=c;meta[n+v]=dict(**m,**x)
    for v in 'SAFB' if os.environ.get('POSE') else '':      # 자세 확인용은 POSE=1 일 때만
        c,x=bake(K,1.,[(0,v,VIS[v])],lambda t,i,v=v:H.legs(v,{**Z0,'gA':H.b0(v),'head':S_(PI2*t)*.4}),loop=True,fps=15,lag=False);out['p'+v+'S']=c;meta['p'+v+'S']=dict(loop=True,vis=x['vis'])
    I=np.array([0,0,0,1.])
    for T,tr in out.values():                               # 안 움직이는 뼈도 값을 넣는다: 앞 동작의 값이 남지 않게
        for n in K.bn:
            if K.R.P[n] is not None and n not in tr:tr[n]=(None,np.tile(I,(len(T),1)))
    return out,meta
