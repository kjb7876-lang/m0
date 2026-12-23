# pose preview without a browser: from prevh import *; H=Hero('seoha'); H.sheet([(pose,yaw,el)],out)
import sys;sys.path[:0]=['/tmp/w/h','/tmp/w/rig','/tmp/w/tex']
import numpy as np,importlib
from see import *
from ctrl import *;from motion import Motion,ease,Chan
PAL=np.array([[.86,.80,.66],[.30,.33,.42],[.62,.42,.45],[.45,.27,.48],[.50,.62,.62],[.46,.48,.58],[.46,.48,.58],[.55,.44,.32],[.55,.44,.32],[.6,.5,.3],[.6,.5,.3],[.6,.5,.3]])
class Hero:
    def __init__(s,name,file=None):
        s.name=name;s.C=importlib.import_module(name+'_cfg');s.rig=Rig(file or f'/tmp/w/rig/{name}-rig.npz');s.L=s.rig.d['L'];s.c=Ctrl(s.rig,s.C.WEAPON);s.col=PAL[s.L];s.arm=None
    def armed(s,file,color=(.62,.70,.72)):
        """draw the held weapon as well"""
        z=np.load(file);s.arm=(z['V'],z['F']);k=np.tile(np.array(color),(len(z['F']),1));s.body_F,s.body_col=s.rig.F,s.col;s.draw_F=np.r_[s.rig.F,z['F']+len(s.rig.V)];s.col=np.r_[s.col,k];return s
    def skin(s,q):
        R,P,i=s.c.solve(q);V=s.rig.skin(R,P)
        if s.arm is not None:V=np.r_[V,s.arm[0]@i['W'].T+i['Wp'] if 'W' in i else s.arm[0]*0-[0,9,0]]
        return V,R,P,i
    def panel(s,V,yaw,el,h=1.9,c=(0,.85,0),W=360,H=420,ground=True,flat=False):
        F=s.rig.F if s.arm is None else s.draw_F;col=s.col;hide=getattr(s,'hide',None)
        if ground:
            g=1.6;n=len(V);q=[];f=[];k=[];st=.4
            for i in np.arange(-g,g,st):
                for j in np.arange(-g,g,st):b=n+len(q);q+=[(i,-.002,j),(i,-.002,j+st),(i+st,-.002,j+st),(i+st,-.002,j)];f+=[[b,b+1,b+2],[b,b+2,b+3]];t=.27 if (round(i/st)+round(j/st))%2 else .31;k+=[(t,t,t+.01)]*2
            V=np.r_[V,q];F=np.r_[F,f];col=np.r_[col,k]
        N,fn=smoothn(V,F);un=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-15);i,b,z,ax=view(V,F,yaw,el,h,c,W*2,H*2);m=i>=0;x=np.full(i.shape+(3,),.13,np.float32);f=i[m];n=(N[F[f]]*b[m][...,None]).sum(1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
        a=np.radians(yaw);e=np.radians(el);D=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);L=np.array([np.sin(a-.7)*.7,.75,np.cos(a-.7)*.7]);L/=np.linalg.norm(L);bk=(un[f]@D)<0;n=np.where(bk[:,None],-n,n);k=(.34+.62*np.clip(n@L,0,1)+.10*n[:,1])[:,None];x[m]=col[f]*k*np.where(bk[:,None],[.8,.55,.55],1.);return x.reshape(H,2,W,2,3).mean((1,3))
    def sheet(s,items,out,cols=None,**kw):
        """items: (pose dict or V, yaw, el)"""
        o=[]
        for q,y,e in items:V=s.skin(q)[0] if isinstance(q,dict) else q;o.append(s.panel(V,y,e,**kw))
        n=cols or len(o);o+=[np.zeros_like(o[0])]*((-len(o))%n);Image.fromarray((np.clip(np.concatenate([np.concatenate(o[k:k+n],1) for k in range(0,len(o),n)]),0,1)*255).astype(np.uint8)).save(out,quality=88)
