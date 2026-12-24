"""R1794 기억 운반거미 — 2D 원화(r1452/03) 그대로의 입체. 앞 +Z, 오른쪽 -X. 1 m = 원화 200 화소.
알 무더기는 원화를 세 방향에서 투영하고 밝은 알이 불룩 나오게 하며, 그 바깥의 뼈 새장은 진짜 갈비 여섯으로 짓는다(위쪽은 비어 있어 속이 보임). 다리는 원화의 마디 윤곽 폭을 그대로 쓴다. 투명 판은 쓰지 않는다."""
from lib import *
from swt import SW,WID,S as AS,F as AF,B as AB
from proj import View,orth,fit,texpos,at as at_
rs=np.random.RandomState(1794);R=Rig();M=Model();A_=R.add
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('hips',V(0,.49,.02),V(0,.49,.20),'root');A_('head',V(0,.52,.20),V(0,.48,.62),'hips');A_('abd',V(0,.56,-.05),V(0,1.02,-.07),'hips');A_('abd1',V(0,1.06,-.07),V(0,1.65,-.08),'abd')
for s,k in (('R',-1),('L',1)):A_('fang'+s,V(k*.080,.48,.545),V(k*.02,.29,.635),'head')
LG={1:(V(.11,.49,.20),V(.325,.655,.36),V(.465,.36,.54),V(.53,0,.70)),2:(V(.13,.51,.13),V(.39,.78,.20),V(.58,.46,.29),V(.67,0,.36)),3:(V(.13,.51,.0),V(.41,.86,-.16),V(.61,.52,-.28),V(.72,0,-.37)),4:(V(.10,.50,-.12),V(.31,.72,-.42),V(.45,.42,-.62),V(.55,0,-.78))}
SX={'R':-1,'L':1};MR=lambda p,s:p*V(SX[s],1,1)
for i in LG:
    for s in 'RL':
        h,k,m,t=[MR(p,s) for p in LG[i]];A_(f'fem{i}{s}',h,k,'hips');A_(f'tib{i}{s}',k,m,f'fem{i}{s}');A_(f'toe{i}{s}',m,t,f'tib{i}{s}')
