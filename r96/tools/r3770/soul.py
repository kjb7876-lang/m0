# 혼불: 2D 유체(부력·소용돌이·압력)로 솟는 불을 풀고, 온도는 먹 테두리의 푸른 불, 식은 자리는 먹 연기로 칠한다. python soul.py [씨]
import numpy as np, sys, time
from scipy.ndimage import map_coordinates as mc, gaussian_filter as gf
from scipy.fft import dctn, idctn
from PIL import Image
seed=int(sys.argv[1]) if len(sys.argv)>1 else 3; rng=np.random.default_rng(seed); G=320; N=256; nf=16; sub=7; dt=1.0
y,x=np.mgrid[0:G,0:G].astype(np.float32); X=(x+.5)/G*2-1; H=1-(y+.5)/G; foot=.10    # H 0 아래..1 위
u=np.zeros((G,G),np.float32); v=u.copy(); T=u.copy(); S=u.copy()
k=np.pi*np.arange(G)/G; lam=2*np.cos(k)[None]+2*np.cos(k)[:,None]-4; lam[0,0]=1
# 바탕 바람: 위로 갈수록 빨라져 불을 길게 늘이고 가운데로 조금 모은다
Hp=np.clip(H-foot,0,1); BV=-(3.0+5.6*Hp)*np.clip((H-foot+.02)/.05,0,1); BU=-X*.75*np.clip(Hp*3,0,1)
def adv(q,o=1): return mc(q,[y-(v+BV)*dt,x-(u+BU)*dt],order=o,mode='constant',prefilter=o>1)
def proj():
    global u,v
    d=np.zeros_like(u); d[:,1:-1]+=(u[:,2:]-u[:,:-2])/2; d[1:-1]+=(v[2:]-v[:-2])/2
    p=idctn(dctn(d,type=2)/lam,type=2).astype(np.float32); p-=p.mean()
    u[:,1:-1]-=(p[:,2:]-p[:,:-2])/2; v[1:-1]-=(p[2:]-p[:-2])/2
def noise(s): n=gf(rng.normal(size=(G,G)),s); return (n/n.std()).astype(np.float32)
# 장면마다 푸는 걸음 수: 처음은 빠르게 치솟고 뒤로 갈수록 느려진다
PRE=90; STEP=[6,8,8,7,7,6,6,6,6,6,6,6,6,5,5,5]; CUM=PRE+np.cumsum(STEP); TOT=int(CUM[-1])   # 먼저 낮은 불을 피워 두고(버섯 모양 머리가 생기지 않게) 식는 빠르기를 낮춰 치솟게 한다
jets=[(-.58,.10,.60,-.30),(-.36,.13,.92,-.10),(-.10,.17,1.2,.0),(.17,.15,1.25,.05),(.40,.12,.85,.12),(.60,.09,.62,.28)]
ground=np.clip((H-foot+.045*(1-(X/.8)**2)*0)/.02,0,1); out=[]; t0=time.time(); n1=noise(9); n2=noise(4)
for st in range(TOT):
    t=(st-PRE)/(TOT-PRE); on=np.clip((.56-t)/.26,0,1); rise=np.clip(t/.10,0,1)*(1-.75*np.clip((t-.56)/.4,0,1))
    if st%6==0: psi=gf(rng.normal(size=(G,G)),13); psi=psi/psi.std(); fy,fx=np.gradient(psi); fu,fv=fy*3.4,-fx*3.4
    amp=.62*np.clip(Hp*6,.1,1); u+=fu*amp; v+=fv*amp
    if on>0:
        for i,(cx,w,pw,lean) in enumerate(jets):
            wob=.035*np.sin(st*.16+i*2.1); e=np.exp(-((X-cx-wob)/w)**2*1.4-((H-foot-.035)/.040)**2)*(1+.35*n1*np.cos(st*.21+i)+.2*n2)
            e=np.clip(e,0,1.4)*on; T=np.maximum(T,e*min(1.25,pw+.25)); v-=e*pw*1.2; u+=e*lean*.35
    u,v,T,S=adv(u),adv(v),gf(adv(T),.55),adv(S)
    v-=T*.10+S*.01
    w=np.gradient(v,axis=1)-np.gradient(u,axis=0); gy,gx=np.gradient(np.abs(w)); m=np.hypot(gx,gy)+1e-4; eps=.16; u+=eps*gy/m*w; v-=eps*gx/m*w      # 소용돌이 살리기
    u*=.93; v*=.93; b=H<foot-.03; v[b]=0; u[b]*=.5; proj()
    cool=(.075*(1-rise)+0.0150*rise)*(1+.9*(1-np.clip(T,0,1)))*(1+1.0*Hp)*(1+.35*n1); T2=np.clip(T-cool,0,None); S=np.clip(S*.955+(T-T2)*np.clip(1-T*1.2,0,1)*3.2,0,1.2); T=T2
    if (st+1) in CUM:
        f=int(np.where(CUM==st+1)[0][0]); ss=lambda a,b,q:np.clip((q-a)/(b-a),0,1)**2*(3-2*np.clip((q-a)/(b-a),0,1))
        q=gf(T,1.1)+.03*n2*(T>.02); smo=np.clip(gf(S,1.)*1.5,0,1)*(1-ss(.10,.22,q)); body=ss(.05,.12,q); deep=ss(.10,.20,q); mid=ss(.24,.50,q); hot=ss(.58,1.02,q)
        col=np.ones((G,G,3))*np.array([.030,.036,.070]); mx=lambda c,d,a:c*(1-a[...,None])+np.array(d)*a[...,None]
        col=mx(col,[.05,.13,.44],deep); col=mx(col,[.16,.47,.95],mid); col=mx(col,[.66,.90,1.0],hot*.85)
        a=np.maximum(body*(.34+.58*deep),smo*.50*np.clip(1.25-(X/(.52+.30*Hp+.07*n1))**2,0,1)*np.clip(1.15-Hp*.75+.15*n1,0,1)); a=a*ss(foot-.075,foot-.015,H+.05*(X/.8)**2*0-.0)*np.clip((1-np.abs(X))/.10,0,1)*ss(0,.22,1-H+.03*n1)*np.clip((nf-f)/4.,0,1)
        im=np.dstack([col*a[...,None],a]).astype(np.float32); im=np.dstack([np.asarray(Image.fromarray(im[...,i]).resize((N,N),Image.LANCZOS)) for i in range(4)]); al=np.clip(im[...,3],0,1); al=np.where(al<.014,0,al)
        rgb=np.where(al[...,None]>0,im[...,:3]/np.maximum(al[...,None],1e-4),0); out.append((np.clip(np.dstack([rgb,al]),0,1)*255+.5).astype(np.uint8))
np.save('/tmp/r3770/erupt_f.npy',np.array(out)); sh=Image.new('RGBA',(N*8,N*2),(30,36,52,255))
for i,o in enumerate(out): sh.alpha_composite(Image.fromarray(o),((i%8)*N,(i//8)*N))
sh.convert('RGB').save('/tmp/r3770/erupt_prev.jpg'); print(round(time.time()-t0,1),float(T.max()),float(np.abs(v).max()))
