# R4015 묶기: 불꽃(sim.py 가 만든 입체 불꽃) · 미카엘라 스무 칸 · 오르골 → assets/r4015/*.webp + left2d-r4015.js 의 자료 표
#  python pack.py <m0/r96>    (불꽃 원본 /tmp/fl/*.npz, 미카엘라 /tmp/ws/out40, 오르골 /tmp/ws/out41, 손끝 /tmp/mk/t*.json)
import sys,json,math,re,os;sys.path.insert(0,'/tmp/fl')
import numpy as np
from PIL import Image
from sim import frame,SPX
R=sys.argv[1];OUT=R+'/runtime-text/assets/r4015';os.makedirs(OUT,exist_ok=True)
# 빛깔: 눈까지 오는 불의 '뜨거움'(앞에서부터 쌓은 평균)을 그 방의 불빛 색 사다리에 대어 칠한다 — 게임 화면의 색보정을 지나도 붉은 가장자리와 밝은 속이 남게(1차 시험에서 옅고 탁했다)
HEAT=np.repeat(np.linspace(0,1,256,dtype=np.float32)[:,None],3,1)
def ladder(P):
    x=np.linspace(0,1,1024);P=np.array(P,float);return np.stack([np.interp(x,P[:,0],P[:,i+1]) for i in range(3)],1)
RED=ladder([(0,104,16,5),(.14,150,32,7),(.30,190,52,11),(.45,229,94,17),(.60,247,143,34),(.75,255,192,78),(.88,255,226,136),(1,255,245,205)])
PURPLE=ladder([(0,62,20,100),(.14,104,34,132),(.30,140,38,122),(.45,192,60,94),(.60,230,102,76),(.75,248,160,98),(.88,254,212,152),(1,255,243,212)])
def paint(p,L,b=0):
    a=p[...,3];u=np.clip((p[...,0]/np.maximum(a,1e-4)-.10)/.66+b,0,1);u=u*.55+.45*u*u*(3-2*u);A=np.clip((a-.08)/.60,0,1);u=u*(.5+.5*np.clip((a-.08)/.75,0,1));c=L[(u*1023).astype(int)];return(np.dstack([c,A*255])+.5).astype(np.uint8)
FL={'red':['f0','f1','f2','f3n','f3w','f4n','f4w','f5n','f5w','f6n','f6w'],'violet':['v3','f0','f1','f2']}
def cells(kind,em):
    nm=kind[:2];Z=np.load(f'/tmp/fl/{nm}.npz');V=Z['v'];big=nm=='v3';E=(160,160,440,60) if big else (80,80,240,64);sig=6.5 if big else 14
    F=[np.array(Image.fromarray(paint(frame(V[i].astype(np.float32)/255,float(Z['h']),float(Z['ox']),float(Z['oy']),SPX*2*{'f0':1.10,'f3':.93,'f6':.91,'v3':1.18}.get(nm,1),HEAT,sig,E,kind.endswith('w')),em,.07 if nm in("f4","f5") else 0),"RGBA")) for i in range(16)]
    A=np.max([f[...,3] for f in F],0)>10;ys,xs=np.where(A);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    for f in F:f[f[...,3]<4]=0
    return[f[y0:y1,x0:x1] for f in F],(x1-x0,y1-y0,E[0]-x0,E[2]-y0+(14 if big else 0))  # 큰 불은 장작 더미 위에 얹히게 조금 올린다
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
