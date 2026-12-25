"""금고 장부감시자 동작. 두 손에 펼친 장부를 받쳐 들고, 자물쇠통 머리로 장부를 읽다가 고개를 든다. 장부는 두 쪽이 책등을 축으로 여닫혀 '입'처럼 쓰인다.
① 사슬추: 끈에 매단 추를 등 뒤로 크게 돌려 올렸다가 머리 위로 넘겨 채찍처럼 내리꽂는다  ② 장부 덮쳐 물기: 장부를 머리 위로 활짝 벌려 들었다가 온몸으로 덮치며 '탁' 닫아 문다  ③ 열쇠구멍 열기: 키를 세우면 머리의 열쇠구멍이 벌어지고 낱장이 떠올라 맴돌다 터진다
17번(두 발 보스)의 틀을 이어 쓴다: 자세를 온몸의 자리와 각도(state)로 이어 그린 뒤 그때 보이는 원화의 뼈로 되돌린다(realize)."""
import sys;sys.path[:0]=['/tmp/b2/lib']
from mot import *
from card import EL,View,R2,wrap
import types
ORDV=('S','SR','SB','SK','F','FP','FQ','FR','FA','B','BP','BQ','BR','BA')
VIS={v:[i+1] for i,v in enumerate(ORDV)};TI=5.6;TW=1.36
LIFT=(.95,1.25);SHADE=.68;ZP=dict(S=.11,F=.115,B=-.115)
def scale(n):
    p,v=n.rsplit('_',1);k=.92 if p in('head','key','kh') else .90 if p in('bkR','bkL') else .80 if p=='body' else .84
    return 1.0*k*(1. if v=='S' else .92 if v in('F','B','SK') else .84)
