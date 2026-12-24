"""R1793 보랏빛 알집지기 — 2D 원화(r1395/049) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 기준 그림 200 화소.
알집·등딱지·몸통은 원화를 세 방향에서 투영하고, 다리는 원화의 마디 가시 윤곽을 재어 관의 폭으로 쓴다. 투명 판은 쓰지 않는다."""
from lib import *
from swt import SW,WID,S as AS,F as AF,B as AB
from proj import View,orth,fit,texpos
rs=np.random.RandomState(1793);R=Rig();M=Model();A_=R.add
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.52,.10),V(0,.52,.30),'root');A_('head',V(0,.58,.24),V(0,.58,.79),'hips');A_('abd',V(0,.62,.02),V(0,.74,-.32),'hips');A_('abd1',V(0,.74,-.36),V(0,.74,-.76),'abd')
for s,k in (('R',-1),('L',1)):A_('fang'+s,V(k*.068,.575,.735),V(k*.03,.37,.815),'head')
LG={1:(V(.18,.475,.45),V(.53,.815,.53),V(.79,.490,.69),V(.92,0,.81)),2:(V(.20,.475,.20),V(.60,.835,.14),V(.88,.51,.16),V(1.02,0,.18)),3:(V(.20,.465,.02),V(.60,.820,-.20),V(.88,.51,-.33),V(1.00,0,-.43)),4:(V(.16,.455,-.12),V(.42,.780,-.56),V(.59,.47,-.82),V(.68,0,-1.01))}
SX={'R':-1,'L':1};MR=lambda p,s:p*V(SX[s],1,1)
for i in LG:
    for s in 'RL':
        h,k,m,t=[MR(p,s) for p in LG[i]];A_(f'fem{i}{s}',h,k,'hips');A_(f'tib{i}{s}',k,m,f'fem{i}{s}');A_(f'toe{i}{s}',m,t,f'tib{i}{s}')
# ================= 원화에서 부위 오리기 =================
VW={'S':View(AS,-60,5,True),'F':View(AF,0,18),'B':View(AB,180,18)};VS,VF,VB=VW['S'],VW['F'],VW['B'];VSA=View(AS,-86,5,True);VA={'S':VSA,'F':VF,'B':VB}      # 알집은 공이라 옆 그림을 바로 옆에 붙인다
EL=lambda x,y,r,n=40:[(x+r*math.cos(a),y+r*math.sin(a)) for a in np.linspace(0,2*np.pi,n)[:-1]]
f_head=[(200,337),(201,312),(226,300),(252,291),(284,300),(303,314),(307,336),(286,356),(262,363),(245,364),(222,356)];s_head=[(246,371),(262,345),(279,342),(292,332),(315,337),(340,350),(359,370),(359,387),(330,388),(290,384),(262,378)]
VF.lay('abd',[EL(243.5,277,90)],[f_head,[(60,290),(140,280),(157,296),(172,302),(212,335),(200,395),(60,490)],[(300,345),(318,320),(332,268),(360,268),(445,350),(445,490),(300,490)]],box=(156,331,189,364))
VSA.lay('abd',[EL(211.5,330,95)],[s_head,[(225,338),(262,330),(275,345),(262,372),(228,360)],[(60,350),(110,352),(145,343),(180,372),(215,362),(240,392),(240,490),(60,490)],[(185,372),(360,372),(360,440),(180,440)]],box=(118,305,237,424))
VB.lay('abd',[EL(269,276,88)],[[(80,250),(166,255),(184,290),(200,310),(238,366),(240,490),(80,490)],[(430,250),(372,262),(353,300),(340,309),(298,365),(296,490),(430,490)]],box=(184,354,189,361))
VF.lay('head',[f_head]);VS.lay('head',[s_head])
VF.lay('under',[[(180,350),(225,358),(236,362),(230,395),(276,395),(276,362),(290,358),(322,350),(306,388),(250,392),(190,384)]],[[(236,360),(274,360),(272,405),(236,405)]]);VS.lay('under',[[(250,385),(330,389),(350,396),(350,412),(300,432),(262,424),(250,405)]]);VB.lay('under',[[(232,345),(300,345),(300,388),(232,388)]])
# ================= 알집 =================
C=V(0,.850,-.375);RD=V(.480,.478,.500)
TA={}
for v,b in (('S',(118,305,237,424)),('F',(156,331,189,364)),('B',(184,354,189,361))):
    x0,x1,y0,y1=VA[v].L['abd'][1];VW_=VA[v];rx=math.sqrt(((RD*VW_.r)**2).sum());ry=math.sqrt(((RD*VW_.u)**2).sum());cx,cy=C@VW_.r,-(C@VW_.u);kx=(x1-x0)/2/rx*.985;ky=(y1-y0)/2/ry*.985;TA[v]=(kx,(x0+x1)/2-kx*cx,ky,(y0+y1)/2-ky*cy)
