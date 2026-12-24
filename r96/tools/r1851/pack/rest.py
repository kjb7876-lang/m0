"""rest.py 번호 : 검수 시트 '재질 확대'용. 원화마다 '그려진 그대로'(모든 값 0) 선 동작 rest_<원화>_S 를 더한 모델을 pack/out/<번호>/out/root.glb 에 짓는다. 보스 폴더는 읽기만 한다"""
import sys;sys.path[:0]=['/tmp/b2/lib']
from eng import *
def main(n):
    c=conf(n);D=pieces(c);b=Build(c);s=importlib.util.spec_from_file_location(f'mo{n}',f'{c.DIR}/mo.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
    if hasattr(m,'rig'):m.rig(b)
    b.art(D,getattr(m,'scale',lambda n:1.),getattr(m,'LIFT',None),getattr(m,'SAT',1.));b.suits(getattr(m,'SKIP',()))
    if hasattr(m,'plates'):m.plates(b)
    from cmo import Kin
    from hum import Hum
    import mot
    K=Kin(b.C,getattr(m,'WINGS',[]),painted=True);H=Hum(K,getattr(m,'SAG',{})) if hasattr(m,'SAG') else None
    clips,meta=m.clips(K,H);X=m.X(b);keep,mk=dict(clips),dict(meta)      # 있던 동작은 그대로 두고 rest_ 만 더한다
    for v in c.ART:
        if v not in m.VIS:continue
        q=mot.make(K,H,.2,[(0,v,m.VIS[v],[(0,'x=0 he=0'),(.2,'x=.001 he=.05')])],grow=dict(meta['idleS'].get('grow') or {})) if v in K.base else None
        if q:keep[f'rest_{v}_S'],mk[f'rest_{v}_S']=q
    c.DIR=f'/tmp/b2/pack/out/{n}';os.makedirs(c.DIR+'/out',exist_ok=True);save(b,keep,mk,m.CHAINS,X,shade=getattr(m,'SHADE',.72));json.dump({v:[c.ART[v]['PX'],c.ART[v]['cx'],c.ART[v]['gy']] for v in c.ART},open(c.DIR+'/view.json','w'))
if __name__=='__main__':main(int(sys.argv[1]))
