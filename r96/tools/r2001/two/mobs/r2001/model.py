"""R2001 이름 없던 공포 — 2D 원화(r1395/060) 그대로의 입체. 앞 +Z, 오른쪽 -X.
앞이 통째로 입인 떠 있는 넝마 덩어리. 남색 누더기 천이 입가에서 뒤로 흘러 비늘처럼 포개지고, 끝은 몸 뒤로 흩날린다. 잿빛 종이 조각이 군데군데 끼어 있다."""
from art import *
from free import *
import scipy.spatial as ss
D_='r1395/060-ep1b01-nameless-dread';F,S,B,T=Art(D_,'walk_down4'),Art(D_,'walk_side6'),Art(D_,'walk_up4'),Art(D_,'atk_side6',3)
for A in (F,S,B,T):A.layer('all')
M=Model();pi=math.pi;R=Rig();C0=V(0,.95,-.10);RD=V(.56,.655,.61);g_=np.random.default_rng(43)
R.add('root',V(0,0,0),V(0,.1,0));R.add('body',C0,C0+Y*.1,'root');R.add('jawU',V(0,1.02,-.18),V(0,1.2,.6),'body');R.add('jawL',V(0,.88,-.18),V(0,.7,.5),'body')
FL={'fT':(0,1,-.25),'fBT':(0,.75,-.75),'fB':(0,.05,-1),'fBD':(0,-.7,-.75),'fD':(0,-1,.0),'fLT':(.85,.55,-.1),'fL':(1,-.1,-.1),'fLD':(.7,-.75,0)}
FL.update({k.replace('L','R'):(-a,b,c) for k,(a,b,c) in list(FL.items()) if 'L' in k});FD={k:nz(V(*v)) for k,v in FL.items()}
for k,d in FD.items():R.add(k,C0+d*RD*.86,C0+d*RD*1.4,'body')
R.add('tg',V(0,.93,-.46),V(0,.93,.3),'body');R.add('tg2',V(0,.93,.42),V(0,.93,.6),'tg');R.add('tg3',V(0,.95,.72),V(0,1,.9),'tg2');R.scaled=('body','tg','jawL','jawU')
def base(p,a=None,b=None):
    kz=float(smooth((p[2]+.12)/.55));u=float(smooth((p[1]-.66)/.60));return mix((1-kz,{'body':1.}),(kz*u,{'jawU':1.}),(kz*(1-u),{'jawL':1.}))
def wt(p,a=None,b=None):
    q=(p-C0)/RD;r=np.linalg.norm(q);f=float(smooth((r-1.02)/.55));f*=1-float(smooth((p[2]-.18)/.3))
    if f<.01:return base(p)
    n=nz(q);k={b_:max(0,float(n@d))**7 for b_,d in FD.items()};t=sum(k.values())+1e-9;return mix((1-f,base(p)),*[(f*v/t,{b_:1.}) for b_,v in k.items()])
# --- 입술 고리: 0 = 위, 180 = 아래
nu=40;th=np.linspace(-pi,pi,nu+1);KP=[V(0,1.30,.80),V(.22,1.20,.60),V(.285,.98,.33),V(.21,.76,.46),V(0,.67,.66)]
rim=lambda a:cat(KP,[np.interp(abs(math.degrees(a)),(0,45,90,135,180),range(5))])[0]*V(1 if a>=0 else -1,1,1)
RIM=np.array([rim(a) for a in th]);CV=V(0,.96,.0)
def ell(ph,a,k=1.):s,c=math.sin(ph),math.cos(ph);return C0+V(RD[0]*s*math.sin(a),RD[1]*s*math.cos(a),-RD[2]*c)*k
# --- 속: 천 사이로 보이는 어두운 남색 덩어리
rows=[np.array([ell(math.radians(p),a,.97) for a in th]) for p in (1,14,30,48,66,84,100)];rows+=[rows[-1]*.45+(RIM+nz(RIM-CV)*.05-Z*.05)*.55]
tt=np.linspace(0,len(rows)-1,22);BP=np.stack([cat(np.array([r[j] for r in rows]),tt) for j in range(nu+1)],1);M.add(BP,wt,Paint('leg1',gain=.30,tint=(.80,.82,1.12),grain=.35,ao=.6),BP-C0,True,.7,'core')
# --- 입술: 잿빛 실이 두텁게 엉긴 고리. 원화 입가의 결을 따라 감는다
LI=[(250,227),(267,246),(285,264),(291,284),(284,308),(268,328),(254,352)];LO=[(250,205),(286,234),(311,264),(313,292),(301,318),(279,345),(256,372)]   # 앞 원화 입가의 안쪽·바깥쪽 선
def fib(c,H,W,hm,wm,r):   # 입 안쪽 끝은 그늘, 가운데는 원화의 옅은 결
    v=np.linspace(0,1,H)[:,None,None];return c*(.50+.60*np.clip(np.sin(np.clip(v*1.15,0,1)*pi),0,1))
