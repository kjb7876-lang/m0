"""따로 떨어진 조각으로 이루어진 몹(책, 신발 기둥, 쇠 가시): 조각마다 원화에서 떠내 입체로 부풀리거나 관·들보로 짓고, 뼈 하나씩에 단다(R2797).
python asm.py <이름> <나갈 자리> [값=…] — 몹마다의 조립은 아래 book / shoes / gate. 자리: x m, 그림 세로 화소(200 화소 = 1 m, 488 = 바닥), z m. 앞 +Z."""
import sys,os,time;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),'/tmp/w/v2050/t','/tmp/w/kit']
import hull
from hull import *
from quad import tube,patch,sm,curve
from mot import Engine,S_,C_
def rx(a):a=np.radians(a);return np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
def ry(a):a=np.radians(a);return np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
def rz(a):a=np.radians(a);return np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
SIDE=np.array([[0,0,-1.],[0,1,0],[1,0,0]])   # 옆그림 조각: 그림의 오른쪽이 앞(+Z)
pt=lambda q:V(q[0],(488-q[1])/KG,q[2])
class Asm:
    op=5   # 가는 끝을 지우는 폭(화소)
    def __init__(s):s.P=[];s.N=[];s.F=[];s.U=[];s.W=[];s.im=[];s.n=0
    def tex(s,a):s.im.append(np.clip(a,0,255).astype(np.uint8));return len(s.im)-1
    def add(s,v,n,f,i,uv,w):
        """w = 뼈 이름 하나 또는 꼭짓점마다의 무게"""
        s.P.append(v);s.N.append(n);s.F.append(np.asarray(f)+s.n);s.n+=len(v);s.U.append(np.c_[np.full(len(v),i),np.clip(uv,0,1)]);s.W+=[{w:1.}]*len(v) if isinstance(w,str) else w
    def slab(s,A,box,T,bone,at,back=None,M=np.eye(3),R=10.,step=2.5,tri=900,piv=None,ends=None):
        """그림 조각을 부풀린 덩이. T 반두께(화소), R 가장자리가 둥글어지는 폭(화소), back (그림,상자)=뒷면 결, piv 조각 안의 기준점(없으면 가운데), at 그 점이 놓일 자리"""
        x0,y0,x1,y1=box;m=np.zeros((512,512),bool);m[y0:y1,x0:x1]=A[0][y0:y1,x0:x1];m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((s.op,s.op),np.uint8))>0;L,_=label(m);z=np.bincount(L.ravel());z[0]=0;m=L==z.argmax()
        e=gf(edt(m).astype(np.float32),.8);q=int(T/step)+3;xs=np.arange(x0-6,x1+6,step);ys=np.arange(y0-6,y1+6,step);zs=np.arange(-q,q+1)*step;c=e[np.clip(ys,0,511).astype(int)][:,np.clip(xs,0,511).astype(int)];d=np.clip(1-c/R,0,1);w=np.where(c>.4,T*np.sqrt(np.clip(1-d*d,0,1)),-4.)
        Vv=gf(np.minimum(w[:,:,None]-np.abs(zs)[None,None],8.),.5);G,Fc=Hull.net(None,Vv);px=piv or ((x0+x1)/2,(y0+y1)/2)
        class Q:world=staticmethod(lambda G:np.stack([(xs[0]+G[:,1]*step-px[0])/KG,(px[1]-ys[0]-G[:,0]*step)/KG,(zs[0]+G[:,2]*step)/KG],1))
        P,F=Hull.deci(Q,G,Fc,tri);fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);out=(fn*(P[F].mean(1)*np.array([0,0,1.]))).sum()
        if out<0:F=F[:,::-1];fn=-fn
        N=np.zeros_like(P);[np.add.at(N,F[:,k],fn) for k in range(3)];N=nz(N);fr=fn[:,2]>=0
        C=[(A,(x0,y0,x1,y1),0)]+[((back or (A,box))+(1,))];S_n=[fr,~fr]
        if ends:   # 옆그림이 비스듬히 늘어지는 앞·뒤 끝은 앞그림과 뒷그림으로
            g=nz(fn);E=[g[:,0]>.62,g[:,0]<-.62];S_n=[q&~E[0]&~E[1] for q in S_n]
            for sd,sg,(a,b) in zip(E,(-1,1),ends):
                if not sd.any():continue
                ix,inv=np.unique(F[sd],return_inverse=True);p=P[ix];i=s.tex(cv2.resize(a[1][b[1]:b[3],b[0]:b[2]],(100,100),interpolation=cv2.INTER_CUBIC));s.add(p@M.T+at,N[ix]@M.T,inv.reshape(-1,3),i,np.stack([.5+sg*p[:,2]*KG/T*.46,(px[1]-p[:,1]*KG-y0)/(y1-y0)],1),bone)
        for sd,(a,b,mir) in zip(S_n,C):
            if not sd.any():continue
            ix,inv=np.unique(F[sd],return_inverse=True);p=P[ix];u=(p[:,0]*KG+px[0]-x0)/(x1-x0);v=(px[1]-p[:,1]*KG-y0)/(y1-y0)
            if mir and back:u=1-u
            i=s.tex(cv2.resize(a[1][b[1]:b[3],b[0]:b[2]],(int((x1-x0)*2),int((y1-y0)*2)),interpolation=cv2.INTER_CUBIC));f=inv.reshape(-1,3);s.add(p@M.T+at,N[ix]@M.T,f if np.linalg.det(M)>0 else f[:,::-1],i,np.stack([u,v],1),bone)
    def rod(s,A,uv,ur,P,r,bone,n=10,m=8,flat=1.,side=(0,0,1),hard=0,w=220,h=64,dent=.05,box=0):
        """그림의 휜 띠(uv, 폭 ur)를 두른 관이나 들보(hard = 모난 면)"""
        v,nn,f,S1,T1,_,_=tube([pt(q) for q in P],np.array(r)/KG,n=n,m=m,flat=flat,side=side);i=s.tex(patch(A,uv,ur,w,h));U=np.stack([S1,T1],1)
        if hard:   # 모난 들보: 단면을 마름모로 세우고 군데군데 이가 빠지게 한 뒤, 모서리에서만 면을 가른다
            c,_=curve([pt(q) for q in P],n);th=np.linspace(0,2*np.pi,m,endpoint=False);q=1/(np.abs(np.cos(th))**1.15+np.abs(np.sin(th))**1.15)**(1/1.15);q=1/(np.abs(np.cos(th))**7+np.abs(np.sin(th))**7)**(1/7)*.9 if box else q;rg=np.random.default_rng(int(abs(P[0][1]*7+P[-1][0]*90)));k=1-dent*np.abs(gf(rg.normal(size=(n,m)),(.8,.7),mode=('nearest','wrap')))*3
            b=v[:n*m].reshape(n,m,3);b=c[:,None]+(b-c[:,None])*(q*1.12)[None,:,None]*k[:,:,None];v=np.vstack([b.reshape(-1,3),v[n*m:]]);g=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);gn=nz(g);at_=[[] for _ in v]
            for i_,t in enumerate(f):
                for x in t:at_[x].append(i_)
            ky={};V2=[];N2=[];U2=[];F2=[]
            for i_,t in enumerate(f):
                r_=[]
                for x in t:
                    y=nz(sum(g[j] for j in at_[x] if gn[j]@gn[i_]>.82)[None])[0];kk=(x,*np.round(y,1))
                    if kk not in ky:ky[kk]=len(V2);V2.append(v[x]);N2.append(y);U2.append(U[x])
                    r_.append(ky[kk])
                F2.append(r_)
            v,nn,U,f=np.array(V2),np.array(N2),np.array(U2),np.array(F2)
        s.add(v,nn,f,i,U,bone)
    def pack(s,W=2048,H=1024,g=4):
        """결 조각들을 한 장에 늘어놓는다"""
        o=sorted(range(len(s.im)),key=lambda i:-s.im[i].shape[0]);k=1.
        while 1:
            x=y=g;row=0;pos={};ok=1
            for i in o:
                h,w=[max(4,int(q*k)) for q in s.im[i].shape[:2]]
                if x+w+g>W:x=g;y+=row+2*g;row=0
                if y+h+g>H:ok=0;break
                pos[i]=(x,y,w,h);x+=w+2*g;row=max(row,h)
            if ok:break
            k*=.95
        im=np.zeros((H,W,3),np.uint8);U=np.vstack(s.U);uv=np.zeros((len(U),2))
        for i,(x,y,w,h) in pos.items():
            im[y-g:y+h+g,x-g:x+w+g]=cv2.copyMakeBorder(cv2.resize(s.im[i],(w,h),interpolation=cv2.INTER_AREA),g,g,g,g,cv2.BORDER_REPLICATE);m=U[:,0]==i;uv[m]=np.stack([(x+.5+U[m,1]*(w-1))/W,(y+.5+U[m,2]*(h-1))/H],1)
        return im,uv
