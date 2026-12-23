# Neon's abyss spear rebuilt on its own silhouette: wave-cut blade, three pairs of thorns, ringed collar, long wrapped grip, spiked butt.
# one closed lathe + blade + thorns, one painted sheet (colour, glow, orm). y runs along the shaft, x = edge side, z = flat side; origin between the hands.
import sys;sys.path[:0]=['/tmp/w/tex','/tmp/w/rig','/tmp/w/h']
import numpy as np,cv2
from scipy.interpolate import PchipInterpolator as PI,CubicSpline
from PIL import Image,ImageDraw
W,H=2048,608;LH=224          # sheet; the upper strip belongs to the lathe
Y0,Y1=-.610,.770             # lathe span
BX,BY,BW,BHH=0,LH+8,1240,376 # blade panel (tip to the right)
TX,TY,TW,TH=1264,LH+8,776,376# thorn panel
B0,B1=.712,1.172
V=[];N_=[];U=[];F=[];n=0
def add(P,uv,f):
    global n
    V.append(np.asarray(P,float));U.append(np.asarray(uv,float));F.append(np.asarray(f,int)+n);n+=len(P)
def grid(P,uv,wrap=False,flip=False):
    """P: rows x cols x 3"""
    a,b=P.shape[:2];i=np.arange(a*b).reshape(a,b);q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4);f=np.r_[q[:,[0,1,2]],q[:,[0,2,3]]]
    add(P.reshape(-1,3),uv.reshape(-1,2),f[:,::-1] if flip else f)
# ---- lathe -------------------------------------------------------------
ring=lambda y,h,r,b:[(y-h,b),(y-h*.95,b+(r-b)*.62),(y-h*.5,r),(y+h*.5,r),(y+h*.95,b+(r-b)*.62),(y+h,b)]
S=.0150;G=.0172
prof=[(-.610,.0002),(-.592,.0055),(-.560,.0125),(-.525,.0185),(-.500,.0225),(-.484,.0235),(-.474,.0185),(-.468,.0165)]+ring(-.452,.011,.0232,.0165)+[(-.436,S),(-.400,S),(-.345,S)]+ring(-.322,.009,.0208,S+.0005)+[(-.309,G),(-.15,G),(0,G),(.15,G),(.289,G)]+ring(.302,.009,.0208,S+.0005)+[(.315,S),(.40,S),(.50,S),(.585,S)]+ring(.600,.010,.0215,S+.0005)+[(.614,.0165),(.630,.0190)]+ring(.648,.011,.0320,.0210)+[(.664,.0235),(.676,.0255)]+ring(.692,.013,.0365,.0262)+[(.708,.0262),(.722,.0235),(.738,.0190),(.752,.0120),(.766,.0002)]
prof=np.array(sorted(prof,key=lambda p:p[0]));prof=prof[np.r_[True,np.diff(prof[:,0])>1e-5]];M=18
a=np.linspace(0,2*np.pi,M+1);P=np.stack([prof[:,1,None]*np.sin(a),np.repeat(prof[:,0,None],M+1,1),prof[:,1,None]*np.cos(a)],-1)
uv=np.stack([np.repeat(((prof[:,0]-Y0)/(Y1-Y0)*W)[:,None],M+1,1)/W,np.repeat((2+a/(2*np.pi)*(LH-4))[None],len(prof),0)/H],-1);grid(P,uv,flip=True);nl=n
# ---- blade: left side is cut in three waves, right side one full leaf -------------------------------------------------
s_=lambda y:(np.asarray(y)-.722)*1.105+.722
kL=[(.712,.016),(.735,.021),(.760,.030),(.790,.050),(.8215,.0735),(.836,.0775),(.8475,.062),(.858,.0535),(.876,.0600),(.8925,.0640),(.905,.0505),(.915,.0445),(.935,.0475),(.956,.0480),(.972,.0370),(.985,.0325),(1.02,.0265),(1.07,.0140),(1.115,.0035),(1.129,.0003)]
kR=[(.712,.016),(.735,.022),(.765,.034),(.800,.0520),(.835,.0625),(.865,.0615),(.905,.0535),(.955,.0415),(1.01,.0270),(1.065,.0130),(1.110,.0035),(1.129,.0003)]
fL=PI(s_([k[0] for k in kL]),[k[1] for k in kL]);fR=CubicSpline(s_([k[0] for k in kR]),[k[1] for k in kR]);ys=np.unique(np.r_[s_([k[0] for k in kL]),np.linspace(B0,s_(1.129),44)]);ys=ys[np.r_[True,np.diff(ys)>.0022]]
th=PI([B0,.76,.84,1.0,1.12,B1],[.0165,.0215,.0200,.0135,.0055,.0004]);B1=ys[-1]
cu=np.array([-1,-.985,-.70,-.42,-.17,-.075,0,.075,.17,.42,.70,.985,1.]);cz=np.array([0,.045,.44,.74,1.,.93,.52,.93,1.,.74,.44,.045,0])
w=np.where(cu[None]<0,np.maximum(fL(ys),2e-4)[:,None],np.maximum(fR(ys),2e-4)[:,None]);X=cu[None]*w;Z=cz[None]*th(ys)[:,None]*np.minimum(1,.35+w.max(1)/.03*.65)[:,None];SX=.082
buv=lambda x,y:np.stack([(BX+6+(y-B0)/(B1-B0)*(BW-12))/W,(BY+BHH/2+x/SX*(BHH/2-6))/H],-1)
YY=np.repeat(ys[:,None],len(cu),1);grid(np.stack([X,YY,Z],-1),buv(X,YY),flip=True);grid(np.stack([X,YY,-Z],-1),buv(X,YY));nb=n
# ---- thorns ------------------------------------------------------------
def thorn(sg,y0,x0,dx,dy,r,sc,zs=.62):
    t=np.linspace(0,1,9);cx=x0+dx*(1-(1-t)**1.9);cy=y0+dy*(t**1.35);T=np.stack([np.gradient(cx),np.gradient(cy)],1);T/=np.linalg.norm(T,axis=1)[:,None];Nn=np.stack([T[:,1],-T[:,0]],1);R=r*(1-t)**.72+2e-4;b=np.linspace(0,2*np.pi,9)
    P=np.stack([sg*(cx[:,None]+Nn[:,0,None]*R[:,None]*np.cos(b)),cy[:,None]+Nn[:,1,None]*R[:,None]*np.cos(b),zs*R[:,None]*np.sin(b)*1.0],-1);uv=np.stack([(TX+6+np.repeat(t[:,None],9,1)*(TW-12))/W,(TY+6+np.repeat((b/(2*np.pi))[None],9,0)*(TH-12))/H],-1);grid(P,uv,flip=sg<0)
