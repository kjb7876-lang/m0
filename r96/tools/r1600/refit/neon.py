"""Neon, the back: a dark tabard with steel edges and a lit sign down its middle, two pointed side tails with a lit star in the corner, green black cloth instead of brown, a steel crest at the waist (after her 2D back and the portrait)"""
import sys;sys.path.insert(0,'/tmp/w/r30')
from kit import *
s=Hero('neon');SK,BODY=0,1;print('faces',len(s.F))
bump=lambda a,c,w:np.clip(1-np.abs(a-c)/w,0,1);mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
def warp(V):      # five points: the tabard, two tails, two at the front edges
    A=np.degrees(np.arctan2(np.abs(V[:,0]),V[:,2]));D=.012*bump(A,180,15)**.8-.090*bump(A,156,17)+.028*bump(A,127,20)-.060*bump(A,98,16)-.036*ss(80,110,A);t=ss(.62,.24,V[:,1])**1.3;Q=V.copy();Q[:,1]-=D*t;rad=unit(V*[1,0,1]);return Q+rad*(.022*bump(A,127,24)*t-.016*np.exp(-((V[:,1]-.80)/.09)**2)*ss(60,90,A)*ss(178,160,A))[:,None]
s.bake();P,N,pt=s.P,s.NN,s.pt;x,y,z=P.T;ax=np.abs(x);sg=np.where(x>=0,1,-1);o=s.C[s.m].copy();em=s.E[s.m].copy();rgh=s.O[s.m].copy();l0=lum(o)
put=lambda t,c:globals().__setitem__('o',mix(o,np.asarray(c)*np.ones(3),np.clip(t,0,1)));lit=lambda t,c:globals().__setitem__('em',np.maximum(em,np.clip(t,0,1)[:,None]*np.asarray(c)))
ang=np.degrees(np.arctan2(ax,z));R_=np.hypot(x,z);k=pt==SK;out=(N*unit(P*[1,0,1])).sum(1);lin=k&(out<.05);cl=k&~lin;bk=cl&(ang>60)
n1,n2=noise3(P,14.,3),noise3(P,38.,4);vert=noise3(np.stack([ang*sg/4.4,y*.9,0*x],1),1.,8);vert2=noise3(np.stack([ang*sg/1.8,y*1.4,0*x],1),1.,9)
CLO=np.array([.050,.078,.076]);TAB=np.array([.058,.062,.078]);ST=np.array([.44,.47,.47]);GL=np.array([.16,.95,.66]);EM=np.array([.05,.80,.52])
old=em.sum(1)>.05;rel=np.clip(l0/np.median(l0[bk&~old]),.55,1.6);rel=np.where(old,1.,rel);fold=np.clip(.55*vert+.35*vert2,-1.2,1.2)
sh=(rel**.7*(1+.16*fold-.22*ss(.25,.95,-fold)))[:,None];kk=k;o[kk]=(CLO*sh)[kk];em[kk]=0;o[lin&kk]*=.75;rgh[kk,1]=.72
# warped place on the cloth: a = way round from the middle of the back, h = height after the cut
Pw=warp(P);h=Pw[:,1];a=np.radians(180-ang)*(.20+.55*(R_-.20)*0+.30*ss(.95,.25,y)*.62);wt=np.interp(h,[.20,.95],[.118,.062]);tab=cl&(a<wt);e=wt-a
o=np.where(tab[:,None],TAB*sh,o)
hem=.194;tip=e*.62      # the tabard ends in a point
edge=np.minimum(e*.9,(h-(hem+.012)-a*.45)*.9);T=tab&(h<.945)
def trim(d,m):      # steel band with a dark groove
    put(ss(.0135,.0118,d)*(d>-.02)*m,ST*(1+.22*n2[:,None])*(.75+.4*rel[:,None]));put(line(d-.0068,.0014)*m*.85,CLO*.4);put(line(d-.0145,.0016)*m*.9,CLO*.35);globals()['rgh'][:,1]=np.where((d<.0135)&m,.42,rgh[:,1]);globals()['rgh'][:,2]=np.where((d<.0135)&m,.6,rgh[:,2])
