import sys;sys.path[:0]=['/tmp/w/rig']
import numpy as np
from skel import v
DX=.0160
J=dict(pelvis=v(0,.880,.012),spine1=v(0,.975,.018),chest=v(0,1.095,.010),neck=v(0,1.330,-.012),head=v(0,1.408,.000),headtop=v(0,1.575,.0),
 clav=v(.026,1.305,.006),shoulder=v(.128,1.292,-.006),elbow=v(.236,1.092,-.004),wrist=v(.366,.950,.049),knuckle=v(.424,.886,.068),thumbdir=v(0,0,1),palmdir=v(-.74,-.67,0),
 pauldron=v(.150,1.330,-.004),
 Index1=v(.413,.891,.105),Index2=v(.438,.866,.117),Index3=v(.453,.838,.128),Middle1=v(.421,.885,.081),Middle2=v(.445,.853,.088),Middle3=v(.465,.823,.094),
 Ring1=v(.419,.882,.055),Ring2=v(.440,.849,.0535),Ring3=v(.459,.818,.052),Pinky1=v(.414,.884,.0345),Pinky2=v(.426,.860,.0245),Pinky3=v(.435,.838,.0165),
 Thumb1=v(.379,.925,.103),Thumb2=v(.380,.900,.127),Thumb3=v(.380,.880,.149),
 hip=v(.078,.850,.014),knee=v(.104,.462,.018),ankle=v(.118,.108,-.012),ball=v(.121,.030,.082),toe=v(.122,.022,.150))
HALO=(-.006,1.478,-.245)
WIRES=(('Hair_F',(-.01,1.545,.055),(-.01,1.455,.100)),('Hair_L',(.070,1.500,.040),(.078,1.345,.050)),('Hair_R',(-.072,1.500,.040),(-.078,1.345,.050)))
def hair(V,sel,W,ix,ss):
    """bangs and the two side locks: everything that stands off the face, rooted at the crown"""
    p=V[sel];rr=np.linalg.norm((p-np.array([0,1.47,.0]))/[.073,.100,.088],axis=1)
    lock=ss(.052,.066,np.abs(p[:,0]))*ss(1.475,1.42,p[:,1])*ss(-.02,.02,p[:,2]);bang=ss(.066,.084,p[:,2])*ss(1.52,1.47,p[:,1])*ss(1.12,1.25,rr)
    for n,w in(('Hair_L',lock*(p[:,0]>0)),('Hair_R',lock*(p[:,0]<0)),('Hair_F',bang*(1-lock))):
        k=.85*w;W[sel]*=(1-k)[:,None];W[sel,ix[n]]+=k
def plate(p,pl,wr):
    lat=(p-wr)@np.array([.72,.69,0]);return pl<(.004+.30*np.clip(lat,-.02,.05))
def isthumb(p):return (p[:,0]<.402)&(p[:,2]>.082)
WEAPON=dict(palm=(.408,.890,.066),heel=-.052,top=.175)
FACE=((-.085,1.355,.045),(.085,1.56,.2))
DENS={0:1.0,1:1.0,2:1.15,3:.62,4:.62,5:1.0,6:1.0,7:1.15,8:1.15}
