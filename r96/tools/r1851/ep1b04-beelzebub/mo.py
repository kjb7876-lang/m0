"""최고급 호텔의 총주방장 · 탐식의 귀 베엘제붑 동작. 무거운 쇠팔이 어깨를 끌어내리고, 다른 손의 냄비에서는 김이 말려 오른다.
① 쇠팔 내리꽂기: 쇠팔을 머리 위로 치켜들고 몸을 뒤로 젖혔다가 크게 내디디며 내리꽂는다  ② 냄비 후려치기: 몸을 낮춰 냄비를 등 뒤로 돌렸다가 아래에서 위로 후려친다. 김이 곡선으로 따라온다  ③ 탐식: 쇠팔의 뚫린 입으로 김과 재를 빨아들여 몸이 부풀었다가 한꺼번에 뿜는다
자세는 17번의 틀처럼 '온몸의 자리와 각도'(state)로 바꿔 잇고, 그때 보이는 원화의 뼈로 되돌린다(realize). 두 팔은 세상 각도와 길이로, 발은 땅에 붙여, 앞치마는 다리를 따라 벌어지게 푼다."""
import sys;sys.path[:0]=['/tmp/b2/22','/tmp/b2/lib']
from mot import *
from card import EL,View,R2,wrap
from eng import PLATE
import types,os,importlib.util as _iu
_s=_iu.spec_from_file_location('puff18','/tmp/b2/18/puff.py');puff=_iu.module_from_spec(_s);_s.loader.exec_module(puff)
VIS={v:[i+1] for i,v in enumerate(('S','SP','SX','SR','SA','SY','F','FP','FQ','FR','FA','B','BP','BQ','BA'))};TI=5.6;TW=1.5
LIFT=(.95,1.25);SAT=1.0;SHADE=.68
KST=.85      # 김 크기
def scale(n):
    p,v=n.rsplit('_',1)
    return .80 if n in('pan_S','pan_F','pan_B','pan_FA') else .74 if v=='S' else .66 if p in('pan','!pan','!st','!sm','!cn') else .60 if p.startswith('leg') else .66 if p in('hnd','pn') else .60 if p in('armR','armL') else .64
