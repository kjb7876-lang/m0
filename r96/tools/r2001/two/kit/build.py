import sys,time,subprocess,os
import model as t
from lib import *
import numpy as np
OUT=sys.argv[1] if len(sys.argv)>1 else 'out.glb'
P,N,F=t.M.mesh();T0=time.time();f='ao.npz'
import hashlib;h=hashlib.sha1(P.astype(np.float32).tobytes()).hexdigest()
if os.path.exists(f) and str(np.load(f)['h'])==h:ao=np.load(f)['a']
else:ao=ao_bake(P,N,F,rays=36,far=.30);np.savez(f,a=ao,h=h)
img,D,box=build_atlas(t.M,t.SW,size=(2048,1024),ao=ao,aok=(.34,1.22,1.05),gain=1.)
Image.fromarray(img).save('atlas.png');img=untone(img)
# 게임 화면에서 2D 원화와 잰 색을 맞춘다(2D 는 게임 거르개가 채도를 낮추고 명암을 세움): 채도 .66, 명암 1.52
SAT,CON=float(os.environ.get('SAT',1.0)),float(os.environ.get('CON',1.0));GAIN=float(os.environ.get('GAIN',1.0))
g=img.astype(np.float32)*GAIN*np.array([float(q) for q in os.environ.get('TINT','1,1,1').split(',')],np.float32);l=(g@np.array([.3,.59,.11],np.float32))[...,None];g=l+(g-l)*SAT;l=g.mean(2,keepdims=True);g=g*((np.clip((l-88)*CON+88,3,250))/(l+1e-3));raw=img.astype(np.float32);hot=np.clip((raw[...,2]-raw[...,1]*1.6-50)/60,0,1)[...,None];img=np.clip(g*(1-hot)+raw*hot,0,255).astype(np.uint8)
clips=None
if '--anim' in sys.argv:
    import motion as kmotion;clips=kmotion.author(t.R,False)
    # 쓰러질 때 풀 말고 몸이 바닥을 뚫는 만큼만 골반을 들어 다시 굽는다
    names=t.R.order;pp=[p for p in t.M.parts if p['tag']!='wire'];VV=np.concatenate([np.asarray(p['P']).reshape(-1,3) for p in pp]);SO=np.concatenate([np.full(np.asarray(p['P'])[...,0].size,.024 if p['tag']=='none' else 0.) for p in pp]);WW=np.zeros((len(VV),len(names)))
    for i,w in enumerate(w for p in pp for r in p['W'] for w in r):
        for k,v in w.items():WW[i,names.index(k)]+=v
    WW/=WW.sum(1,keepdims=True)
    for _ in range(2):
        Ps,Ws=kmotion.LOG['Death'];lo=[]
        for P_,W_ in zip(Ps,Ws):
            y=np.zeros(len(VV))
            for j,b_ in enumerate(names):y+=WW[:,j]*(((VV-t.R.J[b_])@W_[b_].T)[:,1]+P_[b_][1])
            lo.append(max(0,-.008-(y+SO).min()))
        lo=np.array(lo);lo=np.array([lo[max(0,i-3):i+4].max() for i in range(len(lo))]);k=np.hanning(7);lo=np.convolve(np.pad(lo,3,'edge'),k/k.sum(),'valid');kmotion.LIFT['Death']=kmotion.LIFT.get('Death',0)+lo;clips=kmotion.author(t.R,_==1)
if clips:   # 동작마다 부위별로 바닥 아래로 내려간 깊이
    parts=t.M.parts;off=np.cumsum([0]+[len(p['UV'].reshape(-1,2)) for p in parts]);Wt=[w for p in parts for r in p['W'] for w in r];names=t.R.order;WM=np.zeros((len(P),len(names)))
    for i,w in enumerate(Wt):
        for k,v in w.items():WM[i,names.index(k)]+=v
    WM/=WM.sum(1,keepdims=True)
    for n,(Ps,Ws) in kmotion.LOG.items():
        low={}
        for i in range(0,len(Ps),2):
            y=np.zeros(len(P))
            for j,b in enumerate(names):y+=WM[:,j]*(((P-t.R.J[b])@Ws[i][b].T)[:,1]+Ps[i][b][1])
            for q,p in enumerate(parts):
                v=y[off[q]:off[q+1]].min()
                if v<low.get(p['tag'],(9,))[0]:low[p['tag']]=(round(float(v),3),i)
        print(n,'floor',{k:v for k,v in low.items() if v[0]<-.012})
if clips:   # 늘어남(R1339 기준: slab ≤ .6 %, p99.9 ≤ .05)을 부위별로
    Ed=np.unique(np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1),axis=0);tg=np.concatenate([[p['tag']]*(off[q+1]-off[q]) for q,p in enumerate(parts)])[Ed[:,0]];ln=lambda Q:np.linalg.norm(Q[Ed[:,0]]-Q[Ed[:,1]],axis=1);L0=ln(P);Hh=np.ptp(P,axis=0).max()
    for n,(Ps,Ws) in kmotion.LOG.items():
        T=len(Ps)-1;T=T//2 if n=='Death' else T;d=[]
        for q in range(8):
            i=int(round(T*q/7));Q=np.zeros_like(P)
            for j,b in enumerate(names):
                if WM[:,j].any():Q+=WM[:,j:j+1]*((P-t.R.J[b])@Ws[i][b].T+Ps[i][b])
            d.append((ln(Q)-L0)/Hh)
        d=np.array(d);m=d.max(0);bad=m>.02;u,c=np.unique(tg[bad],return_counts=True);print(n,'p99.9',round(float(np.quantile(d,.999)),3),dict(zip(u.tolist(),c.tolist())),end=' | ')
    print()
print(write_glb('raw.glb',t.R,t.M,P,N,F,img,clips,shift=0.),'texel/m',round(D),'초',round(time.time()-T0,1))
