"""사람 몸 보스 공방: 큰 원화의 띠를 둘러 입히는 몸(art·hum)을 보스 틀(kit.glb, 그늘·윤기·덤 값)로 내보낸다. 그늘은 블렌더 없이 voxao."""
import os,sys;os.environ.setdefault('M0','/home/user/m0');sys.path[:0]=['/tmp/h3','/tmp/kn4']
import math,io,json,hashlib,numpy as np,cv2
from PIL import Image
import kit
from kit import nz,smooth,cat
import art as ART
from lib import *
from art import *
from hum import *
from voxao import vox_ao
from scipy.ndimage import distance_transform_edt as edt
def _art(L,g=1.,ao=.5,top=.35,pw=5.,fn=None,tint=(1,1,1)):
    def f(o,H,W,hm,wm,r):
        c=s=0
        for A,n,G,k in L:
            q=up2(G,H,W);w=np.clip(up2(k,H,W),0,1)[...,None]**pw+1e-4;K9=A.K;c=c+w*cv2.remap(A.lay[n][0],((q[...,0]+.5)*K9-.5).astype(np.float32),((q[...,1]+.5)*K9-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);s=s+w
        c=c/s*g*np.array(tint,np.float32);return np.clip(fn(c,H,W,hm,wm,r) if fn else c,0,255)
    return Paint('leg1',fn=f,grain=0,ao=ao,top=top)
ART.art=_art;art=_art
import hum as HUM;HUM.art=_art
class Big(Art):
    """큰 원화 한 장(PNG). 화소 그대로 쓴다(K=1). ink = 바깥 먹선을 걷어 내는 두께"""
    def __init__(s,path,box=None,flip=False,K=1.,gain=1.):
        a=np.asarray(Image.open(path).convert('RGBA'));a=a[box[1]:box[3],box[0]:box[2]] if box else a;a=a[:,::-1] if flip else a;a=np.ascontiguousarray(a);s.K=K;s.rgb=np.clip(a[...,:3].astype(np.float32)*gain,0,255);s.al=a[...,3].copy();s.h=max(a.shape[:2]);s.hw=a.shape[:2];s.lay={};s.id=(path,box,flip,K,gain)
    def layer(s,name,keep=None,cut=(),patch=None,er=3,soft=40,fill=None,dark=0,sharp=.35):
        os.makedirs('/tmp/h3/cache',exist_ok=True);f='/tmp/h3/cache/'+hashlib.sha1(repr((s.id,keep,cut,patch,er,soft,fill,dark,sharp)).encode()).hexdigest()+'.npz'
        if os.path.exists(f):q=np.load(f);s.lay[name]=(q['b'].astype(np.float32),q['o']);return s
        s.layer_(name,keep,cut,patch,er,soft,fill,dark,sharp);b,o=s.lay[name];np.savez(f,b=np.round(b).astype(np.uint8),o=o);return s
    def layer_(s,name,keep=None,cut=(),patch=None,er=3,soft=40,fill=None,dark=0,sharp=.35):
        """fill = [(다각형),…] 그 안의 무늬(지퍼·주머니처럼 다른 쪽에 되풀이되면 안 되는 것)는 둘레 결로 지운다. dark = 이보다 어두운 먹선을 이웃 색으로 메움"""
        ok=s.mask(keep,cut,er)
        for q in fill or ():m=np.zeros(s.hw,np.uint8);cv2.fillPoly(m,[np.round(np.array(q,float)).astype(np.int32)],1);ok=ok&(m==0)
        rgb=s.rgb
        if dark:l=rgb.mean(2);b=cv2.GaussianBlur(l,(0,0),9);ok=ok&~cv2.dilate(((l<dark)&(l<b*.72)).astype(np.uint8),np.ones((2,2),np.uint8)).astype(bool)
        d,i=edt(~ok,return_indices=True);c=rgb[i[0],i[1]];w=np.clip((d-2)/soft,0,1)[...,None];c=c*(1-w)+cv2.GaussianBlur(c,(0,0),9.)*w
        k=np.clip(d,0,3)[...,None]/3.;c=c*(1-k)+cv2.GaussianBlur(c,(0,0),1.6)*k
        for p in (patch if isinstance(patch,list) else [patch] if patch else []):
            yy,xx=np.indices(ok.shape);y1=np.clip(yy+p[1],0,s.hw[0]-1);x1=np.clip(xx+p[0],0,s.hw[1]-1);k=cv2.GaussianBlur((ok[y1,x1]&(d>2)).astype(np.float32),(0,0),3.)[...,None]*np.clip((d-1)/8,0,1)[...,None];c=c*(1-k)+c[y1,x1]*k
        b=c if s.K==1 else cv2.resize(c,None,fx=s.K,fy=s.K,interpolation=cv2.INTER_LANCZOS4);b=np.clip(b+(b-cv2.GaussianBlur(b,(0,0),1.6))*sharp,0,255).astype(np.float32);s.lay[name]=(b,ok);return s
    def edge(s,p,d,far,name=None):
        ok=s.lay[name][1] if name else s.al>=128;t=np.arange(0,far,.5);x=np.clip(np.round(p[0]+d[0]*t).astype(int),0,s.hw[1]-1);y=np.clip(np.round(p[1]+d[1]*t).astype(int),0,s.hw[0]-1);v=ok[y,x];j=np.where(v)[0];return t[j[-1]] if len(j) else 0.
class Flat(Big):
    """원화 대신 만든 그림(배열)"""
    def __init__(s,rgb,K=1.):s.K=K;s.rgb=np.asarray(rgb,np.float32);s.al=np.full(s.rgb.shape[:2],255,np.uint8);s.hw=s.rgb.shape[:2];s.h=max(s.hw);s.lay={'all':(s.rgb,np.ones(s.hw,bool))}
def finish(M,R,out,clips=None,X=None,size=(2048,1024),seed=11,shade=(.36,.69),gloss={},lift={},cache=None,tone=None,png=None,far=.34,h=.014,noself=()):
    """조각 → 그늘(꼭짓점) + 그림판 → GLB. gloss = {꼬리표: 윤기}, lift = {꼬리표: 그늘 최소값}, noself = 그늘을 드리우지 않는 꼬리표"""
    P,N,F=M.mesh();key=hashlib.sha1(np.round(P,5).tobytes()+repr((h,far,sorted(noself))).encode()).hexdigest()
    if cache and os.path.exists(cache) and str(np.load(cache)['k'])==key:q=np.load(cache)['q']
    else:
        Fk=F if not noself else np.vstack([p['F'] for p in M.parts if p['tag'] not in noself]);q=vox_ao(P,N,Fk,h=h,far=far)
        if cache:np.savez(cache,q=q,k=key)
    img,D,box=build_atlas(M,ART.SW,size=size,ao=np.ones(len(P)),aok=(1.,1.,1.),gain=1.,seed=seed)
    if tone is not None:img=tone(img)
    K=kit.Mesh();o=0
    for p in M.parts:
        n=p['P'].shape[0]*p['P'].shape[1];s=np.clip(shade[0]+shade[1]*q[o:o+n],0,1.05);s=np.maximum(s,lift.get(p['tag'],0.));g=p.get('sh',1.);s=s*(np.asarray(g).reshape(-1) if np.ndim(g) else g);t=np.repeat(np.clip(.72*s,0,1)[:,None],3,1)*np.asarray(p.get('tint',(1,1,1)))
        K.add(p['P'].reshape(-1,3),p['F']-p['o'],p['UV'].reshape(-1,2),[w for r in p['W'] for w in r],p['N'].reshape(-1,3),np.clip(t,0,1),p.get('gloss',gloss.get(p['tag'],0.)),p['tag']);o+=n
    b=io.BytesIO();Image.fromarray(img).save(b,'PNG',compress_level=1)
    if png:Image.fromarray(img).save(png,compress_level=1)
    r=kit.glb(out,R,K,b.getvalue(),clips,X);return r,round(D),K
