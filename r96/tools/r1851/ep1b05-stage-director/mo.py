"""심장빛 무대감독 동작. 줄에 매달린 인형처럼 움직인다: 몸이 먼저 가고, 등불은 사슬 끝에서 늦게 흔들리며, 머리 위 무대 틀은 가장 늦게 기운다. 허리띠와 옷자락은 게임의 사슬 물리가 맡는다.
① 심장등 던지기: 등불을 몸 뒤로 크게 돌렸다가 던져 사슬이 팽팽해지는 순간 꽂는다  ② 커튼콜 절하기: 두 등불을 머리 위로 치켜들고 멈췄다가 깊이 절하며 앞에 내리친다  ③ 막 올리기: 두 팔을 옆으로 활짝 펴 옷자락을 막처럼 벌리면 등불이 심장처럼 두 번 뛰고 환해진다
등불·사슬·틀은 가슴에 단 뼈지만 자리는 '세상 자리'로 계산해 굽는다(손에서 매달린 흔들이, 머리를 따라가는 용수철). 치켜든 팔 u, 뻗은 팔 x, 앞으로 내민 팔 g 는 한 벌씩만 두고 쓸 때만 크기 1 로 편다."""
import sys,re,os;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/23']
from mot import *
from card import EL,View,R2,wrap
import eng,cv2,types
import numpy as np
VIS=dict(S=[1],SW=[2],SR=[3],SA=[4],F=[5],FW=[6],FW2=[7],B=[8],BW=[9],BW2=[10]);TI=5.6;TW=1.2
LIFT=(.93,1.3);SAT=1.06;SHADE=.72;WINGS=[]
def scale(n):
    if n in('!lan_X','!lad_X'):return .72
    if n=='!chn_X':return .62
    if n in('!frm_X','!tas_X') or n.startswith('head'):return .92
    return .64 if n.startswith(('body','cap')) else .70
CXY=lambda p:np.array([(p[0]-512)/400,(972-p[1])/(400*math.cos(EL))])      # 그림 칸 → m (모든 원화가 같은 자)
NS=5;LK=.0975      # 사슬 토막 수와 한 토막 길이(m)
LPX=720.;_t=math.radians(math.degrees(math.atan2(384.5-368,973-706)))
def _M(p):
    c,s=math.cos(_t),math.sin(_t);x,y=p[0]-376,p[1]-840;return np.array([376+c*x+s*y-76,840-s*x+c*y-80])      # mkx.py 의 등불 세우기와 같은 옮김
