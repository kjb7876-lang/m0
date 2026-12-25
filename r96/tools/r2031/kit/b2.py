"""짓기: python b2.py [--anim]. model.py 의 m(Mob), motion.py 의 clips(m)→(Engine, 동작표)"""
import sys,time,os,hashlib
sys.path.insert(0,os.getcwd());sys.path.insert(1,'/tmp/w/kit')
from lib import *
import model as t
M,R,SW=t.m.M,t.m.R,t.m.SW
T0=time.time();P,N,F=M.mesh();h=hashlib.sha1(P.astype(np.float32).tobytes()).hexdigest();f='ao.npz'
if os.path.exists(f) and str(np.load(f)['h'])==h:ao=np.load(f)['a']
else:ao=ao_bake(P,N,F,rays=36,far=getattr(t,'AOFAR',.30));np.savez(f,a=ao,h=h)
if 'lining' not in SW:SW['lining']=np.full((8,8,3),(52,46,44),np.uint8)
img,D,box=build_atlas(M,SW,size=getattr(t,'ATLAS',(2048,1024)),ao=ao,aok=getattr(t,'AOK',(.34,1.22,1.05)),gain=1.);Image.fromarray(img).save('atlas.png');hotk=getattr(t,'HOT',None);raw=untone(img).astype(np.float32);img=raw
SAT,CON,GAIN=[float(os.environ.get(k,1.)) for k in ('SAT','CON','GAIN')];l=(img@np.array([.3,.59,.11],np.float32))[...,None];g=(l+(img-l)*SAT)*GAIN;l=g.mean(2,keepdims=True);T_=np.clip((l-88)*CON+88,3,250);HI=float(os.environ.get('HI',1.));T_=np.where(T_>112,112+(T_-112)*HI,T_);g=g*(T_/(l+1e-3))
hot=np.zeros_like(l)   # 눈·불빛은 색을 그대로 둔다
for i,p in enumerate(M.parts):
    if p['tag'] in ('eye','glow'):x,y,w,h_=box[i];hot[y-2:y+h_+2,x-2:x+w+2]=1
img=np.clip(g*(1-hot)+raw*hot,0,255).astype(np.uint8);clips=None
if '--anim' in sys.argv:
    import motion;E_,C=motion.clips(t.m);clips=E_.author(C);names=R.order;W=np.zeros((len(P),len(names)));k=0
    for p in M.parts:
        for r in p['W']:
            for w in r:
                for b,v in w.items():W[k,names.index(b)]+=v
                k+=1
    W/=W.sum(1,keepdims=True);tg=np.concatenate([np.full(p['P'].shape[0]*p['P'].shape[1],i) for i,p in enumerate(M.parts)]);tags=[p['tag'] for p in M.parts];rep={}
    for n,(Ps,Ws) in E_.LOG.items():
        low={};fz=[]
        for i in range(0,len(Ps),1 if n=='Attack' else 2):
            q=np.zeros((len(P),3))
            for j,b in enumerate(names):
                w=W[:,j]
                if w.any():ix=w>0;q[ix]+=w[ix,None]*((P[ix]-R.J[b])@Ws[i][b].T+Ps[i][b])
            for j in range(len(tags)):
                v=q[tg==j,1].min()
                if v<low.get(tags[j],(9,))[0]:low[tags[j]]=(round(float(v),3),i)
            if n=='Attack':a=q[:,2].argmax();fz.append((i,round(float(q[a,2]),2),round(float(q[a,1]),2)))
            hi=q[:,1].max()
        if n=='Death':print('  누웠을 때 높은 조각',sorted(((round(float(q[tg==j,1].max()),2),tags[j],j) for j in range(len(tags))),reverse=True)[:7],'낮은',sorted((round(float(q[tg==j,1].min()),2),tags[j],j) for j in range(len(tags)))[:5])
        print(n.ljust(7),'바닥 아래',{k:v for k,v in low.items() if v[0]<-.015},'| 끝 높이',round(float(hi),2),('| 맨 앞(칸,z,y) '+str([x for x in fz if x[0] in (0,6,10,12,14,15,16,18,21,25)])) if fz else '')
emi=None
if getattr(t,'EMIT',0):   # 불빛 조각은 온전히, 나머지는 게임의 자체 밝기(.62)만큼. 게임은 빛 지도가 있으면 그대로 쓴다
    e_=img.astype(np.float32);e_=e_*(.62**(1/2.2))*(1-hot)+np.clip(e_*t.EMIT,0,255)*hot;emi=np.asarray(Image.fromarray(e_.astype(np.uint8)).resize((img.shape[1]//2,img.shape[0]//2),Image.BOX))
print(write_glb('raw.glb',R,M,P,N,F,img,clips,shift=getattr(t,'SHIFT',0.),emi=emi),'texel/m',round(D),'초',round(time.time()-T0,1))