def z0(K):
    """마지막에 제자리로: 나온 뼈를 모두 0 으로"""
    return {k:(0,)*len(v) for _,q in K for k,v in q.items()}
def book(fo,o):
    F,B=art(fo,'walk_down4',0),art(fo,'walk_up4',0);a=Asm();R=Rig();c=V(0,1.0,0);R.add('root',V(0,0,0),V(0,.1,0));R.add('hips',c,c+V(0,.1,0),'root');th=o.get('open',34)
    for s,bx,bk in ((-1,(98,132,243,452),(289,132,360,452)),(1,(262,132,416,452),(150,132,238,452))):
        n='R' if s<0 else 'L';h=V(s*.05,1.0,-.10);R.add('b'+n,h,h+V(s*.5,0,0),'hips');M=ry(-s*th);iv=(bx[2] if s<0 else bx[0],288);a.slab(F,bx,13,'b'+n,h,back=(B,bk),M=M,R=7,tri=2600,piv=iv)
        for i,(d,sc,dy) in enumerate(((17,.92,.02),(34,.84,-.03))):
            q='p%d'%i+n;R.add(q,h+V(0,0,.03),h+V(s*.4,0,.03),'b'+n);a.slab(F,bx,1.6,q,h+V(s*.012,dy,.05+.02*i),M=ry(-s*(th+d))@np.diag([sc,sc,1.])@rz(s*(4-9*i)),R=2,tri=900,piv=iv)
    a.rod(B,[(257,170),(257,290),(257,410)],[13,13,13],[(0,186,-.12),(0,290,-.14),(0,396,-.12)],[15,17,15],'hips',n=12,m=10,flat=.7)
    for r in (215,264,315):
        for k in range(3):x=-.075+.075*k;a.rod(F,[(236,r),(270,r)],[6,6],[(x-.045,r,-.05),(x,r-1,-.05+.004*k),(x+.045,r,-.05)],[4,6.5,4],'hips',n=6,m=6,flat=.6 if k%2 else 1.,w=40,h=20)
    def cl(e):
        IT=2.8;WT=1.0;f=lambda v,l=1.,d=.06:{'bL':(0,-v,0),'bR':(0,v,0),'p0L':(0,-v*.5*l,0),'p0R':(0,v*.5*l,0),'p1L':(0,-v*.8*l,0),'p1R':(0,v*.8*l,0)}
        idle=lambda t:(lambda p:e.mkd({'hips.t':(.01*S_(p,.2),.035*S_(p),0),'hips':(3*S_(p,.1),4*S_(p,.3),2*S_(p,.2)),**f(6*S_(p,.05)),'p0L':(0,-7*S_(p,.2),0),'p0R':(0,7*S_(p,.24),0),'p1L':(0,-10*S_(p,.32),0),'p1R':(0,10*S_(p,.36),0)}))(t/IT)
        walk=lambda t:(lambda p:e.mkd({'hips.t':(0,.05*S_(p,.25),0),'hips':(9+4*S_(p,.2),3*S_(p),3*S_(p,.1)),**f(17*S_(p)),'p0L':(0,-12*S_(p,.86),0),'p0R':(0,12*S_(p,.86),0),'p1L':(0,-17*S_(p,.76),0),'p1R':(0,17*S_(p,.76),0)}))(t/WT)
        K=[(.12,{'hips.t':(0,.02,-.04),'hips':(-4,0,0),**f(-8)}),(.34,{'hips.t':(0,.07,-.17),'hips':(-15,0,0),**f(-28)}),(.42,{'hips.t':(0,.08,-.19),'hips':(-17,0,0),**f(-31)}),(.50,{'hips.t':(0,-.04,.24),'hips':(12,0,0),**f(38,.25)}),(.58,{'hips.t':(0,-.05,.25),'hips':(14,0,0),**f(41,.25)}),(.76,{'hips.t':(0,0,.08),'hips':(3,0,0),**f(8)})]
        atk=e.keyed([(0,{})]+K+[(1.,z0(K))]);K=[(.06,{'hips.t':(.02,.01,-.09),'hips':(-14,8,7),**f(-14)}),(.16,{'hips.t':(.01,0,-.06),'hips':(-7,4,3),**f(9)})];hit=e.keyed([(0,{})]+K+[(.44,z0(K))])
        D=lambda y,x,yw,rl,o_,l=1.:{'hips.t':(.03,y,.02),'hips':(x,yw,rl),**f(o_,l)}
        return [('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',e.keyed([(0,{}),(.12,D(.04,-10,6,6,-14)),(.34,D(-.18,-26,14,-8,22)),(.56,D(-.48,-52,24,7,-12)),(.78,D(-.80,-80,30,0,-26,.6)),(.90,D(-.76,-76,31,1,-14,.4)),(1.06,D(-.83,-85,32,0,-30,.3)),(1.6,D(-.83,-86,32,0,-31,.2))]),1.6,False)]
    return a,R,cl
