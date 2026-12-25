"""봉합부인 동작. 발이 보이지 않는 왈츠 걸음: 몸은 미끄러지고 치마와 소매가 한 박자 늦게 따라온다.
① 무릎 인사로 치마 앞을 걷어 올리면 속에서 큰 가위가 벌어져 나와 '싹둑' ② 뒤로 비틀었다가 왈츠로 한 바퀴 돌며 치맛단과 소매로 후려치기 ③ 꽃다발에서 긴 바늘을 뽑아 붉은 실을 팽팽히 당겨 내리꽂기"""
import sys;sys.path[:0]=['/tmp/kn4']
import numpy as np,math
from mo import *
S_=math.sin;C_=math.cos;PI2=2*math.pi;HIT=.86;REL=.98
def axrot(ax,a):
    a*=D2;x,y,z=ax;c,s=math.cos(a),math.sin(a);C=1-c;return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def dirv(az,el,q=1):a=az*D2;e=el*D2;return np.array([q*math.sin(a)*math.cos(e),math.sin(e),math.cos(a)*math.cos(e)])
def ks(t,*k):return track(list(k),t)
UP=np.array([0,1.,0]);LIM=(9,14,19)
def lift(d,Q,base,l,fy,ro):
    """바닥에 닿은 폭은 길이를 지키며 늘 바깥쪽으로 퍼진다(안으로 말려 들어가지 않게). ro 바깥쪽(세계)"""
    lo=Q[:,1]<fy
    if lo.any():
        y=np.clip((fy-base[lo,1])/l[lo],-.999,.999);h=d[lo]*np.array([1,0,1.]);r=ro[lo]*np.array([1,0,1.]);r=nz(r+1e-9);c=(h*r).sum(1,keepdims=True);h=h-r*c+r*np.maximum(c,.45);h=nz(h);d=d.copy();d[lo]=h*np.sqrt(1-y*y)[:,None];d[lo,1]=y;Q=base+d*l[:,None]
    return d,Q
def shears(p,W):
    """큰 가위의 세계 자리·돌기. gs=(꺼낸 정도 0~1, 자리 x y z(뿌리 기준), 숙임, 돌림, 기울, 벌림). 0 이면 몸속에 곧게 서 있다"""
    Rr,pr=W['root'];hp=W['hip'][1];pv=pr+(hp-pr)*.52;d=nz(W['neck'][1]-pv);x9=Rr@np.array([1.,0,0]);x9=nz(x9-d*(x9@d));Rv=np.stack([x9,np.cross(d,x9),d],1);g=np.asarray(p.get('gs',(0,)*8),float);k=float(g[0]);Pg=pr+Rr@g[1:4];Rg=Rr@E(g[4],g[5],0)@Rz(g[6]);u9=smooth(k);return pv*(1-u9)+Pg*u9,slerp(Rv,Rg,u9),g
HK=.759   # 손잡이 크기(가위 배율 1.15 × 손잡이 .66)
def ring9(p,W,l):
    """소매 l 이 쥐는 손잡이 고리의 세계 자리. 오른 소매는 gsA, 왼 소매는 gsB"""
    P,Rw,g=shears(p,W);q=1 if l=='R' else -1;return P+Rw@Ry(q*g[7]/2)@np.array([-q*.128*HK,0,-.372*HK])
def reach3(S,G,ln,out):
    """마디 셋이 G 에 닿게(바깥·아래로 굽은 팔꿈치에서 시작)"""
    X=[S+(G-S)*.36+out*.10,S+(G-S)*.78+out*.07,G*1.];L=float(sum(ln));d=np.linalg.norm(G-S)
    if d>L*.995:G=S+(G-S)*(L*.995/d)
    for _ in range(14):
        X[2]=G*1.;X[1]=X[2]+nz(X[1]-X[2])*ln[2];X[0]=X[1]+nz(X[0]-X[1])*ln[1];X[0]=S+nz(X[0]-S)*ln[0];X[1]=X[0]+nz(X[1]-X[0])*ln[1];X[2]=X[1]+nz(X[2]-X[1])*ln[2]
    return np.array(X)
class Lady:
    def __init__(s,R,K):
        s.R=R;s.K=K;J=R.J;T=R.T;s.phi=np.arange(K)*2*np.pi/K;s.kb=[[f'k{i}{q}' for q in 'abc'] for i in range(K)];s.kv=np.array([[T[b]-J[b] for b in B] for B in s.kb]);s.kl=np.linalg.norm(s.kv,axis=2);s.kd=s.kv/s.kl[...,None]
        s.hinge=np.stack([np.cos(s.phi),0*s.phi,-np.sin(s.phi)],1);s.rad=np.stack([np.sin(s.phi),0*s.phi,np.cos(s.phi)],1)
        s.sb={l:[f's{l}{j}' for j in range(3)] for l in 'LR'};s.sv={l:np.array([T[b]-J[b] for b in s.sb[l]]) for l in 'LR'};s.CEN=np.array([0,2.285,.02])
    def world(s,p):
        """조종값 → 몸통 뼈의 세계 자리·회전"""
        J=s.R.J;W={};L={};z=lambda k,n=3:np.asarray(p.get(k,(0,)*n),float)
        rt=z('root',6);R0=E(rt[3],0,rt[5])@Ry(rt[4]);W['root']=(R0,rt[:3].copy());L['root']=(rt[:3].copy(),R0)
        def ch(n,par,off,Rl):Rp,pp=W[par];l=J[n]-J[par]+off;W[n]=(Rp@Rl,pp+Rp@l);L[n]=(l,Rl)
        h=z('hip',6);ch('hip','root',h[:3],E(h[3],h[4],h[5]))
        for n,par in (('chest','hip'),('neck','chest'),('head','neck'),('skirt','hip')):a=z(n);ch(n,par,0,E(*a))
        # 치마는 골반 기울기를 조금만 따른다(바닥에 닿는 종 모양을 지킨다)
        a=z('skirt');Rh=W['hip'][0];keep=p.get('skk',.35);yaw=math.atan2(Rh[0,2],Rh[2,2])/D2;Rt=slerp(R0@Ry(h[4]),Rh,keep)@E(*a);Rl=Rh.T@Rt;W['skirt']=(Rt,W['skirt'][1]);L['skirt']=(L['skirt'][0],Rl)
        return W,L
