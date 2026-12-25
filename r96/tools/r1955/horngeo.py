"""나팔 몸통의 진짜 입체: 원화마다 고리 타원(그림 칸)과 앞뒤 깊이로 겉·테·속을 세운다.
고리 한 줄 = (t, 가운데 x, y, 긴 축 반지름, 짧은 축 반지름, 긴 축이 세로에서 기운 각(도)). t 0 = 부리, 1 = 종 테. 겉에서 보이는 쪽은 언제나 짧은 축의 - 쪽(옆모습은 왼쪽, 앞·뒷모습은 위쪽)이다."""
import numpy as np,math
EL=math.radians(18);CE,SE=math.cos(EL),math.sin(EL);PVY=1.39
def nz(v):v=np.asarray(v,float);return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def cat(P,t):
    P=np.asarray(P,float);n=len(P);t=np.asarray(t,float);i=np.clip(np.floor(t).astype(int),0,n-2);f=(t-i)[:,None];g=lambda j:P[np.clip(j,0,n-1)];a,b,c,d=g(i-1),g(i),g(i+1),g(i+2);k=(i==0)[:,None];a=np.where(k,2*b-c,a);k=(i==n-2)[:,None];d=np.where(k,2*c-b,d)
    return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-3*c+d-a)*f**3)
S_R=[(.0,214,435,68,57,30),(.012,222,440,69,57,30),(.03,240,451,58,48,30),(.05,262,465,46,39,30),(.075,292,484,50,42,29),(.10,325,507,58,49,28),(.135,372,540,68,58,27),(.165,412,556,72,61,27),(.20,455,583,72,60,27),(.24,512,618,76,62,27),(.29,575,653,88,71,27),(.34,650,697,116,90,27),(.39,722,738,151,113,27),(.45,800,779,170,120,27),(.51,890,826,199,132,27),(.55,935,847,208,136,26),(.63,1035,896,256,160,24),(.72,1140,948,318,190,21),(.80,1240,996,388,226,18.5),(.88,1348,1036,458,270,17.5),(.94,1432,1059,530,310,17),(.985,1500,1077,606,349,16.9),(1.,1519,1080,625,360,16.9)]
F_R=[(.0,781,335,71,70,90),(.015,781,341,70,66,90),(.04,781,372,56,46,90),(.09,781,392,64,52,90),(.14,781,410,68,56,90),(.20,781,466,82,72,90),(.27,781,505,95,76,90),(.34,781,546,116,89,90),(.44,781,600,138,106,90),(.53,781,652,164,128,90),(.63,781,720,212,160,90),(.72,781,785,268,205,90),(.82,780,868,330,285,92,1),(.90,779,934,368,348,95,.98),(.96,778,983,398,415,97,.95),(1.,778,1008,418,458,97.5,.937)]
F_R=[(*r,1.)[:7] for r in F_R]
B_R=[(.0,754,1382,98,83,90),(.015,754,1372,98,81,90),(.045,753,1322,84,58,90),(.07,752,1290,75,48,90),(.10,752,1240,82,62,90),(.14,752,1196,95,76,90),(.18,752,1162,97,87,90),(.25,751,1100,112,103,90),(.31,751,1064,119,114,90),(.38,751,1010,130,130,90),(.45,751,966,146,150,90),(.52,750,900,163,160,90),(.58,749,832,175,167,90),(.67,749,762,206,190,90),(.75,750,694,244,220,90),(.84,749,648,296,256,90),(.92,748,622,344,298,90),(.975,747,607,368,326,90),(1.,747,602,372,334,90)]
import json,os
from paths955 import HERE
S_R=[tuple(r) for r in json.load(open(HERE+'/rings_S.json'))] if os.path.exists(HERE+'/rings_S.json') else S_R
S_R=[r for r in S_R if r[0]<.95]+[(.985,1505,1072,608,344,15.7),(1.,1526.5,1075,628.4,355,15.6)]
# 종 속: (s, x, y, 긴, 짧은, 기울기) s 0 = 테 안쪽, 1 = 목구멍
S_I=[(.0,1544,1081,574,323,15.9),(.12,1512,1076,520,292,16),(.30,1455,1066,440,246,16.5),(.50,1385,1052,340,190,17),(.70,1312,1036,232,130,18),(.88,1245,1018,140,80,19),(1.,1200,1006,84,49,20)]
F_I=[(.0,780,1028,372,398,90),(.12,780,1016,330,352,90),(.30,780,998,265,282,90),(.50,780,978,190,202,90),(.70,780,960,120,128,90),(.88,780,944,66,71,90),(1.,780,936,38,42,90)]
VIEW=dict(S=dict(PX=600.,pv=(1030.,893.),R=S_R,I=S_I,w=(-.86,.42),iw=-.42),F=dict(PX=459.,pv=(780.,858.),R=F_R,I=F_I,w=(-1.30,.34),iw=-.42),B=dict(PX=440.,pv=(750.,883.),R=B_R,I=None,w=(.82,-.70),iw=0.))
SLP=dict(S=([0,.5,.8,1.],[-.85,-.95,-1.25,-1.40]),F=([0,.6,.9,1.],[-.62,-.55,-.30,-.22]),B=([0,.6,1.],[-.70,-.68,-.55]))
for V_ in VIEW.values():V_['R']=[tuple((*r,1.)[:7]) for r in V_['R']]
def unit(Q):th=np.radians(Q[:,4]);return np.stack([np.sin(th),-np.cos(th)],1),np.stack([np.cos(th),np.sin(th)],1)
def rings(v,T):
    V=VIEW[v];R=np.array(V['R'],float);Q=cat(R[:,1:],np.interp(T,R[:,0],np.arange(len(R))));f=np.linspace(0,1,201);C=cat(R[:,1:3],np.interp(f,R[:,0],np.arange(len(R))));d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];w0,w1=V['w'];w=w0+(w1-w0)*np.interp(T,f,d/d[-1]);u1,u2=unit(Q);return Q[:,:2],u1*Q[:,2:3],u2*Q[:,3:4],w,np.interp(T,*SLP[v]),Q
