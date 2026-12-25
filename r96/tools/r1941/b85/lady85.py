"""봉합부인 — 앞치마를 겹겹이 꿰맨 치마, 꿰맨 웃음이 달린 장미 꽃다발 머리, 손 없는 빈 소매. 앞 +z, 왼쪽 +x, 단위 m. 크기는 게임 원화를 자로 재어 옮겼다(원화 1점 = .00263 m)."""
import sys;sys.path[:0]=['/tmp/kn4','/tmp/s85']
import numpy as np,math,io,json,pickle,time,os
from PIL import Image
from scipy.ndimage import gaussian_filter
from kit import *
from voxao import vox_ao
t0=time.time();rs=np.random.RandomState(85);PX=.00263;DG=np.pi/180;T_=pickle.load(open('/tmp/s85/tex.pkl','rb'));V3=lambda *a:np.array(a,float)
# ================= 뼈대 =================
R=Rig();R.add('root',(0,0,0),(0,.2,0));R.add('hip',(0,1.25,0),(0,1.4,0),'root');R.add('chest',(0,1.37,0),(0,1.62,0),'hip');R.add('neck',(0,1.69,.0),(0,1.84,0),'chest');R.add('head',(0,1.84,.01),(0,2.25,.01),'neck');R.add('skirt',(0,1.25,0),(0,1.08,0),'hip')
K=14;PF=np.array([(.140,1.305),(.19,1.288),(.295,1.235),(.435,1.135),(.59,.985),(.745,.785),(.868,.555),(.948,.32),(.985,.13),(.985,.0)]);PF[:,0]*=1-.08*np.clip((PF[:,0]-.25)/.5,0,1);_t=np.linspace(0,len(PF)-1,400);_c=cat(PF,_t);_s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(_c,axis=0),axis=1))];SM=_s[-1]
def prof(s):
    s=np.clip(np.asarray(s,float),0,SM);r=np.interp(s,_s,_c[:,0]);y=np.interp(s,_s,_c[:,1]);d=.03;tr=np.interp(np.clip(s+d,0,SM),_s,_c[:,0])-np.interp(np.clip(s-d,0,SM),_s,_c[:,0]);ty=np.interp(np.clip(s+d,0,SM),_s,_c[:,1])-np.interp(np.clip(s-d,0,SM),_s,_c[:,1]);l=np.hypot(tr,ty);return r,y,-ty/l,tr/l
def sk(phi,s,off=0.):
    r,y,nr,ny=prof(s);r=r+nr*off;return np.stack([np.sin(phi)*r,y+ny*off,np.cos(phi)*r],-1)
def skn(phi,s):_,_,nr,ny=prof(s);return np.stack([np.sin(phi)*nr,ny*np.ones_like(phi*1.),np.cos(phi)*nr],-1)
SJ=(.10,.56,1.06,SM)
for i in range(K):
    p=i*2*np.pi/K;J=[sk(np.float64(p),s) for s in SJ]
    for j,q in enumerate('abc'):R.add(f'k{i}{q}',J[j],J[j+1],'skirt' if j==0 else f'k{i}{"abc"[j-1]}')
sm=lambda s,a,b:float(smooth((s-a)/(b-a)))
def skw(phi,s):
    x=(phi/(2*np.pi)*K)%K;i=int(x);f=x-i;f=f*f*(3-2*f);g=(i+1)%K;h=1-sm(s,.02,.20);c=sm(s,.92,1.20);b=sm(s,.42,.70)*(1-c);a=(1-h)*(1-sm(s,.42,.70));w={}
    if h>0:w['skirt']=h
    for q,v in (('a',a),('b',b),('c',c)):
        if v>0:w[f'k{i%K}{q}']=v*(1-f);w[f'k{g}{q}']=v*f
    return w
# ================= 그림판 =================
at=Atlas(2048,2048,3)
def cream(c,to,k=1.):l=(c@np.array([.3,.59,.11]))[...,None]/140.;return np.clip(np.array(to,float)*l**k,0,255)
c,m=T_['rbS'];T_['tpC']=(cream(c,(206,182,154),.55),m);T_['tpO']=(cream(c,(112,106,80),.6),m)
c,m=T_['capeS'];T_['capeS']=(c[:,56:],m[:,56:]);c,m=T_['slv'];T_['slv']=(c[:,3:90],m[:,3:90])
bdH,bdW=96,84;bdX=(np.arange(bdW)+.5)/bdW*6%1;bdP=np.interp(bdX,[0,.07,.16,.55,.93,1],[.62,.74,1.03,1.05,.93,.62]);bdC=np.array([232,214,190.])[None,None]*bdP[None,:,None]*np.interp(np.linspace(0,1,bdH),[0,.35,.7,1],[.80,.95,1.02,.92])[:,None,None]
bdC=bdC+bdP[None,:,None]*np.random.RandomState(4).normal(0,2.2,(bdH,1,1));T_['bod']=(np.clip(bdC,0,255).astype(np.float32),np.ones((bdH,bdW),np.float32))   # 블라우스 몸통: 원화처럼 잔주름 잡은 크림색 천
c,m=T_['blade'];_k=np.interp(np.linspace(0,1,len(c)),[0,.08,.50,.66,.74,.93,1],[.28,.34,.38,.44,1.14,1.26,.55])[:,None,None];T_['blade']=(np.clip(c*_k*np.array([.92,.97,1.06]),0,255).astype(np.float32),m)   # 어두운 쇠 몸에 날만 밝게: 크림색 옷 앞에서도 가위가 또렷하게
for n in ('la','lb','lc','lf','lh','li','lk'):
    c,m=T_[n];g=c@np.array([.3,.59,.11]);k=np.interp(np.linspace(0,1,len(c)),[0,.25,1],[1.30,1.12,1.02])[:,None,None];red=np.clip((c[...,0]-c[...,1]-8)/26,0,1)[...,None];c=c*k*(1-red)+(c*np.array([1.45,.95,.85]))*red;T_[n]=(np.clip(c*np.array([.98,1.03,.92]),0,255),m)
    h,w=m.shape;x=np.linspace(-1,1,w)[None];T_[n]=(np.clip(T_[n][0]*(1+.16*np.sign(-x)[...,None]*np.clip(np.abs(x)*6,0,1)[...,None]),0,255),m)