def simulate(s,fn,dur,loop=False,fps=30,w=(15,10.5,8.),c=(7.,5.2,4.4),aw=(26,18,11),ac=(11,8,5),ring=1.0,warm=.6):
    """천은 조종값이 준 쉬는 꼴을 용수철로 따라간다(120Hz). 돌면 저절로 퍼지고, 멈추면 한 번 더 감긴다"""
    H=1/120;N=int(round(dur*120));K=s.K;pre=2*N if loop else int(warm*120);tot=pre+N+1;J=s.R.J;P=None;out=[];hb=s.hinge;ar={};hd=None;bwv={}
    ringd=np.linalg.norm(np.roll(np.cumsum(s.kv,axis=1),-1,0)+0-np.cumsum(s.kv,axis=1)+(np.roll(np.array([J[b[0]] for b in s.kb]),-1,0)-np.array([J[b[0]] for b in s.kb]))[:,None],axis=2)
    for f in range(tot):
        t=(f-pre)*H;tt=(t%dur) if loop else max(0.,min(dur,t));p=fn(tt);W,L=s.world(p);Rs,ps=W['skirt'];A0=np.array([J[b[0]]-J['skirt'] for b in s.kb])@Rs.T+ps;fl=p.get('flare');tg=np.zeros((K,3,3));Rp=[Rs]*K;h=A0;TR=np.zeros((K,3,3,3))
        F=np.zeros((K,3)) if fl is None else fl(s.phi);sw=p.get('swirl',(0,0,0));pos=A0.copy()
        for i in range(K):
            Rq=Rs;q=A0[i]
            for j in range(3):Rq=Rq@axrot(hb[i],-F[i,j])@axrot(s.rad[i],sw[j]);TR[i,j]=Rq;q=q+Rq@s.kv[i,j];tg[i,j]=q
        if P is None:P=tg.copy();V=np.zeros_like(P)
        # 쉬는 꼴은 바로 위 마디의 지금 자리에서 잰다
        base=A0
        for j in range(3):
            rest=tg[:,j]-(tg[:,j-1] if j else A0);goal=base+rest;a=(goal-P[:,j])*w[j]**2-V[:,j]*c[j]*1.;V[:,j]+=a*H;Q=P[:,j]+V[:,j]*H
            fy=p.get('floor',.035);lo=Q[:,1]<fy;Q[lo,1]=fy
            d=nz(Q-base);rd=nz(rest);cs=(d*rd).sum(1,keepdims=True);mc=math.cos(LIM[j]*D2);pe=nz(d-rd*cs);d=np.where(cs<mc,rd*mc+pe*math.sin(LIM[j]*D2),d);Q=base+d*s.kl[:,j:j+1];d,Q=lift(d,Q,base,s.kl[:,j],fy,s.rad@Rs.T);V[:,j]=(Q-P[:,j])/H;P[:,j]=Q;base=Q
        if ring:   # 옆 폭끼리 너무 벌어지거나 겹치지 않게
            for j in (1,2):
                for _ in range(2):
                    e=np.roll(P[:,j],-1,0)-P[:,j];l=np.linalg.norm(e,axis=1);d0=ringd[:,j];ex=np.clip(l-d0*p.get('rmax',1.34),0,None)+np.clip(l-d0*.70,None,0);m=e/l[:,None]*(ex*.25)[:,None];P[:,j]+=m;P[:,j]-=np.roll(m,1,0)
            b9=A0
            for j in range(3):d9=nz(P[:,j]-b9);Q9=b9+d9*s.kl[:,j:j+1];d9,Q9=lift(d9,Q9,b9,s.kl[:,j],fy,s.rad@Rs.T);P[:,j]=Q9;b9=Q9
        # 소매
        Rc,pc=W['chest'];al={}
        for l,q in (('L',1),('R',-1)):
            dv=p.get('arm'+l,ARM);S0=pc+Rc@(J[s.sb[l][0]]-J['chest']);ln=np.linalg.norm(s.sv[l],axis=1);b=S0
            if l not in ar:
                x=[];
                for j in range(3):b=b+Rc@dirv(*dv[j],q)*ln[j];x.append(b)
                ar[l]=[np.array(x),np.zeros((3,3))]
            X,VV=ar[l];b=S0;b0=S0
            for j in range(3):g=b+Rc@dirv(*dv[j],q)*ln[j];VV[j]+=((g-X[j])*aw[j]**2-VV[j]*ac[j])*H;Q=b+nz(X[j]+VV[j]*H-b)*ln[j];VV[j]=(Q-X[j])/H;X[j]=Q;b=Q
            hw=float(np.asarray(p.get('hold',0.)).ravel()[0])
            if hw>0:   # 가위 손잡이를 쥔 동안에는 소매 끝이 고리를 따라간다
                Y=reach3(S0,ring9(p,W,l),ln,Rc@nz(np.array([q*.9,-.5,.1])));b=S0;bx=S0;by=S0
                for j in range(3):d9=nz(nz(X[j]-bx)*(1-hw)+nz(Y[j]-by)*hw);bx=X[j].copy();by=Y[j];Q=b+d9*ln[j];VV[j]=VV[j]*(1-hw)+(Q-X[j])/H*hw*0;X[j]=Q;b=Q
            al[l]=[S0]+[X[j].copy() for j in range(3)]
        # 꽃송이 무리·리본 고리의 잔 떨림
        Rh,ph=W['head'];gg={}
        for n in ('gf','gl','gr','gb','gt'):
            v=s.R.T[n]-s.R.J['head'];g=ph+Rh@v
            if n not in bwv:bwv[n]=[g.copy(),np.zeros(3)]
            x,v9=bwv[n];v9+=((g-x)*17.**2-v9*7.)*H;x+=v9*H;o=x-g;l=np.linalg.norm(o);m=.05
            if l>m:x-=o*(1-m/l)
            gg[n]=x.copy()
        Rk,pk=W['hip'];bw_=Rk;
        for l in 'LR':
            n='bw'+l;v=s.R.T[n]-s.R.J['hip'];g=pk+Rk@v
            if n not in bwv:bwv[n]=[g.copy(),np.zeros(3)]
            x,v9=bwv[n];v9+=((g-x)*15.**2-v9*6.)*H;x+=v9*H;o=x-g;l9=np.linalg.norm(o)
            if l9>.10:x-=o*(1-.10/l9)
            gg[n]=x.copy()
        if f>=pre:out.append((tt,p,W,L,P.copy(),TR,A0,al,gg))
    step=120//fps;o=out[::step];return o if len(o)==int(round(dur*fps))+1 else o+[out[-1]]
