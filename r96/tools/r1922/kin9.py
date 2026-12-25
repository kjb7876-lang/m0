"""코어가 몸을 끄는 뼈 풀이.
· 코어(core)는 가슴의 자식 뼈지만 자리와 기울기를 세상 기준으로 적고(cor), 두 손은 늘 손잡이를 따라간다(hold).
· 앞·뒤 보기의 팔꿈치와 무릎은 굽는 만큼을 옆(그림 안)과 깊이(보는 쪽·뒤쪽)로 나눠 갖는다: 그림 안에서만 굽히면 팔꿈치가 닭날개처럼 서고 무릎이 개구리처럼 벌어진다.
· 치마 세 폭은 거들 뼈 k0·k1·k2 가 허벅지를 따라 밀어 준다: 다리가 앞자락을 뚫고 나오지 않는다."""
import sys;sys.path[:0]=['/tmp/pup','/tmp/kn4','/tmp/my']
from hum import *
TE=math.tan(math.radians(18));GLOW=None
r2=lambda a:np.array([[C_(a),-S_(a)],[S_(a),C_(a)]])
q9=lambda c,n,k:np.r_[np.ravel(c.get(n,0.)),np.zeros(k)][:k]
def rot(x,a):x=np.asarray(x,float);K=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]);return np.eye(3)+S_(a)*K+(1-C_(a))*K@K
def aim3(W0,a0,e):
    """쉬는 방향 a0(라디안, 그림 안)을 향하던 뼈를 공간 방향 e 로: 그림 안에서 돌린 뒤 보는 쪽으로 기울인다"""
    q=math.hypot(e[0],e[1]);al=math.atan2(e[1],e[0]) if q>.08 else a0;return rot((S_(al),-C_(al),0.),math.atan2(e[2],q))@Rz(deg(wrap(al-a0)))@W0
def bend3(S,A,l1,l2,h0,out,we,fz,ks=1.,fl=0.):
    """마디 둘: 뿌리 S, 끝 A(3차원) → 관절 E, 늘린 배율 k, 모자란 길이. h0 쉴 때 옆으로 나온 만큼(부호), 더 굽는 몫은 we 만큼 out 쪽(그림 안), 나머지는 fz 쪽(깊이)"""
    d=A-S;L=float(np.linalg.norm(d));k=min(max(L/((l1+l2)*.9985),1.),ks);a1,a2=l1*k,l2*k;M=min(max(L,abs(a1-a2)+1e-3),(a1+a2)*.9995);u=d/max(L,1e-6);a=(a1*a1-a2*a2+M*M)/(2*M);h=math.sqrt(max(a1*a1-a*a,0.));n=np.array([-u[1],u[0],0.]);n/=max(np.linalg.norm(n),1e-6);f=np.array([0,0,1.])-u*u[2];f/=max(np.linalg.norm(f),1e-6)
    hi=h0+we*(h-abs(h0))*out if h>abs(h0) else h*(1 if h0>0 else -1);hi=max(-h,min(h,hi))*(1-2*fl);return S+u*a+n*hi+f*fz*math.sqrt(max(h*h-hi*hi,0.)),S+u*M,k,max(L-(a1+a2)*.9995,0.)
class Kin9(Kin):
    """조종값에 더해 쓰는 말: cor=(dx, dy, 돌림, 깊이) 쉬는 자리에서 코어가 옮긴 만큼(m, 도), t_뼈=(dx, dy, 깊이) 그 뼈를 세상 방향으로 옮김, w_뼈=3×3 세상 방향을 그대로"""
    def __init__(s,C,wings,wk=.35,painted=False):
        super().__init__(C,wings,wk,painted);s.b0={}
        if GLOW:C.M.GLOW=GLOW(C)
    def rest(s,v):
        if v not in s.b0:_,_,W,P=s.solve(v,{});s.b0[v]=(W,P)
        return s.b0[v]
    def solve(s,v,c):
        B=s.base[v];R=s.R;W={};P={};Lq={};Lp={}
        for n in s.bn:
            pa=R.P[n];a,p=B[n]
            if pa is None:W[n]=np.eye(3);P[n]=np.r_[p,0.];Lq[n]=np.eye(3);Lp[n]=P[n];continue
            d=np.atleast_1d(np.asarray(c.get(n,0.),float));l=Rz(math.degrees(a)+d[0])
            if len(d)>1:l=Ry(d[1])@Rx(d[2] if len(d)>2 else 0)@l
            o=np.r_[p,R.J[n][2]-R.J[pa][2]]
            if n=='hips':o=o+np.array([q9(c,'x',1)[0],q9(c,'y',1)[0],0.])
            if 't_'+n in c:o=o+W[pa].T@q9(c,'t_'+n,3)
            if 'w_'+n in c:l=W[pa].T@np.asarray(c['w_'+n],float).reshape(3,3)
            if n=='core' and 'cor' in c:
                k=q9(c,'cor',4);W0,P0=s.rest(v);o=W[pa].T@(P0[n]+np.array([k[0],k[1]+k[3]*TE,k[3]])-P[pa]);l=W[pa].T@Rz(k[2])@W0[n]
            Lq[n]=l;Lp[n]=o;W[n]=W[pa]@l;P[n]=P[pa]+W[pa]@o
        return Lq,Lp,W,P