# ================= 원화에서 부위 오리기 =================
VW={'S':View(AS,-60,5,True),'F':View(AF,0,18),'B':View(AB,180,18)};VS,VF,VB=VW['S'],VW['F'],VW['B'];VSA=View(AS,-88,8,True);VA={'S':VSA,'F':VF,'B':VB}
VF.lay('egg',[[(262,170),(285,178),(292,205),(304,220),(309,250),(308,290),(301,312),(285,338),(262,347),(238,337),(221,316),(214,290),(213,245),(221,221),(242,214),(244,190)]],box=(214,308,172,346))
VSA.lay('egg',[[(245,177),(262,178),(271,200),(272,222),(290,232),(298,262),(297,310),(286,337),(268,354),(240,354),(214,337),(199,300),(184,268),(182,235),(199,221),(217,214),(222,193)]],box=(184,297,179,353))
VB.lay('egg',[[(253,168),(276,178),(281,205),(296,214),(303,240),(302,310),(290,332),(258,340),(225,340),(206,320),(199,260),(201,235),(214,217),(229,204),(234,180)]],box=(200,302,170,340))
VF.lay('head',[[(240,364),(246,348),(263,341),(281,349),(289,368),(286,388),(271,397),(255,397),(242,386)]]);VS.lay('head',[[(271,362),(277,343),(290,338),(303,346),(322,362),(336,376),(334,389),(316,394),(296,386),(275,374)]]);VB.lay('head',[[(236,350),(243,334),(257,326),(274,334),(284,352),(276,366),(243,366)]])
VF.lay('under',[[(226,338),(246,352),(243,378),(232,372),(221,352)]]);VS.lay('under',[[(203,333),(235,350),(270,356),(276,380),(258,386),(235,379),(212,362)]]);VB.lay('under',[[(228,362),(238,335),(257,327),(278,336),(291,358),(276,374),(240,374)]])
# ================= 알 무더기 =================
C=V(0,0,-.07);YR=[0.55, 0.58, 0.646, 0.742, 0.886, 1.042, 1.15, 1.234, 1.306, 1.402, 1.498, 1.57, 1.6];RX=[.010,.110,.195,.232,.240,.238,.226,.186,.152,.140,.112,.062,.002]
nv,nu=36,44;yy=np.interp(np.linspace(0,1,nv)**.97,np.linspace(0,1,nv),np.linspace(YR[-1],YR[0],nv));rx=np.interp(yy,YR,RX);rx=np.convolve(np.pad(rx,1,'edge'),[.2,.6,.2],'valid');rx[0]=rx[-1]=.002;ph=np.linspace(-np.pi,np.pi,nu+1);SZ=1.17
P=np.stack([np.outer(rx,np.sin(ph)),np.outer(yy,np.ones(nu+1)),np.outer(rx*SZ,np.cos(ph))],-1)+C;sl=np.gradient(rx,yy);N0=nz(np.stack([np.outer(np.ones(nv),np.sin(ph)*SZ),np.outer(-sl*SZ,np.ones(nu+1)),np.outer(np.ones(nv),np.cos(ph))],-1));N0[0]=Y;N0[-1]=-Y
Q=[dict(P=P,N=N0)];TA=fit(Q,VA,'egg',0)
s=c=0
for v,(a,b,d,e) in TA.items():x,y,w=VA[v].flat(P,N0);k=np.clip(w,0,1)[...,None]**8+2e-3;c=c+k*at_(VA[v].L['egg'][0],x*a+b,y*d+e);s=s+k
lum_=cv2.GaussianBlur(((c/s)@np.array([.3,.59,.11])).astype(np.float32),(0,0),.75,borderType=cv2.BORDER_REPLICATE);d=np.clip((lum_-120)/80,-1.3,1.)*.032
d[:,-1]=d[:,0];d[0]=d[0].mean();d[-1]=d[-1].mean();P=P+N0*V(1,.4,1)*d[...,None]
W_ab=lambda y:ramp(y,[(.60,'abd'),(.98,'abd'),(1.30,'abd1')])
M.add(P,lambda p,i,j:W_ab(p[1]),Paint('leg1'),N0,True,1.8,'egg',nb=.62);M.parts[-1]['paint']=orth(M.parts[-1],VA,'egg',TA,ao=.50,top=.22,g=1.,pw=8.,fn=lambda c,q,n,H,W:np.clip((c-140)*1.30+146,10,252)*np.array([.995,1.,.985],np.float32))
# ================= 뼈 새장: 갈비 여섯 + 꼭대기 가시 =================
CY=[0.592, 0.73, 0.946, 1.138, 1.306, 1.45, 1.57, 1.66];CR=[.160,.248,.276,.274,.244,.180,.104,.030]
for q in range(6):
    a=math.radians(30+60*q);u=V(math.sin(a),0,math.cos(a)*1.14);t=np.linspace(0,1,8);wob=[0,.006,-.006,.010,-.004,.008,-.004,0];side=V(math.cos(a),0,-math.sin(a))
    yy=np.linspace(CY[0],CY[-1],15);bow=[math.radians(27)*math.sin(3*math.pi*k/14)*(1 if q%2 else -1) for k in range(15)]   # 이웃한 갈비끼리 다가갔다 멀어져 마름모 그물이 된다
    pts=[C+V(math.sin(a+b)*r,y,math.cos(a+b)*r*1.14) for y,r,b in zip(yy,np.interp(yy,CY,CR),bow)];cr=lambda v:.0135+.0085*max(0,1-abs(((v*5.2+.13*q)%1)-.5)*7)+.004*(1-v)      # 마디마다 굵은 혹
    nn=33;path=cat(np.array(pts),np.linspace(0,14,nn));tube(M,list(path),[cr(v) for v in np.linspace(0,1,nn-1)]+[.007],lambda v,L=path:W_ab(np.interp(v,np.linspace(0,1,nn),L[:,1])),Paint('rib',len_=.95,wid=.09,around=1,grain=.05,ao=.35,top=.45,gain=1.42),nu=6,nv=nn,up=u,tag='rib',dens=1.2)
    for f in (.46,.83):   # 바깥 가시
        i=int(round(f*(nn-1)))+(q%2);p=path[i];o=nz((p-C)*V(1,0,1)+V(0,.12,0));w=W_ab(p[1]);tube(M,[p-o*.004,p+o*.014,p+o*.030],[.015,.010,.002],lambda v,w=w:w,Paint('rib',len_=.3,wid=.06,around=1,grain=0,ao=.2,top=.5,gain=1.15),nu=5,nv=4,up=side,tag='thorn')
