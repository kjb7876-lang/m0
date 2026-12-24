"""R1792 재 나방 — 2D 원화(R1395 048)의 네 방향 그림에서 날개 윤곽을 그대로 떠 두께 있는 잎 날개로 세우고,
몸통·머리·더듬이 잎은 원화의 앞·옆·뒤 그림을 면 방향에 따라 이어 칠한다. 단위 1 = 1m, 앞 +Z, 원화 150화소 = 1m."""
import os,sys,math
ROOT=os.environ.get('M0') or os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));sys.path.insert(0,ROOT+'/r96/tools/r1590')
import numpy as np,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
from scipy.interpolate import RBFInterpolator
from kit import Rig,cat
import bpy;from mathutils.geometry import delaunay_2d_cdt;from mathutils import Vector
V=lambda *a:np.array(a,float)
def nz(v,ax=-1):v=np.asarray(v,float);return v/(np.linalg.norm(v,axis=ax,keepdims=True)+1e-12)
def sm(x,a,b):t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
PX=150.;CX=256.;CZ=270.;GY=488.
def W3(x,y,z):return np.stack(np.broadcast_arrays((np.asarray(x,float)-CX)/PX,(GY-np.asarray(y,float))/PX,(np.asarray(z,float)-CZ)/PX),-1).astype(float)   # 앞그림 x, 앞그림 y, 옆그림 x
class Pic:
    def __init__(s,p):
        a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32);s.al=a[...,3];i=edt(s.al<225,return_distances=False,return_indices=True);s.rgb=a[...,:3][i[0],i[1]]
        s.K=4;s.big=cv2.resize(s.rgb,None,fx=4,fy=4,interpolation=cv2.INTER_LANCZOS4);s.big=np.clip(s.big+(s.big-cv2.GaussianBlur(s.big,(0,0),2.4))*.55,0,255)
    def at(s,x,y):return cv2.remap(s.big,((np.asarray(x)+.5)*4-.5).astype(np.float32),((np.asarray(y)+.5)*4-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
D=os.environ.get('REF') or ROOT+'/r96/tools/r1792/ref';PF,PS,PB=(Pic(f'{D}/{n}.png') for n in ('front','side','back'))
R=Rig();A_=R.add
class Parts:
    def __init__(s):s.L=[]
    def add(s,P,N,F,UV,tex,W,tag):s.L.append(dict(P=np.asarray(P,float),N=nz(N),F=np.asarray(F,int),UV=np.asarray(UV,float),tex=tex,W=W,tag=tag))
M=Parts()
# ================= 뼈대 =================
A_('root',V(0,0,0),V(0,.1,0));A_('body',W3(256,318,286),W3(256,300,300),'root');A_('head',W3(256,306,296),W3(256,316,334),'body')
A_('ab0',W3(256,332,284),W3(256,365,271),'body');A_('ab1',W3(256,368,271),W3(256,405,274),'ab0');A_('ab2',W3(256,408,274),W3(256,452,270),'ab1')
ZU=lambda x:np.interp(CX-np.asarray(x,float),[8,20,45,82,113,120],[296,287,257,204,176,170])   # 날개: 앞에서 본 폭 → 옆에서 본 깊이
for s,k in (('R',-1),('L',1)):
    f=lambda x,y:W3(CX+k*(CX-x),y,ZU(x))
    A_('wu'+s+'0',f(238,297),f(205,262),'body');A_('wu'+s+'1',f(198,256),f(160,240),'wu'+s+'0');A_('wl'+s+'0',f(236,304),f(196,310),'body');A_('wl'+s+'1',f(190,310),f(150,310),'wl'+s+'0')
    A_('an'+s+'0',W3(CX+k*2,303,325),W3(CX+k*13,260,291),'head');A_('an'+s+'1',W3(CX+k*15,254,289),W3(CX+k*30,220,270),'an'+s+'0')
# ================= 날개 =================
UP=[(168,196),(192,196),(212,216.5),(222,229),(230,243),(230.5,252),(229.5,262),(230,272),(230.5,282),(233,289),(238,292.5),(246,292.5),(250,298),(244,303),(232,302.5),(222,298),(212,292),(201,284.5),(193,277),(187,271.3),(180,269.6),(172,270),(163,274),(157,278),(149,280),(130,280),(130,196)]
LO=[(130,284),(152,283),(158,279.5),(163,274),(172,268.5),(181,268),(189,270),(197,276),(206,284),(217,291),(228,297),(240,300),(248,304),(246,312),(238,314),(232,321),(226,327.5),(222,350),(130,350)]
LMU=[((174,206),(179,206)),((190,203),(196,202)),((205,214),(212,210)),((222,232),(232,229)),((229.5,246),(242,247)),((227,262),(245,266)),((228,280),(247,284)),((153,231),(161,223)),((165,225),(172,222)),((154,243),(150,237)),((163,251),(165,250)),((143,262),(142,260)),((151,278),(149,277)),((168,270),(172,278)),((181,269),(188,275)),((193,277),(206,281)),((212,292),(228,292)),((232,302),(246,301)),((248,298),(254,302)),((190,240),(194,240)),((205,262),(214,262))]
LML=[((138,296),(138,295)),((146,286),(148,282)),((163,276),(172,280)),((181,272),(190,278)),((200,284),(214,287)),((228,297),(242,298)),((152,308),(153,303)),((156,322),(159,322)),((178,340),(185,339)),((190,341),(198,339)),((209,345),(207,335)),((225,327),(222,321)),((238,314),(240,309)),((247,308),(251,306)),((190,307),(192,299)),((205,320),(210,314)),((180,320),(178,317))]
def outline(poly):
    k=4;H=512*k;m=np.zeros((H,H),np.uint8);cv2.fillPoly(m,[np.round((np.array(poly)+.5)*k).astype(np.int32)],255);al=cv2.resize(PF.al,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);m[al<118]=0;m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea);c=cv2.approxPolyDP(c,1.5,True)[:,0].astype(float);c=(c+.5)/k-.5
    q=[]   # 긴 변은 나눈다
    for a,b in zip(c,np.roll(c,-1,0)):
        n=max(1,int(np.linalg.norm(b-a)//7));q+=[a+(b-a)*i/n for i in range(n)]
    return np.array(q),m
def tri(c,m,step=9.,inset=2.2):
    k=4;d=edt(m>0)/k;h=lambda p:d[np.clip(np.round((p[...,1]+.5)*k).astype(int),0,2047),np.clip(np.round((p[...,0]+.5)*k).astype(int),0,2047)]
    t=nz(np.roll(c,-1,0)-np.roll(c,1,0));n=np.stack([-t[:,1],t[:,0]],1);s=np.sign((h(c+n*1.2)-h(c-n*1.2)).sum());n*=s;ins=c+n*inset;ins=ins[(h(ins)>inset*.72)]
    x,y=np.meshgrid(np.arange(c[:,0].min(),c[:,0].max(),step),np.arange(c[:,1].min(),c[:,1].max(),step*.87));x[1::2]+=step/2;g=np.stack([x,y],-1).reshape(-1,2);g=g[h(g)>inset+step*.4]
    keep=[]
    for p in ins:
        if all(np.hypot(*(p-q))>2.2 for q in keep):keep.append(p)
    P=np.vstack([c,np.array(keep),g]);nb=len(c);r=delaunay_2d_cdt([Vector(p) for p in P],[(i,(i+1)%nb) for i in range(nb)],[],1,1e-6);Q=np.array([list(v) for v in r[0]]);F=np.array([list(f) for f in r[2] if len(f)==3]);src=[o[0] if o else -1 for o in r[3]]
    edge=np.array([0<=i<nb for i in src]);out=np.zeros((len(Q),2))
    for j,i in enumerate(src):
        if 0<=i<nb:out[j]=-n[i]
    return Q,F,edge,out,np.where(edge,0,h(Q))
def lumi(c):return c@np.array([.299,.587,.114],np.float32)
def wing(tag,poly,lms,tex_front,b0,b1,wfn,thick,dz=0.):
    c,m=outline(poly);Q,F,edge,out,dist=tri(c,m);x0,y0=Q.min(0)-2;x1,y1=Q.max(0)+2;S=3.3;w,h=int((x1-x0)*S),int((y1-y0)*S);gx,gy=np.meshgrid(x0+(np.arange(w)+.5)/w*(x1-x0),y0+(np.arange(h)+.5)/h*(y1-y0))
    tf=tex_front(gx,gy);a=np.array(lms,float);rb=RBFInterpolator(a[:,0],a[:,1],kernel='thin_plate_spline',smoothing=1.);q=rb(np.stack([gx.ravel(),gy.ravel()],1)).reshape(h,w,2);tb=PB.at(q[...,0].astype(np.float32),q[...,1].astype(np.float32))
    UV=(Q-[x0,y0])/[x1-x0,y1-y0]
    # 잎맥 사이가 살짝 부푼다(원화의 밝기에서 완만한 높이만 얻는다)
    L=cv2.GaussianBlur(lumi(PF.rgb),(0,0),3.2)-cv2.GaussianBlur(lumi(PF.rgb),(0,0),11);hgt=cv2.remap(L,Q[:,0].astype(np.float32),Q[:,1].astype(np.float32),cv2.INTER_LINEAR);hgt=np.clip(hgt/22,-1,1)*1.7*np.clip(dist/5,0,1)
    th=(.35+(thick-.35)*np.sqrt(np.clip(dist/3.,0,1)))
    for s,k in (('R',-1),('L',1)):
        mk=lambda o:W3(CX+k*(CX-Q[:,0]),Q[:,1],ZU(Q[:,0])+dz)+o
        C=mk(0);e=.5;tx=W3(CX+k*(CX-Q[:,0]-e),Q[:,1],ZU(Q[:,0]+e)+dz)-W3(CX+k*(CX-Q[:,0]+e),Q[:,1],ZU(Q[:,0]-e)+dz);n=nz(np.cross(tx,np.array([0,1.,0])));n=n*np.sign(n[:,2:3]);tx=nz(tx)
        o3=out[:,:1]*tx-out[:,1:]*np.array([0,1.,0])
        for face,sg,tx_ in (('f',1,tf),('b',-1,tb)):
            P=C+n*((sg*th+hgt.ravel())/PX)[:,None];FF=F.copy();nn=np.cross(P[FF[:,1]]-P[FF[:,0]],P[FF[:,2]]-P[FF[:,0]]);fl=(nn*n[FF[:,0]]*sg).sum(1)<0;FF[fl]=FF[fl][:,[0,2,1]]
            VN=np.zeros_like(P);nn=np.cross(P[FF[:,1]]-P[FF[:,0]],P[FF[:,2]]-P[FF[:,0]]);[np.add.at(VN,FF[:,i],nn) for i in range(3)];VN=nz(nz(VN)*.6+n*sg*.4);VN=np.where(edge[:,None],nz(VN*.75+o3),VN)
            WT=[wfn(p,s) for p in Q];M.add(P,VN,FF,UV,(tag+face,tx_),WT,tag+s+face)
def frontU(gx,gy):
    f=PF.at(gx,gy);return f
def frontL(gx,gy):   # 위 날개에 가렸던 자리는 아래쪽 결을 거울처럼 이어 어둡게 채운다
    yb=np.interp(gx,[150,157,163,172,181,189,197,206,217,228,240,248],[283,281,277,272.5,272,274,280,288,295,300,303,306]);y=np.where(gy<yb,2*yb-gy,gy);c=PF.at(gx,y.astype(np.float32));k=np.where(gy<yb,.62,1.)*(1-.0*gx);return c*k[...,None].astype(np.float32)
def wU(p,s):
    a=float(sm(math.hypot(p[0]-240,p[1]-298),30,82));b=float(1-sm(math.hypot(p[0]-248,p[1]-300),4,20));d={'wu'+s+'0':(1-a)*(1-b),'wu'+s+'1':a*(1-b),'body':b};return {k:v for k,v in d.items() if v>1e-3}
def wL(p,s):
    a=float(sm(math.hypot(p[0]-238,p[1]-305),26,78));b=float(1-sm(math.hypot(p[0]-248,p[1]-305),4,20));d={'wl'+s+'0':(1-a)*(1-b),'wl'+s+'1':a*(1-b),'body':b};return {k:v for k,v in d.items() if v>1e-3}
wing('wu',UP,LMU,frontU,0,0,wU,1.5);wing('wl',LO,LML,frontL,0,0,wL,1.2,dz=.6)
# ================= 둥근 면 =================
def grid(P,out,tex,W,tag,wrap=False):
    P=np.asarray(P,float);nv,nu=P.shape[:2];du=np.gradient(P,axis=1);dv=np.gradient(P,axis=0)
    if wrap:du[:,0]=du[:,-1]=(P[:,1]-P[:,-2])/2
    N=np.cross(du,dv);out=np.broadcast_to(out,P.shape);fl=(N*out).sum()<0;N=-N if fl else N;bad=np.linalg.norm(N,axis=2)<1e-10;N=nz(np.where(bad[...,None],out,N))
    i=np.arange(nv*nu).reshape(nv,nu);a,b,c,d=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel();F=np.vstack([np.stack([a,b,c],1),np.stack([b,d,c],1)]);F=F[:,[0,2,1]] if fl else F
    q=P.reshape(-1,3)[F];F=F[np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)>1e-10]
    s,t=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv));wl=[W(P[y,x],y/(nv-1),x/(nu-1)) for y in range(nv) for x in range(nu)] if callable(W) else [W]*(nv*nu)
    M.add(P.reshape(-1,3),N.reshape(-1,3),F,np.stack([s,t],-1).reshape(-1,2),(tag,tex(P,N) if callable(tex) else tex),wl,tag);return P,N