for sg in(1,-1):thorn(sg,.640,.012,.058,.100,.0135,1);thorn(sg,.684,.012,.066,.104,.0150,1);thorn(sg,.706,.008,.040,.092,.0120,1)
V=np.concatenate(V);U=np.concatenate(U);F=np.concatenate(F)
# drop needles, orient outward, smooth normals with a 34 degree crease
f=V[F];ar=np.linalg.norm(np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]),axis=1);F=F[ar>2e-9][:,::-1]
def corner(V,F,deg=34):
    k=np.unique(np.round(V*1e5).astype(int),axis=0,return_inverse=True)[1].reshape(-1);G=k[F];fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);u=fn/np.linalg.norm(fn,axis=1)[:,None];o=np.zeros((len(F),3,3));L=[[] for _ in range(k.max()+1)]
    for i,g in enumerate(G):
        for j in g:L[j].append(i)
    c=np.cos(np.radians(deg))
    for i,g in enumerate(G):
        for j in range(3):q=np.array(L[g[j]]);q=q[u[q]@u[i]>c];v=fn[q].sum(0);o[i,j]=v/np.linalg.norm(v)
    return o
CN=corner(V,F)
def signed(V,F,lo,hi):
    q=F[(F.min(1)>=lo)&(F.max(1)<hi)];p=V[q];return np.einsum('ij,ij->i',p[:,0],np.cross(p[:,1],p[:,2])).sum()/6
if __name__=='__main__':
    print('tris',len(F),'volumes',signed(V,F,0,nl),signed(V,F,nl,nb),signed(V,F,nb,len(V)))
    np.savez('/tmp/w/tex/neon-spear.npz',V=V,F=F,CN=CN,UV=U[F])
    np.savez('/tmp/w/h/neon/spear-form.npz',ys=ys,L=fL(ys),R=fR(ys),prof=prof,B=[B0,B1])