TR=['spine','chest'];HD=['neck','head']
ARM=dict(R=('armR','foreR','handR'),L=('armL','foreL','handL'));LG=dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'))
ARMV=dict(S='RL',SK='RL',SR='R',SB='R',FR='R',FA='R',B='L',BP='L',BQ='L',BR='L',BA='L')      # 그 원화에 따로 떼어 둔 팔
FREE=dict(SR='R',SB='R',FR='R',FA='R',BR='L',BA='L')      # 장부를 놓고 추를 쥔 팔
WHIP=dict(SR='R',SB='R',FR='R',FA='R',BR='L',BA='L')
# 발목에서 발바닥까지(m, 그림 세로): t/h0.py 로 잰 값
H0=dict(S=(.2204,.1586),SR=(.1975,.3114),SB=(.1949,.2051),SK=(.1763,.1763),F=(.3065,.3091),FR=(.3495,.2581),FA=(.3291,.243),B=(.2231,.2231),BR=(.2151,.1586),BA=(.2231,.1425),FP=(.2016,.2823),FQ=(.2419,.293),BP=(.2043,.1344),BQ=(.2204,.2016));H0={k:dict(R=a/math.cos(EL),L=b/math.cos(EL)) for k,(a,b) in H0.items()}
BB=[None]
def rot(a,p):return np.array([C_(a)*p[0]-S_(a)*p[1],S_(a)*p[0]+C_(a)*p[1]])
def solve3(s,v,c):
    """Kin.solve 와 같되 '@뼈' 자리에 앞뒤(z)도 받는다"""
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
V=lambda x,n:np.r_[np.ravel(np.asarray(x,float)),np.zeros(n)][:n]
class Rig:
    def __init__(s,K):s.K=K;K.solve=types.MethodType(solve3,K);s.r={};s.cl={}
    def rest(s,v):
        if v not in s.r:_,_,W,P=s.K.solve(v,{});s.r[v]=(W,P,zang(W['wpn']))
        return s.r[v]
    def J(s,v,*n):
        """그 원화 관절 점들의 자리(m)"""
        a=BB[0].c.ART[v]['J'];return [np.asarray(q,float) for q in BB[0].VW[v]([a.get(k,BB[0].c.ART['S']['J'][k]) for k in n])]
    def close(s,v):
        """장부 두 쪽을 여닫는 돌림(도). 닫을 때는 책장 두께만큼(26도씩) 남겨야 두 쪽이 서로를 뚫고 지나가지 않는다"""
        if v not in s.cl:g,a,b=s.J(v,'gr','bR','bL');d=lambda p:deg(math.atan2(p[1]-g[1],p[0]-g[0]));r,l=d(a),d(b);r+=360*(r<l);m=(r+l)/2;s.cl[v]=((-(r-m-26),m-26-l),(-(r-m-6),m-6-l))
        return s.cl[v]
    def state(s,v,c):
        """그 원화에서의 자세 글 → 온몸 상태. sh=dx,dy,돌림,z,rx,ry,크기: 장부를 몸에서 더 옮기는 값(세상 축), SH= 세상 자리 그대로. bk=닫힘(1 닫힘, 음수 더 벌림),도,도. gR/gL=(놓음 0~1, 책장을 따라 dx, dy, 손 돌림). hd=머리 자리, hp=머리만 따로(몫, 세상 x, y, 돌림)"""
        K=s.K;B=K.base[v];W0,P0,t0=s.rest(v);g=lambda k,n=1:V(c.get(k,0.),n);st={};p=B['hips'][1];st['hips']=np.array([p[0]+g('x')[0],p[1]+g('y')[0],B['hips'][0]+rad(g('hips')[0]),*(np.radians(g('hips',3)[1:]))])
        bl=g('bl')[0]
        for n in TR:
            a,p=B[n];q=g(n,3);st[n]=np.array([a+rad(q[0]),p[0],p[1]+bl*(.4 if n=='spine' else .6),rad(q[1]),rad(q[2])])
        for n in HD:o=g('hd',2) if n=='head' else np.zeros(2);st[n]=np.array([rad(g(n)[0]),o[0],o[1]])
        for n in('armR','armL'):st['@'+n]=np.array(B[n][1][:2])
        _,_,W,P=K.solve(v,{**{k:c[k] for k in('x','y','hips',*TR) if k in c},'@spine':(0,bl*.4),'@chest':(0,bl*.6)});th=zang(W['chest'])+B['wpn'][0];q=g('sh',7)
        st['wpn']=np.array([P['wpn'][0]+q[0],P['wpn'][1]+q[1],th+rad(q[2]),q[3],rad(q[4]),rad(q[5]),1+q[6]])
        if 'SH' in c:q=g('SH',7);st['wpn']=np.array([q[0],q[1],rad(q[2]),q[3],rad(q[4]),rad(q[5]),1+q[6]])
        q=g('bk',3);k=s.close(v)[0 if q[0]>0 else 1];st['bk']=np.array([B['bkR'][0]+rad(q[0]*k[0]+q[1]),B['bkL'][0]+rad(q[0]*k[1]+q[2])])
        for X in 'RL':
            a,b,e=ARM[X];q=g('g'+X,4)
            if X in FREE.get(v,'') and 'g'+X not in c:q[0]=1
            st['g'+X]=np.array([q[1],q[2],rad(q[3]),1-q[0]]);st['a'+X]=np.array([B[n][0]+rad(g(n)[0]) for n in(a,b,e)])
            e=LG[X][2];q=g('foot'+X,4);st['f'+X]=np.array([P0[e][0]+q[0],P0[e][1]-H0[v][X]+q[1],zang(W0[e])+rad(q[2])])
            if 'F'+X in c:q=g('F'+X,3);st['f'+X]=np.array([q[0],q[1],zang(W0[e])+rad(q[2])])
        if v[0]=='S':
            for X in 'RL':z=st['f'+X][2]-zang(W0[LG[X][2]]);st['f'+X][1]+=.19*max(0,-S_(z))
        st['hp']=g('hp',4);return st
    def limb(s,v,c,b,T,ang,W,P,w=1.,fk=None,squash=0.):
        """뿌리에서 T 까지 두 마디로 닿게. 모자라면 두 마디를 함께 늘리고(squash 가 있으면 가까울 때 줄이기도 한다) 끝 마디는 세상 각도 ang 로"""
        B=s.K.base[v];a,k,e=b;pk,pe=np.asarray(B[k][1],float)[:2],np.asarray(B[e][1],float)[:2];l1,l2=np.hypot(*pk),np.hypot(*pe);f1,f2=math.atan2(pk[1],pk[0]),math.atan2(pe[1],pe[0]);W0,P0,_=s.rest(v)
        k1=P0[k][:2]-P0[a][:2];k2=P0[e][:2]-P0[k][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1;d=float(np.hypot(*(T-P[a][:2])));full=l1+l2;m=max(1.,d/(full*.992))
        if squash:r0=float(np.hypot(*(P0[e][:2]-P0[a][:2])));m=max(m,1.) if d>=r0 else max((d/r0)**squash,d/(full*.992))
        d1,d2=two(P[a][:2],T,l1*m,l2*m,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[s.K.R.P[a]]);o=[wrap(t1-tp-B[a][0]),wrap(t2-t1-B[k][0]),wrap(ang-t2-B[e][0])]
        if fk is not None and w<1:o=[wrap(f-B[n][0])+wrap(x-wrap(f-B[n][0]))*w for x,f,n in zip(o,fk,b)]
        for n,x in zip(b,o):c[n]=np.array([deg(x)])
        if abs(m-1)>1e-4:q=1+(m-1)*w;c['@'+k]=pk*(q-1);c['@'+e]=pe*(q-1)
    def realize(s,v,st):
        K=s.K;B=K.base[v];h=st['hips'];p=B['hips'][1];c=dict(x=h[0]-p[0],y=h[1]-p[1],hips=np.array([deg(h[2]-B['hips'][0]),deg(h[3]),deg(h[4])]) if abs(h[3])+abs(h[4])>1e-6 else deg(h[2]-B['hips'][0]))
        for n in TR:a,p=B[n];q=st[n];c[n]=np.array([deg(q[0]-a),deg(q[3]),deg(q[4])]) if abs(q[3])+abs(q[4])>1e-6 else deg(q[0]-a);c['@'+n]=(q[1]-p[0],q[2]-p[1])
        for n in HD:q=st[n];c[n]=deg(q[0]);c['@'+n]=(q[1],q[2])
        for n in('armR','armL'):p=B[n][1];c['@'+n]=st['@'+n]-p[:2]
        W0,P0,t0=s.rest(v);_,_,W,P=K.solve(v,c);w=st['wpn'];Wi=W['chest'].T;M=Ry(deg(w[5]))@Rx(deg(w[4]))@Rz(deg(w[2]));zp=ZP[v[0]]      # zp: 장부 그림이 뼈보다 앞에 놓인 깊이
        o=Wi@(np.array([w[0],w[1],w[3]+zp])-M@np.array([0.,0.,zp])-P['chest'])-np.r_[B['wpn'][1],K.R.J['wpn'][2]-K.R.J['chest'][2]];c['@wpn']=o
        if abs(w[4])+abs(w[5])>1e-6:Lw=Wi@M;c['wpn']=np.array([deg(wrap(math.atan2(Lw[1,0],Lw[1,1])-B['wpn'][0])),deg(math.atan2(Lw[0,2],Lw[2,2])),deg(math.asin(max(-1,min(1,-Lw[1,2]))))])
        else:c['wpn']=deg(wrap(w[2]-zang(W['chest'])-B['wpn'][0]))
        for j,X in enumerate('RL'):
            c['bk'+X]=deg(st['bk'][j]-B['bk'+X][0])
            if X in ARMV.get(v,''):
                g=st['g'+X];e=ARM[X][2];u=zang(W0['bk'+X]);bj=B['bk'+X][0] if v[0]=='B' else st['bk'][j];l=rot(-u,P0[e][:2]-P0['wpn'][:2])+g[:2];q=rot(bj,l)*w[6];T=w[:2]+(M@np.array([q[0],q[1],0.]))[:2];s.limb(v,c,ARM[X],T,w[2]+bj+wrap(zang(W0[e])-u)+g[2],W,P,float(g[3]),st['a'+X])
            f=st['f'+X];s.limb(v,c,LG[X],np.array([f[0],f[1]+H0[v][X]]),f[2],W,P,squash=0. if v[0]=='S' else .55)
        q=st['hp']
        if q[0]>1e-4:      # 자물쇠통 머리가 몸에서 풀려 제 길로 구른다
            _,_,W,P=K.solve(v,c);n=W['neck'];t=P['head'][:2]*(1-q[0])+q[1:3]*q[0];c['@head']=np.asarray(c['@head'],float)+rot(-zang(n),t-P['head'][:2]);c['head']=float(np.ravel(c['head'])[0])*(1-q[0])+q[0]*deg(wrap(0-zang(n)-B['head'][0]))+q[3]
        if v in WHIP and 'w' in st:s.whip(v,c,st['w'])
        for i in range(8):
            if 'p' in st:x,y,a=st['p'][i][:3];q=B[f'p{i}'][1];c[f'@p{i}']=(x-q[0],y-q[1]);c[f'p{i}']=a
        if 'kr' in st:      # 열쇠구멍 조각은 머리 앞으로 나와 있어, 돌리거나 키우면 18도 내려다본 만큼 자리가 밀린다 → 되돌려 제자리에서 돌게 한다
            r,z=float(st['kr']),float(st.get('ks',1.));q=.09*z*math.tan(EL);c['kh']=r;c['@kh']=(q*S_(rad(r)),q*(1-C_(rad(r))))
        return c
    def whip(s,v,c,w):
        """w=[여섯 마디의 세상 각도(도), 길이 배율]. 첫 마디는 추를 쥔 손끝에 붙는다. FA 의 큰 추는 '그려진 각도에서 더 돌린 값'"""
        K=s.K;B=K.base[v];W0,P0,_=s.rest(v);X=WHIP[v];e='hand'+X;_,_,W,P=K.solve(v,c);J=s.J(v,'tp'+X)[0];t0=P0['w0'][:2] if v=='FA' else J;t=P[e][:2]+rot(zang(W[e])-zang(W0[e]),t0-P0[e][:2])
        c['@w0']=rot(-zang(W['chest']),t-P['chest'][:2])-B['w0'][1][:2];pa=zang(W['chest'])
        for i in range(6):
            n=f'w{i}';a=rad(w[i])+(zang(W0[n]) if v=='FA' else 0.);c[n]=deg(wrap(a-pa-B[n][0]));pa=a
            if i and abs(w[6]-1)>1e-4:c['@'+n]=np.asarray(B[n][1][:2])*(w[6]-1)
LAG=dict(spine=.012,chest=.028,neck=.05,head=.075,bk=.012)
def play(R,T,segs,L,ex=None,fps=30,lag=1.,wh=None,gw={},**m):
    """segs: [(시작, 원화)…], L: [(시각, 원화, '자세 글')…]. 원화 이름 앞에 ! 를 붙인 때부터는 앞과 잇지 않는다(보는 쪽이 바뀌는 끊기). wh: [(시각,[여섯 각도],길이)…] 휘두르는 추"""
    G=[[]]
    for t,v,q in L:
        if v[0]=='!':G.append([]);v=v[1:]
        G[-1].append((t,R.state(v,ps(q))))
    for g in G:
        for (_,a),(_,b) in zip(g,g[1:]):      # 각도는 앞 값에서 가까운 쪽으로 이어지게
            for k,js in (('aR',[0,1,2]),('aL',[0,1,2]),('fR',[2]),('fL',[2]),('bk',[0,1]),*[(n,[0]) for n in TR]):
                for j in js:b[k]=b[k].copy();b[k][j]=a[k][j]+wrap(b[k][j]-a[k][j])
    snap9=lambda t:round(t*fps)/fps;segs=[(snap9(q[0]),*q[1:]) for q in segs];ix=[];n=0
    for i,q in enumerate(segs):
        if len(q)>2 and q[2]:n+=1
        ix.append(n)
    tr=[{k:[(t,d[k]) for t,d in g] for k in g[0][1]} for g in G];WH=[(t,np.r_[np.asarray(a,float),l]) for t,a,l in wh] if wh else None
    def fn(t,i):
        g=tr[ix[i]];t0=g['hips'][0][0];st={k:track(q,max(t0,t-LAG.get(k,0.)*lag)).copy() for k,q in g.items()}
        if WH:st['w']=track(WH,t)
        if ex:ex(t,st,segs[i][1])
        return R.realize(segs[i][1],st)
    c,x=bake(R.K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],fn,fps=fps,lag=False)
    for a,q in zip(x['vis'],segs):a[0]=math.floor(q[0]*1000+1e-6)/1000      # 바뀌는 때는 소수 셋째 자리에서 내려 적는다(올리면 새 자세가 옛 그림에 한 칸 먼저 얹힌다)
    gg=[[round(k/fps,3),round(float(track(tr[ix[max(i for i,q in enumerate(segs) if k/fps>=q[0]-1e-6)]]['wpn'],k/fps)[6]),3)] for k in range(int(round(T*fps))+1)]
    if any(abs(q[1]-1)>.004 for q in gg):m['grow']={**m.get('grow',{}),'wpn':gg}
    if gw:m['grow']={**m.get('grow',{}),**{k:[[round(a,3),round(b,3)] for a,b in q] for k,q in gw.items()}}
    x.update(m);return c,x
