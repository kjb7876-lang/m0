"""python mk.py <몹> [-b] [-s]: mob_<몹>.py 를 짓고 raw GLB 를 쓴다. -b 모양·그림부터, 없으면 동작만 다시. 결과 $OUT/<몹>.glb"""
import sys,os,pickle,importlib;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);m=sys.argv[1];O=os.environ.get('OUT','/tmp/k');os.makedirs(O,exist_ok=True)
import core,anim,bake as bk;from core import *
M=importlib.import_module('mob_'+m);M.skeleton();done();SC=np.array(getattr(M,'SCALE',(1,1,1)),float);c=f'{O}/{m}.pkl'
if '-b' in sys.argv or not os.path.exists(c):
    M.shape();
    for p in PARTS:p['P']=p['P']*1.;p['sc']=SC if p['kind']!='fork' else None
    print({p['kind']:0 for p in PARTS}.keys(),'면',sum(len(p['T']) for p in PARTS));bk.COLOR['f']=M.color;uv,src=bk.unwrap();img=bk.bake(uv,src);pickle.dump(dict(uv=uv,img=img,PARTS=[{k:x for k,x in p.items() if k not in('g',)} for p in PARTS]),open(c,'wb'));bk.cv2.imwrite(f'{O}/{m}.tex.png',img[...,::-1].astype(np.uint8))
for n in NAMES:J[n]=(J[n][0],J[n][1]*SC)
for n in 'LR':HAND[n]=HAND[n]*SC;TOE[n]=TOE[n]*SC
for i,(a,b,e,d) in enumerate(CH):CH[i]=(a,b,e*SC,d)
anim.ready();B=pickle.load(open(c,'rb'));PARTS[:]=B['PARTS']
for p in PARTS:   # 모양을 지은 뒤 몸을 넓힌다(무기는 그대로)
    if p.get('sc') is not None:p['P']=p['P']*SC;p['CN']=nz(p['CN']/SC)
    elif 'off' in p:p['P']=p['P']-p['off']+p['off']*SC
bk.write(f'{O}/{m}.glb',B['uv'],B['img'],anim.bake_clips(M.clips()))
