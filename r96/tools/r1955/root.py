"""일곱 번째 나팔 — 공중에 뜬 거대한 나팔. 몸통은 원화를 그대로 입힌 진짜 입체(고리 이음), 천·줄·종이는 원화에서 오려 낸 조각.
묶음: 1 옆 나팔, 2 옆 천, 3 옆 날리는 천, 4 옆 빨려 드는 조각, 5~8 앞, 9~12 뒤"""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1592','../r1590')]
from card import *
from cloth import *
from paths955 import OUT,ART,SRC,SHEET,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
import time,io,json
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
t0=time.time();S9=dict(hS=1,dS=2,dSA=3,cS=4,hF=5,dF=6,dFA=7,cF=8,hB=9,dB=10,dBA=11,cB=12)
from sky import Sky
at=Sky(2048,2300,3);R=Rig();M=SMesh();PV=np.array([0,PVY,0.]);VV=np.array([0.,.22,1.])
def lift(im,g=.84,top=1.6):
    """게임의 어두운 빛에서 2D 그림과 같은 밝기로 읽히게 중간 어둠을 조금 들어 올린다(먹선과 밝은 곳은 그대로)"""
    c=im[...,:3].astype(np.float32)/255;L=np.maximum(c@np.array([.30,.59,.11],np.float32),1e-3);k=np.minimum(L**(g-1),top);k=1+(k-1)*np.clip((L-.035)/.07,0,1);c=c*k[...,None];o=im.copy();o[...,:3]=np.clip(c*255+.5,0,255).astype(im.dtype);return o
# ================= 그림판 =================
TL=tiles()
for n,c in TL.items():at.put(n,c,np.ones(c.shape[:2],np.float32))
key_=hashlib.md5(b''.join(open(f'{HERE}/{f}.py','rb').read() for f in ('horngeo','hornart','cloth'))).hexdigest()[:10];pf_=OUT+f'/cache/pc_{key_}.pkl'
if os.path.exists(pf_):PC=pickle.load(open(pf_,'rb'))
else:
    PC={n:cloth(n) for n in C};PC.update({n:paper(n,.60 if n[1]=='S' else .72) for n in PAPER});PC.update({n:spiece(n,.62) for n in SP});pickle.dump(PC,open(pf_,'wb'))
def flake(box,k):
    x0,y0,x1,y1=box;a=art('SH')[y0:y1,x0:x1];return cut(a,comp(a[...,3]>120,np.ones(a.shape[:2],bool)&(a[...,3]>120),200),k,ink=2.)
PC['fe0']=paper('pS0',.42);PC['fe1']=flake((1296,462,1372,560),.8);PC['fe2']=spiece('k3',.42)
for n,p in PC.items():at.put(n,p['im'][...,:3],p['im'][...,3]/255.)
at.pack();print('그림판 높이',at.used);assert at.used<=2048,at.used;H_=int(math.ceil((at.used)/64)*64);at.im=lift(at.im[:H_]);at.H=H_
# ================= 뼈대 =================
def B(n,J,T,p):R.add(n,np.asarray(J,float),np.asarray(T,float),p);return n
B('root',(0,0,0),(0,.2,0),None);B('hips',PV,PV+[0,.2,0],'root');B('horn',PV,PV+[0,.2,0],'hips');B('bell',PV,PV+[.8,-.3,.4],'horn');B('tail',PV,PV+[-1.,.5,-.6],'horn')
GT=dict(S=(.60,.24),F=(.40,.17),B=(.55,.26))
def ctr(v,t):c,a,b,w,sl,Q=rings(v,np.array([t]));return to3(v,c,w)[0]
for v in 'SFB':
    c=ctr(v,1.);B('lip'+v,c,c+[0,.2,0],'bell')
    for i,t in enumerate(GT[v]):c=ctr(v,t);B(f'g{i+1}{v}',c,c+[0,.2,0],'bell' if t>.5 else 'horn' if t>.33 else 'tail')
