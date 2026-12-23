# clips -> one binary file for the runtime + the three legacy clips of the GLB.  python3 bake_motion.py [hero]
import sys,json,struct,importlib;HERO=sys.argv[1] if len(sys.argv)>1 else 'slayer';sys.path[:0]=['/tmp/w/rig','/tmp/w/h']
import numpy as np
globals().update({k:v for k,v in vars(importlib.import_module('slayer_skill' if HERO=='slayer' else HERO+'_moves')).items() if k[:2]!='__' and k not in('HERO','sys')})
from scipy.spatial.transform import Rotation as Ro
MAIN=['Pelvis','Spine_Low','Spine_Chest','Neck','Head']+[a+'_'+k for k in'LR' for a in('Clavicle','Arm','Forearm','Weapon_Socket','Pauldron','Thigh','Shin','Foot','Toe')]
PS=8192.
def rows(m,times):
    c=m.c;r=c.r;ix=c.ix;par=r.par;q=[];o=[]
    for t in times:
        R,P,f=m.solve(t);a=[]
        for n in MAIN:
            i=ix[n];p=par[i];a.append(Ro.from_matrix(R[p].T@R[i]).as_quat())
        h=ix['Weapon_Socket_R'];l=ix['Weapon_Socket_L'];W=f.get('W') if ARMED else None;Wp=f.get('Wp')
        if W is None:W,Wp=R[h],P[h]          # bare hands: nothing to hold
        a.append(Ro.from_matrix(R[h].T@W).as_quat());a.append(Ro.from_matrix(W.T@R[l]).as_quat());q.append(a)
        s=m.sample(t);hold=1. if ARMED and s.get('holdL',1) else 0.
        fw=getattr(m,'free_w',None)
        if fw:x0,x1,x2,x3=fw;hold=1.-float(ease((t-x0)/(x1-x0))*(1-ease((t-x2)/(x3-x2))))
        fist=[np.array(s.get('fist'+k,(35,62,34,40) if (k=='R' or hold>.5) else (18,22,14,10)),float) for k in'LR']
        ball=[]
        for k in'LR':
            i=ix['Foot_'+k];ball.append(P[i]+R[i]@r.R[i].T@(np.array([c.tail('Foot_'+k)[0],0.,c.tail('Foot_'+k)[2]])-r.pos[i]))
        yw=[]
        for k in'LR':
            i=ix['Foot_'+k];lx=R[i]@r.R[i].T@np.array([1.,0,0]);yw.append(np.arctan2(-lx[2],lx[0]))
        o.append(np.r_[P[ix['Pelvis']],R[h].T@(Wp-P[h]),W.T@(P[l]-Wp),fist[0],fist[1],hold,ball[0],ball[1],yw])
    q=np.array(q);o=np.array(o)
    # continuous signs
    o[:,24:26]=np.unwrap(o[:,24:26],axis=0)
    for i in range(1,len(q)):q[i]*=np.where((q[i]*q[i-1]).sum(1,keepdims=True)<0,-1,1)
    return q,o
def contact(o,dt,cyc,ground=0.):
    """planted = the ball rests on the floor and moves with it"""
    f=[]
    for k in(0,1):
        b=o[:,18+3*k:21+3*k];n=len(b)
        v=(np.roll(b,-1,0)-np.roll(b,1,0))/(2*dt) if cyc else np.gradient(b,dt,axis=0)
        if cyc:v[0]=(b[1]-b[-2])/(2*dt);v[-1]=v[0]
        sp=np.linalg.norm(v[:,[0,2]]-np.array([0,ground]),axis=1);f.append((b[:,1]<.022)&(sp<.35))
    return np.stack(f,1)
# clips that start from a standing guard take off from rest: zero speed at t=0, on time again at t1
START=dict(Q=.10,W=.10,E=.09,R=.12,Dash=.07,Death=.12)
def takeoff(t,t1):
    u=t/t1;return np.where(u<1,t1*(2*u*u-u**3),t) if t1 else t