GS0=np.array([0,.66,0]);PY=(1.19,.80,.42,.03);ND0=np.array([0,.68,-.06]);TH0=[np.array([0,.30+.07*i,-.02]) for i in range(9)]
def bake(s,fn,dur,loop=False,fps=30,**kw):
    fr=simulate(s,fn,dur,loop,fps,**kw);J=s.R.J;Q={};T3={};rec=lambda n,r:Q.setdefault(n,[]).append((lambda q:-q if Q[n] and q@Q[n][-1]<0 else q)(m2q(r))) if n in Q else Q.setdefault(n,[m2q(r)])
    if loop:   # 끝을 처음에 맞춘다
        a,b=fr[0],fr[-1];m=len(fr);fix=[]
        for i,x in enumerate(fr):
            k=smooth((i/(m-1)-.55)/.45);x=list(x);x[4]=x[4]*(1-k)+(x[4]+(a[4]-b[4]))*k;x[7]={l:[x[7][l][j]*(1-k)+(x[7][l][j]+a[7][l][j]-b[7][l][j])*k for j in range(4)] for l in 'LR'};x[8]={n:x[8][n]+(a[8][n]-b[8][n])*k for n in x[8]};fix.append(tuple(x))
        fr=fix
    for (t,p,W,L,P,TR,A0,al,gg) in fr:
        for n in ('root','hip','chest','neck','head','skirt'):l,r=L[n];rec(n,r);T3.setdefault(n,[]).append(l)
        Rs,ps=W['skirt']
        for i in range(s.K):
            Rp=Rs;b=A0[i]
            for j in range(3):
                # 조종값의 회전에서 출발해 실제 방향으로 마저 돌린다(비틀림 없이)
                Rt=TR[i,j];d=nz(P[i,j]-b);R1=fromto(Rt@s.kd[i,j],d)@Rt;rec(s.kb[i][j],Rp.T@R1);Rp=R1;b=P[i,j]
        Rc,pc=W['chest']
        for l in 'LR':
            Rp=Rc;tw=p.get('tw'+l,0.)
            for j in range(3):
                v=s.sv[l][j];d=nz(al[l][j+1]-al[l][j]);R1=fromto(Rp@nz(v),d)@Rp;
                if j==2 and tw:R1=axrot(d,tw)@R1
                rec(s.sb[l][j],Rp.T@R1);Rp=R1
        Rh,ph=W['head']
        for n in ('gf','gl','gr','gb','gt'):
            v=s.R.T[n]-J['head'];u=s.R.T[n]-J[n];o=Rh.T@(gg[n]-ph)-v;u2=nz(u+o*.8);sg=p.get('sag',0.)
            if sg>0:u2=nz(Rh.T@((Rh@u2)*np.array([1,1-.72*sg,1])))   # 바닥에 떨어진 꽃다발은 송이 무리가 옆으로 벌어지며 납작해진다
            wy=float((Rh@nz(u))[1]);T3.setdefault(n,[]).append(J[n]-J['head']+Rh.T@np.array([0,sg*(-.37*max(0,wy)+.31*max(0,-wy)),0]));rec(n,fromto(nz(u),u2))
        Rk,pk=W['hip']
        for l in 'LR':n='bw'+l;v=s.R.T[n]-J['hip'];u=s.R.T[n]-J[n];o=Rk.T@(gg[n]-pk)-v;rec(n,fromto(nz(u),nz(u+o)))
        rec('bw',np.eye(3))
        # 큰 가위: 평소에는 몸속에 곧게 서 있다(날 끝이 목). gs=(꺼낸 정도 0~1, 자리 x y z(뿌리 기준), 숙임, 돌림, 기울, 벌림)
        Pw,Rw,g=shears(p,W);Rr,pr=W['root'];hp=W['hip'][1];rec('gs',Rr.T@Rw);T3.setdefault('gs',[]).append(Rr.T@(Pw-pr));rec('gsA',Ry(g[7]/2));rec('gsB',Ry(-g[7]/2))
        Ry0=Ry(math.atan2(Rr[0,2],Rr[2,2])/D2)
        for i,y in enumerate(PY):f=y/1.25;q=pr+(hp-pr)*f;q[1]=max(q[1] if i<2 else hp[1]*f,(0,.01,.02,.03)[i]);T3.setdefault(f'p{i}',[]).append(Rr.T@(q-pr));rec(f'p{i}',Rr.T@slerp(Ry0,Rs,min(1,f)))
        # 바늘: 귀 자리와 끝이 향하는 쪽(뿌리 기준 세계)
        nd=p.get('nd')
        if nd is None:rec('nd',np.eye(3));T3.setdefault('nd',[]).append(ND0*1.);ey=ND0+np.array([0,.515,0])
        else:ey=np.asarray(nd[:3],float);d=nz(np.asarray(nd[3:6],float));r=fromto(np.array([0,-1.,0]),d);rec('nd',r);T3.setdefault('nd',[]).append(ey-r@np.array([0,.515,0]))
        th=p.get('th');pts=[x.copy() for x in TH0] if th is None else th(ey,W)
        for i,x in enumerate(pts):T3.setdefault(f'th{i}',[]).append(np.asarray(x,float));e=np.asarray(pts[min(i+1,8)],float)-np.asarray(pts[max(i-1,0)],float);rec(f'th{i}',fromto(np.array([0,1.,0]),nz(e)) if np.linalg.norm(e)>1e-6 else np.eye(3))
    tt=np.array([x[0] for x in fr]);tt=np.arange(len(fr))/fps;return tt,{n:(np.array(T3[n]) if n in T3 else None,np.array(q)) for n,q in Q.items()}