wid_=lambda a:.70+1.15*math.sin(a)**2+(.25*math.sin(3*a+.8) if off_ else 0.);off_=1
def liprow(q,off,pull):return np.array([rim(a)*1.+nz((rim(a)-CV)*V(1,1,.25))*off*(wid_(a) if off>0 else 1.)-Z*pull for a in q])
nl=9;LR=[(-.030,.075),(-.006,.010),(.024,-.004),(.055,.020),(.085,.065),(.105,.130)]
LP=np.array([cat(np.array([liprow(th,o,p)[j] for o,p in LR]),np.linspace(0,5,nl)) for j in range(nu+1)]).transpose(1,0,2);LG=np.zeros((nl,nu+1,2))
for j,a in enumerate(th):
    k=[abs(math.degrees(a))/180*(len(LI)-1)];z3=lambda q:cat(np.c_[np.array(q,float),np.zeros(len(q))],k)[0][:2];LG[:,j]=z3(LI)+np.outer(np.linspace(.02,1.,nl),z3(LO)-z3(LI))
M.add(LP,base,art([(F,'all',LG,np.ones(LG.shape[:2]))],.92,.35,fn=fib),np.array([[nz(V(p[0],p[1]-.96,.55)) for p in r] for r in LP]),True,1.4,'lip')
# --- 목구멍: 어두운 남색으로 가라앉는다
inn=[liprow(th,-.024,.066),(RIM-CV)*.80+CV-Z*.10,(RIM-CV)*.58+CV-Z*.20,(RIM-CV)*.32+CV-Z*.26,(RIM-CV)*.001+CV-Z*.31];IP=np.stack([cat(np.array([r[j] for r in inn]),np.linspace(0,4,11)) for j in range(nu+1)],1)
def thr(o,H,W,hm,wm,r):v=np.linspace(0,1,H)[:,None,None];n=cv2.GaussianBlur(r.normal(size=(H,W)).astype(np.float32),(0,0),sigmaX=1.2,sigmaY=9);n=n/(n.std()+1e-6);return np.clip((np.array([20,20,27],np.float32)*np.clip(1-v*1.7,0,1)**1.3+np.array([2,2,4],np.float32))*(1+.22*n[...,None]),0,255)
M.add(IP,lambda p,i,j:base(p) if i<7 else {'body':1.},Paint('leg1',fn=thr,grain=0,ao=.2,top=0.),nz(V(0,.96,.7)-IP)+Z*.3,True,.8,'mouth')
# --- 누더기 천: 입가(각 큰 쪽)에서 뒤로 흐르는 띠. 몸 겉을 따라가다 끝이 떨어져 뒤로 흩날린다
C_={'k1':(S,[(388,196,7),(350,183,11),(305,181,15),(265,160,15),(236,146,11)]),'k2':(S,[(338,206,6),(306,212,13),(268,214,19),(234,236,21),(214,256,14)]),'k3':(S,[(366,332,4),(330,338,8),(288,354,11),(252,376,13),(222,390,7)]),'k4':(S,[(292,292,8),(262,312,14),(232,330,17),(204,348,12)]),'k5':(S,[(258,204,9),(226,212,12),(200,232,12),(172,240,8)]),
 'd1':(S,[(232,258,9),(190,262,14),(150,272,17),(118,292,13)]),'d2':(S,[(312,372,9),(268,392,13),(228,404,12),(196,420,9)]),'b1':(B,[(214,284,8),(218,310,16),(238,340,19),(262,366,8)]),'b2':(B,[(316,244,8),(332,268,13),(352,290,15),(372,316,8)]),'b3':(B,[(262,190,12),(236,198,14),(212,224,14),(192,262,12)]),
 'p1':(S,[(206,150,17),(212,164,20),(218,178,18),(226,190,9)]),'p2':(S,[(194,288,11),(182,302,14),(168,318,13),(152,332,6)]),'p3':(B,[(262,222,24),(256,240,25),(250,258,20),(236,278,8)]),'p4':(B,[(292,246,13),(286,270,20),(278,300,19),(272,316,14)]),'p5':(B,[(258,362,7),(268,380,13),(276,396,13),(282,412,6)]),'p6':(B,[(168,226,12),(156,242,14),(142,258,12),(128,270,7)])}