for n,t,p in (('pkB',.60,'bell'),('pkT',.22,'tail')):c=ctr('F',t);B(n,c,c+[0,.2,0],p)
TZ=dict(S=(.10,.42,.50,.86),F=(.06,.34,.40,.82),B=(.08,.40,.46,.84))
def hw(v,t,lip=True):
    """나팔 자리 t 의 뼈 무게: 부리 쪽 tail, 가운데 horn, 종 쪽 bell, 테 lip, 삼킨 덩이 g1·g2"""
    a,b,c,d=TZ[v];wt=float(1-smooth((t-a)/(b-a)))*.95;wb=float(smooth((t-c)/(d-c)));w=dict(tail=wt,horn=max(0.,1-wt-wb),bell=wb)
    if lip:l=float(smooth((t-.80)/.18))*.95;w={k:x*(1-l) for k,x in w.items()};w['lip'+v]=l
    for i,g in enumerate(GT[v]):k=.92*math.exp(-((t-g)/(.10 if i==0 else .085))**2);w={q:x*(1-k) for q,x in w.items()};w[f'g{i+1}{v}']=k
    w=dict(sorted(((k,x) for k,x in w.items() if x>.004),key=lambda q:-q[1])[:4]);s=sum(w.values());return {k:x/s for k,x in w.items()}
# ================= 나팔 몸통 =================
def strip(P,ref,flip=False):
    """고리 × 둘레 점들의 면. ref 쪽을 앞으로"""
    n,m=P.shape[:2];F=quads(n,m);Q=P.reshape(-1,3);a,b,c=Q[F[:,0]],Q[F[:,1]],Q[F[:,2]];g=np.cross(b-a,c-a);d=ref.reshape(-1,3)[F].mean(1);k=(g*d).sum(1)<0;F[k]=F[k][:,[0,2,1]];return F
def shell(v,tl,T,nph,slot,fold,name,src=None,tmap=None,tint=1.):
    """겉면. fold(t) 도까지는 원화 그대로, 그 너머(뒤쪽)는 접어서 이어 붙인다. src: 다른 원화의 같은 자리에서 그림을 빌린다"""
    ph=np.linspace(-math.pi,math.pi,nph+1);G=rings(v,T);px,w=circ(v,G,ph);P=to3(v,px,w);C0=to3(v,G[0],G[3])[:,None];out=nz(P-C0);sv=src or v;T2=T if tmap is None else np.interp(T,*tmap);fo=np.radians(np.array([fold(t) for t in T]))[:,None];ap=np.abs(ph)[None];q=np.where(ap<=fo,ap,fo-(ap-fo)*fo/(math.pi-fo))*np.sign(ph)[None]
    G2=rings(sv,T2)
    if sv=='S' and T[-1]>.9:   # 테 뒤로 숨은 자리는 테의 그림이 묻으니, 정말 보이는 데까지만 쓰고 그 너머는 축을 따라 되접는다. 테두리 두께는 테 앞면의 그림을 넘겨 쓴다
        co,ao,bo,_,_,_=rings('S',np.array([1.]));tt=np.linspace(T[0],1.,140);g_=rings('S',tt);pp=g_[0][:,None]+g_[1][:,None]*np.sin(q[0])[None,:,None]*.975-g_[2][:,None]*np.cos(q[0])[None,:,None]*.985;d=pp-co[0];ins=np.hypot(d@ao[0]/(ao[0]@ao[0]),d@bo[0]/(bo[0]@bo[0]))<1.03;lim=np.where(ins.any(0),tt[np.maximum(np.argmax(ins,axis=0)-1,0)],1.);tp=np.zeros((len(T),len(ph),2))
        for i,t in enumerate(T):
            ts=np.where(t>lim,lim-(t-lim)*.75,t);g_=rings('S',ts);tp[i]=g_[0]+g_[1]*np.sin(q[i])[:,None]*.975-g_[2]*np.cos(q[i])[:,None]*.985
            if t>.962:k=1-(1-t)*1.1-.008;tp[i]=co[0]+(ao[0]*np.sin(ph)[:,None]-bo[0]*np.cos(ph)[:,None])*k
    else:
        c,a,b,_,_,Q=G2;cu=np.cos(q)*np.where(np.cos(q)>0,Q[:,5][:,None],1.);tp=c[:,None]+a[:,None]*np.sin(q)[...,None]*.975-b[:,None]*cu[...,None]*.985;
    hid=None if not(sv=='S' and T[-1]>.9) else 1-.45*smooth((T[:,None]-lim[None])/.05)*(T[:,None]<.955)
    u,vv=tuv(tl,tp);UV=at.uv(tl,u.ravel(),vv.ravel());F=strip(P,out);N=normals(P.reshape(-1,3),F).reshape(P.shape);m=nz(N[:,0]+N[:,-1]);N[:,0]=N[:,-1]=m;N=nz(N*.75+out*.25);N=nz(N+.95*nz(VV)).reshape(-1,3);W=[hw(v,t) for t in T for _ in ph];M.add(P.reshape(-1,3),F,UV,W,N,(tint,)*3,0.,name,slot=slot)
    if hid is not None:M.TI[-1][:,:3]*=hid.reshape(-1,1)
    if v!='S':M.TI[-1][:,:3]*=(1-.56*smooth((ap-fo)/math.radians(55))*(T[:,None]<.955)).reshape(-1,1)