ARM=((56,-52),(38,-58),(34,-62))   # 소매 세 마디의 (옆으로 벌림, 높이). 평소 손목은 치마 위에 얹힌 듯
def ar3(t,*k):
    v=track([(a,np.ravel(b)) for a,b in k],t);return ((v[0],v[1]),(v[2],v[3]),(v[4],v[5]))
def wave(phi,a,n,ph):return a*np.sin(n*phi+ph)
def fl3(a,b,c):return lambda phi:np.stack([np.broadcast_to(a(phi) if callable(a) else a,phi.shape),np.broadcast_to(b(phi) if callable(b) else b,phi.shape),np.broadcast_to(c(phi) if callable(c) else c,phi.shape)],1)
front=lambda phi,w=.62,c=0.:np.exp(-((((phi-c+np.pi)%(2*np.pi))-np.pi)/w)**2)
back=lambda phi,w=.9:front(phi,w,np.pi)
# ================= 서 있기: 꽃송이가 숨 쉬고 치마가 물결친다 =================
TI=3.6
def idle(t):
    a=PI2*t/TI;s=S_(a);c=C_(a);s2=S_(2*a);h=lambda k:S_(a+k)
    return dict(root=(.012*s,0,0,0,2.6*h(-.4),0),hip=(.010*s,.010*s2,0,1.0*c,2.*s,2.2*s),chest=(1.5*h(.6),-2.2*h(-.5),-2.6*h(-.3)),neck=(2.0*h(1.2),2.0*h(.4),2.2*h(-.7)),head=(2.6*h(1.5),3.*h(.9),4.6*h(-1.1)),skirt=(0,-1.8*h(-.8),1.2*h(-.9)),
        flare=fl3(lambda f:1.3*np.sin(f+a),lambda f:2.2*np.sin(2*f-a+.6)+1.,lambda f:3.4*np.sin(3*f+a+1.2)+1.5*np.sin(f-2*a)),armL=((56+3*s,-52+4*h(.4)),(38+4*h(-.4),-58+6*h(-.2)),(34,-62+8*h(-.8))),armR=((58-3*s,-50-4*h(.2)),(32-4*h(-.6),-46-6*h(-.4)),(26,-50-8*h(-1.))))
# ================= 걷기: 왈츠의 셋 박자처럼 좌우로 갸웃거리며 미끄러짐 =================
TW=1.30;VW=1.05
def walk(t):
    a=PI2*t/TW;h=lambda k,n=1:S_(n*a+k);up=abs(S_(a))
    return dict(root=(.050*h(0),.030*up-.010,0,5.,13.*h(-.35),0),hip=(0,0,0,2.+2*h(.5,2),0,6.5*h(.05)),chest=(4.+2.5*h(.9,2),-10.*h(-.65),-8.*h(-.15)),neck=(-3+2.5*h(1.4,2),-5*h(-.9),-5.*h(-.5)),head=(-1+4*h(1.9,2),-6*h(-1.2),-10.*h(-.8)),skirt=(-2.,-8*h(-1.0),-3.5*h(-.4)),swirl=(2*h(-.5),6*h(-.9),8*h(-1.4)),
        flare=fl3(lambda f:-4*front(f,.9)-1*back(f,1.)+3.*np.sin(f)*h(0),lambda f:-7*front(f,.8)+0*back(f,1.)+7*np.sin(f)*h(-.4)+1,lambda f:-8*front(f,.8)+1*back(f,1.)+9*np.sin(f)*h(-.9)+3*np.sin(3*f-a)),armL=((50+16*h(-.5),-46+9*h(-.3)),(26+22*h(-.9),-44+10*h(-.6)),(18+22*h(-1.3),-46+16*h(-1.1))),armR=((50-16*h(-.5),-46-9*h(-.3)),(26-22*h(-.9),-44-10*h(-.6)),(18-22*h(-1.3),-46-16*h(-1.1))))
