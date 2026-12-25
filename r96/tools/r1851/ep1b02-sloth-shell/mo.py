"""나태의 껍데기 파수 동작. 두 손은 늘 침대 틀을 쥐고 있어 모든 동작이 '틀을 어디로 옮기나'로 읽힌다. 걸음은 무겁고, 머리는 위험하면 두건 속으로 숨는다.
① 침대 틀 들이받기: 껍데기 뒤로 물러앉았다가 틀을 앞세워 온몸으로 밀어붙인다  ② 머리판 내리찍기: 틀을 머리 위로 눕혀 들었다가 발을 구르며 모서리로 찍는다  ③ 껍데기 터뜨리기: 머리와 틀을 껍데기 속으로 바짝 당겼다가 잎과 껍데기 조각을 터뜨리며 활짝 편다
원화가 바뀌는 순간 튀지 않게 자세를 '온몸의 자리와 각도'(state)로 바꿔 이어 그린 뒤, 그때 보이는 원화의 뼈로 되돌린다(realize). 손은 틀에, 발은 땅에 붙인다."""
import sys;sys.path[:0]=['/tmp/b2/17/lib','/tmp/b2/lib']
from mot import *
from card import EL,View,R2,wrap
import types
VIS={v:[i+1] for i,v in enumerate(('S','SP','SR','SA','SH','F','FQ','FU','FR','FA','B','BP','BQ','BR','BA'))};TI=6.0;TW=1.5
LIFT=(.95,1.25);SHADE=.66;ZP=dict(S=.215,F=.190,B=-.165)
def scale(n):
    p,v=n.rsplit('_',1);return .905*(.95 if p.startswith('head') else .50 if n=='body_FA' else .72 if v=='S' else .66 if p.startswith('shd') else .62 if v in('SR','SA','SH','S3','F') else .56)