APS='a1 a2 a3 a4 a5 a6 a7 a8 a10 a11 a15 o7 o3 b7 b3a r6 r8a g2 g8'.split();USE=APS+'capeS slv cuff bod sashS rbT rbS rbL rbI rbP c9 c10 p9 r1 r12 r7 r8 r11 r13 b5 b6 la lb lc lf lh li lk gold blade ndl spn nb bowR bowL hR hO hB hC under str1 str2 tpC tpO'.split()
# 게임 거르개가 어두운 빨강을 검게 만들어, 리본·장미·잎의 어두운 쪽을 미리 들어 올린다
GAM9={**{n:.70 for n in 'bowR bowL sashS'.split()},**{n:.82 for n in 'rbT rbP rbS rbL rbI'.split()},**{n:.94 for n in 'tpC tpO'.split()},**{n:.90 for n in 'r1 r12 r7 r8 r11 r13 b5 b6'.split()},**{n:.86 for n in 'la lb lc lf lh li lk'.split()},'under':.8,'c9':.74,'c10':.74,'p9':.80}
for n,g9 in GAM9.items():T_[n]=(255*(np.clip(T_[n][0],0,255)/255)**g9,T_[n][1])
for n in USE:at.put(n,*T_[n])
# 흩날리는 꽃잎 셋
for i,(col,wd,hg) in enumerate((((176,34,42),26,34),((214,58,52),22,28),((226,170,150),24,30))):
    H9,W9=hg*4,wd*4;yy,xx=np.mgrid[0:H9,0:W9];x=(xx/W9-.5)*2;y=yy/H9;e=1-(np.abs(x)/np.clip(np.sin(np.clip(y,0,1)**.75*np.pi)**.62+1e-3,.02,1));mm=np.clip(e*14,0,1)*(y>.02)*(y<.985);sh=.78+.30*np.cos(x*1.9+.5)-.25*y+.10*np.sin(x*17+y*5);cc=np.array(col,float)[None,None]*np.clip(sh,.35,1.25)[...,None]*(1-.6*np.exp(-(np.clip(e,0,1)/.05)**2))[...,None];im=Image.fromarray(np.dstack([np.clip(cc,0,255),mm*255]).astype(np.uint8)).resize((wd,hg),Image.LANCZOS);q=np.asarray(im,np.float32);at.put(f'pet{i}',q[...,:3],q[...,3]/255.)
at.pack();H9=int(math.ceil((at.used+2)/64)*64);at.im=at.im[:H9];at.H=H9;print('그림판',at.W,at.H)
M=Mesh();SH=[]   # SH: 꼭짓점마다 손으로 얹는 밝기
def add(P,F,UV,W,N=None,sh=1.,gloss=0.,tag='',tint=(1,1,1)):
    k=len(P);SH.append(np.broadcast_to(np.asarray(sh,float),(k,)).copy());M.add(P,F,UV,W,N,np.array(tint,float),gloss,tag)
def orient(P,F,Nn):
    N=normals(P,F)
    if (N*Nn).sum()<0:F=F[:,[0,2,1]];N=-N
    return F,N
# ================= 치마 =================
def base():
    nu,nv=56,11;P=[];U=[];W=[];Nn=[];ss=np.linspace(.0,SM,nv)
    for j,s in enumerate(ss):
        for i in range(nu+1):
            p=i/nu*2*np.pi;of=-.030+.010*math.cos(i*np.pi)*min(1,s);P.append(sk(p,s,of));Nn.append(skn(np.float64(p),s));U.append(at.uv('under',(i%8)/8 if i%16<8 else 1-(i%8)/8,.04+.92*j/(nv-1)));W.append(skw(p,s))
    P=np.array(P);F=quads(nv,nu+1);F,N=orient(P,F,np.array(Nn));add(P,F,np.array(U),W,nz(N*.4+np.array(Nn)*.6),.62,0,'base')
AP=[]
def apron(tex,phi,sb,k=1.,roll=0.,lay=0.,nu=7,nv=8,flare=.048,sh=1.,st=None,stiff=.55,ruf=.011,gloss=0.):
    """치마 겉면에 달린 앞치마 한 장: 윗변은 윗줄 밑에 숨고 아랫단은 아랫줄 위로 조금 들린다"""
    m=T_[tex][1];h,w=m.shape;Wd=w*PX*k;Ht=h*PX*k;s0=sb-Ht;v0=0.
    if st is not None and s0<st:v0=(st-s0)/Ht
    if s0+v0*Ht<.03:v0=(.03-s0)/Ht
    ph=rs.rand()*6.28;P=[];U=[];W=[];Nn=[];g=[];rr=roll*DG;ph0=rs.uniform(-.5,.5)
    ex=0. if s0+v0*Ht<.12 or tex[0]=='h' else min(.15,s0+v0*Ht-.05)/Ht   # 윗변을 윗줄 밑으로 더 밀어 넣는다(윗줄 사이로 잘린 모서리가 보이지 않게)
    VV=np.linspace(v0,1,nv);VV=np.r_[v0-ex,VV] if ex>0 else VV;nv=len(VV)
    for v in VV:
        for u in np.linspace(0,1,nu):
            x=(u-.5)*Wd*(1 if v>=v0 else .82);y=(v-v0)*Ht;q=max(0.,(v-v0)/(1-v0));xx=x*math.cos(rr)-y*math.sin(rr);s=s0+v0*Ht+x*math.sin(rr)+y*math.cos(rr);e=(2*u-1);of=.004+lay+flare*q**1.6-.020*e*e*(1-.35*q)+ruf*math.sin(e*7.5+ph)*q**3+.006*math.sin(e*3+ph*2+q*4)*q-(.012 if v<v0 else 0);r=max(float(prof(s)[0])+of,.17);p=phi+xx/r
            P.append(sk(p,min(s,SM-.004+.0*of),of));Nn.append(skn(np.float64(p),s));U.append(at.uv(tex,u,v if v>=v0 else min(.99,v0+(v0-v)*.8)));W.append(skw(phi+(p-phi)*stiff,min(s,SM)));g.append(1.)
    P=np.array(P);F=quads(nv,nu);Nn=np.array(Nn);F,N=orient(P,F,Nn);add(P,F,np.array(U),W,nz(N*.62+Nn*.38),np.array(g)*sh,gloss,'ap');AP.append((phi,sb,Wd))