def up(a,h,w):   # 첫 줄·끝 줄이 그림의 양 끝에 정확히 닿게 늘린다
    y,x=np.meshgrid(np.linspace(0,a.shape[0]-1,h),np.linspace(0,a.shape[1]-1,w),indexing='ij');return cv2.remap(a.astype(np.float32),x.astype(np.float32),y.astype(np.float32),cv2.INTER_LINEAR)
def project(h,w,side=1.,fy=0.,mix=None,power=3.,pre=None):
    """면 방향에 따라 앞·옆·뒤 그림을 이어 칠한다. fy: 앞으로 나온 만큼 앞그림에서 위로"""
    def f(P,N):
        p=up(P,h,w);n=nz(up(N,h,w));x=p[...,0]*PX;y=GY-p[...,1]*PX;z=p[...,2]*PX+CZ
        cf=PF.at(CX+x,y-fy*np.maximum(0,z-285));cb=PB.at(CX-x,y);zz=np.where(z<290,290+np.minimum((290-z)*.4,7.),z);k_=((1-sm(y,336,350))*sm(290-z,0,3))[...,None];cs=PS.at(z,y+35)*(1-k_)+PS.at(zz.astype(np.float32),np.maximum(y,308)+35)*k_
        wf=np.maximum(n[...,2],0)**power;wb=np.maximum(-n[...,2],0)**power;ws=np.abs(n[...,0])**power*side
        if mix:wf,wb,ws=mix(x,y,z,wf,wb,ws)
        t=wf+wb+ws+1e-6;c=(cf*wf[...,None]+cb*wb[...,None]+cs*ws[...,None])/t[...,None]
        return pre(c,x,y,z) if pre else c
    return f