RING=_M((384.5,714));TIP=_M((368,973));GLS=np.array([301.6,769.6]);LLEN=(TIP[1]-RING[1])/(LPX*math.cos(EL))
HC=dict(S=(505,337),SW=(533,345),SR=(557,337),SA=(478,356),F=(505,342),FW=(514,332),FW2=(511,332),B=(509,338),BW=(541,320),BW2=(491,320))      # 원화마다 무대 틀의 가운데(머리 둘레)
SH3=dict(u=((598,388),(640,352),(690,303)),x=((520,430),(597,427),(728,428)),g=((470,408),(459,522)))      # 함께 쓰는 팔의 어깨·팔꿈치·손끝(그 원화의 칸)
SK3=dict(u=1.22,x=1.0,g=1.0);SRC3=dict(u='BA',x='SA',g='FA');PN3=dict(u='!armU_BA',x='armL_SA',g='!armF_FA');ZZ=dict(uR=-.07,uL=-.075,xR=.13,xL=-.055,gR=.165,gL=.155)
ZB=dict(R=.30,L=.28);ZL=dict(R=.185,L=.160);HZ=dict(S=(.12,-.05),SW=(.12,-.05),SR=(-.04,-.05),SA=(-.04,.06))      # 등불의 앞뒤 자리와 원화마다 손의 앞뒤 자리(사슬은 손에서 등불로 가며 앞으로 나온다)
def flipx(D,n,p):q=D[n];return (2*q['x0']+q['im'].shape[1]-p[0],p[1])
def rig(b):
    C=b.C;R=C.R;D_=b
    def bone(n,p,q,pa,z=0.):R.add(n,np.r_[p,z],np.r_[q,z],pa)
    b.SHB=[]      # 세상 자리로 굽는 뼈
    piv=CXY((505,337));bone('frm',piv,piv+np.array([0,.34]),'chest',-.105)
    S=J_=b.c.J['S']
    for X in 'RL':
        g=CXY(S['tp'+X]);r=g-np.array([0,.17])
        for n in('ln','ld'):bone(n+X,r,r-np.array([0,LLEN]),'chest',ZB[X])      # 그리는 순서는 쉬는 자세의 z 로만 정해진다: 등불·사슬은 내민 소매(.255)보다 앞(ZB), 움직일 때의 깊이는 ZL
        for i in range(NS):p=r+np.array([0,min(i*LK,.17-LK)]);bone(f'k{X}{i}',p,p+np.array([0,LK]),'chest',ZB[X]-.012)
        for m in 'uxg':
            P=[CXY(p)*SK3[m] for p in SH3[m]]
            if X=='R' and m in 'ug' or X=='L' and m=='g':pass
            fl=(m=='u' and X=='R') or (m=='g' and X=='L');P=[np.array([-p[0],p[1]]) if fl else p for p in P];o=CXY(S['sh'+X])-P[0];P=[p+o for p in P];z=ZZ[m+X]
            bone(m+X+'0',P[0],P[1],'chest',z)
            if len(P)>2:bone(m+X+'1',P[1],P[2],m+X+'0',z)
    for X,x in(('R',405),('L',605)):
        L=[(x,275),(x,343),(x,411)];J9=C.joints('S',L,2);pa='frm'
        for i in range(2):R.add(f't{X}{i}',np.r_[J9[i],-.10],np.r_[J9[i+1],-.10],pa);pa=f't{X}{i}'
        C.pc['t'+X]=[f't{X}0',f't{X}1']
    # 몸 둘레 조각은 원화에서 뜬 것: 붉은 띠 끝, 옷자락 끝, 금빛 술
    b.chip('chA','F',[(277,873),(293,849),(330,838),(349,830),(351,800),(362,806),(358,838),(330,852),(300,858)],.20,0)
    b.chip('chB','B',[(400,905),(430,860),(452,852),(440,900),(418,935),(398,940)],.17,0);b.chip('chC','S',[(424,392),(430,392),(434,420),(418,420)],.10,0);b.chip('chD','F',[(700,890),(735,905),(752,935),(745,936),(722,910),(694,902)],.17,0)
    im,al=sun(b.c);b.at.put('sun',im,al,12)
    old=b.art
    def art(D,*a,**k):
        b.D0=D
        q=D['!lan_X'];x=q['im'].copy().astype(np.float32);g=np.load('/tmp/b2/23/art/glass.npy').astype(np.float32)/255;y0,x0=int(q['y0']),int(q['x0']);h,w=x.shape[:2];g=cv2.GaussianBlur(g,(0,0),3.)[y0:y0+h,x0:x0+w,None]      # 유리: 게임의 바랜 색감을 지나도 호박빛으로 남게 미리 짙게
        x[...,:3]=np.clip(x[...,:3]*(1.06*(1-g)+np.array([1.04,.86,.58],np.float32)*g),0,255);D['!lan_X']={**q,'im':x.astype(q['im'].dtype)}
        return old(D,*a,**k)
    b.art=art
def sun(c):
    """심장 박동의 빛: 원화에 그려진 등불 유리(불꽃과 유리 결)를 그대로 떠서 가장자리만 부드럽게 번지게 한다. 게임 셰이더가 알파 .10~.60 을 0~1 로 펴므로 거꾸로 눌러 담는다"""
    g=np.load('/tmp/b2/23/art/glass.npy').astype(np.float32)/255;a=cv2.cvtColor(cv2.imread('/tmp/b2/23/art/X0.png'),cv2.COLOR_BGR2RGB).astype(np.float32);n=256;c9=slice(717-60,846+61),slice(231-55,370+56);rs=lambda q:cv2.resize(q[c9],(n,n),interpolation=cv2.INTER_AREA);m=rs(g);t=rs(a);G=lambda q,k:cv2.GaussianBlur(q,(0,0),k)
    yy,xx=np.mgrid[0:n,0:n];r=np.hypot(xx-n/2,yy-n/2)/(n/2);L=t@np.array([.30,.59,.11],np.float32)/255;f=lambda q,k:G(q*m,k)/np.maximum(G(m,k),.02);l9=np.clip((f(L,1.6)-.34)/.55,0,1);H=G(m,7.);W=np.clip(G(m,24.)*1.5,0,1)
    s_=np.clip(H*(.30+.66*l9**1.1)+.30*W*(1-.55*H),0,1)*np.clip((1-r)/.30,0,1);A=.10+.50*(.5-np.sin(np.arcsin(np.clip(1-2*s_,-1,1))/3));A=np.where(s_<.012,0,A);k=np.clip(l9*H,0,1)[...,None]
    return np.array([172,18,0],np.float32)*(1-k)+np.array([216,54,0],np.float32)*k,A.astype(np.float32)