def cloth(nm,ph,a,L,wd,off,rel=1.4,sway=.0,prof=(.72,1.,1.,.92,.78,.52,.16),rag=.10,seed=0,nv=13,nu=6,strm=None,g=1.,wave=.02,tag='cloth',flow=-Z,lip=0.):
    """ph 뿌리 각(0 = 뒤 꼭지, 130 = 입가), a 둘레 각(0 = 위), L 길이, rel 이 자리(0~1)부터 몸에서 떨어져 뒤로 흐른다"""
    A,S0=C_[nm];r=np.random.default_rng(seed*1000+int(ph*7+a*3)+900);f0=r.uniform(0,6.3);ph=math.radians(ph);a=math.radians(a);P0=ell(ph,a,1+off) if not lip else rim(a)*1.+nz((rim(a)-CV)*V(1,1,.25))*(.075+off*.35)-Z*lip;p=P0.copy();pp=cat(np.array([P0]+[ell(math.radians(q),a+sway*.6*(i_+1)*(1 if f0>3.1 else -1),1+off+.02) for i_,q in enumerate((106,84,62,42,24))]),np.linspace(0,5,60)) if lip else None;pl_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pp,axis=0),axis=1))] if lip else None;C=[p.copy()];Nn=[nz((p-C0)/RD**2)];ds=L/(nv-1);t=np.linspace(0,1,nv);rad=V(math.sin(a),math.cos(a),0);strm=nz(V(rad[0]*.55,rad[1]*.42-.18,-1.) if strm is None else V(*strm));side=nz(np.cross(strm,rad+V(0,1e-3,0)))
    for i in range(1,nv):
        n=nz((p-C0)/RD**2);d=nz(flow-n*(flow@n)+1e-6*rad);sd=nz(np.cross(n,d));d=nz(d+sd*sway*math.cos(t[i]*4.2+f0));k=float(smooth((t[i]-rel+.12)/.34));d=nz(d*(1-k)+nz(strm+side*(.60*math.sin(t[i]*6.+f0))+rad*(.40*math.sin(t[i]*5.+f0*2)))*k);p=p+d*ds;q=(p-C0)/RD;m=np.linalg.norm(q);mn=1+off+.05*t[i]
        if m<mn and (not lip or p[2]<.26):p=C0+q/m*mn*RD
        if lip:p=np.array([np.interp(ds*i,pl_,pp[:,q_]) for q_ in range(3)])
        C.append(p.copy());Nn.append(nz(n*(1-k)+nz(rad*.8+Y*.4-strm*((rad*.8+Y*.4)@strm))*k))
    C=np.array(C);T_=nz(np.gradient(C,axis=0));w=np.interp(t,np.linspace(0,1,len(prof)),prof);u=np.linspace(-1,1,nu);cc,xx,wl,wr=band(S0,t*.98,200);P=np.zeros((nv,nu,3));G=np.zeros((nv,nu,2));e=np.stack([r.normal(size=nv),r.normal(size=nv)],1)*rag;e[0]=0;rg=r.uniform(0,rag*1.6,nu);rg[[0,-1]]*=.4
    for i in range(nv):
        n=nz(Nn[i]-T_[i]*(Nn[i]@T_[i]));s=nz(np.cross(n,T_[i]))
        for j in range(nu):
            v=u[j]*(1+(e[i,0] if j==0 else e[i,1] if j==nu-1 else 0));q=C[i]-T_[i]*(L*rg[j]*t[i]**4);P[i,j]=q+s*(wd*w[i]*v)-n*(wd*.32*w[i]*v*v)+n*(wave*math.sin(v*2.6+t[i]*7+f0)*t[i]);G[i,j]=cc[i]+xx[i]*(wr[i] if v>0 else wl[i])*max(w[i]/max(prof),.25)*v*.95
    N=np.array([[nz(Nn[i])]*nu for i in range(nv)])
    def sh(c,H,W,hm,wm,r_):   # 뿌리는 앞 천의 그늘에 잠기고, 결을 따라 긴 주름이 흐르며, 해진 가장자리만 밝다
        x=np.linspace(0,1,H)[:,None,None];y=np.linspace(-1,1,W)[None,:,None];q=tag=='paper';l=cv2.GaussianBlur(c,(0,0),max(2.,W*.05));c=l*.45+c*.55;f=np.sin(y*5.2+x*3.+f0)+.6*np.sin(y*9.5-x*4.+f0*2)
        e=np.clip((np.abs(y)-.80)/.16,0,1)+np.clip((x-.93)/.06,0,1);return c*((.42 if not q else .72)+(.62 if not q else .30)*np.clip(x/.46,0,1)**1.2)*(1+(.15 if not q else .03)*f)*(1-(.24 if not q else .05)*np.clip((x-.70)/.3,0,1))*(1+(.42 if not q else .10)*np.clip(e,0,1)*np.clip(x/.3,0,1))
    quad(M,G,P,wt,A,'all',N,g=g,ao=.45,thick=.010,tag=tag,dens=1.25,fn=sh)