def inner(v,s):
    V=VIEW[v];R=np.array(V['I'],float);Q=cat(R[:,1:],np.interp(s,R[:,0],np.arange(len(R))));u1,u2=unit(Q);return Q[:,:2],u1*Q[:,2:3],u2*Q[:,3:4],V['w'][1]+.01+V['iw']*np.asarray(s,float)**.85,np.interp(s,[0,1],[SLP[v][1][-1],SLP[v][1][-1]*.9]),Q
def to3(v,px,w):
    """그림 칸 + 보는 쪽 깊이(m) → 게임 자리(m). 카메라는 18도 내려다본다"""
    V=VIEW[v];p=(np.asarray(px,float)-np.array(V['pv']))/V['PX'];sx,sy=p[...,0],-p[...,1];w=np.broadcast_to(np.asarray(w,float),sx.shape);return np.stack([sx,PVY+sy*CE+w*SE,-sy*SE+w*CE],-1)
def card3(v,px,z):
    """그림 칸 + 카드 깊이 z(m) → 게임 자리"""
    V=VIEW[v];p=(np.asarray(px,float)-np.array(V['pv']))/V['PX'];sx,sy=p[...,0],-p[...,1];z=np.broadcast_to(np.asarray(z,float),sx.shape);return np.stack([sx,PVY+(sy+z*SE)/CE,z],-1)
def circ(v,G,ph):
    """고리들 G × 둘레 각 ph(0 = 겉에서 보이는 쪽) → 그림 칸, 깊이(m)"""
    c,a,b,w,sl,Q=G;sn,cs=np.sin(ph)[None,:,None],np.cos(ph)[None,:,None];ku=(Q[:,5] if Q.shape[1]>5 else np.ones(len(c)))[:,None];cu=np.cos(ph)[None]*np.where(np.cos(ph)[None]>0,ku,1.);px=c[:,None]+a[:,None]*sn-b[:,None]*cu[...,None];return px,w[:,None]-sl[:,None]*cu*np.linalg.norm(b,axis=1)[:,None]/VIEW[v]['PX']
def hull(v,shape,T=None,grow=0.):
    """나팔 겉모습 가림판: 이웃한 고리 둘씩의 볼록 껍질을 모두 합친다"""
    import cv2
    m=np.zeros(shape,np.uint8);T=np.linspace(0,1,90) if T is None else T;c,a,b,w,sl,Q=rings(v,T);th=np.linspace(0,2*np.pi,96,endpoint=False)
    k=1+grow/np.maximum(np.linalg.norm(a,axis=1),1)[:,None];kb=1+grow/np.maximum(np.linalg.norm(b,axis=1),1)[:,None];cu=np.cos(th)[None]*np.where(np.cos(th)[None]<0,Q[:,5][:,None],1.);P=c[:,None]+(a*k)[:,None]*np.sin(th)[None,:,None]+(b*kb)[:,None]*cu[...,None]
    for i in range(len(T)-1):cv2.fillConvexPoly(m,cv2.convexHull(np.vstack([P[i],P[i+1]]).astype(np.float32)).round().astype(np.int32),255)
    return m>0
def near_t(v,px):
    """그림 칸에서 가장 가까운 나팔 축 자리 t 와 그 깊이"""
    T=np.linspace(0,1,121);c,a,b,w,sl,Q=rings(v,T);d=np.linalg.norm(np.asarray(px,float)[:,None]-c[None],axis=2)-.8*Q[None,:,3];i=d.argmin(1);return T[i],w[i]