def cap(v,t,slot,name,uvpx,tl,push=0.):
    ph=np.linspace(-math.pi,math.pi,21);G=rings(v,np.array([t]));px,w=circ(v,G,ph);P=np.vstack([to3(v,px,w)[0],to3(v,G[0],G[3]+push)]);n=len(ph);F=np.array([(n,i,i+1) for i in range(n-1)]);u,q=tuv(tl,np.tile(np.array(uvpx,float),(n+1,1)));N=np.tile(nz(VV),(n+1,1));M.add(P,F,at.uv(tl,u,q),hw(v,t),N,(.55,)*3,0.,name,slot=slot)
def mouth(v,tl,nph,slot,name):
    """종 테의 앞면과 속(목구멍까지)"""
    ph=np.linspace(-math.pi,math.pi,nph+1);px0,w0=circ(v,rings(v,np.array([1.])),ph);s=np.array([0.,.06,.18,.32,.48,.64,.80,.92,1.]);G=inner(v,s);px1,w1=circ(v,G,ph);pm=(px0*.5+px1[:1]*.5);wm=(w0+w1[:1])/2+.022;w1[0]+=.012;px=np.vstack([px0,pm,px1]);w=np.vstack([w0,wm,w1]);P=to3(v,px,w)
    # 그림: 제자리 그대로. 가까운 쪽 속벽은 테에 가려 있던 자리라 속 그림 안쪽으로 당긴다
    c,a,b,_,_,Q=inner(v,np.array([0.]))
    def fold_(q_):
        e_=q_-c[0];r_=np.hypot((e_@a[0])/(a[0]@a[0]),(e_@b[0])/(b[0]@b[0]));return c[0]+e_*np.where(r_>.965,np.maximum(.965-(r_-.965)*.85,.3)/np.maximum(r_,1e-6),1.)[...,None]
    d=px[2:]-c[0];u=(d@a[0])/(a[0]@a[0]);q=(d@b[0])/(b[0]@b[0]);r=np.hypot(u,q);k=np.where(r>.965,np.maximum(.965-(r-.965)*.85,.3)/np.maximum(r,1e-6),1.);k[0]=np.minimum(1,.99/np.maximum(r[0],1e-6));tp=px.copy();tp[2:]=c[0]+d*k[...,None];tp[0]=c[0]+(px[0]-c[0])*(.985 if v=='S' else .968);dk=np.ones(px.shape[:2])
    if v=='S':g=smooth((r[1:]-.84)/.15)*smooth(np.cos(ph)/.34);tp[3:]=tp[3:]*(1-g[...,None])+fold_(circ(v,G,math.pi-ph)[0][1:])*g[...,None];dk[3:]=1-.52*g
    uu,vv=tuv(tl,tp);C0=to3(v,G[0],G[3]);ax=nz(to3(v,G[0][:1],G[3][:1])-to3(v,G[0][-1:],G[3][-1:]))[0];inw=np.vstack([np.tile(ax,(2,nph+1,1)),nz(C0[:,None]-P[2:])*.8+ax*.6]);F=strip(P,inw);N=nz(inw*.8+.95*nz(VV)).reshape(-1,3);W=[]
    for i in range(len(P)):
        sl=0. if i<3 else s[i-2];l=.95*float(1-smooth((sl-.02)/.5));wb=dict(bell=1-l);wb['lip'+v]=l
        W+=[wb]*(nph+1)
    M.add(P.reshape(-1,3),F,at.uv(tl,uu.ravel(),vv.ravel()),W,N,(1,1,1),0.,name,slot=slot);M.TI[-1][:,:3]*=dk.reshape(-1,1)
    e=P[-1];ctr_=e.mean(0)-ax*.05;n=len(ph);F=np.array([(n,i,i+1) for i in range(n-1)]);u,q=tuv(tl,np.vstack([tp[-1],tp[-1].mean(0)]));M.add(np.vstack([e,ctr_]),F,at.uv(tl,u,q),{'bell':1.},np.tile(nz(VV),(n+1,1)),(1,)*3,0.,name+'_목',slot=slot)
