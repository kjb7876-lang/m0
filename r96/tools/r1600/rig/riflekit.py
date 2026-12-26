# the rifleman's kit: butt in the shoulder, right hand on the pistol grip, left palm under the fore-end. motions are keyed as aim + how the rifle is carried.
# weapon frame: x up, y along the barrel, z the hero's left; origin = the grip
import sys,os;sys.path[:0]=['/tmp/w/h','/tmp/w/rig','/tmp/w/tex']
from scipy.interpolate import PchipInterpolator
from motion import ease
from ctrl import half2,U
from spear import *
B0=np.array([[0,0,1.],[1,0,0],[0,1,0]])      # rows: hero x,y,z of the weapon's columns (up, forward, left)
def aimW(yaw,pitch,cant):
    """aim: yaw + left, pitch + down, cant + = the top leans to the hero's left"""
    return rot((0,1,0),yaw)@rot((1,0,0),pitch)@rot((0,0,1),-cant)@B0
BUTT=np.array([.128,-.268,0.])               # middle of the shoulder pad, a little sunk in
POCKET=np.array([-.122,.062,.090])           # where the pad sits, chest frame, from the point the keys are measured from
GRIPR=dict(c=np.array([.004,.004,0.]),rake=32.)       # the fist: middle of the grip, and how far its thumb end leans forward
PALM=np.array([.0,.062,-.024])               # left hand frame: middle of the palm's skin
_RV=np.load('/tmp/w/tex/gunner-rifle.npz')
def _skin():
    """how far the rifle's skin is from the middle of the fore-end (x=.085) where the palm lies: rows = metres in front of the grip, columns = degrees round from the underside to the left"""
    V,F=_RV['V'],_RV['F'];A,B,C=V[F[:,0]],V[F[:,1]],V[F[:,2]];ds=np.arange(.12,.421,.02);es=np.arange(-60,121,15.);T=np.zeros((len(ds),len(es)))
    for i,d in enumerate(ds):
        for j,e in enumerate(np.radians(es)):
            n=np.array([-np.cos(e),0,np.sin(e)]);u=np.array([np.sin(e),0,np.cos(e)]);H=[]
            for a in(-.028,0,.028):
                for b in(-.022,0,.022):
                    o=np.array([.085,d+a,0])+u*b;e1,e2=B-A,C-A;h=np.cross(n,e2);q=(e1*h).sum(1);ok=np.abs(q)>1e-12;q=np.where(ok,q,1);w=o-A;x=(w*h).sum(1)/q;k=np.cross(w,e1);y=(k@n)/q;t=(e2*k).sum(1)/q;g=ok&(x>=0)&(y>=0)&(x+y<=1)&(t>0);H.append(t[g].max() if g.any() else 0.)
            T[i,j]=np.sort(H)[-3]                 # the palm rests on the high spots, the skin gives a little
    return ds,es,T
_SK=_skin()
def fore(d,e):
    """where the palm touches the fore-end, weapon frame"""
    ds,es,T=_SK;i=np.clip((d-ds[0])/(ds[1]-ds[0]),0,len(ds)-1.001);j=np.clip((e-es[0])/(es[1]-es[0]),0,len(es)-1.001);a,b=int(i),int(j);u,v=i-a,j-b;r=(T[a,b]*(1-u)+T[a+1,b]*u)*(1-v)+(T[a,b+1]*(1-u)+T[a+1,b+1]*u)*v-.004;e=np.radians(e);return np.array([.085-np.cos(e)*r,d,np.sin(e)*r])
def _box(p,W,G):
    """signed distance from a point to the rifle (a box from the butt to the end of the shell)"""
    v=(p-G)@W;lo=np.array([.0,-.27,-.055]);hi=np.array([.19,.44,.055]);d=np.linalg.norm(np.maximum(np.maximum(lo-v,v-hi),0));return d if d>0 else -min((v-lo).min(),(hi-v).min())
def _cap(p,a,b,r):u=b-a;return np.linalg.norm(p-a-u*np.clip((p-a)@u/(u@u),0,1))-r
def clear(R,P,f,q,ix):
    """the left arm goes round the rifle and the chest, never through them"""
    S,E,H=f['SL'],f['EL'],P[ix['Weapon_Socket_L']];W,G=q['W'],q['G'];a,b=P[ix['Spine_Low']],P[ix['Neck']]
    g=min(_box(E+(H-E)*u,W,G)-.045 for u in(0,.2,.4,.6,.78));h=min(_box(S+(E-S)*u,W,G)-.055 for u in(.3,.5,.7,.9));c=min(_cap(E+(H-E)*u,a,b,.125)-.045 for u in(0,.3,.6));d=min(_cap(S+(E-S)*u,a,b,.125)-.05 for u in(.6,.8,1.))
    return (max(0,.01-g)/.02)**2+(max(0,.01-h)/.02)**2+(max(0,-c)/.02)**2+(max(0,-d)/.03)**2