TT=.80
def turn(t):
    a=PI2*t/TT;h=lambda k,n=1:S_(n*a+k);return dict(root=(.02*h(0),.018*abs(h(0)),0,0,7*h(0),0),hip=(0,0,0,1.,0,3.*h(.2)),chest=(2,-8*h(-.5),-4*h(0)),neck=(0,-4*h(-.8),-4*h(-.4)),head=(1,-5*h(-1.),-7*h(-.7)),skirt=(0,-6*h(-.8),0),swirl=(0,5*h(-.8),7*h(-1.2)),flare=fl3(3,lambda f:6+4*np.sin(2*f+a),lambda f:8+5*np.sin(3*f-a)),armL=((66,-36+6*h(0)),(54,-30+8*h(-.4)),(50,-30)),armR=((66,-36-6*h(0)),(54,-30-8*h(-.4)),(50,-30)))
# ================= ① 무릎 인사 → 치마 속 가위가 싹둑 =================
def atk1():
    T=1.62
    def f(t):
        rt=ks(t,(0,(0,0,0,0,0,0)),(.16,(0,-.045,-.01,3,-3,0)),(.34,(0,-.03,-.04,0,-5,0)),(.56,(0,.0,-.13,-6,-6,0)),(.74,(0,.015,-.17,-8,-6,0)),(.80,(0,-.01,.02,-2,-2,0)),(.86,(0,-.04,.24,8,2,0)),(.98,(0,-.045,.26,8,2,0)),(1.22,(0,-.02,.12,2,1,0)),(1.46,(0,.005,.0,-1,0,0)),(T,(0,)*6))
        hp=ks(t,(0,(0,)*3),(.20,(4,0,0)),(.54,(-3,0,1)),(.74,(-4,0,1)),(.86,(8,0,-1)),(1.0,(7,0,-1)),(1.3,(1,0,0)),(T,(0,)*3))
        ch=ks(t,(0,(0,)*3),(.18,(13,2,1)),(.34,(8,2,1)),(.54,(-7,3,1)),(.74,(-10,4,1)),(.86,(17,-2,-1)),(1.02,(14,-2,-1)),(1.32,(-3,0,0)),(T,(0,)*3))
        ne=ks(t,(0,(0,)*3),(.20,(12,1,1)),(.36,(6,1,1)),(.56,(-8,3,2)),(.76,(-11,3,3)),(.88,(15,-2,-2)),(1.04,(10,-2,-1)),(1.36,(-4,0,1)),(T,(0,)*3))
        he=ks(t,(0,(0,)*3),(.22,(14,2,1)),(.38,(4,3,2)),(.58,(-8,4,3)),(.78,(-11,4,4)),(.90,(17,-3,-2)),(1.06,(11,-2,-2)),(1.38,(-5,0,1)),(T,(0,)*3))
        op=float(ks(t,(0,0.),(.20,0.),(.34,.75),(.50,.45),(.74,.35),(1.05,.35),(1.24,.40),(1.38,.05),(T,0.))[0]);bl=float(ks(t,(0,0.),(.60,0.),(.86,1.),(1.05,.7),(1.4,0.),(T,0.))[0])
        gz=ks(t,(0,(0,0,.66,0,-90,0,0,0)),(.18,(0,0,.68,.05,-88,0,0,0)),(.32,(1,0,.93,.46,-66,0,0,6)),(.44,(1,0,1.20,.50,-56,0,0,30)),(.56,(1,0,1.33,.50,-46,0,0,84)),(.70,(1,0,1.36,.50,-46,0,0,100)),(.77,(1,0,1.36,.52,-45,0,0,104)),(.82,(1,0,1.26,.76,-16,0,0,72)),(.86,(1,0,1.06,.93,9,0,0,2)),(.88,(1,0,1.055,.93,8,0,0,2)),(.98,(1,0,1.08,.90,0,0,0,50)),(1.03,(1,0,1.09,.88,0,0,0,48)),(1.09,(1,0,1.10,.84,0,0,0,3)),(1.15,(1,0,1.11,.76,-14,0,0,4)),(1.26,(1,0,1.02,.52,-52,0,0,3)),(1.42,(0,0,.70,.06,-86,0,0,0)),(T,(0,0,.66,0,-90,0,0,0)))
        hd=float(ks(t,(0,0.),(.28,0.),(.40,1.),(1.18,1.),(1.32,0.),(T,0.))[0])
        L=ar3(t,(0,ARM),(.20,((40,-50),(14,-60),(4,-62))),(.40,((36,-30),(10,-24),(0,-20))),(1.20,((38,-40),(12,-44),(4,-46))),(1.38,((60,-50),(42,-56),(36,-60))),(T,ARM));Rr=ar3(t,(0,ARM),(.20,((40,-50),(14,-60),(4,-62))),(.40,((36,-30),(10,-24),(0,-20))),(1.20,((38,-40),(12,-44),(4,-46))),(1.38,((58,-50),(40,-54),(34,-58))),(T,ARM))
        return dict(root=rt,hip=(0,0,0,*hp),chest=ch,neck=ne,head=he,flare=fl3(lambda x:op*(5*front(x,.55)-3*back(x))+bl*3,lambda x:op*(12*front(x,.5)-5*back(x))+bl*4,lambda x:op*(12*front(x,.6)-6*back(x))+bl*5*(1+.5*np.sin(5*x))),gs=gz,hold=hd,armL=L,armR=Rr,rmax=1.6)
    return T,f,dict(hit=HIT,snap=.66)