lin=lambda a,b,n:np.linspace(a,b,n)
TS=np.unique(np.round(np.r_[0,.012,.03,.05,.075,.10,.135,.165,.20,.24,.29,.34,.39,.45,.51],3));k9=lambda a,b,x,y:(lambda t:float(np.interp(t,[a,b],[x,y])))
shell('S','hS0',TS,22,S9['hS'],lambda t:74.,'관');shell('S','hS1',np.array([.51,.55,.59,.63,.675,.72,.76,.80,.84,.88,.91,.94,.961,.963,.982,1.]),32,S9['hS'],k9(.8,1.,74.,82.),'종')
cap('S',0.,S9['hS'],'부리덮개',(560,640),'hS0');mouth('S','hS1',48,S9['hS'],'아가리')
shell('F','hF0',np.array([0,.015,.04,.065,.09,.14,.20,.27,.34,.44,.53]),20,S9['hF'],lambda t:72.,'관F')
FO=lambda t:float(np.interp(t,[.45,.72,.80,.93,.95],[78,76,64,64,62]))
FB=([.53,.63,.72,.82,.90,.96,1.],[.62,.70,.77,.85,.92,.965,1.])
shell('F','hB1',np.array([.53,.58,.63,.68,.72,.77,.82,.86,.90,.93,.96,.985,1.]),32,S9['hF'],lambda t:FO(float(np.interp(t,*FB))),'종F',src='B',tmap=FB)
cap('F',0.,S9['hF'],'부리덮개F',(781,420),'hF0');mouth('F','hF1',48,S9['hF'],'아가리F')
shell('B','hB1',np.array([.45,.52,.58,.62,.67,.71,.75,.80,.84,.88,.92,.95,.975,1.]),36,S9['hB'],FO,'종B')
shell('B','hB0',np.array([0,.015,.03,.045,.07,.10,.14,.18,.215,.25,.31,.38,.45]),22,S9['hB'],lambda t:78.,'관B')
def beak():
    """뒷모습 부리: 구멍 속까지"""
    v='B';ph=np.linspace(-math.pi,math.pi,25);c,a,b,w,sl,Q=rings(v,np.array([0.]));K=[(1.,0.,0),(.86,.02,2),(.70,.014,3),(.62,-.012,3),(.40,-.022,3),(.0,-.028,3)];P=[];tp=[]
    for k,dw,dy in K:
        px=c+np.array([0,dy])+a[0]*k*np.sin(ph)[:,None]-b[0]*k*np.cos(ph)[:,None];P.append(to3(v,px,w[0]+dw-sl[0]*np.cos(ph)*k*np.linalg.norm(b[0])/VIEW[v]['PX']));tp.append(px)
    P=np.array(P);tp=np.array(tp);u,q=tuv('hB0',tp);ref=np.tile(nz(np.array([0,.1,1.])),(len(K),len(ph),1));M.add(P.reshape(-1,3),strip(P,ref),at.uv('hB0',u.ravel(),q.ravel()),hw(v,0.),np.tile(nz(VV),(len(K)*len(ph),1)),(1,1,1),0.,'부리B',slot=S9['hB'])