def one(a):
    n,fps=a
    m=cached() if n=='chain' and HERO=='slayer' else ready(n)
    cyc=m.cyc is not None;N=int(round(m.T*fps));tt=np.linspace(0,m.T,N+1);q,o=rows(m,np.minimum(takeoff(tt,START.get(n,0)),m.T-1e-9 if cyc else m.T));ct=contact(o,m.T/N,cyc,-V if n=='run' else 0.)
    F=np.concatenate([np.round(q.reshape(len(q),-1)*32767),np.round(o[:,:9]*PS),np.round(o[:,9:17]*100),np.round(o[:,17:18]*1000),np.round(o[:,18:21]*PS),np.round(o[:,24:25]*1000),np.round(o[:,21:24]*PS),np.round(o[:,25:26]*1000),ct*1000.],1).astype('<i2');return n,dict(T=float(m.T),n=N,cyc=cyc),F,q,o
if HERO=='slayer':PLAN=[('chain',60),('run',60),('idle',15),('calm',12),('Guard',15),('Q',60),('W',60),('E',60),('R',60),('Dash',60),('Death',45),('Rec1',50),('Rec2',50),('Rec3',50),('Rec4',50),('Rec5',50)];META=dict(stroke=.69,hit=.25,strokes=6);LEGACY=dict(attack='Attack_DownCleave')
ARMED=not META.get('hands')
if __name__=='__main__':
    import multiprocessing as mp,time;t0=time.time()
    if HERO=='slayer':
        for n,_ in PLAN:
            if n!='chain':ready(n)          # tuning itself uses all cores
        print('ready',round(time.time()-t0));cached()
    else:
        for n,_ in PLAN:ready(n)
        print('ready',round(time.time()-t0))
    with mp.get_context('fork').Pool(4) as p:R=p.map(one,PLAN,chunksize=1)
    H=dict(v=1,hero=HERO,bones=MAIN,stride=R[0][2].shape[1],posScale=PS,**META,speed=V,rec=[r[1]['T'] for r in R if r[0].startswith('Rec')],clips={});off=0;B=[];g=Ctrl(rig) if HERO=='slayer' else c;rx=g.r;f3=lambda a:[round(float(x),5) for x in a]
    H['rig']=dict(ball={k:f3([g.tail('Foot_'+k)[0],0,g.tail('Foot_'+k)[2]]) for k in'LR'},tips={n:f3(g.tail(n)-g.p(n)) for n in('Hair_F','Hair_L','Hair_R','Hair_B','Hood','Lamp') if n in g.ix},tails={k:f3(g.tail(f'Skirt_{k}_3')-g.p(f'Skirt_{k}_3')) for k in('L0','L1','L2','L3','R0','R1','R2','R3','F0') if f'Skirt_{k}_3' in g.ix})
    k=0
    while f'Tail_{k}' in g.ix:k+=1
    if k:H['rig']['tail']=f3(g.tail(f'Tail_{k-1}')-g.p(f'Tail_{k-1}'))
    for n,h,F,q,o in R:h['at']=off;H['clips'][n]=h;off+=len(F);B.append(F)
    js=json.dumps(H,separators=(',',':')).encode();js+=b' '*((-len(js))%4);open(f'/tmp/w/out/{HERO}-motion.bin','wb').write(b'SWMO'+struct.pack('<I',len(js))+js+np.concatenate(B).tobytes());print('frames',off,'bytes',off*2*H['stride'],'s',round(time.time()-t0))
    import defbin;defbin.add(HERO)
    # legacy clips so that older code paths still have something sensible to play
    D={r[0]:r for r in R};A=[]
    def leg(name,n,a,b,k):
        _,h,F,q,o=D[n];i=np.linspace(a,b,k)*h['n']/h['T'];i=np.round(i).astype(int);t=np.linspace(0,b-a,k);r={};
        for j,bn in enumerate(MAIN+(['Weapon'] if ARMED else [])):r[bn]=np.round(q[i,j],5).reshape(-1).tolist()
        A.append(dict(name=name,times=np.round(t,4).tolist(),rot=r,pos=dict(Pelvis=np.round(o[i,:3],5).reshape(-1).tolist(),**(dict(Weapon=np.round(o[i,3:6],5).reshape(-1).tolist()) if ARMED else {}))))
    leg('Idle','idle',0,D['idle'][1]['T'],17);leg('Walk','run',0,D['run'][1]['T'],15);leg(LEGACY['attack'],'chain',0,META['stroke'],22);json.dump(A,open(f'/tmp/w/out/{HERO}-legacy.json','w'))
    json.dump({r[0]:dict(contact=[''.join('1' if x else '.' for x in r[2][:,-2]),''.join('1' if x else '.' for x in r[2][:,-1])]) for r in R},open('/tmp/w/out/contact.json','w'),indent=1)