ROW=[(.44,40,-16,'a6 o7 a8 b7 a1 o3 a15 a3 a11',1.0),
 (.70,27.7,3,'a7 a5 b7 a11 a15 a2 a3 a6 o7 a2 b3a a4 o3',1.03),
 (.95,24.,-8,'a2 r6 a8 a6 o3 a7 b3a a11 a4 o7 a7 g8 a15 b7 a3',1.05),
 (1.19,22.5,2,'o7 a5 a8 b7 a7 a4 o3 a6 b3a a5 a8 o7 a3 a11 a7 a15',1.05),
 (1.415,21.2,-9,'a2 b7 a6 r8a a3 o7 a15 a7 a8 a3 o3 a6 g8 r6 a7 b3a a8',1.05)]
def skirt():
    base();hs='hR hB hO hC hR hB hC hO hR hC hB hO hR hB hC hR hO hB'.split();n=len(hs)
    for i,t in enumerate(hs):apron(t,(i+.5)/n*2*np.pi,SM-.004-rs.rand()*.018,1.18,rs.uniform(-2.5,2.5),-.006+.010*(i%2),6,5,.020,.92,None,.9,.008)
    for j in range(len(ROW)-1,-1,-1):
        sb,dp,c0,L,k=ROW[j];L=L.split();n=len(L);i0=n//2
        for i,t in enumerate(L):
            ph=(c0+(i-i0)*dp+(rs.uniform(-2.2,2.2) if i!=i0 else 0))*DG;apron(t,ph,sb+rs.uniform(-.022,.022),k*rs.uniform(.98,1.05),rs.uniform(-5,5),.006+.013*(i%2),flare=.050+.012*rs.rand(),sh=rs.uniform(.95,1.03))
    # 치마 사이에 꿴 붉은 리본과 풀린 끈
    for t,ph,s,k,r in (('str2',-9,.735,1.05,3),('str1',-13,1.215,1.05,-3),('str2',46,.98,1.0,-4),('str1',86,1.22,1.05,4),('str2',128,.74,1.05,-3),('str1',168,1.18,1.05,3),('str2',-62,.99,1.05,5),('str1',-104,1.20,1.05,-4),('str2',-142,.96,1.05,3)):hang(t,ph*DG,s,k,r)
def hang(tex,phi,s0,k,roll):
    m=T_[tex][1];h,w=m.shape;Wd=w*PX*k;Ht=h*PX*k;P=[];U=[];W=[];Nn=[];rr=roll*DG
    for v in np.linspace(0,1,6):
        for u in (0,.5,1):
            x=(u-.5)*Wd;y=v*Ht;xx=x*math.cos(rr)-y*math.sin(rr);s=s0+x*math.sin(rr)+y*math.cos(rr);of=.052+.026*math.sin(v*2.6)-.010*abs(2*u-1)+.006*math.sin(v*7+phi*5);r=float(prof(s)[0])+of;p=phi+xx/r;P.append(sk(p,min(s,SM-.01),of));Nn.append(skn(np.float64(p),s));U.append(at.uv(tex,u,v));W.append(skw(phi,min(s,SM)))
    P=np.array(P);Nn=np.array(Nn);F,N=orient(P,quads(6,3),Nn);add(P,F,np.array(U),W,nz(N*.5+Nn*.5),1.08,0,'str')
skirt()
# ================= 몸통 =================
X_=V3(1,0,0);Z_=V3(0,0,1);n0=M.n
def lof(tex,rings,W,nu=20,nv=None,sh=1.,tag='',**k):
    a=M.n;loft(M,at,tex,rings,W,nu,nv,(1,1,1),k.pop('gloss',0.),tag=tag,**k);SH.append(np.full(M.n-a,float(sh)))