# ================= ② 왈츠 한 바퀴: 치맛단과 소매로 후려침 =================
def atk2():
    T=1.86
    def f(t):
        y=float(ks(t,(0,0.),(.30,-46.),(.58,-74.),(.70,-78.),(.80,-30.),(.98,150.),(1.16,300.),(1.34,358.),(1.50,372.),(T,360.))[0])
        rt=ks(t,(0,(0,)*5),(.34,(0,-.05,-.05,3,3)),(.68,(0,-.075,-.09,5,4)),(.84,(0,.03,.12,-2,-2)),(.98,(0,.07,.30,7,0)),(1.16,(0,.05,.26,5,0)),(1.40,(0,-.02,.06,0,0)),(1.60,(0,-.01,0,0,0)),(T,(0,)*5))
        k=float(ks(t,(0,0.),(.70,0.),(.86,.72),(.98,1.),(1.14,.9),(1.42,.22),(1.62,0.),(T,0.))[0]);tw=float(ks(t,(0,0.),(.40,1.),(.70,1.15),(.84,0.),(T,0.))[0]);dv=float(ks(t,(0,0.),(.72,0.),(.82,1.),(1.12,1.),(1.40,-.35),(1.62,0.),(T,0.))[0])
        ch=ks(t,(0,(0,)*3),(.34,(8,-24,-4)),(.68,(12,-38,-7)),(.84,(-2,22,4)),(.98,(-6,30,6)),(1.18,(-3,16,3)),(1.44,(2,-10,-3)),(T,(0,)*3));ne=ks(t,(0,(0,)*3),(.40,(6,10,-5)),(.70,(9,16,-8)),(.86,(-2,20,6)),(.98,(-8,24,10)),(1.2,(-4,8,6)),(1.46,(3,-6,-5)),(T,(0,)*3))
        L=ar3(t,(0,ARM),(.36,((30,-30),(-10,-26),(-24,-30))),(.68,((22,-26),(-24,-22),(-40,-26))),(.84,((70,-10),(56,-4),(44,-2))),(.98,((86,2),(76,6),(66,8))),(1.16,((82,-6),(70,-6),(62,-8))),(1.44,((64,-40),(50,-46),(44,-50))),(T,ARM));Rr=ar3(t,(0,ARM),(.36,((96,-34),(104,-34),(108,-34))),(.68,((112,-26),(124,-24),(130,-24))),(.84,((92,-4),(98,2),(102,4))),(.98,((84,4),(96,8),(106,10))),(1.16,((78,-6),(84,-6),(92,-8))),(1.44,((62,-42),(48,-48),(42,-52))),(T,ARM))
        return dict(root=(rt[0],rt[1],rt[2],rt[3],y,rt[4]),hip=(0,0,0,0,0,0),chest=ch,neck=ne,head=ne*np.array([.8,.6,1.3]),skirt=(0,-14*tw+16*dv,0),swirl=(4*tw-5*dv,10*tw-13*dv,14*tw-20*dv),flare=fl3(lambda x:11*k-3*tw,lambda x:14*k-4*tw+3*k*np.sin(4*x+t*9),lambda x:12*k-4*tw+7*k*np.sin(5*x-t*12)),armL=L,armR=Rr,rmax=1.6)
    return T,f,dict(hit=REL,snap=.74)