TR=['spine','chest','neck','head'];ARM=dict(R=('armR','foreR','handR'),L=('armL','foreL','handL'));LG=dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'))
V=lambda x,n:np.r_[np.ravel(np.asarray(x,float)),np.zeros(n)][:n]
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
HEEL=dict(SP=dict(R=-33.))      # 그림에서 뒤꿈치가 들린 발(도). 나머지 발은 땅에 납작하다
MAXS=dict(SY=dict(L=1.32))      # 짧게(비스듬히) 그려진 팔은 조금 더 늘려도 된다
class Rig:
    def __init__(s,K):
        s.K=K;K.solve=types.MethodType(solve3,K);s.r={};S=K.C.pt['S'];s.ph={X:wrap(math.atan2(*(S['th'+X][1]-S['th'+X][0])[::-1])+math.pi/2) for X in 'RL'};s.d={X:S['ft'+X][1]-S['ft'+X][0] for X in 'RL'}
    def rest(s,v):
        if v not in s.r:_,_,W,P=s.K.solve(v,{});s.r[v]=(W,P)
        return s.r[v]
    def tip(s,v,n):
        v=v if n in s.K.C.pt[v] else 'S';a,_=s.K.C.mat(v,n);J,T=s.K.C.pt[v][n];return R2(-a)@(T-J)
    def foot0(s,v,X):
        """그 원화에서 발이 납작할 때의 발목 자리, 그림의 발 기울기, 뼈의 기준 각도"""
        W0,P0=s.rest(v);e='ft'+X;h=rad(HEEL.get(v,{}).get(X,0.));w=zang(W0[e])
        if abs(h)<1e-6:return P0[e][:2],0.,w
        b=P0[e][:2]+R2(w)@s.tip(v,e);return b-R2(w-h)@s.tip(v,e),h,w-h
    def pan(s,v):return ('pnB','R') if v[0]=='B' else ('pan','L')
    def two2(s,v,X,sh,T,sg,l1,l2,f1,f2):
        d=float(np.hypot(*(T-sh)));m=max(1.,min(MAXS.get(v,{}).get(X,1.16),d/((l1+l2)*.997)));a,b=two(sh,T,l1*m,l2*m,sg);return a-f1,b-f2,m
    def state(s,v,c):
        """그 원화에서의 자세 글 → 온몸 상태. aR/aL = 그려진 팔에서 더 돌릴 각도, HR/HL = 주먹(쥔 자리)의 세상 자리[, 팔꿈치 방향, 손목 꺾임, 뻗기(0 이 아니면 그 자리 쪽으로 팔 길이의 이 배만큼)], pn = 냄비 더 돌림, PN = 냄비 세상 각도(S 그림 기준), fR/fL = 발 옮김, FR/FL = 발 세상 자리, k = 앞치마 세 줄 더 벌림, cn = 통팔, PP = 떨어진 냄비 자리"""
        K=s.K;B=K.base[v];W0,P0=s.rest(v);g=lambda k,n=1:V(c.get(k,0.),n);st={};p=B['hips'][1];st['hips']=np.array([p[0]+g('x')[0],p[1]+g('y')[0],B['hips'][0]+rad(g('hips')[0]),*np.radians(g('hips',3)[1:])]);bl=g('bl')[0]
        for n in TR:
            a,p=B[n];q=g(n,3);o=g('hd',2) if n=='head' else np.array([0.,bl*(.4 if n=='spine' else .6 if n=='chest' else 0.)]);st[n]=np.array([a+rad(q[0]),p[0]+o[0],p[1]+o[1],rad(q[1]),rad(q[2])])
        _,_,W,P=K.solve(v,{**{k:c[k] for k in('x','y','hips','spine','chest') if k in c},'@spine':(0,bl*.4),'@chest':(0,bl*.6)});wc=zang(W['chest'])
        for X in 'RL':
            a,b,e=ARM[X];o=np.asarray(B[a][1],float)[:2]+g('s'+X,2);st['@'+a]=o;sh=P['chest'][:2]+rot(wc,o);pk,pe,tv=np.asarray(B[b][1],float)[:2],np.asarray(B[e][1],float)[:2],s.tip(v,e);l1,l2,l3=np.hypot(*pk),np.hypot(*pe),np.hypot(*tv);f1,f2,f3=(math.atan2(q[1],q[0]) for q in(pk,pe,tv));m=1.
            if 'H'+X in c:
                q=V(c['H'+X],5);d_=q[:2]-sh;q[:2]=sh+d_/max(1e-6,np.hypot(*d_))*(l1+l2+l3)*q[4] if q[4] else q[:2];k1=P0[b][:2]-P0[a][:2];k2=P0[e][:2]-P0[b][:2];sg=q[2] or (-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1);w1,w2,m=s.two2(v,X,sh,q[:2],sg,l1,l2+l3,f1,f2);A=[w1,w2,w2+f2-f3+rad(q[3])]
            else:A=[wc+B[a][0]+rad(g(a)[0])];A.append(A[0]+B[b][0]+rad(g(b)[0]));A.append(A[1]+B[e][0]+rad(g(e)[0]))
            st['a'+X]=np.array([*A,l1*m,l2*m])
            F0,h,_=s.foot0(v,X);q=g('foot'+X,3);st['f'+X]=np.array([F0[0]+q[0],q[1]+(0. if v[0]=='S' else F0[1]),h+rad(q[2])])      # 옆은 땅에서 든 높이, 앞·뒤는 발목의 높이
            if 'F'+X in c:q=g('F'+X,3);st['f'+X]=np.array([q[0],q[1],rad(q[2])])
        n,X=s.pan(v);st['pn']=np.array([st['a'+X][2]+B[n][0]+rad(g('pn')[0])]) if 'PN' not in c else np.radians(g('PN'))
        q=g('cn',2);st['cn']=np.array([wc+B['cn0'][0]+rad(q[0]),wc+B['cn0'][0]+rad(q[0])+B['cn1'][0]+rad(q[1])]);st['k']=g('k',4);st['PP']=g('PP',3)
        return st
    def limb(s,v,c,b,T,ang,W,P,squash=0.):
        B=s.K.base[v];a,k,e=b;pk,pe=np.asarray(B[k][1],float)[:2],np.asarray(B[e][1],float)[:2];l1,l2=np.hypot(*pk),np.hypot(*pe);f1,f2=math.atan2(pk[1],pk[0]),math.atan2(pe[1],pe[0]);W0,P0=s.rest(v)
        k1=P0[k][:2]-P0[a][:2];k2=P0[e][:2]-P0[k][:2];sg=-1 if k1[0]*k2[1]-k1[1]*k2[0]>0 else 1;d=float(np.hypot(*(T-P[a][:2])));full=l1+l2;m=max(1.,d/(full*.992))
        if squash:r0=float(np.hypot(*(P0[e][:2]-P0[a][:2])));m=max(m,1.) if d>=r0 else max((d/r0)**squash,d/(full*.992))
        d1,d2=two(P[a][:2],T,l1*m,l2*m,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[s.K.R.P[a]])
        for n,x in zip(b,(wrap(t1-tp-B[a][0]),wrap(t2-t1-B[k][0]),wrap(ang-t2-B[e][0]))):c[n]=np.array([deg(x)])
        if abs(m-1)>1e-4:c['@'+k]=pk*(m-1);c['@'+e]=pe*(m-1)
    def realize(s,v,st):
        K=s.K;B=K.base[v];h=st['hips'];p=B['hips'][1];c=dict(x=h[0]-p[0],y=h[1]-p[1],hips=np.array([deg(h[2]-B['hips'][0]),deg(h[3]),deg(h[4])]) if abs(h[3])+abs(h[4])>1e-6 else deg(h[2]-B['hips'][0]))
        for n in TR:a,p=B[n];q=st[n];c[n]=np.array([deg(q[0]-a),deg(q[3]),deg(q[4])]) if abs(q[3])+abs(q[4])>1e-6 else deg(q[0]-a);c['@'+n]=(q[1]-p[0],q[2]-p[1])
        for n in('armR','armL'):c['@'+n]=st['@'+n]-np.asarray(B[n][1],float)[:2]
        W0,P0=s.rest(v);_,_,W,P=K.solve(v,c);wc=zang(W['chest'])
        for X in 'RL':
            a,b,e=ARM[X];A=st['a'+X];pr=wc
            for n,w in zip((a,b,e),A):c[n]=deg(wrap(w-pr-B[n][0]));pr=w
            for n,l in((b,A[3]),(e,A[4])):pk=np.asarray(B[n][1],float)[:2];q=l/max(np.hypot(*pk),1e-6)-1;c['@'+n]=pk*q
        n,X=s.pan(v);c[n]=deg(wrap(st['pn'][0]-st['a'+X][2]-B[n][0]))
        if st['PP'][2]>.001:      # 손에서 떨어진 냄비: 세상 자리로 옮긴다
            _,_,W,P=K.solve(v,c);u=st['PP'];T=np.r_[P[n][:2]*(1-u[2])+u[:2]*u[2],P[n][2]];pa=K.R.P[n];c['@'+n]=(W[pa].T@(T-P[n]))[:2]
        c['cn0']=deg(wrap(st['cn'][0]-wc-B['cn0'][0]));c['cn1']=deg(wrap(st['cn'][1]-st['cn'][0]-B['cn1'][0]));_,_,W,P=K.solve(v,c)
        for X in 'RL':
            f=st['f'+X];F0,h0,w0=s.foot0(v,X);th=f[2];tv=R2(w0)@s.tip(v,'ft'+X);A0=np.array([f[0],f[1]+(F0[1] if v[0]=='S' else 0.)])
            if v[0]=='S':piv=tv if th<0 else np.array([-.05,-.165]);T=A0+piv-R2(th)@piv
            else:T=A0
            s.limb(v,c,LG[X],T,w0+th,W,P,squash=0. if v[0]=='S' else .55)
            q=wrap((th if th>0 else th*.12)-th) if v[0]=='S' else 0.;c['ty'+X]=deg(wrap(q-(rad(-HEEL[v][X]) if X in HEEL.get(v,{}) else 0.)))      # 뒤꿈치가 들리면 발가락은 땅에 남는다
        hw,h0=zang(W['hips']),zang(W0['hips']);a={};a0={}
        for X in 'RL':a[X]=wrap(hw+B['th'+X][0]+rad(float(np.ravel(c['th'+X])[0]))+s.ph[X]);a0[X]=wrap(zang(W0['th'+X])+s.ph[X])
        if v[0]=='S':dL=max(a.values())-max(a0.values());dR=min(a.values())-min(a0.values())
        else:dR,dL=a['R']-a0['R'],a['L']-a0['L']
        G=.50 if v[0]=='S' else .55;fo=.30+.70*min(1.,max(0.,st['k'][3]));tilt=-(hw-h0)*(1-fo);cl=lambda x:max(-42.,min(42.,x))
        for n,d,q in(('kR',dR,0),('km',.5*(dR+dL),1),('kL',dL,2)):c[n]=cl(deg(G*d*(1-.5*min(1.,st['k'][3]))+tilt)+st['k'][q])
        return c
