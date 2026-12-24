"""뜬 조각을 관절에 쓸 수 있게 다듬는다: 다른 조각에 가려 있던 속을 어둡게 메우고(어깨 밑, 머리 뒤 목), 관절마다 둥근 속살을 덧대고, 부풀 높이를 잰다."""
import os,sys;sys.path[:0]=[os.path.dirname(os.path.abspath(__file__)),os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','r1590')]
from cut import *
from scipy.ndimage import distance_transform_edt as edt, binary_opening
# 조각: 관절 A(몸쪽)·B(끝쪽) 자리, 속살 원(자리·반지름), 밑에 더 깔 다각형, 비워 메울 조각
SPEC=dict(
 torsoS=dict(hole=['headS'],under=[[(456,284),(425,298),(404,330),(398,372),(414,402),(446,404),(458,380),(456,330)],[(690,326),(722,345),(730,380),(716,414),(684,448),(696,400)]],R=125,D=.185),
 torsoF=dict(hole=['headF'],under=[[(384,292),(352,306),(340,350),(352,390),(384,402),(402,384),(400,350),(394,320)],[(644,292),(676,306),(690,350),(676,390),(650,402),(630,384),(632,350),(636,320)]],R=130,D=.20),
 torsoB=dict(R=130,D=.17),
 headS=dict(R=80,D=.15,r=4),headF=dict(R=80,D=.17,r=4),headB=dict(R=70,D=.12,r=4),
 dN=dict(R=62,D=.10),dF=dict(R=50,D=.08),dFl=dict(R=52,D=.09),dFr=dict(R=52,D=.09),
 bN=dict(A=(413,350),B=(334,456),caps=[(408,372,40),(340,452,30)],R=50,D=.085),
 fN=dict(A=(328,452),B=(308,612),caps=[(322,452,44)],R=52,D=.085),
 fist=dict(A=(308,612),B=(316,672),caps=[(309,606,29)],R=42,D=.075),
 bF=dict(A=(700,376),B=(716,502),caps=[(716,418,36),(716,496,32)],R=46,D=.08),
 fF=dict(A=(720,506),B=(812,600),caps=[(724,512,40),(808,594,25)],R=46,D=.08),
 claw=dict(A=(812,600),B=(832,690),R=32,D=.055),
 bBl=dict(A=(351,355),B=(320,484),caps=[(326,476,32)],R=50,D=.085,tone=(58,.34,.40,.78)),fBl=dict(A=(320,466),B=(306,594),caps=[(322,470,36),(306,588,24)],R=48,D=.08),hBl=dict(A=(306,592),B=(320,672),R=34,D=.055),
 bBr=dict(A=(674,355),B=(702,478),caps=[(696,474,32)],R=50,D=.085,tone=(58,.34,.40,.78)),fBr=dict(A=(700,462),B=(728,600),caps=[(702,470,36),(728,594,24)],R=48,D=.08),hBr=dict(A=(728,600),B=(728,676),R=40,D=.07),
 thN=dict(A=(372,492),B=(312,610),caps=[(372,506,44)],R=60,D=.10),shN=dict(A=(306,612),B=(244,704),caps=[(302,620,34)],R=44,D=.08),ftN=dict(A=(244,704),B=(224,800),R=44,D=.09),
 thF=dict(A=(462,508),B=(580,598),caps=[(470,514,42),(566,596,31)],R=60,D=.10),shF=dict(A=(578,602),B=(502,694),caps=[(568,610,35),(546,626,30)],R=40,D=.07),ftF=dict(A=(502,694),B=(510,768),R=36,D=.07),
 thBl=dict(A=(450,602),B=(440,742),caps=[(440,738,38)],R=62,D=.10),shBl=dict(A=(442,744),B=(466,872),caps=[(440,750,34),(468,868,26)],R=50,D=.085),ftBl=dict(A=(466,872),B=(440,976),caps=[(467,868,30)],R=42,D=.08),
)
_S={}
def outline(n):
    if n not in _S:src,P=POLY[n];_S[n]=grow(snap(src,P,SPEC[n].get('r',5)),2.2)
    return _S[n]
def make(n,pad=3,ink=(16,12,13),dark=.50):
    src=POLY[n][0];s=SPEC[n];a=cell(src).copy();H,W=a.shape[:2];PX=257. if src[0]=='A' else 323.;m=mask(outline(n),(H,W));own=m*np.clip(a[...,3]/255*1.15-.08,0,1)
    U=np.zeros((H,W),np.float32)
    for P in s.get('under',[]):U=np.maximum(U,mask(dense(P,2.),(H,W)))
    for x,y,r in s.get('caps',[]):t=np.linspace(0,2*np.pi,72,endpoint=False);U=np.maximum(U,mask(np.stack([x+r*np.cos(t),y+r*np.sin(t)],1),(H,W)))
    hole=np.zeros((H,W),np.float32)
    for h in s.get('hole',[]):hole=np.maximum(hole,mask(grow(outline(h),2.5),(H,W)))
    fill=((U>.02)&(own<.6))|((hole>.02)&(np.maximum(own,U)>.02))
    if fill.any():
        ys,xs=np.where(fill);y0,y1,x0,x1=max(ys.min()-60,0),min(ys.max()+61,H),max(xs.min()-60,0),min(xs.max()+61,W);sub=a[y0:y1,x0:x1,:3].copy();f=fill[y0:y1,x0:x1];ok=(own[y0:y1,x0:x1]>.9)&~f;h_,w_=ok.shape
        # 덧댄 속살은 경계에서 거울처럼 접은 원화 무늬로 메운다(붓질과 먹선이 이어진다). 안으로 갈수록 어둡게
        e,i=edt(~ok,return_indices=True);yy,xx=np.mgrid[0:h_,0:w_];best=None
        for m_ in (2.,1.6,1.3,1.):   # 접은 자리도 그림 안이어야 한다
            ry=np.clip(np.round(yy+(i[0]-yy)*m_).astype(int),0,h_-1);rx=np.clip(np.round(xx+(i[1]-xx)*m_).astype(int),0,w_-1);good=ok[ry,rx]
            if best is None:best=[ry.copy(),rx.copy(),good.copy()]
            else:
                q=good&~best[2];best[0][q]=ry[q];best[1][q]=rx[q];best[2]|=good
        g=sub[best[0],best[1]];g1=cv2.GaussianBlur(np.where(f[...,None],g,sub),(0,0),1.1);g=g*.45+g1*.55;L=g.mean(-1,keepdims=True);k=1-(1-dark)*np.clip(e/s.get('fade',22),0,1)[...,None];sat=.75-.35*np.clip(e/30,0,1)[...,None];g=(L+(g-L)*sat);g=np.minimum(g,118.)*k;b=a[y0:y1,x0:x1,:3];b[f]=g[f];a[y0:y1,x0:x1,:3]=b
    al=np.maximum(own,U)
    # 덧댄 속살의 바깥 가장자리는 먹선처럼 어둡게
    if U.any():
        e=edt(al>.5);rim=np.clip(1-e/3.2,0,1)*(own<.5)*(U>.02);a[...,:3]=a[...,:3]*(1-rim[...,None])+np.array(ink,np.float32)*rim[...,None]
    if 'tone' in s:   # (밝기 문턱, 문턱 위 남길 몫, 끝쪽 어둡기, 어두워지기 시작하는 자리): 몸통 뒤에 붙는 팔이 혼자 밝게 뜨지 않게
        th,kp,dk,t0=s['tone'];L=a[...,:3].mean(-1,keepdims=True);sat=(a[...,:3].max(-1,keepdims=True)-a[...,:3].min(-1,keepdims=True))/np.maximum(a[...,:3].max(-1,keepdims=True),1);g=np.clip(1-(sat-.18)/.22,0,1);L2=np.where(L>th,th+(L-th)*kp,L);a[...,:3]*=1-g+g*L2/np.maximum(L,1)
        A9,B9=np.array(s['A'],float),np.array(s['B'],float);yy,xx=np.mgrid[0:H,0:W];t=((xx-A9[0])*(B9-A9)[0]+(yy-A9[1])*(B9-A9)[1])/((B9-A9)@(B9-A9));u=np.clip((t-t0)/(1.02-t0),0,1);a[...,:3]*=(1-(1-dk)*u*u*(3-2*u))[...,None]
    ys,xs=np.where(al>.02);y0,y1,x0,x1=max(ys.min()-pad,0),min(ys.max()+pad+1,H),max(xs.min()-pad,0),min(xs.max()+pad+1,W)
    A_=al[y0:y1,x0:x1];solid=A_>.5;core=binary_opening(np.pad(solid,14),np.hypot(*np.mgrid[-9:10,-9:10])<9.2)[14:-14,14:-14];d=edt(np.pad(core,1))[1:-1,1:-1];h=np.sqrt(np.clip(1-(1-np.clip(d/s['R'],0,1))**2,0,1))*s['D'];h=gaussian_filter(h,3.5);cap=(A_>.3)&(own[y0:y1,x0:x1]<.5);h=h-gaussian_filter((np.clip(edt(cap)/9,0,1)*s.get('back',.075)).astype(np.float32),2.)*cap   # 덧댄 속살은 이웃 조각 뒤로 물린다: 틈이 벌어질 때만 보인다
    return dict(n=n,PX=PX,x0=x0,y0=y0,im=np.dstack([a[y0:y1,x0:x1,:3],A_*255]),h=h,A=s.get('A'),B=s.get('B'))
def allp():return {n:make(n) for n in SPEC}
if __name__=='__main__':
    D=allp();L=[(k,D[k]) for k in (sys.argv[2:] or D)];show(L,sys.argv[1],z=1.0 if len(L)>12 else 1.5);print(sum(p['im'].shape[0]*p['im'].shape[1] for p in D.values()))
