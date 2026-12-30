"""R3810 동작 도구: 엉덩이·등·머리는 각도로, 두 발과 두 손은 갈 자리로 적는다. 자락·끈은 용수철로 뒤따른다."""
from core import *
from scipy.interpolate import PchipInterpolator
from scipy.spatial.transform import Rotation as Ro
E_=lambda x,y,z:Ro.from_euler('YXZ',[y,x,z],degrees=True).as_matrix()   # x 숙임, y 돌림, z 기울임
def al(a,b):
    a,b=nz(np.asarray(a,float)),nz(np.asarray(b,float));c=np.cross(a,b);d=a@b
    if d<-.9999:return Ro.from_rotvec(np.pi*nz(np.cross(a,V(.3,.8,.5)))).as_matrix()
    K_=np.array([[0,-c[2],c[1]],[c[2],0,-c[0]],[-c[1],c[0],0]]);return np.eye(3)+K_+K_@K_/(1+d)
def ik(a,c,l1,l2,pole):
    d=c-a;L_=np.linalg.norm(d);m=(l1+l2)*.997
    if L_>m:d=d*m/L_;L_=m
    u=d/L_;x=(l1*l1-l2*l2+L_*L_)/(2*L_);h=np.sqrt(max(0,l1*l1-x*x));p=nz(pole-u*(pole@u));return a+u*x+p*h,a+d
