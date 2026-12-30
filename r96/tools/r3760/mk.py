import sys,pickle,os;sys.path.insert(0,'.')
from bake import *
from motion import *
import motion
if '-b' in sys.argv or not os.path.exists('./built.pkl'):
    uv,src=unwrap();img=bake(uv,src);pickle.dump(dict(uv=uv,img=img,PARTS=[{k:x for k,x in p.items() if k!='g'} for p in PARTS]),open('./built.pkl','wb'));cv2.imwrite('./tex.png',img[...,::-1].astype(np.uint8))
B=pickle.load(open('./built.pkl','rb'));PARTS[:]=B['PARTS'];import bake as bk
write('raw.glb',B['uv'],B['img'],bake_clips())
