# R4015 묶기: 불꽃(sim.py 가 만든 입체 불꽃) · 미카엘라 스무 칸 · 오르골 → assets/r4015/*.webp + left2d-r4015.js 의 자료 표
#  python pack.py <m0/r96>    (불꽃 원본 /tmp/fl2/*.npz, 미카엘라 /tmp/ws/out40, 오르골 /tmp/ws/out41, 손끝 /tmp/mk/t*.json)
import sys,json,math,re,os;sys.path.insert(0,'/tmp/fl2')
import numpy as np
from PIL import Image
from sim import frame,loop,SPX
from scipy.ndimage import label,distance_transform_edt
from scipy.signal import fftconvolve
R=sys.argv[1];OUT=R+'/runtime-text/assets/r4015';os.makedirs(OUT,exist_ok=True)
# 빛깔: 눈까지 오는 불의 '뜨거움'(앞에서부터 쌓은 평균)을 그 방의 불빛 색 사다리에 대어 칠한다 — 게임 화면의 색보정을 지나도 붉은 가장자리와 밝은 속이 남게(1차 시험에서 옅고 탁했다)
HEAT=np.repeat(np.linspace(0,1,256,dtype=np.float32)[:,None],3,1)
def ladder(P):
    x=np.linspace(0,1,1024);P=np.array(P,float);return np.stack([np.interp(x,P[:,0],P[:,i+1]) for i in range(3)],1)
RED=ladder([(0,182,40,6),(.12,206,58,8),(.28,230,88,14),(.44,245,128,26),(.60,253,172,50),(.75,255,210,96),(.88,255,234,154),(1,255,247,214)])
PURPLE=ladder([(0,86,30,150),(.14,116,38,172),(.30,158,46,152),(.46,210,66,126),(.62,246,112,112),(.76,255,172,122),(.88,255,218,164),(1,255,244,218)])
def fftopen(a,K):
    """큰 세모로 여는 셈(깎기 → 불리기)을 곱으로 빠르게"""
    e=fftconvolve(a.astype(np.float32),K[::-1,::-1].astype(np.float32),'same')>K.sum()-.5;return fftconvolve(e.astype(np.float32),K.astype(np.float32),'same')>.5
