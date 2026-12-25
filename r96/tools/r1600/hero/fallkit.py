# falls that end lying down. the knees stay on the ground as the pivot: the hips go over them, then the chest, the hands and the head arrive.
# angles as everywhere: (yaw left, pitch forward, roll left). places on the floor plan: x to the hero's left, z ahead of where he stood
import numpy as np
from ctrl import ypr,rot,half2,U
from motion import ease
from scipy.interpolate import PchipInterpolator
from scipy.spatial import ConvexHull
BALL=-.215                                    # where the balls of the feet go when he kneels
def euler(M):
    """the (yaw, pitch, roll) of a rotation, in the order ypr() takes them"""
    p=np.degrees(np.arcsin(np.clip(-M[1,2],-1,1)));return np.array([np.degrees(np.arctan2(M[0,2],M[2,2])),p,-np.degrees(np.arctan2(M[1,0],M[1,1]))])
class Fall:
    def __init__(s,c,knee=.066):s.c=c;s.knee=knee;r=c.r;s.p=lambda n:r.pos[r.ix[n]];s.o=(s.p('Thigh_L')+s.p('Thigh_R'))/2-s.p('Pelvis');s.l=c.L['thL']
    @staticmethod
    def add(m,f):
        """what the body does on the ground comes after everything its own motion does (an archer's string hand is placed late: m.late)"""
        (m.late if hasattr(m,'late') else m.extra).append(f)
    def hips(s,zk,th,pr,x=0.):
        """pelvis offset that puts the hips above (th 0) or in front of (th 90) knees that rest on the ground at zk"""
        a=np.radians(th);return np.array([x,s.knee+s.l*np.cos(a),zk+s.l*np.sin(a)])-s.p('Pelvis')-ypr(*pr)@s.o
    def shins(s,m,t0,t1,t2,t3,out=(.045,.045),lie=(.100,.215),foot=(.03,.07),flat=.088,toe=.022):
        """from t0 to t1 the knees come to rest on the ground wherever the hips take them, the shins behind them; from t2 to t3 the knees roll out to the sides, one leg more than the other"""
        c=s.c;p=s.p;v=p('Toe_L')-p('Foot_L');fl=np.hypot(v[1],v[2]);fa=np.degrees(np.arctan2(-v[1],v[2]))      # the foot stands on its toes (their joint `toe` above the ground) until it lies on its back, the ankle `flat` high
        def f(t,q):
            w=float(ease((t-t0)/(t1-t0)));z=float(ease((t-t2)/(t3-t2)))
            if w<=0:return
            pel=ypr(*q['pr']);H=p('Pelvis')+np.array(q['pel'],float)
            for i,(k,sg) in enumerate((('L',1),('R',-1))):
                h=H+pel@(p('Thigh_'+k)-p('Pelvis'));l1=c.L['th'+k];l2=c.L['sh'+k];sp=out[i]*(1-z)+lie[i]*z;kn=np.array([h[0]+sg*sp,s.knee,h[2]-np.sqrt(max(1e-4,(l1*.9995)**2-sp**2-(h[1]-s.knee)**2))]);fx,fz,fy=q['f'+k];pit=q.get('h'+k+'l',0.)
                y=max(flat,toe+fl*np.sin(np.radians(min(180.,fa+pit))));x=(kn[0]-sg*.02)*(1-z)+(h[0]+sg*foot[i])*z;a=np.array([x,y,kn[2]-np.sqrt((l2*.9995)**2-(y-s.knee)**2-(x-kn[0])**2)])
                Fy=rot((0,1,0),fy);an0=p('Foot_'+k);b0=np.array([c.tail('Foot_'+k)[0],0,c.tail('Foot_'+k)[2]]);ap=np.array([fx,q.get('y'+k,0.),fz])+Fy@(b0-np.array([an0[0],0,an0[2]]))+Fy@rot((1,0,0),pit)@(an0-b0);q['a'+k]=ap*(1-w)+a*w
                kd=rot((0,1,0),fy*.65+q['pr'][0]*.35+sg*10)@np.array([0,.12,1.]);q['kd'+k]=kd*(1-w)+(kn-h)/l1*w
        s.add(m,f)
    def head(s,m,t0,t1,look):
        """from t0 to t1 the head goes from its keyed way to `look`, seen from the chest: turned aside with the cheek on the ground"""
        def f(t,q):
            w=float(ease((t-t0)/(t1-t0)))
            if w<=0:return
            _,ch=m.centre(q);A=ypr(*q['hd']);B=ch@ypr(*look);q['hd']=euler(A@half2(A.T@B,w))
        s.add(m,f)
    def elbow(s,m,k,t0,t1,way):
        """from t0 to t1 the elbow turns to `way` = (outwards, up, ahead) of the floor plan: the arm lies beside the body, its elbow not in the ground"""
        sg=1. if k=='L' else -1.
        def f(t,q):
            w=float(ease((t-t0)/(t1-t0)))
            if w<=0:return
            _,ch=m.centre(q);d=ch.T@np.array([sg*way[0],way[1],way[2]]);d=d/np.linalg.norm(d)*[sg,1,1];e=np.array(q.get('e'+k,(.55,-.75,-.35)),float);q['e'+k]=e/np.linalg.norm(e)*(1-w)+d*w
        s.add(m,f)
    def palm(s,m,k,t0,t1,x,z,yaw,y=.034,pitch=0,roll=0,slide=(0,0,1.),up=False):
        """from t0 to t1 hand k comes down on the floor, palm down (up: back down), fingers towards yaw, pitch lifts them. it stays there; `slide` = (dx,dz,until) it is dragged after that"""
        a=np.radians(yaw);Y=np.array([np.sin(a),0,np.cos(a)]);Z=np.array([0,(1. if k=='L' else -1.)*(-1 if up else 1),0]);M=np.stack([np.cross(Y,Z),Y,Z],1);X0=np.cross(Y,[0,1,0]);M=rot(X0,pitch)@rot(Y,roll)@M
        def f(t,q):
            w=float(ease((t-t0)/(t1-t0)))
            if w<=0:return
            u=float(ease((t-t1)/max(1e-3,slide[2]-t1)));p1=np.array([x+slide[0]*u,y,z+slide[1]*u]);h=q.get('h'+k)
            if w<1:
                qq=dict(q);qq['fast']=1;Ra,Pa,_=s.c.solve(qq);i=s.c.ix['Weapon_Socket_'+k];R0=Ra[i];P0=Pa[i];lift=.05*np.sin(np.pi*w)*0;q['h'+k]=dict(p=P0*(1-w)+p1*w+[0,lift,0],R=R0@half2(R0.T@M,w))
            else:q['h'+k]=dict(p=p1,R=M)
            q['hold'+k]=0
        s.add(m,f)
    @staticmethod
    def way(yaw,down,roll):
        """a weapon's frame (edge, shaft, flat): shaft towards yaw and `down` degrees under the horizon, turned by roll round itself. roll 0: its broad side is level"""
        return rot((0,1,0),yaw)@rot((1,0,0),down)@rot((0,0,1),roll)@np.array([[1.,0,0],[0,0,-1],[0,1,0]])
    def weapon(s,m,V,keys,t0,t1,rest=.003,at=0.):
        """from t0 to t1 the weapon leaves the chest for a path of its own on the floor plan. keys: (t, (x,y,z) of the grip, (yaw, down, roll)[, low]); y None: as high as its lowest point `low` asks. never deeper than `low`. at: the keys give the place of this point of the shaft instead of the grip's (the butt a spear turns over on)"""
        gr=s.c.w['gR']*s.c.w['scale'];V=V[ConvexHull(V).vertices]-[0,gr,0];at=at-gr if at else 0.;K=[]      # the hand holds the shaft `gR` from the weapon's own origin
        for k in keys:
            t,(x,y,z),a=k[:3];lo=k[3] if len(k)>3 else rest;y=lo-float((V@s.way(*a).T)[:,1].min())+s.way(*a)[1,1]*at if y is None else y;K.append((t,x,y,z,*a,lo))
        K=np.array(K,float);f=PchipInterpolator(K[:,0],K[:,1:])
        def g(t,q):
            w=float(ease((t-t0)/(t1-t0)))
            if w<=0:return
            v=f(np.clip(t,K[0,0],K[-1,0]));W1=s.way(*v[3:6]);G1=v[:3]-W1[:,1]*at;W0=q['W'];G0=np.array(q['G'],float);W=W0@half2(W0.T@W1,w);G=G0*(1-w)+G1*w;G[1]+=max(0.,v[6]-float((V@W.T)[:,1].min())-G[1])*min(1,2*w);q['W']=W;q['G']=G
        s.add(m,g)
    # time, how far ahead the knees are, how far the thighs have gone over; pelvis pitch; spine pitch. kneeling, a breath, over like a felled tree, one small bounce
    LINE=[(.42,.130,-6),(.54,.130,2),(.66,.125,17),(.78,.115,42),(.89,.100,68),(.975,.085,82),(1.06,.085,79.5),(1.20,.085,82),(1.60,.085,82.4)];PITCH=[8,11,26,50,73,85,83,85,85.5];SPINE=[12,19,18,13,5,-3,-4,-2,-1.5]
    def go(s,K,T,yaw,roll,x=(0,.014),spy=(-3,0),spr=(-3,-2),hd=None,pitch=None,spine=None,lift=0.,more=None):
        """the body's whole way down. yaw, roll, x, spy, spr: at the knees and at rest"""
        P=pitch or s.PITCH;S=spine or s.SPINE;n=len(s.LINE);mx=lambda a,u:a[0]*(1-u)+a[1]*u
        for i,(t,zk,th) in enumerate(s.LINE+[(T,)+s.LINE[-1][1:]]):
            j=min(i,n-1);u=float(np.clip((t-.54)/(.975-.54),0,1));pr=(mx(yaw,u),P[j],mx(roll,u));th-=lift*u;o=dict(pr=pr,sp=(mx(spy,u),S[j],mx(spr,u)))
            if hd:o['hd']=hd[j]
            K(t,pel=s.hips(zk,th,pr,mx(x,u)),kp=(.6,.8,.9,1.)[min(j,3)],kL=10,kR=10,**o,**((more or {}).get(j,{})))
    def feet(s,m,L,R,first='R',t=(.20,.38,.26,.44),xL=.12,xR=-.12,z=BALL,yaw=8):
        """one knee after the other: the balls of the feet go under the hips, then the toes stretch out behind"""
        a,b=(R,L) if first=='R' else (L,R);xa,xb=(xR,xL) if first=='R' else (xL,xR);ya,yb=(-yaw,yaw) if first=='R' else (yaw,-yaw)
        a.step(t[0],t[1],xa,z-.01,ya,h=.05,heel=40);b.step(t[2],t[3],xb,z,yb,h=.05,heel=40)
        a.heel((0,0),(t[0],0),(t[1]+.04,56),(.60,60),(.97,134),(m.T,140));b.heel((0,0),(t[2],0),(t[3]+.04,56),(.62,60),(.99,130),(m.T,136));s.shins(m,.42,.52,.82,1.02)
