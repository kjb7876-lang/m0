# 궤적(t_*, 8칸 256x96, 머리 = 오른쪽 끝) · 빛줄기(b_*, 6칸 512x112) · 그늘. 먹 붓결 잡음으로 그린다
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates,zoom
import os
O='/tmp/fx27/out/';os.makedirs(O,exist_ok=True)
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],np.float32)/255
def fbm(h,w,seed,sx,sy,oc=5,per=None):
    r=np.random.default_rng(seed);o=np.zeros((h,w),np.float32);a=1
    for k in range(oc):
        nx,ny=max(2,int(sx*2**k)),max(2,int(sy*2**k));g=r.random((ny+3,nx),np.float32);g=np.concatenate([g,g[:,:3]],1)
        y=np.linspace(0,ny,h)[:,None]*np.ones((1,w));x=np.ones((h,1))*np.linspace(0,nx,w,endpoint=False)[None]
        o+=a*(map_coordinates(g,[y,x],order=3,mode='nearest')-.5);a*=.55
    return o
def comp(rgb,al): return np.dstack([np.clip(rgb,0,1),np.clip(al,0,1)])
def grad(v,cs):
    v=np.clip(v,0,1)*(len(cs)-1);i=np.minimum(v.astype(int),len(cs)-2);f=(v-i)[...,None];c=np.stack([hx(c) for c in cs]);return c[i]*(1-f)+c[i+1]*f
def save(fr,name,q=88):
    im=np.concatenate(fr,1);Image.fromarray((im*255+.5).astype('uint8'),'RGBA').save(O+name+'.webp',quality=q,alpha_quality=90,method=6)
W,H=256,96;X=np.linspace(0,1,W)[None];Y=np.linspace(-1,1,H)[:,None]
def trail(name,cs,seed,edge=.5,ribs=0.0,flecks=0,fc=None,amp=.30,thick=.62,a0=.92):
    big=fbm(H,W*2,seed,10,3);fin=fbm(H,W*2,seed+1,14,9);fr=[]
    for f in range(8):
        s=int(f/8*W*2) # 잡음이 뒤로 흘러 8칸 만에 제자리
        b=np.roll(big,-s,1)[:,:W];n=np.roll(fin,-s,1)[:,:W];u=X**.8
        c=amp*(1-X)**1.1*np.sin(X*7+2*np.pi*f/8)*.5+b*.55*(1-X);w=thick*(X**.55)*(1-X**7)**.6*.62+.02
        d=np.abs(Y-c)/w;v=np.clip(1-d,0,1)**.7*(1-.0*X);tear=np.clip((v+n*1.15-edge*(1-X)**.8*1.1)*3.2,0,1)*np.clip(v*6,0,1);al=tear*np.clip(X*4,0,1)*np.clip((1-X)*30,0,1)*(.25+.75*X)*a0
        if ribs: al*=1-ribs*np.clip(np.sin((Y-c)*26+n*9)*1.6-.3,0,1)*(1-X)
        rgb=grad(np.clip(v*.75+n*.9+.12*X,0,1),cs)
        if flecks:
            r=np.random.default_rng(seed+7)
            for i in range(flecks):
                p=(r.random()-f/8)%1;y=(r.random()-.5)*1.5*(1-p*.5);sz=r.uniform(1.2,3.0)*(.4+.6*p);g=np.exp(-(((X-p*.97)*W/(sz*1.7))**2+((Y-y)*H/2/sz)**2));k=(g>.45)*np.clip((g-.45)*4,0,1)*min(1,p*4);rgb=rgb*(1-k[...,None])+hx(fc[i%len(fc)])*k[...,None];al=np.maximum(al,k*.95)
        fr.append(comp(rgb,al))
    save(fr,name)
trail('t_ink',['#060508','#120e16','#2a2430','#5a5266'],1)
trail('t_ember',['#0a0605','#1e0c08','#7a2408','#e87a28','#ffd890'],2,.55,flecks=16,fc=['#ff9a40','#ffcf80','#c04a14'])
trail('t_toxic',['#0a0f06','#232e10','#5a6e28','#a6b860'],3,.5,flecks=8,fc=['#8ea24a','#5a6e28'])
trail('t_dust',['#1a1610','#3e362a','#7a6c56','#b8a98c'],4,.55,flecks=12,fc=['#5a4e3c','#a89878'],a0=.8)
trail('t_ghost',['#0a1218','#1c3444','#4a7c94','#b8e4f0'],5,.5,ribs=.6)
trail('t_violet',['#0a0710','#241638','#5a3c86','#c0a0e8'],6,.5,ribs=.4)
trail('t_blood',['#120204','#38060c','#7c121c','#c04a50'],7,.5,flecks=9,fc=['#7c121c','#4a0a10'])
BW,BH=512,112;BX=np.linspace(0,1,BW)[None];BY=np.linspace(-1,1,BH)[:,None]
def beam(name,ink,core,seed,mode):
    a=fbm(BH,BW,seed,7,3);b=fbm(BH,BW,seed+1,26,8);fr=[]
    for f in range(6):
        s=int(f/6*BW);A=np.roll(a,-s,1);B=np.roll(b,-2*s,1);fade=(1-f/6*.55)
        env=np.clip(BX*9,0,1)*np.clip((1-BX)*7,0,1)**.7;w=(.46+.20*A)*env*fade+.01;c=.16*A
        if mode=='thorn': c=c+.20*np.sin(BX*19+f)*env;w=w*.8+.18*env*np.clip(np.sin(BX*95)*2-1.1,0,1)
        if mode=='blade': c=c*.5-.32*(BX-.5)**2+.05;w=(.50*np.sin(np.pi*np.clip(BX*.98+.01,0,1))**.6+.12*B)*fade+.01
        if mode=='plume': w=w*(1+.8*np.clip(np.sin(BX*60+BY*9*np.sign(BY-c))*1.5-.4,0,1))
        d=np.abs(BY-c)/w;v=np.clip(1-d,0,1);al=np.clip((v+B*.75-.10)*3.4,0,1)*np.clip(v*7,0,1)*(.94 if f<4 else .8);t=np.clip(v*1.05+B*.45,0,1);rgb=grad(np.clip(t,0,1)**.95,ink+core)
        hair=np.clip(np.sin((BY-c)*40+B*16+A*8)*2-1.2,0,1)*(1-v)*.55;rgb*=1-hair[...,None]
        fr.append(comp(rgb,al))
    save(fr,name)
beam('b_thorn',['#070608','#161020','#2c1c3e'],['#6a4a94','#d8c4f4'],11,'thorn')
beam('b_blade',['#060a10','#10222e','#1f4a5e'],['#56a2ba','#e4f8fc'],12,'blade')
beam('b_plume',['#0e0c0a','#3a3428','#8a7c60'],['#d4c69c','#fffbe8'],13,'plume')
beam('b_molten',['#0b0706','#2a100a','#7a2a0c'],['#e8842c','#ffe6b0'],14,'line')
y,x=np.mgrid[-1:1:64j,-1:1:128j];d=np.sqrt(x*x+y*y);al=np.clip(1-d,0,1);al=al*al*(3-2*al);save([comp(np.zeros((64,128,3))+.02,al*.85)],'shadow')
ims=[Image.open(O+p) for p in sorted(os.listdir(O)) if p[1]=='_' and p[0] in 'tb'];S=Image.new('RGB',(2048,sum(60 for i in ims)),(104,100,92));yy=0
for i in ims: i.thumbnail((2048,56));S.paste(i,(0,yy),i);yy+=60
S.save('/tmp/fx27/soft.jpg',quality=88)
