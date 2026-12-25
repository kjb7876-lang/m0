"""가려져 있던 자리의 결 바꾸기: 저절로 메운 속은 벽돌처럼 되풀이되는 무늬가 된다. 원화에서 길게 드러난 살갗(팔뚝·뒷모습 정강이)과 바지 천을 띠로 떠서 다리·몸통 속에 결을 따라 입힌다.
띠 = (원화, 가운데 꺾은선, 반폭). 제 원화 자리(own)는 건드리지 않고 7칸에 걸쳐 섞는다"""
import numpy as np,cv2
from scipy.ndimage import distance_transform_edt as edt
def _line(P,w):
    P=np.array(P,float);w=np.array(w if isinstance(w,(list,tuple)) else [w]*len(P),float);sl=np.linalg.norm(np.diff(P,axis=0),axis=1);return P,w,sl,np.r_[0,np.cumsum(sl)]
def _proj(X,Y,P,w,sl,cs):
    """점마다 띠의 (따라 간 비율 t, 옆으로 벗어난 비율 s)"""
    best=np.full(X.shape,1e9);T=np.zeros(X.shape);S=np.zeros(X.shape);n=len(sl)
    for i in range(n):
        d=(P[i+1]-P[i])/sl[i];a=(X-P[i,0])*d[0]+(Y-P[i,1])*d[1];b=-(X-P[i,0])*d[1]+(Y-P[i,1])*d[0];q=np.clip(a,0,sl[i]);e=np.hypot(X-P[i,0]-q*d[0],Y-P[i,1]-q*d[1]);m=e<best;lo=-1e9 if i==0 else 0;hi=1e9 if i==n-1 else sl[i];a=np.clip(a,lo,hi);W=w[i]+(w[i+1]-w[i])*np.clip(a/sl[i],0,1);best[m]=e[m];T[m]=((cs[i]+a)/cs[-1])[m];S[m]=(np.sign(b)*np.minimum(np.abs(b),9e9)/W)[m]
    return T,S
def _at(t,P,w,sl,cs):
    d=np.clip(t,0,1)*cs[-1];i=np.clip(np.searchsorted(cs,d,side='right')-1,0,len(sl)-1);f=(d-cs[i])/sl[i];A=P[i]+(P[i+1]-P[i])*f[...,None];u=np.diff(P,axis=0)/sl[:,None];c=np.stack([(u[max(k-1,0)]+u[min(k,len(u)-1)]) for k in range(len(P))]);c/=np.linalg.norm(c,axis=1,keepdims=True);v=c[i]+(c[i+1]-c[i])*f[...,None];v/=np.linalg.norm(v,axis=-1,keepdims=True);return A,np.stack([-v[...,1],v[...,0]],-1),w[i]+(w[i+1]-w[i])*f