def gate(fo,o):
    F,S,B=art(fo,'walk_down4',0),art(fo,'walk_side6',0),art(fo,'walk_up4',0);a=Asm();R=Rig();c=V(0,1.15,-.05);R.add('root',V(0,0,0),V(0,.1,0));R.add('hips',c,c+V(0,.1,0),'root')
    for n,p,q in (('brow',(0,130,-.2),(0,205,.5)),('jaw',(0,385,-.12),(0,268,.42)),('hornL',(.16,172,-.18),(.7,163,-.12)),('hornR',(-.16,172,-.18),(-.7,163,-.12)),('cry',(0,185,.12),(0,300,.12))):R.add(n,pt(p),pt(q),'hips')
    T=dict(hard=1)
    a.rod(B,[(264,114),(264,165),(264,230),(264,330),(264,445)],[9,46,46,22,5],[(0,110,-.32),(0,165,-.22),(0,230,-.18),(0,330,-.15),(0,449,-.13)],[8,48,46,23,1.5],'hips',n=44,m=20,flat=.5,w=640,h=190,**T)
    a.rod(S,[(168,118),(256,163),(345,208)],[9,24,3],[(0,110,-.34),(0,140,-.05),(0,176,.30),(0,210,.62)],[9,40,24,1.5],'brow',n=36,m=16,flat=.55,side=(0,1,0),w=420,h=110,**T)
    a.rod(S,[(208,400),(256,315),(316,270)],[8,16,3],[(0,392,-.13),(0,334,.06),(0,297,.24),(0,266,.44)],[14,19,12,1.2],'jaw',n=30,m=16,flat=.8,side=(1,0,0),w=300,h=70,**T)
    for s,n in ((1,'hornL'),(-1,'hornR')):
        a.rod(B,[(215,172),(165,166),(116,164)],[20,11,3],[(s*.12,176,-.20),(s*.40,166,-.16),(s*.72,162,-.10)],[25,14,1.2],n,n=26,m=12,flat=.7,w=260,h=80,**T)
        a.rod(F,[(140,176),(185,300),(226,425)],[11,13,8],[(s*.50,172,-.13),(s*.36,262,.0),(s*.05,400,-.10)],[9,14,9],'hips',n=34,m=12,flat=.8,w=420,h=64,**T)
        a.rod(F,[(203,181),(238,181)],[6,6],[(s*.10,186,.16),(s*.15,183,.17),(s*.21,180,.14)],[3,7,2],'brow',n=7,m=8,flat=.6,w=70,h=30)
        for u,v in (((s*.46,168,-.14),(s*.17,262,-.12)),((s*.30,176,.02),(s*.10,240,.10)),((s*.22,330,-.06),(s*.02,300,.12)),((s*.60,164,-.12),(s*.34,268,-.02))):m_=((u[0]+v[0])/2,(u[1]+v[1])/2+9,(u[2]+v[2])/2);a.rod(B,[(160,205),(196,250)],[4,4],[u,m_,v],[1.6,1.1,1.6],'hips',n=7,m=4,w=60,h=10)
    for y,w_ in ((176,50),(300,33)):
        q=[(np.cos(t)*w_*1.05/KG,y+3*np.cos(2*t),-.18-.02*(y<200)+np.sin(t)*w_*.56/KG) for t in np.linspace(0,2*np.pi,13)];a.rod(B,[(232,172),(296,172)],[8,8],q,[5]*13,'hips',n=30,m=6,w=160,h=20)
    a.rod(F,[(256,182),(257,240),(259,306)],[14,25,5],[(0,176,.12),(0,212,.12),(0,310,.12)],[13,27,1.5],'cry',n=12,m=8,flat=.85,w=300,h=120,dent=.02,**T)
    def cl(e):
        IT=3.;WT=1.2
        idle=lambda t:(lambda p:e.mkd({'hips.t':(.012*S_(p,.2),.035*S_(p),0),'hips':(2.5*S_(p,.1),6*S_(p,.3),2*S_(p,.2)),'brow':(3*S_(p,.2),0,0),'jaw':(-5*S_(p,.25),0,0),'hornL':(0,3*S_(p,.3),4*S_(p,.2)),'hornR':(0,-3*S_(p,.3),-4*S_(p,.2)),'cry':(6*S_(p,.4),30*S_(p),5*S_(p,.5))}))(t/IT)
        walk=lambda t:(lambda p:e.mkd({'hips.t':(.02*S_(p,.2),.04*S_(2*p),0),'hips':(13+4*S_(p,.2),6*S_(p),6*S_(p,.1)),'brow':(4*S_(2*p,.2),0,0),'jaw':(-6*S_(2*p,.3),0,0),'hornL':(0,8*S_(p,.1),6*S_(p,.2)),'hornR':(0,-8*S_(p,.1),-6*S_(p,.2)),'cry':(12*S_(p,.4),40*S_(p),9*S_(p,.3))}))(t/WT)
        A=lambda z,y,x,b,j,h,c_:{'hips.t':(0,y,z),'hips':(x,0,0),'brow':(b,0,0),'jaw':(j,0,0),'hornL':(0,h,0),'hornR':(0,-h,0),'cry':(c_,0,0)}
        K=[(.12,A(-.03,.02,-4,-4,5,3,8)),(.34,A(-.18,.09,-22,-20,20,18,26)),(.42,A(-.20,.10,-25,-23,23,20,30)),(.50,A(.24,-.03,16,9,-12,-22,-30)),(.58,A(.25,-.04,18,10,-13,-24,-20)),(.76,A(.08,0,5,2,-3,-5,10))];atk=e.keyed([(0,{})]+K+[(1.,z0(K))])
        K=[(.06,{'hips.t':(.02,.02,-.10),'hips':(-15,10,8),'brow':(-8,0,0),'jaw':(9,0,0),'cry':(24,0,10)}),(.17,{'hips.t':(.01,0,-.06),'hips':(-6,4,3),'cry':(-14,0,-6)})];hit=e.keyed([(0,{})]+K+[(.44,z0(K))])
        D=lambda u,x,q,b:{'hips.t':(.04,-.95*u,-.05*u),'hips':(x,14*u,q),'brow':(b,0,0),'jaw':(-b*1.1,0,0),'hornL':(0,0,-b*.7),'hornR':(0,0,b*.7),'cry':(b*1.2,0,b*.5)}
        return [('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',e.keyed([(0,{}),(.12,D(-.05,-12,6,-6)),(.40,D(.35,-20,-8,8)),(.60,D(.62,-46,5,16)),(.80,D(1.,-84,8,26)),(.92,D(.94,-78,7,18)),(1.08,D(1.02,-87,8,30)),(1.6,D(1.02,-88,8,31))]),1.6,False)]
    return a,R,cl