def abw(p,*a):
    y=GY-p[1]*PX;q=[('body',1-sm(y,322,345)),('ab0',sm(y,322,345)*(1-sm(y,356,384))),('ab1',sm(y,356,384)*(1-sm(y,396,422))),('ab2',sm(y,396,422))];return {k:float(v) for k,v in q if v>1e-3}
RG=np.array([(303,288,.5,.5),(304,288,14,9),(310,289,23,15),(320,287,27,21),(332,282,28.5,27),(345,276,29.8,28),(357,272.5,29.5,28.4),(370,271,28.2,28),(385,271.8,25.6,25.6),(400,273.4,21.8,22),(415,275.4,17,18.6),(428,276.6,12.5,14.6),(440,275,7.8,9.6),(448,272,3.6,4.6),(452.5,270,.6,.8)],float)
def body():
    t=np.linspace(0,len(RG)-1,30);q=cat(RG,t);th=np.linspace(-np.pi,np.pi,25);P=np.zeros((30,25,3));O=np.zeros_like(P)
    for i,(y,z,a,b) in enumerate(q):
        a,b=max(a,.3),max(b,.3);k=1+.035*np.cos(3*th)*0;P[i]=W3(CX+np.sin(th)*a,y,z+np.cos(th)*b);O[i]=np.stack([np.sin(th),0*th,np.cos(th)],1)
    P[:,-1]=P[:,0]
    def mix(x,y,z,wf,wb,ws):return wf*np.where(z<276,0.,1.)+.02*(z>=276),wb*sm(y,312,322)+.02*(z<276),ws+.01
    def pre(c,x,y,z):return c*(1-.62*(1-sm(y,308,330))*(z>276)*(np.abs(x)<24))[...,None]
    grid(P,O,project(420,470,1.3,0.,mix,2.2,pre),abw,'body',True)