class Hum9(Hum):
    """발 디딤 + 치마 거들 뼈. sag: 앞뒤 보기 {보기: 앞 +1, 뒤 -1}"""
    def geo(s,v,k):
        a,b,e,l1,f1,l2,f2=s.b[v][k];W0,P0=s.base(v);A,B,C=(P0[q][:2] for q in(a,b,e));u=(C-A)/np.linalg.norm(C-A);h0=float((B-A)@np.array([-u[1],u[0]]));return a,b,e,l1,l2,h0,math.atan2(*(B-A)[::-1]),math.atan2(*(C-B)[::-1]),W0,P0
    def legs(s,v,c):
        if v not in s.sag:c=super().legs(v,c)
        else:
            c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in c.items()};_,_,W,P=s.K.solve(v,c);g=s.sag[v];wd=float(np.ravel(c.get('wd',.18))[0])
            for x in 'RL':
                a,b,e,l1,l2,h0,a1,a2,W0,P0=s.geo(v,x);f=q9(c,'foot'+x,4);out=-1. if x=='R' else 1.;A=P0[e]+np.array([f[0],f[1],0.])+np.array([0,0,f[3]*g]);S=P[a].copy()
                E,T,k,_=bend3(S,A,l1,l2,h0,out,wd,g,1.045);z=max(0.,E[2]-S[2],T[2]-S[2]);t=np.array([0,-z*TE,-z]);d1,d2=(E-S)/np.linalg.norm(E-S),(T-E)/np.linalg.norm(T-E)
                c['w_'+a]=aim3(W0[a],a1,d1);c['w_'+b]=aim3(W0[b],a2,d2);fr=.28*wrap(math.atan2(d2[1],d2[0])-a2);c['w_'+e]=Rx(-g*.42*f[2])@Rz(deg(max(-.22,min(.22,fr)))+(f[2]*.0))@W0[e];c['t_'+a]=t;c['t_'+b]=(k-1)*l1*d1;c['t_'+e]=(k-1)*l2*d2
        return s.skirt(v,c)
    def skirt(s,v,c):
        """치마 세 폭: 앞뒤 보기는 왼폭·오른폭이 제 쪽 허벅지를, 옆 보기는 앞폭이 먼 다리를, 뒤폭·가운데 폭이 가까운 다리를 더 따른다. qu 몸이 기운 만큼을 따라가지 않는 몫, qs=(왼·뒤, 가운데, 오른·앞) 손으로 더하는 각도"""
        if 'k0' not in s.K.R.J:return c
        _,_,W,P=s.K.solve(v,c);W0,P0=s.base(v);qu=float(np.ravel(c.get('qu',.55))[0]);qs=q9(c,'qs',3);qk=float(np.ravel(c.get('qk',1.))[0]);dh=deg(wrap(zang(W['hips'])-zang(W0['hips'])));an=lambda Q,x:deg(math.atan2(Q['sh'+x][0]-Q['th'+x][0],-(Q['sh'+x][1]-Q['th'+x][1])))   # 아래를 0 으로, 오른쪽(+)
        R1,L1,R0,L0=an(P,'R'),an(P,'L'),an(P0,'R'),an(P0,'L');dr,dl=R1-R0,L1-L0
        if v in s.sag:q=(.55*min(dr,0)+.25*max(dr,0),.22*(dr+dl),.55*max(dl,0)+.25*min(dl,0))
        else:q=(.50*min(dr,0)+.20*max(dr,0)+.12*dl,.42*dr+.12*dl,.70*max(dl,0)+.25*min(dl,0)+.34*max(dr,0))
        for i in range(3):c['k%d'%i]=np.array([-qu*dh+qk*q[i]+qs[i]])
        return c
DEP={}      # DEP[보기][뼈] = 그 뼈에 달린 조각이 몸판에서 앞으로 나온 깊이(root.py 가 채운다)
LIMB=('clR','clL','head','core','armR','foreR','handR','armL','foreL','handL','thR','shR','ftR','thL','shL','ftL')
def seat(H,v,c):
    """조각은 뼈보다 z 만큼 앞에 떠 있어서 뼈가 돌면 그 띄운 몫까지 함께 돌아 관절이 벌어진다(머리 위로 든 팔은 11 cm, 앞으로 굽힌 팔꿈치는 9 cm). 돌아간 몫만큼 되돌려 마디 끝이 늘 맞물리게 한다"""
    Z=DEP.get(v)
    if not Z:return c
    K=H.K;_,_,W,_=K.solve(v,c);W0,_=H.base(v);t={}
    for n in LIMB:
        if n in Z:d=np.array([0.,Z[n]*TE,Z[n]]);t[n]=d-W[n]@W0[n].T@d
    for n in LIMB:
        if n in t:
            p=K.R.P[n];z=t[n]-t.get(p,0.)
            if np.abs(z).max()>1e-5 or 't_'+n in c:c['t_'+n]=q9(c,'t_'+n,3)+z
    return c