def shoes(fo,o):
    F,S,U=art(fo,'walk_down4',0),art(fo,'idle_side4',0),art(fo,'walk_up4',0);Sb=(S[0],np.clip(S[1]*1.2,0,255));a=Asm();R=Rig();R.add('root',V(0,0,0),V(0,.1,0));zz=lambda p:(p-253)/KG;c=V(0,.95,0);R.add('hips',c,c+V(0,.1,0),'root')
    for i,y in enumerate((330,250,185)):R.add('s%d'%i,V(0,(488-y)/KG,0),V(0,(488-y)/KG+.2,0),'hips' if i==0 else 's%d'%(i-1))
    B=dict(A=((243,201,333,257),.05,'s2',0),B=((178,246,256,314),-.17,'s1',8),C=((243,312,333,364),.20,'s0',-6),D=((178,349,256,412),-.13,'s0',6),E=((174,433,243,486),-.13,'root',0),F=((250,435,346,486),.12,'root',0),G=((254,272,322,311),.17,'s1',50),H=((249,390,307,431),.02,'hips',-60))
    for n,(b,x,pa,yw) in B.items():
        sole=n in 'GH';ctr=V(x,(488-(b[1]+b[3])/2)/KG,zz((b[0]+b[2])/2));R.add('f'+n,ctr+V(0,.08,0),ctr+V(0,.08,.12),pa);a.slab(S,b,4 if sole else 15.5,'f'+n,ctr,M=(1.18 if not sole else 1.05)*ry(yw)@SIDE,R=4 if sole else 15,tri=420 if sole else 1250,ends=None if sole else ((F,(277,316,322,366)),(U,(267,331,308,385))))
    R.add('cap',V(0,(488-190)/KG,0),V(0,(488-150)/KG,0),'s2')
    for i in range(7):
        g=360/7*i+10;b=((250,146,314,188),(200,165,245,212),(300,172,341,219))[i%3];M=ry(g)@rx(-48);r=ry(g)@V(0,0,.21);a.slab(Sb,b,2.6,'cap',V(0,(488-170)/KG,0)+r*1.02,M=1.42*M@rz((0,28,-28)[i%3]),R=3,tri=330)
        q=ry(g)@V(0,0,.33);a.rod(S,[(262,192),(262,215)],[3,3],[(q[0]*.95,184,q[2]*.95),(q[0]*.98,200,q[2]*.9),(q[0]*.9,214+7*(i%3),q[2]*.92)],[1.3,1.1,.6],'cap',n=5,m=4,w=40,h=10)
        a.rod(Sb,[(262,150),(300,152)],[3,3],[(0,150,0),(q[0]*.55,161,q[2]*.55),(q[0]*1.0,189,q[2]*1.0)],[1.6,1.4,1.],'cap',n=6,m=4,w=60,h=10)
    a.rod(S,[(262,192),(262,215)],[3,3],[(0,143,0),(0,175,0),(0,222,.05)],[3,3.4,1.2],'cap',n=7,m=6,w=60,h=12)
    for x,y,z,x2,y2,z2,b in ((.05,250,.1,-.1,292,-.06,'fA'),(-.17,300,-.2,-.02,356,-.12,'fB'),(.2,356,.1,.06,402,.16,'fC'),(-.13,405,-.2,-.10,446,-.2,'fD'),(.08,250,.2,.2,318,.2,'fA'),(.2,360,.2,.13,442,.2,'fC'),(-.1,222,0,-.17,262,-.12,'fB'),(.02,300,0,.05,366,.02,'fH')):
        a.rod(S,[(262,192),(262,215)],[3,3],[(x,y,z),((x+x2)/2+.04,(y+y2)/2+5,(z+z2)/2-.03),(x2,y2,z2)],[1.8,1.2,.7],b,n=7,m=4,w=40,h=10)
    up={'A':0.,'B':.35,'C':.6,'D':.15,'F':.0,'E':.5}
    def cl(e):
        IT=2.8;WT=.9
        def st(p,st_,h):   # 공중에서도 제 걸음을 걷는 신발: 딛는 동안 뒤로 밀리고, 들려서 앞으로
            p=p%1;u=p/.56
            return (0,0,st_*(1-2*u)) if p<.56 else (0,h*np.sin(np.pi*(p-.56)/.44),st_*(-np.cos(np.pi*(p-.56)/.44)))
        idle=lambda t:(lambda p:e.mkd({'s0':(1.5*S_(p),3*S_(p,.1),2*S_(p,.1)),'s1':(2*S_(p,.1),4*S_(p,.2),2.5*S_(p,.2)),'s2':(2*S_(p,.2),5*S_(p,.3),3*S_(p,.3)),'cap':(3*S_(p,.35),14*S_(p,.3),3*S_(p,.45)),**{'f'+n+'.t':(0,.022*S_(p,k),0) for n,k in up.items() if n not in 'EF'},**{'f'+n:(7*S_(p,k+.1),5*S_(p,k),0) for n,k in up.items() if n not in 'EF'},'fE':(max(0,9*S_(2*p,.1)),0,0),'fE.t':(0,.035*max(0,S_(2*p,.1)),0),'fG':(14*S_(p,.2),20*S_(p,.1),0),'fH':(14*S_(p,.6),20*S_(p,.5),0)}))(t/IT)
        def walk(t):
            p=t/WT;d={'hips.t':(0,.02*S_(2*p),0),'s0':(4,5*S_(p),4*S_(p,.05)),'s1':(4,6*S_(p,.1),4*S_(p,.15)),'s2':(3,7*S_(p,.2),5*S_(p,.25)),'cap':(6*S_(2*p,.3),10*S_(p,.3),5*S_(p,.35)),'fG':(25*S_(p,.2),30*S_(p,.1),0),'fH':(25*S_(p,.7),30*S_(p,.6),0)}
            for n,k in up.items():
                v=st(p+k,.17 if n in 'EF' else .12,.13 if n in 'EF' else .08);d['f'+n+'.t']=v;d['f'+n]=(-90*v[1] if v[2]>0 else 110*v[1],0,0)
            return e.mkd(d)
        kk=lambda z,y,x,q='ACF':{k:v for n in q for k,v in (('f'+n+'.t',(0,y*(1. if n!='F' else .7),z)),('f'+n,(x,0,0)))}
        K=[(.12,{'s0':(-4,0,0),'s1':(-4,0,0)}),(.34,{'hips.t':(0,.02,-.12),'s0':(-11,-6,0),'s1':(-10,-6,0),'s2':(-8,-5,0),'cap':(-8,0,0),**kk(-.20,.16,24),**kk(-.05,.0,6,'BD')}),(.42,{'hips.t':(0,.02,-.13),'s0':(-12,-7,0),'s1':(-11,-7,0),'s2':(-9,-6,0),'cap':(-10,0,0),**kk(-.22,.19,28),**kk(-.05,.0,8,'BD')}),
           (.50,{'hips.t':(0,-.02,.10),'s0':(8,5,0),'s1':(9,5,0),'s2':(9,4,0),'cap':(12,0,0),**kk(.30,.07,-26),**kk(.12,.0,-6,'BD')}),(.58,{'hips.t':(0,-.03,.11),'s0':(9,5,0),'s1':(10,5,0),'s2':(10,4,0),'cap':(15,0,0),**kk(.31,.0,-4),**kk(.12,.0,-6,'BD')}),(.76,{'hips.t':(0,0,.03),'s0':(2,1,0),'s1':(2,1,0),'s2':(2,1,0),'cap':(-3,0,0),**kk(.10,.05,3),**kk(.03,.0,0,'BD')})];atk=e.keyed([(0,{})]+K+[(1.,z0(K))])
        K=[(.06,{'hips.t':(.02,0,-.07),'s0':(-9,6,4),'s1':(-11,7,5),'s2':(-12,8,6),'cap':(-12,14,8),'fA':(-20,16,0),'fB':(18,-14,0),'fC':(-22,18,0),'fD':(16,-12,0)}),(.17,{'s0':(-3,2,1),'s1':(-4,2,2),'s2':(-3,2,2),'cap':(7,-6,-4)})];hit=e.keyed([(0,{})]+K+[(.44,z0(K))])
        # 실이 끊긴 듯 아래 신발부터 차례로 떨어져 나뒹굴고, 우산살이 마지막에 덮는다
        T0=dict(A=(.18,-1.18,.16,40,70),B=(-.16,-.92,-.12,30,-50),C=(.16,-.64,.05,20,40),D=(-.14,-.44,-.02,-20,-35),G=(.22,-.86,-.1,80,30),H=(-.05,-.33,.22,75,-20))
        def D(u,cp):
            d={'fE':(0,-22*u,-70*u),'fE.t':(-.06*u,.03*u,.02*u),'fF':(0,18*u,0),'cap':(-14*cp,30*cp,10*cp),'cap.t':(.02*cp,-1.12*cp,-.05*cp)}
            for i,(n,(x,y,z,a_,b_)) in enumerate(T0.items()):q=float(np.clip(u*1.25-(abs(y)*.18),0,1.0 if u<1.02 else 1));q=q*q*(3-2*q);d['f'+n+'.t']=(x*q,y*q,z*q);d['f'+n]=(a_*q*(1 if n in 'GH' else .3),b_*q,(75 if n in 'AD' else 0)*q)
            return d
        rows=[(0,{}),(.12,{'s0':(-5,4,3),'s1':(-6,4,3),'cap':(-9,6,5)})]+[(t,{'s0':(0,0,0),'s1':(0,0,0),**D(u,c_)}) for t,u,c_ in ((.36,.42,.18),(.52,.66,.40),(.70,.88,.72),(.86,1.,1.),(.96,.99,.95),(1.10,1.02,1.01),(1.6,1.02,1.01))]
        return [('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',e.keyed(rows),1.6,False)]
    return a,R,cl
