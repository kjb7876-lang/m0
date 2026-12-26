"""원화의 거친 먹 얼룩을 낮추는 겉칠(R2784): 원화를 k 만큼만 남기고 고른 바탕색·잔금·바랜 모서리를 얹는다. 돌·무명·가죽에 쓴다."""
import numpy as np,cv2
def ston(f0,b,k=.45,crack=.5,seed=0,lum=1.1,rough=.10,size=.026):
    b=np.array(b,np.float32)
    def f(o,H,W,hm,wm,r):
        c=f0(o,H,W,hm,wm,r).astype(np.float32);q=np.random.RandomState(seed);mm=H/max(hm,1e-3)
        n=lambda s:(lambda z:z/(z.std()+1e-6))(cv2.GaussianBlur(q.normal(size=(H,W)).astype(np.float32),(0,0),max(.8,s*mm)))
        a=b*(1+rough*np.clip(n(.030),-1.6,1.6)[...,None]+rough*.5*np.clip(n(.006),-2,2)[...,None]);out=a*(1-k)+np.clip(c*lum,0,235)*k
        v=np.exp(-(n(size)/.050)**2)*np.clip(n(.06)*.9+.2,0,1)+.7*np.exp(-(n(size*.5)/.045)**2)*np.clip(n(.05)*.9-.1,0,1)
        return np.clip(out*(1-crack*np.clip(v,0,1)[...,None]),0,255)
    return f