from proj import at as at_
def art(p,n,name,T,VW,pw=3.):
    s=c=0
    for v,(a,b,d,e) in T.items():x,y,w=VW[v].flat(p,n);k=np.clip(w,0,1)[...,None]**pw+2e-3;c=c+k*at_(VW[v].L[name][0],x*a+b,y*d+e);s=s+k
    return c/s
nv,nu=27,42;th=np.linspace(0,np.pi,nv);ph=np.linspace(-np.pi,np.pi,nu+1);D=np.stack([np.outer(np.sin(th),np.sin(ph)),np.outer(np.cos(th),np.ones(nu+1)),np.outer(np.sin(th),np.cos(ph))],-1);N0=nz(D/RD);P=C+D*RD
col=art(P[None].reshape(nv,nu+1,3),N0,'abd',TA,VA);pur=np.clip(((col[...,0]+col[...,2])/2-col[...,1]-14)/26,0,1);pur=cv2.GaussianBlur(pur.astype(np.float32),(0,0),.8);lum_=cv2.GaussianBlur((col@np.array([.3,.59,.11])).astype(np.float32),(0,0),.8)
d=.012*pur+(lum_-95)/95*.012
for i in range(3,nv-6):
    for j in range(nu):
        if i%2==0 and (j+(i//2)%2*2)%3==0 and pur[i,j]<.35:d[i,j]+=(.022+.030*rs.rand())*(1-pur[i,j])      # 갑각 가장자리 가시
d[:,-1]=d[:,0];d[0]=d[0].mean();d[-1]=d[-1].mean();P=P+N0*d[...,None]
W_ab=lambda p,i,j:ramp(-p[2],[(.18,'abd'),(.62,'abd1')])
M.add(P,W_ab,Paint('leg1'),N0,True,1.7,'abd',nb=.55);M.parts[-1]['paint']=orth(M.parts[-1],VA,'abd',TA,ao=.26,top=.25,g=1.06)
# ================= 머리 등딱지 =================
HZ=[.03,.11,.23,.335,.445,.570,.670,.752,.800];HY=[.795,.800,.785,.765,.735,.690,.645,.605,.570];HW=[.10,.19,.262,.295,.300,.262,.205,.140,.060]
nv,nu=17,11;P=np.zeros((nv,nu,3));O=np.zeros_like(P);zz=np.linspace(HZ[0],HZ[-1],nv)
for i,z in enumerate(zz):
    y,w=np.interp(z,HZ,HY),np.interp(z,HZ,HW);st=.030*(((z-.03)/.193)%1.)          # 기와처럼 겹친 판 네 줄
    for j,u in enumerate(np.linspace(-1,1,nu)):
        e=abs(u);jag=(.062 if i%2==0 else -.012) if e>.99 else 0;x=u*(w+jag);P[i,j]=V(x,y-.36*w*e**2.2-(.030 if e>.99 else 0)+st*(1-e*.6),z+(.020 if e>.99 and i%2==0 else 0));O[i,j]=nz(V(u*.9,1,.45))
i0=len(M.parts);M.add(P,{'head':1.},Paint('leg1'),O,False,1.55,'shell',nb=.35)
# 등딱지 밑의 머리 몸
loft(M,[(V(0,.585,.825),.004,.004,X,Y),(V(0,.590,.800),.075,.050,X,Y),(V(0,.60,.735),.120,.070,X,Y),(V(0,.615,.59),.175,.085,X,Y),(V(0,.62,.40),.20,.10,X,Y),(V(0,.62,.14),.16,.10,X,Y)],{'head':1.},Paint('leg1'),nu=12,nv=11,tag='skull',dens=.9)
T=fit(M.parts[i0:i0+1],VW,'head')
for p in M.parts[i0:]:p['paint']=orth(p,VW,'head',T,ao=.55,top=.3,g=1.30 if p['tag']=='shell' else .85)
# 눈 여덟: 이마 앞 가장자리를 따라
for s,k in (('R',-1),('L',1)):
    for x,z,r in ((.028,.765,.027),(.070,.738,.030),(.114,.692,.028),(.156,.636,.023)):
        y=np.interp(z,HZ,HY)-.36*np.interp(z,HZ,HW)*(x/np.interp(z,HZ,HW))**2.2+.012;c=V(k*x,y,z);a=np.linspace(0,np.pi,5);b=np.linspace(0,2*np.pi,7);n=nz(V(k*x*2.2,.55,1.));E1=nz(np.cross(Y,n));E2=np.cross(n,E1)
        Q=np.array([[c+r*(math.cos(t)*n+math.sin(t)*(math.cos(q)*E1+math.sin(q)*E2)) for q in b] for t in a]);M.add(Q,{'head':1.},Paint('eye',fn=lambda o,H,W,hm,wm,rr:np.stack([np.interp(np.linspace(0,1,H),[0,.22,.5,1],c_) for c_ in ((236,176,70,30),(200,84,22,10),(255,236,120,50))],-1)[:,None].repeat(W,1).astype(np.float32),grain=0,ao=.1,top=0),Q-c,True,1.6,'eye')
# 송곳니와 아래턱
for s,k in (('R',-1),('L',1)):
    pts=[V(k*.070,.600,.720),V(k*.082,.560,.775),V(k*.080,.480,.825),V(k*.052,.405,.835),V(k*.026,.355,.815)];tube(M,pts,[.036,.046,.042,.026,.004],{'fang'+s:1.} if 0 else (lambda t,s=s:{'fang'+s:1.}),Paint('fang',len_=.26,wid=.09,around=1,grain=0,ao=.45,top=.15,gain=.95),nu=8,nv=10,up=Z,tag='fang',dens=1.5)
tube(M,[V(0,.600,.790),V(0,.550,.825),V(0,.505,.825)],[.030,.022,.003],lambda t:{'head':1.},Paint('fang',len_=.2,wid=.06,around=1,grain=0,ao=.4),nu=6,nv=5,up=Z,tag='beak')
# ================= 몸통과 배 밑 가시 =================
i0=len(M.parts);loft(M,[(V(0,.545,.690),.06,.045,X,Y),(V(0,.525,.60),.150,.095,X,Y),(V(0,.505,.38),.205,.135,X,Y),(V(0,.495,.12),.225,.150,X,Y),(V(0,.490,-.10),.215,.150,X,Y),(V(0,.480,-.28),.15,.12,X,Y),(V(0,.48,-.40),.05,.05,X,Y)],lambda t:{'hips':1.},Paint('leg1'),nu=16,nv=15,disp=lambda t,v:1+.05*np.sin(t*5+v*9)+.03*np.sin(t*11),tag='body',dens=1.)
T=fit(M.parts[i0:],VW,'under')
for p in M.parts[i0:]:p['paint']=orth(p,VW,'under',T,ao=.55,top=.3,g=1.55)
for i,(x,z,l) in enumerate([(k*x,z,l) for k in (-1,1) for x,z,l in ((.10,.52,.085),(.165,.42,.10),(.195,.25,.09),(.19,.06,.10),(.165,-.14,.10),(.09,-.30,.09))]+[(0,-.36,.10),(0,.10,.07)]):
    y=.40 if abs(z)<.35 else .43;tube(M,[V(x*.92,y+.05,z),V(x,y,z),V(x*1.08,y-l,z+.012)],[.034,.026,.003],lambda t:{'hips':1.},Paint(['leg1','leg4'][i%2],len_=.4,wid=.1,around=1,grain=.05,ao=.8,gain=.8),nu=5,nv=4,tag='spike')
# ================= 다리 =================
def seg(name,ctrl,W,up,nv,nu,tag,rk=1.,flat=.92,dens=1.5,gain=1.,vd=None,mir=False):
    """원화의 좌우 윤곽을 그대로 폭으로 쓰는 관. up = 보이는 바깥쪽(원화 그림의 한가운데)"""
    el,er,_=WID[name];el,er=(er,el) if mir else (el,er);t=np.linspace(0,1,nv);path=cat(np.asarray(ctrl,float),t*(len(ctrl)-1));l=np.interp(t,np.linspace(0,1,len(el)),el)*rk;r=np.interp(t,np.linspace(0,1,len(er)),er)*rk;l[-1]=r[-1]=.004
    Tn=nz(np.gradient(path,axis=0));th=np.linspace(0,2*np.pi,nu+1);P=np.zeros((nv,nu+1,3));O=np.zeros_like(P)
    for i in range(nv):
        a=nz(np.cross(Tn[i],up));b=np.cross(a,Tn[i]);c,s_=np.cos(th),np.sin(th);w=np.where(c>0,r[i],l[i]);h=(l[i]+r[i])/2*flat;o=np.outer(c*w,a)+np.outer(s_*h,b);P[i]=path[i]+o;O[i]=o+1e-6*b
    P[:,-1]=P[:,0];Wl=[[W(x)]*(nu+1) for x in t];c0=SW[name].astype(np.float32);c0=c0[:,::-1] if mir else c0
    def f(o,H,W_,hm,wm,rr):
        u=(np.arange(W_)+.5)/W_;u=np.where(u<.5,1-2*u,2*u-1);v=(np.arange(H)+.5)/H;im=c0 if c0.shape[0]<=H*1.3 else cv2.GaussianBlur(c0,(0,0),c0.shape[0]/H*.4);q=cv2.remap(im,np.tile((u*(c0.shape[1]-1))[None],(H,1)).astype(np.float32),np.tile((v*(c0.shape[0]-1))[:,None],(1,W_)).astype(np.float32),cv2.INTER_LINEAR)
        back=((np.arange(W_)+.5)/W_>.5);k=np.where(back,.62,1.)[None,:,None];k=k*(1 if vd is None else np.interp(v,np.linspace(0,1,len(vd)),vd)[:,None,None]);return q*k*gain
    M.add(P,Wl,Paint('leg1',fn=f,grain=0,ao=.45,top=.55),O,True,dens,tag)
NAMES={(1,'R'):('leg1','fem1',0),(1,'L'):('leg1b','fem1',1),(2,'R'):('leg2b','fem2',0),(2,'L'):('leg2','fem2',1),(3,'R'):('leg3b','fem2',0),(3,'L'):('leg3b','fem2',1),(4,'R'):('leg4b','fem4',1),(4,'L'):('leg4','fem4',0)}
for (i,s),(tb,fm,mi) in NAMES.items():
    h,k,m,t=[MR(p,s) for p in LG[i]];o=nz(V(h[0]*.0+(k-h)[0],0,(k-h)[2]));fe,ti,to=f'fem{i}{s}',f'tib{i}{s}',f'toe{i}{s}'
    seg(fm,[h-(k-h)*.22,h*.5+k*.5+V(0,.020,0),k+V(0,.004,0)+(k-h)*.02],lambda v:ramp(v,[(.10,'hips'),(.30,fe),(.80,fe),(1.,ti)]),nz(Y-o*.35),7,8,'femur',1.15,1.0,1.1,1.45,None,bool(mi))
    seg(tb,[k+(k-h)*.10+V(0,.004,0),k*.42+m*.58+o*.075+V(0,.065,0),m+o*.040,m*.45+t*.55+o*.034,t],lambda v:ramp(v,[(.02,fe),(.13,ti),(.42,ti),(.58,to)]),nz(o+Y*.55),23,8,'tibia',1.22,.95,1.45,1.12)
if __name__=='__main__':print(M.tris(),len(M.parts))