TL=(.66,.96,1.,.86,.60,.34,.12,.03);PP=(.96,1.,1.,1.02,1.,.98,.84)
TW=(.80,1.,1.,.94,.74,.44,.18,.04)
# 등 뒤 꼭지: 위에서 아래로 덮는 천
DN=nz(V(0,-1.,-.12))
for i,(ph,a,nm,L,wd,off) in enumerate(((26,180,'d2',.52,.19,.0),(20,60,'b1',.56,.20,.02),(46,-24,'b3',.62,.20,.035),(50,34,'k4',.62,.20,.045))):cloth(nm,ph,a,L,wd,off,rel=1.02,prof=TW,rag=.13,seed=100+i,flow=DN,sway=.15)
# 뒤쪽부터 앞쪽으로 덮는다. 좌우는 조금씩 다르게
for i,(a,nm,L,wd) in enumerate(((-146,'d2',.56,.17),(-98,'d1',.62,.18),(-50,'k5',.58,.16),(10,'d1',.52,.17),(66,'k5',.62,.17),(116,'d1',.58,.18),(170,'d2',.54,.17))):cloth(nm,56,a,L,wd,.03,rel=.24,prof=TW,rag=.14,seed=i,sway=.18,wave=.04,g=1.05)   # 꼬리처럼 흩날리는 끝
for i,(a,nm,L,wd) in enumerate(((-172,'d2',.70,.19),(-124,'k4',.76,.20),(-74,'d1',.74,.20),(-26,'k2',.72,.20),(30,'k5',.74,.19),(82,'d1',.76,.20),(132,'k4',.74,.19))):cloth(nm,82,a,L,wd,.06,rel=.56,prof=TW,rag=.13,seed=20+i,sway=.20,wave=.04)
for i,(a,nm,L,wd) in enumerate(((-150,'k4',.72,.18),(-100,'k2',.76,.19),(-52,'k2',.80,.19),(0,'b3',.70,.19),(54,'k1',.80,.19),(102,'k2',.76,.19),(152,'d2',.74,.18))):cloth(nm,104,a,L,wd,.09,rel=.90,rag=.12,seed=40+i,sway=.22)
for i,(a,nm,L,wd) in enumerate(((180,'k3',.80,.17),(-142,'k3',.84,.18),(-106,'k4',.58,.13),(-70,'k5',.62,.15),(-26,'k1',1.08,.20),(18,'k1',1.02,.19),(60,'k2',.72,.17),(100,'k4',.56,.13),(140,'k3',.84,.18))):cloth(nm,122,a,L,wd,.12,rel=1.3,prof=(.95,1.05,1.,.95,.82,.55,.18),rag=.11,seed=60+i,sway=.10,g=1.06,lip=.05,nv=15)
# 종이 조각
for i,(ph,a,nm,L,wd,off) in enumerate(((78,-46,'p1',.32,.130,.125),(84,60,'p1',.28,.115,.125),(70,-98,'p2',.32,.105,.115),(60,-118,'p2',.28,.095,.095),(104,-86,'p6',.24,.085,.155),(72,106,'p6',.32,.11,.11),(104,102,'p2',.24,.085,.155))):cloth(nm,ph,a,L,wd,off,rel=1.4,prof=PP,rag=.09,seed=80+i,nv=9,nu=5,wave=.012,tag='paper',g=.98)
for i,(ph,a,nm,L,wd,off) in enumerate(((44,16,'p3',.38,.155,.10),(34,-40,'p4',.34,.125,.085),(24,176,'p5',.32,.090,.06))):cloth(nm,ph,a,L,wd,off,rel=1.4,prof=PP,rag=.09,seed=90+i,nv=9,nu=5,wave=.012,tag='paper',g=.98,flow=DN)
# --- 갈고리 혀: 쉴 때는 목구멍 속에 접혀 보이지 않는다
TP=[V(0,.93,-.46),V(0,.93,-.17),V(0,.92,.10),V(0,.92,.36),V(0,.95,.60),V(0,1.03,.78),V(0,1.13,.80),V(0,1.16,.70)]
limb(M,TP,{'S':(T,'all',[(330,284,8),(352,276,10),(376,268,12),(400,262,13),(420,262,13),(437,254,9),(442,240,6),(430,230,4)])},lambda p,i,j:ramp(p[2] if p[1]<1.08 else .9,[(-.1,'tg'),(.30,'tg'),(.44,'tg2'),(.62,'tg2'),(.76,'tg3'),(2,'tg3')]),front=X,nu=10,nv=18,wide=[.075,.080,.085,.078,.068,.050,.034,.008],deep=[.055,.060,.064,.060,.052,.040,.026,.007],g=1.25,tag='tongue',cap=(0,.01),dens=1.4)
if __name__=='__main__':print(M.tris(),len(M.parts))