# ================= ③ 긴 바늘을 뽑아 내리꽂기 =================
def cast():
    T=1.90
    def f(t):
        rt=ks(t,(0,(0,)*6),(.24,(0,-.05,.02,5,0,0)),(.52,(0,.02,-.05,-5,6,0)),(.76,(0,.05,-.10,-9,8,0)),(.90,(0,.0,.06,2,2,0)),(.98,(0,-.05,.20,10,-3,0)),(1.20,(0,-.045,.20,9,-3,0)),(1.55,(0,0,.03,0,0,0)),(T,(0,)*6))
        ch=ks(t,(0,(0,)*3),(.24,(17,0,0)),(.52,(-9,7,3)),(.76,(-17,9,4)),(.90,(6,-2,0)),(.98,(26,-6,-3)),(1.20,(22,-5,-3)),(1.56,(1,0,0)),(T,(0,)*3));ne=ks(t,(0,(0,)*3),(.26,(18,0,-4)),(.54,(-10,4,5)),(.78,(-16,5,7)),(.92,(4,0,0)),(1.0,(20,-4,-5)),(1.22,(14,-3,-4)),(1.58,(-2,0,0)),(T,(0,)*3))
        A=[(0,ARM),(.24,((30,-20),(4,6),(-8,20))),(.42,((34,24),(8,46),(-4,56))),(.60,((44,48),(18,62),(4,66))),(.76,((50,58),(26,70),(10,72))),(.88,((34,40),(8,34),(0,20))),(.98,((22,-6),(2,-10),(-4,-16))),(1.20,((24,-10),(4,-14),(-2,-20))),(1.56,((52,-46),(34,-52),(30,-56))),(T,ARM)];L=ar3(t,*A);Rr=ar3(t,*[(a+(.02 if 0<a<T else 0),b) for a,b in A])
        op=float(ks(t,(0,0.),(.30,.2),(.76,1.),(.94,.4),(1.02,1.2),(1.3,.6),(1.6,0.),(T,0.))[0]);o=dict(root=rt,hip=(0,0,0,0,0,0),chest=ch,neck=ne,head=ne*.8,armL=L,armR=Rr,flare=fl3(lambda x:3*op,lambda x:7*op+3*op*np.sin(3*x),lambda x:9*op+4*op*np.sin(4*x+1)))
        if t>.20 and t<1.72:
            e=ks(t,(.20,(0,1.14,-.10)),(.34,(0,2.05,-.04)),(.56,(-.02,3.02,-.10)),(.76,(-.04,3.12,-.34)),(.86,(-.02,2.86,.22)),(.98,(0,1.86,1.02)),(1.20,(0,1.84,1.02)),(1.40,(0,2.3,.45)),(1.56,(0,2.1,.02)),(1.72,(0,1.14,-.10)));d=ks(t,(.20,(0,-1,0)),(.40,(0,-1,0)),(.58,(.10,-.86,.36)),(.76,(.08,-.52,.80)),(.86,(.03,-.72,.62)),(.98,(0,-.80,.60)),(1.22,(0,-.80,.60)),(1.42,(0,-.95,.2)),(1.56,(0,-1,0)),(1.72,(0,-1,0)));sl=float(ks(t,(.20,.0),(.56,.55),(.76,.75),(.92,.25),(.98,.0),(1.2,.05),(1.45,.4),(1.72,0.))[0]);o['nd']=(*e,*d)
            def th(ey,W):
                hp=W['hip'][1]+W['hip'][0]@np.array([0,.10,.10]);a=ey+np.array([0,.05,0]);u=np.linspace(0,1,9)[:,None];v=min(1.,max(0.,(t-.30)/.2))*min(1.,max(0.,(1.62-t)/.16));q=a*(1-u)+hp*u;sg=4*u*(1-u);q=q+sg*np.array([.10*S_(t*9),.10,-.55])*sl;q2=np.array(TH0);return list(q2*(1-v)+q*v)
            o['th']=th
        return o
    return T,f,dict(hit=REL,snap=.74)
# ================= 움츠림: 꽃다발이 뒤로 꺾이고 꽃잎이 튄다 =================
def hit():
    T=.80
    def f(t):
        rt=ks(t,(0,(0,)*6),(.08,(0,-.02,-.08,-6,4,0)),(.17,(0,-.045,-.15,-9,7,-3)),(.36,(0,-.03,-.08,-3,3,-1)),(.58,(0,.005,.01,1,0,0)),(T,(0,)*6));ch=ks(t,(0,(0,)*3),(.08,(-12,8,4)),(.18,(-17,12,6)),(.38,(4,4,1)),(.60,(3,-1,0)),(T,(0,)*3));ne=ks(t,(0,(0,)*3),(.10,(-20,6,8)),(.20,(-26,8,12)),(.40,(12,2,-3)),(.60,(-3,0,1)),(T,(0,)*3))
        A=lambda s:[(0,ARM),(.11,((40,-16),(12,-8),(0,2))),(.20,((34,-8),(4,2),(-8,14))),(.42,((58,-54),(42,-64),(38,-70))),(T,ARM)];k=float(ks(t,(0,0.),(.16,1.),(.40,-.3),(T,0.))[0]);return dict(root=rt,hip=(0,0,0,0,0,0),chest=ch,neck=ne,head=ne*np.array([.9,.6,1.2]),armL=ar3(t,*A(1)),armR=ar3(t,*A(1)),flare=fl3(lambda x:k*(8*front(x,.8)-4*back(x)),lambda x:k*(16*front(x,.8)-6*back(x)),lambda x:k*(20*front(x,.8)-6*back(x)+5*np.sin(4*x))))
    return T,f,{}
