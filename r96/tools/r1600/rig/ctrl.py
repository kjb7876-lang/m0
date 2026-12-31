# control rig: high level pose -> bone rotations (numpy). Model space: +Z front, +Y up, +X = character's left. Angles in degrees.
import numpy as np
from pose import rot,half,Rig
U=lambda a:a/(np.linalg.norm(a)+1e-12)
def ypr(y=0,p=0,r=0):
    """yaw + = turn left, pitch + = lean forward, roll + = lean to the character's left"""
    return rot((0,1,0),y)@rot((1,0,0),p)@rot((0,0,1),-r)
def swing(a,b,k=1.):
    """shortest rotation a->b (unit vectors), scaled by k"""
    a,b=U(a),U(b);c=np.clip(a@b,-1,1);x=np.cross(a,b);n=np.linalg.norm(x)
    if n<1e-8:
        if c>0:return np.eye(3)
        x=np.cross(a,[1,0,0]) if abs(a[0])<.9 else np.cross(a,[0,1,0]);n=np.linalg.norm(x)
    return rot(x/n,np.degrees(np.arccos(c))*k)
def fr(y,x):y=U(y);x=U(x-y*(x@y));return np.stack([x,y,np.cross(x,y)],1)
def angle_about(ax,a,b):
    a=U(a-ax*(a@ax));b=U(b-ax*(b@ax));return np.degrees(np.arctan2(np.cross(a,b)@ax,np.clip(a@b,-1,1)))
def twist_y(D):
    """rotation about the local y axis (forearm) in degrees, swing-twist split"""
    w=np.sqrt(max(0,1+np.trace(D)))/2
    if w>1e-4:y=(D[0,2]-D[2,0])/(4*w)
    else:y=np.sqrt(max(0,1+D[1,1]-D[0,0]-D[2,2]))/2
    a=np.degrees(2*np.arctan2(y,w));return (a+180)%360-180
