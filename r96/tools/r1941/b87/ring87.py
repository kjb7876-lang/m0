"""R1944 검은 고리 — 큰 원화의 고리를 진짜 입체로: 여덟 조각으로 갈라지는 바깥 테, 두 갈래 톱날 나선, 안쪽 톱니, 태엽·작은 톱니·집게(탈진기), 녹슨 판, 양쪽 죔쇠. 앞뒤가 모두 있다."""
import sys;sys.path[:0]=['/tmp/s87','/tmp/h3','/tmp/kn4']
import numpy as np,math,os,io,hashlib
from PIL import Image
import kit;from kit import nz,smooth,cat,Rig
from voxao import vox_ao
import atl87 as AT
V=lambda *a:np.array(a,float);D2=math.pi/180;pi=math.pi
C0=V(0,1.12,0)              # 고리 가운데(서 있을 때)
SEAM=[-27.4,27.4,69.2,110.9,152.6,202.5,249.2,290.9,332.6]   # 테가 갈라지는 자리(원화의 금)
STUD=[17+20.857*i for i in range(8)]+[197+20.857*i for i in range(8)]
SEG_PLATE={1:'pl1',3:'pl0',5:'pl2',7:'pl3'}
pol=lambda r,a,z=0.:np.stack(np.broadcast_arrays(np.asarray(r,float)*np.cos(np.asarray(a,float)*D2),np.asarray(r,float)*np.sin(np.asarray(a,float)*D2),np.asarray(z,float)),-1)
def segof(a):
    a=(a+27.4)%360-27.4
    for i in range(8):
        if SEAM[i]<=a<SEAM[i+1]:return i
    return 0
class Mesh:
    def __init__(s,S):s.S=S;s.P=[];s.N=[];s.U=[];s.F=[];s.W=[];s.G=[];s.n=0;s.tag=[]
    def add(s,P,F,uv,W,N,tag,sh=1.,gl=.6):
        P=np.asarray(P,float);k=len(P);F=np.asarray(F,int);a=P[F];c=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);F=F[np.linalg.norm(c,axis=1)>1e-9];s.P.append(P);s.N.append(nz(N));s.U.append(uv);s.F.append(F+s.n);s.W+=[W]*k if isinstance(W,dict) else list(W);s.G.append(np.stack([np.full(k,sh,float),np.full(k,gl,float)],1));s.tag.append((tag,s.n,s.n+k));s.n+=k
    def grid(s,P,patch,u,v,W,tag,out,sh=1.,gl=.6,flat=False):
        """P[n,m,3] 매끈한 면 하나. out 바깥 방향(어림)"""
        P=np.asarray(P,float);n,m=P.shape[:2];du=np.gradient(P,axis=1) if m>1 else None;dv=np.gradient(P,axis=0);N=nz(np.cross(du,dv));o=np.broadcast_to(np.asarray(out,float),P.shape);fl=(N*o).sum()<0
        if fl:N=-N
        i=np.arange(n*m).reshape(n,m);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();F=np.vstack([np.stack([a,b,c],1),np.stack([b,d,c],1)])
        if fl:F=F[:,[0,2,1]]
        uu=np.broadcast_to(np.asarray(u,float),(n,m));vv=np.broadcast_to(np.asarray(v,float),(n,m));WW=W if isinstance(W,dict) else [w for r in W for w in r]
        s.add(P.reshape(-1,3),F,s.S.uv(patch,uu.ravel(),vv.ravel()),WW,N.reshape(-1,3),tag,sh,gl)
    def quad(s,a,b,c,d,patch,uv,W,tag,out,sh=1.,gl=.6):
        """네 점 a→b→c→d 둘레 순서. uv = (u0,v0,u1,v1): a=(u0,v0) b=(u1,v0) c=(u1,v1) d=(u0,v1)"""
        P=np.array([a,b,c,d]);n=np.cross(P[1]-P[0],P[2]-P[0])+np.cross(P[2]-P[0],P[3]-P[0]);F=[[0,1,2],[0,2,3]]
        if n@np.asarray(out,float)<0:n=-n;F=[[0,2,1],[0,3,2]]
        u0,v0,u1,v1=uv;s.add(P,F,s.S.uv(patch,[u0,u1,u1,u0],[v0,v0,v1,v1]),W,np.repeat(nz(n)[None],4,0),tag,sh,gl)
    def tri(s,a,b,c,patch,uv,W,tag,out,sh=1.,gl=.6):
        P=np.array([a,b,c]);n=np.cross(P[1]-P[0],P[2]-P[0]);F=[[0,1,2]]
        if n@np.asarray(out,float)<0:n=-n;F=[[0,2,1]]
        uv=np.array(uv,float);s.add(P,F,s.S.uv(patch,uv[:,0],uv[:,1]),W,np.repeat(nz(n)[None],3,0),tag,sh,gl)
    def cbox(s,c,A,B,Cc,bv,W,tag,face='blkA',edge='edge',sh=1.,gl=.6,skip=()):
        """모를 깎은 상자. A,B,Cc 반길이 벡터, bv 모 깎기. skip = 안 보이는 면('+A' 같은 이름)"""
        c=np.asarray(c,float);E=[np.asarray(e,float) for e in(A,B,Cc)];L=[np.linalg.norm(e) for e in E];U=[e/l for e,l in zip(E,L)];I=[l-bv for l in L]
        for i in range(3):
            j,k=(i+1)%3,(i+2)%3
            for sg in(1,-1):
                if ('+' if sg>0 else '-')+'ABC'[i] in skip:continue
                o=c+U[i]*L[i]*sg;s.quad(o-U[j]*I[j]-U[k]*I[k],o+U[j]*I[j]-U[k]*I[k],o+U[j]*I[j]+U[k]*I[k],o-U[j]*I[j]+U[k]*I[k],face,(0,0,1,1),W,tag,U[i]*sg,sh,gl)
        if bv<=0:return
        for i in range(3):
            j,k=(i+1)%3,(i+2)%3
            for sj in(1,-1):
                for sk in(1,-1):
                    a=c+U[j]*L[j]*sj+U[k]*I[k]*sk;b=c+U[j]*I[j]*sj+U[k]*L[k]*sk;s.quad(a-U[i]*I[i],a+U[i]*I[i],b+U[i]*I[i],b-U[i]*I[i],edge,(0,.05,1,.95),W,tag,U[j]*sj+U[k]*sk,sh*1.04,gl)
        for a in(1,-1):
            for b in(1,-1):
                for d in(1,-1):s.tri(c+U[0]*L[0]*a+U[1]*I[1]*b+U[2]*I[2]*d,c+U[0]*I[0]*a+U[1]*L[1]*b+U[2]*I[2]*d,c+U[0]*I[0]*a+U[1]*I[1]*b+U[2]*L[2]*d,edge,[(.1,.1),(.13,.1),(.1,.8)],W,tag,U[0]*a+U[1]*b+U[2]*d,sh*1.04,gl)