RP={};PA={};OPT=dict(sole=((-.090,.17),(-.092,-.055)),floor=.022,armw=.85)
def ready():RP.update({n:J[n][1] for n in NAMES});PA.update({n:J[n][0] for n in NAMES})
def pose(q):
    """q → 뼈마다 (전체 회전, 자리). a손 = 가슴 기준 자리, w손 = 세상 자리(g손 0~1 로 섞음), wd = 무기 끝이 향하는 각(높이, 옆), h손 = 손목 꺾기, k손 = 손가락 굽힘(마디, 끝, 엄지)"""
    G={};T={};g=lambda k,d=(0,0,0):np.asarray(q.get(k,d),float)
    G['root']=np.eye(3);T['root']=V(0,0,0);G['hips']=E_(*g('hipR'));T['hips']=RP['hips']+g('hip')
    for b,p in (('spine','hips'),('chest','spine'),('neck','chest'),('head','neck')):G[b]=G[p]@E_(*g(b));T[b]=T[p]+G[p]@(RP[b]-RP[p])
    for n,s in (('L',1),('R',-1)):
        h=T['hips']+G['hips']@(RP['th'+n]-RP['hips']);f=g('f'+n,(0,0,0,0,0));an=RP['ft'+n]+f[:3];Rf=E_(f[3],f[4]*s,f[5] if len(f)>5 else 0)
        low=min((Rf@V(0,*v))[1] for v in OPT['sole']);an[1]=max(an[1],-low+.002);l1,l2=(np.linalg.norm(RP[b+n]-RP[a+n]) for a,b in (('th','si'),('si','ft')))
        k,an2=ik(h,an,l1,l2,G['hips']@V(s*q.get('kn',.25),0,1)*.4+Rf@V(s*.1,0,1)*.6);G['th'+n]=al(G['hips']@(RP['si'+n]-RP['th'+n]),k-h)@G['hips'];T['th'+n]=h;G['si'+n]=al(G['th'+n]@(RP['ft'+n]-RP['si'+n]),an2-k)@G['th'+n];T['si'+n]=k;G['ft'+n]=Rf;T['ft'+n]=an2
    wd=None
    if 'wp' in IX:t=np.radians(g('wd',(-90,0)));wd=V(np.cos(t[0])*np.sin(t[1]),np.sin(t[0]),np.cos(t[0])*np.cos(t[1]))
    for n,s in (('R',-1),('L',1)):
        a=T['chest']+G['chest']@(RP['ua'+n]+g('sh'+n)-RP['chest']);l1,l2=(np.linalg.norm(RP[b+n]-RP[a_+n]) for a_,b in (('ua','fa'),('fa','ha')));fl=float(q.get('fl'+n,0));lh=np.linalg.norm(HAND[n]-RP['ha'+n])*(1-fl);w=float(q.get('g'+n,0));tg=(T['chest']+G['chest']@g('a'+n,(s*.27,-.52,.1)))*(1-w)
        if w:tg=tg+w*(g('w'+n) if not(n=='L' and q.get('lo')) else T['wp']+wd*q['lo'])
        po=G['chest']@g('po'+n,(s*.8,-.35,-.55));wr_=tg-nz(tg-a)*lh*.9;e,_=ik(a,wr_,l1,l2,po)
        for _ in range(3):e,wr_=ik(a,tg-nz(tg-e)*lh*q.get('st'+n,1.)-nz(tg-a)*lh*.9*(1-q.get('st'+n,1.)),l1,l2,po)
        G['ua'+n]=al(G['chest']@(RP['fa'+n]-RP['ua'+n]),e-a)@G['chest'];T['ua'+n]=a;G['fa'+n]=al(G['ua'+n]@(RP['ha'+n]-RP['fa'+n]),wr_-e)@G['ua'+n];T['fa'+n]=e
        hd=nz(tg-wr_) if np.linalg.norm(tg-wr_)>.03 else nz(wr_-e);Gh=al(G['fa'+n]@(HAND[n]-RP['ha'+n]),hd)@G['fa'+n]
        if n=='R' and wd is not None:   # 주먹의 구멍을 자루에 맞춘다
            u=nz(HAND[n]-RP['ha'+n]);ax=nz(V(0,0,1.)-u*u[2]);r=Ro.from_matrix(al(Gh@ax,wd)).as_rotvec();Gh=Ro.from_rotvec(r*OPT['armw']).as_matrix()@Gh
        else:
            Gh=Gh@E_(*g('h'+n))
            if fl:   # 땅을 짚은 손: 손끝은 앞, 손바닥은 아래, 엄지는 안쪽. 이때 갈 자리는 손바닥이 아니라 손목이다
                u=nz(HAND[n]-RP['ha'+n]);zt=nz(V(0,0,1.)-u*u[2]);f_=nz(V(s*.22,-.06,1));th=nz(V(-s,0,0)-f_*(-s*f_[0]));Gh=half(Gh,np.stack([f_,th,np.cross(f_,th)],1)@np.stack([u,zt,np.cross(u,zt)],1).T,fl)
        G['ha'+n]=Gh;T['ha'+n]=wr_
        if 'k1'+n in IX:
            u=nz(HAND[n]-RP['ha'+n]);cx=nz(np.cross(V(0,0,1.),u))*s;fx=V(0,0,1.)-u*u[2];c=g('k'+n)   # 손바닥은 몸 쪽(cx 안쪽), 굽힘축은 앞뒤
            for b,p,x in (('k1','ha',c[0]),('k2','k1',c[1])):G[b+n]=G[p+n]@Ro.from_rotvec(nz(fx)*np.radians(-x)*s).as_matrix();T[b+n]=T[p+n]+G[p+n]@(RP[b+n]-RP[p+n])
            G['tb'+n]=Gh@Ro.from_rotvec(nz(cx)*np.radians(c[2])).as_matrix();T['tb'+n]=wr_+Gh@(RP['tb'+n]-RP['ha'+n])
        if n=='R' and wd is not None:
            T['wp']=wr_+Gh@(HAND['R']-RP['haR']);X_=nz(np.cross(V(0,1,0) if abs(wd[1])<.98 else V(0,0,1),wd));Y_=-wd;M=np.stack([X_,Y_,np.cross(X_,Y_)],1);G['wp']=M@Ro.from_euler('y',np.radians(q.get('wr',0))).as_matrix()
    if 'post' in OPT:OPT['post'](G,T,q)
    return G,T