TR=['spine','chest'];HD=['neck','head'];BS=dict(FR=1.04,FA=1.47)      # BS: 원화에 그려진 틀의 크기(F 를 1 로). 앞으로 다가온 만큼 크게 그려진 원화로 바뀔 때 크기가 튀지 않게 잇는다
ARM=dict(R=('armR','foreR','handR'),L=('armL','foreL','handL'));LG=dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'))
# 발목에서 발바닥까지(m). 그림마다 발목 점의 높이가 달라, 발은 발바닥으로 잇는다
H0={k:dict(R=a,L=b) for k,(a,b) in dict(S=(.195,.170),SP=(.170,.175),SR=(.180,.1425),SA=(.195,.155),SH=(.2075,.150),F=(.225,.130),FQ=(.1625,.2325),FU=(.225,.130),FR=(.1625,.150),FA=(.225,.100),B=(.175,.180),BP=(.1775,.180),BQ=(.175,.250),BR=(.115,.175),BA=(.2975,.095)).items()};H0={k:{q:x/math.cos(EL) for q,x in d.items()} for k,d in H0.items()}      # 그림의 세로는 18도 내려다본 만큼 늘려 놓았다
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
    def __init__(s,K):
        s.K=K;K.solve=types.MethodType(solve3,K);s.r={}
    def rest(s,v):
        if v not in s.r:_,_,W,P=s.K.solve(v,{});B=s.K.base[v];s.r[v]=(W,P,sum(B[n][0] for n in('hips','spine','chest','wpn')))
        return s.r[v]
    def state(s,v,c):
        """그 원화에서의 자세 글 → 온몸 상태. sh=dx,dy,돌림,z,rx,ry,크기 는 틀을 몸에서 더 옮기는 값(세상 축), SH= 는 세상 자리 그대로. gR/gL=(놓음 0~1, dx, dy, 손 돌림), hd=머리 자리"""
        K=s.K;B=K.base[v];W0,P0,t0=s.rest(v);g=lambda k,n=1:V(c.get(k,0.),n);st={};p=B['hips'][1];bs=BS.get(v,1.);st['hips']=np.array([p[0]+g('x')[0],p[1]+g('y')[0],B['hips'][0]+rad(g('hips')[0]),*(np.radians(g('hips',3)[1:]))])
        bl=g('bl')[0]
        for n in TR:
            a,p=B[n];q=g(n,3);st[n]=np.array([a+rad(q[0]),p[0],p[1]+bl*(.4 if n=='spine' else .6),rad(q[1]),rad(q[2])])
        for n in HD:o=g('hd',2) if n=='head' else np.zeros(2);st[n]=np.array([rad(g(n)[0]),o[0],o[1]])      # 머리는 그 원화의 두건 구멍을 따라가야 하므로 '그려진 자리에서 옮긴 값'만 잇는다
        for n in('armR','armL'):st['@'+n]=np.array(B[n][1][:2])
        _,_,W,P=K.solve(v,{**{k:c[k] for k in('x','y','hips',*TR) if k in c},'@spine':(0,bl*.4),'@chest':(0,bl*.6)});th=sum(B[n][0] for n in('hips','spine','chest','wpn'))+rad(sum(g(n)[0] for n in('hips','spine','chest')));q=g('sh',7)
        st['wpn']=np.array([P['wpn'][0]+q[0],P['wpn'][1]+q[1],th+rad(q[2]),q[3],rad(q[4]),rad(q[5]),(1+q[6])*bs])
        if 'SH' in c:q=g('SH',7);st['wpn']=np.array([q[0],q[1],rad(q[2]),q[3],rad(q[4]),rad(q[5]),(1+q[6])*bs])
        for X in 'RL':
            a,b,e=ARM[X];q=g('g'+X,5);st['g'+X]=np.array([q[1],q[2],rad(q[3]),1-q[0],q[4]]);st['a'+X]=np.array([B[n][0]+rad(g(n)[0]) for n in(a,b,e)])
            e=LG[X][2];q=g('foot'+X,4);st['f'+X]=np.array([P0[e][0]+q[0],P0[e][1]-H0[v][X]+q[1],zang(W0[e])+rad(q[2])])
            if 'F'+X in c:q=g('F'+X,3);st['f'+X]=np.array([q[0],q[1],zang(W0[e])+rad(q[2])])
        return st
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
        W0,P0,t0=s.rest(v)
        _,_,W,P=K.solve(v,c);w=st['wpn'];tc=h[2]+st['spine'][0]+st['chest'][0];Wi=W['chest'].T;M=Ry(deg(w[5]))@Rx(deg(w[4]))@Rz(deg(w[2]));zp=ZP[v[0]]      # zp: 틀 그림이 뼈보다 앞에 놓인 깊이. 기울일 때 뼈가 아니라 그림의 손잡이 자리가 제자리에 있게 한다
        o=Wi@(np.array([w[0],w[1],w[3]+zp])-M@np.array([0.,0.,zp])-P['chest'])-np.r_[B['wpn'][1],K.R.J['wpn'][2]-K.R.J['chest'][2]];c['@wpn']=o
        if abs(w[4])+abs(w[5])>1e-6:Lw=Wi@M;c['wpn']=np.array([deg(wrap(math.atan2(Lw[1,0],Lw[1,1])-B['wpn'][0])),deg(math.atan2(Lw[0,2],Lw[2,2])),deg(math.asin(max(-1,min(1,-Lw[1,2]))))])      # 틀은 세상 축으로 기울인다(몸이 누워 있어도 바닥에 납작하게)
        else:c['wpn']=deg(w[2]-tc-B['wpn'][0])
        for X in 'RL':
            g=st['g'+X];e=ARM[X][2];l=rot(-t0,P0[e][:2]-P0['wpn'][:2]);ph=wrap(zang(W0[e])-t0);z=w[6]/BS.get(v,1.);T=w[:2]+(M@np.array([(l[0]+g[0])*z,(l[1]+g[1])*z,0.]))[:2];s.limb(v,c,ARM[X],T,w[2]+ph+g[2],W,P,float(g[3]),st['a'+X])
            if X=='L':c['@hf']=(g[0],g[1],g[4]);c['hf']=deg(g[2])      # 틀 가장자리를 감싼 먼 손가락도 같이 미끄러진다
            f=st['f'+X];s.limb(v,c,LG[X],np.array([f[0],f[1]+H0[v][X]]),f[2],W,P,squash=0. if v[0]=='S' else .55)
        return c