bw=lambda y0,y1:(lambda v:(lambda t:{'hip':1-t,'chest':t})(sm(y0+(y1-y0)*v,1.29,1.48)))
lof('bod',[(V3(0,1.67,0),.135,.105,X_,Z_),(V3(0,1.58,.004),.178,.130,X_,Z_),(V3(0,1.48,.008),.166,.132,X_,Z_),(V3(0,1.38,.002),.136,.112,X_,Z_),(V3(0,1.27,0),.138,.118,X_,Z_)],bw(1.67,1.27),24,8,1.12,'bod',mirror='tri')
lof('sashS',[(V3(0,1.405,0),.147,.122,X_,Z_),(V3(0,1.36,0),.150,.126,X_,Z_),(V3(0,1.31,0),.156,.133,X_,Z_),(V3(0,1.262,0),.176,.152,X_,Z_)],bw(1.405,1.262),24,5,1.02,'sash',mirror='tri',gloss=.02)
# 목덧옷(주름 잡은 케이프): 앞이 살짝 벌어지고 단에 주름 장식
def cape():
    nu,nv=48,7;ys=[(1.728,.070,.066),(1.700,.116,.104),(1.654,.186,.152),(1.602,.246,.194),(1.556,.286,.222),(1.512,.310,.244),(1.480,.334,.266)];P=[];U=[];W=[];Nn=[];sh=[]
    for j,(y,a,b) in enumerate(ys):
        v=(0,.12,.32,.54,.74,.87,1.)[j]
        for i in range(nu+1):
            p=i/nu*2*np.pi;f=(1+.030*math.cos(p*12)*v+(.028*math.cos(p*24+1.)*(v>.8)))*(1+.17*float(smooth((abs(math.sin(p))-.42)/.45))*math.sin(min(1.,v*1.25)*np.pi*.62));q=(i%12)/12;u=q if (i//12)%2==0 else 1-q
            P.append(V3(math.sin(p)*a*f,y-.030*abs(math.sin(p))**2*v*1.2+.010*math.cos(p*12+.5)*v,math.cos(p)*b*f));Nn.append(nz(V3(math.sin(p),.85,math.cos(p))));U.append(at.uv('capeS',.02+.96*u,v));k=smooth((abs(math.sin(p))-.45)/.4)*v;s=.30*float(k);l='L' if math.sin(p)>0 else 'R';W.append({'chest':1-s,f's{l}0':s});sh.append(1.06)
    P=np.array(P);Nn=np.array(Nn);F,N=orient(P,quads(nv,nu+1),Nn);add(P,F,np.array(U),W,nz(N*.7+Nn*.3),np.array(sh),0,'cape')
SL={}
for q,l in ((1,'L'),(-1,'R')):
    J=[V3(q*.180,1.600,.0),V3(q*.335,1.395,.050),V3(q*.450,1.180,.140),V3(q*.505,1.085,.195)];SL[l]=J
    for j in range(3):R.add(f's{l}{j}',J[j],J[j+1],'chest' if j==0 else f's{l}{j-1}')
cape()
def sleeve(l):
    q=1 if l=='L' else -1;J=SL[l];C=cat(J[:3],np.linspace(0,2,9));d=nz(np.gradient(C,axis=0));ra=[.034,.056,.080,.096,.110,.121,.124,.104,.043];rg=[]
    for c,t,r in zip(C,d,ra):x=nz(np.cross(t,Z_));x=x*np.sign(x[0]*1.) if abs(x[0])>1e-6 else x;f=nz(np.cross(x,t));f=f*np.sign(f[2]);rg.append((c,r,r*.94,x,f))
    def W(v):e=sm(v,.34,.66);z=sm(v,.93,1.0)*.35;return {f's{l}0':(1-e)*(1-z),f's{l}1':e*(1-z),f's{l}2':z}
    lof('slv',rg,W,18,15,1.05,'slv',mirror='sin',disp=lambda th,v:1+.035*np.cos(th*7+v*3)*np.sin(np.clip(v,0,1)*np.pi))
    a,b=J[2],J[3];t=nz(b-a);x=nz(np.cross(t,Z_));x=x*np.sign(x[0]);f=nz(np.cross(x,t));f=f*np.sign(f[2]);rg=lambda k,o:[(a+t*y,r*k+o,r*k*.92+o,x,f) for y,r in ((-.004,.040),(.030,.052),(.074,.066),(.112,.074))];w={f's{l}2':1.}
    lof('cuff',rg(1,0),w,22,6,1.06,'cuf',mirror='fold',disp=lambda th,v:1+.10*np.cos(th*8+1)*v**1.4);lof('rbP',rg(.97,-.004),w,22,5,.62,'cufin',mirror='tri',flip=True,disp=lambda th,v:1+.10*np.cos(th*8+1)*v**1.4)
    lof('rbP',[(a+t*y,r,r*.92,x,f) for y,r in ((.088,.004),(.074,.040),(.066,.064))],w,16,3,.80,'cufin',mirror='tri')
    lof('rbP',[(a+t*y,r,r*.95,x,f) for y,r in ((-.022,.047),(-.004,.050),(.014,.047))],w,14,3,1.05,'rib',mirror='tri')
    # 소맷부리 리본(바깥 앞쪽)
    n=nz(f*.8+x*q*.6);u=nz(np.cross(t,n));tx='bowL' if l=='R' else 'bowR';m=T_[tx][1];h9,w9=m.shape;C=np.array([a+n*.054-t*.045,a+n*.066-t*.005,a+n*.070+t*.05,a+n*.082+t*.105]);nn=n
    card9(tx,C,u*(-1 if u[0]*q<0 else 1),nn,w9*PX*1.12,w,'bow')
def card9(tex,C,X,Nn,width,W,tag,nc=3,sh=1.08,gloss=0.,bulge=.06):
    C=np.asarray(C,float);X=np.broadcast_to(np.asarray(X,float),C.shape);Nn=np.broadcast_to(np.asarray(Nn,float),C.shape);a=M.n;card(M,at,tex,C,X,Nn,width,W,nc,bulge,0.,1.,(1,1,1),gloss,None,False,tag,False,(0,1),False);SH.append(np.full(M.n-a,float(sh)))
sleeve('L');sleeve('R')
# 목: 붉은 띠와 매듭
lof('rbP',[(V3(0,1.764,0),.074,.070,X_,Z_),(V3(0,1.742,0),.080,.076,X_,Z_),(V3(0,1.716,0),.079,.075,X_,Z_)],{'neck':.6,'chest':.4},18,3,1.0,'rib',mirror='tri')
lof('lk',[(V3(0,2.06,.01),.190,.180,X_,Z_),(V3(0,1.95,.005),.135,.128,X_,Z_),(V3(0,1.86,0),.098,.093,X_,Z_),(V3(0,1.75,0),.072,.068,X_,Z_)],lambda v:{'head':1-sm(v,.25,.75),'neck':sm(v,.25,.75)},16,6,.62,'nk',mirror='tri',disp=lambda th,v:1+.07*np.cos(th*8+v*2))
m=T_['nb'][1];C=np.array([(-.022,1.766,.088),(-.024,1.728,.106),(-.026,1.660,.172),(-.028,1.580,.222)]);card9('nb',C,X_,nz(V3(0,.45,1)),m.shape[1]*PX*1.12,[{'chest':.6,'neck':.4},{'chest':.8,'neck':.2},{'chest':1.},{'chest':1.}],'bow')
# ================= 등 뒤 큰 리본 =================
R.add('bw',(0,1.35,-.135),(0,1.35,-.24),'hip')
def bowback():
    k0=V3(0,1.355,-.160)
    for q,l in ((1,'L'),(-1,'R')):
        o=nz(V3(q*.90,.30,-.34));t=V3(0,.80,-.62);t=nz(t-o*(t@o));w=nz(np.cross(o,t));w=w if w[1]*1>0 or True else -w;R.add(f'bw{l}',k0+o*.02,k0+o*.34,'bw');pts=np.array([(0,-.004),(.06,.038),(.15,.098),(.26,.122),(.345,.088),(.368,.012),(.330,-.052),(.230,-.066),(.115,-.042),(.02,-.012)]);C=cat(pts,np.linspace(0,len(pts)-1,17));n9=len(C)
        for lay,(tx,sg,sh) in enumerate((('rbL',1,1.02),('rbI',-1,1.0))):
            P=[];U=[];W=[];Nn=[];d=np.gradient(C,axis=0);nn=np.stack([-d[:,1],d[:,0]],1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)
            for i in range(n9):
                pin=1-.62*math.exp(-(C[i,0]/.055)**2);
                for e in (-1,-.33,.33,1):
                    c=C[i]-nn[i]*(0 if lay==0 else -.005);sagz=.012*(1-e*e);P.append(k0+o*(c[0]*1.02)+t*(c[1]+ (0))+w*(e*.100*pin)+t*(.012*e*C[i,0]/.34));Nn.append((o*nn[i,0]+t*nn[i,1])*(1));U.append(at.uv(tx,i/(n9-1),.5+.5*e));f=smooth(np.array(C[i,0]/.12));W.append({'bw':1-float(f),f'bw{l}':float(f)})
            P=np.array(P);Nn=np.array(Nn);cen=P.mean(0);Nn=np.where((((P-cen)*Nn).sum(1)>0)[:,None],Nn,Nn);F,N=orient(P,quads(n9,4),Nn*(1 if ((P-cen)*Nn).sum()>0 else -1));
            if lay:F=F[:,[0,2,1]];N=-N
            add(P,F,np.array(U),W,N,sh,.02 if lay==0 else 0,'loop')
        # 늘어진 두 끝: 치마 겉을 타고 흐른다
        ph=np.pi-q*17*DG;ss=np.linspace(.14,1.34,11);off=np.interp(ss,[.14,.3,.8,1.34],[.07,.105,.115,.150]);phs=ph-q*np.linspace(0,.13,11);C=np.stack([sk(np.float64(p),s,of) for p,s,of in zip(phs,ss,off)]);C[0]=k0+V3(q*.012,-.012,.0);C[1]=(C[0]+C[2])/2+V3(0,.022,-.03);J=[C[0],C[3],C[6],C[8],C[10]];B=[f't{l}{j}' for j in range(4)]
        for j in range(4):R.add(B[j],J[j],J[j+1],'bw' if j==0 else B[j-1])
        W=[]
        for i in range(11):x=np.interp(i,[0,3,6,8,10],[0,1,2,3,4])-.5;a=int(np.clip(math.floor(x),0,3));f=float(np.clip(x-a,0,1));b=min(a+1,3);W.append({B[a]:1-f,B[b]:f} if b!=a else {B[a]:1.})
        nn=np.array([skn(np.float64(p),s) for p,s in zip(phs,ss)]);xx=np.array([V3(math.cos(p),0,-math.sin(p)) for p in phs])
        wd=np.interp(np.arange(11),[0,2,10],[.07,.150,.205]);card9('rbT',C,-xx,nn,wd,W,'tail',5,1.05,.02,.05)
    lof('rbP',[(k0+V3(0,.052,.0),.034,.030,X_,V3(0,0,-1)),(k0+V3(0,.026,-.012),.047,.042,X_,V3(0,0,-1)),(k0+V3(0,-.026,-.012),.047,.042,X_,V3(0,0,-1)),(k0+V3(0,-.052,.0),.034,.030,X_,V3(0,0,-1))],{'bw':1.},12,5,.95,'knot',mirror='tri',caps=(.004,.004))
bowback()
# ================= 꽃다발 머리 =================
CEN=V3(0,2.285,.02);RAD=V3(.545,.460,.520);RK=1.36
GR=dict(f=(V3(0,.05,1)),l=V3(1,0,.1),r=V3(-1,0,.1),b=V3(0,.05,-1),t=V3(0,1,.0))
for g,d in GR.items():d=nz(d);R.add('g'+g,CEN+d*RAD*.35,CEN+d*RAD,'head')
def hw(d,k=.75):
    w={g:max(0.,float(d@nz(v)))**4 for g,v in GR.items()};s=sum(w.values());o={'g'+g:k*v/s for g,v in w.items() if v/s>.04};o['head']=1-sum(o.values());return o
RO=[]
def rose(tex,d,k=1.06,push=.90,dep=.42,tw=0.,sh=1.,gloss=.0):
    d=nz(d);m=T_[tex][1];h,w=m.shape;a,b=w*PX*k/2,h*PX*k/2;k*=RK;n=nz(d/RAD**1.2);h,w=m.shape;a,b=w*PX*k/2,h*PX*k/2;p=CEN+d*RAD*push;up=V3(0,1,0) if abs(n[1])<.93 else V3(0,0,-1);v=nz(up-n*(up@n));x=np.cross(v,n);c,s=math.cos(tw*DG),math.sin(tw*DG);x,v=x*c+v*s,v*c-x*s;rr=[0,.30,.56,.80,1.04];ns=14;P=[p+n*dep*a];U=[at.uv(tex,.5,.5)];ph=rs.rand()*6.28
    for r in rr[1:]:
        for i in range(ns):t=i/ns*2*np.pi;z=dep*a*(1-r**2.0)+.030*a*math.sin(5*t+ph+r*8)*r-.03*a*(r>1);P.append(p+x*(r*a*math.cos(t))+v*(r*b*math.sin(t))+n*z);U.append(at.uv(tex,np.clip(.5+.5*r*math.cos(t),0,1),np.clip(.5-.5*r*math.sin(t),0,1)))
    F=[(0,1+i,1+(i+1)%ns) for i in range(ns)]
    for j in range(len(rr)-2):
        for i in range(ns):q=1+j*ns+i;q2=1+j*ns+(i+1)%ns;F+=[(q,q+ns,q2),(q2,q+ns,q2+ns)]
    P=np.array(P);F,N=orient(P,np.array(F),np.repeat(n[None],len(P),0));wh=tex in('c9','c10','p9');e9=np.r_[1.0,np.repeat([(1.0,.97,.80,.42),(1.05,1.0,.82,.48)][wh],ns)];add(P,F,np.array(U),[hw(d)]*len(P),nz(N*.8+n*.2),sh*1.07*e9,gloss,'rose');RO.append((d,(a/RAD[0]+b/RAD[1])/2))
def dr(dx,dy,z=1):
    x,y=dx/196,dy/176;q=1-x*x-y*y;l=math.hypot(x,y)
    if q<.02:x,y=x/l*.99,y/l*.99;q=.02
    return V3(x,y,z*math.sqrt(q))
for t,dx,dy,k in (('r1',5,88,1.10),('c10',-100,62,1.22),('r7',-150,-8,1.10),('r8',-24,-2,1.12),('c9',66,-2,1.12),('r12',-92,-52,1.12),('c10',14,-90,1.06),('r11',138,-46,1.14),('r13',-112,-108,1.12),('p9',98,-118,.88)):rose(t,dr(dx,dy),k)
for t,dx,dy,k in (('r12',-18,84,1.08),('c9',96,58,1.16),('r7',150,-10,1.10),('r8',28,-4,1.12),('c9',-62,2,1.12),('c10',88,-58,1.10),('r1',-6,-90,1.05),('r11',-138,-48,1.14),('r8',-118,56,.98),('r13',116,-112,1.12)):rose(t,dr(dx,dy,-1),k)
for t,d,k in (('c10',V3(.93,.52,.30),1.04),('c9',V3(.985,.02,-.10),1.12),('r12',V3(.93,-.48,.30),1.06),('r11',V3(.90,.50,-.50),1.0),('c9',V3(.90,-.54,-.46),1.0),('r11',V3(-.93,.52,.30),1.04),('c9',V3(-.985,.02,-.10),1.12),('r12',V3(-.93,-.48,.30),1.06),('r8',V3(-.90,.50,-.50),1.0),('p9',V3(-.90,-.54,-.46),1.0),('r8',V3(.80,-.90,.10),.92),('r8',V3(-.80,-.90,-.10),.92),('p9',V3(.22,1,-.02),1.0),('c10',V3(-.46,.95,.06),.96),('r8',V3(.62,.80,-.40),.95),('c9',V3(-.30,.72,-.62),.98)):rose(t,d,k,.90)
# 꽃망울: 바깥으로 비죽 솟는다
def bud(tex,d,k=1.12,out=.30):
    k*=1.22;d=nz(d);b0=CEN+d*RAD*.80;tp=CEN+d*RAD*(1.0)+d*out;m=T_[tex][1];h,w=m.shape;L=h*PX*k;up=nz(d+V3(0,.35,0));c=b0+up*(out*.55);r=w*PX*k/2;x=nz(np.cross(up,V3(0,0,1)) if abs(up[2])<.9 else np.cross(up,V3(1,0,0)));f=nz(np.cross(x,up))
    a=M.n;loft(M,at,tex,[(c+up*L*(.5-v),max(.004,r*q),max(.004,r*q),x,f) for v,q in ((.0,.12),(.10,.50),(.30,.86),(.55,.98),(.80,.80),(.96,.36))],hw(d),12,9,(1,1,1),0.,'sin',(.0,1.),tag='bud');SH.append(np.full(M.n-a,1.05))
for t,d,k in (('b6',dr(-160,104),1.05),('b5',dr(-18,168),1.12),('b5',dr(70,150),1.05),('b6',dr(152,54),1.08),('b6',dr(-150,70,-1),1.0),('b5',dr(40,160,-1),1.12),('b6',dr(158,92,-1),1.05)):bud(t,d,k)
# 잎: 장미 사이 빈틈에서 바깥으로
LV=['la','lc','lk','lb','lf','li','lh']
def leaf(d,k=1.2,tilt=0.,L0=.62,i=0,out=None):
    d=nz(d);t=LV[i%len(LV)];m=T_[t][1];h,w=m.shape;Lg=h*PX*k;b0=CEN+d*RAD*L0;side=nz(np.cross(d,V3(0,1,0)) if abs(d[1])<.93 else V3(1,0,0));n=nz(np.cross(side,d));n=n if n[1]>=0 else -n;zz=V3(0,0,1 if d[2]>=-.05 else -1);n=nz(n*.55+zz*(1-abs(d[2]))*1.0+d*.25);n=nz(n-d*(n@d)*.8);sd=nz(np.cross(d,n));c,s=math.cos(tilt*DG),math.sin(tilt*DG);sd,n=sd*c+n*s,n*c-sd*s;C=[];q=np.linspace(0,1,5)
    for v in q:C.append(b0+d*Lg*v+n*(.10*math.sin(v*2.6)-.16*v*v)*Lg-V3(0,.10*v*v*Lg,0))
    C=np.array(C);sd=np.broadcast_to(sd,C.shape);n=np.broadcast_to(n,C.shape);a=M.n;card(M,at,t,C,sd,n,w*PX*k,[hw(d,.75)]*5,3,.16,0.,1.,(1,1,1),0.,None,False,'leaf',False,(0,1),False);SH.append(np.full(M.n-a,1.05))
g=(1+5**.5)/2;cand=[]
for i in range(900):y=1-2*(i+.5)/900;r=math.sqrt(1-y*y);a=2*np.pi*i/g;cand.append(V3(r*math.cos(a),y,r*math.sin(a)))
cand=np.array(cand);cand=cand[cand[:,1]>-.80];dist=np.min([np.arccos(np.clip(cand@nz(d),-1,1))-q*.86 for d,q in RO],axis=0);pick=[]
for _ in range(56):
    j=int(np.argmax(dist));pick.append(cand[j]);dist=np.minimum(dist,np.arccos(np.clip(cand@cand[j],-1,1))-.22)
for i,d in enumerate(pick):leaf(d,1.50+.30*rs.rand(),rs.uniform(-24,24),.70,i)
for i in range(11):   # 목을 감추는 처진 잎
    a=(i+.3)/11*2*np.pi;d=nz(V3(math.sin(a),-1.25+.25*rs.rand(),math.cos(a)));leaf(d,1.55,rs.uniform(-14,14),.68,i+3)
# 밑면: 줄기에서 바깥으로 겹겹이 편 잎. 고개를 젖혀도 꽃다발 속의 어둠이 구멍처럼 보이지 않는다
for q,(n9,r0,r1,ph0) in enumerate(((9,.03,.34,.0),(10,.13,.41,.35))):
    for i in range(n9):
        a=(i+ph0)/n9*2*np.pi;t=LV[(i*3+q)%len(LV)];m=T_[t][1];o9=V3(math.sin(a),0,math.cos(a));C=[];N9=[]
        for v in np.linspace(0,1,5):
            rr=r0+(r1-r0)*v;y=-RAD[1]*(.93-.03*q)*math.sqrt(max(.02,1-(rr/.60)**2))-.012*math.sin(v*3.1);C.append(CEN+o9*rr+V3(0,y,0));N9.append(nz(o9*rr/.36-V3(0,1,0)*.9))
        C=np.array(C);N9=np.array(N9);sd=nz(np.cross(o9,V3(0,-1,0)));a0=M.n;card(M,at,t,C,np.broadcast_to(sd,C.shape),N9,.34+.04*q,[hw(nz((q9-CEN)/RAD)) for q9 in C],3,.16,0.,1.,(1,1,1),0.,None,False,'lund',False,(0,1),False);SH.append(np.full(M.n-a0,1.0))
def blob(c,r,W,sh,tex='under',nu=18,nv=11):
    c=np.array(c,float);P=[];U=[]
    for i in range(nv):
        v=i/(nv-1)*np.pi
        for j in range(nu+1):u=j/nu*2*np.pi;k=1+.05*math.sin(4*u+5*v);P.append(c+V3(r[0]*math.sin(v)*math.cos(u)*k,r[1]*math.cos(v)*k,r[2]*math.sin(v)*math.sin(u)*k));U.append(at.uv(tex,.05+.9*abs((j/nu*4)%2-1),.05+.9*i/(nv-1)))
    P=np.array(P);F,N=orient(P,quads(nv,nu+1),nz((P-c)/np.array(r)**2));add(P,F,np.array(U),[W or hw(nz((p-c)/np.array(r))) for p in P],nz((P-c)/np.array(r)**2),sh,0,'in',(.72,.86,.60))
blob(CEN,RAD*.80,None,1.0)   # 송이 무리와 함께 납작해진다
# ================= 가위: 허리에 단 작은 것 하나, 치마 속에 감춘 큰 것 하나 =================
def tube(P,r,tex,W,ns=8,closed=False,gloss=.6,sh=1.05,flat=1.,nrm=None,tag='gold',urep=1.):
    P=np.array(P,float);n=len(P);r=np.broadcast_to(np.asarray(r,float),(n,));T9=np.gradient(P,axis=0) if not closed else np.roll(P,-1,0)-np.roll(P,1,0);T9=nz(T9);u=nrm if nrm is not None else (V3(0,1,0) if abs(T9[0][1])<.9 else V3(1,0,0));Q=[];U=[];Nn=[];m=n+1 if closed else n
    for i in range(m):
        j=i%n;a=nz(u-T9[j]*(u@T9[j]));b=np.cross(T9[j],a)
        for k in range(ns+1):t=k/ns*2*np.pi;d=a*math.cos(t)*flat+b*math.sin(t);Q.append(P[j]+d*r[j]);Nn.append(d);U.append(at.uv(tex,(i/(m-1)*urep)%1.0001,.02+.96*k/ns))
    Q=np.array(Q);F,N=orient(Q,quads(m,ns+1),np.array(Nn));add(Q,F,np.array(U),W if isinstance(W,list) else [W]*len(Q),nz(np.array(Nn)),sh,gloss,tag)
def scissor(o,z,a,n,k,WA,WB,open_=0.,ns=8,gap=.011,wk=1.,hl=1.):
    """o 축 자리, z 날 방향, a 벌어지는 쪽, n 두께 방향"""
    for q,W in ((1,WA),(-1,WB)):
        th=q*open_*DG/2;z1=z*math.cos(th)+a*math.sin(th);a1=a*math.cos(th)-z*math.sin(th);f=lambda zz,aa,nn=0.:o+(z1*zz+a1*aa+n*(nn+q*gap))*k;L=.86;P=[];U=[];Nn=[];zs=np.array([-.05,0,.10,.24,.42,.60,.74,.83,L])
        for i,zz in enumerate(zs):
            w=.088*wk*(1-max(0,zz/L)**2.2)+.004;bk=q*(.62*w+.012*(1-zz/L));ct=q*(-.38*w);t=.0095*(1-.7*max(0,zz)/L)
            for e,(aa,nn) in enumerate(((bk,0),(bk*.35+ct*.65,t),(ct,0),(bk*.35+ct*.65,-t),(bk,0))):P.append(f(zz,aa,nn));U.append(at.uv('blade',.03+.94*(zz+.05)/(L+.05),(.02,.55,.98,.55,.02)[e]));Nn.append(a1*(aa-(bk+ct)/2)*8+n*nn*60)
        P=np.array(P);Nn=np.array(Nn);F,N=orient(P,quads(len(zs),5),Nn);add(P,F,np.array(U),[W]*len(P),nz(N),1.18,.99,'blade')
        s=-q;sh=[f(.03*hl,0),f(-.04*hl,s*.012),f(-.11*hl,s*.050*hl),f(-.18*hl,s*.082*hl),f(-.25*hl,s*.098*hl)];tube(cat(np.array(sh),np.linspace(0,4,9)),np.array([.030,.027,.022,.024,.017,.021,.016,.020,.017])*k,'gold',W,ns,nrm=n)
        c=(-.395*hl,s*.128*hl);rg=[f(c[0]+.150*hl*math.cos(t),c[1]+.102*hl*math.sin(t)*(1+.10*math.cos(t))) for t in np.linspace(0,2*np.pi,20,endpoint=False)];tube(rg,.0185*k,'gold',W,ns,True,nrm=n,urep=3)
    pv=[o+n*(e*k) for e in (-.030,-.024,.024,.030)];tube(pv,np.array([.012,.026,.026,.012])*k,'gold',WA,ns,nrm=a)
GS=V3(0,.66,0);R.add('gs',GS,GS+Z_*.5,'root');R.add('gsA',GS,GS+Z_*.9,'gs');R.add('gsB',GS,GS+Z_*.9,'gs');GA=M.n
scissor(GS,Z_,X_,V3(0,1,0),1.15,{'gsA':1.},{'gsB':1.},wk=1.75,hl=.66);GB=M.n
# 속치마: 겉치마가 퍼지면 드러나는 검붉은 주름단 셋. 고리마다 뼈가 있어 무너질 때 등불처럼 접힌다
PY=(1.19,.80,.42,.03)
for i,y in enumerate(PY):R.add(f'p{i}',(0,y,0),(0,y+.1,0),'root')
def petti():
    a0=M.n;tiers=((1.20,.80,.150,.330),(.86,.42,.300,.450),(.47,.03,.420,.560))
    for (y0,y1,r0,r1) in tiers:
        nu,nv=36,5;P=[];U=[];W=[];Nn=[];sh=[]
        for j in range(nv):
            v=j/(nv-1);y=y0+(y1-y0)*v;r=r0+(r1-r0)*(v**.8);x=float(np.interp(-y,[-q for q in PY],[0,1,2,3]));b=int(min(x,2));f=x-b
            for i in range(nu+1):p=i/nu*2*np.pi;rr=r+.020*v*math.cos(p*12+y0*9)+.010*(v>.9)*math.cos(p*18);P.append(V3(math.sin(p)*rr,y,math.cos(p)*rr));Nn.append(nz(V3(math.sin(p),.35,math.cos(p))));U.append(at.uv('hR',.06+.88*abs((i/nu*8)%2-1),.02+.96*v));W.append({f'p{b}':1-f,f'p{b+1}':f});sh.append(.50+.34*v)
        P=np.array(P);Nn=np.array(Nn);F,N=orient(P,quads(nv,nu+1),Nn);add(P,F,np.array(U),W,nz(N*.6+Nn*.4),np.array(sh),0,'pet')
petti()
c9=sk(np.float64(20*DG),.245,.075);R.add('cs',sk(np.float64(20*DG),.09,.03),c9,'skirt');nn=skn(np.float64(20*DG),.30);dn=nz(sk(np.float64(20*DG),.40)-sk(np.float64(20*DG),.20));sd=np.cross(nn,dn);scissor(c9,dn,sd,nn,.235,{'cs':1.},{'cs':1.},26,6,.016)
tube([sk(np.float64(20*DG),.05,.03),sk(np.float64(20*DG),.10,.05),c9-dn*.115+nn*.004],.008,'rbP',{'cs':1.},5,gloss=0,tag='cord')
R.add('cp',sk(np.float64(33*DG),.09,.03),sk(np.float64(33*DG),.30,.07),'skirt');p=33*DG;C=np.array([sk(np.float64(p),s,o) for s,o in ((.08,.035),(.16,.062),(.24,.070),(.315,.074))]);card9('spn',C,-V3(math.cos(p),0,-math.sin(p)),skn(np.float64(p),.2),T_['spn'][1].shape[1]*PX*1.05,{'cp':1.},'spn',3,1.15,.5,.10)
# ================= 바늘과 붉은 실(평소에는 몸속) =================
R.add('nd',(0,.62,-.10),(0,.10,-.10),'root');nz_=[V3(0,y,-.10) for y in (.08,.16,.30,.60,.90,1.02)];tube(nz_,np.array([.003,.013,.020,.023,.021,.018]),'ndl',{'nd':1.},8,gloss=.8,sh=1.25,tag='ndl');e=[V3(.030*math.cos(t),1.075+.060*math.sin(t),-.10) for t in np.linspace(0,2*np.pi,14,endpoint=False)];tube(e,.0145,'ndl',{'nd':1.},6,True,gloss=.8,sh=1.25,nrm=V3(0,0,1),tag='ndl')
NT=8
for i in range(NT+1):R.add(f'th{i}',(0,.30+.07*i,-.02),(0,.37+.07*i,-.02),'root')
P=[];W=[]
for i in range(NT*3+1):x=i/3;a=int(min(x,NT-1));f=x-a;f=f*f*(3-2*f)*0+f;P.append(V3(0,.30+.07*x,-.02));W+= [{f'th{a}':1-f,f'th{a+1}':f}]*7
tube(P,.0095,'rbP',W,6,gloss=0,sh=1.6,tag='thr',urep=4)
# ================= 그늘 =================
P9,N9,UV9,TI9,W9,F9=M.arrays();SH=np.concatenate(SH);assert len(SH)==len(P9),(len(SH),len(P9))
hid=np.zeros(len(P9),bool)
for t,a,b in M.tag:
    if t in('thr','ndl','pet'):hid[a:b]=1
hid[GA:GB]=1   # 치마 속에 감춘 큰 가위는 그늘을 드리우지 않는다
kf=~hid[F9[:,0]];print('꼭짓점',M.n,'면',len(F9),'뼈',len(R.order),round(time.time()-t0,1),'초')
ck='/tmp/s85/ao.npz';key=np.array([round(float(np.abs(P9).sum()),4),round(float(np.abs(N9).sum()),3),len(F9)])
if os.path.exists(ck) and np.allclose(np.load(ck)['k'],key):q=np.load(ck)['q']
else:q=vox_ao(P9,N9,F9[kf]);np.savez(ck,q=q,k=key)
q[hid]=.95
for t,a,b in M.tag:
    if t in('lund','in'):q[a:b]=np.maximum(q[a:b],.74 if t=='lund' else .60)   # 쓰러지며 드러나는 밑면이 시커멓게 뚫려 보이지 않게
print('그늘',np.percentile(q[~hid],[5,25,50,75,95]).round(2),round(time.time()-t0,1),'초')
LV9=.98;gr=np.interp(P9[:,1],[0,.25,.8,1.3],[.80,.90,1.,1.02]);k=np.clip(.36+.69*np.clip(q,0,1)**1.02,0,1.05)*gr*LV9;o=0
for ti in M.TI:n=len(ti);ti[:,:3]=np.clip(ti[:,:3]*.72*(k*SH)[o:o+n,None],0,1);o+=n
if __name__=='__main__':
    import lady_mo as MO
    clips,meta,X=MO.build(R,SL,K,SJ);r4=lambda a:[round(float(x),4) for x in a];X['paint']=dict(rim=.45,spec=.55,far=.90)
    X['feathers']=[[*r4([*at.uv(n,0.,0.),*at.uv(n,1.,1.)]),round(w/h,3),round(s,3)] for n,w,h,s in (('pet0',26,34,.17),('pet1',22,28,.15),('pet2',24,30,.16))];X['shed']=MO.SHED;X['flat']=[dict(b='gs')]
    # 그림판이 넓어질 곳: 치맛단·가윗날·바늘·소매·꽃 뼈마다 가장 먼 꼭짓점
    far={}
    for i,w in enumerate(M.W):
        b=max(w,key=w.get)
        if b in X['tails'] or not (b[0]=='k' and b[-1]=='c' or b in('gsA','gsB','nd','gt','gf','gb','gl','gr') or b[:2] in('th','sL','sR')):continue
        v=P9[i]-np.asarray(R.J[b]);d=float(v@v)
        if d>far.get(b,(0,))[0]:far[b]=(d,v)
    X['reach']={b:r4(v) for b,(d,v) in far.items()};print('넓힐 곳',len(far))
    b=io.BytesIO();Image.fromarray(at.im).save(b,'PNG',compress_level=1);Image.fromarray(at.im).save('/tmp/s85/atlas.png',compress_level=1);json.dump(M.tag,open('/tmp/s85/tags.json','w'));os.makedirs('/tmp/s85/out',exist_ok=True)
    print(glb('/tmp/s85/out/root.glb',R,M,b.getvalue(),clips,X),round(time.time()-t0,1),'초')
