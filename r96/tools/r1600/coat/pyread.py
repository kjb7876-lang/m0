import sys;sys.path.insert(0,'/tmp/w/rig')
import numpy as np
C=np.array([np.cos(np.pi/6)*2**-.5,.5,np.cos(np.pi/6)*2**-.5]);CAP=[('Pelvis','Spine_Chest',.17),('Spine_Chest','Neck',.17),('Neck','Head',.12),('Head','Head',.14),('Thigh_L','Shin_L',.09),('Thigh_R','Shin_R',.09),('Shin_L','Foot_L',.07),('Shin_R','Foot_R',.07),('Arm_L','Forearm_L',.06),('Arm_R','Forearm_R',.06)]
yaws=np.arange(32)*np.pi/16;V=np.stack([np.cos(yaws)*C[0]-np.sin(yaws)*C[2],np.full(32,C[1]),np.sin(yaws)*C[0]+np.cos(yaws)*C[2]],1)
def vis(m,t):
    R,P,f=m.solve(t);ix=m.c.ix;b=f['W'][:,1];o=f['Wp'];s=np.linspace(.12,1.45,25);X=o+(s[:-1]+.028)[:,None]*b;hid=np.zeros((32,24),bool)
    for a,c,w in CAP:
        A=P[ix[a]].copy();B=P[ix[c]].copy()
        if a=='Head':A=A+[0,.06,0];B=B+[0,.14,0]
        for u in np.linspace(0,1,7):
            q=A+(B-A)*u-X;tt=q@V.T;d=np.linalg.norm(q[:,None]-tt[...,None]*V[None],axis=2);hid|=((tt>.03)&(d<w)).T
    k=V@b;return ((~hid).mean(1))*np.sqrt(1-k*k)
def runs(m,t0,t1,th=.18):
    tt=np.arange(t0,t1,1/60);Q=np.array([vis(m,t) for t in tt])<th;out=[]
    for y in range(32):
        s=None
        for i,h in enumerate(list(Q[:,y])+[False]):
            if h and s is None:s=i
            if not h and s is not None:out.append((round((i-s)/60,2),y*11.25,round(tt[s]-t0,2)));s=None
    return sorted(out,reverse=True)
if __name__=='__main__':
    from slayer_combo import *
    m=chain();m.build();T=.69
    for k in range(6):r=runs(m,k*T,(k+1)*T);print('S%d'%(k+1),'sum',round(sum(x[0] for x in r),2),r[:6])