beak();cap('B',1.,S9['hB'],'아가리덮개B',(753,1385),'hB0',push=.03)
# ================= 종이: 속벽에 붙어 파닥인다 =================
def wall(v,px):
    s=np.linspace(0,1,101);c,a,b,w,sl,Q=inner(v,s);d=np.asarray(px,float)-c;r=np.hypot((d*a).sum(1)/(a*a).sum(1),(d*b).sum(1)/(b*b).sum(1));i=int(np.argmax(r>=1)) if (r>=1).any() else 100;return s[i],w[i]+sl[i]*((d[i]*b[i]).sum()/np.linalg.norm(b[i]))/VIEW[v]['PX']
PB=[]
for n,(v,_) in PAPER.items():
    p=PC[n];p['h']=np.zeros(p['im'].shape[:2]);q,h,F,uv=grid(p,20);X=q/p['k']+[p['x0'],p['y0']];cx=X.mean(0)
    if n=='pS0':X=(X-cx)*.82+cx+[38,-12];cx=X.mean(0)      # 가까운 벽의 가파른 자리에서 조금 안쪽으로
    c0=inner(v,np.array([0.]))[0][0];out=(cx-c0)/np.linalg.norm(cx-c0);e=(X-cx)@out;far=cx+out*(e.max()*.8);w=np.array([wall(v,x)[1] for x in (cx-out*50,cx,cx+out*50)]);gx=(w[2]-w[0])/100;gx=float(np.clip(gx,-.0011,.0011));gx=gx if n!='pS0' else 0.;wz=w[1]+gx*e;wz=wz+min(max(float(np.percentile(np.array([wall(v,x)[1] for x in X])+.03-wz,98)),.035),.28 if n=='pS0' else .13);P=to3(v,X,wz);J=to3(v,far,w[1]+gx*e.max()*.8+.02);sw=wall(v,cx)[0];l_=.95*float(1-smooth((sw-.02)/.5));print('종이',n,'속벽',round(sw,2),'테를 따르는 몫',round(l_,2));B(n,J,to3(v,cx-out*60,w[1]+.03),'lip'+v if l_>.5 else 'bell');PB.append((n,l_-.10))
    N=np.tile(nz(VV),(len(P),1));N=nz(N+np.c_[(X-cx)/160*.35*[1,-1],np.zeros(len(X))]);M.add(P,F,at.uv(n,uv[:,0],uv[:,1]),{n:1.},N,(1,1,1),0.,n,slot=S9['h'+v])
# ================= 천·줄 =================
CH=[]
def hornw(v,px):t,w=near_t(v,np.asarray(px,float)[None]);return float(t[0]),float(w[0])
def frontw(v,px,w):   # 뒷모습: 줄이 종의 보이는 겉면에 닿는 깊이
    return w