def dress(p,own,art,dst,src,rep=None,k=1.,edge=.42,sat=.9,flip=False,feather=7.,hue=None,only=False,forget=None):
    """p 조각, own 원화 제 자리(그림판 크기 bool), dst=(꺾은선, 반폭), src=(꺾은선, 반폭). rep 이 있으면 그 길이(칸)마다 거울처럼 되짚어 잇는다"""
    p=dict(p);im=p['im'].astype(np.float32).copy();H,W=im.shape[:2];x0,y0=int(p['x0']),int(p['y0']);o=np.zeros((H,W),bool);h2,w2=min(H,own.shape[0]-y0),min(W,own.shape[1]-x0);o[:h2,:w2]=own[y0:y0+h2,x0:x0+w2]
    if forget:
        q=np.zeros((H,W),np.uint8);[cv2.fillPoly(q,[np.round(np.array(P,float)-[x0,y0]).astype(np.int32)],1) for P in forget];o&=q==0
    Y,X=np.mgrid[0:H,0:W].astype(float)
    D=_line(*dst);S=_line(*src);t,s=_proj(X+x0,Y+y0,*D);band=np.clip((1.04-np.abs(s))/.12,0,1)*np.clip((t+.10)/.10,0,1);s=np.clip(s,-1,1);s=-s if flip else s
    if rep:u=np.abs(((t*D[3][-1]/rep)+1)%2-1)
    else:u=np.clip(t,0,1)
    A,n,w=_at(u,*S);q=A+n*(s*w*.94)[...,None];g=cv2.remap(art[...,:3].astype(np.float32),q[...,0].astype(np.float32),q[...,1].astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    al=im[...,3]>40;e=edt(~o) if o.any() else np.full((H,W),99.);r=edt(al);near=al&~o&(e<16)&(r>3);own_=o&al&(edt(o)<18)&(im[...,:3].mean(-1)>30);L=g@np.array([.3,.59,.11],np.float32)
    f=1.
    if own_.sum()>40 and near.sum()>40:f=float(np.clip(np.median((im[...,:3]@np.array([.3,.59,.11]))[own_])/max(np.median(L[near]),1),.55,1.5))
    g=g*f*k;g=g*(1-edge*np.abs(s)**2.4)[...,None];m=g.mean(-1,keepdims=True);g=m+(g-m)*sat
    if hue is not None:g=g*np.array(hue,np.float32)
    z=np.clip((e-1)/feather,0,1)*np.clip((r-1.2)/2.5,0,1)*al*(~o)*(band if only else 1.);im[...,:3]=im[...,:3]*(1-z[...,None])+np.clip(g,0,255)*z[...,None];p['im']=im;return p
# 원화에서 길게 드러난 결
SKS=('S',([(561,662),(590,706),(626,748)],[27,26,21]));SKA=('SA',([(668,632),(720,662),(772,694)],[31,28,24]));SKF=('F',([(428,452),(398,525),(369,592)],[31,27,18]));SKB=('BA',([(750,940),(757,985),(760,1035)],[23,25,22]))
UND=('B',([(645,640),(645,780),(640,930)],[52,56,60]))      # 뒷모습 치마 한가운데의 세로 주름(속치마)
PAN=('SA',([(784,984),(770,1012),(757,1040)],[30,44,48]));ROB=('F',([(648,262),(650,330),(650,404)],[60,66,70]))
LIST={
 ('S','shinR'):(([(540,1088),(588,1000),(612,915)],[30,31,31]),SKS,dict(k=.86)),('S','shinL'):(([(676,1090),(702,1000),(716,915)],[30,31,31]),SKS,dict(k=.86,flip=True)),
 ('SP','shinR'):(([(590,1095),(640,1055),(700,1000)],[28,34,36]),SKA,dict(k=.86)),('SP','shinL'):(([(720,1100),(765,1050),(820,990)],[28,32,30]),SKA,dict(k=.86,flip=True)),
 ('SA','shinR'):(([(320,1088),(400,1050),(495,985)],[26,34,36]),SKA,dict(k=.86,flip=True)),('SA','shinL'):(([(782,1105),(788,1040),(776,970)],[28,32,32]),SKA,dict(k=.86)),
 ('SP','thighR'):(([(680,848),(705,1000),(690,1050)],[54,44,38]),PAN,dict(k=.8,rep=95.)),('SP','thighL'):(([(708,848),(820,985),(790,1040)],[52,36,32]),PAN,dict(k=.8,rep=95.,flip=True)),
 ('SA','thighR'):(([(585,812),(495,985),(440,1040)],[54,44,34]),PAN,dict(k=1.05,rep=95.,flip=True)),('SA','thighL'):(([(620,812),(770,968),(765,1040)],[52,40,40]),PAN,dict(k=1.05,rep=95.)),
 ('F','shinR'):(([(458,1085),(478,1010),(503,945)],[30,36,38]),SKF,dict(edge=.3,k=1.05)),('F','shinL'):(([(830,1085),(815,1010),(795,945)],[30,36,38]),SKF,dict(edge=.3,k=1.05,flip=True)),
 ('FP','shinR'):(([(520,1088),(532,1040),(545,1005)],[28,34,36]),SKF,dict(edge=.3,k=1.05)),('FA','shinR'):(([(445,1070),(450,1010),(455,965)],[32,38,38]),SKF,dict(edge=.3,k=1.05)),
 ('B','shinR'):(([(470,1070),(485,1000),(500,935)],[34,38,38]),SKB,dict(k=.85)),('B','shinL'):(([(815,1070),(805,1000),(795,935)],[34,38,38]),SKB,dict(k=.85,flip=True)),
 ('BP','shinR'):(([(535,1070),(512,1015),(505,985)],[40,42,40]),SKB,dict(k=.85)),('BP','shinL'):(([(790,1050),(795,995),(800,960)],[34,38,38]),SKB,dict(k=.85,flip=True)),
 ('BA','shinR'):(([(500,1050),(525,1000),(540,965)],[34,38,38]),SKB,dict(k=.85)),('BA','shinL'):(([(760,1010),(757,955),(755,920)],[36,40,40]),SKB,dict(k=.85,flip=True)),
 ('F','thighR'):(([(520,790),(505,900),(490,1010)],[72,92,60]),UND,dict(edge=.34,k=1.12)),('F','thighL'):(([(776,790),(791,900),(806,1010)],[72,92,60]),UND,dict(edge=.34,k=1.12,flip=True)),
 ('FP','thighR'):(([(590,860),(575,950),(530,1045)],[64,84,56]),UND,dict(edge=.34,k=1.12)),('FP','thighL'):(([(750,870),(782,950),(790,1035)],[56,66,56]),UND,dict(edge=.34,k=1.12,flip=True)),
 ('FA','thighR'):(([(580,840),(535,925),(470,995)],[62,84,56]),UND,dict(edge=.34,k=1.12)),('FA','thighL'):(([(735,860),(748,950),(755,1010)],[48,60,40]),UND,dict(edge=.34,k=1.12,flip=True)),
 ('B','thighR'):(([(522,790),(500,900),(500,1010)],[70,92,60]),UND,dict(edge=.34,k=1.12)),('B','thighL'):(([(768,790),(785,900),(790,1005)],[70,92,66]),UND,dict(edge=.34,k=1.12,flip=True)),
 ('BP','thighR'):(([(600,850),(565,940),(520,1015)],[62,84,50]),UND,dict(edge=.34,k=1.12)),('BP','thighL'):(([(735,850),(775,930),(800,995)],[58,82,56]),UND,dict(edge=.34,k=1.12,flip=True)),
 ('BA','thighR'):(([(625,840),(595,930),(535,1000)],[66,82,56]),UND,dict(edge=.34,k=1.12)),('BA','thighL'):(([(745,840),(757,920),(760,985)],[58,68,48]),UND,dict(edge=.34,k=1.12,flip=True)),
 ('SA','foreL'):(([(786,590),(850,612),(905,634)],[32,30,28]),SKA,dict(k=.92,edge=.3,forget=[[(760,586),(860,594),(900,640),(760,680)]])),
 ('FA','foreL'):(([(822,600),(828,650),(868,710),(884,752)],[46,44,34,32]),SKF,dict(k=1.,edge=.25)),
 ('S','torso'):(([(640,440),(608,560),(604,700)],[74,92,86]),PAN,dict(k=1.05,rep=95.,edge=.2)),('SP','torso'):(([(560,500),(600,630),(650,775)],[80,120,80]),PAN,dict(k=1.,rep=95.,edge=.2)),('SA','torso'):(([(650,440),(622,570),(606,705)],[66,86,62]),PAN,dict(k=1.05,rep=95.,edge=.2)),
}
BACK=('BP',([(597,611),(608,658),(630,722)],[35,48,60]))      # 웅크린 뒷모습에 드러난 옷자락과 허리띠: 팔을 들었을 때 보이는 옆구리
BELTS=[('S','torso',([(596,512),(582,600),(596,700)],[74,82,78]),BACK,dict(k=1.1,feather=8.,edge=.16)),('SP','torso',([(588,572),(626,670),(668,790)],[78,84,80]),BACK,dict(k=1.1,feather=8.,edge=.16)),('SA','torso',([(628,490),(604,580),(590,712)],[74,80,74]),BACK,dict(k=1.1,feather=8.,edge=.16))]
def dressall(X,SG,D):
    for (v,n),(dst,(sv,src),o) in LIST.items():
        q=f'{n}_{v}'
        if q in D:D[q]=dress(D[q],X.own(v,n),SG.art(sv),dst,src,**o)
    for v,n,dst,(sv,src),o in BELTS:
        q=f'{n}_{v}'
        if q in D:D[q]=dress(D[q],X.own(v,n),SG.art(sv),dst,src,only=True,**o)
    return D