body()
# 머리: 입 위로 드리운 두건. 줄 = 뒤→부리, 칸 = 왼 테두리→꼭대기→오른 테두리
HD=np.array([ # z, 꼭대기 y, 테두리 반폭, 테두리 y, 불룩함
 (262,327,23,334,1.0),(268,314.5,27.4,336,1.0),(274,306.8,29.8,339,1.0),(281,301.8,31.4,343,1.02),(289,297,32.6,349,1.02),(297,295.4,30.6,345,1.04),(305,296.5,23.5,335,1.08),(312,298,17.5,325.5,1.1),(319,301,13,319,1.12),(326,305,9.2,316,1.12),(331.5,308.6,6.2,317,1.1),(335.4,312.4,3.2,317.4,1.05),(336.6,315,.02,315.6,1.)],float)
def hood():
    t=np.linspace(0,len(HD)-1,17);q=cat(HD,t);u=np.linspace(-1,1,15);P=np.zeros((17,15,3));O=np.zeros_like(P)
    for i,(z,y0,hw,y1,bl) in enumerate(q):
        a=u*np.pi/2;s=np.sin(a);c=np.cos(a);w=hw*np.sign(s)*np.abs(s)**.78*(1+(bl-1)*np.sin(np.abs(u)*np.pi))*(1-.11*np.abs(u)**10*(1-sm(z,294,303)));y=y1+(y0-y1)*c**.9;P[i]=W3(CX+w,y,z-1.5*np.abs(u)**2);O[i]=np.stack([s,c+.1,0*c],1)
    P2,N=grid(P,O,project(300,300,1.1,.2,lambda x,y,z,wf,wb,ws:(wf*1.+.25*sm(z,276,300)*(np.abs(x)<18),wb*.9,ws+.05),2.),lambda p,t,s:{'body':float(1-sm(t,.05,.35)),'head':float(sm(t,.05,.35))},'hood')
    # 안쪽 천장(어두움)과 붉은 입술
    I=P-N*.012;grid(I[1:-3],-O[1:-3],np.full((40,40,3),(30,20,19),np.float32),lambda p,t,s:{'body':float(1-sm(t,.0,.3)),'head':float(sm(t,.0,.3))},'mouth')
    rim=np.vstack([P[3:-3,0],P[3:-3,-1][::-1]]);k=np.r_[0,np.cumsum(np.linalg.norm(np.diff(rim,axis=0),axis=1))];n=34;c=np.stack([np.interp(np.linspace(0,k[-1],n),k,rim[:,j]) for j in range(3)],1)
    for _ in range(9):c[1:-1]=(c[:-2]+2*c[1:-1]+c[2:])/4
    T=nz(np.gradient(c,axis=0));cen=W3(CX,330,306);inw=cen-c;inw=nz(inw-T*(inw*T).sum(1,keepdims=True));b=np.cross(T,inw);r=np.interp(np.linspace(0,1,n),[0,.12,.5,.88,1],[.3,2.3,2.7,2.3,.3])/PX;th=np.linspace(0,2*np.pi,8);c2=c+inw*(r*.55)[:,None]
    P3=c2[:,None]+r[:,None,None]*(np.cos(th)[None,:,None]*inw[:,None]+np.sin(th)[None,:,None]*b[:,None]*.8);O3=P3-c2[:,None];t=np.linspace(0,1,200);lip=np.zeros((48,200,3),np.float32);q=PF.at(np.tile(np.interp(t,[0,.25,.5,.75,1],[241,247,256,265,271]).astype(np.float32),(48,1)),(np.tile(np.interp(t,[0,.25,.5,.75,1],[324,315,312,315,324]),(48,1))+np.linspace(-1.6,1.6,48)[:,None]).astype(np.float32));lip=np.transpose(q,(1,0,2))
    grid(P3,O3,lip,lambda p,t,s:(lambda f:{'body':1-f,'head':f} if 0<f<1 else {'head':1.} if f>=1 else {'body':1.})(float(sm((p[2]*PX+CZ),290,308))),'lip',True)