for n,q in C.items():
    p=PC[n];p['h']=np.zeros(p['im'].shape[:2]);v='SFB'['SFB'.index(q['v'][0])];f=q['f'];g,h,F,uv=grid(p,q['gs']);X=f(g/p['k']+[p['x0'],p['y0']]);px1=VIEW[v]['PX'];segs=[];ws=[];zs=[]
    for cn,pa,k,L in q['ch']:
        Lp=f(L);sl=np.linalg.norm(np.diff(Lp,axis=0),axis=1);c=np.r_[0,np.cumsum(sl)];u=np.linspace(0,c[-1],k+1);J=np.stack([np.interp(u,c,Lp[:,0]),np.interp(u,c,Lp[:,1])],1);t,w=hornw(v,BASE.get(cn,J[0]));z=float(to3(v,J[0],w+q['dz'])[2]);J3=card3(v,J,z);o=[]
        for i in range(k):B(f'{cn}{i}',J3[i],J3[i+1],o[-1] if o else pa);o.append(f'{cn}{i}');segs.append((J[i],J[i+1]));ws.append({o[-1]:1.});zs.append((z,None))
        CH.append((cn,o,q['slot'],v))
    for L in q['rg']:
        Lp=f(L);t,w=hornw(v,Lp[-1]);W_=q['rw'](Lp[-1]) if q['rw'] else hw(v,t,False)
        for i in range(len(Lp)-1):segs.append((Lp[i],Lp[i+1]));ws.append(W_);zs.append((None,w+q['dz']))
    for L,b0,b1 in q['br']:
        Lp=f(L);(t0_,w0_),(t1_,w1_)=hornw(v,f(b0)),hornw(v,f(b1));l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Lp,axis=0),axis=1))];l=l/l[-1]
        for i in range(len(Lp)-1):
            for h in range(3):
                e0,e1=(h/3,(h+1)/3);u=l[i]+(l[i+1]-l[i])*(e0+e1)/2;A_,B_=(q['rw'](f(b0)),q['rw'](f(b1))) if q['rw'] else (hw(v,t0_,False),hw(v,t1_,False));W_={k_:A_.get(k_,0)*(1-u)+B_.get(k_,0)*u for k_ in set(A_)|set(B_)};segs.append((Lp[i]+(Lp[i+1]-Lp[i])*e0,Lp[i]+(Lp[i+1]-Lp[i])*e1));ws.append(W_);zs.append((None,w0_+(w1_-w0_)*u+q['dz']))
    # 나팔 뒤로 숨는 뿌리는 축 쪽으로 더 늘여 넣는다(몸이 돌아도 뿌리가 드러나거나 떨어져 보이지 않게)
    X0=X.copy();av=q['v'];G0=g/p['k']+[p['x0'],p['y0']]
    if n!='pilB':
        sz_=art(av).shape[:2];Hs=hull(av,sz_) if av in VIEW else poly(HP[av],sz_)>.5;Di=edt(Hs);di=Di[np.clip(G0[:,1],0,sz_[0]-1).astype(int),np.clip(G0[:,0],0,sz_[1]-1).astype(int)];k_=np.clip(di/15,0,1)
        if q['fr']:k_*=np.max([1-smooth((np.linalg.norm(G0-np.asarray(L[0],float),axis=1)-30)/25) for cn,_,_,L in q['ch'] if cn in q['bk']] or [np.zeros(len(X))],axis=0)
        t_,_=near_t(v,X);d_=rings(v,t_)[0]-X;ln_=np.linalg.norm(d_,axis=1);X=X+d_/np.maximum(ln_,1e-6)[:,None]*(np.minimum(120. if av in('SA','FA','BA') else 70.,ln_*.8)*k_)[:,None]
    # 가까움은 천을 따라 잰다(떨어진 자락끼리는 서로 끌지 않는다)
    e=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1),axis=0);el=np.linalg.norm(X0[e[:,0]]-X0[e[:,1]],axis=1);m_=len(X);D=[]
    for i,(a,b) in enumerate(segs):
        d0=segd(X0,np.asarray(a,float),np.asarray(b,float));k=np.where(d0<max(d0.min()+1e-6,q['gs']/p['k']*1.6*(px1/VIEW[v]['PX'])))[0];G_=coo_matrix((np.r_[el,d0[k]+1e-3],(np.r_[e[:,0],np.full(len(k),m_)],np.r_[e[:,1],k])),(m_+1,m_+1)).tocsr();dd=dijkstra(G_,directed=False,indices=m_)[:m_];D.append(np.where(np.isfinite(dd),dd,d0+400))
    D=np.stack(D);nc=len(zs)-len(q['rg'])-sum(3*(len(x[0])-1) for x in q['br'])-sum(len(x)-2 for x in q['rg']);cf=np.array([q['cw'] if zc is not None else 1. for zc,_ in zs])[:,None];K=cf/(D/px1*100+1.4)**4.2;K/=K.sum(0);z=np.zeros(len(X));sy=-(X[:,1]-VIEW[v]['pv'][1])/px1
    for k,(zc,wc) in zip(K,zs):z+=k*(zc if zc is not None else -sy*SE+wc*CE)
    for _ in range(2):   # 무게를 이웃끼리 조금 고른다
        S_=np.zeros((m_,len(segs)));np.add.at(S_,e[:,0],K.T[e[:,1]]);np.add.at(S_,e[:,1],K.T[e[:,0]]);dg=np.maximum(np.bincount(e.ravel(),minlength=m_),1);K=(.6*K.T+.4*S_/dg[:,None]).T
    W=[]
    for j in range(len(X)):
        o={}
        for i in np.argsort(-K[:,j])[:5]:
            if K[i,j]<.02:continue
            for b,x in ws[i].items():o[b]=o.get(b,0)+K[i,j]*x
        o=dict(sorted(o.items(),key=lambda a:-a[1])[:4]);s=sum(o.values());W.append({b:x/s for b,x in o.items()})
    P=card3(v,X,z);e=(p['im'][...,3]>110).astype(np.float32);e=cv2.GaussianBlur(e,(0,0),6);gy,gx=np.gradient(e);sx=np.clip(g[:,0],0,e.shape[1]-1).astype(int);sy_=np.clip(g[:,1],0,e.shape[0]-1).astype(int);N=nz(np.c_[-gx[sy_,sx]*7,gy[sy_,sx]*7,np.zeros(len(X))]+nz(VV));fl=F.copy();a,b_,c_=P[F[:,0]],P[F[:,1]],P[F[:,2]];k=np.cross(b_-a,c_-a)[:,2]<0;fl[k]=fl[k][:,[0,2,1]];M.add(P,fl,at.uv(n,uv[:,0],uv[:,1]),W,N,(1,1,1),0.,n,slot=S9[q['slot']])