REACH={}      # 동작마다 손이 모자랐던 가장 큰 길이(m): 적은 자리가 팔 길이를 넘는지 살핀다
def hold(H,GP,v,c,tag=''):
    """두 손을 손잡이에 붙인다. GP[보기]={R: 손잡이 자리(m), L: …}. 손은 코어를 따라 돌되 손목이 lim 도 넘게 꺾이면 고쳐 쥔다.
    gR·gL=쥔 정도, rR·rL=손잡이를 코어 둘레로 미끄러뜨린 각도(머리 위로 들 때 밑을 받치게), hR·hL=그때 손이 도는 각도(안 적으면 rR·rL), eR·eL=팔꿈치가 더 굽는 몫 가운데 그림 안에 남길 몫, zR·zL=위팔을 몸 뒤로 물리는 깊이, flR·flL=팔꿈치를 반대쪽으로(0~1, 보는 쪽을 지나 넘어간다)"""
    K=H.K;_,_,W,P=K.solve(v,c);W0,P0=H.base(v);c={k:np.atleast_1d(np.asarray(x,float)).copy() for k,x in c.items()};G9=GP.get(v,{});ks=c.get('ks',np.array([1.05]))[0];side=v not in H.sag;gz=H.sag.get(v,0)
    if 'cor' not in c:c['cor']=np.zeros(4)
    c['cor']=np.r_[c['cor'],np.zeros(4)][:4];lim=rad(np.ravel(c.get('lim',38.))[0]);geo={s:H.geo(v,'a'+s) for s in G9}
    def one(s,C1,r):
        a,b,e,l1,l2,h0,a1,a2,_,_=geo[s];rs=r+rad(float(np.ravel(c.get('r'+s,0.))[0]));rh=r+rad(float(np.ravel(c.get('h'+s,c.get('r'+s,0.)))[0]));g0=G9[s];G=C1+r2(rs)@(g0-P0['core'][:2]);wv=P0[e][:2]-g0;S=P[a].copy();u0=1. if h0>0 else -1.
        we=float(np.ravel(c.get('e'+s,.62 if side else .42))[0]);fz=(1. if s=='R' else -1.) if side else -1.*gz;fl=min(1.,max(0.,float(np.ravel(c.get('fl'+s,0.))[0])));h=rh
        for _ in range(10):
            A=np.r_[G+r2(h)@wv,S[2]];E,T,k,ov=bend3(S,A,l1,l2,h0,u0,we,fz,ks,fl);d2=T-E;ft=wrap(math.atan2(d2[1],d2[0])-a2) if math.hypot(d2[0],d2[1])>.05 else h;hn=ft+max(-lim,min(lim,wrap(rh-ft)));h=h+.7*wrap(hn-h)
        A=np.r_[G+r2(h)@wv,S[2]];E,T,k,ov=bend3(S,A,l1,l2,h0,u0,we,fz,ks,fl);d=(A-S)[:2];return dict(d1=(E-S)/max(np.linalg.norm(E-S),1e-6),d2=(T-E)/max(np.linalg.norm(T-E),1e-6),k=k,h=h,m=ov*d/max(np.hypot(*d),1e-6))
    C1=P['core'][:2].copy();r=zang(W['core'])-zang(W0['core']);gw={s:float(np.ravel(c.get('g'+s,1.))[0]) for s in G9};far=0.
    for _ in range(6):      # 팔이 모자라면 코어를 몸 쪽으로 당긴다(손이 떨어지지 않게)
        o=[one(s,C1,r)['m'] for s in G9 if gw[s]>.99]
        if not o:break
        m=max(o,key=lambda q:float(np.hypot(*q)));z=float(np.hypot(*m))
        if z<1e-4:break
        C1=C1-m;far+=z
    if far>REACH.get(tag,(0,))[0]:REACH[tag]=(far,tuple(np.round(C1-P0['core'][:2],3)))
    c['cor'][:2]+=C1-P['core'][:2];P['core'][:2]=C1
    for s in G9:
        a,b,e,l1,l2,h0,a1,a2,_,_=geo[s];o=one(s,C1,r);w=gw[s];M=dict(zip((a,b,e),(aim3(W0[a],a1,o['d1']),aim3(W0[b],a2,o['d2']),Rz(deg(o['h']))@W0[e])))
        if w<.999:   # 놓은 손: 몸에 딸린 자세(각도로 적은 값)와 섞는다
            _,_,Wf,_=K.solve(v,c)
            for n in M:x,y=zang(Wf[n]),zang(M[n]);M[n]=Rz(deg(x+wrap(y-x)*w))
        for n in M:c['w_'+n]=M[n]
        z=.13*abs(o['d1'][2])*w+float(np.ravel(c.get('z'+s,0.))[0]);bk=np.array([0,-z*TE,-z]);c['t_'+a]=q9(c,'t_'+a,3)+bk;c['t_'+b]=(o['k']-1)*l1*o['d1']*w;c['t_'+e]=(o['k']-1)*l2*o['d2']*w-bk
    return seat(H,v,c)
