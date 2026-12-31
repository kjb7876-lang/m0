"""R3275 보스 불덩이(날기 8칸)와 터짐(12칸). 이어지는 잡음이 불결을 따라 흐르게 해 되풀이 이음매가 없고, 희누런 심에서 붉은 불, 짙은 먹 테 순서로 칠한다.
/tmp/bv/bin/python -B art.py <출력 폴더> [fireball,h_fire]   외부 그림을 쓰지 않는다(r2400/art/lib.py 의 잡음만)."""
import sys,pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'r2400/art'))
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur,distance_transform_edt as edt,label
from lib import noise,smooth as sm,TAU
OUT=pathlib.Path(sys.argv[1]);OUT.mkdir(parents=True,exist_ok=True);Q=4
HEAT=[(0,(46,8,9)),(.16,(104,18,11)),(.34,(186,42,12)),(.52,(238,100,20)),(.7,(255,170,50)),(.85,(255,224,128)),(1,(255,251,226))]
def ramp(v):
    t=[a for a,_ in HEAT];return np.stack([np.interp(v,t,[c[k] for _,c in HEAT]) for k in range(3)],-1)
def paint(f,heat,S,rim,least,k=1.,ink=(17,6,9)):
    """f > 0 이 불. 작은 부스러기는 버리고, 바깥 rim 화소에 먹 테. 테는 굵기가 고르지 않게(꼬리·끝으로 갈수록 가늘게)"""
    m=f>0;lab,n=label(m)
    if n>1:z=np.bincount(lab.ravel());z[0]=0;m=m&(z[lab]>=least*Q*Q)
    d=edt(~m);i=edt(m);o=np.clip(rim-d+.5,0,1)*(d>0)+m;body=np.clip(i/(1.1*Q),0,1)[...,None]*m[...,None]
    c=ramp(np.clip(heat,0,1)*(.45+.55*sm(0,4.2*Q,i)));rgb=np.array(ink)*(1-body)+c*body;A=blur(np.clip(o,0,1),.6)*255*k
    q=np.dstack([rgb*A[...,None]/255,A]);im=[np.asarray(Image.fromarray(q[...,j].astype(np.float32)).resize((S,S),Image.BOX)) for j in range(4)];a=im[3];P=np.stack(im[:3],-1)/np.maximum(a[...,None]/255,1e-3)
    return Image.fromarray(np.dstack([np.clip(P,0,255),np.where(a<7,0,a)]).astype(np.uint8),'RGBA')
def fireball(N=8,S=144):
    Y,X=np.mgrid[0:S*Q,0:S*Q].astype(np.float32);x=(X/(S*Q)-.5)*2;y=(Y/(S*Q)-.5)*2;out=[]
    for i in range(N):
        u=i/N;hx=.42;s=(hx-x) # s = 머리 가운데에서 꼬리 쪽으로
        back=np.clip(s,0,2)
        # 꼬리로 갈수록 크게 너울거린다
        w=(noise(41,x*.45+u,y*.18+.2,4,oct=3)-.5)*.62*back**1.15+(noise(42,x*.9+u*2,y*.5,5,oct=3)-.5)*.22*np.clip(s+.25,0,2)
        yy=y+w;R=.375
        # 옆모습: 앞은 둥글고 뒤로 뾰족하게 여윈다
        half=np.where(s<0,np.sqrt(np.clip(R*R-s*s,0,1)),R*np.clip(1-back/1.27,0,1)**.8*(1+.10*np.sin(back*3)))
        dist=np.where(s<0,R-np.hypot(s,yy),(half-np.abs(yy)))
        n=noise(43,x*.55+u,yy*1.15+.1,5,oct=5);r=noise(44,x*.42+u,yy*1.7,4,ridge=True,oct=4)
        f=dist+(n-.56)*(.16+.42*np.clip(back,0,1.1))-(1-r)*.20*np.clip(back-.12,0,1)+.02-.9*sm(1.0,1.30,back)-.5*sm(.80,.93,np.abs(y)) # 꼬리 끝은 칸 안에서 사그라든다
        core=np.clip(1-np.hypot((x-hx-.02)/.40,(y+w*.6)/.33),0,1);heat=.26+.86*core**.8+.55*np.clip(f/.30,0,1)*(1-.45*np.clip(back,0,1.2))+(n-.5)*.42-(1-r)*(.16+.20*core)-.18*back
        out.append(paint(f,heat,S,2.0*Q,60))
    return out
def h_fire(N=12,S=192):
    """날아온 쪽(+x)으로 더 튀는 불꽃 터짐. 혀처럼 갈라져 뻗고, 속부터 비며 재빛으로 식어 흩어진다"""
    Y,X=np.mgrid[0:S*Q,0:S*Q].astype(np.float32);x=(X/(S*Q)-.5)*2;y=(Y/(S*Q)-.5)*2;t0=np.arctan2(y,x);out=[]
    for i in range(N):
        u=i/(N-1);g=1-(1-u)**2.6;r=np.hypot(x-.06*g,y);t=t0+(noise(51,x*.5+.3,y*.5-u*.35,4,oct=3)-.5)*1.1*r
        a=t/TAU;spike=noise(52,a,r*.22-g*.45,9,ridge=True,oct=3);lob=noise(53,a+.13,.3+g*.1,5,oct=2);n=noise(54,x*.7+.1,y*.7-u*.5,7,oct=5)
        reach=(.21+.56*g)*(.60+.58*spike**1.3+.30*(lob-.5)+.16*np.cos(t0))
        m=noise(55,x*.8+.4,y*.8-u*.6,5,oct=4);e=sm(.22,.95,u) # 결을 따라 구멍이 나며 풀린다(가운데가 둥글게 비지 않게)
        f=(reach-r)+(n-.5)*.26*min(1,.4+u*2)-1.05*np.clip(e*1.25+.16*(1-r/.6)*e-m,0,1)-.05*u-.8*sm(.80,.95,np.maximum(np.abs(x),np.abs(y)))
        heat=1.14-.95*(r/np.maximum(reach,.05))**1.4*(.55+.45*min(1,u*3))+(spike-.5)*.5*sm(.12,.42,r)+(n-.5)*(.5+.5*(1-sm(.1,.4,r)))*min(1,.3+u*2.5)-.80*u
        out.append(paint(f,heat,S,(2.1-.9*u)*Q,34*(1-.4*u),k=float(1-sm(.52,1.02,u)*.95)))
    return out
for k in (sys.argv[2] if len(sys.argv)>2 else 'fireball,h_fire').split(','):
    C=globals()[k]();c=8 if k=='fireball' else 6;S=C[0].width;I=Image.new('RGBA',(S*c,S*(len(C)//c)))
    for i,q in enumerate(C):I.paste(q,(i%c*S,i//c*S))
    I.save(OUT/(k+'.webp'),quality=90,alpha_quality=95,method=6);print(k,(OUT/(k+'.webp')).stat().st_size)
