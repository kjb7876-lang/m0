"""원화의 자잘한 밝은 점을 누르고 큰 명암만 남기는 겉칠(R2790): k = 뭉개는 정도, s = 뭉갤 크기(조각 폭에 견준 비), gain = 밝기"""
import numpy as np,cv2
def calm(f0,k=.7,s=.05,gain=1.,sat=1.):
    def f(o,H,W,hm,wm,r):
        c=f0(o,H,W,hm,wm,r).astype(np.float32);q=max(1.,s*max(H,W));b=cv2.GaussianBlur(cv2.medianBlur(np.clip(c,0,255).astype(np.uint8),2*int(max(1,q/2))+1).astype(np.float32),(0,0),q*.35);o_=(b*k+c*(1-k))*gain
        return np.clip(o_ if sat==1 else o_.mean(-1,keepdims=True)*(1-sat)+o_*sat,0,255)
    return f