def simulate(fn,D,loop,fps=60,warm=2):
    n=int(round(D*fps));dt=1/fps;sub=4;S={};out=[];lens={nm:[np.linalg.norm((RP.get(f'{nm}{i+1}') if i+1<k else e)-RP[f'{nm}{i}']) for i in range(k)] for nm,k,e,_ in CH};N0=n*warm if loop else 90
    for f in range(-N0,n+1):
        t=(f*dt)%D if loop else max(0,f*dt)
        if loop and f==n:t=0.
        q_=fn(t);G_,T_=pose(q_);limp=float(q_.get('limp',0));st_=float(q_.get('set',0));sq_=1-.16*min(1,limp*4) if 'web' in OPT else 1   # 쓰러질 때는 다리 둘레를 줄여 자락이 바닥에 눌리지 않게 한다
        for nm,k,e,c in CH:
            st_c=0 if 'vmax' in c else st_;K_,C_,gv,sk=c['K']*(1+16*st_c),c["C"]*(1+7*st_c),c['g'],c['mode']=='skirt';K_,gv=(K_,gv) if sk else (K_*(1-(.6 if 'tip' in c else .97)*limp),gv+(1-gv)*limp);b=PA[f'{nm}0'];pts=[RP[f'{nm}{i}'] for i in range(k)]+[e];rest=np.array([T_[b]+G_[b]@(p-RP[b]) for p in pts])
            if 'tip' in c:rest=rest[0]+(rest-rest[0])@Ro.from_rotvec(np.radians(c['tip'])*limp).as_matrix().T   # 곧게 선 사슬은 쓰러질 때 정한 쪽으로 눕는다
            if sk:o=rest[0];rest=o+(rest-o)*.55+(np.array(pts)-pts[0])*.45
            if sk and 'follow' in OPT:   # 앞자락은 앞으로 나간 넓적다리를, 뒷자락은 뒤로 간 넓적다리를 따라 들린다
                o=pts[1]-pts[0];o=o*V(1,0,1);cz=o[2]/max(np.linalg.norm(o),1e-6);cx=o[0]/max(np.linalg.norm(o),1e-6);an={}
                for m in 'LR':v=G_['hips'].T@(T_['si'+m]-T_['th'+m]);an[m]=np.arctan2(v[2],-v[1])
                w=np.clip(.5+cx*1.6,0,1);ff=lambda x:max(x,0)*min(1,max(cz+.6,0)/.95) if cz>-.35 else min(x,0)*min(1,-cz+.1)
                e_=(ff(an['L'])*w+ff(an['R'])*(1-w))*OPT['follow'];q=[rest[0]];ax=G_['hips'][:,0]
                for i in range(1,k+1):q.append(q[-1]+Ro.from_rotvec(-ax*e_*(1 if i==1 else .45)).as_matrix()@(rest[i]-rest[i-1]))
                rest=np.array(q)
            if 'hang' in c:   # 머리카락과 소매는 몸이 숙여도 아래로 늘어진다
                f_=G_['hips'][:,2];yw=np.arctan2(f_[0],f_[2]);Y_=np.array([[np.cos(yw),0,np.sin(yw)],[0,1,0],[-np.sin(yw),0,np.cos(yw)]]);rest=rest[0]+(rest-rest[0])*(1-c['hang'])+(np.array(pts)-pts[0])@Y_.T*c['hang']
            if nm not in S:S[nm]=[rest.copy(),np.zeros_like(rest),rest.copy()]
            P,Vv,R0_=S[nm]
            for s_ in range(sub):
                u=(s_+1)/sub;R_=R0_*(1-u)+rest*u;h=dt/sub;P[0]=R_[0];Vv[1:]+=h*((R_[1:]-P[1:])*K_/np.arange(1,k+1)[:,None]**.5-Vv[1:]*C_+V(0,-9.8*gv,0));Q=P.copy();P[1:]+=Vv[1:]*h
                if sk:
                    for m in 'LR':
                        a,b_=T_['th'+m],T_['si'+m];b2=b_*1.12-a*.12
                        for i in range(1,k+1):
                            u_=b2-a;tt=np.clip(((P[i]-a)@u_)/(u_@u_),0,1);d=P[i]-a-u_*tt;l=np.linalg.norm(d);r=OPT.get('leg',.098)-.012*tt
                            if l<r:P[i]+=d/max(l,1e-6)*(r-l)
                if sk and 'part' in OPT:o_=pts[1]-pts[0];pa=G_['hips'][:,0]*np.sign(o_[0])*OPT['part']*max(0,min(1,(o_[2]/max(np.hypot(o_[0],o_[2]),1e-6)-.45)*3))   # 앞이 트인 자락은 다리를 비켜 옆으로 갈라진다
                else:pa=0
                if sk and 'shin' in OPT:   # 긴 자락: 넓적다리와 정강이 모두에, 마디 가운데까지 부딪힌다
                    for m in 'LR':
                        for a,b_,r in ((T_['th'+m],T_['si'+m],OPT['shin'][0]*sq_),(T_['si'+m],T_['ft'+m],OPT['shin'][1]*sq_)):
                            u_=b_-a
                            for i in range(1,k+1):
                                for w in (.4,.7,1.):
                                    x=P[i-1]*(1-w)+P[i]*w;tt=np.clip(((x-a)@u_)/(u_@u_),0,1);d=x-a-u_*tt;d=d+nz((rest[i]-rest[0])*V(1,0,1))*.035+pa;l=np.linalg.norm(d)
                                    if l<r:x=d/max(l,1e-6)*min(.05,r-l);P[i]+=x*w;P[i-1]+=x*(1-w)*(i>1)
                for i in range(1,k+1):d=P[i]-P[i-1];P[i]=P[i-1]+d*lens[nm][i-1]/np.linalg.norm(d)
                P[1:,1]=np.maximum(P[1:,1],c.get('floor',OPT['floor'])+(.07*min(1.5 if 'web' in OPT else 1,limp*1.4) if sk else 0))
                if 'lay' in c:   # 바닥에 닿은 끈은 짧아지지 않고 옆으로 눕는다
                    for i in range(1,k+1):
                        d=P[i]-P[i-1];L_=lens[nm][i-1];dy=np.clip(d[1],-L_,L_);hz=d*V(1,0,1);l=np.linalg.norm(hz);hz=hz/l if l>1e-4 else nz((rest[i]-rest[0])*V(1,0,1)+V(1e-4,0,-1e-3));P[i]=P[i-1]+hz*np.sqrt(max(0,L_*L_-dy*dy))+V(0,dy,0)
                Vv[1:]=(P[1:]-Q[1:])/h
                if 'vmax' in c:vr=(rest-R0_)/dt*(1 if 'hang' in c else 0);v_=np.linalg.norm(Vv-vr,axis=1,keepdims=True);Vv[:]=vr+(Vv-vr)*np.minimum(1,c['vmax']/np.maximum(v_,1e-6))   # 머리카락처럼 가벼운 끈이 채찍처럼 솟지 않게
                if sk and 'vmax' in OPT:v_=np.linalg.norm(Vv,axis=1,keepdims=True);Vv*=np.minimum(1,OPT['vmax']/np.maximum(v_,1e-6))
            S[nm][2]=rest.copy()
            for i in range(k):a=np.asarray(pts[i+1])-pts[i];G_[f'{nm}{i}']=al(G_[b]@a,P[i+1]-P[i])@G_[b];T_[f'{nm}{i}']=P[i].copy()
        if 'web' in OPT:   # 이웃한 자락끼리 너무 벌어져 천이 늘어나지 않게 당겨 붙인다(앞트임 사이는 뺀다)
            sk_=[c_ for c_ in CH if c_[3]['mode']=='skirt'];an_=[np.arctan2(*(RP[c_[0]+'1']-RP[c_[0]+'0'])[[0,2]]) for c_ in sk_];od=np.argsort(an_);R1={c_[0]:np.array([RP[f'{c_[0]}{i}'] for i in range(c_[1])]+[c_[2]]) for c_ in sk_}
            for _ in range(6):
                for x_,y_ in zip(od[:-1],od[1:]):
                    a,b=sk_[x_][0],sk_[y_][0];A_,B_=S[a][0],S[b][0]
                    for i in range(1,min(len(A_),len(B_))):
                        d=B_[i]-A_[i];l=np.linalg.norm(d);m_=np.linalg.norm(R1[b][i]-R1[a][i])*OPT['web']
                        if l>m_:d=d*(l-m_)/l*.5;A_[i]+=d;B_[i]-=d
                for c_ in sk_:
                    P=S[c_[0]][0]
                    if 'shin' in OPT and _>1 and limp<.3:   # 당겨 붙이다 다리가 뚫고 나오지 않게 다시 밀어낸다
                        o_=nz((R1[c_[0]][1]-R1[c_[0]][0])*V(1,0,1));o_=G_['hips']@o_
                        for m in 'LR':
                            for a,b_,r in ((T_['th'+m],T_['si'+m],OPT['shin'][0]*sq_),(T_['si'+m],T_['ft'+m],OPT['shin'][1]*sq_)):
                                u_=b_-a
                                for i in range(1,c_[1]+1):
                                    for w in (.3,.65,1.):
                                        x=P[i-1]*(1-w)+P[i]*w;tt=np.clip(((x-a)@u_)/(u_@u_),0,1);d=x-a-u_*tt+o_*.05;l=np.linalg.norm(d)
                                        if l<r:x=d/max(l,1e-6)*min(.06,r-l);P[i]+=x*w;P[i-1]+=x*(1-w)*(i>1)
                    for i in range(1,c_[1]+1):d=P[i]-P[i-1];P[i]=P[i-1]+d*lens[c_[0]][i-1]/np.linalg.norm(d)
                    P[1:,1]=np.maximum(P[1:,1],OPT['floor']+.07*min(1.5,limp*1.4))
            for nm,k,e,c in sk_:
                P=S[nm][0];b=PA[f'{nm}0']
                for i in range(k):G_[f'{nm}{i}']=al(G_[b]@(R1[nm][i+1]-R1[nm][i]),P[i+1]-P[i])@G_[b];T_[f'{nm}{i}']=P[i].copy()
        if f>=0:out.append((G_,T_))
    return out