def ears(p):
    """다각형을 세모로(반시계 순서)"""
    p=np.asarray(p,float);n=len(p);I=list(range(n));A=sum(p[i][0]*p[(i+1)%n][1]-p[(i+1)%n][0]*p[i][1] for i in range(n))
    if A<0:I=I[::-1]
    cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);T=[];g=0
    while len(I)>3 and g<4000:
        best=None
        for k in range(len(I)):
            a,b,c=I[k-1],I[k],I[(k+1)%len(I)];q=cr(p[a],p[b],p[c])
            if q<=1e-12:continue
            if any(cr(p[a],p[b],p[m])>=0 and cr(p[b],p[c],p[m])>=0 and cr(p[c],p[a],p[m])>=0 for m in I if m not in(a,b,c)):continue
            e=min(np.linalg.norm(p[a]-p[b]),np.linalg.norm(p[b]-p[c]),np.linalg.norm(p[c]-p[a]));s=q/max(np.linalg.norm(p[a]-p[b]),np.linalg.norm(p[b]-p[c]),np.linalg.norm(p[c]-p[a]))**2
            if best is None or s>best[0]:best=(s,k,(a,b,c))
        if best is None:break
        T.append(best[2]);I.pop(best[1]);g+=1
    T.append(tuple(I[:3]));return np.array(T)