def yoke(fo,o):
    """멍에에 사슬 셋으로 매달린 등롱"""
    F,S,B=art(fo,'walk_down4',0),art(fo,'idle_side4',0),art(fo,'walk_up4',0);a=Asm();R=Rig();c=V(0,(488-196)/KG,0);R.add('root',V(0,0,0),V(0,.1,0));R.add('hips',c,c+V(0,.1,0),'root');R.add('ln',c-V(0,.08,0),V(0,.6,0),'hips');R.add('l2',V(0,(488-292)/KG,0),V(0,.3,0),'ln')
    for A,b,bk,M,T in ((F,(104,146,408,239),(104,146,408,239),np.eye(3),19),):a.slab(A,b,T,'hips',V(0,(488-196)/KG,0),back=(B,bk),M=M,R=15,tri=4200,piv=((b[0]+b[2])/2,196))
    b=(197,286,316,449);a.slab(F,b,63,'l2',V(0,(488-368)/KG,0),back=(B,b),R=54,tri=3600,piv=(256.5,368))
    ch=[(V(s*82/KG,0,0),V(s*42/KG,0,.0)) for s in (1,-1)]+[(V(0,0,0),V(0,0,0))]
    for k,(p,q) in enumerate(ch):
        p=p+V(0,(488-(228 if k<2 else 226))/KG,0);q=q+V(0,(488-(326 if k<2 else 302))/KG,0);d=nz((q-p)[None])[0];L=np.linalg.norm(q-p);n=5 if k<2 else 4;u=nz(np.cross(d,V(.3,.1,.9))[None])[0];w=np.cross(d,u)
        for i in range(n):
            m=p+d*L*(i+.5)/n;x=u if i%2 else w;h=L/n*.72;t=np.linspace(0,2*np.pi,9);a.rod(F,[(249,238),(249,262)],[4,4],[tuple(V(v[0],488-v[1]*KG,v[2])) for v in (m+d*h*np.cos(j)+x*.040*np.sin(j) for j in t)],[3.6]*9,'hips',n=13,m=6,w=60,h=12)
            f=(i+.5)/n;a.W[-len(a.P[-1]):]=[{'hips':1-f,'ln':f}]*len(a.P[-1])
    def cl(e):
        IT=3.2;WT=1.3
        idle=lambda t:(lambda p:e.mkd({'hips.t':(.012*S_(p,.2),.035*S_(p),0),'hips':(2*S_(p,.1),6*S_(p,.3),2.5*S_(p,.2)),'ln':(5*S_(p,.35),0,5*S_(p,.1)),'l2':(4*S_(p,.45),10*S_(p,.4),4*S_(p,.2))}))(t/IT)
        walk=lambda t:(lambda p:e.mkd({'hips.t':(.02*S_(p,.2),.04*S_(2*p),0),'hips':(12+4*S_(p,.2),6*S_(p),5*S_(p,.1)),'ln':(-3+13*S_(p,.4),0,9*S_(p,.25)),'l2':(8*S_(p,.55),8*S_(p,.2),7*S_(p,.4))}))(t/WT)
        A=lambda z,y,x,l,m,w=0.:{'hips.t':(0,y,z),'hips':(x,w,0),'ln':(l,0,0),'l2':(m,0,0)}
        K=[(.12,A(-.03,.02,-4,6,4)),(.34,A(-.18,.08,-20,30,18,-12)),(.42,A(-.20,.09,-23,34,22,-14)),(.50,A(.26,-.02,15,-44,-26,8)),(.58,A(.27,-.03,17,-48,-30,10)),(.76,A(.08,0,4,14,12))];atk=e.keyed([(0,{})]+K+[(1.,z0(K))])
        K=[(.06,{'hips.t':(.02,.02,-.10),'hips':(-14,9,7),'ln':(18,0,8),'l2':(12,0,6)}),(.17,{'hips.t':(.01,0,-.06),'hips':(-6,4,3),'ln':(-12,0,-6),'l2':(-9,0,-4)})];hit=e.keyed([(0,{})]+K+[(.44,z0(K))])
        D=lambda y,x,z_,l,m,up=0.:{'hips.t':(.03,y,-.10*abs(y)),'hips':(x,16*abs(y),z_),'ln':(l,0,12*abs(y)),'l2':(m,0,0),'l2.t':(0,up,0)}
        return [('Idle',idle,IT,True),('Walk',walk,WT,True),('Attack',atk,1.,False),('Hit',hit,.44,False),('Death',e.keyed([(0,{}),(.12,D(.04,-9,6,14,8)),(.36,D(-.30,-6,-7,-26,-14)),(.58,D(-.72,8,-10,-42,-34,.05)),(.80,D(-1.12,13,-14,-58,-40,.08)),(.92,D(-1.07,10,-12,-54,-42,.08)),(1.08,D(-1.14,14,-15,-60,-40,.08)),(1.6,D(-1.14,14,-15,-60,-41,.08))]),1.6,False)]
    return a,R,cl