LAG=dict(spine=.012,chest=.028,neck=.045,head=.065,pn=.035)
def ribbon(R,v,Q):
    """길 위의 점 일곱(0 = 지금 자리, 뒤로 갈수록 옛 자리) → 김 띠 뼈 여섯"""
    B=R.K.base[v];c={'@ar0':Q[0]-np.asarray(B['ar0'][1],float)[:2]};pr=0.;th=0.
    for i in range(6):
        d=Q[i+1]-Q[i];l=float(np.hypot(*d));th=math.atan2(d[1],d[0]) if l>.004 else th
        o=np.asarray(B[f'ar{i+1}'][1],float)[:2] if i<5 else R.tip('S','ar5');w=th-math.atan2(o[1],o[0]);c[f'ar{i}']=np.array([deg(wrap(w-pr-B[f'ar{i}'][0]))]);pr=w
        if i<5:c[f'@ar{i+1}']=o*(max(l,.02)/float(np.hypot(*o))-1)
    return c
def play(R,T,segs,L,ex=None,fps=30,lag=1.,over={},over2={},arc=None,**m):
    """segs: [(시작, 원화)…], L: [(시각, 원화, '자세 글')…]. 글에 tR/tL/tP=±1 을 적으면 그 팔(냄비)이 앞 자세에서 그쪽(+ 반시계)으로만 돈다. 원화 이름 앞의 ! 는 앞과 잇지 않는 끊기"""
    G=[[]]
    for t,v,q in L:
        if v[0]=='!':G.append([]);v=v[1:]
        d=ps(q);G[-1].append((t,R.state(v,d),{**{k:float(d[k][0]) for k in('tR','tL','tP') if k in d},'q':'aR' if v[0]=='B' else 'aL'}))
    def near(a,b,h):
        x=a+wrap(b-a)
        if h<0 and x-a>.25:x-=PI2
        if h>0 and x-a<-.25:x+=PI2
        return x
    for g in G:
        for (_,a,_h),(_,b,h) in zip(g,g[1:]):
            for k,js,t in (('fR',(2,),0),('fL',(2,),0),*[(n,(0,),0) for n in TR]):
                for j in js:b[k]=b[k].copy();b[k][j]=near(a[k][j],b[k][j],t)
            for k,N,t in(('aR',3,h.get('tR',0)),('aL',3,h.get('tL',0)),('cn',2,0)):      # 팔: 첫 마디만 도는 쪽을 정하고, 다음 마디는 앞 마디와의 꺾임이 이어지게
                y=b[k].copy();y[0]=near(a[k][0],b[k][0],t)
                for j in range(1,N):y[j]=y[j-1]+near(a[k][j]-a[k][j-1],b[k][j]-b[k][j-1],0)
                b[k]=y
            q=h['q'];b['pn']=b[q][2:3]+near(a['pn'][0]-a[q][2],b['pn'][0]-b[q][2],h.get('tP',0))
    snap9=lambda t:round(t*fps)/fps;segs=[(snap9(q[0]),*q[1:]) for q in segs];ix=[];n=0
    for i,q in enumerate(segs):
        if len(q)>2 and q[2]:n+=1
        ix.append(n)
    tr=[{k:[(t,d[k]) for t,d,_ in g] for k in g[0][1]} for g in G]
    for O,j in((over,0),(over2,-1)):
        for k,q in O.items():tr[j][k]=[(t,V(v,len(tr[j][k][0][1]))) for t,v in q]
    def fn(t,i):
        g=tr[ix[i]];t0=g['hips'][0][0];st={k:track(q,max(t0,t-LAG.get(k,0.)*lag)).copy() for k,q in g.items()}
        if ex:ex(t,st,segs[i][1])
        c=R.realize(segs[i][1],st)
        if arc and 'f' in arc:c.update(ribbon(R,segs[i][1],arc['f'](t,path)))
        elif arc:
            t0,t1,dt,rise,wob=arc['w'];dt=max(dt,(min(t,t1)-arc.get('ta',9.))/6);q=[path(min(t1,max(t0,t-j*dt)))+np.array([wob*S_(j*1.3+t*9)*j/6,rise*max(0.,min(t,t1+.4)-max(t0,min(t1,t-j*dt)))*j/6]) for j in np.linspace(0,6,31)];q=np.array([arc['sh'](p_) for p_ in q] if arc.get('sh') else q);d_=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];q=[np.array([np.interp(x_,d_,q[:,k_]) for k_ in(0,1)]) for x_ in np.linspace(0,max(d_[-1],1e-4),7)];c.update(ribbon(R,segs[i][1],q))
        return c
    memo={}
    def path(t):      # 그때 냄비(또는 주먹)의 자리
        k=round(t,3)
        if k not in memo:
            i=max(j for j,q in enumerate(segs) if q[0]<=t+1e-6);g=tr[ix[i]];v=segs[i][1];st={k_:track(q,max(g['hips'][0][0],t-LAG.get(k_,0.)*lag)).copy() for k_,q in g.items()};_,_,W,P=R.K.solve(v,R.realize(v,st));n=arc.get('b') or R.pan(v)[0];memo[k]=(P[n]+W[n]@np.r_[R.tip(v,n)*arc.get('u',.5),0.])[:2]
        return memo[k]
    c,x=bake(R.K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],fn,fps=fps,lag=False)
    for a,q in zip(x['vis'],segs):a[0]=math.floor(q[0]*1000+1e-6)/1000
    x.update(m);return c,x