def clearR(P,f,q,ix):
    """while the butt is out of the shoulder the right arm goes round the stock"""
    S,E,H=f['SR'],f['ER'],P[ix['Weapon_Socket_R']];W,G=q['W'],q['G']
    def bx(p):v=(p-G)@W;lo=np.array([.075,-.28,-.040]);hi=np.array([.20,-.03,.040]);d=np.linalg.norm(np.maximum(np.maximum(lo-v,v-hi),0));return d if d>0 else -min((v-lo).min(),(hi-v).min())
    g=min(bx(E+(H-E)*u)-.048 for u in(0,.2,.4,.6));h=min(bx(S+(E-S)*u)-.060 for u in(.4,.6,.8,1.));return (1-q.get('st_',1.))*((max(0,.005-g)/.02)**2+(max(0,.005-h)/.02)**2)
def sgn(k):return 1. if k=='L' else -1.
class Rifle(Motion):
    """channels bw=(yaw,pitch,cant) of the barrel, st = 1 while the butt is in the shoulder, rc = metres of recoil along the barrel, up = metres the butt rides up,
    lh=(metres in front of the grip, degrees the fingers point forward, degrees the hand rolls out to the left)"""
    def __init__(s,*a,**k):
        super().__init__(*a,**k);x=dict(bw=[],st=[],rc=[],up=[],lh=[]);s.K.update(x);s.lead.update({q:0. for q in x});s.B=[]
    def build(s,fps=60):
        c=s.cyc;s.ch={k:Chan(v,c,s.wrap if k in('pr','hd','bw') else 0.,s.smooth and k not in('rc','st')) for k,v in s.K.items() if v};s.path=lambda t:s.W(t)[:,1];n=int(round(s.T*fps));s.ts=np.arange(n+1)/fps;s.fps=fps;return s
    def _c(s,k,t,d):
        f=s.ch.get(k);
        if f is None:return np.array(d,float)
        v=f(t+s.lead.get(k,0.));return v
    def W(s,t):return aimW(*s._c('bw',t,(0,0,0)))
    def tt(s,t):return t%s.T if s.cyc else t
    def _q0(s,t):
        q=super().sample(t);W=q['W'];C,ch=s.centre(q);st=float(np.clip(s._c('st',t,[1.])[0],0,1));q['st_']=st;rc=float(s._c('rc',t,[0.])[0]);up=float(s._c('up',t,[0.])[0]);free=C+ch@np.array(q.get('g',(0,0,0)),float)
        pin=C+ch@(POCKET+np.array([0,up,0]))-W@BUTT;q['G']=free*(1-st)+pin*st-W[:,1]*rc
        r=np.radians(GRIPR['rake']);u=W@np.array([np.cos(r),np.sin(r),0]);f=W@np.array([-np.sin(r),np.cos(r),0]);q['WR']=np.stack([f,u,np.cross(f,u)],1);q['atR']=q['G']+W@GRIPR['c'];q['handR']=(0,0)
        d,ph,ro=s._c('lh',t,(.20,38,8));p=np.radians(ph);hy=np.array([0,np.sin(p),-np.cos(p)]);z=np.array([-1.,0,0]);hx=np.cross(hy,z);M=rot((0,1,0),ro)      # hand axes in the weapon frame: thumb side, fingers, back of the hand
        hx,hy,z=M@hx,M@hy,M@z;hy_,hx_=W@hy,W@hx;q['WL']=np.stack([hy_,hx_,np.cross(hy_,hx_)],1);H=np.stack([hx_,hy_,np.cross(hx_,hy_)],1);out=fore(d,ro)      # the palm follows the underside round to the left
        q['atL']=q['G']+W@out+H@(s.c.grip_local('L')-PALM);q['handL']=(0,0)
        if hasattr(s,'el'):
            for k in'LR':
                if k in s.el:q['e'+k]=np.array(s.el[k](s.tt(t)))*[sgn(k),1,1];q['sw'+k]=0.
        return q
    def sample(s,t):return s._q0(t)
    def swivel(s,fps=30,grid=None,sm=.03,pass_=0,keep=None):
        """both elbows: the path that moves them least while wrists and forearms stay easy, seen from the chest"""
        s.__dict__.pop('el',None);s.ch2={};n=int(round(s.T*60));t=np.arange(n+(0 if s.cyc else 1))/60.;qs=[s.sample(x) for x in t];gr=np.arange(-180,180,10.);global _q_
        for q in qs:q['fast']=1
        _q_=(s,qs,gr)
        import multiprocessing as mp
        with mp.get_context('fork').Pool(4) as p:O=p.map(_elb,range(len(gr)),chunksize=1)
        s.el={}
        for j,k in enumerate('LR'):
            c=np.array([o[0][j] for o in O]).T;E=np.array([o[1][j] for o in O]).transpose(1,0,2);rep=3 if s.cyc else 1;cc=np.tile(c,(rep,1));EE=np.tile(E,(rep,1,1));N=len(cc);J=cc[0].copy();B=np.zeros((N,len(gr)),int)
            for i in range(1,N):
                d=np.linalg.norm(EE[i-1][None]-EE[i][:,None],axis=2);x=J[None]+(d/.030)**2;B[i]=x.argmin(1);J=cc[i]+x.min(1)
            p=np.zeros(N,int);p[-1]=J.argmin()
            for i in range(N-1,0,-1):p[i-1]=B[i][p[i]]
            e=EE[np.arange(N),p];S=np.tile(np.array(O[0][2][j]),(rep,1));v=e-S;w=np.arange(-6,7)/60;g=np.exp(-(w/.026)**2/2);g/=g.sum();f=lambda a:np.stack([np.convolve(np.r_[[a[0,i]]*6,a[:,i],[a[-1,i]]*6],g,'valid') for i in range(3)],1);v=f(v)
            if s.cyc:v=v[len(t):2*len(t)];s.el[k]=PchipInterpolator(np.r_[t,s.T],np.r_[v,v[:1]])
            else:s.el[k]=PchipInterpolator(t,v)
        return s