hood()
# ================= 더듬이 잎 =================
AN=np.array([(.6,313,320.5),(3,297.5,324),(5.5,286,319.5),(7.8,276.5,312.5),(10.2,269,303),(13.4,261,293.5),(16.2,250,288.5),(16.6,240,285.5),(19.5,230,281),(26.5,221.8,273.5),(34,218.4,266.5),(40,219.6,261)],float)
HW=[1.5,4.4,5.6,6.6,7.4,8.4,8.8,8.4,7.6,6.2,4.0,.5]
def anw(s):
    def f(p,t,u):a=float(sm(t,.42,.72));h=float(1-sm(t,.0,.12));d={'head':h,'an'+s+'0':(1-a)*(1-h),'an'+s+'1':a*(1-h)};return {k:v for k,v in d.items() if v>1e-3}
    return f
def ant():
    n=26;t=np.linspace(0,len(AN)-1,n);q=cat(AN,t);hw=np.interp(t,range(len(HW)),HW);tt=t/(len(AN)-1);u=np.linspace(-1,1,7)
    H,Wd=360,70;OE=np.array([(254,290),(250,279),(246,272),(241,266),(236.6,258),(233.8,250),(232.8,240),(231.8,232),(229.6,224),(224.5,216.6),(218,213)],float);IE=np.array([(256,290),(256,278),(255.6,270),(253,264),(248.8,258),(246.6,250),(246.4,240),(243.2,230),(237.4,221.6),(230,215),(219,211.4)],float)
    ts=np.linspace(0,10,H);o=cat(OE,ts)[:,None];i_=cat(IE,ts)[:,None];uu=((np.arange(Wd)+.5)/Wd)[None,:,None];q2=o+(i_-o)*uu;tx=PF.at(q2[...,0].astype(np.float32),q2[...,1].astype(np.float32))
    # 안쪽 어두운 잎과 뒷면
    gx,gy=np.meshgrid(np.linspace(215,229,60),np.linspace(250,215,240));din=PF.at(gx.astype(np.float32),gy.astype(np.float32));gx,gy=np.meshgrid(np.linspace(253,240,80),np.linspace(296,226,240));bk=PB.at((gx+(np.linspace(0,5,240)[:,None])).astype(np.float32),gy.astype(np.float32))
    for s,k in (('R',-1),('L',1)):
        C=W3(CX+k*q[:,0],q[:,1],q[:,2]);T=nz(np.gradient(C,axis=0));B=[nz(V(-k*.80,0,.60)-T[0]*(V(-k*.80,0,.60)@T[0]))];[B.append(nz(B[-1]-x*(B[-1]@x))) for x in T[1:]];B=np.array(B);n_=nz(np.cross(T,B));n_=n_*np.sign(n_[8]@V(k*.6,0,.8))   # B: 가운데·앞쪽 가장자리
        face=C[:,None]+B[:,None]*(u[None,:,None]*hw[:,None,None]/PX)-n_[:,None]*((u**2)[None,:,None]*hw[:,None,None]*.42/PX)
        grid(face,n_[:,None],tx,anw(s),'an'+s+'f')
        # 뒤로 접힌 얇은 뒷잎: 띠의 바깥 가장자리에서 날개 안쪽 잎으로 우묵하게 이어진다
        lo=face[:,0];hi=face[:,-1];dep=np.interp(tt,[0,.2,.4,.6,.8,.93,1],[1,5,12,15,12,6,.4])/PX;bd=-n_;oe=lo-B*np.interp(tt,[0,.35,.55,.8,.95,1],[.3,1.5,5,6,3,.1])[:,None]/PX
        w=np.linspace(0,1,8);bz=lambda a,b,c,d:(1-w)[None,:,None]**3*a[:,None]+3*((1-w)**2*w)[None,:,None]*b[:,None]+3*((1-w)*w*w)[None,:,None]*c[:,None]+(w**3)[None,:,None]*d[:,None]
        shell=bz(hi,hi+bd*dep[:,None]*1.0,oe+bd*dep[:,None]*1.1,oe);cen=(lo+hi)[:,None]/2+bd[:,None]*dep[:,None,None]*.3
        grid(shell,shell-cen,bk,anw(s),'an'+s+'b');sh=shell+(cen-shell)*.10;grid(sh,cen-sh,din*.72,anw(s),'an'+s+'i')
