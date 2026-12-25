"""병원 심부의 집도의 동작. 구부정하게 숙여 들여다보고, 발을 끌며 다가오고, 파고들어 긋는다. 등 뒤의 뼈 팔 넷은 저마다 다른 박자로 산다.
자세는 '원화에 그려진 자세 + 차이'로 적되, 모든 뼈의 '세상 각도'로 바꾸어 잇는다: 원화를 바꾸는 순간에도 뼈의 각도와 자리가 끊기지 않으므로 그림만 갈아 끼워진다."""
from paths23 import OUT9,ART9,HERE9
import sys;sys.path[:0]=[*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')],HERE9,*[HERE9+'/../'+q for q in ('r1593','r1592','r1590')]]
from mo import *
from card import R2,wrap
from hum import two,gait
import depth as DP
HIT=.86;REL=.98;PI2=2*math.pi;S_,C_=math.sin,math.cos;dg=math.degrees;rd=math.radians
SLOT={v:i+1 for i,v in enumerate(('S','SR','SA','ST','SH','H','F','FR','FO','FA','B','BR','BA'))}
OWN=('SA','ST','FA')      # 등 뒤의 팔을 제 묶음에 가진 원화
def vis(v):return [SLOT[v]]+([15] if v[0]=='B' else [] if v in OWN else [14])
BIG=dict(FA=1.18)      # 보는 쪽으로 다가온 등 뒤의 팔(skel.NEAR 의 bone 과 같게)
RAD=dict(h=.115,k=.095,a=.075);APG=.34
class Eng:
    def __init__(s,C,CH,RS):
        s.C=C;s.R=R=C.R;s.CH=CH;s.RS=RS;ch={b for c in C.pc.values() for b in c};s.bn=[n for n in R.order if n not in ch and n!='root'];s.arm=[n for n in s.bn if n[:2] in('ba','bf','bh')];s.body=[n for n in s.bn if n not in s.arm]
        s.phi={n:dg(math.atan2(*(R.T[n]-R.J[n])[[1,0]])) for n in R.order};s.A={};s.O={};s.ch={};s.J={};s.lz={};s.kr={}
        for v in SLOT:
            A={'root':0.};O={};Jv={}
            for n in s.bn:a,p=C.mat(v,n);pa=R.P[n];ap,op=C.mat(v,pa);A[n]=A[pa]+dg(wrap(a-ap));O[n]=R2(-ap)@(p-op);Jv[n]=p
            s.A[v]=A;s.O[v]=O;s.J[v]=Jv;s.lz[v]=s.lifts(v);s.ch[v]=[[dg(C.mat(v,b)[0]) for b in c['b']] for c in CH]
    def lifts(s,v):
        """깊이만큼 위로 올려 둔 몫: 뼈마다 (쉬는 자세에서 본) 그 벡터. 뼈가 돌면 함께 돌아가 이음이 어긋나므로 solve 에서 되돌린다"""
        o={};tn=math.tan(rd(18))
        for n in s.bn:
            if n in s.arm:z=DP.ARMZ[v][n[2]][('ba','bf','bh').index(n[:2])];m=dg(s.C.mat('X'+n[2]+('m' if v[0]=='B' else ''),n)[0])
            elif n in DP.BONE and DP.BONE[n] in DP.ZV[v]:z=DP.ZV[v][DP.BONE[n]];m=s.A[v][n]
            else:continue
            l=np.array([0,z*tn,z]);o[n]=(l,Rz(-m)@l)
        return o
    # ---- 열쇠 하나 → 절대 자세
    def pose(s,v,d,prev=None):
        A0=s.A[v];R=s.R;W={'root':0.};q={}
        for n in s.body:
            pa=R.P[n];W[n]=W[pa]+A0[n]-A0[pa]+float(d.get(n,0.))
            if '@'+n in d:W[n]=d['@'+n]-s.phi[n]
        for n in s.body:
            if prev:W[n]+=360*round((prev['a.'+n][0]-W[n])/360)+360*d.get('~'+n,0)
            q['a.'+n]=np.array([W[n]]);o=s.O[v][n].copy()
            if n=='hips':o=o+np.array([d.get('x',0.)+d.get('sx',0.),d.get('y',0.)])
            q['o.'+n]=o+np.array(d.get('o'+n,(0.,0.)),float)
        for x in 'RL':
            f=np.r_[np.array(d.get('f'+x,()),float),np.zeros(4)][:4];p=s.J[v]['ft'+x];q['f.'+x]=np.array([p[0]+d.get('sx',0.)+f[0],p[1]+f[1],A0['ft'+x]+f[2],f[3]])
            if 'F'+x in d:g=d['F'+x];q['f.'+x]=np.array([g[0],p[1]+(g[1] if len(g)>1 else 0),A0['ft'+x]+(g[2] if len(g)>2 else 0),g[3] if len(g)>3 else 0.])    # F: 세상 자리로 바로
            if prev:q['f.'+x][2]+=360*round((prev['f.'+x][2]-q['f.'+x][2])/360)
        for n in ('hips','spine','chest','neck','head','armR','armL','foreR','foreL'):q['t.'+n]=np.array(d.get('t'+n,(0.,0.)),float)
        q['lie']=np.array([float(d.get('lie',0.))])
        for i,c in enumerate(s.ch[v]):q[f'c.{i}']=np.array(c)+.3*(W['hips']-A0['hips'])+d.get('sway',0.)
        return q
    def clip(s,keys):
        """keys: [(시각, 원화, 차이)] → 이름마다 줄. 발은 자리를 옮기는 사이에만 들린다"""
        P=[];pr=None
        for t,v,d in keys:pr=s.pose(v,d,pr);P.append((t,pr))
        K={n:[(t,q[n]) for t,q in P] for n in P[0][1]};lift={}
        for x in 'RL':
            L=[]
            for (t0,a),(t1,b),(_,_,d1) in zip(K['f.'+x],K['f.'+x][1:],keys[1:]):
                m=float(np.hypot(b[0]-a[0],b[3]-a[3]))
                if m>.035:L.append((t0,t1,d1.get('lift',min(.11,.035+.20*m))))
            lift[x]=L
        return K,lift
    def ev(s,K,lift,t,lag={}):
        E={n:track(k,t-lag.get(n[2:],0.)).copy() for n,k in K.items()}
        for x in 'RL':
            for t0,t1,h in lift[x]:
                if t0<t<t1:u=(t-t0)/(t1-t0);E['f.'+x][1]+=h*S_(math.pi*u)**1.4
        return E
    # ---- 절대 자세 → 뼈
    def solve(s,v,E,arms):
        R=s.R;W={'root':np.eye(3)};P={'root':np.zeros(3)};th={'root':0.};g=1 if v[0]=='F' else -1;sag=v[0] in 'FB';out={}
        tilt=lambda n,m:Ry(E['t.'+n][0])@Rx(E['t.'+n][1])@m if 't.'+n in E and np.abs(E['t.'+n]).max()>1e-4 else m
        hip=E['o.hips'].copy();ah=E['a.hips'][0];drop=0.
        def hj(x):return hip+R2(rd(ah))@E['o.th'+x]
        for x in 'RL':   # 두 발이 닿을 만큼만 엉덩이를 낮춘다
            H=hj(x);f=E['f.'+x];l1=np.hypot(*E['o.sh'+x]);l2=np.hypot(*E['o.ft'+x])
            if sag:l1=abs(s.J[v]['th'+x][1]-s.J[v]['sh'+x][1]);l2=abs(s.J[v]['sh'+x][1]-s.J[v]['ft'+x][1]);dx=f[3]
            else:dx=f[0]-H[0]
            L=(l1+l2)*.9985;gap=math.sqrt(max(L*L-dx*dx,.04));drop=max(drop,H[1]-f[1]-gap)
        hip[1]-=drop
        for n in s.body:
            pa=R.P[n];o=np.r_[hip if n=='hips' else E['o.'+n],0.];P[n]=P[pa]+W[pa]@o;a=E['a.'+n][0];x=n[-1]
            if n[:2] in('th','sh','ft') and n[:2]!='hips':
                f=E['f.'+x]
                if n[:2]=='th':
                    if sag:
                        k1=abs(s.J[v]['th'+x][1]-s.J[v]['sh'+x][1]);k2=abs(s.J[v]['sh'+x][1]-s.J[v]['ft'+x][1]);h=P[n][1]-f[1];d1,d2=two(np.zeros(2),np.array([f[3],-h]),k1,k2,1.);u1,u2=d1+math.pi/2,d2+math.pi/2
                        px=s.J[v]['ft'+x][0]-s.J[v]['th'+x][0];ta=dg(math.atan2(f[0]-P[n][0]-px,max(h,.2)));th[x]=(ta,dg(u1),dg(u2));W[n]=Rx(-g*dg(u1))@Rz(s.A[v][n]+ta)
                    else:
                        o1,o2=E['o.sh'+x],E['o.ft'+x];d1,d2=two(P[n][:2],f[:2],np.hypot(*o1),np.hypot(*o2),1.);th[x]=(dg(d1)-dg(math.atan2(o1[1],o1[0])),dg(d2)-dg(math.atan2(o2[1],o2[0])));W[n]=Rz(th[x][0])
                elif n[:2]=='sh':W[n]=Rx(-g*th[x][2])@Rz(s.A[v][n]+th[x][0]) if sag else Rz(th[x][1])
                else:W[n]=Rx(-g*f[2]+g*s.A[v][n])@Rz(s.A[v][n]) if sag else Rz(f[2])
            else:W[n]=tilt(n,Rz(a))
        for c in 'ABCD':
            left=(c in 'AB')!=(v[0]=='B')
            for i,n in enumerate(('ba','bf','bh')):
                n+=c;pa=R.P[n];o=np.r_[(s.O[v] if i==0 else s.O[v])[n],0.] if i==0 else np.r_[R.J[n][:2]-R.J[pa][:2],0.]*BIG.get(v,1.);P[n]=P[pa]+W[pa]@o;d=arms[c][i];W[n]=Rz((180-d if left else d)-s.phi[n])
        s.W,s.P=W,P;Q=dict(P);LZ=s.lz[v]
        for n in s.bn:
            if n in LZ:l,r=LZ[n];Q[n]=P[n]+l-W[n]@r
        for n in s.bn:pa=R.P[n];out[n]=(W[pa].T@W[n],W[pa].T@(Q[n]-Q[pa]))
        return out
    # ---- 앞치마: 다리를 비켜 간다. 원화에 그려진 자세에서 이미 겹쳐 있는 만큼은 부딪힘으로 치지 않는다(선 자세의 앞치마가 원화대로 곧게 떨어진다)
    def cloth(s,v,E):
        if v not in s.kr:   # 그려진 자세에서 자리마다 이미 겹친 깊이
            W0,P0=s.W,s.P;s.kr[v]=None;E0=s.pose(v,{});s.solve(v,E0,ARM0);s.cloth(v,E0);s.W,s.P=W0,P0
        kr=s.kr[v];lap={}
        W,P=s.W,s.P;ts=dg(math.atan2(W['sk'][1,0],W['sk'][0,0]));o9=[];pts=[]
        for x in 'RL':
            H,K,A=(P[n+x][:2] for n in('th','sh','ft'))
            for u in np.linspace(.15,1,9):pts.append((*(H+(K-H)*u),RAD['h']+(RAD['k']-RAD['h'])*u))
            for u in np.linspace(.1,.85,7):pts.append((*(K+(A-K)*u),RAD['k']+(RAD['a']-RAD['k'])*u))
        pts=np.array(pts);dfl=[]
        for i,c in enumerate(s.CH):
            r=s.RS[v][i];p0=P['sk'][:2]+R2(rd(ts))@np.array(r['p']);tg=E[f'c.{i}'].copy();L=[float(np.hypot(*(s.R.T[b]-s.R.J[b])[:2])) for b in c['b']];ph=[s.phi[b] for b in c['b']];df=np.zeros(3)
            if i in(0,2):
                sg=1 if i==2 else -1;p=p0;ex=0.
                if kr is not None:   # 다리가 원화보다 나온 만큼에 여유를 더해 민다: 무릎이 앞치마 밖으로 비어져 나오지 않게
                    for j in range(3):
                        a=rd(tg[j]+ph[j])
                        for u in (.4,.7,1.):
                            q=p+L[j]*u*np.array([C_(a),S_(a)]);dy=np.abs(pts[:,1]-q[1]);m=dy<pts[:,2]
                            if m.any():ex=max(ex,float((np.sqrt(pts[m,2]**2-dy[m]**2)-(q[0]-pts[m,0])*sg).max())-kr.get((i,j,u),0.))
                        p=p+L[j]*np.array([C_(a),S_(a)])
                    p=p0;ex=APG*min(ex,.16)
                for j in range(3):
                    add=.3*df[j-1] if j else 0.
                    while abs(add)<112:
                        a=rd(tg[j]+add+ph[j]);bad=False
                        for u in (.4,.7,1.):
                            q=p+L[j]*u*np.array([C_(a),S_(a)]);dy=np.abs(pts[:,1]-q[1]);m=dy<pts[:,2]
                            if not m.any():continue
                            need=float((np.sqrt(pts[m,2]**2-dy[m]**2)-(q[0]-pts[m,0])*sg).max())
                            if kr is None:lap[i,j,u]=max(0.,need)
                            elif need>kr.get((i,j,u),0.)-ex*(.35 if j==0 and u<.5 else 1.)+1e-4:bad=True;break
                        if not bad:break
                        add+=.5*sg
                    df[j]=add;a=rd(tg[j]+add+ph[j]);p=p+L[j]*np.array([C_(a),S_(a)])
            dfl.append(df)
        if kr is None:s.kr[v]=lap;return
        k=1-float(E['lie'][0]);dfl=[x*k for x in dfl];dfl[1]=(dfl[0]+dfl[2])*.5;dfl[3]=dfl[0]*.9
        for i,c in enumerate(s.CH):
            t=E[f'c.{i}']+dfl[i];a=s.RS[v][i]['a'];b=[t[0]-.3*ts-dg(a[0])]+[t[j]-t[j-1]-dg(a[j]) for j in(1,2)];o9.append([((x+180)%360)-180 for x in b])
        return o9
ARM0={c:(0.,0.,0.) for c in 'ABCD'}
def reach(G,c,v,E,to,h,el,prev):
    """등 뒤의 팔 c 의 끝을 세상 자리 to 에, 손은 세상 방향 h(도)로 보내는 세 각도(바깥=0, 위=90). el: 팔꿈치가 나갈 쪽"""
    G.solve(v,E,ARM0);R0=G.P['ba'+c][:2];L1,L2,L3=(float(np.hypot(*(G.R.T[n+c]-G.R.J[n+c])[:2]))*BIG.get(v,1.) for n in('ba','bf','bh'));w=np.array(to,float)-L3*np.array([C_(rd(h)),S_(rd(h))]);d=w-R0;D=float(np.hypot(*d));k=min(max(D,abs(L1-L2)*1.02+1e-3),(L1+L2)*.995);b=math.atan2(d[1],d[0]);a=math.acos(max(-1,min(1,(L1*L1+k*k-L2*L2)/(2*L1*k))))
    q=max((b+a,b-a),key=lambda x:C_(x)*el[0]+S_(x)*el[1]);e=R0+L1*np.array([C_(q),S_(q)]);z=R0+k*np.array([C_(b),S_(b)])-e;A=[dg(q),dg(math.atan2(z[1],z[0])),h];left=(c in 'AB')!=(v[0]=='B');A=[180-x if left else x for x in A]
    return tuple(x+360*round((p-x)/360) for x,p in zip(A,prev))
def slim(K,tol=1.6):
    """[시각, 각 셋] 줄에서 없어도 되는 열쇠를 뺀다"""
    K=[list(k) for k in K]
    def go(a,b):
        if b-a<2:return []
        t0,t1=K[a][0],K[b][0];m,w=0,None
        for i in range(a+1,b):
            u=(K[i][0]-t0)/max(t1-t0,1e-6);u=u*u*(3-2*u);e=max(abs(K[i][j]-(K[a][j]+(K[b][j]-K[a][j])*u)) for j in(1,2,3))
            if e>m:m,w=e,i
        return go(a,w)+[w]+go(w,b) if m>tol else []
    ix=[0]+go(0,len(K)-1)+[len(K)-1];return [[round(K[i][0],3)]+[round(x,1) for x in K[i][1:]] for i in ix]
def bake(G,dur,segs,ev,arms,loop=False,fps=30,cloth=True):
    """segs [(시각, 원화)], ev(t,원화) → 자세 줄, arms(t) → {팔: 세 각도}"""
    N=int(round(dur*fps))+1;T=np.arange(N)/fps;at=lambda t:[v for a,v in segs if t>=a-1e-6][-1];out={n:([],[]) for n in G.bn};BK=[[] for _ in G.CH];cutt=[a for a,_ in segs[1:]]
    for k,t in enumerate(T):
        v=at(t);E=ev(t,v);L=G.solve(v,E,arms(t))
        for n,(m,o) in L.items():out[n][0].append(o);q=m2q(m);w=out[n][1];w.append(-q if w and q@w[-1]<0 else q)
        if cloth and (k%2==0 or (loop and dur<2)):      # 걷기는 칸마다 재서 먼 쪽 무릎이 지나가는 순간을 놓치지 않는다
            for i,b in enumerate(G.cloth(v,E)):BK[i].append([t,*b,v])
        if cloth:
            for a in cutt:
                if t<a<=t+1/fps:   # 원화를 바꾸는 순간: 앞 원화와 뒤 원화의 굽힘을 나란히 적는다
                    for v2,ta in ((v,a-.001),(at(a),a)):
                        E2=ev(a,v2);G.solve(v2,E2,arms(a))
                        for i,b in enumerate(G.cloth(v2,E2)):BK[i].append([ta,*b,v2])
    tr={}
    for n,(p,q) in out.items():
        p,q=np.array(p),np.array(q);r=G.R.J[n]-G.R.J[G.R.P[n]];tp=np.abs(p-r).max()>4e-4;tq=np.abs(q-np.array([0,0,0,1])).max()>1e-4
        if tp or tq:tr[n]=(p if tp else None,q)
    if cloth and loop and dur<2:      # 게임에서 천은 용수철이라 .07초쯤 늦는다: 걷기의 굽힘은 두 칸 앞당기고, 앞뒤 한 칸 안에서 가장 벌어진 값을 쓴다
        for i,K in enumerate(BK):
            n9=len(K)-1;V9=np.array([k[1:4] for k in K[:n9]]);big=lambda q:q[int(np.argmax(np.abs(q).sum(1)))]
            BK[i]=[[K[k][0],*big(V9[[(k+j)%n9 for j in(1,2)]]),K[k][4]] for k in range(n9+1)]
    m=dict(cut=[int(math.floor(a*fps-1e-6)) for (_,u),(a,v) in zip(segs,segs[1:]) if u!=v],vis=[[round(a,3),vis(v),v] for a,v in segs])
    if cloth:
        B={}
        for i,K in enumerate(BK):
            o=[];g=[]
            for k in K:
                if g and g[-1][4]!=k[4]:o+=slim([x[:4] for x in g]);g=[]
                g.append(k)
            o+=slim([x[:4] for x in g])
            if max(abs(x) for k in o for x in k[1:])>2.5:B[i]=o
        if B:m['bend']=B
    return (T,tr),m
exec(open(HERE9+'/clips.py').read())