_AL=np.array([(a,l) for a in np.radians(np.arange(-180,180,6)) for l in np.radians([4,14,24,34,40])])
class Ctrl:
    def __init__(s,rig,weapon=None):
        s.r=rig;s.ix=rig.ix;s.P0=rig.pos;s.R0=rig.R;s.p=lambda n:rig.pos[rig.ix[n]]
        tail=rig.d['tail'];s.tail=lambda n:tail[rig.ix[n]]
        s.L={}
        for k in'LR':
            s.L['ua'+k]=np.linalg.norm(s.p('Forearm_'+k)-s.p('Arm_'+k));s.L['fa'+k]=np.linalg.norm(s.p('Weapon_Socket_'+k)-s.p('Forearm_'+k));s.L['th'+k]=np.linalg.norm(s.p('Shin_'+k)-s.p('Thigh_'+k));s.L['sh'+k]=np.linalg.norm(s.p('Foot_'+k)-s.p('Shin_'+k))
        s.w=dict(gR=.02,gL=-.165,scale=1.,palm=(.4345,.896,.100));s.w.update(weapon or {})
    def grip_local(s,k):
        """centre of the closed fist in the hand frame"""
        m=np.array([1 if k=='L' else -1,1,1]);i=s.ix['Weapon_Socket_'+k];return s.R0[i].T@(np.array(s.w['palm'])*m-s.P0[i])
    def two_bone(s,a,t,l1,l2,pole,soft=.985,sw=0.):
        d=t-a;D=np.linalg.norm(d);mx=(l1+l2)
        # soft limit: never quite straight
        if D>mx*soft*.94:x=mx*soft*.94;D2=x+(mx*soft-x)*(1-np.exp(-(D-x)/(mx*soft-x)))
        else:D2=max(D,abs(l1-l2)+1e-3)
        dn=d/(D+1e-12);c=np.clip((l1*l1+D2*D2-l2*l2)/(2*l1*D2),-1,1);h=np.sqrt(1-c*c);p=U(pole-dn*(pole@dn));p=rot(dn,sw)@p if sw else p;e=a+dn*l1*c+p*l1*h;return e,a+dn*D2,dn,p
    def solve(s,q):
        """q: pose dict -> (R list global, P list global, info)"""
        r=s.r;ix=s.ix;n=len(r.names);R=np.zeros((n,3,3));P=np.zeros((n,3));done=np.zeros(n,bool)
        def put(nm,Rg,Pg=None):
            i=ix[nm];p=r.par[i];R[i]=Rg;P[i]=Pg if Pg is not None else P[p]+R[p]@r.R[p].T@(r.pos[i]-r.pos[p]);done[i]=True
        put('Root',np.eye(3),np.zeros(3));pel=ypr(*q['pr']);put('Pelvis',pel@r.R[ix['Pelvis']],s.p('Pelvis')+np.array(q['pel'],float))
        sy,sp,sr=q['sp'];lo=pel@ypr(sy*.42,sp*.45,sr*.5);ch=pel@ypr(sy,sp,sr);put('Spine_Low',lo);put('Spine_Chest',ch)
        hd=ypr(*q['hd']) if not q.get('hd_rel') else ch@ypr(*q['hd']);mid=ch@half2(ch.T@hd,.5);put('Neck',mid);put('Head',hd);'Hood' in ix and put('Hood',ch@ypr(0,0,0))
        for h in('F','L','R','B'):'Hair_'+h in ix and put('Hair_'+h,hd)
        info={}
        # weapon
        W=q.get('W')  # 3x3: columns edge(x), blade(y), flat(z)
        G=np.array(q['G'],float) if 'G' in q else None;sc=s.w['scale'];hands={}
        def grip_hand(k,at,W,E):
            """hand frame closed around the handle at `at`. roll round the handle and lean of the handle across the palm are chosen for the most relaxed wrist"""
            u=W[:,1];x=u*(1 if q.get('hammer_'+k,1)>0 else -1);y=W[:,0];H0=np.stack([x,y,np.cross(x,y)],1);fix=q.get('hand'+k)
            if fix is None:
                a,l=_AL[:,0],_AL[:,1];Y=H0@np.stack([np.sin(l),np.cos(l)*0+np.cos(l),0*l])     # hand y axis before the roll (x,y plane of the handle)
                ca,sa=np.cos(a),np.sin(a);X0=H0@np.stack([np.cos(l),-np.sin(l),0*l]);ro=lambda v:v*ca+np.cross(u,v.T).T*sa+u[:,None]*(u@v)*(1-ca)
                X,Y=ro(X0),ro(Y);Dx,Dy=E.T@X,E.T@Y;Dz=np.cross(Dx.T,Dy.T).T;tr=Dx[0]+Dy[1]+Dz[2];w=np.sqrt(np.maximum(0,1+tr))/2;yy=np.where(w>1e-3,(Dz[0]-Dx[2])/(4*np.maximum(w,1e-3)),1.);tw=np.abs((np.degrees(2*np.arctan2(yy,w))+180)%360-180);wr=np.degrees(np.arccos(np.clip(Dy[1],-1,1)));ld=np.degrees(l)
                J=(np.maximum(0,tw-10)/70)**2+(np.maximum(0,wr-12)/42)**2+.12*((ld-14)/12)**2+(np.maximum(0,tw-85)/14)**2+(np.maximum(0,wr-50)/12)**2;i=J.argmin();fix=(np.degrees(a[i]),ld[i])
                if q.get('wantJ'):T5=J.reshape(-1,5);info['gJ'+k]=T5.min(1);info['gl'+k]=ld[:5][T5.argmin(1)]
            H=rot(H0[:,2],-fix[1])@H0;H=rot(u,fix[0])@H;info['hand'+k]=fix
            return H,at-H@s.grip_local(k)
        for k,sg in(('L',1),('R',-1)):
            side=np.array([sg,1,1.])
            cl=ix['Clavicle_'+k];C0=P[ix['Spine_Chest']]+ch@(r.pos[cl]-r.pos[ix['Spine_Chest']]);S0=C0+ch@(s.p('Arm_'+k)-s.p('Clavicle_'+k))
            hold=W is not None and q.get('hold'+k,1)
            free=q.get('h'+k)
            if hold: at=G+W[:,1]*((s.w['gR'] if k=='R' else s.w['gL'])*sc - s.w['gR']*sc + q.get('sl'+k,0.))     # sl: the hand slides along the shaft
            if hold and q.get('at'+k) is not None:at=np.array(q['at'+k],float)      # the hand closes round something else than the shaft (a bowstring)
            # clavicle follows the reach
            tgt=at if hold else np.array(free['p'],float)
            u=ch.T@(tgt-S0);ul=np.linalg.norm(u);u=u/ul;x_in=-u[0]*sg   # >0 = reaching across the body
            sh=np.array([-sg*.030*max(0,x_in),.040*max(0,u[1]+.25)+q.get('shrug',0)*.01,.045*max(0,u[2])+.02*max(0,x_in)-.02*max(0,-u[2])])*min(1.2,ul/.40)
            sh+=np.array(q.get('sh'+k,(0,0,0)),float)*[sg,1,1]
            C_=swing(S0-C0,(S0+ch@sh)-C0);put('Clavicle_'+k,C_@ch@r.R[cl],C0);S=C0+C_@(S0-C0)
            pole=ch@(np.array(q.get('e'+k,(.55,-.75,-.35)),float)*side)
            rel=r.R[ix['Forearm_'+k]].T@r.R[ix['Weapon_Socket_'+k]]
            if hold:
                wp=at-U(at-S)*.09
                for _ in range(5):
                    e,w_,dn,p=s.two_bone(S,wp,s.L['ua'+k],s.L['fa'+k],pole,sw=q.get('sw'+k,0.));a_=U(e-S);f_=U(w_-e);nn=np.cross(a_,f_);nn=U(nn) if np.linalg.norm(nn)>.02 else U(np.cross(p,dn));H,wp=grip_hand(k,at,q.get('W'+k,W),fr(f_,nn)@rel)
            else:
                wp=np.array(free['p'],float);H=None
            e,w_,dn,p=s.two_bone(S,wp,s.L['ua'+k],s.L['fa'+k],pole,sw=q.get('sw'+k,0.));a=U(e-S);f=U(w_-e);nrm=np.cross(a,f);nrm=U(nrm) if np.linalg.norm(nrm)>.02 else U(np.cross(p,dn))
            A_=fr(a,nrm);F0=fr(f,nrm)
            if H is None:
                H=F0@rot((0,1,0),free.get('tw',0))@rel@ypr(*free.get('r',(0,0,0))) if 'R' not in free else np.array(free['R'])
            exp=F0@rel;tw=twist_y(exp.T@H);ftw=np.clip(tw*.55,-60,60);put('Arm_'+k,rot(a,ftw*.12)@A_,S);put('Forearm_'+k,rot(f,ftw)@F0,e);put('Weapon_Socket_'+k,H,w_)
            info['twist'+k]=tw;info['dev'+k]=np.degrees(np.arccos(np.clip(exp[:,1]@H[:,1],-1,1)));info['S'+k]=S;info['E'+k]=e;info['wrist'+k]=np.degrees(np.arccos(np.clip(U(H[:,1])@f,-1,1)));info['miss'+k]=np.linalg.norm(w_-wp);info['ext'+k]=np.linalg.norm(w_-S)/(s.L['ua'+k]+s.L['fa'+k]);info['elbow'+k]=np.degrees(np.arccos(np.clip(a@f,-1,1)))
            if q.get('fast'):continue
            # pauldron: part of the arm swing
            d0=ch@(s.p('Forearm_'+k)-s.p('Arm_'+k));ang=np.degrees(np.arccos(np.clip(U(d0)@a,-1,1)));kq=min(.46,42/max(ang,1e-3));put('Pauldron_'+k,swing(d0,a,kq)@C_@ch)
            put('Elbow_'+k,A_@half2(A_.T@(R[ix['Forearm_'+k]]),.5)@np.eye(3) if False else hinge_mid(R[ix['Arm_'+k]],R[ix['Forearm_'+k]],r.R[ix['Arm_'+k]],r.R[ix['Forearm_'+k]]),e)
            cu=q.get('fist'+k,(35,62,34,40) if hold else (18,22,14,10))
            for j,fn in enumerate(('Index','Middle','Ring','Pinky')):
                b1=ix[f'{fn}1_{k}'];b2=ix[f'{fn}2_{k}'];hk=ix['Weapon_Socket_'+k];sp_=(j-1.5)*q.get('spread',0)
                c1=cu[0]+(j-1.5)*3;R1=H@r.R[hk].T@r.R[b1]@rot((0,0,1),sp_)@rot((1,0,0),c1);put(f'{fn}1_{k}',R1);put(f'{fn}2_{k}',R1@r.R[b1].T@r.R[b2]@rot((1,0,0),cu[1]))
            hk=ix['Weapon_Socket_'+k];t1=ix['Thumb1_'+k];t2=ix['Thumb2_'+k];R1=H@r.R[hk].T@r.R[t1]@rot((1,0,0),cu[2]);put('Thumb1_'+k,R1);put('Thumb2_'+k,R1@r.R[t1].T@r.R[t2]@rot((1,0,0),cu[3]))
            # leg
            fx,fz,fyaw=q['f'+k];lift=q.get('y'+k,0.);pit=q.get('h'+k+'l',0.) ;tb=q.get('t'+k,None)
            Fy=rot((0,1,0),fyaw);Ff=Fy@rot((1,0,0),pit)@rot((0,0,1),q.get('b'+k,0.));ank=s.p('Foot_'+k);ball=np.array([s.tail('Foot_'+k)[0],0,s.tail('Foot_'+k)[2]]);heel=np.array([ank[0],0,s.w.get('heel',-.105)]);base=np.array([ank[0],0,ank[2]])
            piv=ball if pit>=0 else heel;ap=np.array([fx,lift,fz])+Fy@(piv-base)+Ff@(ank-piv)
            if q.get('a'+k) is not None:ap=np.array(q['a'+k],float)
            hipj=P[ix['Pelvis']]+pel@(s.p('Thigh_'+k)-s.p('Pelvis'));ko=q.get('k'+k,8.)
            kd=rot((0,1,0),(fyaw*.65+q['pr'][0]*.35)+sg*ko)@np.array([0,0.12,1.]);kp=float(np.ravel(q.get('kp',0.))[0])      # kp 1: the knees point where the hips face (a body on the ground), not where the feet do
            if kp:kd=kd*(1-kp)+pel@rot((0,1,0),sg*ko)@np.array([0,0,1.])*kp
            if q.get('kd'+k) is not None:kd=np.array(q['kd'+k],float)      # the way to the knee is known
            kn,an,dn,p=s.two_bone(hipj,ap,s.L['th'+k],s.L['sh'+k],kd,soft=.992)
            a=U(kn-hipj);f=U(an-kn);x=np.cross(f,a);x=U(x) if np.linalg.norm(x)>.03 else U(np.cross(dn,p));Th=fr(a,x);Sh=fr(f,x)
            # rest offset: legs stand slightly turned out in the bind pose; keep the shell orientation by matching the hinge
            put('Thigh_'+k,Th,hipj);put('Shin_'+k,Sh,kn);put('Knee_'+k,hinge_mid(Th,Sh,r.R[ix['Thigh_'+k]],r.R[ix['Shin_'+k]]),kn)
            Fg=Ff@r.R[ix['Foot_'+k]];put('Foot_'+k,Fg,an);tb=(-pit if pit>0 else 0) if tb is None else tb;put('Toe_'+k,Ff@rot((1,0,0),tb)@r.R[ix['Toe_'+k]])
            info['legmiss'+k]=np.linalg.norm(an-ap);info['knee'+k]=np.degrees(np.arccos(np.clip(a@f,-1,1)))
        for i in ([] if q.get('fast') else s.r.order):
            if not done[i]:
                p=r.par[i];R[i]=R[p]@r.R[p].T@r.R[i];P[i]=P[p]+R[p]@r.R[p].T@(r.pos[i]-r.pos[p])
        info['ch']=ch;info['Pch']=P[ix['Spine_Chest']]
        if W is not None:info['W']=W;info['Wp']=G-W[:,1]*s.w['gR']*sc
        return R,P,info
def half2(R_,k):
    c=np.clip((np.trace(R_)-1)/2,-1,1);a=np.arccos(c)
    if a<1e-6:return np.eye(3)
    ax=np.array([R_[2,1]-R_[1,2],R_[0,2]-R_[2,0],R_[1,0]-R_[0,1]]);n=np.linalg.norm(ax)
    if n<1e-9:return np.eye(3)
    return rot(ax/n,np.degrees(a)*k)
def hinge_mid(A,B,A0,B0):
    """global rotation half way between bone A and its child B, expressed for a helper that shares B's rest frame"""
    BA=A@A0.T@B0          # where B would be if the joint were unbent
    return BA@half2(BA.T@B,.5)