tube(M,[C+V(0,1.618,0),C+V(0,1.6680000000000001,0),C+V(.008,1.738,0)],[.040,.026,.002],lambda v:{'abd1':1.},Paint('rib',len_=.3,wid=.1,around=1,grain=0,ao=.25,top=.5,gain=1.2),nu=7,nv=6,up=Z,tag='tip')
# ================= 머리 등딱지 =================
HZ=[.14,.23,.33,.43,.53,.60,.635];HY=[.575,.605,.605,.580,.535,.485,.450];HW=[.070,.118,.138,.136,.114,.078,.032]
nv,nu=15,9;P=np.zeros((nv,nu,3));O=np.zeros_like(P);zz=np.linspace(HZ[0],HZ[-1],nv)
for i,z in enumerate(zz):
    y,w=np.interp(z,HZ,HY),np.interp(z,HZ,HW);st=.020*(((z-.14)/.10)%1.)
    for j,u in enumerate(np.linspace(-1,1,nu)):
        e=abs(u);jag=(.030 if i%2==0 else -.006) if e>.99 else 0;x=u*(w+jag);P[i,j]=V(x,y-.55*w*e**2.2-(.014 if e>.99 else 0)+st*(1-e*.6),z+(.012 if e>.99 and i%2==0 else 0));O[i,j]=nz(V(u*.9,1,.45))
i0=len(M.parts);M.add(P,{'head':1.},Paint('leg1'),O,False,1.7,'shell',nb=.35)
loft(M,[(V(0,.455,.650),.004,.004,X,Y),(V(0,.460,.625),.050,.034,X,Y),(V(0,.482,.56),.090,.056,X,Y),(V(0,.500,.42),.118,.072,X,Y),(V(0,.505,.26),.112,.078,X,Y),(V(0,.50,.12),.09,.075,X,Y)],{'head':1.},Paint('leg1'),nu=12,nv=10,tag='skull',dens=1.)
T=fit(M.parts[i0:i0+1],VW,'head')
for p in M.parts[i0:]:p['paint']=orth(p,VW,'head',T,ao=.5,top=.35,g=1.45 if p['tag']=='shell' else .95)
for k in (-1,1):
    for x,z,r in ((.028,.600,.0135),(.066,.565,.0145),(.102,.508,.0125)):
        y=np.interp(z,HZ,HY)-.55*np.interp(z,HZ,HW)*(x/np.interp(z,HZ,HW))**2.2+.007;c=V(k*x,y,z);a=np.linspace(0,np.pi,5);b=np.linspace(0,2*np.pi,7);n=nz(V(k*x*4,.55,1.));E1=nz(np.cross(Y,n));E2=np.cross(n,E1)
        Q=np.array([[c+r*(math.cos(t)*n+math.sin(t)*(math.cos(q)*E1+math.sin(q)*E2)) for q in b] for t in a]);M.add(Q,{'head':1.},Paint('fang',fn=lambda o,H,W,hm,wm,rr:np.stack([np.interp(np.linspace(0,1,H),[0,.25,.55,1],c_) for c_ in ((250,196,96,30),(246,184,84,26),(240,172,82,28))],-1)[:,None].repeat(W,1).astype(np.float32),grain=0,ao=.1,top=0),Q-c,True,1.6,'eye')
for s,k in (('R',-1),('L',1)):
    pts=[V(k*.074,.500,.530),V(k*.092,.465,.585),V(k*.094,.390,.635),V(k*.060,.320,.650),V(k*.019,.283,.632)];tube(M,pts,[.026,.032,.029,.018,.002],(lambda t,s=s:{'fang'+s:1.}),Paint('fang',len_=.24,wid=.09,around=1,grain=0,ao=.4,top=.25,gain=1.35),nu=8,nv=10,up=Z,tag='fang',dens=1.5)
    tube(M,[V(k*.032,.468,.615),V(k*.036,.415,.650),V(k*.015,.364,.654)],[.017,.014,.002],lambda t:{'head':1.},Paint('fang',len_=.2,wid=.06,around=1,grain=0,ao=.4,gain=1.1),nu=6,nv=5,up=Z,tag='beak')
