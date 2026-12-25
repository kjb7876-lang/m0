"""게임 화면에서 잰 2D 와 새 3D 의 색·명암 차이(gst.py)로 몹마다 look 값을 정한다: python look.py <번호> <2d·new 촬영 이름> … → /tmp/w/looks/<번호>.json
3D 화면의 밝기 백분위와 지금 판 그림의 밝기 백분위를 짝지어 게임이 곱하는 빛(gain)을 얻고, 2D 화면의 백분위가 되도록 밝기 곡선을 거꾸로 센다."""
import sys,json,os;sys.path[:0]=['/tmp/w','/tmp/w/kit/card']
import numpy as np,cv2
Q=[8,25,50,75,95]
def fit(o,art,al):
    from gst import run
    r=run(o);A,W=r['2d'];B,V=r['new'];l=art[...,:3].astype(np.float32)@np.float32([.2126,.7152,.0722]);m=al>200;T=np.percentile(l[m],Q);g=float(np.polyfit(T,B[:5],1)[0]);bl=cv2.GaussianBlur(l,(0,0),1.1);X=np.percentile(bl[m],Q)
    d=(A[:5]-B[:5])/max(g,.25);Y=np.maximum.accumulate(T+d);Y=np.clip(Y,X*.72,np.maximum(X*1.45,X+20));sat=float(np.clip(A[5]/B[5],.62,1.05));h=float((A[6]-B[6]+180)%360-180);return dict(X=X.tolist(),Y=Y.tolist(),sat=round(sat,3),hue=round(float(np.clip(h,-14,14)),1),g=round(g,2),d2=[round(float(v)) for v in A[:5]],d3=[round(float(v)) for v in B[:5]])
def curve(f):x=[0.]+f['X']+[255.];y=[max(12.,f['Y'][0]*.8)]+f['Y']+[min(255.,f['Y'][-1]+(255-f['X'][-1])*.6)];return [[round(v,1) for v in x],[round(float(v),1) for v in np.maximum.accumulate(y)]]