LAG=dict(spine=.012,chest=.028,neck=.05,head=.075)
def play(R,T,segs,L,ex=None,fps=30,lag=1.,over={},hf=None,**m):
    """segs: [(시작, 원화)…], L: [(시각, 원화, '자세 글')…]. 원화 이름 앞에 ! 를 붙인 때부터는 앞과 잇지 않는다(보는 쪽이 바뀌는 끊기)"""
    G=[[]]
    for t,v,q in L:
        if v[0]=='!':G.append([]);v=v[1:]
        G[-1].append((t,R.state(v,ps(q))))
    for g in G:
        for (_,a),(_,b) in zip(g,g[1:]):      # 각도는 앞 값에서 가까운 쪽으로 이어지게
            for k,js in (('aR',[0,1,2]),('aL',[0,1,2]),('fR',[2]),('fL',[2]),*[(n,[0]) for n in TR]):
                for j in js:b[k]=b[k].copy();b[k][j]=a[k][j]+wrap(b[k][j]-a[k][j])
    snap9=lambda t:round(t*fps)/fps;segs=[(snap9(q[0]),*q[1:]) for q in segs];ix=[];n=0
    for i,q in enumerate(segs):
        if len(q)>2 and q[2]:n+=1
        ix.append(n)
    tr=[{k:[(t,d[k]) for t,d in g] for k in g[0][1]} for g in G]
    for k,q in over.items():tr[0][k]=[(t,V(v,len(tr[0][k][0][1]))) for t,v in q]      # 한 값만 따로 촘촘히 적을 때
    def fn(t,i):
        g=tr[ix[i]];t0=g['hips'][0][0];st={k:track(q,max(t0,t-LAG.get(k,0.)*lag)).copy() for k,q in g.items()}
        if ex:ex(t,st,segs[i][1])
        return R.realize(segs[i][1],st)
    c,x=bake(R.K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],fn,fps=fps,lag=False)
    for a,q in zip(x['vis'],segs):a[0]=math.floor(q[0]*1000+1e-6)/1000      # 바뀌는 때를 소수 셋째 자리에서 올리면(.2667→.267) 게임이 그 칸을 못 찾아 새 자세가 그림보다 1/30초 먼저 나온다 → 내려 적는다
    gg=[]
    for k in range(int(round(T*fps))+1):
        t=k/fps;i=max(i for i,q in enumerate(segs) if t>=q[0]-1e-6);q=float(track(tr[ix[i]]['wpn'],t)[6])/BS.get(segs[i][1],1.)
        if gg and i!=i0:gg.append([round(t-.002,3),gg[-1][1]])
        gg.append([round(t,3),round(q,3)]);i0=i
    if any(abs(q[1]-1)>.004 for q in gg):m['grow']={**m.get('grow',{}),'wpn':gg}
    if hf:m['grow']={**m.get('grow',{}),'hf':[list(q) for q in hf]}      # 앞뒤 순서는 쉬는 자세의 층으로만 정해져 손가락을 틀 뒤로 보낼 수 없다: 쥔 자리를 옮기는 동안은 크기 0 으로 접어 둔다
    x.update(m);return c,x
def loop(R,T,segs,f,fps=30,**m):
    c,x=bake(R.K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],lambda t,i:R.realize(segs[i][1],f(t,segs[i][1])),loop=True,fps=fps,lag=False);x.update(m);x['loop']=True;x.pop('cut',None);return c,x
# ---------------- 사슬: 잎·껍데기 끝
CN=['c0','c1','c2','c3','c4','c5','c6','tw'];BACK=['c0','c1','c2','c3']
CHAINS={**{n:dict(w=9.5-.4*j,c=4.6,g=0,wind=.5,gm=.25,max=14,up=.8,taper=.93,fl=.008) for j,n in enumerate(CN[:7])},'tw':dict(w=6.5,c=3.4,g=0,wind=1.2,gm=.35,max=24,up=.7,taper=.93)}
def fan(L):
    """[(시각, 벌림 도)] → 껍데기 끝이 한꺼번에 벌어지고(+) 오므라드는(−) bend 표. 위에서 아래로 물결치듯 조금씩 늦는다"""
    o={}
    for j,n in enumerate(CN[:7]):
        sg=1 if n in('c5','c6') else -1;d=.022*(j if j<4 else 2);k={'c4':.55,'c5':.3,'c6':.6}.get(n,1.);o[n]=[[round(max(0,t+d),3) if t>0 else 0,round(sg*a*.55*k,2),round(sg*a*1.15*k,2)] for t,a in L]
    return o
def rig(b):      # 흩날리는 조각: 마른 잎, 껍데기 판, 껍데기 끝
    b.chip('chA','F',[(648,250),(688,243),(724,292),(702,302),(664,276)],.19);b.chip('chB','B',[(478,330),(540,326),(566,372),(528,418),(470,410),(448,366)],.17);b.chip('chC','S',[(160,592),(200,545),(252,540),(242,574),(204,592)],.18)
def X(b):
    A=[0,1,2];tips=['c01','c11','c21','c31'];top=['tw1','c51','c01']
    return dict(kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.12,13,.36),('chest',.17,14,.34),('head',-.26,16,.26))},card=dict(keep='^$',aim=.36,wind=dict(idle=.6,walk=1.2,death=.1,burst=1.8),grow=['root','wpn','hf','up','armR','armL']),
        shed=dict(atk1=[[.86,7,['wpn',*tips],-1,1.1,A]],atk2=[[.36,3,top,0,.6,[0]],[.88,9,['wpn','c31'],0,1.2,A]],cast=[[.98,14,[*tips,*top],0,1.7,A],[1.10,8,tips,-1,1.3,A]],hit=[[.03,4,['chest','c01'],-1,.9,A]],death=[[.06,4,['chest',*tips],-1,.9,A],[1.02,5,['wpn'],0,.8,[0,2]],[1.38,9,[*tips,*top],0,1.2,A]]))
exec(open('/tmp/b2/17/act.py').read())
