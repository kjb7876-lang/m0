"""호텔 부매니저 · 레비아탄의 뼈대 풀이. 자세를 '온몸의 자리와 각도'로 바꿔 이어 그린 뒤(state) 그때 보이는 원화의 뼈로 되돌린다(realize). 손은 고리에, 발은 땅에 붙이고, 뱀(목·꼬리)은 세상 곡선 위에 마디를 직접 놓는다."""
import sys;sys.path[:0]=['/tmp/b2/lib']
from mot import *
from card import EL,View,R2,wrap
import types
NB=9;TB=7
SLOT=dict(S=1,SR=2,SA=3,F=4,FR=5,FA=6,B=7,BR=8,BA=9,NC=10,NCm=11,NO=12,NOm=13,TF=14,AX=15)
VIS={}      # 묶음 번호는 SLOT 에. (검수 시트의 확대 자세는 mo.py 의 stills 가 직접 짓는다)
TR=['spine','chest'];ARM=dict(R=('armR','foreR','handR'),L=('armL','foreL','handL'));LG=dict(R=('thR','shR','ftR'),L=('thL','shL','ftL'))
XA=dict(R=('xaR','xfR','xhR'),L=('xaL','xfL','xhL'))
PY=400*math.cos(EL)
# 발목에서 발바닥까지(m)와 무릎·팔꿈치가 꺾이는 쪽
H0={v:dict(R=a/PY,L=b/PY) for v,(a,b) in dict(S=(64,65),SR=(78,52),SA=(68,59),F=(63,63),FR=(86,64),FA=(84,66),B=(63,63),BR=(86,61),BA=(86,78)).items()}
KN={v:dict(R=1 if v[0]=='S' else -1,L=1) for v in H0}
EB=dict(B=dict(R=-1,L=1),SA=dict(L=-1))      # 거의 곧게 그려진 팔만 적고, 나머지는 그려진 자세에서 저절로 정한다
# 원화마다 그려진 고리: 가운데(칸), 크기, 납작함
RB=dict(S=((580,520),.90,.85),SR=((557,565),.96,.89),SA=((343,571),.90,.76),F=((511,527),1.02,.62),FR=((423,550),1.,1.),FA=((418,560),1.08,.88),B=((510,533),.86,.58),BR=((676,577),1.04,.84),BA=((692,566),1.,.70))
# 발바닥이 땅에 납작할 때 발 뼈(발목→발끝)의 세상 각(도). 상태에는 여기서 더 돌아간 값만 담아 원화가 바뀌어도 이어진다
FLT=dict(S=dict(R=-28,L=-38))
CELL=dict(S=(592,965),SR=(575,965),SA=(365,965),F=(512,965),FR=(425,965),FA=(430,965),B=(510,965),BR=(672,965),BA=(692,965))
UP=dict(S=.06)      # 옆 서기 그림은 큰 걸음 자세라 골반이 낮다. 가만히 설 때 무릎이 펴지게 올린다
ON=dict(S='R',SR='R',SA='R',F='RL',FR='',FA='L',B='',BR='',BA='')      # 고리를 짚고 있는 손
def rot(a,p):return np.array([C_(a)*p[0]-S_(a)*p[1],S_(a)*p[0]+C_(a)*p[1]])
V=lambda x,n:np.r_[np.ravel(np.asarray(x,float)),np.zeros(n)][:n]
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
def crv(P,n=14):
    """점들을 지나는 매끈한 곡선(마디 길이를 헤아린 캣멀롬)"""
    P=np.asarray(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3];t0=0.;t1=t0+max(np.linalg.norm(b-a),1e-4)**.5;t2=t1+max(np.linalg.norm(c-b),1e-4)**.5;t3=t2+max(np.linalg.norm(d-c),1e-4)**.5
        for t in np.linspace(t1,t2,n,endpoint=False):
            A1=(t1-t)/(t1-t0)*a+(t-t0)/(t1-t0)*b;A2=(t2-t)/(t2-t1)*b+(t-t1)/(t2-t1)*c;A3=(t3-t)/(t3-t2)*c+(t-t2)/(t3-t2)*d;B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2;B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;o.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    o.append(P[-1]);return np.array(o)
