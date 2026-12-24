"""build.py 번호 : 조각 → 뼈대 → 동작 → out/root.glb"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from eng import *
def main(n,only=None):
    c=conf(n);D=pieces(c);b=Build(c);s=importlib.util.spec_from_file_location(f'mo{n}',f'{c.DIR}/mo.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
    if hasattr(m,'rig'):m.rig(b)
    b.art(D,getattr(m,'scale',lambda n:1.),getattr(m,'LIFT',None),getattr(m,'SAT',1.))
    b.suits(getattr(m,'SKIP',()))
    if hasattr(m,'plates'):m.plates(b)
    print('꼭짓점',b.C.M.n,'면',sum(len(f) for f in b.C.M.F),'뼈',len(b.C.R.order),round(time.time()-b.t0,1),'초')
    from cmo import Kin
    from hum import Hum
    K=Kin(b.C,getattr(m,'WINGS',[]),painted=True);H=Hum(K,getattr(m,'SAG',{})) if hasattr(m,'SAG') else None
    clips,meta=m.clips(K,H)
    if os.environ.get('AUDIT','1')!='0':import audit;audit.run(b,clips,meta,m.CHAINS,int(os.environ.get('AUDIT','8')))
    save(b,clips,meta,m.CHAINS,m.X(b),shade=getattr(m,'SHADE',.72));print('동작',len(clips))
if __name__=='__main__':main(int(sys.argv[1]))