ant()
def ridge():
    t=np.linspace(0,1,14);y=np.interp(t,[0,.3,.6,1],[267,284,306,338]);z=np.interp(t,[0,.3,.6,.8,1],[283,279,271,258,246]);hw=np.interp(t,[0,.15,.45,.8,1],[.6,4,7.5,5.5,.6]);u=np.linspace(-1,1,7);C=W3(CX,y,z);T=nz(np.gradient(C,axis=0));n_=nz(np.cross(T,V(1,0,0)));n_=n_*np.sign(-n_[:,2:3])
    P=C[:,None]+V(1,0,0)*(u[None,:,None]*hw[:,None,None]/PX)-n_[:,None]*((np.abs(u)**1.2)[None,:,None]*hw[:,None,None]*.75/PX);O=n_[:,None]+V(1,0,0)*u[None,:,None]*.6
    gx,gy=np.meshgrid(np.linspace(-1,1,60),np.linspace(0,1,220));w=np.interp(gy,[0,.15,.45,.8,1],[3,6,9,7,2]);tx=PB.at((256.5+gx*w).astype(np.float32),np.interp(gy,[0,1],[232,336]).astype(np.float32))
    f=lambda p,t,s:{'body':1.};grid(P,O,tx,f,'ridge');grid(P-n_[:,None]*.006,-O,tx*.45,f,'ridgei')
ridge()
def mesh():
    P=[];N=[];F=[];o=0
    for p in M.L:p['o']=o;P.append(p['P']);N.append(p['N']);F.append(p['F']+o);o+=len(p['P'])
    return np.vstack(P),np.vstack(N),np.vstack(F)