put(ss(.030,.0,-e)*(cl&(e<0)&(h<.945))*.55,CLO*.35)       # shade the tabard throws on the skirt
trim(edge,T)
# side tails: seam, band along the hem
E=rim(s,SK);Ea=np.degrees(np.arctan2(np.abs(E[:,0]),E[:,2]));sE=np.degrees(np.arctan2(E[:,0],E[:,2]));low=np.array([E[np.abs((sE-q+180)%360-180)<7,1].min(initial=9) for q in np.arange(-180,180,3)]);E=E[(E[:,1]<low[((sE+180)//3).astype(int)%120]+.042)|(Ea<50)];de,_=cKDTree(E).query(P,distance_upper_bound=.3,workers=4);de=np.where(np.isfinite(de),de,.3)
sd=cl&~tab&(ang>62);trim(de-.002,sd&(y<.62));s2=np.abs(a-(.215+.05*ss(.9,.3,y)));put(line(s2,.0032)*sd*.9,CLO*.35);put(line(s2-.0055,.0018)*sd*.6,ST*.55)
# ---- signs ---------------------------------------------------------------------------------------
def sign(d,m,w=.0032):
    t=ss(w+.0012,w-.0010,d)*m;put(line(np.maximum(d-w,0),.0065)*m*.55,GL*.28);put(t,GL);lit(t*1.0,EM);lit(line(np.maximum(d-w,0),.0075)*m*.28,EM)
seg=lambda u,v,ua,va,ub,vb:(lambda q:np.hypot(u-ua-q*(ub-ua),v-va-q*(vb-va)))(np.clip(((u-ua)*(ub-ua)+(v-va)*(vb-va))/((ub-ua)**2+(vb-va)**2),0,1))
def arc(u,v,cu,cv,r,t0,t1):t=np.degrees(np.arctan2(v-cv,u-cu))%360;q=(t-t0)%360<(t1-t0)%360;ends=np.minimum(np.hypot(u-cu-r*np.cos(np.radians(t0)),v-cv-r*np.sin(np.radians(t0))),np.hypot(u-cu-r*np.cos(np.radians(t1)),v-cv-r*np.sin(np.radians(t1))));return np.where(q,np.abs(np.hypot(u-cu,v-cv)-r),ends)
dia=lambda u,v,cu,cv,ru,rv:(np.abs(u-cu)/ru+np.abs(v-cv)/rv-1)*min(ru,rv)*.8
u,v=a,h;D=np.minimum.reduce([seg(u,v,0,.30,0,.60),seg(u,v,0,.655,0,.74),seg(u,v,0,.50,.030,.535),arc(u,v,.034,.405,.034,100,265),arc(u,v,.052,.330,.030,95,290)+.0004,seg(u,v,0,.240,.050,.290),seg(u,v,0,.69,.020,.69)])
taper=.0030;sign(D,T&(edge>.018),taper);sign(dia(u,v,0,.315,.0135,.050),T,.0);sign(dia(u,v,0,.625,.0085,.020),T,.0);sign(dia(u,v,0,.77,.0065,.016),T,.0)
sm=sd&(z<.05);cu,cv=.330,.250;u2=u;D2=np.minimum.reduce([seg(u2,v,cu,cv+.03,.285,.62),seg(u2,v,cu-.085,cv+.005,cu-.02,cv),arc(u2,v,cu-.030,cv+.085,.036,150,330)]);sign(D2,sm&(de>.016),.0027)
st=(np.abs(u2-cu)/.030)**.6+(np.abs(v-cv)/.040)**.6;sign((st-1)*.012,sm&(de>.012),.0)
# ---- the back plate: a lit line down the spine ----------------------------------------------------
b=(pt==BODY)&(z<-.02)&(y>1.02)&(y<1.36);D3=np.minimum(np.where((y>1.06)&(y<1.30),ax,9.),dia(ax,y,0,1.225,.012,.034));sign(D3,b,.0022)
s.C[s.m]=np.clip(o,0,1);s.E[s.m]=np.clip(em,0,1);s.O[s.m]=rgh
# ---- crest at the waist ---------------------------------------------------------------------------
s.grow(150);CR=s.room(150,130);cr=np.array([(0,1.062),(.026,1.036),(.066,1.044),(.054,.998),(.030,.968),(.0,.915),(-.030,.968),(-.054,.998),(-.066,1.044),(-.026,1.036)]);poly(s,cr,.0135,CR,[BODY,SK],bevel=.006)
def pic(u,v):
    X,Y=(u-.5)*2,(v-.5)*2;c=np.ones(u.shape+(3,))*ST*(.80-.28*Y)[...,None];
    def P_(c,t,col):t=np.clip(t,0,1)[...,None];return c*(1-t)+np.asarray(col)*t
    c=P_(c,line(np.abs(X),.035)*(Y<.75)*.8,ST*.3);c=P_(c,line(np.abs(X)*.8+Y*.55-.05,.03)*.7,ST*.35);d=np.abs(X)/.16+np.abs(Y+.15)/.30;c=P_(c,ss(1.3,1.2,d),ST*.25);c=P_(c,ss(1.0,.9,d),GL);return c
s.fill(CR,pic,lambda u,v:(ss(1.0,.85,np.abs((u-.5)*2)/.16+np.abs((v-.5)*2+.15)/.30))[...,None]*EM,.36,.7)
# ---- cut -------------------------------------------------------------------------------------------
s.weld();V=s.V;kv=np.zeros(len(V),bool);kv[np.unique(s.F[s.L==SK])]=True;k=kv&(V[:,1]<.95)&(np.degrees(np.arctan2(np.abs(V[:,0]),V[:,2]))>58);V1=np.where(k[:,None],warp(V),V);
# ---- R2912: one lock of the pony tail stands 20 cm off its bones. at rest it is a pretty curl down the back, but when the hair flies back the camera sees it over her head as a feeler: locks further out than CURL keep a third of what is over it
jt=s.J['joints'];ch=np.array([-np.fromfile('/tmp/w/r30/raw/neon.ibm','<f4').reshape(-1,16)[jt.index(f'Tail_{q}'),12:15] for q in range(10)]);tb=np.isin(s.JO,[jt.index(f'Tail_{q}') for q in range(10)]);hw=(s.W*tb).sum(1)/255.
CURL=.070;q0,q1=ch[:-1],ch[1:];d=q1-q0;tq=np.clip(((V1[:,None]-q0)*d).sum(2)/(d*d).sum(1),0,1);c_=q0+tq[...,None]*d;r_=np.linalg.norm(V1[:,None]-c_,axis=2);i_=r_.argmin(1);n_=np.arange(len(V1));c_=c_[n_,i_];r_=r_[n_,i_];f_=np.where(r_>CURL,(CURL+(r_-CURL)*.34)/np.maximum(r_,1e-6),1.);f_=1+(f_-1)*ss(.55,.95,hw);print('curl',r_[hw>.6].max().round(3),(r_*f_)[hw>.6].max().round(3),int((f_<.999).sum()));V1=c_+(V1-c_)*f_[:,None]
k=k|(f_<.999);s.renormal(V1,k);print('lowest',V1[k,1].min().round(3));seal(s,sweep=False);s.save(80)