def loop(R,T,segs,f,fps=30,**m):
    c,x=bake(R.K,T,[(q[0],q[1],VIS[q[1]]) for q in segs],lambda t,i:R.realize(segs[i][1],f(t,segs[i][1])),loop=True,fps=fps,lag=False)
    for a,q in zip(x['vis'],segs):a[0]=math.floor(q[0]*1000+1e-6)/1000
    x.update(m);x['loop']=True;x.pop('cut',None);return c,x
# ---------------- 사슬: 앞치마 단 셋, 허리 매듭 자락, 코트 뒷자락, 김 둘
CHAINS=dict(c0=dict(w=8.4,c=4.2,g=0,wind=.6,gm=.30,max=16,up=.55,taper=.93,fl=.01),c1=dict(w=9.4,c=4.6,g=0,wind=.4,gm=.25,max=11,up=.55,taper=.93,fl=.01),c2=dict(w=8.4,c=4.2,g=0,wind=.6,gm=.30,max=16,up=.55,taper=.93,fl=.01),
 tw=dict(w=6.8,c=3.4,g=0,wind=.8,gm=.35,max=22,up=.6,taper=.94),tl=dict(w=8.5,c=5.,g=0,wind=.45,gm=.30,max=3.5,up=.6,taper=.94),st=dict(w=9.,c=5.4,g=0,wind=.35,gm=0.,max=9,up=1.,taper=.92),sb=dict(w=9.,c=5.4,g=0,wind=.35,gm=0.,max=9,up=1.,taper=.92))
