"""재 숨결 한 덩이: 이 게임이 이미 쓰는 재 그림(보스가 재로 스러질 때의 시트)에서 연기 덩이를 떠서 겹쳐 뭉게구름 하나로 만든다"""
import numpy as np,cv2
from PIL import Image
SRC='/home/user/m0/r96/runtime-text/assets/r1359/death-ash-boss-16.webp'
def lobes():
    A=np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32)/255;o=[]
    for i,x0,y0,x1,y1 in((3,124,60,188,128),(5,126,48,186,120),(7,122,44,188,118)):
        f=A[y0:y1,i*256+x0:i*256+x1];a=cv2.medianBlur((f[...,3]*255).astype(np.uint8),5).astype(np.float32)/255;l=cv2.medianBlur((f[...,:3].mean(-1)*255).astype(np.uint8),5).astype(np.float32)/255
        H,W=a.shape;y,x=np.mgrid[0:H,0:W];r=np.hypot((x-W/2+.5)/(W/2),(y-H/2+.5)/(H/2));a=a/a.max()*np.clip((1-r)/.35,0,1);o.append((a,l))
    return o
def make(N=208,seed=5):
    """돌려주는 값: 모양(진하기 0~1), 밝기(0~1)"""
    R=np.random.RandomState(seed);L=lobes();al=np.zeros((N,N),np.float32);sh=np.zeros((N,N),np.float32)+.45
    P=[(.50,.52,.62,0),(.36,.42,.46,1),(.63,.40,.44,2),(.66,.62,.42,0),(.38,.66,.44,1),(.52,.33,.34,2),(.26,.55,.30,0),(.75,.51,.30,1),(.51,.72,.32,2)]
    for k,(cx,cy,s,q) in enumerate(P):
        a,l=L[q%3];g=s*N/max(a.shape);M=cv2.getRotationMatrix2D((a.shape[1]/2,a.shape[0]/2),R.uniform(0,360),g);M[:,2]+=np.array([cx*N,cy*N])-np.array([a.shape[1]/2,a.shape[0]/2])
        w=lambda z,b=0.:cv2.warpAffine(z,M,(N,N),flags=cv2.INTER_CUBIC,borderValue=b)
        A=np.clip(w(a),0,1);S=np.clip(w(l,.45),0,1);y,x=np.mgrid[0:N,0:N];t=-((x/N-cx)*.8+(y/N-cy)*1.2)/s      # 덩이마다 왼쪽 위가 밝다
        S=np.clip(.52+t*.75+(S-.45)*1.3,0,1.2);al=al+A*.80*(1-al);sh=sh*(1-A)+S*A
    y,x=np.mgrid[0:N,0:N].astype(np.float32);u=(x-N/2+.5)/(N/2);v=(y-N/2+.5)/(N/2);r=np.hypot(u,v)
    def noise(f,sd):
        g=np.random.RandomState(sd).rand(f+3,f+3).astype(np.float32);return cv2.resize(g,(N,N),interpolation=cv2.INTER_CUBIC)
    th=1.15*(1-np.clip(r,0,1))**1.2+.35*(noise(4,3)-.5);co,si=np.cos(th),np.sin(th);wx=(u*co-v*si+.16*(noise(6,8)-.5)+.07*(noise(13,9)-.5))*(N/2)+N/2;wy=(u*si+v*co+.16*(noise(6,11)-.5)+.07*(noise(13,12)-.5))*(N/2)+N/2      # 휘저어 결을 만든다
    al=cv2.remap(al.astype(np.float32),wx.astype(np.float32),wy.astype(np.float32),cv2.INTER_CUBIC);sh=cv2.remap(sh.astype(np.float32),wx.astype(np.float32),wy.astype(np.float32),cv2.INTER_CUBIC)
    n=.5*noise(5,21)+.3*noise(10,22)+.2*noise(21,23);al=np.clip(al,0,1)*np.clip((1-r)/.55,0,1)**.8*(.45+1.1*n);al=cv2.GaussianBlur(al,(0,0),1.6);return np.clip(al/al.max()*.72,0,1),np.clip(sh+.35*(n-.5),0,1.2)
def tex(N=208):
    """빛 그림(suns)은 금빛을 섞어 칠하므로, 다 칠하고 나면 잿빛이 되도록 푸른 쪽으로 미리 옮긴 색"""
    a,s=make(N);s=s[...,None];lo=np.array([.08,.16,.60]);hi=np.array([.165,.362,1.]);c=np.clip(lo+(hi-lo)*s*1.25,0,1);return (c*255).astype(np.uint8),a
def final(c,vB=.15):
    t=c.astype(np.float32)/255;l=t@np.array([.36,.46,.18]);return np.clip((.4*t*np.array([1.30,1.10,.82])+.6*np.array([1,.82,.46])*(.55+1.1*l)[...,None])*(1+vB),0,1)
if __name__=='__main__':
    c,a=tex(208);f=final(c);o=np.zeros((420,1300,3),np.float32)+np.array([.47,.31,.29]);sm=lambda x:np.clip((x-.1)/.5,0,1)**2*(3-2*np.clip((x-.1)/.5,0,1))
    for i,k in enumerate((1.,.6,.35)):
        F=cv2.resize(f.astype(np.float32),(400,400),interpolation=cv2.INTER_CUBIC);A=cv2.resize(a.astype(np.float32),(400,400))[...,None];A=sm(A)*k;o[10:410,20+i*425:420+i*425]=o[10:410,20+i*425:420+i*425]*(1-A)+F*A
    Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).save('/tmp/b2/look/18-puff.jpg',quality=90)