def loop(R,T,segs,f,fps=30,gw={},**m):
    c,x=bake(R.K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],lambda t,i:R.realize(segs[i][1],f(t,segs[i][1])),loop=True,fps=fps,lag=False);x.update(m);x['loop']=True;x.pop('cut',None)
    if gw:x['grow']={k:[list(p) for p in q] for k,q in gw.items()}
    return c,x
# ---------------- 사슬: 깃 자락 여덟 가닥, 장부 끝에 매단 추(kA kB kC), 허리춤 추(kD)
CN=[f'c{i}' for i in range(8)];KN=['kA','kB','kC','kD']
CHAINS={**{n:dict(w=[9.6,9.2,8.6,8.2,7.8,7.8,8.2,8.6][j],c=4.2,g=0,wind=.7,gm=.28,max=17,up=.72,taper=.92,fl=-.05) for j,n in enumerate(CN)},**{n:dict(w=w,c=3.0,g=0,wind=.25,gm=.2,max=m,up=1.,taper=.94,fl=-.02) for n,w,m in(('kA',7.2,26),('kB',8.2,22),('kC',8.2,22),('kD',7.4,22))}}
def fan(L):
    """[(시각, 벌림 도)] → 깃 자락이 위에서 아래로 물결치듯 벌어지고(+) 오므라드는(−) bend 표"""
    o={}
    for j,n in enumerate(CN):
        sg=1 if n=='c7' else -1;d=.018*(j if j<7 else 2);k=[.7,.85,1.,1.1,1.2,1.2,.8,.7][j];o[n]=[[round(max(0,t+d),3) if t>0 else 0,round(sg*a*.5*k,2),round(sg*a*1.1*k,2)] for t,a in L]
    return o