# ================= 빨려 드는 조각 =================
TH=dict(S=(1215,1010),F=(780,945),B=(747,560));SU=[];FAR={};AIM=dict(F=dict(w1=62,k2=-8,w2=140,k1=205,k3=-70,w3=100,p5=250,p6=-38),B=dict(w1=62,k2=-4,w2=128,k1=180,k3=28,w3=92,p5=156,p6=10))      # 앞·뒷모습에서 조각이 오는 쪽(도, 0 오른쪽 90 위)
TIP=dict(w1=(1010,1100),k2=(856,1198),w2=(1104,1004),k1=(1156,868),k3=(1052,1316),w3=(1196,922),p5=(944,983),p6=(712,1150))
for v in 'SFB':
    for n in SP:
        p=PC[n];p['h']=np.zeros(p['im'].shape[:2]);g,h,F,uv=grid(p,26);X=g/p['k']+[p['x0'],p['y0']];tip=np.array(TIP[n],float);bn=f'u_{n}'
        if v=='S':
            X=SCt(X);tp=SCt(tip);d=nz(X.mean(0)-tp)
            if n=='p6':X=(X-tp)+[1330,1290];tp=np.array([1330.,1290.])
            w=.55+(X-tp)@np.array([.2,-.1])/600;wt=.55
        else:
            q=(X-tip);d0=X.mean(0)-tip;a0=math.atan2(-d0[1],d0[0]);a1=math.radians(AIM[v][n]);da=a1-a0;c,s=math.cos(da),math.sin(da);q=np.stack([q[:,0]*c+q[:,1]*s,-q[:,0]*s+q[:,1]*c],1)*(1.05 if v=='F' else .92);r=265. if v=='F' else 365.;tp=np.array(TH[v],float)+[r*math.cos(a1),-r*math.sin(a1)*(1. if v=='F' else .92)];X=q+tp;w=np.full(len(X),.62 if v=='F' else -.86);wt=w[0];d=np.array([math.cos(a1),-math.sin(a1)])
        P=to3(v,X,w);J=to3(v,tp,wt);T9=to3(v,TH[v],-.05 if v=='S' else -.25 if v=='F' else -.95);dj=np.zeros(3)
        if v=='S':B(bn,J,to3(v,tp+d*60,wt),'horn')
        else:dj=J-R.J[bn]                 # 세 보기가 한 뼈를 나누어 쓴다: 그림은 옆모습 자리에 모아 두고 동작이 제자리로 옮긴다
        FAR.setdefault(bn,[0,0,0]);q_=P-J;q_=q_[int(np.argmax(np.linalg.norm(q_,axis=1)))];FAR[bn]=[round(float(x_),4) for x_ in (q_ if np.linalg.norm(q_)>np.linalg.norm(FAR[bn]) else FAR[bn])];SU.append((bn,v,n,(T9-J),(to3(v,tp+d*100,wt)-J),dj));P=P-dj;N=nz(np.tile(nz(VV),(len(P),1)));a,b_,c_=P[F[:,0]],P[F[:,1]],P[F[:,2]];k=np.cross(b_-a,c_-a)[:,2]<0;F=F.copy();F[k]=F[k][:,[0,2,1]];M.add(P,F,at.uv(n,uv[:,0],uv[:,1]),{bn:1.},N,(1,1,1),0.,bn,slot=S9['c'+v])