def plates(b):
    C=b.C;R=C.R;D=b.D0;REC=[];A=b.c.ART
    def mount(n,name,bn,pts,z,px,flip=False,tint=1.,gs=18,slot=0,W=None,**k):
        w=f'sh_{name}';C.V[w]=View(px,512,972);C.pt[w]={}
        if flip:pts=[flipx(D,n,p) for p in pts]
        C.paint(w,**{q:(pts[i],pts[i+1]) for i,q in enumerate(bn)});X_=[];k0=len(C.M.TI);i0=C.M.n
        def zs(X):X_.append(X.copy());return np.full(len(X),float(z))
        C.plate(n,w,slot,0.,{bn[0]:1} if len(bn)==1 else list(bn),gs=gs,name=name,flip=flip,tint=tint,zs=zs,lift=False,**{**dict(p=5,rel=2,eps=8),**k});return k0,(i0,C.M.n),X_[0]
    f=mount('!frm_X','frm',['frm'],[(512,345),(512,215)],-.105,400,gs=16)
    for X in 'RL':
        w=f'sh_t{X}';C.V[w]=View(400,512,972);C.pt[w]={};C.paint(w,**{'t'+X:[(76,305),(76,373),(76,441)]});C.plate('!tas_X',w,0,-.10,[f't{X}0',f't{X}1'],gs=14,name='tas'+X,p=4,rel=2,eps=8)
        for n in('lan','lad'):
            k0,ij,x=mount(f'!{n}_X',n+X,[('ln' if n=='lan' else 'ld')+X],[RING+(300 if n=='lad' else 0)*np.array([1,0]),TIP+(300 if n=='lad' else 0)*np.array([1,0])],ZB[X],LPX,gs=15)
            if n=='lan':
                g=np.load('/tmp/b2/23/art/glass.npy').astype(np.float32)/255;xi=np.clip(np.round(x).astype(int),0,1023);G=cv2.GaussianBlur(g,(0,0),5.)[xi[:,1],xi[:,0]];C.M.TI[k0][:,:3]=(1.12+.06*G)[:,None];REC.append((ij,.10+.90*G))
        for i in range(NS):k0,ij,x=mount('!chn_X',f'chn{X}{i}',[f'k{X}{i}'],[(167,387),(167,300)],ZB[X]-.012,87/(LK*math.cos(EL)),gs=22);C.M.TI[k0][:,:3]=1.16
        for m in 'uxg':
            fl=(m=='u' and X=='R') or (m=='g' and X=='L');P=SH3[m];mount(PN3[m],m+X,[m+X+str(i) for i in range(len(P)-1)],list(P),ZZ[m+X],400/SK3[m],flip=fl,tint=.80 if m+X=='xL' else 1.,gs=17)
    G=np.zeros(C.M.n)
    for (i,j),g in REC:G[i:j]=g
    base=C.M.__class__;C.M.__class__=type('Lit',(base,),dict(GLOW=property(lambda s:G,lambda s,v:None)))
# ================================================================ 자세
TR=['spine','chest'];HD=['neck','head'];ARM=dict(R=('armR','foreR','handR'),L=('armL','foreL','handL'));LG=dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'))
V=lambda x,n:np.r_[np.ravel(np.asarray(x,float)),np.zeros(n)][:n]
def solve3(s,v,c):
    """Kin.solve 와 같되 '@뼈' 자리에 앞뒤(z)도 받고 무대 틀·등불까지 푼다"""
    B=s.base[v];R=s.R;W={};P={};Lq={};Lp={};g=lambda k:float(np.ravel(c.get(k,0.))[0])
    for n in s.bn:
        pa=R.P[n];a,p=B[n]
        if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
        d=np.atleast_1d(np.asarray(c.get(n,0.),float));l=Rz(deg(a)+d[0])
        if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
        o=np.r_[p,R.J[n][2]-R.J[pa][2]]
        if n=='hips':o=o+np.array([g('x'),g('y'),0.])
        if '@'+n in c:o=o+np.r_[np.ravel(c['@'+n]),0.,0.][:3]
        Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
    return Lq,Lp,W,P
