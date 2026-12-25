# R2510 '묶는 줄' 시트: 물건에서 보스로 이어지는 꼬인 힘줄 다발(sinew), 기계가 나오는 지역은 검은 전선 다발(cable). 외부 그림 없이 여기서 셈해 그린다.
# 칸 256×96, 4열 6행 = 흐르기 8 · 벌이 지나가기 8 · 끊기기 8. 좌우 끝이 이어진다(끊기기 제외). 실행: python3 tether.py 나갈파일.webp [sinew|cable]
import sys,numpy as np
from PIL import Image,ImageFilter
W,H,S=256,96,3;w,h=W*S,H*S
X,Y=np.meshgrid(np.arange(w,dtype=np.float32)/w,(np.arange(h,dtype=np.float32)-h/2)/S);TAU=2*np.pi
CABLE=len(sys.argv)>2 and sys.argv[2]=='cable'
rng=np.random.default_rng(7)
def periodic(n,k):# 가로로 이어지는 결
    a=np.zeros((h,w),np.float32)
    for _ in range(n):
        f=rng.integers(1,k+1);a+=np.sin(TAU*(f*X+rng.random())+Y*rng.uniform(-.5,.5)*2)*1.0
    return a/np.sqrt(n)
GR=periodic(14,22)
# 가닥: (굵기, 흔들림, 꼬임 수, 위상, 어두움)
STR=[(8.2,7.5,2,0,.95),(7.4,8.5,2,TAU/3,1.05),(6.8,8.0,2,2*TAU/3,1.0),(3.1,13.5,3,1.1,.8),(2.5,15.0,2,4.0,.75),(2.0,17,1,2.2,.7)]
# 전선: 굵은 고무 셋과 가는 신호선 셋. 결 대신 매끈한 반사
if CABLE:STR=[(7.6,7.0,1,0,.95),(7.0,8.0,1,TAU/3,1.05),(6.2,7.6,1,2*TAU/3,1.0),(2.6,12.5,2,1.1,1.25),(2.3,13.5,1,4.0,1.2),(1.9,15,1,2.2,1.15)]
def frame(kind,i):
    t=i/8;col=np.zeros((h,w,3),np.float32);al=np.zeros((h,w),np.float32);zb=np.full((h,w),-9e9,np.float32);glow=np.zeros((h,w),np.float32)
    c=None
    if kind=='pulse':c=.1+.8*i/7;env=np.sin(np.pi*(i+.7)/8.4);bul=np.exp(-((X-c)/.085)**2)*env
    else:bul=np.zeros_like(X)
    gapw=0;
    if kind=='snap':k=(i+1)/8;gapw=.05+.5*k**.8
    for n,(r,a,tw,ph,d) in enumerate(STR):
        wob=1+.13*np.sin(TAU*(t+n*.19));y0=a*wob*np.sin(TAU*tw*X+ph+.22*np.sin(TAU*(t+X)));z=a*np.cos(TAU*tw*X+ph)
        rr=r*(1+.16*np.sin(TAU*(3*X+n*.31))+1.05*bul);dead=np.ones_like(X)
        if kind=='snap':
            m=.5+.05*np.sin(n*2.4);dist=np.abs(X-m);edge=gapw*(.72+.1*(n%4));near=np.clip(1-(dist-edge)/.16,0,1);y0=y0*(1+1.6*k*near)+np.sign(np.sin(ph+n*1.7)+.01)*near**2*22*k;rr=rr*np.clip((dist-edge)/.10,0,1)**.6*(1-.35*k);dead=(dist>edge)
        q=(Y-y0)/np.maximum(rr,.01);ins=(np.abs(q)<1)&(rr>.5)&(dead>0)
        nz=np.sqrt(np.clip(1-q*q,0,1));lit=np.clip(-.62*q*1+.62*nz,0,1)# 빛은 왼쪽 위
        fib=.5+.5*np.sin((q*7+GR*.9+TAU*tw*X*1.0+n));tone=(.20+.95*lit**1.25)*(.72+.28*fib)*d*(.72+.28*np.clip((z+a)/(2*a),0,1))
        base=np.stack([34+88*tone,23+56*tone,22+45*tone],-1)
        if CABLE:
            tone=(.10+1.0*lit**2.2)*d*(.62+.38*np.clip((z+a)/(2*a),0,1))
            base=np.stack([22+74*tone,24+78*tone,29+86*tone],-1)
        rim=np.clip((np.abs(q)-.74)/.26,0,1)**1.4;base*=(1-.82*rim)[...,None]
        spec=np.clip(1-np.abs(q+.42)/.16,0,1)*(.62 if CABLE else np.clip(fib-.35,0,1)*.5);base+=np.stack([96*spec,74*spec,58*spec],-1)
        # 갈라진 틈의 붉은 기운: 가닥을 따라 흐른다
        run=1.5*np.clip(np.sin(TAU*(2*X-t)+n*1.9)-.1,0,1);cr=np.clip(1-np.abs(q-.12-.2*np.sin(TAU*5*X+n))/.21,0,1)*(run*(1 if n<3 else .4)+2.2*bul)
        if CABLE:cr=np.clip(1-np.abs(q)/.8,0,1)*(run*(1.1 if n>=3 else 0)+(1.6 if n>=3 else .55)*bul)
        base+=np.stack([96*cr,190*cr,205*cr] if CABLE else [215*cr,74*cr,34*cr],-1);up=ins&(z+r*nz>zb)
        zb=np.where(up,z+r*nz,zb);col[up]=base[up];al=np.maximum(al,ins*1.0);glow=np.maximum(glow,np.where(ins,cr,0))
    rgb=Image.fromarray(np.clip(col,0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS);A=Image.fromarray((al*255).astype(np.uint8))
    # 먹선 한 겹
    line=A.filter(ImageFilter.MaxFilter(2*S+1)).resize((W,H),Image.LANCZOS);a1=A.resize((W,H),Image.LANCZOS)
    pre=Image.fromarray(np.clip(col*al[...,None],0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS)
    p=np.asarray(pre,np.float32);a=np.asarray(a1,np.float32)/255;L=np.asarray(line,np.float32)/255*.92
    out=p+np.array([15,11,12],np.float32)*np.clip(L-a,0,1)[...,None];oa=np.maximum(a,L)
    if kind=='snap':oa*=1-max(0,(i-4)/4)*.75
    out=np.where(oa[...,None]>.004,out/np.maximum(np.maximum(a,L),.004)[...,None],0)
    return Image.fromarray(np.dstack([np.clip(out,0,255),oa*255]).astype(np.uint8),'RGBA')
sh=Image.new('RGBA',(W*4,H*6))
for n in range(24):sh.paste(frame(['flow','pulse','snap'][n//8],n%8),(n%4*W,n//4*H))
sh.save(sys.argv[1],quality=92,method=6)
bg=Image.new('RGBA',(W*4,H*8),(74,70,62,255));bg.alpha_composite(sh);row=Image.new('RGBA',(W*4,H*2))
for c in range(4):row.alpha_composite(sh.crop((W,0,2*W,H)) if c!=2 else sh.crop((3*W,2*H,4*W,3*H)),(c*W,0))
bg.alpha_composite(row,(0,H*6));bg.convert('RGB').save('/tmp/tether.png')