def build(S,verbose=0):
    M=Mesh(S);R=Rig();Z=V(0,0,1)
    R.add('root',V(0,0,0),V(0,.2,0));R.add('hips',C0,C0+V(0,.2,0),'root');R.add('ring',C0,C0+V(0,.5,0),'hips')
    mid=[(SEAM[i]+SEAM[i+1])/2 for i in range(8)]
    for i in range(8):R.add(f'sg{i}',C0+pol(.93,mid[i]),C0+pol(1.0,mid[i]),'ring')
    for n in('jaw','jawB','gear'):R.add(n,C0,C0+V(0,.6,0),'ring')
    J=lambda n,p:R.add(n,C0+p,C0+p+V(0,.1,0),'ring')
    P=lambda q:np.asarray(q,float)+C0        # 고리 자리 → 모델 자리
    # ---------- 바깥 테 여덟 조각 ----------
    jz=lambda z:np.interp(z,[-.235,-.165,-.055,.055,.165,.235],[-1.3,-.6,1.1,-1.0,.8,-.4])
    def rim(i):
        a0,a1=SEAM[i],SEAM[i+1];W={f'sg{i}':1.};k=int(math.ceil((a1-a0)/5.4));t=np.linspace(0,1,k+1);g=.85;ph=lambda j,z:jz(z)*(1 if j%2 else -1)*(.8+.3*((j*7)%3)/2)
        def arc(r,z):a=a0+g+ph(i,z)*0+(a1-a0-2*g)*t;b=np.clip(1-t*k,0,1);c=np.clip(1-(1-t)*k,0,1);return a+b*ph(i,z)+c*ph(i+1,z)
        u1=(a1-a0)/56.;u=(t*u1+((i*.37)%(1-u1+1e-9) if u1<1 else 0))[:,None];v3=i%3
        z=[-.165,-.055,.055,.165];M.grid(np.stack([P(pol(1.,arc(1.,q),q)) for q in z],1),f'tr{v3}',u,np.array([0,.333,.667,1.])[None],W,'rim',np.stack([pol(1.,a0+(a1-a0)*t)]*4,1),1.,.5)
        for sg in(1,-1):
            q=lambda r,zz:P(pol(r,arc(r,sg*zz),sg*zz));o=pol(1.,a0+(a1-a0)*t)
            M.grid(np.stack([q(1.,.165),q(.935,.235)],1),f'ch{v3}',u,np.array([1,0.])[None],W,'rim',np.stack([o+Z*sg]*2,1),1.,.75)
            M.grid(np.stack([q(.935,.235),q(.862,.235)],1),f'lp{(v3+1)%3}',u,np.array([0,1.])[None],W,'rim',Z*sg,1.,.65)
            M.grid(np.stack([q(.862,.235),q(.850,.220)],1),'edge',(t*.9)[:,None],np.array([.1,.9])[None],W,'rim',np.stack([-o+Z*sg]*2,1),.95,.6)
            M.grid(np.stack([q(.850,.220),q(.850,.185),q(.905,.165)],1),'wall',(t*.9)[:,None],np.array([0,.4,1.])[None],W,'rim',np.stack([-o]*3,1),1.,.3)
        M.grid(np.stack([P(pol(.905,arc(.905,q),q)) for q in(-.165,.165)],1),'wall',(t*.9)[:,None],np.array([0,1.])[None],W,'rim',np.stack([-pol(1.,a0+(a1-a0)*t)]*2,1),1.,.3)
        pr=[(1.,-.165),(1.,-.055),(1.,.055),(1.,.165),(.935,.235)];pi_=[(.905,-.165),(.905,-.055),(.905,.055),(.905,.165),(.862,.235)]
        for e in(0,-1):
            A_=np.array([[P(pol(r,arc(r,z_)[e],z_)) for r,z_ in pr],[P(pol(r,arc(r,z_)[e],z_)) for r,z_ in pi_]]);a=(a0 if e==0 else a1)*D2;tn=V(-math.sin(a),math.cos(a),0)*(-1 if e==0 else 1);M.grid(A_,'wall',np.linspace(0,.5,5)[None],np.array([0,1.])[:,None],W,'rim',tn,1.5,.3)
            x=-1;b=(-.935,-.235);bp=[P(pol(r,arc(r,z_)[e],z_)) for r,z_ in((1.,-.165),(.935,-.235),(.862,-.235),(.905,-.165))];M.quad(*bp,'wall',(0,0,.3,1),W,'rim',tn,1.5,.3)
    for i in range(8):rim(i)
    def fr(a):a*=D2;return V(math.cos(a),math.sin(a),0),V(-math.sin(a),math.cos(a),0)
    # ---------- 바퀴 이(지면을 무는 네모 쇠) ----------
    for j,a in enumerate(STUD):
        er,et=fr(a);W={f'sg{segof(a)}':1.};c=P(er*1.028+Z*.02);h=.052;w=.056;l=.088;b=.018
        top=[c+er*h+et*x*(w-b)+Z*y*(l-b) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];mi=[c+er*(h-b)+et*x*w+Z*y*l for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];lo=[c-er*h+et*x*w*1.08+Z*y*l*1.05 for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];O=[-Z,et,Z,-et]
        M.quad(*top,'blkB',(0,0,1,1),W,'stud',er,1.12,.7)
        for k in range(4):
            k2=(k+1)%4;M.quad(mi[k],mi[k2],top[k2],top[k],'edge',(0,.0,.6,1),W,'stud',O[k]+er,1.05,.8);M.quad(lo[k],lo[k2],mi[k2],mi[k],'blkB',(0,1,1,.1),W,'stud',O[k],1.,.6)
    # ---------- 양쪽 죔쇠 ----------
    for i,a,m in((0,0.,0),(4,177.5,1)):
        er,et=fr(a);n=f'ck{m}';R.add(n,C0+er*1.17,C0+er*1.30,f'sg{i}');W={f'sg{i}':1.};Wc={n:1.}
        M.cbox(P(er*1.045),er*.135,et*.165,Z*.262,.026,W,'clamp','blkA',sh=1.05);M.cbox(P(er*1.155),er*.085,et*.115,Z*.13,0,Wc,'clamp','blkB',sh=.55,skip=('+A','-A'));M.cbox(P(er*1.262),er*.052,et*.205,Z*.175,.024,Wc,'clamp','blkA',sh=1.10)
        for sg in(1,-1):
            M.cbox(P(er*.905+Z*sg*.292),er*.095,et*.140,Z*.030,.020,W,'clamp','blkA',sh=1.10,skip=('-C' if sg>0 else '+C',))
            for y in(-.078,.078):M.cbox(P(er*.868+et*y+Z*sg*.334),er*.112,et*.022,Z*.018,.009,W,'clamp','bar',sh=1.18,skip=('-C' if sg>0 else '+C',))
    # ---------- 안쪽 톱니바퀴: 가운데 구멍의 벽 ----------
    NT=30;pt=360/NT;th=np.linspace(0,360,61);W={'gear':1.};ug=((np.arange(61)%10)/10.)
    def arcs(rows,patch,vs,out,rep=60.,**k):  # 무늬 이음매마다 끊어 그린다
        n=int(round(360/rep))
        for q in range(n):t=np.linspace(q*rep,(q+1)*rep,int(rep/6)+1);M.grid(np.stack([P(pol(r,t,z)) for r,z in rows],1),patch,np.linspace(0,1,len(t))[:,None],np.array(vs,float)[None],W,'gear',out(t),**k)
    for sg in(1,-1):arcs([(.572,sg*.135),(.515,sg*.135)],'lp0',(0,1),lambda t:Z*sg,sh=1.0);arcs([(.572,sg*.135),(.572,sg*.05)],'wall',(0,1),lambda t:np.stack([pol(1.,t)]*2,1),sh=1.4)
    arcs([(.515,.135),(.515,-.135)],'barD',(0,1),lambda t:np.stack([-pol(1.,t)]*2,1),sh=.95)
    def tooth(cx,a,r0,r1,w0,w1,z0,z1,W,patch,tag,sides=1,back=0,sh=1.,cap=1):
        q=lambda r,d,z:P(cx+pol(r,a+d,z));e0=w0/2/r0/D2;e1=w1/2/r1/D2;Q=[(r0,-e0),(r1,-e1),(r1,e1),(r0,e0)];er,et=fr(a);sd=1 if r1>r0 else -1
        for z,o in((z1,Z),(z0,-Z))[:2 if back else 1]:M.quad(q(*Q[0],z),q(*Q[3],z),q(*Q[2],z),q(*Q[1],z),patch,(0,0,1,1),W,tag,o,sh,.8)
        if sides:M.quad(q(*Q[0],z1),q(*Q[0],z0),q(*Q[1],z0),q(*Q[1],z1),patch,(0,0,1,1),W,tag,-et,sh*.92,.7);M.quad(q(*Q[3],z1),q(*Q[3],z0),q(*Q[2],z0),q(*Q[2],z1),patch,(0,0,1,1),W,tag,et,sh*.92,.7)
        if cap:M.quad(q(*Q[1],z1),q(*Q[2],z1),q(*Q[2],z0),q(*Q[1],z0),'blkC',(0,0,1,1),W,tag,er*sd,sh*1.05,.8)
    for i in range(NT):
        a=i*pt;tooth(V(0,0,0),a,.520,.462,.070,.040,-.115,.115,W,'gt','gear',1,1,1.05)
        for sg in(1,-1):tooth(V(0,0,0),a+pt/2,.566,.622,.062,.034,sg*.075 if sg>0 else -.125,.125 if sg>0 else -.075,W,'gt','gear',0,0 if sg>0 else 1,.95,1)
    # ---------- 두 갈래 톱날 나선(태엽처럼 감겨 든다) ----------
    def spiral(n,sg,a0,rev):
        W={n:1.};span=212.;dr=1 if not rev else -1
        for arm in(0,1):
            b0=a0+180*arm;K=30;t=np.linspace(0,1,K+1);an=b0+dr*span*t;ro=.838-.172*smooth(t*.96+.02)-.0*t;w=(.030+.048*smooth(t/.10))*(1-.55*smooth((t-.88)/.12));z=lambda q:sg*q
            for c in range(3):
                s0,s1=c*10,c*10+11;q=slice(s0,s1);A=an[q];r=ro[q];ww=w[q];o=pol(1.,A);u=np.linspace(0,1,11) if c%2==0 else np.linspace(1,0,11)
                M.grid(np.stack([P(pol(r,A,z(.092))),P(pol(r,A,z(.146)))],1),'wall',(u*.8)[:,None],np.array([1,0.])[None],W,'jaw',np.stack([o]*2,1),1.5,.4)
                M.grid(np.stack([P(pol(r,A,z(.146))),P(pol(r-ww*.32,A,z(.168))),P(pol(r-ww,A,z(.150)))],1),'jaw',u[:,None],np.array([0,.34,1.])[None],W,'jaw',Z*sg,1.12,1.)
                M.grid(np.stack([P(pol(r-ww,A,z(.150))),P(pol(r-ww,A,z(.092)))],1),'wall',(u*.8)[:,None],np.array([0,1.])[None],W,'jaw',np.stack([-o]*2,1),1.3,.4)
            L=np.r_[0,np.cumsum(np.hypot(np.diff((ro-w)*np.cos(an*D2)),np.diff((ro-w)*np.sin(an*D2))))];nt=int((L[-1]-.10)/.112)
            for i in range(nt):
                l=.075+i*.112;f=lambda x:(np.interp(x,L,an),np.interp(x,L,ro-w));a,r=f(l);aL,rL=f(l-.052);aR,rR=f(l+.052);k=(.60+.40*min(1,i/2.5))*(1-.45*max(0,(i-nt+3.5)/3.5));tp=P(pol(r-.098*k,a+dr*2.2,z(.118)));bL=P(pol(rL+.006,aL,z(.148)));bR=P(pol(rR+.006,aR,z(.148)));bm=P(pol(r+.014,a,z(.172)));lL=bL-Z*sg*.056;lR=bR-Z*sg*.056;tl=tp-Z*sg*.030;er,et=fr(a)
                M.tri(bL,bm,tp,'jt0',[(0,.05),(.5,0),(.5,1)],W,'jaw',Z*sg-et*.6*dr,1.18,1.);M.tri(bR,bm,tp,'jt1',[(1,.05),(.5,0),(.5,1)],W,'jaw',Z*sg+et*.6*dr,1.05,1.)
                M.quad(bL,tp,tl,lL,'jt1',(0,.2,.6,1),W,'jaw',-et*dr,.7,.5);M.quad(bR,tp,tl,lR,'jt1',(0,.2,.6,1),W,'jaw',et*dr,.7,.5)
    spiral('jaw',1,100.,False);spiral('jawB',-1,60.,True)
    # ---------- 작은 톱니바퀴 ----------
    def cog(n,c,z0,z1,Rr,Rt,N,W,sg=1,hub=1,sh=1.,open_=0.,ph=0.):
        K=max(12,N);t=np.linspace(0,360,K*2+1);c=V(*c,0);q=lambda r,z:P(c+pol(r,t,sg*z));o=pol(1.,t);u=(np.arange(len(t))%7)/6.
        rb=open_ or Rr*.66
        for h in range(2):
            s_=slice(h*K,h*K+K+1);uu=np.linspace(0,1,K+1)[:,None];M.grid(np.stack([q(Rr,z1)[s_],q(rb,z1)[s_]],1),'bar',uu,np.array([0,1.])[None],W,'cog',Z*sg,sh,.8)
            M.grid(np.stack([q(rb,z1)[s_],q(rb*.97,z0 if open_ else z1-.022)[s_]],1),'wall',uu,np.array([0,1.])[None],W,'cog',np.stack([-o[s_]]*2,1),1.6,.4)
            if open_:M.grid(np.stack([q(Rr,z1)[s_],q(Rr,z0)[s_]],1),'barD',uu,np.array([0,1.])[None],W,'cog',np.stack([o[s_]]*2,1),.8,.4)
            else:M.grid(np.stack([q(rb*.97,z1-.022)[s_],q(rb*.30,z1-.022)[s_]],1),'blkB',.5+.5*np.stack([np.cos(t[s_]*D2),np.cos(t[s_]*D2)*.3],1),.5+.5*np.stack([np.sin(t[s_]*D2),np.sin(t[s_]*D2)*.3],1),W,'cog',Z*sg,sh*.62,.5)
        for i in range(N):
            a=360/N*i+ph;w=2*pi*Rr/N;zz=(z0,z1) if sg>0 else (-z0,-z1);tooth(c,a,Rr*.97,Rt,w*.62,w*.30,min(zz),max(zz),W,'gt','cog',1 if open_ else 0,0,sh*1.05,1) if sg>0 else _tb(c,a,Rr*.97,Rt,w*.62,w*.30,-z1,-z0,W,sh)
        if hub and not open_:dome(c+Z*sg*(z1-.022),rb*.34,.030,sg,W)
    def _tb(c,a,r0,r1,w0,w1,z0,z1,W,sh):
        q=lambda r,d,z:P(c+pol(r,a+d,z));e0=w0/2/r0/D2;e1=w1/2/r1/D2;M.quad(q(r0,-e0,z0),q(r0,e0,z0),q(r1,e1,z0),q(r1,-e1,z0),'gt',(0,0,1,1),W,'cog',-Z,sh*1.05,.8);er,_=fr(a);M.quad(q(r1,-e1,z1),q(r1,e1,z1),q(r1,e1,z0),q(r1,-e1,z0),'blkC',(0,0,1,1),W,'cog',er,sh,.8)
    def dome(c,r,h,sg,W,sh=1.1,n=10):
        t=np.linspace(0,360,n+1);rw=[(0.,1.),(.55,.84),(.92,.40),(1.,0.)];Q=np.stack([P(c+pol(r*k,t,0))+Z*sg*h*y for k,y in rw],1);M.grid(Q,'riv',.5+.48*np.stack([np.cos(t*D2)*k for k,_ in rw],1),.5-.48*np.stack([np.sin(t*D2)*k for k,_ in rw],1),W,'rivet',Z*sg,sh,1.)
    AX=[('g0',V(*pol(.745,52)[:2]),.030,.075,.098,.132,11,1.),('g1',V(*pol(.735,146)[:2]),.030,.080,.108,.145,12,1.),('g2',V(*pol(.750,214)[:2]),.030,.075,.095,.128,11,1.),('g3',V(-.128,-.655),.085,.115,.088,.120,10,1.08),('g4',V(.142,-.640),.075,.105,.098,.132,11,1.08),('g5',V(*pol(.745,330)[:2]),.030,.078,.105,.140,12,1.)]
    for n,c,z0,z1,Rr,Rt,N,sh in AX:J(n,V(*c,0));cog(n,c,z0,z1,Rr,Rt,N,{n:1.},1,1,sh)
    for n in('g0','g1','g2','g5'):
        q=[a for a in AX if a[0]==n][0];cog(n,q[1],.030,.080,q[4]*1.05,q[5]*1.05,q[6],{n:1.},-1,1,1.)
    # ---------- 아래 집게 둘과 탈진 톱니: 째깍일 때마다 한 이씩 놓아준다 ----------
    sh7=V(.07,0,0);EGC=V(0,-.690);J('eg',V(*EGC,0));cog('eg',EGC,.178,.212,.150,.188,13,{'eg':1.},1,0,1.12,.118)
    def slab(n,poly,z0,z1,W,tag,box,sh=1.,rot=0.,sg=1,sc=1.,mv=V(0,0),wrap=0.,edgep='edge',gl=.7):
        """원화에서 뜬 윤곽을 두께 있는 판으로"""
        p=np.array(poly,float);x0,y0,x1,y1=box;uv=np.stack([(p[:,0]-x0)/(x1-x0),(p[:,1]-y0)/(y1-y0)],1);q=AT.F2(p)*sc+mv;c,s_=math.cos(rot*D2),math.sin(rot*D2);q=q@np.array([[c,s_],[-s_,c]]);
        rr=np.linalg.norm(q,axis=1);zf=lambda z:z-np.maximum(0,rr-.935)*1.06*wrap;top=np.stack([q[:,0],q[:,1],sg*zf(z1)],1);bot=np.stack([q[:,0],q[:,1],sg*zf(z0)],1);T=ears(q);ctr=q.mean(0);nn=np.repeat((Z*sg)[None],len(q),0).copy();k=np.maximum(0,(rr-.935)/.065)*wrap;nn[:,:2]+=nz(q)*np.clip(k,0,1)[:,None]*.8
        a=top[T];f=T if (np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0])[:,2]*sg).sum()>0 else T[:,[0,2,1]];M.add(P(top),f,S.uv(n,uv[:,0],uv[:,1]),W,nn,tag,sh,gl);A_=sum(q[i][0]*q[(i+1)%len(q)][1]-q[(i+1)%len(q)][0]*q[i][1] for i in range(len(q)))
        for i in range(len(q)):
            j=(i+1)%len(q);d=q[j]-q[i];o=V(d[1],-d[0],0)*(1 if A_>0 else -1);M.quad(P(top[i]),P(top[j]),P(bot[j]),P(bot[i]),edgep,(.1*(i%7),.1,.1*(i%7)+.2,.9),W,tag,o,sh*.86,.7)
    for n,pv in(('clL',(418,798)),('clR',(500,807))):
        q=AT.F2(pv)+[.07,0];b='pin'+n[-1];J(b,V(*q,0));slab(n,AT.CLAW[n],.212,.252,{b:1.},'claw',S.poly[n],1.22,mv=V(.07,0));dome(V(*q,.252),.040,.022,1,{b:1.},1.25)
        e=AT.F2((353,870) if n=='clL' else (568,875))+[.07,0];dome(V(*e,.252),.020,.014,1,{b:1.},1.2,8)
    # ---------- 녹슨 판: 앞 넷(들썩인다), 뒤 여섯 ----------
    for i,n in SEG_PLATE.items():
        q=AT.F2(AT.PL[n]);rr=np.linalg.norm(q,axis=1);a=math.degrees(math.atan2(*(q[rr>.9].mean(0)[::-1])));R.add(n,C0+pol(.965,a,.20),C0+pol(.80,a,.25),f'sg{i}');slab(n,AT.PL[n],.236,.272,{n:1.},'plate',S.poly[n],1.12,wrap=1.)
    def cen(n):q=AT.F2(AT.PL[n]).mean(0);return math.degrees(math.atan2(q[1],q[0]))
    for n,a in(('pl1',92.),('pl0',41.),('pl2',136.),('pl3',226.),('pl0',312.)):slab(n,AT.PL[n],.236,.268,{f'sg{segof(a)}':1.},'plate',S.poly[n],1.0,rot=a-cen(n),sg=-1,wrap=1.)
    for n,a in(('pl2',3.),('pl3',178.)):slab(n,AT.PL[n],.176,.205,{'ring':1.},'plate',S.poly[n],.95,rot=a-cen(n),sg=-1,sc=.80,wrap=0.)
    # ---------- 아래 큰 축 ----------
    for sg in(1,-1):
        c=V(0,-.932,0);W={'sg6':1.};t=np.linspace(0,360,17);rw=[(0.,.080),(.022,.075),(.036,.055),(.040,.036),(.058,.030),(.068,.018),(.068,-.01)];Q=np.stack([P(c+pol(k,t,0))+Z*sg*(.236+y) for k,y in rw],1);uu=(458+np.stack([np.cos(t*D2)*k*388.8*.86 for k,_ in rw],1)-437)/45.;vv=(922-np.stack([np.sin(t*D2)*k*427.8*.86 for k,_ in rw],1)-895)/73.
        M.grid(Q,'hub',np.clip(uu,.02,.98),np.clip(vv,.02,.98),W,'hub',Z*sg,1.2,1.)
    M.cbox(P(V(0,-1.010,0)),V(.066,0,0),V(0,.058,0),Z*.262,.016,{'sg6':1.},'hub','blkB',sh=1.08)
    # ---------- 태엽 ----------
    def coil(a,r,L,q,sg,ribs=7,z=.012,tw=0.):
        er,et=fr(a);ax=nz(et+er*tw);n_=nz(np.cross(ax,Z));c=er*r+Z*sg*z;W={'ring':1.};th=np.linspace(-.52*pi,.52*pi,8)
        for i in range(ribs):
            y=(-.5+(i+np.array([.02,.5,.98]))/ribs)*L;k=np.array([.84,1.,.84])*(1-.10*abs((i+.5)/ribs*2-1));Q=np.stack([P(c+ax*y[j]+np.outer(np.sin(th),n_)*q*k[j]+np.outer(np.cos(th),Z*sg)*q*k[j]) for j in range(3)],0);M.grid(Q,'rib',np.linspace(.1,.9,8)[None],np.array([0,.5,1.])[:,None],W,'coil',np.stack([np.outer(np.sin(th),n_)+np.outer(np.cos(th),Z*sg)]*3,0),1.1,1.)
    for a,r,L,q in((102.,.722,.300,.078),(76.,.735,.200,.066),(183.,.715,.240,.076),(1.,.715,.260,.074),(240.,.735,.200,.060)):coil(a,r,L,q,1)
    for a,r,L,q in((92.,.72,.32,.078),(150.,.73,.22,.066),(272.,.73,.30,.076),(35.,.72,.22,.066)):coil(a,r,L,q,-1)
    # ---------- 굽은 버팀대 ----------
    def bar(a0,r0,a1,r1,sg,w=.040,z0=.045,z1=.088,bow=0.,sh=1.):
        t=np.linspace(0,1,9);a=a0+(a1-a0)*t;r=r0+(r1-r0)*t+bow*np.sin(pi*t);q=pol(r,a);T=nz(np.gradient(q,axis=0));n_=np.stack([-T[:,1],T[:,0],np.zeros(9)],1);W={'ring':1.};A_=P(q+n_*w/2+Z*sg*z1);B_=P(q-n_*w/2+Z*sg*z1);dz=Z*sg*(z1-z0)
        M.grid(np.stack([A_,B_],1),'bar',t[:,None],np.array([0,1.])[None],W,'strut',Z*sg,sh,.7);M.grid(np.stack([A_,A_-dz],1),'barD',t[:,None],np.array([0,1.])[None],W,'strut',np.stack([n_]*2,1),.7,.4);M.grid(np.stack([B_,B_-dz],1),'barD',t[:,None],np.array([0,1.])[None],W,'strut',np.stack([-n_]*2,1),.7,.4)
    for q in((118,.88,137,.62,.02),(163,.87,150,.60,-.03),(196,.86,226,.64,.05),(232,.88,262,.72,-.02),(306,.86,280,.74,.03),(318,.88,344,.62,.02),(12,.87,32,.62,-.03),(62,.88,88,.63,.03)):bar(q[0],q[1],q[2],q[3],1,bow=q[4],sh=.95)
    for q in((120,.88,100,.62,.02),(166,.87,186,.60,-.03),(206,.86,232,.64,.04),(296,.86,272,.66,.03),(336,.88,350,.62,.02),(20,.87,46,.62,-.03),(60,.88,72,.63,.0)):bar(q[0],q[1],q[2],q[3],-1,bow=q[4],sh=.95)
    # ---------- 안쪽 바닥(어두운 톱니 무더기) ----------
    for sg in(1,-1):
        for h in range(4):t=np.linspace(h*90,h*90+90,13);M.grid(np.stack([P(pol(r,t,sg*.012)) for r in(.90,.73,.56)],1),'web',(t/360.)[:,None],np.array([0,.5,1.])[None],{'ring':1.},'web',Z*sg,1.,.2)
    # ---------- 자줏빛 힘줄 ----------
    sn=[0]
    def sinew(pts,r,W0,W1,sg=1):
        c=np.array([pol(a,b,z*sg) for a,b,z in pts]);n=11
        def end(b,q):
            if not b.startswith('sg'):return b
            k=f'sn{sn[0]}_{b[2:]}';sn[0]+=1;J(k,q);return k
        W0,W1=end(W0,c[0]),end(W1,c[-1]);t=np.linspace(0,len(c)-1,n);q=cat(c,t);T=nz(np.gradient(q,axis=0));th=np.linspace(0,2*pi,6);Q=np.zeros((n,6,3));O=np.zeros_like(Q);s0=np.linspace(0,1,n);rr=r*(1-.72*np.abs(s0*2-1)**2.2)*(1+.22*np.sin(s0*23))
        for i in range(n):A_=nz(np.cross(T[i],Z));U_=np.cross(A_,T[i]);d=np.outer(np.cos(th),A_)+np.outer(np.sin(th),U_)*.55;Q[i]=P(q[i])+d*rr[i];O[i]=d
        w=smooth((s0-.15)/.7);Wl=[[{k:v for k,v in ((W0,1-float(x)),(W1,float(x))) if v>1e-3}]*6 for x in w];M.grid(Q,'sin',s0[:,None],np.linspace(0,1,6)[None],Wl,'sinew',O,1.,.25)
    for pts,r,a,b in(([(.93,203,.24),(.80,214,.225),(.70,232,.215),(.60,246,.15)],.026,'sg5','ring'),([(.80,214,.225),(.86,226,.24),(.95,236,.24)],.016,'ring','sg5'),([(.70,232,.215),(.80,238,.235),(.92,246,.245)],.018,'ring','sg5'),([(.90,344,.245),(.78,334,.225),(.66,322,.20),(.58,312,.15)],.026,'sg0','ring'),([(.72,328,.215),(.74,310,.225),(.80,296,.24),(.86,288,.262)],.020,'ring','sg6'),([(.93,113,.24),(.80,108,.20),(.62,104,.15)],.015,'sg3','ring')):sinew(pts,r,a,b)
    for pts,r,a,b in(([(.92,70,.24),(.78,62,.21),(.62,52,.15)],.020,'sg2','ring'),([(.92,252,.24),(.80,262,.21),(.62,270,.15)],.022,'sg6','ring')):sinew(pts,r,a,b,-1)
    return M,R
