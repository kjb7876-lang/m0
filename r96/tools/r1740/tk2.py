# 바닥·벽 그림 도구 2: Poly Haven CC0 재질을 바탕에 깔고(색은 우리 색으로), 단·띠·몰딩·금·이음새를 얹어 손그림 마감
import sys;sys.path.insert(0,'/tmp/w/tk');sys.path.insert(0,'/tmp/w/bl')
from tilekit import *
import json,os,urllib.request,hashlib
TEXROOT='/tmp/w/tex'
def phtex(tid,res='1k'):
    d=f'{TEXROOT}/{tid}';j=f'{d}/{tid}.json'
    if not os.path.exists(j):
        os.makedirs(d,exist_ok=True);UA={'User-Agent':'asset-fetch/1.0'};g=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
        q=json.loads(g(f'https://api.polyhaven.com/files/{tid}'));r={'id':tid,'license':'CC0-1.0','url':f'https://polyhaven.com/a/{tid}','files':{}}
        for key,names in (('diff',('Diffuse','diff','Color')),('nor',('nor_gl','Normal')),('disp',('Displacement','disp'))):
            for n in names:
                if n in q and res in q[n]:
                    v=q[n][res];v=v.get('jpg') or v.get('png') or next(iter(v.values()));b=g(v['url']);p=f"{d}/{key}.{v['url'].rsplit('.',1)[1]}";open(p,'wb').write(b);r['files'][key]={'path':p,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'src':v['url']};break
        json.dump(r,open(j,'w'))
    r=json.load(open(j));return {k:v['path'] for k,v in r['files'].items()}
def _tile(tid,span,rot=0,key='diff'):
    """그림 한 장이 span 칸을 덮게 S×S 로 되풀이. 4.5칸이 딱 떨어지지 않아도 양 끝은 게임이 거울로 잇는다"""
    p=phtex(tid).get(key)
    if not p:return None
    im=cv2.imread(p,cv2.IMREAD_COLOR);im=im[...,::-1].astype(np.float32)/255
    if rot:im=np.rot90(im,rot)
    n=int(round(span*U));im=cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA if n<im.shape[0] else cv2.INTER_CUBIC);k=int(math.ceil(S/n));return np.tile(im,(k,k,1))[:S,:S]
def ph(s,tid,span=2.25,tint=0x8a8478,keep=.25,amt=1.0,depth=.03,m=None,rot=0,gamma=1.0):
    """재질을 깐다. tint=우리 색, keep=원래 색 남기는 정도, amt=무늬 세기, depth=높낮이"""
    a=_tile(tid,span,rot);L=(a*np.array([.3,.59,.11],np.float32)).sum(-1);n=(L/max(1e-3,L.mean()))**gamma;n=1+(n-1)*amt;c=rgb(tint)[None,None]*n[...,None];hue=a/np.maximum(L[...,None],1e-3);c=c*(1-keep)+c*hue*keep if keep else c;c=np.clip(c,0,1).astype(np.float32)
    d=_tile(tid,span,rot,'disp');h=((d.mean(-1) if d is not None else L)-.5)*depth
    if m is None:s.c=c;s.h=s.h+h.astype(np.float32)
    else:
        m,(y0,y1,x0,x1)=m if isinstance(m,tuple) else (m,(0,S,0,S));w=m[...,None];s.c[y0:y1,x0:x1]=s.c[y0:y1,x0:x1]*(1-w)+c[y0:y1,x0:x1]*w;s.h[y0:y1,x0:x1]+=(h[y0:y1,x0:x1]*m).astype(np.float32)
    return s
def feet(s,k=.24,h=.32):
    """벽 밑동으로 갈수록 어둡게"""
    g=1-k*np.clip((np.linspace(1,0,S,dtype=np.float32)*T)/h,0,1)[:,None] if False else 1-k*(1-np.clip((np.linspace(1,0,S,dtype=np.float32)*T)/h,0,1))[:,None];return s.tone(g*np.ones((1,S),np.float32))
def show(names,out,cols=2,**k): sheet(names,out,cols=cols,w=700,h=400,z=.9,**k)

def herring(s,L=.90,W=.18,pal=(0x8c6a4a,0x7d5c3e,0x9a7856),gap=.014,var=.10):
    """생선뼈 마루: 널을 직각으로 엇갈려 깐다(45도 돌린 배열)"""
    n=int(round(L/W));c=math.cos(math.pi/4);R=lambda x,y:((x-y)*c+T/2,(x+y)*c-T/2+.0);s.c[:]=rgb(pal[0])*.28;k=int(T*1.5/W)+n
    for i in range(-k,k):
        for j in range(-k//(2*n)-2,k//(2*n)+3):
            for o in(0,1):
                x=(i+(j*2*n if not o else j*2*n+n))*W;y=i*W
                r=(x,y,x+L,y+W) if not o else (x,y-L+W,x+W,y+W)
                q=[R(r[0]+gap/2,r[1]+gap/2),R(r[2]-gap/2,r[1]+gap/2),R(r[2]-gap/2,r[3]-gap/2),R(r[0]+gap/2,r[3]-gap/2)]
                if max(p[0] for p in q)<0 or min(p[0] for p in q)>T or max(p[1] for p in q)<0 or min(p[1] for p in q)>T:continue
                s.add(s.mask(q),rgb(int(s.rs.choice(pal)))*(1+s.rs.uniform(-var,var)),.016,.012)
    g=fbm(1.6,s.seed+3,4,(6,1));s.tone(.88+.24*g);return s