# ================= 몸통, 배 밑 가시, 알집을 붙든 힘줄 =================
i0=len(M.parts);loft(M,[(V(0,.485,.36),.05,.04,X,Y),(V(0,.480,.28),.105,.070,X,Y),(V(0,.475,.14),.140,.095,X,Y),(V(0,.475,-.02),.150,.105,X,Y),(V(0,.480,-.18),.130,.095,X,Y),(V(0,.485,-.30),.085,.065,X,Y),(V(0,.49,-.37),.02,.02,X,Y)],lambda t:{'hips':1.},Paint('leg1'),nu=14,nv=13,disp=lambda t,v:1+.06*np.sin(t*5+v*9)+.03*np.sin(t*11),tag='body',dens=1.)
T=fit(M.parts[i0:],VW,'under')
for p in M.parts[i0:]:p['paint']=orth(p,VW,'under',T,ao=.5,top=.35,g=1.5)
for i,(x,z,l) in enumerate([(k*x,z,l) for k in (-1,1) for x,z,l in ((.085,.27,.06),(.125,.12,.07),(.125,-.05,.07),(.09,-.21,.07))]+[(0,-.33,.08),(0,.05,.06)]):
    y=.405;tube(M,[V(x*.9,y+.05,z),V(x,y,z),V(x*1.10,y-l,z+.01)],[.026,.019,.002],lambda t:{'hips':1.},Paint(['leg1','leg4'][i%2],len_=.4,wid=.1,around=1,grain=.05,ao=.7,gain=.95),nu=5,nv=4,tag='spike')
for q in range(9):
    a=math.radians(20+40*q);u=V(math.sin(a),0,math.cos(a)*1.17);p0=V(math.sin(a)*.118,.515,-.02+math.cos(a)*.19);p2=C+u*.218+V(0,.70,0);p1=(p0+p2)/2+u*.030;tube(M,[p0,p1,p2,C+u*.225+V(0,.76,0)],[.019,.014,.012,.004],lambda v:ramp(v,[(.05,'hips'),(.55,'abd')]),Paint('fem2',len_=.45,wid=.09,around=1,grain=.05,ao=.5,top=.3,gain=1.35),nu=5,nv=9,up=u,tag='sinew')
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
NAMES={(1,'R'):('leg1','fem1',0),(1,'L'):('leg1b','fem1',1),(2,'R'):('leg2','fem2',0),(2,'L'):('leg2','fem2',1),(3,'R'):('leg3','fem3',0),(3,'L'):('leg3','fem3',1),(4,'R'):('leg4','fem4',1),(4,'L'):('leg4','fem4',0)}
for (i,s),(tb,fm,mi) in NAMES.items():
    h,k,m,t=[MR(p,s) for p in LG[i]];o=nz(V((k-h)[0],0,(k-h)[2]));fe,ti,to=f'fem{i}{s}',f'tib{i}{s}',f'toe{i}{s}'
    seg(fm,[h-(k-h)*.22,h*.5+k*.5+V(0,.018,0),k+V(0,.004,0)+(k-h)*.02],lambda v:ramp(v,[(.10,'hips'),(.30,fe),(.80,fe),(1.,ti)]),nz(Y-o*.35),7,8,'femur',.98,1.0,1.1,1.55,None,bool(mi))
    seg(tb,[k+(k-h)*.09+V(0,.022,0),k*.42+m*.58+o*.050+V(0,.050,0),m+o*.034,m*.45+t*.55+o*.030,t],lambda v:ramp(v,[(.02,fe),(.13,ti),(.42,ti),(.58,to)]),nz(o+Y*.55),25,8,'tibia',1.02,.95,1.45,1.22)
if __name__=='__main__':print(M.tris(),len(M.parts))
