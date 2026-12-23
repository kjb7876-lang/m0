import sys;sys.path.insert(0,'/tmp/w/h')
from see import *
d=np.load('/tmp/w/h/seoha/body2.npz') if __name__=='__main__' else None
V,F,L=d['V'],d['F'],d['L']
def mid(sel,y,z,R=.007):
    p=V[np.unique(F[sel])];m=np.hypot(p[:,1]-y,p[:,2]-z)<R;q=p[m][:,0];return None if m.sum()<2 else ((q.min()+q.max())/2,q.max()-q.min(),m.sum())
gl=L==5
P=dict(I1=(.8935,.105),I2=(.866,.117),I3=(.838,.128),M1=(.885,.081),M2=(.853,.088),M3=(.823,.094),R1=(.882,.055),R2=(.849,.0535),R3=(.818,.052),P1=(.884,.0345),P2=(.860,.0245),P3=(.838,.0165),T1=(.921,.108),T2=(.899,.129),T3=(.880,.149),W=(.952,.053))
for k,(y,z) in P.items():print(k,y,z,mid(gl,y,z,.012 if k=='W' else .008))
# slices across the arm direction
def slices(sel,a,b,ts,rad):
    f=F[sel];a=np.array(a);b=np.array(b);n=(b-a)/np.linalg.norm(b-a);Lh=np.linalg.norm(b-a);p=V[np.unique(f)]
    for t in ts:
        c=a+(b-a)*t
        for _ in range(4):
            u=p-c;m=(np.abs(u@n)<.012)&(np.linalg.norm(u-(u@n)[:,None]*n,axis=1)<rad)
            if m.sum()<5:break
            q=p[m];lo,hi=q.min(0),q.max(0);e=(lo+hi)/2;c=e-n*((e-(a+(b-a)*t))@n)
        print('t %.2f'%t,np.round(c,3),'size',np.round(hi-lo,3),m.sum())
print('arm L');slices(np.isin(L,[0,5,7])&(V[F].mean(1)[:,0]>.12),(.165,1.33,-.02),(.40,.95,.05),np.arange(0,1.01,.1),.09)
for s in(1,-1):
    print('leg',s);slices((L==1)&(V[F].mean(1)[:,0]*s>.012),(.075*s,.80,0),(.112*s,.10,-.01),np.arange(0,1.01,.1),.12)
b=(L==1);p=V[np.unique(F[b])]
for y0,y1 in((0,.02),(.02,.05),(.05,.08),(.08,.12),(.12,.16)):m=(p[:,1]>=y0)&(p[:,1]<y1)&(p[:,0]>0);print('foot y',y0,np.round(p[m].min(0),3),np.round(p[m].max(0),3))
for h in(.80,.86,.92,1.0,1.1,1.2,1.3,1.36,1.40):m=np.abs(p[:,1]-h)<.012;print('body y',h,np.round(p[m].min(0),3),np.round(p[m].max(0),3))
co=V[np.unique(F[L==0])]
for h in(.9,1.0,1.1,1.2,1.3,1.36,1.40,1.44):m=(np.abs(co[:,1]-h)<.012)&(np.abs(co[:,0])<.19);print('coat y',h,np.round(co[m].min(0),3),np.round(co[m].max(0),3))
hd=V[np.unique(F[L==2])];print('head',hd.min(0),hd.max(0))
for h in(1.34,1.37,1.40,1.45,1.5,1.55):m=np.abs(hd[:,1]-h)<.01;print('head y',h,np.round(hd[m].min(0),3),np.round(hd[m].max(0),3))