def hem(L):
    """[(시각, 벌림 도, 쏠림 도)] → 앞치마 단 bend 표. 벌림은 바깥으로, 쏠림은 + 가 오른쪽(앞)"""
    o={}
    for n,sg,d,k in(('c0',-1,.02,1.),('c1',0,.035,.7),('c2',1,.0,1.),('tw',.6,.05,1.3),('tl',-1,.04,1.1)):
        N=3 if n=='tl' else 2;o[n]=[[round(max(0,t+d),3) if t>0 else 0,*[round((sg*a+s)*k*(.5+.5*j),2) for j in range(N)]] for t,a,s in L]
    return o
CURL=[-8,-12,-30,16,32]      # 그려진 김은 짧게 말려 있다: 옆으로 누운 마디를 세우고 끝을 펴서 길게 오르는 S 자로
def steam(T,per=3,k=1.):
    """김: 밑동은 냄비에 붙고 끝으로 갈수록 크게, 늦게 휘어 말려 오른다"""
    A=[2.5*k,4*k,5.5*k,7*k,8*k];return {'st':wave(5,A,per,T,ph=.4,lag=1.05,bias=CURL),'sb':wave(5,A,per,T,ph=2.2,lag=1.05,bias=[-q for q in CURL])}
def whip(T,per,k,L,up=.6):
    """냄비를 휘두를 때의 김: 물결에 더해 L=[(시각, 온 도)] 만큼 줄기가 뒤로 눕는다(+ 가 반시계). up = 밑동에서 끝으로 갈수록 더 눕는 정도"""
    A=[2.5*k,4*k,5.5*k,7*k,8*k];N=int(round(T/.04));w=np.array([1+up*(j-2)/2 for j in range(5)])/5;o=[];o2=[]
    for i in range(N+1):
        t=T*i/N;f=float(np.ravel(track([(a,(b,)) for a,b in L],t))[0]);o.append([round(t,3),*[round(CURL[j]+A[j]*S_(PI2*per*t/T+.4-j*1.05)+f*w[j],1) for j in range(5)]]);o2.append([round(t,3),*[round(-CURL[j]+A[j]*S_(PI2*per*t/T+.4-j*1.05)+f*w[j],1) for j in range(5)]])
    return {'st':o,'sb':o2}
