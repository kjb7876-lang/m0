"""코어 아래의 검은 뿌리 — 껍질 그림: 게임 원화(R1464 s1 시트) 한 칸을 4배로 키운 그림에서 뿌리 줄기를 따라 곧게 편 띠를 뜬다."""
import numpy as np,cv2
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter1d as g1
import sys;sys.path.insert(0,'/tmp/kn4')
from kit import cat
SRC='/tmp/s84/c4x4.png'
# 원화 위 줄기(가운데 줄과 반폭). 위 가장자리가 밝고 아래가 어둡다
STR=dict(
 a=([(205,1185),(330,1112),(430,1062),(520,990),(600,903),(700,868),(800,882),(880,930),(960,998),(1060,1048),(1180,1042),(1290,1072),(1400,1062)],[26,38,42,44,46,46,44,42,42,40,38,36,34]),
 b=([(400,1180),(480,1112),(570,1032),(640,955),(740,928),(850,962),(920,1040),(980,1108),(1080,1148),(1200,1160)],[22,34,38,42,46,46,42,38,34,30]),
 c=([(640,842),(760,826),(900,838),(1040,838),(1160,842),(1260,886),(1330,940),(1450,962)],[38,44,46,48,52,50,44,40]),
 d=([(430,900),(440,800),(520,722),(620,692),(760,684),(880,704),(1000,722),(1100,745),(1200,792),(1330,812),(1440,782)],[36,42,44,42,40,40,42,42,38,34,30]),
 e=([(1180,868),(1290,874),(1400,870),(1500,856),(1600,838),(1700,816),(1800,830)],[44,46,46,42,36,30,24]),
 f=([(470,690),(560,650),(700,622),(850,652),(1000,652),(1150,636),(1270,660)],[26,30,30,28,28,22,16]),
 g=([(1420,990),(1500,985),(1600,968),(1700,965),(1780,1000)],[34,38,36,30,24]))
def strip(k,L=1024,H=128,over=1.06):
    P,w=STR[k];P=np.array(P,float);w=np.array(w,float);im=np.array(Image.open(SRC)).astype(np.float32);a=im[...,3]
    t=np.linspace(0,len(P)-1,400);C=cat(P,t);W=cat(w,t);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];u=np.linspace(0,s[-1],L);C=np.stack([np.interp(u,s,C[:,i]) for i in (0,1)],1);W=np.interp(u,s,W);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);T=g1(T,8,axis=0);N=np.stack([-T[:,1],T[:,0]],1)   # 아래쪽을 가리키는 법선(그림 좌표 y 아래)
    v=np.linspace(-1,1,H)[:,None]*W[None]*over;X=C[None,:,0]+v*N[None,:,0];Y=C[None,:,1]+v*N[None,:,1]
    i=edt(a<215,return_distances=False,return_indices=True);c=im[...,:3][i[0],i[1]];o=cv2.remap(c,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_CUBIC);return np.clip(o,0,255),s[-1]
def even(o,lo=.62):
    """길이를 따라 큰 얼룩(다른 줄기의 그늘)은 고르게, 결은 그대로. 위가 밝고 아래가 어두운 둥근 명암은 새로 맞춘다"""
    g=o@np.array([.3,.59,.11],np.float32);b=cv2.GaussianBlur(g,(0,0),34,sigmaY=22);H=o.shape[0];v=np.linspace(0,1,H)[:,None];want=np.interp(v,[0,.10,.34,.62,.86,1],[.86,1.06,1.10,.86,.56,.34])*float(np.percentile(g,62));k=np.clip(want/np.maximum(b,4),.5,2.6);k=1+(k-1)*.82;return np.clip(o*k[...,None],0,255)
def ring(a,b,H=320,seed=0):
    """둘레 전체: 왼쪽 옆은 띠 a, 오른쪽 옆은 띠 b(길이를 밀어 서로 다르게), 꼭대기와 바닥에서 서로 녹인다. 세로 0=꼭대기 → .5=바닥 → 1=꼭대기"""
    h=a.shape[0];f=np.linspace(0,1,H,endpoint=False);ph=np.minimum(f,1-f)*2*np.pi;ph=np.where(ph>np.pi,2*np.pi-ph,ph);v=.45*(ph/np.pi)+.55*(1-np.cos(ph))/2
    b=np.roll(b[:,::-1] if seed%2 else b,int(b.shape[1]*(.31+.17*seed))%b.shape[1],1);L=a.shape[1];X=np.tile(np.arange(L,dtype=np.float32),(H,1));Y=np.tile((v*(h-1)).astype(np.float32)[:,None],(1,L));A=cv2.remap(a.astype(np.float32),X,Y,cv2.INTER_LINEAR);B=cv2.remap(b.astype(np.float32),X,Y,cv2.INTER_LINEAR)
    e=.055;w=np.where(f<.5,1.,0.);w=np.clip(np.minimum(f+e,.5+e-f)/(2*e),0,1);w=np.maximum(w,np.clip((f-(1-e))/(2*e),0,1));w=(w*w*(3-2*w))[:,None,None];return A*w+B*(1-w)
if __name__=='__main__':
    S={k:strip(k) for k in STR};print({k:round(v[1]) for k,v in S.items()});E={k:even(v[0]) for k,v in S.items()}
    o=np.vstack([np.hstack([S[k][0],np.zeros((128,16,3)),E[k]]) for k in STR]);Image.fromarray(np.clip(o,0,255).astype(np.uint8)).save('/tmp/s84/strips.jpg',quality=90)