def finish(M,R,S,out,clips,X,gloss=1.,shade=(.56,.62),cache='/tmp/s87/ao.npz'):
    P=np.vstack(M.P);N=np.vstack(M.N);UV=np.vstack(M.U);F=np.vstack(M.F);G=np.vstack(M.G);key=hashlib.sha1(np.round(P,5).tobytes()+F.tobytes()).hexdigest()
    if os.path.exists(cache) and str(np.load(cache)['k'])==key:q=np.load(cache)['q']
    else:q=vox_ao(P,N,F,h=.016,rays=40,far=.30);np.savez(cache,q=q,k=key)
    s=np.clip(shade[0]+shade[1]*q,0,1.06)*G[:,0]
    # 원화처럼 보는 얼굴(앞뒤 면)이 밝고, 땅에 구르는 바깥 둘레와 죔쇠 옆면은 가라앉는다: 타이어가 아니라 톱니 장치로 읽히게
    r2=P[:,:2]-C0[:2];rr=np.linalg.norm(r2,axis=1);nr=(N[:,:2]*r2).sum(1)/np.maximum(rr,1e-6);sm=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    s=s*(1+.78*sm(np.abs(N[:,2]),.45,.95))*(1-.40*sm(nr,.35,.9)*sm(rr,.93,1.0));K=kit.Mesh();K.add(P,F,UV,M.W,N,np.repeat(np.clip(.72*s,0,1)[:,None],3,1),0.,'all');K.TI[0][:,3]=np.clip(G[:,1]*gloss,0,1)
    b=io.BytesIO();Image.fromarray(S.im).save(b,'PNG',compress_level=1);return kit.glb(out,R,K,b.getvalue(),clips,X),len(F)
