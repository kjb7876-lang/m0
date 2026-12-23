import sys;sys.path[:0]=['/tmp/w/rig']
import numpy as np
from skel import v
DX=0.
J=dict(pelvis=v(0,.900,.012),spine1=v(0,.990,.018),chest=v(0,1.110,.010),neck=v(0,1.350,-.014),head=v(0,1.430,.002),headtop=v(0,1.610,.0),
 clav=v(.026,1.312,.0),shoulder=v(.150,1.282,-.026),elbow=v(.298,1.128,-.016),wrist=v(.412,1.002,.058),knuckle=v(.456,.942,.075),thumbdir=v(0,0,1),palmdir=v(-.80,-.60,0),
 pauldron=v(.160,1.320,-.022),
 Index1=v(.452,.944,.108),Index2=v(.469,.905,.114),Index3=v(.473,.852,.118),Middle1=v(.459,.942,.086),Middle2=v(.475,.900,.0865),Middle3=v(.478,.845,.088),
 Ring1=v(.459,.938,.060),Ring2=v(.474,.899,.060),Ring3=v(.474,.853,.060),Pinky1=v(.455,.934,.035),Pinky2=v(.467,.903,.034),Pinky3=v(.468,.872,.034),
 Thumb1=v(.407,.968,.112),Thumb2=v(.405,.938,.130),Thumb3=v(.410,.895,.138),
 hip=v(.090,.862,.004),knee=v(.101,.478,.012),ankle=v(.106,.108,-.034),ball=v(.112,.030,.080),toe=v(.115,.024,.152))
WIRES=(('Hair_F',(-.03,1.585,.055),(-.040,1.470,.115)),('Hair_L',(.062,1.500,.060),(.060,1.400,.070)),('Hair_R',(-.070,1.520,.060),(-.072,1.385,.080)))
FACE=((-.085,1.385,.045),(.085,1.60,.2))
WEAPON=dict(palm=(.430,.912,.072),heel=-.052,top=.175,gR=-.20,gL=.22)

def hair(V,sel,W,ix,ss):
    """the long fringe on the right cheek and the short side lock: everything that stands off the face, rooted at the crown"""
    p=V[sel];rr=np.linalg.norm((p-np.array([-.005,1.50,.020]))/[.072,.100,.090],axis=1)
    lock=ss(.050,.066,np.abs(p[:,0]+.005))*ss(1.50,1.44,p[:,1])*ss(.0,.04,p[:,2])*ss(1.02,1.12,rr);bang=ss(.080,.100,p[:,2])*ss(1.56,1.50,p[:,1])*ss(1.14,1.26,rr)
    for n,w in(('Hair_L',lock*(p[:,0]>0)),('Hair_R',lock*(p[:,0]<0)),('Hair_F',bang*(1-lock))):
        k=.85*w;W[sel]*=(1-k)[:,None];W[sel,ix[n]]+=k
def plate(p,pl,wr):
    """the vambrace and its flared cuff ride on the forearm"""
    lat=(p-wr)@np.array([.74,.67,0]);return pl<(.002+.55*np.clip(lat,-.02,.06))
def isthumb(p):return (p[:,0]<.432)&(p[:,2]>.088)
DENS={0:.85,1:1.05,2:1.25,3:.60,4:.9,5:1.1,6:1.1,7:1.15,8:1.15,9:1.2,10:1.0,11:1.0}