def sway(T,per,k=1.,ph=0.):return {n:wave(3 if n=='tl' else 2,[a*.5*k,a*k,a*1.2*k][:3 if n=='tl' else 2],per,T,ph=ph+j*.8) for j,(n,a) in enumerate((('c0',2.4),('c1',1.6),('c2',2.4),('tw',5.),('tl',3.4)))}
# ---------------- 뼈대·조각 보태기
# 가닥 김: 굵은 띠 하나가 아니라 먹선 있는 가는 줄기 여럿이 갈라지며 꼬인다. (굵기, 밝기, 끝에서 벌어짐 m, 물결 m, 어긋남, 길이)
STRAND=dict(pan=((.98,1.,-.01,.026,0.,1.),(.78,.92,.15,.036,1.6,.92),(.62,.96,-.13,.032,3.4,.80)),iron=((.62,.62,.0,.020,.4,.94),(.44,.55,-.12,.032,2.2,.80)),
 jet=((.95,1.,(12,15,0.,185),0,0,1.02),(.86,.93,(31,12,1.2,-205),0,0,.84),(.92,.87,(-16,14,2.6,195),0,0,.96),(.66,.96,(1,20,3.8,-180),0,0,.66),(.72,.92,(-35,14,5.,190),0,0,.74)))      # 뿜는 김: (처음 기울기 도, 물결 도, 어긋남, 끝에서 말리는 도)