def _elb(j):
    s,qs,gr=_q_;C=np.zeros((2,len(qs)));E=np.zeros((2,len(qs),3));S=np.zeros((2,len(qs),3));d=gr[j]
    for i,q in enumerate(qs):
        Rg,Pg,f=s.c.solve(dict(q,swL=d,swR=-d));ch,P=f['ch'],f['Pch'];kp=float(np.ravel(q.get('kp',0.))[0])
        for a,(k,sg) in enumerate((('L',1),('R',-1))):
            r=ch.T@(f['E'+k]-P);z=ch.T@(f['S'+k]-P);E[a,i]=r;S[a,i]=z;side=r[0]*sg;up=r[1]-z[1]
            C[a,i]=(max(0,abs(f['twist'+k])-55)/25)**2+(max(0,f['dev'+k]-40)/22)**2+.35*(1-np.cos(np.radians(d)))+(1-.85*kp)*(max(0,.19-side)/.045)**2*(r[2]<.17)+(max(0,up+.02)/.08)**2+kp*((max(0,.055-f['E'+k][1])/.03)**2+(max(0,f['E'+k][1]-.19)/.05)**2)      # on the ground the elbows rest out at the sides, neither in the earth nor up behind the back
            if k=='L' and kp<.5:C[a,i]=(max(0,abs(f['twistL'])-55)/22)**2+(max(0,f['devL']-38)/20)**2+(max(0,up+.08)/.08)**2+clear(Rg,Pg,f,q,s.c.ix)
            if k=='R' and s.cyc and q.get('st_',1.)<1:C[a,i]+=clearR(Pg,f,q,s.c.ix)+(1-q.get('st_',1.))*(max(0,r[2]-getattr(s,'backR',9.))/.05)**2      # backR: the right elbow stays this far back, so that the arm does not whip round when he runs up and fires at once (qa/r1610)
    return C,E,S
class Shot(Hero):
    """preview with the rifle in the hands"""
    def __init__(s,name='gunner',file='/tmp/w/rig/gunner-clean.npz'):
        super().__init__(name,file);z=np.load('/tmp/w/tex/gunner-rifle.npz');RC=np.array([[.12,.13,.16],[.30,.34,.40],[.10,.10,.12],[.12,.22,.40],[.86,.87,.90],[.2,.9,1],[.2,.9,1],[.6,.9,1.]]);pn=[str(x) for x in s.rig.d['pn']];P=s.rig.d['P'];col=np.full((len(s.rig.F),3),.32)
        for i,n in enumerate(pn):
            k=P==i;c=(.90,.90,.92) if n[:4] in('coat','slvL','slvR','lape','skir','yoke','plkL','plkR','hood','wban','coll') else (.95,.80,.70) if n=='head' else (.80,.83,.90) if n[:4]=='hair' else (.30,.62,.95) if n[:3] in('orb','len') else (.16,.17,.21) if n[:5]=='glove' else (.24,.26,.31) if n in('torso','trousers') else (.20,.21,.25)
            col[k]=c
        s.col=col;s.arm=(z['V'],z['F']);s.body_F=s.rig.F;s.draw_F=np.r_[s.rig.F,z['F']+len(s.rig.V)];s.col=np.r_[s.col,RC[z['K']]]