def track(keys,D):
    """keys: [(때, {값})…]. 빠진 값은 앞뒤 열쇠 사이를 잇는다"""
    names=sorted({k for _,d in keys for k in d});f={}
    for n in names:
        ts=[t for t,d in keys if n in d];vs=[np.atleast_1d(np.asarray(d[n],float)) for t,d in keys if n in d]
        if ts[0]>0:ts=[0.]+ts;vs=[vs[0]]+vs
        if ts[-1]<D:ts=ts+[D];vs=vs+[vs[-1]]
        f[n]=PchipInterpolator(ts,np.array(vs),axis=0)
    return lambda t:{n:(v:=f[n](min(t,D)),float(v[0]) if len(v)==1 else v)[1] for n in names}
def half(a,b,t):return a@Ro.from_rotvec(Ro.from_matrix(a.T@b).as_rotvec()*t).as_matrix()
S_=lambda p,a=0:np.sin(2*np.pi*(p+a));C_=lambda p,a=0:np.cos(2*np.pi*(p+a))
def plus(b,**k):
    d=dict(b)
    for n,v in k.items():
        o=np.asarray(d.get(n,np.zeros_like(np.asarray(v,float))),float);v=np.asarray(v,float);d[n]=o+v if o.shape==v.shape else np.r_[o,np.zeros(max(0,len(v)-len(o)))]+np.r_[v,np.zeros(max(0,len(o)-len(v)))]
    return d
