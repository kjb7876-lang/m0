"""python mk.py <몹> [-b] [-s]: mob_<몹>.py 를 짓고 raw GLB 를 쓴다. -b 모양·그림부터, 없으면 동작만 다시. 결과 $OUT/<몹>.glb"""
import sys,os,pickle,importlib;H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,H);m=sys.argv[1];O=os.environ.get('OUT','/tmp/k');os.makedirs(O,exist_ok=True)
import core,anim,bake as bk;from core import *
M=importlib.import_module('mob_'+m);M.skeleton();done();SC=np.array(getattr(M,'SCALE',(1,1,1)),float);c=f'{O}/{m}.pkl'
if '-b' in sys.argv or not os.path.exists(c):
    M.shape()
    if hasattr(getattr(M,'S',None),'lit'):M.S.lit()
    for p in PARTS:p['P']=p['P']*1.;p['sc']=SC if p['kind']!='fork' else None
    print({p['kind']:0 for p in PARTS}.keys(),'면',sum(len(p['T']) for p in PARTS));bk.COLOR['f']=M.color;uv,src=bk.unwrap();img=bk.bake(uv,src);pickle.dump(dict(uv=uv,img=img,PARTS=[{k:x for k,x in p.items() if k not in('g','turn')} for p in PARTS]),open(c,'wb'));bk.cv2.imwrite(f'{O}/{m}.tex.png',img[...,::-1].astype(np.uint8))
for n in NAMES:J[n]=(J[n][0],J[n][1]*SC)
for n in 'LR':HAND[n]=HAND[n]*SC;TOE[n]=TOE[n]*SC
for i,(a,b,e,d) in enumerate(CH):CH[i]=(a,b,e*SC,d)
anim.ready();B=pickle.load(open(c,'rb'));PARTS[:]=B['PARTS']
for p in PARTS:   # 모양을 지은 뒤 몸을 넓힌다(무기는 그대로)
    if p.get('sc') is not None:p['P']=p['P']*SC;p['CN']=nz(p['CN']/SC)
    elif 'off' in p:p['P']=p['P']-p['off']+p['off']*SC
I_=B['img'].astype(float)
if hasattr(M,'TONE'):   # 게임 화면의 2D 원화 밝기에 맞춘다: (밝기, 대비[, 색 진하기])
    g_,k_,s_=(*M.TONE,1.)[:3];I_=I_.mean(2,keepdims=True)*(1-s_)+I_*s_;m_=np.median(I_.reshape(-1,3),0);I_=np.clip((m_+(I_-m_)*k_)*g_,0,255)
CL=anim.bake_clips(M.clips())
if getattr(M,'MIRROR',0):   # 왼손잡이: 다 지은 뒤 좌우를 통째로 뒤집는다
    X_=V(-1,1,1);J.update({n:(a,b*X_) for n,(a,b) in J.items()});B['uv']=B['uv'][:,::-1]
    for p in PARTS:p['P']=p['P']*X_;p['T']=p['T'][:,::-1];p['CN']=(p['CN']*X_)[:,::-1]
    CL=[(n,t,{b:(np.asarray(r)*V(1,-1,-1,1),None if q is None else np.asarray(q)*X_) for b,(r,q) in d.items()}) for n,t,d in CL]
K=np.asarray(getattr(M,'SIZE',1.),float)*V(1,1,1)   # 수 하나(고르게) 또는 (가로,세로,앞뒤)
if (K!=1.).any():   # 다 지은 뒤 통째로 키운다(흔들리는 끈의 물리는 지은 크기 그대로)
    J.update({n:(a,b*K) for n,(a,b) in J.items()})
    for p in PARTS:p['P']=p['P']*K
    CL=[(n,t,{b:(r,None if q is None else np.asarray(q)*K) for b,(r,q) in d.items()}) for n,t,d in CL]
bk.write(f'{O}/{m}.glb',B['uv'],I_.astype(np.uint8),CL)