print('꼭짓점',M.n,'면',sum(len(f) for f in M.F),'뼈',len(R.order),round(time.time()-t0,1),'초');assert len(R.order)<250
# ================= 동작·정보·저장 =================
if __name__=='__main__':
    import gulp_mo as MO
    for i,f in enumerate(M.F):      # 넓이 없는 면은 뺀다
        A_=np.vstack(M.P);a,b_,c_=A_[f[:,0]],A_[f[:,1]],A_[f[:,2]];M.F[i]=f[np.linalg.norm(np.cross(b_-a,c_-a),axis=1)>1e-9]
    P9,N,U,T,W,F=M.arrays();SL=np.concatenate(M.slot);r4=lambda a:[round(float(x),4) for x in a]
    for ti in M.TI:ti[:,:3]=np.clip(ti[:,:3]*.72,0,1)
    M.SET=SL;M.GLOW=np.zeros(len(P9));clips,meta=MO.all_clips(R,SU,PB,S9,P9,SL,CH,W);print('동작',len(clips),round(time.time()-t0,1),'초')
    CP=MO.chain_props;CC=[dict(b=o,**CP(cn,len(o),sl,v)) for cn,o,sl,v in CH];rest={'S':{i:dict(p=r4((R.J[c['b'][0]]-R.J[R.P[c['b'][0]]])[:2]),a=[0]*len(c['b'])) for i,c in enumerate(CC)}}
    ci={c[0]:i for i,c in enumerate(CH)};gr=[n for n in R.order if n[:3]=='lip' or n in('bell','pkB','pkT') or n[:2] in('g1','g2') or n[:2]=='u_']
    X=dict(clips=meta,chains=CC,tails={n:r4(R.T[n]-R.J[n]) for c in CC for n in c['b']},rings=[dict(c=[ci[x] for x in g],open=True,k=.6,max=1.10,min=.88) for g in (('sa','sb','sc','se'),('sf','sg','sh'),('ba','bb','bc','bd'),('ca','cb','cc'),('ve','vf','vg'),('ha','hb','hc'),('hg','hh','hi'))],cols=[],kick={n:[0,s,0,w,z] for n,s,w,z in (('horn',-.16,9,.30),('bell',.12,13,.28),('tail',-.14,11,.26))},
        card=dict(rest=rest,keep='^(hips|horn|bell|tail)',aim=.34,wind=dict(idle=.6,walk=1.1,death=.15,burst=2.),grow=gr),paint=dict(puppet=1,card=1),hover=dict(r=.46,a=.36,y=1.39),feathers=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(PC[n]['im'].shape[1]/PC[n]['im'].shape[0],3),round(h/.52,3)] for n,h in (('fe0',.17),('fe1',.10),('fe2',.15))])
    X['shed']=MO.shed;rim=lambda v,k:(lambda q:q[int(np.argmax(q@np.asarray(k,float)))])((lambda px,w:to3(v,px,w)[0])(*circ(v,rings(v,np.array([1.])),np.linspace(-math.pi,math.pi,73))))
    X['reach']={'lipS':r4(rim('S',(1,0,0))-R.J['lipS']),'lipF':r4(rim('F',(0,-1,0))-R.J['lipF']),'lipB':r4(rim('B',(0,1,0))-R.J['lipB']),'bell':r4(rim('S',(0,-1,0))-R.J['bell']),'tail':r4(to3('S',np.array([150.,430.]),VIEW['S']['w'][0])-R.J['tail'])};X['reach'].update({n:[round(1.08*x,4) for x in FAR[n]] for n in R.order if n[:2]=='u_'})
    json.dump(M.tag,open(OUT+'/tags.json','w'));b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save(OUT+'/atlas.png',compress_level=1);pickle.dump(R,open(OUT+'/rig.pkl','wb'));print(glb(OUT+'/out/root.glb',R,M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