ARCS=[(v,z+d*i,*q) for v,z,d,n in(('SX',-.056,-.003,'pan'),('FQ',.066,.003,'pan'),('BQ',-.062,-.002,'pan'),('SA',.094,.003,'iron'),('FA',.094,.003,'iron'),('BA',-.062,-.002,'iron'),('SY',.112,-.004,'jet'),('FR',.112,-.004,'jet'),('B',-.064,-.003,'jet')) for i,q in enumerate(STRAND[n])]
def strand(b,name,slot,z,k,tint,sp,wv,ph,ln):
    """원화의 김 한 줄기를 곧게 펴서 띠 뼈 여섯(쉬는 자세는 .2 m 씩 곧은 줄)에 얹는다. 끝으로 갈수록 sp 만큼 비껴나고 wv 만큼 물결친다"""
    from card import grid,normals
    C=b.C;q=C.D['!st_ST'];Q,h,F,uv=grid(q,14);X=Q+np.array([q['x0'],q['y0']]);p=np.array(b.c.STP,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];u=np.linspace(0,1,241);D=np.stack([np.interp(u*d[-1],d,p[:,i]) for i in(0,1)],1);D=np.stack([np.convolve(np.pad(D[:,i],12,mode='edge'),np.ones(25)/25,'valid') for i in(0,1)],1)
    T=np.gradient(D,axis=0);T/=np.hypot(*T.T)[:,None];i=np.argmin(((X[:,None]-D[None])**2).sum(-1),1);e=X-D[i];al=(e*T[i]).sum(1)*((i==0)|(i==240));la=e[:,0]*T[i][:,1]-e[:,1]*T[i][:,0]      # 줄기를 따라간 자리, 옆으로 비낀 거리(그림은 y 가 아래)
    n6=[f'ar{j}' for j in range(6)];J=C.R.J['ar0'][:2];l=float(np.hypot(*(C.R.T['ar0'][:2]-J)));f=u[i];x=np.clip(f*5.5*ln+al/365/l,-.2,5.99);y=la*k/365+(0 if isinstance(sp,tuple) else sp)*f**1.25+wv*np.sin(f*8.+ph)*np.minimum(1,f*3)
    if isinstance(sp,tuple):      # 가운데 줄을 곡선으로 그린다: 물결치다 끝이 원화의 김처럼 갈고리로 말린다
        g=np.linspace(0,1,241);o=np.radians(sp[0]+sp[1]*np.sin(g*7.5+sp[2])*np.minimum(1,g*3)+sp[3]*np.clip((g-.60)/.40,0,1)**1.5);ds=5.6*ln*l/240*np.where(g>.60,.62,1.);cx=np.r_[0,np.cumsum(np.cos(o)[:-1]*ds[:-1])];cy=np.r_[0,np.cumsum(np.sin(o)[:-1]*ds[:-1])];m=la*k/365;t_=al*k/365;x=np.clip((cx[i]+np.cos(o[i])*t_-np.sin(o[i])*m)/l,-.2,5.99);y=cy[i]+np.sin(o[i])*t_+np.cos(o[i])*m
    P=np.c_[J[0]+x*l,J[1]+y,z+h*.5];a=np.clip(np.floor(x),0,5).astype(int);r=np.clip(x-a,0,1);W=[{n6[o]:1.} if o==5 or g<.01 else {n6[o]:float(1-g),n6[o+1]:float(g)} for o,g in zip(a,r)];N=normals(P,F)
    if N[:,2].sum()<0:F=F[:,[0,2,1]];N=-N
    C.M.add(P,F,b.at.uv('!st_ST',uv[:,0],uv[:,1]),W,N,(tint,)*3,0.,name,slot=slot)
def rig(b):
    a_,q_=puff.make(208);lo_=np.array([.12,.24,.82]);hi_=np.array([.19,.40,1.]);c_=(np.clip(lo_+(hi_-lo_)*q_[...,None]*1.25,0,1)*255).astype(np.uint8)      # 18번 숨결보다 조금 하얀 김(붉은 바닥 위에서도 보이게)
    b.at.put('puff',c_,a_,lo=3)
    b.chip('chA','F',[(436,560),(520,590),(500,612),(450,604)],.17);b.chip('chB','S',[(540,740),(600,752),(596,790),(548,800)],.15);b.chip('chC','SA',[(520,700),(600,690),(618,760),(560,790)],.13)