SPEC={'172-kair10-time-gatekeeper-42':(yoke,'r1395/172-kair10-time-gatekeeper-42',dict(GAIN=1.2,CON=1.0,SAT=1.2,CR=.15)),'119-murder04-concealed-record-link':(book,'r1395/119-murder04-concealed-record-link',dict(GAIN=.9,CON=1.1,SAT=1.1,CR=.5)),'154-kair08-time-gatekeeper-27':(gate,'r1395/154-kair08-time-gatekeeper-27',dict(GAIN=.95,CON=1.1,SAT=1.2,CR=.5)),'06-late-footsteps':(shoes,'r1394/06-late-footsteps',dict(GAIN=.72,CON=1.1,SAT=1.,CR=.6,floor=0.))}
def make(name,out,**o):
    T0=time.time();f,fo,K=SPEC[name];K={**dict(SAT=1.2,CON=1.1,GAIN=.9,CR=.5,floor=0.),**K,**o};a,R,cl=f(fo,K);P,N,F=np.vstack(a.P),nz(np.vstack(a.N)),np.vstack(a.F);im,uv=a.pack()
    if K.get('dy'):   # 통째로 내리거나 올림(떠 있는 높이)
        P=P+V(0,K['dy'],0)
        for b in R.J:
            if b!='root':R.J[b]=R.J[b]+V(0,K['dy'],0);R.T[b]=R.T[b]+V(0,K['dy'],0)
    class M:parts=[{'P':P[:,None],'UV':uv,'W':[[w] for w in a.W],'tag':'body'}]
    e=Engine(R,M.parts,lift='hips',clamp=('Death',),floor=K['floor']);res=e.author(cl(e),verbose=os.environ.get('VB')=='1')
    im=tone(im,K['SAT'],K['CON'],K['GAIN'],K['CR']);Image.fromarray(im).save(out+'.png');print(os.path.basename(out),write_glb(out+'.glb',R,M,P,N,F,im,res),'높이',round(float(P[:,1].max()),2),'바닥',round(float(P[:,1].min()),3),'삼각형',len(F),round(time.time()-T0,1),'초')
if __name__=='__main__':
    k={};[k.__setitem__(a.split('=')[0],eval(a.split('=')[1],{}) if a.split('=')[1][0] in '(-.0123456789[{' else a.split('=')[1]) for a in sys.argv[3:]];make(sys.argv[1],sys.argv[2],**k)