def tidy(im,r):
    """버섯처럼 퍼진 끝·갈고리·실 끝의 방울을 거둔다: 위로 뾰족한 세모(높이 6r, 밑변 2r+1)가 들어가는 자리만 남겨, 끝이 모두 위로 뾰족해진다. 가장자리는 세모에서 멀어질수록 옅어진다"""
    h=int(r*6);K=np.zeros((2*h+1,2*h+1),bool)
    for y in range(h+1):q=int(round(r*y/h));K[h//2+y,h-q:h+q+1]=1
    a=np.pad(im[...,3]>100,h,constant_values=0);b=fftopen(a,K)[h:-h,h:-h];d=distance_transform_edt(~b);A=im[...,3]*np.clip(1.5-d/(r*.8),0,1);im[...,3]=A;im[...,4]=np.minimum(im[...,4],.12+distance_transform_edt(A>90)/(r*1.6));return im
def alone(im,oy):
    """그림에서 몸과 떨어진 조각을 지운다(끝에서 떨어져 나온 불똥은 떠 있는 찌꺼기로 읽힌다). 진한 데서 옅은 데로 세 번 본다"""
    for t in(56,36,24):
        a=im[...,3];ys=np.where(a.max(1)>40)[0]
        if not len(ys):return im
        H=oy-ys[0];L,n=label(a>t,np.ones((3,3)));N=L[tuple(distance_transform_edt(L==0,return_distances=False,return_indices=True))]
        for k in range(1,n+1):
            if np.where((L==k).any(1))[0][-1]<oy-H*.22:im[N==k]=0  # 그 조각의 옅은 테두리까지
    return im
def squash(im,oy,k):
    """발밑(oy)은 그대로 두고 키만 k 배로"""
    h,w=im.shape[:2];t=int(round(oy*k));o=np.zeros_like(im);o[oy-t:oy]=np.array(Image.fromarray(im[:oy],'RGBA').resize((w,t),Image.LANCZOS));o[oy:]=im[oy:];return o
def paint(p,L,b=0,hot=1.,r=4):
    """p: 뜨거움이 쌓인 그림. b: 밝기 더하기, hot: 심이 높이 오르게 하는 정도(1보다 작을수록 높이)"""
    a=p[...,3];u=np.clip((p[...,0]/np.maximum(a,1e-4)-.06)/.62,0,1)**hot+b;u=np.clip(u,0,1);A=np.clip((a-.10)/.42,0,1);u=u*(.35+.65*np.clip((a-.10)/.70,0,1));q=tidy(np.dstack([p[...,:3],A*255,u]),r);c=L[(q[...,4]*1023).astype(int)];return(np.dstack([c,q[...,3]])+.5).astype(np.uint8)
FL={'red':['f0','f1','f2','f3n','f3w','f4n','f4w','f5n','f5w','f6n','f6w'],'violet':['v3','f0','f1','f2']}
# 이름: (크기, 밝기 더하기, 심, 거둘 끝: 다 탄 연료가 말려 버섯처럼 퍼진 끝을 이만큼 잘라 뾰족하게 끝낸다)
TIP={'v3':9,'f0':5,'f1':4,'f2':3.5,'f3':2.6,'f4':4.5,'f5':3.6,'f6':2.6}
# 한 바퀴의 시작 칸: 그려 본 그림에서 되감는 순간이 가장 덜 튀는 곳(sim.py 를 다시 계산했으면 PICK=1 로 다시 고른다, 약 5분)
START={'v3':6,'f0':4,'f1':3,'f2':6,'f3':4,'f4':4,'f5':4,'f6':10}
LOOK={'f0':(1.10,.02,.72,.14),'f1':(1.06,.02,.72,.20),'f2':(.955,.02,.75,.26),'f3':(1.0,.02,.75,.16),'f4':(1.22,.05,.72,.24),'f5':(1.10,.05,.72,.26),'f6':(.98,.02,.78,.14),'v3':(1.30,0,.76,.10)};V3={}
def turn(F):
    """한 바퀴의 이웃 칸 달라짐 가운데 되감는 순간이 가장 큰 이웃보다 얼마나 큰가"""
    G=[f[...,:3]*(f[...,3:]/255.) for f in F];d=[float(np.abs(G[i]-G[(i+1)%len(G)]).mean()) for i in range(len(G))];return d[-1]/max(d[:-1])
def cells(kind,L):
    nm=kind[:2];sc,b,hot,cut=LOOK[nm];big=nm=='v3';E=(200,200,520,60) if big else (100,100,260,64);sig=6.5 if big else 14
    def draw(V,h,ox,oy,w):return[alone(squash(paint(frame(v,h,ox,oy,SPX*2*sc,HEAT,sig,E,w),L,b,hot,TIP[nm]),E[2],.94 if nm=='f2' else 1),E[2]) for v in V]
    if nm not in V3:
        # 32칸을 계산해 두고, 한 바퀴를 어디서 시작할지는 그려 본 그림으로 고른다(입체 값이 닮아도 그림의 끝 모양이 튈 수 있다)
        Z=np.load(f'/tmp/fl2/{nm}.npz');g=(float(Z['h']),float(Z['ox']),float(Z['oy']));best=None
        for s in range(len(Z['v'])-16-6+1) if os.environ.get('PICK') else [START[nm]]:
            V=[np.clip((v-cut)/(1-cut),0,1) for v in loop(Z['v'],s=s)[0]];F=draw(V,*g,False);q=turn(F)
            if best is None or q<best[0]:best=(q,s,V,F)
        V3[nm]=(best[2],*g);print(nm,'시작 칸',best[1],'되감기 %.2f'%best[0],flush=True)
    V,h,ox,oy=V3[nm];F=draw(V,h,ox,oy,kind.endswith('w'))
    A=np.max([f[...,3] for f in F],0)>10;ys,xs=np.where(A);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    for f in F:f[f[...,3]<4]=0
    return[f[y0:y1,x0:x1] for f in F],(x1-x0,y1-y0,E[0]-x0,E[2]-y0+(20 if big else 0))  # 큰 불은 장작 더미 위에 얹히게 조금 올린다
def pick(nm):cells(nm+'n',PURPLE if nm=='v3' else RED);return nm,V3[nm]
def pack(rows,W):
    """rows: [(이름,칸들)] 같은 이름의 칸은 한 줄로 이어 붙인다"""
    y=0;x=0;hh=0;pos={}
    for n,F in rows:
        h,w=F[0].shape[:2];P=[]
        for f in F:
            if x+w>W:x=0;y+=hh+2;hh=0
            P.append((x,y));x+=w+2;hh=max(hh,h)
        pos[n]=P
    A=np.zeros((y+hh,W,4),np.uint8)
    for n,F in rows:
        for f,(x,y) in zip(F,pos[n]):A[y:y+f.shape[0],x:x+f.shape[1]]=f
    return A,pos
if __name__=='__main__':
    import multiprocessing as mp;os.environ['OMP_NUM_THREADS']='1'
    with mp.get_context('fork').Pool(4) as P:V3.update(P.map(pick,['v3','f0','f1','f2','f3','f4','f5','f6'],1))
DATA={'atlas':{},'fire':{},'files':[]}
for col,L in FL.items():
    rows=[];meta={}
    for k in sorted(L,key=lambda k:-{'v3':9,'f0':8,'f4':7,'f1':6,'f3':5,'f5':4,'f2':3,'f6':2}[k[:2]]):
        F,m=cells(k,RED if col=='red' else PURPLE);rows.append((k,F));meta[k]=m
    A,pos=pack(rows,2048 if col=='violet' else 1536);f=f'assets/r4015/fire-{col}.webp';Image.fromarray(A,'RGBA').save(f'{R}/runtime-text/{f}',quality=84,alpha_quality=88,method=6)
    a='r4015'+col;DATA['atlas'][a]=[f,A.shape[1],A.shape[0],2];DATA['files'].append(f);print(f,A.shape,os.path.getsize(f'{R}/runtime-text/{f}'))
    for k in L:
        w,h,ox,oy=[int(v) for v in meta[k]];DATA['fire'][('s4_fire' if col=='violet' else 's5_fire')+(k[1] if len(k)==2 else k[1]+'_'+k[2])]=[a,w,h,ox,oy,[c for p in pos[k] for c in p]];print(col,k,w,h,ox,oy)
# 미카엘라
J=[json.load(open(f'/tmp/ws/out40/mk{i:02d}.json')) for i in range(20)];I=[np.array(Image.open(f'/tmp/ws/out40/mk{i:02d}.png').convert('RGBA')) for i in range(20)]
l=max(j['ox'] for j in J);t=max(j['oy'] for j in J);L=math.ceil(l);T=math.ceil(t);w=max(math.ceil(L-j['ox'])+j['w'] for j in J);h=max(math.ceil(T-j['oy'])+j['h'] for j in J)
def shift(im,j):
    """원점을 정수 자리(L,T)로: 반 칸 어긋남은 두 점 섞기로 옮긴다"""
    dx,dy=L-j['ox'],T-j['oy'];P=np.zeros((h+2,w+2,4),np.float32);a=im.astype(np.float32);a[...,:3]*=a[...,3:]/255;ix,iy=int(dx),int(dy);fx,fy=dx-ix,dy-iy
    for ddx,ddy,q in((0,0,(1-fx)*(1-fy)),(1,0,fx*(1-fy)),(0,1,(1-fx)*fy),(1,1,fx*fy)):
        if q>1e-6:P[iy+ddy:iy+ddy+a.shape[0],ix+ddx:ix+ddx+a.shape[1]]+=a*q
    al=P[...,3:];P[...,:3]=np.where(al>0,P[...,:3]*255/np.maximum(al,1e-3),0);return np.clip(P[:h,:w]+.5,0,255).astype(np.uint8)
F=[shift(i,j) for i,j in zip(I,J)];A,pos=pack([('mk',F)],(w+2)*7);f='assets/r4015/michaela-strings.webp';Image.fromarray(A,'RGBA').save(f'{R}/runtime-text/{f}',quality=90,alpha_quality=95,method=6);DATA['atlas']['r4015mk']=[f,A.shape[1],A.shape[0],3];DATA['files'].append(f);print(f,A.shape,os.path.getsize(f'{R}/runtime-text/{f}'),w,h,L,T)
S=1.78/1.70;c=s=math.sqrt(.5);tips=[]
AL=np.concatenate([np.fromfile(f'/tmp/mk/f{i}.bin',np.float32).reshape(-1,3)[:,1] for i in range(20)]);lo=float(AL.min())*S
for i in range(20):
    q=json.load(open(f'/tmp/mk/t{i}.json'))
    def g(n):
        x,y,z=q[n];x,y,z=x*S,-z*S,y*S-lo;return[round(12.1+x*c-y*s,3),round(11.3-(x*s+y*c),3),round(z,3)]
    # 화면 왼쪽 손 → 서쪽 문 여섯, 오른쪽 손 → 북쪽 문 여섯(손가락 다섯, 검지에는 두 줄)
    H=['Thumb','Index','Index','Middle','Ring','Pinky'];a=[g(n+'L') for n in H];b=[g(n+'R') for n in H]
    if (a[0][0]-a[0][1])>(b[0][0]-b[0][1]):a,b=b,a
    tips.append(a+b)
DATA['mk']=['r4015mk',w,h,L,T,[c for p in pos['mk'] for c in p]];DATA['tips']=tips
# 오르골
def orgel(n,N,q):
    G=[json.load(open(f'/tmp/ws/out41/{n}_{i:02d}.json')) for i in range(N)];out=[]
    for i in range(N):
        f=f'assets/r4015/{n}-{i}.webp';Image.open(f'/tmp/ws/out41/{n}_{i:02d}.png').convert('RGBA').save(f'{R}/runtime-text/{f}',quality=q,alpha_quality=95,method=6);out.append(f)
    assert len({(g['w'],g['h'],g['ox'],g['oy']) for g in G})==1;DATA['files']+=out;return out,G[0]
if os.path.exists('/tmp/ws/out41/table_07.png') and os.path.exists('/tmp/ws/out41/orgel_15.png'):
    a,g=orgel('orgel',16,88);b,k=orgel('table',8,88);DATA['tower']={'n':16,'step':.12,'foot':round(g['oy']/g['h'],3)};DATA['table']={'n':8,'step':.24,'height':66,'boxAt':.76,'boxX':.27,'glow':.6};print('orgel',g['w'],g['h'],k['w'],k['h'],sum(os.path.getsize(f'{R}/runtime-text/{f}') for f in a+b))
p=R+'/client-source/left2d-r4015.js';s=open(p).read();DATA.pop('files');s=re.sub(r'(/\*DATA\{\*/).*?(/\*\}DATA\*/)',lambda m:m[1]+json.dumps(DATA,separators=(',',':'))+m[2],s,flags=re.S);open(p,'w').write(s)