def plates(b):
    C=b.C;A=b.c.ART
    def own(dst,src,names,**ov):      # 같은 원화 조각을 다른 묶음에도 단다(몸만 다른 걷기 원화들)
        for q in A[src]['PC']:
            n,_,W,z=q[:4];o=dict(q[4]) if len(q)>4 else {}
            if n not in names:continue
            k={x:o[x] for x in PLATE if x in o and x not in('scale','slot')};k.update(ov);z=k.pop('z',z);C.plate(f'{n}_{src}',src,b.slot[dst],z,b.W(W),name=f'{n}_{src}>{dst}',**{**dict(rel=4,p=4,eps=9,gs=24),**k})
    own('SX','FR',['hnd'],z=-.045,tint=.92);own('SY','S',['armR'],z=.10)
    for d in('FP','FQ'):own(d,'F',['armR','hnd','pan'])
    own('FP','F',['legL']);own('FQ','F',['legR'])
    for d in('BP','BQ'):own(d,'B',['armL','pn','pan'])
    own('BP','B',['legR']);own('BQ','B',['legL'])
    PX=b.c.ART['S']['PX']
    for v in VIS:      # 김
        ch='sb' if v[0]=='B' else 'st';w=f'st{v}';C.V[w]=View(PX/KST,0,0);C.pt[w]={};C.paint(w,**{ch:b.c.STP if ch=='st' else b.c.mir(b.c.STP)});C.plate('!st_ST' if ch=='st' else '!sm_MT',w,b.slot[v],{'S':-.044,'F':.076,'B':-.058}[v[0]],C.pc[ch],gs=19,p=4.,eps=7,rel=3,name=f'st_{v}')
    for m_,(v,z,*q_) in enumerate(ARCS):strand(b,f'arc{m_}_{v}',b.slot[v],z,*q_)      # 휘두른 길에 남는 줄기: 냄비는 김, 쇠팔은 그을음
    for v in('SA','SY'):      # 뒤로 돌린 냄비(좌우를 뒤집은 그림)
        w=f'pn{v}';C.V[w]=View(PX,0,0);C.pt[w]={};C.paint(w,pan=((1023-684,603),(1023-735,648)));C.plate('!pan_MX',w,b.slot[v],-.05,{'pan':1},gs=44,name=f'pan_{v}')
    w='cnSY';C.V[w]=View(PX,0,0);C.pt[w]={};C.paint(w,cn0=((611,337),(678,420)),cn1=((678,420),(739,548)));C.plate('!cn_MR',w,b.slot['SY'],.105,['cn0','cn1'],gs=27,p=5.,eps=9,rel=3,name='cn_SY')
exec(compile(open('/tmp/b2/22/act.py').read(),'/tmp/b2/22/act.py','exec'))
def X(b):
    A_=[0,1,2];(u0,v0),(u1,v1)=b.at.uv('puff',0.,0.),b.at.uv('puff',1.,1.)
    suns=dict(uv=[round(float(q),5) for q in(u0,v0,u1,v1)],clips=PUFF)
    for n_,L_ in suns['clips'].items():
        for d_ in L_:assert d_['b'] in b.C.R.J,(n_,d_['b'])
    rc=lambda n:[round(float(q),4) for q in b.C.R.T[n]-b.C.R.J[n]]      # 그림판이 이 끝점들까지 넓어진다: 두 손·통팔·냄비·김·휘두른 띠
    return dict(reach={n:rc(n) for n in('handR','handL','cn1','pan','pnB','st4','sb4','ar0','ar2','ar4','ar5')},kick={n:[0,s,0,w,z] for n,s,w,z in(('spine',.12,13,.34),('chest',.17,14,.32),('head',-.26,16,.26),('armR',.16,11,.26),('armL',.18,12,.26),('pan',.30,13,.22))},
        card=dict(keep='^$',aim=.34,wind=dict(idle=.5,walk=1.1,death=.1,burst=1.8),grow=['root','chest','armR','cn0','pan','pnB','st0','sb0','ar0']),suns=suns,shed=SHED)