def arcs(L):s=np.linalg.norm(np.diff(L,axis=0),axis=1);return np.r_[0,np.cumsum(s)]
def at(L,c,u):return np.array([np.interp(u,c,L[:,0]),np.interp(u,c,L[:,1])])
class Rg:
    def __init__(s,K):
        s.K=K;K.solve=types.MethodType(solve3,K);s.r={};R=K.R;s.eb={};global CHV;CHV=np.array(R.T['chest'][:2]-R.J['chest'][:2])
        for v in H0:
            P=s.rest(v)[1];s.eb[v]={}
            for X in 'RL':a,k,e=(P[n][:2] for n in ARM[X]);u,w=k-a,e-k;s.eb[v][X]=EB.get(v,{}).get(X,-1 if u[0]*w[1]-u[1]*w[0]>0 else 1)
        s.lth={n:float(math.atan2(*(R.T[n][:2]-R.J[n][:2])[::-1])) for n in K.bn if R.P[n] is not None}      # 쉬는 자세에서 뼈가 향한 각
        s.ln={a:[float(np.hypot(*(K.C.pt[a][f'n{i}'][1]-K.C.pt[a][f'n{i}'][0]))) for i in range(NB)] for a in('NC','NCm','NO','NOm')}
        s.flt={v:{X:rad(FLT[v][X]) if v in FLT else s.lth[LG[X][2]]+zang(s.rest(v)[0][LG[X][2]]) for X in 'RL'} for v in H0}
        s.lt=[float(np.hypot(*(K.C.pt['TL'][f't{i}'][1]-K.C.pt['TL'][f't{i}'][0]))) for i in range(TB)]
        s.clr=[np.array(K.base['RG'][f'cl{i}'][1][:2]) for i in range(5)];s.cla=[K.base['RG'][f'cl{i}'][0] for i in range(5)]
    def rest(s,v):
        if v not in s.r:_,_,W,P=s.K.solve(v,{});B=s.K.base[v];s.r[v]=(W,P,sum(B[n][0] for n in('hips','spine','chest')))
        return s.r[v]
    def ring0(s,v):
        (x,y),k,q=RB[v];cx,gy=CELL[v];return np.array([(x-cx)/400,(gy-y)/PY]),k,q
    def state(s,v,c):
        """그 원화에서의 자세 글 → 온몸 상태. 몸: x y hi sp ch bl(윗몸 늘임) he(머리의 세상 기울기) hd(머리 옮김). 손: aR/aL 그려진 자세에서 더 돌리기, gR/gL=dx,dy,돌림 손목 옮기기, GR=x,y,돌림 세상 자리. 발: fR=dx,dy,돌림 / FR=x,y,돌림. 고리: co=dx,dy,돌림,크기 더하기,납작함 더하기"""
        K=s.K;B=K.base[v];W0,P0,t0=s.rest(v);g=lambda k,n=1:V(c.get(k,0.),n);st={};p=np.array(B['hips'][1][:2])+(0,UP.get(v,0))
        st['hips']=np.array([p[0]+g('x')[0],p[1]+g('y')[0],B['hips'][0]+rad(g('hips')[0])]);bl=g('bl')[0]
        for n in TR:a,p=B[n];st[n]=np.array([a+rad(g(n)[0]),p[0],p[1]+bl*(.4 if n=='spine' else .6)])
        for n in('armR','armL'):st['@'+n]=np.array(B[n][1][:2])+g('s'+n[3],2)
        fk={k:c[k] for k in('x','y','hips',*TR,*ARM['R'],*ARM['L']) if k in c};fk['y']=g('y')[0]+UP.get(v,0);_,_,W,P=K.solve(v,{**fk,'@spine':(0,bl*.4),'@chest':(0,bl*.6)})
        tilt=zang(W['chest'])-zang(W0['chest']);st['head']=np.array([.35*tilt+rad(g('head')[0]),*g('hd',2)])
        # 고리는 골반을 따른다
        c0,k0,q0=s.ring0(v);dh=st['hips'][2]-B['hips'][0];q=g('co',5);o=c0-P0['hips'][:2];ctr=P['hips'][:2]+rot(dh*.6,o)+q[:2];st['coil']=np.array([*ctr,dh*.6+rad(q[2]),k0*(1+q[3]),q0+q[4]])
        if 'CO' in c:q=g('CO',5);st['coil']=np.array([q[0],q[1],rad(q[2]),q[3],q[4]])
        for X in 'RL':
            a,b,e=ARM[X];q=g('g'+X,3);w=P[e][:2].copy();an=zang(W[e])+s.lth[e]
            if X in ON[v] and not any(n in c for n in ARM[X]):l=P0[e][:2]-c0;r=st['coil'];w=r[:2]+rot(r[2],np.array([l[0]*r[3]/k0,l[1]*r[3]/k0*(.35+.65*r[4]/q0)]));an=zang(W0[e])+s.lth[e]+r[2]
            st['h'+X]=np.array([w[0]+q[0],w[1]+q[1],an+rad(q[2])])
            if 'G'+X in c:q=g('G'+X,3);st['h'+X]=np.array([q[0],q[1],rad(q[2])])
            e=LG[X][2];q=g('foot'+X,4);st['f'+X]=np.array([P0[e][0]+q[0],P0[e][1]-H0[v][X]+q[1],wrap(zang(W0[e])+s.lth[e]-s.flt[v][X])+rad(q[2])])
            if 'F'+X in c:q=g('F'+X,3);st['f'+X]=np.array([q[0],q[1],rad(q[2])])
        return st
    def limb(s,v,c,b,T,ang,W,P,sg,squash=0.,f=.992):
        """뿌리에서 T 까지 두 마디로 닿게. 모자라면 두 마디를 함께 늘리고(squash 가 있으면 가까울 때 줄이기도 한다) 끝 마디는 세상 각도 ang 로"""
        B=s.K.base[v];a,k,e=b;pk,pe=np.asarray(B[k][1],float)[:2],np.asarray(B[e][1],float)[:2];l1,l2=np.hypot(*pk),np.hypot(*pe);f1,f2=math.atan2(pk[1],pk[0]),math.atan2(pe[1],pe[0]);W0,P0,_=s.rest(v)
        d=float(np.hypot(*(T-P[a][:2])));full=l1+l2;m=max(1.,d/(full*f))
        if squash:r0=float(np.hypot(*(P0[e][:2]-P0[a][:2])));m=max(m,1.) if d>=r0 else max((d/r0)**squash,d/(full*f),.965 if v[0]=='S' else 0.)
        d1,d2=two(P[a][:2],T,l1*m,l2*m,sg);t1=d1-f1;t2=d2-f2;tp=zang(W[s.K.R.P[a]]);te=ang-s.lth[e];o=[wrap(t1-tp-B[a][0]),wrap(t2-t1-B[k][0]),wrap(te-t2-B[e][0])]
        for n,x in zip(b,o):c[n]=np.array([deg(x)])
        if abs(m-1)>1e-4:c['@'+k]=pk*(m-1);c['@'+e]=pe*(m-1)
    def rope(s,v,c,names,J,Wp,Pp,k0=1.):
        """마디 names 를 세상 자리 J(마디 수+1 개)에 놓는다. k0: 첫 마디의 크기(자식에게도 먹는다)"""
        B=s.K.base[v];wp=zang(Wp);pp=Pp[:2]
        for i,n in enumerate(names):
            d=J[i+1]-J[i];w=math.atan2(d[1],d[0])-s.lth[n];a,p=B[n];l=rot(-wp,J[i]-pp)/(k0 if i else 1.);c[n]=np.array([deg(wrap(w-wp-a))]);c['@'+n]=l-np.asarray(p,float)[:2];wp=w;pp=J[i]
        return wp
    def neck(s,v,c,N,art,W,P):
        """N: [p1x,p1y,p2x,p2y,p3x,p3y, 코끝x, 코끝y, 머리 각(도), 입 벌림 0~1.3, 크기, 물결 크기, 물결 때]. 뿌리는 가슴 뒤에 숨는다"""
        k=N[10];an=rad(N[8]);L=s.ln[art];u=np.array([C_(an),S_(an)]);tip=np.array(N[6:8]);base=tip-u*L[-1]*k;ch=P['chest'][:2];tc=zang(W['chest'])-zang(s.rest(v)[0]['chest']);sx=-1 if v[0]=='B' else 1
        hp=P['hips'][:2];r1=ch+rot(tc,np.array([-.02*sx,-.12]));Q=[hp+np.array([0,-.42]),hp+np.array([0,.02]),r1,N[0:2],N[2:4],N[4:6],base-u*.085*k,base]      # 뿌리는 허리와 다리 뒤로 숨긴다
        D=crv(Q);A=arcs(D)
        if abs(N[11])>1e-5:      # 살아 있는 물결: 뿌리와 머리 밑동은 작게, 가운데는 크게
            T=np.gradient(D,axis=0);T/=np.maximum(np.linalg.norm(T,axis=1),1e-6)[:,None];x=(A-A[28])/(A[-1]-A[28]);D=D+np.stack([-T[:,1],T[:,0]],1)*(N[11]*np.sin(N[12]-x*4.2)*np.sin(np.pi*np.clip(x,0,1))**.8)[:,None];A=arcs(D)
        ln=np.array(L[:-1])*k;need=A[-1]-A[28];tot=ln.sum();r=max(1.,need/tot)
        if tot>need:q=np.array([.85,.85,.85,.7,.45,.2,.05,0.])*ln;ln=ln-q*min(1.,(tot-need)/q.sum())      # 목이 짧게 접히면 뿌리 쪽(몸 뒤에 숨은) 마디부터 줄인다
        u0=np.r_[0,np.cumsum(ln*r)];u0=A[-1]-(u0[-1]-u0);J=[at(D,A,max(x,0.)) if x>=0 else D[0]+(D[1]-D[0])/np.linalg.norm(D[1]-D[0])*x for x in u0];J.append(J[-1]+u*L[-1]*k)
        w8=s.rope(v,c,[f'n{i}' for i in range(NB)],J,W['chest'],P['chest'],k);Bn=s.K.base[v];a,p=Bn['jw'];sr='NO' if art in('NO','NC') else 'NOm';a1,p1=s.K.base[sr]['jw'];c['jw']=deg(wrap(a1-a))+(1-N[9])*(30 if sr=='NO' else -30);c['@jw']=np.asarray(p1,float)[:2]-np.asarray(p,float)[:2]
    def tail(s,v,c,T,W,P,co):
        """T: [q1x,q1y,…,q4x,q4y, 물결 크기, 물결 때]. 뿌리는 고리 뒤 아래"""
        sx=-1 if v[0]=='S' else -1;r=co[:2]+rot(co[2],np.array([T[10],dict(S=-.015,F=.06,B=-.03)[v[0]]*co[3]]));Q=[r,T[0:2],T[2:4],T[4:6],T[6:8]];D=crv(Q);A=arcs(D)
        if abs(T[8])>1e-5:G=np.gradient(D,axis=0);G/=np.maximum(np.linalg.norm(G,axis=1),1e-6)[:,None];x=A/A[-1];D=D+np.stack([-G[:,1],G[:,0]],1)*(T[8]*np.sin(T[9]-x*4.6)*x**.8)[:,None];A=arcs(D)
        L=np.array(s.lt);m=A[-1]/L.sum();m=min(max(m,.80),1.45);u=np.r_[0,np.cumsum(L*m)];J=[at(D,A,x) if x<=A[-1] else D[-1]+(D[-1]-D[-2])/np.linalg.norm(D[-1]-D[-2])*(x-A[-1]) for x in u];s.rope(v,c,[f't{i}' for i in range(TB)],J,W['hips'],P['hips'])
    def realize(s,v,st,art):
        K=s.K;B=K.base[v];h=st['hips'];p=B['hips'][1];c=dict(x=h[0]-p[0],y=h[1]-p[1],hips=deg(wrap(h[2]-B['hips'][0])))
        for n in TR:a,p=B[n];q=st[n];c[n]=deg(wrap(q[0]-a));c['@'+n]=(q[1]-p[0],q[2]-p[1])
        W0,P0,t0=s.rest(v);dc=wrap(h[2]+st['spine'][0]+st['chest'][0]-t0);q=st['head'];dn=(dc+q[0])/2;c['neck']=deg(dn-dc);c['head']=deg(q[0]-dn);c['@head']=(q[1],q[2])
        for n in('armR','armL'):p=B[n][1];c['@'+n]=st['@'+n]-p[:2]
        _,_,W,P=K.solve(v,c)
        for X in 'RL':
            t=st['h'+X];s.limb(v,c,ARM[X],t[:2],t[2],W,P,s.eb[v][X])
            f=st['f'+X];ah=H0[v][X];s.limb(v,c,LG[X],np.array([f[0],f[1]+ah]),f[2]+s.flt[v][X],W,P,KN[v][X],squash=.55 if v[0]!='S' or v=='S' else 0.,f=.9995)
        # 고리: 크기는 grow 로, 납작함은 다섯 마디의 자리로
        r=st['coil'];a,p=B['coil'];wh=zang(W['hips']);l=rot(-wh,r[:2]-P['hips'][:2]);c['@coil']=l-np.asarray(p)[:2];wr0=wrap(s.lth['coil']+math.pi/2);c['coil']=deg(wrap(r[2]-wr0-wh-a));wc=r[2]-wr0      # 쉬는 자세에서 coil 은 아래(-90도)를 본다
        bu=st.get('bulge',np.zeros(4))
        for i in range(5):
            n=f'cl{i}';a,p=B[n];q=s.clr[i].copy();th=math.atan2(q[1],q[0]);u=1+bu[0]*S_(bu[1]-i*1.35);t=np.array([q[0]*u,q[1]*u*r[4]])+np.array([0,bu[2]*S_(bu[3]-i*1.1)]);c['@'+n]=t-np.asarray(p)[:2];c[n]=deg(wrap(s.cla[i]*(.55+.45*r[4])-a)) if abs(s.cla[i])<1.2 else deg(wrap(s.cla[i]-a))
        s.neck(v,c,st['neck'],art,W,P);s.tail(v,c,st['tail'],W,P,r)
        for X in 'RL':
            if 'x'+X in st:      # [위팔·아래팔·손의 세상 방향(도), 어깨 자리 x, y, 길이 배율]
                q=st['x'+X];k=q[5] if len(q)>5 else 1.;wp=zang(W['chest']);pp=P['chest'][:2]
                for i,(n,x) in enumerate(zip(XA[X],q[:3])):
                    w=rad(x)-s.lth[n];a,p=B[n];p=np.asarray(p,float)[:2];c[n]=deg(wrap(w-wp-a));c['@'+n]=rot(-wp,np.array(q[3:5])-pp)-p if i==0 else p*(k-1);wp=w
        return c
