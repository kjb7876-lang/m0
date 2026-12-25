"""재판관 앞·뒤에만 필요한 조각을 원화 결로 짓는다: 앞 두건, 뒤 두건, 뒤에서 본 장화. 새로 칠하지 않고 원화의 접힌 종이 면을 옮겨 붙인다."""
import sys,os;sys.path[:0]=[os.path.join(os.path.dirname(os.path.abspath(__file__)),q) for q in ('','../r1593','../r1592','../r1590')]
import numpy as np,cv2
from PIL import Image
from paths50 import OUT,ART,HERE   # 별표로 불러온 쪽의 같은 이름을 이 보스 것으로
SS=3
def load(v):return np.asarray(Image.open(ART+f'/{v}.png').convert('RGBA')).astype(np.float32)
def pm(a):b=a.copy();b[...,:3]*=b[...,3:]/255;return b
def upm(b):a=b.copy();a[...,:3]/=np.maximum(a[...,3:]/255,1e-3);a[...,:3]=np.clip(a[...,:3],0,255);return a
def tps(src,dst,q):
    """맞춤점(원화 → 새 그림)으로 부드럽게 휘어 옮긴다: 새 그림 칸 q 가 원화 어디를 읽을지"""
    s=np.asarray(src,float);d=np.asarray(dst,float);n=len(d);U=lambda r2:np.where(r2>0,r2*np.log(np.maximum(r2,1e-9)),0);K=U(((d[:,None]-d[None])**2).sum(-1));P=np.c_[np.ones(n),d];A=np.zeros((n+3,n+3));A[:n,:n]=K+np.eye(n)*1e-3;A[:n,n:]=P;A[n:,:n]=P.T;W=np.linalg.solve(A,np.r_[s,np.zeros((3,2))])
    Q=q.reshape(-1,2);o=np.concatenate([(U(((k[:,None]-d[None])**2).sum(-1))@W[:n]+np.c_[np.ones(len(k)),k]@W[n:]) for k in np.array_split(Q,max(1,len(Q)//40000+1))]);return o.reshape(q.shape)
def mask(P,shape,s=SS):
    m=np.zeros((shape[0]*s,shape[1]*s),np.uint8);cv2.fillPoly(m,[np.round(np.array(P,float)*16*s).astype(np.int32)],255,cv2.LINE_AA,4);return cv2.resize(m,(shape[1],shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def warp(a,src,dst,P,shape,gain=1.):
    """원화 a 를 맞춤점대로 휘어 새 그림의 다각형 P 안에만 남긴다"""
    P=np.asarray(P,float);x0,y0=np.floor(P.min(0)).astype(int)-2;x1,y1=np.ceil(P.max(0)).astype(int)+3;yy,xx=np.mgrid[y0:y1,x0:x1].astype(float);m=tps(src,dst,np.stack([xx,yy],-1)).astype(np.float32);b=cv2.remap(pm(a),m[...,0],m[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);b=np.clip(b,0,255);b[...,:3]*=gain;o=np.zeros((*shape,4),np.float32);k=mask(P-np.array([x0,y0]),(y1-y0,x1-x0));o[y0:y1,x0:x1]=np.clip(b,0,255)*k[...,None];return o
def over(b,t):return t+b*(1-t[...,3:]/255)
def flip(o,cx):
    """x=cx 를 축으로 좌우를 뒤집어 합친다(왼쪽 반이 원본)"""
    h,w=o.shape[:2];x=np.arange(w,dtype=np.float32);mx=np.where(x>cx,2*cx-x,x).astype(np.float32);return cv2.remap(o,np.tile(mx,(h,1)),np.tile(np.arange(h,dtype=np.float32)[:,None],(1,w)),cv2.INTER_LINEAR)
def line(P,shape,w,col,al=1.,s=4):
    m=np.zeros((shape[0]*s,shape[1]*s),np.uint8);cv2.polylines(m,[np.round(np.array(P,float)*16*s).astype(np.int32)],False,255,max(1,int(round(w*s))),cv2.LINE_AA,4);m=cv2.resize(m,(shape[1],shape[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255*al;return np.dstack([m*col[0],m*col[1],m*col[2],m*255])
SH=(420,420)
def hoodF():
    """앞 두건: 비스듬한 원화의 앞 접힌 면을 가운데로 모아 좌우를 맞춘다. 새 그림 가운데 x=210"""
    a=load('S');c=210;k=.60;X=lambda x:c-(486-x)*k
    top=lambda x:.135*(x-362)       # 뒤쪽 테두리가 가운데로 처지지 않게 편다
    # 뒤(정수리와 어두운 안쪽)
    s=[(364,229.5),(379,225.5),(400,223),(440,221),(455,222),(462,223),(400,231),(440,237.5),(486,246),(362,234),(440,262),(486,280)];t=[(362,231),(379,223.5),(400,221),(440,219),(462,222),(486,227),*s[6:]];d=[(X(x),y-(top(x) if y<250 else top(x)*.5)) for x,y in t];d[0]=(X(357)-1,232)
    A=warp(a,s,d,[d[0],d[1],d[2],d[3],d[4],d[5],(c+1,d[5][1]),(c+1,d[11][1]),d[11],d[10],d[9]],SH)
    # 안쪽은 그림자, 아래에만 얼굴
    I=np.zeros((*SH,4),np.float32);ins=mask([(X(357)+2,232.8),(X(364),229.5),(X(400),231-top(400)+1.5),(X(440),237.5-top(440)+1.5),(c+1,246-top(486)+1.5),(c+1,292),(X(440),272),(X(388),249),(X(366),240)],SH);I[...,3]=ins*255;I[...,:3]=ins[...,None]*np.array([13,11,12],np.float32);A=over(A,I)
    f=load('S');fs=[(452,246),(479,246),(480,262),(479,270),(478,282),(457,281)];fd=[(c-20,247),(c+.5,247),(c+.5,262),(c+.5,271),(c+.5,284),(c-15,281)];F=warp(f,fs,fd,[(c-20,247),(c+1,247),(c+1,284.5),(c-9,283.5),(c-16,279),(c-20,268)],SH,.95);g=np.clip((np.mgrid[0:SH[0],0:SH[1]][0]-250)/18,0,1)[...,None].astype(np.float32);e=cv2.GaussianBlur(F[...,3],(0,0),2.5)/255;F*=(g*np.clip(e*1.5-.35,0,1)[...,None]);A=over(A,F)
    # 앞 접힌 면 + 턱 자락
    s=[(361,235),(388,244.5),(440,271.5),(462,281),(486,289),(380,281),(401,293),(450,322),(449.5,336.5),(462,339),(468,312)];d=[(X(357)-1,232),(X(388),245),(X(440),272),(X(462),282),(c,290.5),(X(376)+9,283),(X(400)+7,298),(X(450)+5,325),(X(449)+4,340),(c,344),(c,314)]
    B=warp(a,s,d,[d[0],d[1],d[2],d[3],d[4],(c+1,290.5),(c+1,344),d[9],d[8],d[7],d[6],d[5]],SH,1.12);A=over(A,B);return upm(flip(A,c))
def hoodB():
    """뒤 두건: 옆 접힌 면 두 장이 가운데 등성이에서 만난다. 밝은 접힌 모서리가 두건 윗선이 된다"""
    a=load('S');c=210
    s=[(361,235),(388,244.5),(420,261),(440,271.5),(462,281),(381,279),(402,290),(450,318),(410,278),(430,294)];d=[(c-84,236),(c-62,227.5),(c-36,221.5),(c-18,219),(c,218),(c-60,287),(c-42,297),(c,308),(c-42,255),(c-18,262)]
    B=warp(a,s,d,[(c-85,235),(c-62,226.5),(c-36,220.5),(c-18,218),(c+1,217),(c+1,312),(c-20,306),(c-44,297),(c-61,288),(c-72,264)],SH,1.55);B=over(B,line([(c-1.6,221),(c-1.4,250),(c,306)],SH,1.5,(8,7,9),.5));B=over(B,line([(c,219),(c,250),(c+.5,306)],SH,1.,(96,88,88),.6));o=upm(flip(B,c));L=o[...,:3].mean(-1,keepdims=True);o[...,:3]*=np.minimum(1.,(96+(np.maximum(L,96)-96)*.30)/np.maximum(L,1.))      # 윗선은 밝은 접힌 모서리로 남기되 흰 테로 뜨지 않게 누른다
    return o
def boot():
    """뒤에서 본 장화: 옆모습 장화를 가로로 눌러 뒤꿈치와 뒤축만 남긴다. 새 그림 가운데 x=60"""
    a=load('S');s=[(611,742),(655,738),(612,790),(612,806),(655,806),(655,768),(700,772),(722,800)];d=[(38,40),(80,38),(36,88),(37,104),(80,104),(80,68),(86,82),(88,102)]
    return upm(warp(a,s,d,[(38,30),(80,30),(82,60),(87,82),(88,104),(36,104),(35,88)],(140,120)))
def gavF():
    """보는 쪽으로 내려친 의사봉: 자루는 짧게 눌려 멀리 뒤에서 오고, 머리는 앞에 곧게 선다. 쥔 자리 (90,80), 머리 가운데 (182,280)"""
    a=load('S7');a=a.copy();a[536:584,328:394]=a[536:584,394:460];sh=(470,340);u=np.array([.40,-.0]);P0=np.array([64.,24.]);P1=np.array([166.,246.]);d=(P1-P0)/np.linalg.norm(P1-P0);n=np.array([-d[1],d[0]])
    def at(x,y):t=(x-240)/400.;return tuple(P0+(P1-P0)*t+n*(-(y-559))*(.86+.22*t)*-1)
    s=[(x,y) for x in (240,290,400,520,640) for y in (541,559,577)];q=[(240,536),(286,536),(340,541),(640,541),(640,577),(340,577),(286,584),(240,586)];H=warp(a,s,[at(*p) for p in s],[at(*p) for p in q],sh)
    c=np.array([736.,566.]);c2=np.array([186.,300.]);k=1.14;m=lambda p:tuple(c2+(np.array(p)-c)*k);from_=[(640,430),(740,424),(822,470),(834,566),(822,650),(760,704),(690,690),(640,590),(736,566)];hd=[(646,474),(668,446),(700,431),(740,425),(784,433),(812,452),(822,474),(824,520),(832,566),(834,612),(826,652),(802,684),(770,702),(738,702),(706,688),(682,664),(664,630),(656,590),(650,540)]
    G=warp(a,from_,[m(p) for p in from_],[m(p) for p in hd],sh);return upm(over(H,G))