# ================= 무너짐: 꿰맨 실이 풀려 치마가 납작한 앞치마 더미로 퍼지고, 꽃다발이 그 위로 굴러떨어진다 =================
TD=2.7
def death():
    T=TD;rn=np.random.RandomState(7).uniform(-1,1,(3,14))
    def f(t):
        rt=ks(t,(0,(0,)*6),(.10,(0,-.03,-.10,-7,2,0)),(.34,(0,.05,-.14,-11,1,0)),(.60,(0,.06,-.13,-10,3,0)),(T,(0,.06,-.13,0,14,0)));rt[3]*=1-smooth((t-.62)/.4)
        dn=float(ks(t,(0,0.),(.60,0.),(.80,-.34),(1.02,-.92),(1.10,-1.00),(1.20,-.96),(1.34,-1.035),(T,-1.045))[0])
        hp=ks(t,(0,(0,)*3),(.60,(0,0,0)),(1.02,(10,0,4)),(1.4,(14,0,6)),(T,(15,0,6)));ch=ks(t,(0,(0,)*3),(.10,(-14,3,1)),(.36,(-20,3,1)),(.62,(-17,3,1)),(.92,(16,0,0)),(1.16,(37,-6,-6)),(1.40,(33,-8,-8)),(T,(32,-8,-9)))
        ne=ks(t,(0,(0,)*3),(.12,(-22,2,2)),(.38,(-18,2,3)),(.50,(-22,0,2)),(.62,(-16,2,3)),(.95,(-4,4,4)),(1.20,(26,-6,-10)),(1.42,(20,-10,-13)),(1.60,(17,-10,-12)),(T,(19,-10,-13)));he=ks(t,(0,(0,)*3),(.12,(-16,1,2)),(.38,(-12,2,3)),(.62,(-10,3,4)),(.98,(8,0,0)),(1.22,(26,-14,-16)),(1.44,(22,-26,-28)),(1.62,(17,-24,-23)),(1.85,(21,-26,-27)),(T,(21,-26,-27)))
        k=float(ks(t,(0,0.),(.62,0.),(.84,.45),(1.04,.95),(1.22,1.04),(1.4,1.),(T,1.02))[0]);g=float(ks(t,(0,0.),(.34,1.),(.60,1.),(.80,.2),(1.,0.),(T,0.))[0]);A=[(0,ARM),(.12,((40,-10),(14,4),(0,18))),(.36,((60,30),(50,52),(40,60))),(.60,((62,34),(54,56),(44,58))),(.86,((66,20),(60,40),(54,50))),(1.10,((78,-14),(80,-6),(80,4))),(1.30,((84,-24),(88,-12),(88,-10))),(T,((86,-26),(92,-12),(94,-8)))]
        up=-dn;o=dict(root=rt,hip=(0,dn,0,*hp),chest=ch,neck=ne,head=he,skk=.25*(1-k),armL=ar3(t,*A),armR=ar3(t,*[(a+(.03 if 0<a<T else 0),b) for a,b in A]),floor=.03,rmax=2.2,
            flare=lambda x:np.stack([36*k+6*g+5*rn[0]*k,17*k+9*g+7*rn[1]*k,26*k+12*g*np.sin(3*x)+9*rn[2]*k],1),gs=(smooth((t-.60)/.42),.10,.075,-.42,0,24,0,16*smooth((t-.7)/.4)),sag=float(ks(t,(0,0.),(1.02,0.),(1.18,1.18),(1.32,1.0),(1.5,1.14),(T,1.14))[0]))
        kk=smooth((t-.62)/.42);o["nd"]=(.10*kk,1.195*(1-kk)+.075*kk+.12*4*kk*(1-kk),-.06-.46*kk,.25*kk,-(1-kk)-.02,.95*kk);o['th']=lambda ey,W:[np.array([x[0]*(1-kk)+kk*(-.28+.07*i),x[1]*(1-kk)+.045*kk,x[2]*(1-kk)+kk*(-.1+.08*S_(i*1.3))]) for i,x in enumerate(TH0)];return o
    return T,f,{}
SHED=dict(atk1=[[.865,4,['gf','gt'],1,.7]],atk2=[[.84,4,['gl','gr','gt'],0,.9],[1.0,6,['gf','gb','gl'],0,1.2]],cast=[[.36,5,['gt'],0,.7],[.985,7,['gt','gf'],1,1.]],hit=[[.03,6,['gf','gt','gl'],-1,1.]],death=[[.05,5,['gf','gr'],-1,.9],[.44,5,['gt','gl'],0,1.],[1.06,8,['gf','gb','gt'],0,1.1],[1.34,8,['gf','gl','gr'],0,.9]])
def build(R,SL,K,SJ):
    s=Lady(R,K);clips={};meta={}
    for n,f,T,fps,m in (('idle',idle,TI,15,{}),('walk',walk,TW,30,dict(speed=VW)),('turn',turn,TT,30,{})):clips[n]=bake(s,f,T,True,fps);meta[n]=dict(loop=1,**m)
    for n,g in (('atk1',atk1),('atk2',atk2),('cast',cast),('hit',hit),('death',death)):T,f,m=g();clips[n]=bake(s,f,T);meta[n]=dict(loop=0,**m)
    r4=lambda a:[round(float(x),4) for x in a];tl=lambda n:r4(R.T[n]-R.J[n]);ch=[]
    for l in 'LR':ch.append(dict(b=[f't{l}{j}' for j in range(4)],w=9,c=6.5,g=.42,wind=.40,lim=30,r=.02,taper=.86,floor=True,fl=.16))
    for n in('cs','cp'):ch.append(dict(b=[n],w=10,c=2.6,g=.5,wind=.1,lim=38,floor=False))
    X=dict(clips=meta,chains=ch,tails={b:tl(b) for c in ch for b in c['b']},cols=[dict(b='skirt',p=r4(np.array([0,.78,0])-R.J['skirt']),q=r4(np.array([0,.95,0])-R.J['skirt']),r=.52),dict(b='skirt',p=r4(np.array([0,.20,0])-R.J['skirt']),q=r4(np.array([0,.50,0])-R.J['skirt']),r=.84)],kick={'hip':[.10,.10,.06,12,.30],'chest':[.30,.28,.16,12,.28],'neck':[.34,.32,.14,11,.24],'head':[.30,.34,.2,10,.22],'skirt':[.10,.10,.10,9,.24]},reach={})
    return clips,meta,X