class Pup:
    def __init__(s,K):
        s.K=K;K.solve=types.MethodType(solve3,K);s.R=K.R;s.r={};s.core=[n for n in K.bn if n in('root','hips','sk',*TR,*HD,*sum(ARM.values(),()),*sum(LG.values(),()))];s.J=__import__('seeds').J;R=K.R
        s.len={v:{X:float(np.hypot(*(CXY(j['tp'+X])-CXY(j['wr'+X])))) for X in 'RL'} for v,j in s.J.items()};s.hd={X:(R.T['hand'+X]-R.J['hand'+X])[:2]/np.hypot(*(R.T['hand'+X]-R.J['hand'+X])[:2]) for X in 'RL'}
        s.fc={}
        for v,h in HC.items():_,_,W,P=s.sv(v,{});s.fc[v]=W['head'].T@np.r_[CXY(h)-P['head'][:2],0.];s.r[v]=(W,P)
        s.rest3={m+X:[(R.T[f'{m}{X}{i}']-R.J[f'{m}{X}{i}'])[:2] for i in range(2) if f'{m}{X}{i}' in R.J] for m in 'uxg' for X in 'RL'};s.sk0={v:(s.r[v][1]['sk'].copy(),zang(s.r[v][0]['sk'])) for v in HC}
    def sv(s,v,c):bn=s.K.bn;s.K.bn=s.core;q=s.K.solve(v,c);s.K.bn=bn;return q
    def state(s,v,c):
        """그 원화에서의 자세 글 → 온몸 상태(원화가 바뀌어도 이어지는 값). hd=머리 자리, sR/sL=어깨 자리"""
        B=s.K.base[v];g=lambda k,n=1:V(c.get(k,0.),n);p=B['hips'][1];h=g('hips',3);st={'hips':np.array([p[0]+g('x')[0],p[1]+g('y')[0],B['hips'][0]+rad(h[0]),rad(h[1]),rad(h[2])])}
        for n in(*TR,*HD):a,p=B[n];q=g(n,3);o=g('hd',2) if n=='head' else np.zeros(2);st[n]=np.array([a+rad(q[0]),p[0]+o[0],p[1]+o[1]+(g('bl')[0] if n=='chest' else 0),rad(q[1]),rad(q[2])])
        for X in 'RL':
            o=g('s'+X,2);p=B['arm'+X][1];st['a'+X]=np.array([B[n][0]+rad(g(n)[0]) for n in ARM[X]]+[p[0]+o[0],p[1]+o[1]]);st['f'+X]=g('foot'+X,3)
            if 'w'+X in c:      # 세상 각도로 바로 적기: 위팔·아래팔·손이 가리키는 방향(0 오른쪽, -90 아래)
                d=[rad(q) for q in V(c['w'+X],3)];f=[math.atan2(*np.asarray(B[n][1],float)[1::-1]) for n in ARM[X][1:]]+[math.atan2(s.hd[X][1],s.hd[X][0])];u=st['hips'][2]+st['spine'][0]+st['chest'][0]
                for j in range(3):st['a'+X][j]=d[j]-f[j]-u;u+=st['a'+X][j]
        st['sk']=g('sk',3);return st
    def limb(s,v,c,b,T,ang,W,P,squash=0.):
        B=s.K.base[v];a,k,e=b;pk,pe=np.asarray(B[k][1],float)[:2],np.asarray(B[e][1],float)[:2];l1,l2=np.hypot(*pk),np.hypot(*pe);f1,f2=math.atan2(pk[1],pk[0]),math.atan2(pe[1],pe[0]);W0,P0=s.r[v]
        k1=P0[k][:2]-P0[a][:2];k2=P0[e][:2]-P0[k][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1;d=float(np.hypot(*(T-P[a][:2])));full=l1+l2;m=max(1.,d/(full*.992))
        if squash:r0=float(np.hypot(*(P0[e][:2]-P0[a][:2])));m=max(m,1.) if d>=r0 else max((d/r0)**squash,d/(full*.992))
        d1,d2=two(P[a][:2],T,l1*m,l2*m,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[s.R.P[a]])
        for n,x in zip(b,[wrap(t1-tp-B[a][0]),wrap(t2-t1-B[k][0]),wrap(ang-t2-B[e][0])]):c[n]=np.array([deg(x)])
        if abs(m-1)>1e-4:c['@'+k]=pk*(m-1);c['@'+e]=pe*(m-1)
    def realize(s,v,st):
        B=s.K.base[v];h=st['hips'];p=B['hips'][1];c=dict(x=h[0]-p[0],y=h[1]-p[1],hips=np.degrees([h[2]-B['hips'][0],h[3],h[4]]))
        for n in(*TR,*HD):a,p=B[n];q=st[n];c[n]=np.degrees([wrap(q[0]-a),q[3],q[4]]);c['@'+n]=(q[1]-p[0],q[2]-p[1])
        for X in 'RL':
            q=st['a'+X];p=B['arm'+X][1];c['@arm'+X]=(q[3]-p[0],q[4]-p[1])
            for i,n in enumerate(ARM[X]):c[n]=deg(wrap(q[i]-B[n][0]))
        # 소매 받침: 자리는 아래팔을 따르고, 기울기는 아래팔이 돈 만큼의 조금만 따른다(소매는 늘 아래로 드리운다). 아래팔에 바로 달면 반대쪽을 보는 팔에서 소매가 뒤집힌다
        W0,P0=s.r[v];_,_,W,P=s.sv(v,c)
        for X in 'RL':n='fore'+X;r=W0[n].T@(np.r_[CXY(s.J[v]['s'+X][0]),0.]-P0[n]);p=P[n]+W[n]@r;s.world(c,v,'sl'+X,(p[0],p[1]-p[2]*math.tan(EL)),.22*wrap(zang(W[n])-zang(W0[n])),W,P,p[2])
        # 치맛자락 받침: 골반이 내려가도 옷단은 땅 가까이 남고(가운데가 접힌다), 몸이 기울어도 곧게 드리운다
        W0,P0=s.r[v];S0,a0=s.sk0[v];dy=h[1]-P0['hips'][1];q=st['sk'];_,_,W,P=s.sv(v,c);tgt=np.array([S0[0]+(h[0]-P0['hips'][0])*.8+q[0],S0[1]+(dy*.45 if dy>0 else dy*.28)+q[1],0.]);Wi=W['hips'].T;o=Wi@(tgt-P['hips'])-np.r_[B['sk'][1],0.];c['@sk']=o[:2];c['sk']=deg(wrap(a0+rad(q[2])+.22*wrap(zang(W['hips'])-zang(W0['hips']))-zang(W['hips'])-B['sk'][0]))
        for X in 'RL':f=st['f'+X];e=LG[X][2];s.limb(v,c,LG[X],P0[e][:2]+f[:2],zang(W0[e])+rad(f[2]),W,P,squash=0. if v[0]=='S' else .6 if v[0]=='F' else 1.)
        return c
    def grip(s,v,X,W,P):n='hand'+X;o=np.array([0,(.12 if X=='R' and v in('S','SW') else .06 if v=='SA' and X=='L' else -.05)*math.tan(EL),0.]);return (P[n]+W[n]@np.r_[s.hd[X]*s.len[v][X]*(.74 if v[0]=='F' else 1.),0.]+W[n]@s.r[v][0][n].T@o-o)[:2]+np.array([0,.010 if X=='L' and v=='SW' else 0.])      # 앞뒤로 나온 만큼 위로 올려 둔 몫은 손과 함께 돈다
    def world(s,c,v,n,T,ang,W,P,z=None):
        """가슴에 단 뼈 n 을 세상 자리 T(x,y), 각도 ang(라디안)로"""
        B=s.K.base[v];Wi=W['chest'].T;R=s.R;z=R.J[n][2] if z is None else z;c['@'+n]=Wi@(np.r_[T[0],T[1]+z*math.tan(EL),z]-P['chest'])-np.r_[B[n][1],R.J[n][2]-R.J['chest'][2]];L=Wi@Rz(deg(ang));c[n]=np.array([deg(wrap(math.atan2(L[1,0],L[1,1])-B[n][0])),deg(math.atan2(L[0,2],L[2,2])),deg(math.asin(max(-1,min(1,-L[1,2]))))])
LAG=dict(spine=.010,chest=.022,neck=.045,head=.065,aR=.02,aL=.02)
FPS=30;OV=4
def steps(L,t):
    i=0
    for k,q in enumerate(L):
        if t>=q[0]-1e-6:i=k
    return i
def swing(G,Lk,dt,scr=(),cuts=(),loop=False,c=1.5,w0=0.,k9=1.):
    """손에 매달린 등불의 흔들림. G 손 자리(n,2), Lk 사슬 길이, scr 정해진 구간 [[(t,도)…]…]. 돌려주는 값: 아래에서 잰 각도(라디안, + = 오른쪽)"""
    n=len(G);N=n-1;reps=5 if loop else 1;ph=w0;w=0.;o=np.zeros(n);vel=np.zeros((n,2))
    if loop:vel[:-1]=(np.roll(G[:-1],-1,0)-np.roll(G[:-1],1,0))/(2*dt);vel[-1]=vel[0];acc=np.zeros((n,2));acc[:-1]=(np.roll(vel[:-1],-1,0)-np.roll(vel[:-1],1,0))/(2*dt);acc[-1]=acc[0]
    else:
        vel=np.gradient(G,dt,axis=0)
        for k in cuts:vel[max(0,k-1):k+1]=vel[max(0,k-2)];vel[k:k+2]=vel[min(n-1,k+2)]
        acc=np.gradient(vel,dt,axis=0)
        for k in cuts:acc[max(0,k-2):k+3]=0
    acc=np.clip(acc*k9,-26,26)
    for r in range(reps):
        for k in range(n):
            t=k*dt;f=None
            for q in scr:
                if q[0][0]-1e-6<=t<=q[-1][0]+1e-9:f=(rad(track([(a[0],a[1]) for a in q],t)[0]),min(1.,(t-q[0][0])/.07) if q[0][0]>0 and len(q[0])<3 else 1.)
            if f:
                tg,b=f
                if b<1:tg=ph+w*dt+(tg-ph-w*dt)*b
                w=np.clip((tg-ph)/dt,-22,22) if k and abs(tg-ph)<.5 else w;ph=tg
            elif k or r:
                le=Lk[k]+.21;a=-(9.8*math.sin(ph)+acc[k,0]*math.cos(ph)+acc[k,1]*math.sin(ph))/le-c*w;w=max(-17.,min(17.,w+a*dt));ph+=w*dt
            o[k]=ph
        if loop:ph=o[-1]
    return o
def spring2(x,dt,f,z,loop=False,y0=None):
    w=2*math.pi*f;x=np.asarray(x,float);X=np.vstack([x[:-1]]*4+[x[-1:]]) if loop else x;y=X[0].copy() if y0 is None else y0;v=np.zeros_like(y);o=[]
    for q in X:v=v+dt*(w*w*(q-y)-2*z*w*v);y=y+dt*v;o.append(y.copy())
    return np.array(o)[-len(x):]
def hold(L,t):return track(L,t) if len(L)>1 else np.atleast_1d(np.asarray(L[0][1],float))
def make9(R,T,segs,body,arms=None,ln=None,frm=None,loop=False,fps=FPS,grow=None,who=None,dark=None,fk=(1.7,.55),sw=(1.5,1.),**m):
    """segs [(시각, 원화)…], body(t, i) → 상태. arms: {'R':[(시각,'n|u|x|g',[(t,(위팔 방향, 아래팔 방향, dx, dy, 크기))…])…]}, ln: {'A':dict(p=[[(t,도)…]…], l=[(t,길이)…], s=[(t,크기)…]),'B':…}. who: 던진 등불이 다른 손으로 옮겨 가는 때"""
    ov=OV if fps==30 else 2*OV;dt=1/(fps*ov);n=int(round(T*fps))*ov+1;segs=[(round(t*fps)/fps,v) for t,v in segs];ar=arms or {};ln=ln or {};who=who or {'A':[(0,'R')],'B':[(0,'L')]};rd=lambda t:round(t*fps)/fps;who={w:[(rd(t),X) for t,X in q] for w,q in who.items()};ar={X:[(rd(q[0]),*q[1:]) for q in L] for X,L in ar.items()};C_all=[];G={X:np.zeros((n,2)) for X in 'RL'};H=np.zeros((n,3));WP=[];sx=[steps(segs,k*dt) for k in range(n)]
    AR={X:ar.get(X,[(0,'n',None)]) for X in 'RL'}
    for k in range(n):
        t=k*dt;i=sx[k];v=segs[i][1];st=body(t,i);c=R.realize(v,st);_,_,W,P=R.sv(v,c);WP.append((W,P));C_all.append(c)
        q=W['head']@R.fc[v]+P['head'];H[k]=[q[0],q[1],zang(W['head'])-zang(R.r['SW' if v[0]=='S' else v][0]['head']) if v[0]=='S' else zang(W['head'])-zang(R.r[v][0]['head'])]
        for X in 'RL':
            a=AR[X][steps(AR[X],t)]
            if a[1]=='n':G[X][k]=R.grip(v,X,W,P);continue
            q=V(hold(a[2],t),5);s=q[4] or 1.;m0=a[1]+X;rs=R.rest3[m0];sp=(P['chest']+W['chest']@np.r_[R.K.base[v]['arm'+X][1]+q[2:4],0.])[:2];e=sp.copy();pa=None
            for j,r in enumerate(rs):
                b=m0+str(j);an=rad(q[j])-math.atan2(r[1],r[0])
                if j==0:R.world(c,v,b,sp,an,W,P);a0=an
                else:c[b]=deg(wrap(an-a0-R.K.base[v][b][0]));
                L=s*np.hypot(*r);e=e+L*np.array([C_(rad(q[j])),S_(rad(q[j]))])
            G[X][k]=e
    cuts=[k for k in range(1,n) if sx[k]!=sx[k-1] or any(steps(AR[X],k*dt)!=steps(AR[X],(k-1)*dt) for X in 'RL')]
    gr={k:[list(q) for q in v] for k,v in (grow or {}).items()};tq=[k*dt for k in range(0,n,ov)]
    for w in 'AB':
        sd=[who[w][steps(who[w],k*dt)][1] for k in range(n)];g=np.array([G[sd[k]][k] for k in range(n)]);q=ln.get(w,{});Lk=np.array([float(hold(q.get('l',[(0,.17)]),k*dt)[0]) for k in range(n)]);sc=np.array([float(hold(q.get('s',[(0,1.)]),k*dt)[0]) for k in range(n)]);ph=swing(g,Lk,dt,q.get('p',()),cuts,loop,sw[0],0.,sw[1])
        ps_=spring2(ph[:,None],dt,q.get('f',6.),.62,loop)[:,0];dph=np.gradient(ph,dt)
        for seg in q.get('p',()):      # 첫 칸에 셋째 값이 있으면 그 순간 새 각도에서 바로 잇는다(등불이 다른 손·다른 팔로 넘어갈 때 지나온 길이 이어지게)
            if len(seg[0])>2:k0=int(round(seg[0][0]/dt));ps_[k0:]=spring2(ph[k0:,None],dt,q.get('f',6.),.62)[:,0];dph[k0-1]=dph[k0-2];dph[k0]=dph[k0+1]
        hq=np.array([(HZ.get(segs[sx[k]][1],(-.05,-.05))['RL'.index(sd[k])] if (md:=AR[sd[k]][steps(AR[sd[k]],k*dt)][1])=='n' else ZZ[md+sd[k]])+.05 for k in range(0,n,ov)]);zq=np.convolve(np.pad(hq,4,'edge'),np.ones(9)/9,'valid')+(np.array([float(hold(q['z'],k*dt)[0]) for k in range(0,n,ov)]) if 'z' in q else 0.)      # 등불의 깊이는 든 손의 깊이를 천천히 따라간다(비스듬히 볼 때 사슬이 어긋나지 않게)
        for k in range(0,n,ov):
            X=sd[k];c=C_all[k];W,P=WP[k];v=segs[sx[k]][1];d=np.array([S_(ph[k]),-C_(ph[k])]);nr=np.array([C_(ph[k]),S_(ph[k])]);L=Lk[k];A0=g[k];Q=A0+L*d;bow=-L*.22*max(-1.,min(1.,dph[k]/14.))*nr;M_=A0+.5*L*d+bow
            u=np.linspace(0,1,17)[:,None];B9=(1-u)**2*Q+2*u*(1-u)*M_+u*u*A0;sl=np.r_[0,np.cumsum(np.hypot(*np.diff(B9,axis=0).T))];tot=sl[-1];at=lambda z:np.array([np.interp(z,sl,B9[:,0]),np.interp(z,sl,B9[:,1])])
            hz=hq[k//ov];zl=zq[k//ov]+.012
            for nm in('ln','ld'):R.world(c,v,nm+X,Q,ps_[k],W,P,zl)
            for i in range(NS):
                z=min(i*LK*.985,max(0.,tot-LK));w9=z/max(tot-LK,1e-6) if tot>LK+1e-6 else 1.;p,q9=at(z),at(min(tot,z+LK));dd=q9-p if np.hypot(*(q9-p))>1e-4 else -d;R.world(c,v,f'k{X}{i}',p,math.atan2(dd[1],dd[0])-math.pi/2,W,P,(zl-.012)*(1-w9)+hz*w9)
        if np.abs(sc-1).max()>.004:
            for k in range(0,n,ov):
                for nm in('ln',*[f'k{i}' for i in range(NS)]):
                    b=nm+sd[k] if nm=='ln' else f'k{sd[k]}{nm[1]}';z=sc[k] if nm=='ln' else 1+(sc[k]-1)*(.75-.12*int(nm[1]));gr.setdefault(b,[]).append([round(k*dt,3),round(float(z),3)])
    fr=spring2(H[:,:2],dt,fk[0],fk[1],loop);of=fr-H[:,:2];d=np.hypot(*of.T)[:,None];of=of*np.minimum(1,.17/np.maximum(d,1e-6));an=spring2(H[:,2:]*.86,dt,1.25,.36,loop)[:,0]
    for k in range(0,n,ov):
        p=H[k,:2]+of[k];a=an[k]
        if frm:
            q=hold(frm,k*dt);u=q[3] if len(q)>3 else 1.;p=p*(1-u)+q[:2]*u;a=a*(1-u)+rad(q[2])*u
        R.world(C_all[k],segs[sx[k]][1],'frm',p,a,*WP[k])
    cc=C_all[::ov];c,x=bake9(R.K,T,[(t,v,VIS[v]) for t,v in segs],cc,fps)
    sw=sorted({round(q[0],4) for X in 'RL' for q in AR[X]}-{0.});N9=len(cc)
    for t in sw:
        x['cut']=sorted({*x['cut'],int(round(t*fps))-1});t9=math.floor(t*1000+1e-6)/1000-.001      # 팔만 바꿔 끼우는 때도 같은 원화로 한 줄 적어야 게임이 그 순간에 맞춰 뼈를 끊는다
        if all(abs(q[0]-t9)>.004 for q in x['vis']):g=[q for q in x['vis'] if q[0]<=t9][-1];x['vis']=sorted([*x['vis'],[t9,g[1],g[2]]],key=lambda q:q[0])
    for X in 'RL':
        for md,bn in dict(n='arm'+X,u=f'u{X}0',x=f'x{X}0',g=f'g{X}0').items():
            z=[]
            for j,q in enumerate(AR[X]):
                e=AR[X][j+1][0] if j+1<len(AR[X]) else T;on=q[1]==md;S9=[(q[0],1.),(e,1.)] if md=='n' else None
                if not on:z+=[[q[0],.001],[round(e-.002,4),.001]]
                elif md=='n':z+=[[q[0],1.],[round(e-.002,4),1.]]
                else:z+=[[round(tk,4),round(float(V(hold(q[2],tk),5)[4] or 1.),3)] for tk in [t for t in tq if q[0]-1e-6<=t<e-1e-3]+[round(e-.002,4)]]
            if md!='n' or any(q[1]!='n' for q in AR[X]):
                gr[bn]=z
                if md=='n':gr['sl'+X]=[list(q) for q in z]      # 소매 받침은 가슴에 달려 있으니 팔을 접을 때 함께 접는다
        gr['ld'+X]=[[0,.001]];
        if dark:gr['ld'+X]=[[0,.001],[round(dark-.002,4),.001],[dark,1.],[T,1.]];z=gr.get('ln'+X,[[0,1.],[T,1.]]);gr['ln'+X]=[q for q in z if q[0]<dark-.003]+[[round(dark-.002,4),1.],[dark,.001],[T,.001]]
    x['grow']=gr;x.update(m)
    if loop:x['loop']=True;x.pop('cut',None)
    return c,x
def bake9(K,T,segs,CC,fps):
    N=len(CC);tt=np.arange(N)/fps;ix=[max(i for i,g in enumerate(segs) if t>=g[0]-1e-6) for t in tt];out={n:([],[]) for n in K.bn if K.R.P[n] is not None}
    for k in range(N):
        Lq,Lp,W,P=K.solve(segs[ix[k]][1],CC[k])
        for n in out:out[n][0].append(Lp[n]);q=m2q(Lq[n]);o=out[n][1];o.append(-q if o and q@o[-1]<0 else q)
    tr={}
    for n,(p,q) in out.items():
        p=np.array(p);q=np.array(q);r=K.R.J[n]-K.R.J[K.R.P[n]];tp=np.abs(p-r).max()>1e-4;tq=np.abs(q-np.array([0,0,0,1])).max()>1e-4
        if tp or tq:tr[n]=(p if tp else None,q)
    return (tt,tr),dict(cut=[i for i in range(N-1) if ix[i]!=ix[i+1]],vis=[[round(math.floor(g[0]*1000+1e-6)/1000-(.001 if g[0] else 0),3),g[2],g[1]] for g in segs])      # 1/60 초를 더해 온 시각이 .19999 처럼 모자라도 같은 칸에서 바뀌게 .001 앞당긴다
ANG=dict(hips=[2],spine=[0],chest=[0],neck=[0],head=[0],aR=[0,1,2],aL=[0,1,2])
def poses(R,L,ex=None,lag=1.):
    """[(시각, 원화, '자세 글')…] → 상태 함수. 원화가 바뀌어도 앞뒤 상태를 이어 준다"""
    g=[(t,R.state(v,ps(q))) for t,v,q in L]
    for (_,a),(_,b) in zip(g,g[1:]):
        for k,js in ANG.items():
            for j in js:b[k]=b[k].copy();b[k][j]=a[k][j]+wrap(b[k][j]-a[k][j])
    tr={k:[(t,d[k]) for t,d in g] for k in g[0][1]}
    def f(t,i):
        st={k:track(q,max(0.,t-LAG.get(k,0.)*lag)).copy() for k,q in tr.items()}
        if ex:ex(t,st,i)
        return st
    return f
def mix(a,b,w):
    o={}
    for k in a:
        y=b[k].copy()
        for j in ANG.get(k,()):y[j]=a[k][j]+wrap(y[j]-a[k][j])
        o[k]=a[k]*(1-w)+y*w
    return o
exec(open('/tmp/b2/23/act.py').read())