def rig(b):      # 흩날리는 조각: 장부 낱장 셋과 깃 끝 둘
    BB[0]=b;P=lambda x0,y0,x1,y1:[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
    b.chip('pgA','PG',P(14,14,150,188),.19);b.chip('pgB','PG',P(274,14,414,198),.20);b.chip('pgC','PG',P(734,14,862,182),.17)
    b.chip('fzA','S',[(273,806),(300,760),(352,722),(372,752),(330,792)],.15);b.chip('fzB','S',[(322,546),(350,508),(398,498),(404,524),(362,548)],.13)
def X(b):
    pg=[0,1,2];fz=[3,4];tips=[f'c{i}1' for i in (2,3,4,5)]
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.12,13,.34),('chest',.17,14,.32),('head',-.26,16,.26))},card=dict(keep='^$',aim=.36,wind=dict(idle=.6,walk=1.7,death=.1,burst=1.7),grow=['root','wpn','kh','w0',*[f'p{i}' for i in range(8)]]),
        shed=dict(atk1=[[.40,3,tips,-1,.8,fz],[.95,4,['w5','w4'],0,.9,[4]]],atk2=[[.34,3,['bkR','bkL'],0,.7,pg],[.86,12,['bkR','bkL','wpn'],0,1.5,pg],[.93,4,tips,-1,.9,fz]],cast=[[.98,14,['wpn','head','bkR','bkL'],0,1.9,pg],[1.04,6,tips,0,1.2,fz]],hit=[[.03,3,['wpn'],1,.9,pg],[.03,3,tips,-1,.9,fz]],
            death=[[.05,3,['wpn'],1,.9,pg],[.42,4,['wpn','bkR'],1,.8,pg],[1.02,7,['wpn','bkR','bkL'],0,1.2,pg],[1.24,9,[*tips,'c71'],0,1.2,fz]]))
def plates(b):
    """걷는 원화(FP FQ BP BQ)에는 바탕 원화의 다리 아닌 조각을 한 벌 더 달아 준다"""
    for a,src in dict(FP='F',FQ='F',BP='B',BQ='B').items():
        for q in b.c.ART[src]['PC']:
            n,_,W,z=q[:4];o=dict(q[4]) if len(q)>4 else {}
            if n in('legR','legL'):continue
            k={x:o[x] for x in PLATE if x in o and x not in('scale','slot')};k.setdefault('gs',22*b.c.ART[src]['PX']/400+2);b.C.plate(f'{n}_{src}',src,b.slot[a],z,b.W(W),name=f'{n}_{a}',**{**dict(rel=4,p=4,eps=9),**k})
from eng import PLATE
exec(open('/tmp/b2/25/act.py').read())