def foot(p,step=.215,duty=.62,lift=.075,heel=14,push=34,out=8,side=.012):
    """p 0 = 뒤꿈치가 닿음. duty 까지 디딤(같은 빠르기로 뒤로), 나머지는 넘김"""
    p%=1;d=duty
    if p<d:u=p/d;return (0,0,step*(1-2*u),-heel*(1-min(1,u/.16))+push*max(0,(u-.72)/.28)**1.6,out)
    u=(p-d)/(1-d);e=u*u*(3-2*u);return (-side*np.sin(np.pi*u),lift*np.sin(np.pi*u)**1.2*(1.25-.5*u),step*(2*e-1),push*(1-u)**1.5-heel*u**3+8*np.sin(np.pi*u),out)
def bake_clips(CLIPS):
    out=[]
    for nm,fn,D,loop,fps in CLIPS:
        fr=simulate(fn,D,loop,fps=60);fr=fr[::2] if fps==30 else fr
        if loop:fr[-1]=fr[0]
        ts=np.linspace(0,D,len(fr));tr={}
        for n in NAMES:
            r=[];t=[];p=PA[n]
            for G_,T_ in fr:
                if p is None:r.append(np.eye(3));t.append(T_[n]);continue
                r.append(G_[p].T@G_[n]);t.append(G_[p].T@(T_[n]-T_[p]))
            t=np.array(t);rest=RP[n]-(RP[p] if p else 0);tr[n]=(Ro.from_matrix(np.array(r)).as_quat(),t if np.abs(t-rest).max()>1e-3 else None)
        out.append((nm,ts,tr))
    return out