if __name__=='__main__':
    S=AT.make();M,R=build(S)
    from collections import Counter
    c=Counter()
    for t,a,b in M.tag:c[t]+=b-a
    print(dict(c),M.n)
    if os.path.exists('/tmp/s87/motion87.py') and not os.environ.get('POSE'):
        import motion87 as MO;clips,X=MO.build(R,M)
    else:
        clips={n:(np.array([0.,1.]),{b:(None,np.tile([0,0,0,1.],(2,1))) for b in R.order}) for n in('idle','walk','turn','atk1','atk2','cast','hit','death')};X=dict(clips={n:dict(loop=1) for n in clips},chains=[],tails={},cols=[],kick={},reach={})
    r4=lambda q:[round(float(x),4) for x in q];uv=lambda n:r4([S.uv(n,0,1)[0],S.uv(n,0,1)[1],S.uv(n,1,0)[0],S.uv(n,1,0)[1]])
    X['fire']={n:uv(n) for n in('light','bu','bk','sm','md','sp0','sp1')};X['flames']=[dict(b='hips',p=[0,-.50,0],tex='light',h=1.0,w=1.0,i=0,blade=1,a=.80,warp=.22,bend=.15,ph=.4,z=-.04)]
    X['burst']=dict(clips=dict(atk1=[dict(t=.862,b='hips',p=[0,0,.2],s=1.25)],atk2=[dict(t=.862,b='ck0',p=[.12,0,0],s=1.)],atk2m=[dict(t=.862,b='ck1',p=[-.12,0,0],s=1.)],atk1m=[dict(t=.862,b='hips',p=[0,0,.2],s=1.25)],cast=[dict(t=.982,b='hips',p=[0,0,0],s=1.2)],castm=[dict(t=.982,b='hips',p=[0,0,0],s=1.2)],death=[dict(t=.985,b='hips',p=[0,0,0],s=1.1)]),bu=[1.5,.86],bk=[2.1,.62])
    X['ember']=dict(b=['gear','sg1','sg5','jaw'],rate=.9);X['ash']=dict(b='hips',md=[2.0,.46],sm=[1.25,1.05])
    X['feathers']=[[*r4([*S.uv(n,0.,0.),*S.uv(n,1.,1.)]),1.,k] for n,k in(('ch_0',.13),('ch_1',.11),('ch_2',.15))];X['shed']=dict(atk1=[[.865,5,['sg1','sg3','sg6'],0,1.]],atk1m=[[.865,5,['sg1','sg3','sg6'],0,1.]],atk2=[[.865,5,['ck0','sg0','sg7'],1,1.]],atk2m=[[.865,5,['ck1','sg4','sg3'],1,1.]],cast=[[.985,6,['sg1','sg3','sg5','sg7'],0,1.2]],castm=[[.985,6,['sg1','sg3','sg5','sg7'],0,1.2]],hit=[[.03,3,['pl0','pl1','sg2'],-1,.7]],death=[[.06,4,['sg1','sg2'],0,.8],[.985,9,['sg0','sg2','sg4','sg6'],0,1.2]])
    X['paint']=dict(hot=False,rim=.55,spec=.95,far=.92);print(finish(M,R,S,'/tmp/s87/out/root.glb',clips,X))
