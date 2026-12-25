import sys;sys.path[:0]=['/tmp/b2/lib','/tmp/b2/23']
from eng import *
import importlib.util
c=conf(23);b=Build(c);s=importlib.util.spec_from_file_location('mo23','/tmp/b2/23/mo.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
m.rig(b)
from cmo import Kin
K=Kin(b.C,m.WINGS,painted=True);R=m.Pup(K)
def show(v,q):
    st=R.state(v,m.ps(q));c=R.realize(v,st);_,_,W,P=R.sv(v,c);print(v,q[:60]);f=lambda p:'(%.2f,%.2f)'%(p[0],p[1]-p[2]*math.tan(m.EL))
    for n in('hips','spine','chest','neck','head','armR','foreR','handR','armL','foreL','handL','sk','ftR','ftL'):print('  ',n,f(P[n]),'각',round(m.zang(W[n])*57.3),end='')
    print('  손끝R',R.grip(v,'R',W,P).round(2),'손끝L',R.grip(v,'L',W,P).round(2))
if __name__=='__main__':
    for v in 'SFB':show(v,'')
    show('S','x=.02 y=-.775 hi=-57 sp=-25.5 ch=-20.5 nk=-4 he=-2 wR=-148,-163,-171 wL=-41,-21,-13 sk=0,-.34,0')
    show('F','x=.02 y=-.772 hi=-57 sp=-25.5 ch=-20.5 nk=-4 he=-2 sk=0,-.34,0')
